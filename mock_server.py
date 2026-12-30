import socket
import json

HOST = "127.0.0.1"
PORT = 9090

def start_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    server.bind((HOST, PORT))
    server.listen(1)
    print(f"[Mock Server] Listening on {HOST}:{PORT} ...")

    conn, addr = server.accept()
    print(f"[Mock Server] Bot connected from {addr}")

    try:
        while True:
            data = conn.recv(4096)
            if not data:
                print("[Mock Server] Bot disconnected.")
                break

            decoded = data.decode("utf-8", errors="ignore")
            print(f"[Mock Server RX] {len(data)} bytes: {decoded}")

            reply = json.dumps({
                "status": "ok",
                "message": "Guild test packet received!",
                "version": "OB56"
            }).encode("utf-8")
            conn.sendall(reply)
    finally:
        conn.close()
        server.close()

if __name__ == "__main__":
    start_server()
