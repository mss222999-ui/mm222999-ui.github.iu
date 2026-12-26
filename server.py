"""STUDIO CK local application server.
Run with: python server.py
"""
import http.server
import socketserver
import json
import os
import webbrowser
import threading
import tempfile
import shutil
import hashlib
import hmac
import datetime
import socket
from pathlib import Path

PORT = 8000
# Initial admin password for the destructive "delete all data" action.
# Change this value before sharing the software with anyone.
RESET_PASSWORD_SALT = bytes.fromhex("2e93b4985346a68ba885c93c1e782114")
RESET_PASSWORD_HASH = bytes.fromhex("0b61f9e69b217957a2ffe1beda4575ac2e7b49ee7fed21e2eaf1e5ac51429d9d")
RESET_PASSWORD_ITERATIONS = 310000

def verify_reset_password(candidate):
    if not isinstance(candidate, str):
        return False
    test_hash = hashlib.pbkdf2_hmac(
        "sha256", candidate.encode("utf-8"),
        RESET_PASSWORD_SALT, RESET_PASSWORD_ITERATIONS
    )
    return hmac.compare_digest(test_hash, RESET_PASSWORD_HASH)

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data.json"
DEFAULT_DATA = {
    "sales": [], "purchases": [], "stock": [], "ledger": [], "debts": [],
    "invoices": [], "invoicePayments": [], "services": [], "businessProfile": {}, "themePrefs": {}, "voiceAnnouncement": {},
    "cashNotes": {"1000": 0, "500": 0, "200": 0, "100": 0, "50": 0, "20": 0, "10": 0, "5": 0, "2": 0, "1": 0},
    "cashUpdated": "এখনো হিসাব করা হয়নি", "theme": "light", "lang": "bn"
}

if not DATA_FILE.exists():
    DATA_FILE.write_text(json.dumps(DEFAULT_DATA, ensure_ascii=False, indent=2), encoding="utf-8")

class StudioCKHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def _send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split("?", 1)[0] == "/api/data":
            try:
                data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
                if not isinstance(data, dict):
                    raise ValueError("ডেটা ফাইলের ফরম্যাট সঠিক নয়")
                data.setdefault("debts", [])
                data.setdefault("invoices", [])
                data.setdefault("invoicePayments", [])
                data.setdefault("services", [])
                data.setdefault("businessProfile", {})
                data.setdefault("themePrefs", {})
                data.setdefault("voiceAnnouncement", {})
                self._send_json(200, data)
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return
        if self.path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        if self.path == "/api/reset":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if length <= 0 or length > 1024 * 1024:
                    self._send_json(413, {"error": "অনুরোধের আকার গ্রহণযোগ্য নয়"})
                    return
                payload = json.loads(self.rfile.read(length).decode("utf-8"))
                if not verify_reset_password(payload.get("password")):
                    self._send_json(403, {"error": "ভুল অ্যাডমিন পাসওয়ার্ড"})
                    return
                # Keep a timestamped backup before clearing any business data.
                if DATA_FILE.exists():
                    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
                    backup_file = BASE_DIR / f"data_backup_before_reset_{stamp}.json"
                    shutil.copy2(DATA_FILE, backup_file)
                fd, temp_name = tempfile.mkstemp(prefix="reset_", suffix=".tmp", dir=str(BASE_DIR))
                try:
                    with os.fdopen(fd, "w", encoding="utf-8") as handle:
                        json.dump(DEFAULT_DATA, handle, ensure_ascii=False, indent=2)
                        handle.flush()
                        os.fsync(handle.fileno())
                    os.replace(temp_name, DATA_FILE)
                finally:
                    if os.path.exists(temp_name):
                        os.remove(temp_name)
                self._send_json(200, {"status": "reset", "backup_created": True})
            except Exception as exc:
                self._send_json(400, {"error": str(exc)})
            return
        if self.path != "/api/data":
            self._send_json(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 30 * 1024 * 1024:
                self._send_json(413, {"error": "ডেটার আকার গ্রহণযোগ্য নয়"})
                return
            parsed = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(parsed, dict):
                raise ValueError("ডেটা অবশ্যই JSON object হতে হবে")
            for key in ("sales", "purchases", "stock", "ledger", "debts", "invoices", "invoicePayments", "services"):
                parsed.setdefault(key, [])
            for key in ("businessProfile", "themePrefs", "voiceAnnouncement"):
                parsed.setdefault(key, {})
            # Atomic replacement prevents a partially-written data.json on interruption.
            fd, temp_name = tempfile.mkstemp(prefix="data_", suffix=".tmp", dir=str(BASE_DIR))
            try:
                with os.fdopen(fd, "w", encoding="utf-8") as handle:
                    json.dump(parsed, handle, ensure_ascii=False, indent=2)
                    handle.flush()
                    os.fsync(handle.fileno())
                os.replace(temp_name, DATA_FILE)
            finally:
                if os.path.exists(temp_name):
                    os.remove(temp_name)
            self._send_json(200, {"status": "saved"})
        except Exception as exc:
            self._send_json(400, {"error": str(exc)})

    def log_message(self, fmt, *args):
        pass

class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True

if __name__ == "__main__":
    url = f"http://localhost:{PORT}"
    # If already running, simply open the existing app instead of starting a duplicate server.
    probe = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    already_running = probe.connect_ex(("127.0.0.1", PORT)) == 0
    probe.close()
    if already_running:
        webbrowser.open(url)
    else:
        print("STUDIO CK server starting:", url)
        threading.Timer(1.0, lambda: webbrowser.open(url)).start()
        with ThreadingTCPServer(("127.0.0.1", PORT), StudioCKHandler) as httpd:
            try:
                httpd.serve_forever()
            except KeyboardInterrupt:
                print("\nসার্ভার বন্ধ করা হয়েছে।")
