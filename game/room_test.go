package game

import (
	"fmt"
	"testing"
)

func TestJoinMidGameRules(t *testing.T) {
	r := NewRoom()

	if r.Snapshot().Settings.MaxTickets != 4 {
		t.Fatalf("Kỳ vọng mặc định MaxTickets = 4, nhận %d", r.Snapshot().Settings.MaxTickets)
	}

	// 1. Người chơi A vào lúc đang chờ với 3 tờ vé -> nhận đủ 3 tờ ngay lập tức
	pA, ok, _ := r.JoinPlayer("A", "Anh A", 3)
	if !ok || pA == nil || len(pA.Tickets) != 3 {
		t.Fatalf("Kỳ vọng người chơi A nhận đủ 3 tờ vé")
	}

	// Đổi màu vé khi đang chờ -> thành công
	if !r.RerollTicket("A", pA.Tickets[0].ID, "#7c3aed") {
		t.Fatalf("Kỳ vọng đổi màu vé được khi phòng đang chờ")
	}

	// 2. Host bốc số -> ván chuyển sang playing
	if _, drawn := r.DrawNumber(); !drawn {
		t.Fatalf("Không bốc được số đầu tiên")
	}

	// Khóa đổi màu/đổi vé khi đã bắt đầu
	if r.RerollTicket("A", pA.Tickets[0].ID, "#16a34a") {
		t.Fatalf("Kỳ vọng khóa đổi vé sau khi Host đã bắt đầu")
	}

	// 3. Người chơi B vào giữa ván -> bị chặn
	pB, ok, msg := r.JoinPlayer("B", "Chị B", 1)
	if ok || pB != nil || msg == "" {
		t.Fatalf("Kỳ vọng người chơi B bị chặn khi ván đã bắt đầu")
	}

	// 4. Người chơi A rớt mạng rồi vào lại (và đổi tên) -> vẫn tiếp tục giữ nguyên số vé cũ
	r.SetPlayerOffline("A")
	pA2, ok, _ := r.JoinPlayer("A", "Anh A Mới", 1)
	if !ok || pA2 == nil || pA2.Name != "Anh A Mới" || len(pA2.Tickets) != 3 {
		t.Fatalf("Kỳ vọng người chơi A tiếp tục và giữ nguyên 3 tờ vé")
	}

	// 5. Host tạo ván mới -> xóa toàn bộ người chơi cũ (chống AFK), người chơi B vào được với 4 tờ
	r.ResetGame()
	if len(r.Snapshot().Players) != 0 {
		t.Fatalf("Kỳ vọng danh sách người chơi trống sau khi ResetGame, nhận %d", len(r.Snapshot().Players))
	}
	pB2, ok, _ := r.JoinPlayer("B", "Chị B", 4)
	if !ok || pB2 == nil || len(pB2.Tickets) != 4 {
		t.Fatalf("Kỳ vọng người chơi B vào được ván mới với 4 tờ vé")
	}
}

