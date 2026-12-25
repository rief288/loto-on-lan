package game

import "testing"

func TestGenerateTicketRules(t *testing.T) {
	for iter := 0; iter < 500; iter++ {
		tk := GenerateTicket("", "#dc2626")
		validateSingleTicket(t, tk)
	}
}

func validateSingleTicket(t *testing.T, tk Ticket) {
	t.Helper()
	seen := make(map[int]bool)

	for r := 0; r < 9; r++ {
		rowCount := 0
		for c := 0; c < 9; c++ {
			v := tk.Grid[r][c]
			if v != 0 {
				rowCount++
				if seen[v] {
					t.Fatalf("Số %d bị trùng trên cùng 1 tờ vé", v)
				}
				seen[v] = true
			}
		}
		if rowCount != 5 {
			t.Fatalf("Hàng %d có %d số (yêu cầu đúng 5 số)", r, rowCount)
		}
	}

	if len(seen) != 45 {
		t.Fatalf("Tổng số trên vé là %d (yêu cầu 45 số)", len(seen))
	}

	for c := 0; c < 9; c++ {
		minVal := c * 10
		maxVal := minVal + 9
		if c == 0 {
			minVal = 1
		}
		if c == 8 {
			maxVal = 90
		}
		prev := 0
		for r := 0; r < 9; r++ {
			v := tk.Grid[r][c]
			if v == 0 {
				continue
			}
			if v < minVal || v > maxVal {
				t.Fatalf("Cột %d chứa số %d ngoài dải [%d, %d]", c, v, minVal, maxVal)
			}
			if v <= prev {
				t.Fatalf("Cột %d không tăng dần: %d sau %d", c, v, prev)
			}
			prev = v
		}
	}
}

func TestGenerateTicketPool48Sheets(t *testing.T) {
	pool := GenerateTicketPool(1)
	if len(TicketPalette) != 12 {
		t.Fatalf("Kỳ vọng đúng 12 màu, nhận %d", len(TicketPalette))
	}
	if len(pool) != 48 {
		t.Fatalf("Kỳ vọng kho có đúng 48 tờ vé, nhận %d", len(pool))
	}

	colorCounts := make(map[string]int)
	usedTickets := make(map[string]bool)
	usedRows := make(map[string]bool)
	freq := make(map[int]int)

	for _, tk := range pool {
		validateSingleTicket(t, tk)
		colorCounts[tk.Color]++

		sig := TicketSignature(tk.Grid)
		if usedTickets[sig] {
			t.Fatalf("Phát hiện 2 tờ vé trùng nhau hoàn toàn: %s", tk.ID)
		}
		usedTickets[sig] = true

		for r := 0; r < 9; r++ {
			rs := RowSignature(tk.Grid[r])
			if usedRows[rs] {
				t.Fatalf("Phát hiện 2 hàng ngang 5 số trùng nhau: %s (tờ %s hàng %d)", rs, tk.ID, r)
			}
			usedRows[rs] = true
			for c := 0; c < 9; c++ {
				if v := tk.Grid[r][c]; v > 0 {
					freq[v]++
				}
			}
		}
	}

	// Mỗi màu phải có đúng 4 tờ
	for _, c := range TicketPalette {
		if colorCounts[c.Hex] != 4 {
			t.Fatalf("Màu %s có %d tờ (kỳ vọng 4 tờ)", c.Name, colorCounts[c.Hex])
		}
	}

	// Kiểm tra mỗi cặp bù trừ (0,1), (2,3)... phủ đủ 1–90 không trùng
	for i := 0; i < len(pool); i += 2 {
		pairSeen := make(map[int]bool)
		for _, tk := range []Ticket{pool[i], pool[i+1]} {
			for r := 0; r < 9; r++ {
				for c := 0; c < 9; c++ {
					if v := tk.Grid[r][c]; v > 0 {
						pairSeen[v] = true
					}
				}
			}
		}
		if len(pairSeen) != 90 {
			t.Fatalf("Cặp tờ #%d và #%d chỉ phủ %d/90 số", pool[i].SheetNumber, pool[i+1].SheetNumber, len(pairSeen))
		}
	}

	// Trên toàn kho 48 tờ (24 cặp), mỗi số 1–90 xuất hiện đúng 24 lần
	for n := 1; n <= 90; n++ {
		if freq[n] != 24 {
			t.Fatalf("Số %d xuất hiện %d lần trong kho 48 tờ (kỳ vọng đúng 24 lần)", n, freq[n])
		}
	}
}
