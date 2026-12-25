package game

import (
	"fmt"
	"sort"
	"sync"
	"time"
)

type RoomSettings struct {
	MaxTickets      int  `json:"max_tickets"`
	AutoHighlight   bool `json:"auto_highlight"` // true = Tự động dò (tự đánh dấu), false = Tự dò tay (phải bấm mới tính)
	ShowWaitingHint bool `json:"show_waiting_hint"`
}

type Player struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Tickets   []Ticket  `json:"tickets"`
	IsWaiting bool      `json:"is_waiting"` // Đang chờ 1 số
	Online    bool      `json:"online"`
	JoinedAt  time.Time `json:"-"`
}

type QueuedPlayer struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	TicketCount int    `json:"ticket_count"`
}

type KinhResult struct {
	Valid      bool   `json:"valid"`
	PlayerID   string `json:"player_id"`
	PlayerName string `json:"player_name"`
	TicketID   string `json:"ticket_id"`
	RowIndex   int    `json:"row_index"`
	Numbers    []int  `json:"numbers"`
	Ticket     Ticket `json:"ticket"`
	Message    string `json:"message"`
}

type RoomStateSnapshot struct {
	Round         int            `json:"round"`
	Status        string         `json:"status"` // "waiting", "playing", "paused", "finished"
	Settings      RoomSettings   `json:"settings"`
	DrawnNumbers  []int          `json:"drawn_numbers"`
	LastNumber    int            `json:"last_number"`
	Players       []*Player      `json:"players"`
	Queued        []QueuedPlayer `json:"queued_players"`
	TicketPool    []Ticket       `json:"ticket_pool"`
	PoolTotal     int            `json:"pool_total"`
	PoolRemaining int            `json:"pool_remaining"`
	WaitingCount  int            `json:"waiting_count"`
}

type Room struct {
	mu             sync.RWMutex
	round          int
	status         string
	settings       RoomSettings
	pool           []int
	drawnNumbers   []int
	drawnMap       map[int]bool
	ticketPool     []Ticket
	usedTickets    map[string]bool
	usedRows       map[string]bool
	players        map[string]*Player
	nextRoundQueue map[string]QueuedPlayer
}

func NewRoom() *Room {
	r := &Room{
		round:  1,
		status: "waiting",
		settings: RoomSettings{
			MaxTickets:      4,
			AutoHighlight:   false,
			ShowWaitingHint: true,
		},
		drawnMap:       make(map[int]bool),
		players:        make(map[string]*Player),
		nextRoundQueue: make(map[string]QueuedPlayer),
	}
	r.resetPool()
	r.ticketPool, r.usedTickets, r.usedRows = GenerateTicketPoolWithTracking(r.round)
	return r
}

func (r *Room) resetPool() {
	r.pool = make([]int, 90)
	for i := 0; i < 90; i++ {
		r.pool[i] = i + 1
	}
	shuffleInts(r.pool)
	r.drawnNumbers = []int{}
	r.drawnMap = make(map[int]bool)
}

func colorNameByHex(hex string) string {
	for _, c := range TicketPalette {
		if c.Hex == hex {
			return c.Name
		}
	}
	return TicketPalette[0].Name
}

func hasMarkedNumber(t Ticket, num int) bool {
	for _, m := range t.Marked {
		if m == num {
			return true
		}
	}
	return false
}

func (r *Room) syncPlayerTicketsLocked(p *Player) {
	owned := make([]Ticket, 0, r.settings.MaxTickets)
	for _, t := range r.ticketPool {
		if t.OwnerID == p.ID {
			if t.Marked == nil {
				t.Marked = []int{}
			}
			owned = append(owned, t)
		}
	}
	sort.Slice(owned, func(i, j int) bool {
		return owned[i].SheetNumber < owned[j].SheetNumber
	})
	p.Tickets = owned
}

