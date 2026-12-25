@echo off
echo Dang tai thu vien va bien dich release\loto-lan.exe...
if not exist release mkdir release
go mod tidy
if errorlevel 1 (
    echo Loi: Khong tim thay Go. Hay cai Go roi thu lai.
    pause
    exit /b 1
)
go test ./...
if errorlevel 1 (
    echo Loi: Unit test that bai!
    pause
    exit /b 1
)
set GOOS=windows
set GOARCH=amd64
go build -ldflags="-s -w" -o release\loto-lan.exe .
if errorlevel 1 (
    echo Loi khi build!
    pause
    exit /b 1
)
echo Build thanh cong: release\loto-lan.exe
pause
