import json
import socket
import threading
from APIS.guild_api import GuildAPI

def load_config():
    with open("accounts.json", "r", encoding="utf-8") as f:
        return json.load(f)

class GuildTCPBot:
    def __init__(self, host: str, port: int, version: str):
        self.host = host
        self.port = port
        self.version = version
        self.sock = None
        self.running = False
        self.api = GuildAPI(base_url=f"https://{host}", version=version)

    def connect(self):
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self.sock.settimeout(10)
        self.sock.connect((self.host, self.port))
        self.running = True
        print(f"[+] Connected to {self.host}:{self.port} ({self.version})")

    def send_packet(self, payload: bytes):
        if self.sock and self.running:
            self.sock.sendall(payload)

    def listen(self):
        while self.running:
            try:
                data = self.sock.recv(4096)
                if not data:
                    print("[!] Connection closed by server")
                    break
                print(f"[RX] Received {len(data)} bytes: {data.hex()[:60]}...")
            except socket.timeout:
                continue
            except Exception as e:
                print(f"[!] Error: {e}")
                break

    def close(self):
        self.running = False
        if self.sock:
            self.sock.close()

if __name__ == "__main__":
    config = load_config()
    print(f"=== Guild TCP Bot ({config['version']}) ===")
    print("Loaded region:", config["region"])
    print("Template ready! Replace host/port with your test TCP server to connect.")
