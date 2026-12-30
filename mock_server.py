import socket
import sys
sys.path.insert(0, "Pb2")
import guild_pb2

HOST = "127.0.0.1"
PORT = 9090

def start_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    server.bind((HOST, PORT))
    server.listen(1)
    print(f"[Mock Server] Listening on {HOST}:{PORT} (Protobuf Mode)...")

    conn, addr = server.accept()
    print(f"[Mock Server] Bot connected from {addr}")

    try:
        while True:
            data = conn.recv(4096)
            if not data:
                print("[Mock Server] Bot disconnected.")
                break

            req = guild_pb2.GuildRequest()
            req.ParseFromString(data)
            print(f"[Mock Server RX] {len(data)} binary bytes -> action={req.action}, uid={req.uid}, region={req.region}, version={req.version}")

            reply = guild_pb2.GuildResponse(
                status="ok",
                message="Protobuf guild packet received!",
                version="OB56"
            )
            conn.sendall(reply.SerializeToString())
    finally:
        conn.close()
        server.close()

if __name__ == "__main__":
    start_server()