func TestManualVsAutoMarkRules(t *testing.T) {
	r := NewRoom()
	p, ok, _ := r.JoinPlayer("M1", "Minh", 1)
	if !ok || p == nil {
		t.Fatalf("Không thể vào phòng")
	}

	tk := p.Tickets[0]
	var row0 []int
	for c := 0; c < 9; c++ {
		if tk.Grid[0][c] > 0 {
			row0 = append(row0, tk.Grid[0][c])
		}
	}

	r.UpdateSettings(RoomSettings{MaxTickets: 4, AutoHighlight: false, ShowWaitingHint: true})
	r.StartGame()

	r.mu.Lock()
	for _, n := range row0 {
		r.drawnNumbers = append(r.drawnNumbers, n)
		r.drawnMap[n] = true
	}
	r.updateWaitingStatusLocked()
	r.mu.Unlock()

	if r.Snapshot().WaitingCount != 0 {
		t.Fatalf("Chế độ tự dò tay: chưa bấm số nhưng vẫn tính đang chờ")
	}
	if r.ClaimKinh("M1", tk.ID, 0).Valid {
		t.Fatalf("Chế độ tự dò tay: chưa bấm đánh dấu nhưng vẫn cho KINH thành công")
	}

	for i := 0; i < 4; i++ {
		r.ToggleMark("M1", tk.ID, row0[i])
	}
	if r.Snapshot().WaitingCount != 1 {
		t.Fatalf("Kỳ vọng WaitingCount = 1 khi đã đánh dấu 4/5 số, nhận %d", r.Snapshot().WaitingCount)
	}

	r.ToggleMark("M1", tk.ID, row0[4])
	if !r.ClaimKinh("M1", tk.ID, 0).Valid {
		t.Fatalf("Kỳ vọng KINH thành công khi đã bấm đủ 5/5 số đã gọi")
	}

	if !r.LeavePlayer("M1") {
		t.Fatalf("Kỳ vọng thoát được ván đã kết thúc")
	}
	_, okQ, statusQ := r.JoinPlayer("M1", "Minh", 2)
	if !okQ || statusQ != "queued" {
		t.Fatalf("Kỳ vọng ghi danh vào hàng chờ ván mới thành công, nhận ok=%v status=%s", okQ, statusQ)
	}

	r.ResetGame()
	snap := r.Snapshot()
	if len(snap.Players) != 1 || snap.Players[0].ID != "M1" || len(snap.Players[0].Tickets) != 2 {
		t.Fatalf("Kỳ vọng Minh tự vào vòng đợi ván mới với 2 tờ vé")
	}
}

func TestRandomUniqueTicketsAndOverflowPool(t *testing.T) {
	r := NewRoom()
	snap0 := r.Snapshot()
	if snap0.PoolTotal != 48 || snap0.PoolRemaining != 48 {
		t.Fatalf("Kỳ vọng kho ban đầu 48/48 tờ, nhận %d/%d", snap0.PoolRemaining, snap0.PoolTotal)
	}

	seenIDs := make(map[string]bool)
	seenTickets := make(map[string]bool)
	seenRows := make(map[string]bool)

	// 13 người chơi x 4 tờ = 52 tờ -> kiểm tra tự động mở rộng vượt 48 tờ vẫn không trùng!
	for i := 1; i <= 13; i++ {
		pid := fmt.Sprintf("U-%02d", i)
		p, ok, _ := r.JoinPlayer(pid, fmt.Sprintf("Người %d", i), 4)
		if !ok || p == nil || len(p.Tickets) != 4 {
			t.Fatalf("Người chơi %s không nhận đủ 4 tờ vé", pid)
		}
		for _, tk := range p.Tickets {
			if seenIDs[tk.ID] {
				t.Fatalf("Trùng ID tờ vé %s giữa các người chơi", tk.ID)
			}
			seenIDs[tk.ID] = true

			sig := TicketSignature(tk.Grid)
			if seenTickets[sig] {
				t.Fatalf("Trùng toàn bộ nội dung tờ vé %s", tk.ID)
			}
			seenTickets[sig] = true

			for row := 0; row < 9; row++ {
				rs := RowSignature(tk.Grid[row])
				if seenRows[rs] {
					t.Fatalf("Trùng hàng ngang 5 số %s trên tờ %s", rs, tk.ID)
				}
				seenRows[rs] = true
			}
		}
	}

	if len(seenIDs) != 52 {
		t.Fatalf("Kỳ vọng phát ra 52 tờ vé không trùng, nhận %d", len(seenIDs))
	}
	snapAfter := r.Snapshot()
	if snapAfter.PoolTotal != 52 || snapAfter.PoolRemaining != 0 {
		t.Fatalf("Kỳ vọng sau khi 13 người lấy 4 tờ: PoolTotal=52, Remaining=0, nhận %d/%d", snapAfter.PoolRemaining, snapAfter.PoolTotal)
	}
}
