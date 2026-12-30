import requests

class GuildAPI:
    def __init__(self, base_url: str, version: str = "OB56"):
        self.base_url = base_url.rstrip("/")
        self.version = version

    def get_headers(self, token: str = "") -> dict:
        return {
            "Content-Type": "application/octet-stream",
            "ReleaseVersion": self.version,
            "Authorization": f"Bearer {token}" if token else "",
        }

    def fetch_guild_info(self, guild_id: str, token: str = ""):
        # Replace with your own test endpoint
        return {
            "guild_id": guild_id,
            "status": "template_ready",
            "version": self.version,
        }
