import sys

# Update server.py
with open("server.py", "r", encoding="utf-8") as f:
    content = f.read()

target1 = """    def get_all(self):
        with self.lock:
            try:
                with open(SESSIONS_FILE, "r", encoding="utf-8") as f:
                    sessions = json.load(f)
            except Exception:
                sessions = {}
            return list(sessions.values())"""

repl1 = """    def get_all(self):
        with self.lock:
            try:
                with open(SESSIONS_FILE, "r", encoding="utf-8") as f:
                    sessions = json.load(f)
            except Exception:
                sessions = {}
            return list(sessions.values())

    def get_all_logs(self):
        with self.lock:
            logs = []
            try:
                if os.path.exists(LOGS_FILE):
                    with open(LOGS_FILE, "r", encoding="utf-8") as f:
                        for line in f:
                            line = line.strip()
                            if line:
                                try:
                                    logs.append(json.loads(line))
                                except Exception:
                                    pass
            except Exception:
                pass
            return logs"""

target2 = """        if path == "/api/all_data":
            sessions = db.get_all()
            self._send_json({"status": "ok", "count": len(sessions), "sessions": sessions})
            return"""

repl2 = """        if path in ("/api/all_data", "/api/audit_data"):
            sessions = db.get_all()
            logs = db.get_all_logs()
            self._send_json({"status": "ok", "count": len(sessions), "sessions": sessions, "logs": logs})
            return"""

content = content.replace("\r\n", "\n")
if target1 in content:
    content = content.replace(target1, repl1, 1)
    print("Replaced target1 in server.py")
else:
    print("target1 not found in server.py")

if target2 in content:
    content = content.replace(target2, repl2, 1)
    print("Replaced target2 in server.py")
else:
    print("target2 not found in server.py")

with open("server.py", "w", encoding="utf-8", newline="\n") as f:
    f.write(content)
print("Updated server.py successfully.")
