# Lô Tô Việt Nam — Mạng LAN (`loto-lan.exe`)

Ứng dụng web chơi Lô Tô Việt Nam 9x9 chuẩn (45 số, 1–90) chạy nội bộ trong mạng LAN, đóng gói thành **1 file `.exe` duy nhất** cho Windows.

## Cách chạy nhanh
1. Click đúp `loto-lan.exe` trên máy tính làm Host.
2. Khi hiện bảng **Windows Security Alert**, tích chọn **Private networks** và bấm **Allow access**.
3. Trình duyệt tự mở trang Host tại cổng `8080` (`/host.html`).
4. Bấm **Copy Link** ở góc trên để gửi link LAN vào nhóm chat (Zalo/Teams/Slack) cho mọi người cùng mở trình duyệt trên PC và chơi.

## Tính năng chính
- **Vé Lô Tô chuẩn Việt Nam 9x9**: 3 bảng nhỏ 3x9, mỗi hàng đúng 5 số, đúng dải cột (1–9, 10–19, ..., 80–90), tăng dần theo cột, không trùng.
- **Host Control**: Bảng số 1–90, bốc số bằng nút hoặc phím `Space`, chế độ tự động bốc (`3s` / `5s` / `7s`), giọng đọc tiếng Việt + câu rao Lô Tô (Web Speech API + Web Audio API, 100% offline), mở thêm tab Player để vừa làm cái vừa chơi.
- **Player PC**: Cầm 1–3 tờ vé đặt cạnh nhau, chọn màu giấy vé truyền thống, đổi vé trước khi bắt đầu, tự lưu phiên chơi & các ô đã đánh dấu vào `localStorage` (không mất khi F5), thanh sidebar hiển thị số vừa gọi + 5 số gần nhất + danh sách người chơi + chat & nút cà khịa nhanh.
- **Cảnh báo "Chờ" & Dò chéo "KINH!"**: Tự động báo số người đang chờ 1 số; khi có người bấm `KINH!`, toàn bộ phòng thấy ngay bảng dò chéo công khai 5 con số kèm hiệu ứng âm thanh thắng / kinh hụt.

## Tự biên dịch lại (nếu chỉnh sửa code)
Cài đặt Go (>= 1.19), sau đó chạy `build.bat` hoặc:
```bash
go mod tidy
go test ./...
GOOS=windows GOARCH=amd64 go build -ldflags="-s -w" -o loto-lan.exe .
```
