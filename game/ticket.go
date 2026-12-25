package game

import (
	"fmt"
	"math/rand"
	"sort"
	"sync"
	"time"
)

type ColorSpec struct {
	Name string
	Hex  string
}

// 8 màu vé Lô Tô truyền thống (mỗi màu 2 tờ = 16 tờ)
var TicketPalette = []ColorSpec{
	{Name: "Đỏ", Hex: "#dc2626"},
	{Name: "Xanh lá", Hex: "#16a34a"},
	{Name: "Xanh dương", Hex: "#2563eb"},
	{Name: "Vàng nghệ", Hex: "#ca8a04"},
	{Name: "Tím", Hex: "#7c3aed"},
	{Name: "Hồng", Hex: "#db2777"},
	{Name: "Cam", Hex: "#ea580c"},
	{Name: "Xanh ngọc", Hex: "#0d9488"},
}

type Ticket struct {
	ID          string    `json:"id"`
	SheetNumber int       `json:"sheet_number"`
	Color       string    `json:"color"`
	ColorName   string    `json:"color_name"`
	OwnerID     string    `json:"owner_id,omitempty"`
	OwnerName   string    `json:"owner_name,omitempty"`
	Grid        [9][9]int `json:"grid"`   // 0 là ô trống, 1-90 là số
	Marked      []int     `json:"marked"` // Các số người chơi đã tự bấm đánh dấu
}

// GenerateTicketPool tạo bộ 16 tờ vé (8 màu x 2 tờ/màu) cho 1 ván chơi
func GenerateTicketPool(round int) []Ticket {
	pool := make([]Ticket, 0, len(TicketPalette)*2)
	sheetNo := 1
	for _, c := range TicketPalette {
		for k := 0; k < 2; k++ {
			id := fmt.Sprintf("R%d-S%02d", round, sheetNo)
			t := GenerateTicket(id, c.Hex)
			t.SheetNumber = sheetNo
			t.ColorName = c.Name
			pool = append(pool, t)
			sheetNo++
		}
	}
	return pool
}

var (
	rngMu sync.Mutex
	rng   = rand.New(rand.NewSource(time.Now().UnixNano()))
)

func shuffleInts(a []int) {
	rngMu.Lock()
	defer rngMu.Unlock()
	rng.Shuffle(len(a), func(i, j int) {
		a[i], a[j] = a[j], a[i]
	})
}

func permInts(n int) []int {
	rngMu.Lock()
	defer rngMu.Unlock()
	return rng.Perm(n)
}

func randomIntn(n int) int {
	rngMu.Lock()
	defer rngMu.Unlock()
	return rng.Intn(n)
}

// GenerateTicket tạo 1 tờ vé Lô Tô Việt Nam chuẩn 9 hàng x 9 cột (45 số, 3 bảng 3x9)
func GenerateTicket(id, color string) Ticket {
	var mask [9][9]bool

	// Tạo mặt nạ cho 3 bảng nhỏ (mỗi bảng 3 hàng x 9 cột, 15 số)
	for block := 0; block < 3; block++ {
		startRow := block * 3

		// Mỗi cột trong bảng 3x9 có ít nhất 1 số; chọn ngẫu nhiên 6 cột có 2 số (tổng = 15)
		colCounts := [9]int{1, 1, 1, 1, 1, 1, 1, 1, 1}
		perm := permInts(9)
		for i := 0; i < 6; i++ {
			colCounts[perm[i]] = 2
		}

		rowCounts := [3]int{0, 0, 0}

		// Phân bổ các cột có 2 số trước, sau đó đến cột có 1 số
		// Luôn ưu tiên điền vào hàng đang có ít số nhất để đảm bảo kết quả luôn là [5, 5, 5]
		for _, targetCount := range []int{2, 1} {
			cols := permInts(9)
			for _, c := range cols {
				if colCounts[c] != targetCount {
					continue
				}
				rows := pickLowestRows(rowCounts, targetCount)
				for _, r := range rows {
					mask[startRow+r][c] = true
					rowCounts[r]++
				}
			}
		}
	}

	// Điền số thật vào mặt nạ theo đúng dải từng cột và sắp xếp tăng dần từ trên xuống dưới
	var grid [9][9]int
	for c := 0; c < 9; c++ {
		var markedRows []int
		for r := 0; r < 9; r++ {
			if mask[r][c] {
				markedRows = append(markedRows, r)
			}
		}

		pool := getColumnPool(c)
		shuffleInts(pool)

		picked := append([]int(nil), pool[:len(markedRows)]...)
		sort.Ints(picked)

		for i, r := range markedRows {
			grid[r][c] = picked[i]
		}
	}

	if id == "" {
		id = fmt.Sprintf("T-%d", randomIntn(90000)+10000)
	}
	return Ticket{
		ID:    id,
		Color: color,
		Grid:  grid,
	}
}

func getColumnPool(col int) []int {
	start := col * 10
	end := start + 9
	if col == 0 {
		start = 1
	}
	if col == 8 {
		end = 90
	}
	pool := make([]int, 0, end-start+1)
	for n := start; n <= end; n++ {
		pool = append(pool, n)
	}
	return pool
}

func pickLowestRows(rowCounts [3]int, n int) []int {
	indices := []int{0, 1, 2}
	shuffleInts(indices)
	sort.SliceStable(indices, func(i, j int) bool {
		return rowCounts[indices[i]] < rowCounts[indices[j]]
	})
	return indices[:n]
}
