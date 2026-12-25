package game

import "testing"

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

	// Lấy 5 số của hàng 0 trên tờ vé đầu tiên
	tk := p.Tickets[0]
	var row0 []int
	for c := 0; c < 9; c++ {
		if tk.Grid[0][c] > 0 {
			row0 = append(row0, tk.Grid[0][c])
		}
	}

	// Bắt đầu chơi ở chế độ TẮT tự động dò (tự dò tay)
	r.UpdateSettings(RoomSettings{MaxTickets: 4, AutoHighlight: false, ShowWaitingHint: true})
	r.StartGame()

	// Giả lập Host đã gọi đủ 5 số của hàng 0
	r.mu.Lock()
	for _, n := range row0 {
		r.drawnNumbers = append(r.drawnNumbers, n)
		r.drawnMap[n] = true
	}
	r.updateWaitingStatusLocked()
	r.mu.Unlock()

	// Chưa bấm đánh dấu số nào -> không tính Chờ và bấm KINH bị hụt!
	if r.Snapshot().WaitingCount != 0 {
		t.Fatalf("Chế độ tự dò tay: chưa bấm số nhưng vẫn tính đang chờ")
	}
	res := r.ClaimKinh("M1", tk.ID, 0)
	if res.Valid {
		t.Fatalf("Chế độ tự dò tay: chưa bấm đánh dấu nhưng vẫn cho KINH thành công")
	}

	// Bấm đánh dấu 4 số -> tính là đang Chờ (1 người chờ)
	for i := 0; i < 4; i++ {
		r.ToggleMark("M1", tk.ID, row0[i])
	}
	if r.Snapshot().WaitingCount != 1 {
		t.Fatalf("Kỳ vọng WaitingCount = 1 khi đã đánh dấu 4/5 số, nhận %d", r.Snapshot().WaitingCount)
	}

	// Bấm đánh dấu số thứ 5 -> KINH thành công!
	r.ToggleMark("M1", tk.ID, row0[4])
	res2 := r.ClaimKinh("M1", tk.ID, 0)
	if !res2.Valid {
		t.Fatalf("Kỳ vọng KINH thành công khi đã bấm đủ 5/5 số đã gọi")
	}

	// Sau khi ván finished: thoát ván & ghi danh trước vào vòng đợi ván mới
	if !r.LeavePlayer("M1") {
		t.Fatalf("Kỳ vọng thoát được ván đã kết thúc")
	}
	_, okQ, statusQ := r.JoinPlayer("M1", "Minh", 2)
	if !okQ || statusQ != "queued" {
		t.Fatalf("Kỳ vọng ghi danh vào hàng chờ ván mới thành công, nhận ok=%v status=%s", okQ, statusQ)
	}

	// Khi Host bấm Ván mới -> Minh tự động vào phòng đợi với đúng 2 tờ vé!
	r.ResetGame()
	snap := r.Snapshot()
	if len(snap.Players) != 1 || snap.Players[0].ID != "M1" || len(snap.Players[0].Tickets) != 2 {
		t.Fatalf("Kỳ vọng Minh tự vào vòng đợi ván mới với 2 tờ vé")
	}
}
