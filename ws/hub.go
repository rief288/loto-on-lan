package ws

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"

	"github.com/gorilla/websocket"
	"loto-lan/game"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true }, // Cho phép mọi máy trong LAN kết nối
}

type Message struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}

type Client struct {
	conn     *websocket.Conn
	send     chan []byte
	playerID string
	isHost   bool
}

type Hub struct {
	room    *game.Room
	clients map[*Client]bool
	mu      sync.RWMutex
}

func NewHub(room *game.Room) *Hub {
	return &Hub{
		room:    room,
		clients: make(map[*Client]bool),
	}
}

func (h *Hub) ServeWS(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Lỗi nâng cấp WebSocket:", err)
		return
	}

	client := &Client{
		conn:   conn,
		send:   make(chan []byte, 64),
		isHost: r.URL.Query().Get("role") == "host",
	}

	h.mu.Lock()
	h.clients[client] = true
	h.mu.Unlock()

	// Gửi trạng thái phòng hiện tại ngay khi vừa kết nối
	h.sendToClient(client, "room_state", h.room.Snapshot())

	go h.writePump(client)
	go h.readPump(client)
}

func (h *Hub) readPump(c *Client) {
	defer func() {
		h.mu.Lock()
		if _, ok := h.clients[c]; ok {
			delete(h.clients, c)
			close(c.send)
		}
		h.mu.Unlock()
		if c.playerID != "" {
			h.room.SetPlayerOffline(c.playerID)
			h.broadcast("room_state", h.room.Snapshot())
		}
		c.conn.Close()
	}()

	for {
		_, raw, err := c.conn.ReadMessage()
		if err != nil {
			break
		}

		var msg Message
		if err := json.Unmarshal(raw, &msg); err != nil {
			continue
		}
		h.handleMessage(c, msg)
	}
}

func (h *Hub) writePump(c *Client) {
	for data := range c.send {
		if err := c.conn.WriteMessage(websocket.TextMessage, data); err != nil {
			break
		}
	}
}

func (h *Hub) handleMessage(c *Client, msg Message) {
	switch msg.Type {
	case "join":
		var p struct {
			ClientID    string `json:"client_id"`
			Name        string `json:"name"`
			TicketCount int    `json:"ticket_count"`
		}
		if json.Unmarshal(msg.Payload, &p) == nil && p.ClientID != "" {
			_, ok, status := h.room.JoinPlayer(p.ClientID, p.Name, p.TicketCount)
			if !ok {
				h.sendToClient(c, "join_rejected", map[string]string{"message": status})
				return
			}
			c.playerID = p.ClientID
			if status == "queued" {
				h.sendToClient(c, "join_queued", map[string]string{"client_id": p.ClientID})
			} else {
				h.sendToClient(c, "join_accepted", map[string]string{"client_id": p.ClientID})
			}
			h.broadcast("room_state", h.room.Snapshot())
		}

	case "leave_room":
		if c.playerID != "" {
			if h.room.LeavePlayer(c.playerID) {
				c.playerID = ""
				h.sendToClient(c, "left_room", map[string]string{})
				h.broadcast("room_state", h.room.Snapshot())
			}
		}

	case "toggle_mark":
		var p struct {
			TicketID string `json:"ticket_id"`
			Number   int    `json:"number"`
		}
		if json.Unmarshal(msg.Payload, &p) == nil && c.playerID != "" && p.TicketID != "" {
			if h.room.ToggleMark(c.playerID, p.TicketID, p.Number) {
				h.broadcast("room_state", h.room.Snapshot())
			}
		}

	case "set_ticket_count":
		var p struct {
			Count int `json:"count"`
		}
		if json.Unmarshal(msg.Payload, &p) == nil && c.playerID != "" {
			if h.room.SetPlayerTicketCount(c.playerID, p.Count) {
				h.broadcast("room_state", h.room.Snapshot())
			}
		}

	case "reroll_ticket":
		var p struct {
			TicketID string `json:"ticket_id"`
			Color    string `json:"color"`
		}
		if json.Unmarshal(msg.Payload, &p) == nil && c.playerID != "" {
			if h.room.RerollTicket(c.playerID, p.TicketID, p.Color) {
				h.broadcast("room_state", h.room.Snapshot())
			}
		}

	case "claim_kinh":
		var p struct {
			TicketID string `json:"ticket_id"`
			RowIndex int    `json:"row_index"`
		}
		if json.Unmarshal(msg.Payload, &p) == nil && c.playerID != "" {
			res := h.room.ClaimKinh(c.playerID, p.TicketID, p.RowIndex)
			h.broadcast("kinh_result", res)
			h.broadcast("room_state", h.room.Snapshot())
		}

	case "quick_chat":
		var p struct {
			Sender string `json:"sender"`
			Text   string `json:"text"`
		}
		if json.Unmarshal(msg.Payload, &p) == nil && p.Text != "" {
			h.broadcast("chat_message", p)
		}

	// Các lệnh dành cho Host
	case "start_game":
		if c.isHost {
			h.room.StartGame()
			h.broadcast("room_state", h.room.Snapshot())
		}

	case "pause_game":
		if c.isHost {
			h.room.PauseGame()
			h.broadcast("room_state", h.room.Snapshot())
		}

	case "draw_number":
		if c.isHost {
			if _, ok := h.room.DrawNumber(); ok {
				h.broadcast("room_state", h.room.Snapshot())
			}
		}

	case "reset_game":
		if c.isHost {
			h.room.ResetGame()
			// Đưa toàn bộ kết nối người chơi về trạng thái chưa ghi danh để tránh AFK
			h.mu.Lock()
			for client := range h.clients {
				if !client.isHost {
					client.playerID = ""
				}
			}
			h.mu.Unlock()
			h.broadcast("room_state", h.room.Snapshot())
		}

	case "update_settings":
		if c.isHost {
			var s game.RoomSettings
			if json.Unmarshal(msg.Payload, &s) == nil {
				h.room.UpdateSettings(s)
				h.broadcast("room_state", h.room.Snapshot())
			}
		}
	}
}

func (h *Hub) sendToClient(c *Client, msgType string, payload any) {
	data, err := encodeMessage(msgType, payload)
	if err != nil {
		return
	}
	h.mu.RLock()
	defer h.mu.RUnlock()
	if _, ok := h.clients[c]; !ok {
		return
	}
	select {
	case c.send <- data:
	default:
	}
}

func (h *Hub) broadcast(msgType string, payload any) {
	data, err := encodeMessage(msgType, payload)
	if err != nil {
		return
	}
	h.mu.RLock()
	defer h.mu.RUnlock()
	for client := range h.clients {
		select {
		case client.send <- data:
		default:
		}
	}
}

func encodeMessage(msgType string, payload any) ([]byte, error) {
	pBytes, err := json.Marshal(payload)
	if err != nil {
		return nil, err
	}
	return json.Marshal(Message{
		Type:    msgType,
		Payload: pBytes,
	})
}
