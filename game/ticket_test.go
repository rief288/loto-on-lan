package game

import "testing"

func TestGenerateTicketRules(t *testing.T) {
	for iter := 0; iter < 500; iter++ {
		tk := GenerateTicket("", "#fef08a")
		seen := make(map[int]bool)

		// 1. Mỗi hàng có đúng 5 số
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

		// 2. Mỗi cột đúng dải và tăng dần từ trên xuống dưới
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
}
