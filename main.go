package main

import (
	"embed"
	"encoding/json"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os/exec"
	"runtime"
	"strings"

	"loto-lan/game"
	"loto-lan/ws"
)

//go:embed web/*
var webFiles embed.FS

func main() {
	room := game.NewRoom()
	hub := ws.NewHub(room)

	// Lấy thư mục con "web" từ embed.FS
	subFS, err := fs.Sub(webFiles, "web")
	if err != nil {
		log.Fatal(err)
	}

	lanIP := getLocalLANIP()
	listener, port := listenAvailablePort(8080)
	defer listener.Close()

	playURL := fmt.Sprintf("http://%s:%d/", lanIP, port)
	hostURL := fmt.Sprintf("http://localhost:%d/host.html", port)

	fileServer := http.FileServer(http.FS(subFS))

	mux := http.NewServeMux()
	mux.HandleFunc("/ws", hub.ServeWS)
	mux.HandleFunc("/api/info", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]any{
			"play_url": playURL,
			"host_url": hostURL,
			"lan_ip":   lanIP,
			"port":     port,
		})
	})
	mux.HandleFunc("/host", func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, "/host.html", http.StatusFound)
	})
	mux.Handle("/", fileServer)

	fmt.Println("==========================================")
	fmt.Println("   LO TO VIET NAM - MANG LAN SERVER")
	fmt.Println("==========================================")
	fmt.Printf("  Trang Host (Quan tri): %s\n", hostURL)
	fmt.Printf("  Link gui nguoi choi  : %s\n", playURL)
	fmt.Println("==========================================")
	fmt.Println("Nhan Ctrl+C de tat server.")

	openBrowser(hostURL)

	if err := http.Serve(listener, mux); err != nil {
		log.Fatal(err)
	}
}

func listenAvailablePort(startPort int) (net.Listener, int) {
	for p := startPort; p < startPort+50; p++ {
		ln, err := net.Listen("tcp", fmt.Sprintf("0.0.0.0:%d", p))
		if err == nil {
			return ln, p
		}
	}
	log.Fatal("Không tìm thấy port trống!")
	return nil, 0
}

func getLocalLANIP() string {
	ifaces, err := net.Interfaces()
	if err != nil {
		return "127.0.0.1"
	}

	var fallback string
	for _, iface := range ifaces {
		if iface.Flags&net.FlagUp == 0 || iface.Flags&net.FlagLoopback != 0 {
			continue
		}
		name := strings.ToLower(iface.Name)
		if strings.Contains(name, "vethernet") ||
			strings.Contains(name, "wsl") ||
			strings.Contains(name, "vmware") ||
			strings.Contains(name, "virtualbox") ||
			strings.Contains(name, "docker") ||
			strings.Contains(name, "tailscale") ||
			strings.Contains(name, "zerotier") ||
			strings.Contains(name, "bluetooth") ||
			strings.Contains(name, "hyper-v") {
			continue
		}

		addrs, err := iface.Addrs()
		if err != nil {
			continue
		}
		for _, addr := range addrs {
			ipNet, ok := addr.(*net.IPNet)
			if !ok || ipNet.IP.To4() == nil {
				continue
			}
			ipStr := ipNet.IP.String()
			if strings.HasPrefix(ipStr, "192.168.") || strings.HasPrefix(ipStr, "10.") {
				return ipStr
			}
			if fallback == "" {
				fallback = ipStr
			}
		}
	}
	if fallback != "" {
		return fallback
	}
	return "127.0.0.1"
}

func openBrowser(url string) {
	switch runtime.GOOS {
	case "windows":
		exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	case "darwin":
		exec.Command("open", url).Start()
	default:
		exec.Command("xdg-open", url).Start()
	}
}