// assignOneTicketLocked phát NGẪU NHIÊN 1 tờ trống trong kho 48 tờ (không trùng với người khác).
// Ưu tiên chọn màu mà người chơi hiện tại chưa cầm để dễ phân biệt khi chơi 2–4 tờ.
// Nếu hết sạch 48 tờ, tự sinh thêm 1 cặp 2 tờ bù trừ 1–90 không trùng vé & không trùng hàng 5 số.
func (r *Room) assignOneTicketLocked(p *Player) {
	usedColors := make(map[string]bool)
	for _, t := range p.Tickets {
		usedColors[t.Color] = true
	}

	var diffColorFree []int
	var anyFree []int
	for i := range r.ticketPool {
		if r.ticketPool[i].OwnerID == "" {
			anyFree = append(anyFree, i)
			if !usedColors[r.ticketPool[i].Color] {
				diffColorFree = append(diffColorFree, i)
			}
		}
	}

	pickPool := anyFree
	if len(diffColorFree) > 0 {
		pickPool = diffColorFree
	}
	if len(pickPool) > 0 {
		chosenIdx := pickPool[randomIntn(len(pickPool))]
		r.ticketPool[chosenIdx].OwnerID = p.ID
		r.ticketPool[chosenIdx].OwnerName = p.Name
		r.ticketPool[chosenIdx].Marked = []int{}
		r.syncPlayerTicketsLocked(p)
		return
	}

	// Kho 48 tờ đã hết -> tự động mở rộng thêm 1 cặp 2 tờ bù trừ 1–90 duy nhất
	nextSheet := len(r.ticketPool) + 1
	c := TicketPalette[((nextSheet-1)/2)%len(TicketPalette)]
	idA := fmt.Sprintf("R%d-S%02d", r.round, nextSheet)
	idB := fmt.Sprintf("R%d-S%02d", r.round, nextSheet+1)
	tA, tB := GenerateUniqueTicketPair(idA, idB, c.Hex, c.Name, nextSheet, nextSheet+1, r.usedTickets, r.usedRows)
	tA.OwnerID = p.ID
	tA.OwnerName = p.Name
	r.ticketPool = append(r.ticketPool, tA, tB)
	r.syncPlayerTicketsLocked(p)
}

func (r *Room) setPlayerTicketCountLocked(p *Player, count int) {
	if count < 1 {
		count = 1
	}
	if count > r.settings.MaxTickets {
		count = r.settings.MaxTickets
	}
	for len(p.Tickets) < count {
		r.assignOneTicketLocked(p)
	}
	if len(p.Tickets) > count {
		keep := make(map[string]bool)
		for _, t := range p.Tickets[:count] {
			keep[t.ID] = true
		}
		for i := range r.ticketPool {
			if r.ticketPool[i].OwnerID == p.ID && !keep[r.ticketPool[i].ID] {
				r.ticketPool[i].OwnerID = ""
				r.ticketPool[i].OwnerName = ""
				r.ticketPool[i].Marked = []int{}
			}
		}
		r.syncPlayerTicketsLocked(p)
	}
}

func (r *Room) JoinPlayer(id, name string, ticketCount int) (*Player, bool, string) {
	r.mu.Lock()
	defer r.mu.Unlock()

	if name == "" {
		name = "Người chơi"
	}
	if ticketCount < 1 {
		ticketCount = 1
	}
	if ticketCount > r.settings.MaxTickets {
		ticketCount = r.settings.MaxTickets
	}

	if p, exists := r.players[id]; exists {
		p.Name = name
		for i := range r.ticketPool {
			if r.ticketPool[i].OwnerID == id {
				r.ticketPool[i].OwnerName = name
			}
		}
		r.syncPlayerTicketsLocked(p)
		if r.status == "waiting" {
			r.setPlayerTicketCountLocked(p, ticketCount)
		}
		p.Online = true
		return p, true, ""
	}

	if r.status == "finished" {
		r.nextRoundQueue[id] = QueuedPlayer{
			ID:          id,
			Name:        name,
			TicketCount: ticketCount,
		}
		return nil, true, "queued"
	}

	if r.status != "waiting" {
		return nil, false, "Chủ phòng đã bắt đầu rao số, bạn không thể tham gia giữa ván. Vui lòng chờ ván mới!"
	}

	p := &Player{
		ID:       id,
		Name:     name,
		Tickets:  []Ticket{},
		Online:   true,
		JoinedAt: time.Now(),
	}
	r.players[id] = p
	r.setPlayerTicketCountLocked(p, ticketCount)
	r.updateWaitingStatusLocked()
	return p, true, ""
}

