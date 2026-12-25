package game

import (
	"fmt"
	"math/rand"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

type ColorSpec struct {
	Name string
	Hex  string
}

// 12 màu vé Lô Tô tương phản cao (mỗi màu 4 tờ = 48 tờ / 24 cặp bù trừ 1–90)
var TicketPalette = []ColorSpec{
	{Name: "Đỏ", Hex: "#dc2626"},
	{Name: "Xanh lá", Hex: "#16a34a"},
	{Name: "Xanh dương", Hex: "#2563eb"},
	{Name: "Vàng nghệ", Hex: "#ca8a04"},
	{Name: "Tím", Hex: "#7c3aed"},
	{Name: "Hồng", Hex: "#db2777"},
	{Name: "Cam", Hex: "#ea580c"},
	{Name: "Xanh ngọc", Hex: "#0d9488"},
	{Name: "Nâu đất", Hex: "#92400e"},
	{Name: "Xanh navy", Hex: "#1e3a8a"},
	{Name: "Xanh rêu", Hex: "#4d7c0f"},
	{Name: "Xám đá", Hex: "#475569"},
}

const SheetsPerColor = 4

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

// RowSignature tạo chữ ký chuẩn cho 1 hàng ngang 5 số (chống trùng điều kiện thắng KINH!)
func RowSignature(row [9]int) string {
	nums := make([]int, 0, 5)
	for _, v := range row {
		if v > 0 {
			nums = append(nums, v)
		}
	}
	sort.Ints(nums)
	parts := make([]string, len(nums))
	for i, n := range nums {
		parts[i] = strconv.Itoa(n)
	}
	return strings.Join(parts, "-")
}

// TicketSignature tạo chữ ký duy nhất cho cả tờ vé 45 số
func TicketSignature(grid [9][9]int) string {
	var b strings.Builder
	for r := 0; r < 9; r++ {
		if r > 0 {
			b.WriteByte('|')
		}
		b.WriteString(RowSignature(grid[r]))
	}
	return b.String()
}

func registerTicketSignatures(t Ticket, usedTickets, usedRows map[string]bool) {
	if usedTickets != nil {
		usedTickets[TicketSignature(t.Grid)] = true
	}
	if usedRows != nil {
		for r := 0; r < 9; r++ {
			usedRows[RowSignature(t.Grid[r])] = true
		}
	}
}

func unregisterTicketSignatures(t Ticket, usedTickets, usedRows map[string]bool) {
	if usedTickets != nil {
		delete(usedTickets, TicketSignature(t.Grid))
	}
	if usedRows != nil {
		for r := 0; r < 9; r++ {
			delete(usedRows, RowSignature(t.Grid[r]))
		}
	}
}

func hasCollision(t Ticket, usedTickets, usedRows map[string]bool) bool {
	if usedTickets != nil && usedTickets[TicketSignature(t.Grid)] {
		return true
	}
	if usedRows != nil {
		for r := 0; r < 9; r++ {
			if usedRows[RowSignature(t.Grid[r])] {
				return true
			}
		}
	}
	return false
}

// GenerateTicketPool tạo kho 48 tờ vé (12 màu x 4 tờ/màu = 24 cặp bù trừ 1–90),
// đảm bảo 0 tờ trùng nhau, 0 hàng 5 số trùng nhau và mỗi số 1–90 xuất hiện đúng 24 lần.
func GenerateTicketPool(round int) []Ticket {
	pool, _, _ := GenerateTicketPoolWithTracking(round)
	return pool
}

func GenerateTicketPoolWithTracking(round int) ([]Ticket, map[string]bool, map[string]bool) {
	usedTickets := make(map[string]bool, len(TicketPalette)*SheetsPerColor)
	usedRows := make(map[string]bool, len(TicketPalette)*SheetsPerColor*9)
	pool := make([]Ticket, 0, len(TicketPalette)*SheetsPerColor)

	sheetNo := 1
	pairsPerColor := SheetsPerColor / 2
	for _, c := range TicketPalette {
		for p := 0; p < pairsPerColor; p++ {
			idA := fmt.Sprintf("R%d-S%02d", round, sheetNo)
			idB := fmt.Sprintf("R%d-S%02d", round, sheetNo+1)
			tA, tB := GenerateUniqueTicketPair(idA, idB, c.Hex, c.Name, sheetNo, sheetNo+1, usedTickets, usedRows)
			pool = append(pool, tA, tB)
			sheetNo += 2
		}
	}
	return pool, usedTickets, usedRows
}

// GenerateUniqueTicketPair sinh 1 cặp 2 tờ vé phủ trọn 90 số (1–90) không chồng lấn nhau,
// đồng thời đảm bảo không trùng nguyên tờ hoặc trùng bất kỳ hàng 5 số nào trong usedTickets/usedRows.
func GenerateUniqueTicketPair(
	idA, idB, colorHex, colorName string,
	sheetA, sheetB int,
	usedTickets, usedRows map[string]bool,
) (Ticket, Ticket) {
	for attempt := 0; attempt < 200; attempt++ {
		tA, tB := generateComplementaryPair(idA, idB, colorHex, colorName, sheetA, sheetB)
		if hasCollision(tA, usedTickets, usedRows) || hasCollision(tB, usedTickets, usedRows) {
			continue
		}
		// Kiểm tra nội bộ cặp A và B không trùng hàng (mặc dù vốn không chung số nào)
		tempRows := make(map[string]bool, 18)
		dupInside := false
		for r := 0; r < 9; r++ {
			sigA := RowSignature(tA.Grid[r])
			if tempRows[sigA] {
				dupInside = true
				break
			}
			tempRows[sigA] = true
		}
		if dupInside {
			continue
		}
		for r := 0; r < 9; r++ {
			sigB := RowSignature(tB.Grid[r])
			if tempRows[sigB] {
				dupInside = true
				break
			}
			tempRows[sigB] = true
		}
		if dupInside {
			continue
		}

		registerTicketSignatures(tA, usedTickets, usedRows)
		registerTicketSignatures(tB, usedTickets, usedRows)
		return tA, tB
	}

	// Fallback cực hiếm: vẫn đảm bảo cặp 90 số hợp lệ
	tA, tB := generateComplementaryPair(idA, idB, colorHex, colorName, sheetA, sheetB)
	registerTicketSignatures(tA, usedTickets, usedRows)
	registerTicketSignatures(tB, usedTickets, usedRows)
	return tA, tB
}

func GenerateUniqueTicket(id, colorHex, colorName string, sheetNo int, usedTickets, usedRows map[string]bool) Ticket {
	for attempt := 0; attempt < 200; attempt++ {
		t := GenerateTicket(id, colorHex)
		t.SheetNumber = sheetNo
		t.ColorName = colorName
		t.Marked = []int{}
		if !hasCollision(t, usedTickets, usedRows) {
			registerTicketSignatures(t, usedTickets, usedRows)
			return t
		}
	}
	t := GenerateTicket(id, colorHex)
	t.SheetNumber = sheetNo
	t.ColorName = colorName
	t.Marked = []int{}
	registerTicketSignatures(t, usedTickets, usedRows)
	return t
}

func generateComplementaryPair(idA, idB, colorHex, colorName string, sheetA, sheetB int) (Ticket, Ticket) {
	// Số lượng phần tử mỗi cột: cột 0 = 9, cột 1..7 = 10, cột 8 = 11 (tổng = 90)
	poolSizes := [9]int{9, 10, 10, 10, 10, 10, 10, 10, 11}
	// Giới hạn tối thiểu của tờ A để cả A và B đều nằm trong [3..6] mỗi cột
	minA := [9]int{3, 4, 4, 4, 4, 4, 4, 4, 5}
	colTotalsA := minA
	extraNeeded := 9 // 45 - (3 + 7*4 + 5) = 9
	for extraNeeded > 0 {
		c := randomIntn(9)
		if colTotalsA[c] < 6 {
			colTotalsA[c]++
			extraNeeded--
		}
	}
	var colTotalsB [9]int
	for c := 0; c < 9; c++ {
		colTotalsB[c] = poolSizes[c] - colTotalsA[c]
	}

	maskA := buildMaskFromColTotals(colTotalsA)
	maskB := buildMaskFromColTotals(colTotalsB)

	var gridA, gridB [9][9]int
	for c := 0; c < 9; c++ {
		pool := getColumnPool(c)
		shuffleInts(pool)

		pickedA := append([]int(nil), pool[:colTotalsA[c]]...)
		pickedB := append([]int(nil), pool[colTotalsA[c]:]...)
		sort.Ints(pickedA)
		sort.Ints(pickedB)

		idxA := 0
		idxB := 0
		for r := 0; r < 9; r++ {
			if maskA[r][c] {
				gridA[r][c] = pickedA[idxA]
				idxA++
			}
			if maskB[r][c] {
				gridB[r][c] = pickedB[idxB]
				idxB++
			}
		}
	}

	tA := Ticket{
		ID:          idA,
		SheetNumber: sheetA,
		Color:       colorHex,
		ColorName:   colorName,
		Grid:        gridA,
		Marked:      []int{},
	}
	tB := Ticket{
		ID:          idB,
		SheetNumber: sheetB,
		Color:       colorHex,
		ColorName:   colorName,
		Grid:        gridB,
		Marked:      []int{},
	}
	return tA, tB
}

// buildMaskFromColTotals phân bổ tổng số ô mỗi cột (trong [3..6], tổng 45)
// vào 3 bảng con 3x9 sao cho mỗi bảng có đúng [5, 5, 5] số theo hàng và {1, 2} theo cột.
func buildMaskFromColTotals(colTotals [9]int) [9][9]bool {
	var extras [9]int
	for c := 0; c < 9; c++ {
		extras[c] = colTotals[c] - 3
	}

	// Phân bổ extras (tổng = 18) vào 3 bảng con, mỗi bảng nhận đúng 6 cột có 2 số
	var blockColCounts [3][9]int
	for b := 0; b < 3; b++ {
		for c := 0; c < 9; c++ {
			blockColCounts[b][c] = 1
		}
	}

	blockUsed := [3]int{0, 0, 0}
	cols := permInts(9)
	sort.SliceStable(cols, func(i, j int) bool {
		return extras[cols[i]] > extras[cols[j]]
	})

	for _, c := range cols {
		need := extras[c]
		if need <= 0 {
			continue
		}
		blocks := []int{0, 1, 2}
		shuffleInts(blocks)
		sort.SliceStable(blocks, func(i, j int) bool {
			return blockUsed[blocks[i]] < blockUsed[blocks[j]]
		})
		for _, b := range blocks {
			if need == 0 {
				break
			}
			if blockUsed[b] < 6 {
				blockColCounts[b][c] = 2
				blockUsed[b]++
				need--
			}
		}
	}

	var mask [9][9]bool
	for block := 0; block < 3; block++ {
		startRow := block * 3
		rowCounts := [3]int{0, 0, 0}
		for _, targetCount := range []int{2, 1} {
			order := permInts(9)
			for _, c := range order {
				if blockColCounts[block][c] != targetCount {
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
	return mask
}

// GenerateTicket tạo 1 tờ vé Lô Tô Việt Nam chuẩn 9 hàng x 9 cột (45 số, 3 bảng 3x9)
func GenerateTicket(id, color string) Ticket {
	var mask [9][9]bool

	for block := 0; block < 3; block++ {
		startRow := block * 3
		colCounts := [9]int{1, 1, 1, 1, 1, 1, 1, 1, 1}
		perm := permInts(9)
		for i := 0; i < 6; i++ {
			colCounts[perm[i]] = 2
		}

		rowCounts := [3]int{0, 0, 0}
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
		ID:     id,
		Color:  color,
		Grid:   grid,
		Marked: []int{},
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
