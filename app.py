import json
import socket
import sys
sys.path.insert(0, "Pb2")
import guild_pb2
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

    def send_guild_request(self, action: str, uid: str, region: str):
        req = guild_pb2.GuildRequest(
            action=action,
            uid=uid,
            region=region,
            version=self.version
        )
        data = req.SerializeToString()
        print(f"[Bot TX] {len(data)} bytes: {data.hex()}")
        self.send_packet(data)

    def receive_guild_response(self):
        raw = self.sock.recv(4096)
        resp = guild_pb2.GuildResponse()
        resp.ParseFromString(raw)
        return resp

    def close(self):
        self.running = False
        if self.sock:
            self.sock.close()

if __name__ == "__main__":
    cfg = load_config()
    print(f"=== Guild TCP Bot ({cfg['version']}) ===")
    bot = GuildTCPBot("127.0.0.1", 9090, cfg["version"])
    try:
        bot.connect()
        bot.send_guild_request("guild_login_test", cfg["accounts"][0]["uid"], cfg["region"])
        resp = bot.receive_guild_response()
        print(f"[Bot RX] status={resp.status}, message={resp.message}, version={resp.version}")
    except ConnectionRefusedError:
        print("[!] Server nahi chal raha. Pehle `python mock_server.py` start karein.")
    finally:
        bot.close()