func (r *Room) LeavePlayer(playerID string) bool {
	r.mu.Lock()
	defer r.mu.Unlock()

	if r.status != "finished" && r.status != "waiting" {
		return false
	}
	delete(r.players, playerID)
	delete(r.nextRoundQueue, playerID)
	for i := range r.ticketPool {
		if r.ticketPool[i].OwnerID == playerID {
			r.ticketPool[i].OwnerID = ""
			r.ticketPool[i].OwnerName = ""
			r.ticketPool[i].Marked = []int{}
		}
	}
	r.updateWaitingStatusLocked()
	return true
}

func (r *Room) ToggleMark(playerID, ticketID string, num int) bool {
	r.mu.Lock()
	defer r.mu.Unlock()

	if num < 1 || num > 90 {
		return false
	}
	p, exists := r.players[playerID]
	if !exists {
		return false
	}

	for i := range r.ticketPool {
		if r.ticketPool[i].ID == ticketID && r.ticketPool[i].OwnerID == playerID {
			foundOnTicket := false
			for row := 0; row < 9 && !foundOnTicket; row++ {
				for col := 0; col < 9; col++ {
					if r.ticketPool[i].Grid[row][col] == num {
						foundOnTicket = true
						break
					}
				}
			}
			if !foundOnTicket {
				return false
			}

			marked := r.ticketPool[i].Marked
			idx := -1
			for k, v := range marked {
				if v == num {
					idx = k
					break
				}
			}
			if idx >= 0 {
				marked = append(marked[:idx], marked[idx+1:]...)
			} else {
				marked = append(marked, num)
				sort.Ints(marked)
			}
			r.ticketPool[i].Marked = marked
			r.syncPlayerTicketsLocked(p)
			r.updateWaitingStatusLocked()
			return true
		}
	}
	return false
}

func (r *Room) SetPlayerTicketCount(playerID string, count int) bool {
	r.mu.Lock()
	defer r.mu.Unlock()

	if r.status != "waiting" {
		return false
	}
	p, exists := r.players[playerID]
	if !exists {
		return false
	}
	r.setPlayerTicketCountLocked(p, count)
	return true
}

func (r *Room) SetPlayerOffline(id string) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if p, exists := r.players[id]; exists {
		p.Online = false
	}
}

// RerollTicket đổi ngẫu nhiên sang 1 tờ trống khác cùng màu trong kho 48 tờ (không trùng ai).
// Nếu màu đó đã hết tờ trống, tự sinh lại bộ số mới không trùng vé / hàng 5 số trên tờ hiện tại.
func (r *Room) RerollTicket(playerID, ticketID, newColor string) bool {
	r.mu.Lock()
	defer r.mu.Unlock()

	if r.status != "waiting" {
		return false
	}
	p, exists := r.players[playerID]
	if !exists {
		return false
	}

	oldIdx := -1
	for i := range r.ticketPool {
		if r.ticketPool[i].ID == ticketID && r.ticketPool[i].OwnerID == playerID {
			oldIdx = i
			break
		}
	}
	if oldIdx == -1 {
		return false
	}

	targetColor := r.ticketPool[oldIdx].Color
	if newColor != "" {
		targetColor = newColor
	}

	var candidates []int
	for i := range r.ticketPool {
		if i != oldIdx && r.ticketPool[i].OwnerID == "" && r.ticketPool[i].Color == targetColor {
			candidates = append(candidates, i)
		}
	}
	if len(candidates) > 0 {
		chosenIdx := candidates[randomIntn(len(candidates))]
		r.ticketPool[oldIdx].OwnerID = ""
		r.ticketPool[oldIdx].OwnerName = ""
		r.ticketPool[oldIdx].Marked = []int{}
		r.ticketPool[chosenIdx].OwnerID = playerID
		r.ticketPool[chosenIdx].OwnerName = p.Name
		r.ticketPool[chosenIdx].Marked = []int{}
		r.syncPlayerTicketsLocked(p)
		return true
	}

	old := r.ticketPool[oldIdx]
	unregisterTicketSignatures(old, r.usedTickets, r.usedRows)
	fresh := GenerateUniqueTicket(old.ID, targetColor, colorNameByHex(targetColor), old.SheetNumber, r.usedTickets, r.usedRows)
	fresh.OwnerID = old.OwnerID
	fresh.OwnerName = old.OwnerName
	fresh.Marked = []int{}
	r.ticketPool[oldIdx] = fresh
	r.syncPlayerTicketsLocked(p)
	return true
}

func (r *Room) UpdateSettings(s RoomSettings) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if s.MaxTickets < 1 {
		s.MaxTickets = 1
	}
	if s.MaxTickets > 4 {
		s.MaxTickets = 4
	}
	r.settings = s

	if r.status == "waiting" {
		for _, p := range r.players {
			if len(p.Tickets) > s.MaxTickets {
				r.setPlayerTicketCountLocked(p, s.MaxTickets)
			}
		}
	}
	r.updateWaitingStatusLocked()
}

func (r *Room) StartGame() {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.status == "waiting" || r.status == "paused" {
		r.status = "playing"
	}
}

func (r *Room) PauseGame() {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.status == "playing" {
		r.status = "paused"
	}
}

func (r *Room) DrawNumber() (int, bool) {
	r.mu.Lock()
	defer r.mu.Unlock()

	if r.status == "waiting" || r.status == "paused" {
		r.status = "playing"
	}
	if r.status != "playing" || len(r.pool) == 0 {
		return 0, false
	}

	num := r.pool[0]
	r.pool = r.pool[1:]
	r.drawnNumbers = append(r.drawnNumbers, num)
	r.drawnMap[num] = true

	r.updateWaitingStatusLocked()
	return num, true
}

func (r *Room) ClaimKinh(playerID, ticketID string, rowIndex int) KinhResult {
	r.mu.Lock()
	defer r.mu.Unlock()

	p, exists := r.players[playerID]
	if !exists || rowIndex < 0 || rowIndex >= 9 {
		return KinhResult{Valid: false, Message: "Thông tin vé không hợp lệ!"}
	}

	var target *Ticket
	for i := range p.Tickets {
		if p.Tickets[i].ID == ticketID {
			target = &p.Tickets[i]
			break
		}
	}
	if target == nil {
		return KinhResult{Valid: false, Message: "Không tìm thấy tờ vé!"}
	}

	var rowNums []int
	drawnMatched := 0
	effectiveMatched := 0
	for c := 0; c < 9; c++ {
		val := target.Grid[rowIndex][c]
		if val > 0 {
			rowNums = append(rowNums, val)
			if r.drawnMap[val] {
				drawnMatched++
				if r.settings.AutoHighlight || hasMarkedNumber(*target, val) {
					effectiveMatched++
				}
			}
		}
	}

	if effectiveMatched == 5 {
		r.status = "finished"
		return KinhResult{
			Valid:      true,
			PlayerID:   p.ID,
			PlayerName: p.Name,
			TicketID:   ticketID,
			RowIndex:   rowIndex,
			Numbers:    rowNums,
			Ticket:     *target,
			Message:    fmt.Sprintf("CHÚC MỪNG %s ĐÃ KINH THÀNH CÔNG!", p.Name),
		}
	}

	if !r.settings.AutoHighlight && drawnMatched == 5 && effectiveMatched < 5 {
		return KinhResult{
			Valid:      false,
			PlayerID:   p.ID,
			PlayerName: p.Name,
			TicketID:   ticketID,
			RowIndex:   rowIndex,
			Numbers:    rowNums,
			Ticket:     *target,
			Message:    fmt.Sprintf("%s KINH HỤT! Chế độ tự dò tay yêu cầu bấm ghi đủ 5/5 số (bạn mới đánh dấu %d/5 số).", p.Name, effectiveMatched),
		}
	}

	return KinhResult{
		Valid:      false,
		PlayerID:   p.ID,
		PlayerName: p.Name,
		TicketID:   ticketID,
		RowIndex:   rowIndex,
		Numbers:    rowNums,
		Ticket:     *target,
		Message:    fmt.Sprintf("%s KINH HỤT! Mới trúng %d/5 số.", p.Name, effectiveMatched),
	}
}

func (r *Room) ResetGame() {
	r.mu.Lock()
	defer r.mu.Unlock()

	r.round++
	r.status = "waiting"
	r.resetPool()

	r.players = make(map[string]*Player)
	r.ticketPool, r.usedTickets, r.usedRows = GenerateTicketPoolWithTracking(r.round)

	for _, qp := range r.nextRoundQueue {
		p := &Player{
			ID:       qp.ID,
			Name:     qp.Name,
			Tickets:  []Ticket{},
			Online:   true,
			JoinedAt: time.Now(),
		}
		r.players[qp.ID] = p
		r.setPlayerTicketCountLocked(p, qp.TicketCount)
	}
	r.nextRoundQueue = make(map[string]QueuedPlayer)
}

func (r *Room) updateWaitingStatusLocked() {
	for _, p := range r.players {
		waiting := false
		for _, t := range p.Tickets {
			for row := 0; row < 9; row++ {
				matched := 0
				for col := 0; col < 9; col++ {
					val := t.Grid[row][col]
					if val > 0 && r.drawnMap[val] {
						if r.settings.AutoHighlight || hasMarkedNumber(t, val) {
							matched++
						}
					}
				}
				if matched == 4 {
					waiting = true
					break
				}
			}
			if waiting {
				break
			}
		}
		p.IsWaiting = waiting
	}
}

func (r *Room) Snapshot() RoomStateSnapshot {
	r.mu.RLock()
	defer r.mu.RUnlock()

	playersList := make([]*Player, 0, len(r.players))
	waitingCount := 0
	for _, p := range r.players {
		playersList = append(playersList, p)
		if p.IsWaiting {
			waitingCount++
		}
	}

	sort.Slice(playersList, func(i, j int) bool {
		if playersList[i].JoinedAt.Equal(playersList[j].JoinedAt) {
			return playersList[i].ID < playersList[j].ID
		}
		return playersList[i].JoinedAt.Before(playersList[j].JoinedAt)
	})

	queuedList := make([]QueuedPlayer, 0, len(r.nextRoundQueue))
	for _, qp := range r.nextRoundQueue {
		queuedList = append(queuedList, qp)
	}

	remaining := 0
	for _, t := range r.ticketPool {
		if t.OwnerID == "" {
			remaining++
		}
	}

	lastNum := 0
	if len(r.drawnNumbers) > 0 {
		lastNum = r.drawnNumbers[len(r.drawnNumbers)-1]
	}

	drawnCopy := make([]int, len(r.drawnNumbers))
	copy(drawnCopy, r.drawnNumbers)
	poolCopy := make([]Ticket, len(r.ticketPool))
	copy(poolCopy, r.ticketPool)
	return RoomStateSnapshot{
		Round:         r.round,
		Status:        r.status,
		Settings:      r.settings,
		DrawnNumbers:  drawnCopy,
		LastNumber:    lastNum,
		Players:       playersList,
		Queued:        queuedList,
		TicketPool:    poolCopy,
		PoolTotal:     len(r.ticketPool),
		PoolRemaining: remaining,
		WaitingCount:  waitingCount,
	}
}
