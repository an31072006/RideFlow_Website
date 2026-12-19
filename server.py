import os
import sys

# Ensure UTF-8 console output on Windows
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    try:
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

import json
import csv
import time
import socket
import threading
import ctypes
import re
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

# Path configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = os.path.join(BASE_DIR, "ride_hailing_adaptive_web")
DATA_DIR = os.path.join(BASE_DIR, "survey_data")
os.makedirs(DATA_DIR, exist_ok=True)

SESSIONS_FILE = os.path.join(DATA_DIR, "survey_sessions.json")
LOGS_FILE = os.path.join(DATA_DIR, "survey_logs.jsonl")
CSV_FILE = os.path.join(DATA_DIR, "survey_summary.csv")
COUNTER_FILE = os.path.join(DATA_DIR, "participant_counter.json")

# Thread safety lock
DATA_LOCK = threading.Lock()

# Windows Keep-Awake to prevent PC sleep / network disconnection
ES_CONTINUOUS = 0x80000000
ES_SYSTEM_REQUIRED = 0x00000001
ES_DISPLAY_REQUIRED = 0x00000002

def _sleep_keepalive_loop():
    while True:
        try:
            if os.name == 'nt':
                ctypes.windll.kernel32.SetThreadExecutionState(
                    ES_CONTINUOUS | ES_SYSTEM_REQUIRED
                )
        except Exception:
            pass
        time.sleep(30)

def prevent_sleep():
    try:
        if os.name == 'nt':
            ctypes.windll.kernel32.SetThreadExecutionState(
                ES_CONTINUOUS | ES_SYSTEM_REQUIRED
            )
            t = threading.Thread(target=_sleep_keepalive_loop, daemon=True)
            t.start()
            print("[INFO] Windows Sleep Prevention Active: Anti-Sleep Loop Enabled")
    except Exception as e:
        print("[WARN] Could not set sleep prevention:", e)

# Data Manager
class SurveyDataManager:
    def __init__(self):
        self.lock = threading.Lock()
        self._init_files()

    def _init_files(self):
        with self.lock:
            if not os.path.exists(SESSIONS_FILE):
                with open(SESSIONS_FILE, "w", encoding="utf-8") as f:
                    json.dump({}, f, ensure_ascii=False, indent=2)
            if not os.path.exists(COUNTER_FILE):
                with open(COUNTER_FILE, "w", encoding="utf-8") as f:
                    json.dump({"last_num": 0, "clients": {}}, f, indent=2)
            if not os.path.exists(CSV_FILE):
                self._write_csv_headers()

    def _write_csv_headers(self):
        headers = [
            "Participant_ID", "Session_ID", "Interface_Version", "Order_Group",
            "Task_Success", "Completion_Time_Sec", "Total_Clicks", "Task_Errors",
            "Blocked_Attempts", "Guidance_Events", "SUS_Score",
            "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10",
            "Timestamp"
        ]
        with open(CSV_FILE, "w", encoding="utf-8-sig", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(headers)

    def get_completed_participant_numbers(self):
        completed = set()
        try:
            if os.path.exists(SESSIONS_FILE):
                with open(SESSIONS_FILE, "r", encoding="utf-8") as f:
                    sessions = json.load(f)
                for s in sessions.values():
                    pid = s.get("participant_id", "")
                    if s.get("usability_score") is not None or s.get("survey_responses"):
                        m = re.search(r"P(\d+)", str(pid), re.IGNORECASE)
                        if m:
                            completed.add(int(m.group(1)))
        except Exception:
            pass
        return completed

    def get_current_max_participant(self):
        completed = self.get_completed_participant_numbers()
        return max(completed) if completed else 0

    def get_next_participant(self, token="", force_next=False, requested_pid=None):
        with self.lock:
            try:
                with open(COUNTER_FILE, "r", encoding="utf-8") as f:
                    cdata = json.load(f)
            except Exception:
                cdata = {"last_num": 0, "tokens": {}}

            if not isinstance(cdata, dict):
                cdata = {"last_num": 0, "tokens": {}}
            if "tokens" not in cdata or not isinstance(cdata["tokens"], dict):
                cdata["tokens"] = {}

            now = time.time()
            completed = self.get_completed_participant_numbers()

            # 1. Neu client chi dinh cu the mot ma (requested_pid):
            if requested_pid:
                m = re.search(r"P?(\d+)", str(requested_pid), re.IGNORECASE)
                if m:
                    num = int(m.group(1))
                    pid = f"P{num:02d}"
                    cdata["last_num"] = num
                    if token:
                        cdata["tokens"][token] = {"pid": pid, "time": now}
                    with open(COUNTER_FILE, "w", encoding="utf-8") as f:
                        json.dump(cdata, f, indent=2)
                    return pid

            # 2. Neu token da co ma: giu nguyen ma cho nguoi do (refresh safe)
            if token and token in cdata["tokens"] and not force_next:
                tok_info = cdata["tokens"][token]
                t_pid = tok_info.get("pid") if isinstance(tok_info, dict) else str(tok_info)
                m = re.search(r"P(\d+)", t_pid, re.IGNORECASE)
                t_num = int(m.group(1)) if m else None
                if t_num:
                    cdata["tokens"][token] = {"pid": t_pid, "time": now}
                    with open(COUNTER_FILE, "w", encoding="utf-8") as f:
                        json.dump(cdata, f, indent=2)
                    return t_pid

            # 3. Cap phat ma P cho nguoi moi:
            # QUY TAC BAT BUOC: Luon luon tim so P nho nhat tu 1 den 40 CHUA HOAN THANH.
            # Ai vao tiep theo cung phai lam cho xong P do (vi du P12) roi moi duoc chuyen sang P15.
            candidate_num = None
            for n in range(1, 41):
                if n not in completed:
                    candidate_num = n
                    break

            if candidate_num is None:
                candidate_num = 1

            pid = f"P{candidate_num:02d}"
            cdata["last_num"] = candidate_num
            if token:
                cdata["tokens"][token] = {"pid": pid, "time": now}

            with open(COUNTER_FILE, "w", encoding="utf-8") as f:
                json.dump(cdata, f, indent=2)

            return pid

    def reset_participant_counter(self):
        with self.lock:
            cdata = {"last_num": 0, "tokens": {}}
            with open(COUNTER_FILE, "w", encoding="utf-8") as f:
                json.dump(cdata, f, indent=2)
            return "P01"

    def save_session(self, session_data):
        with self.lock:
            sess_id = session_data.get("session_id") or f"sess_{int(time.time()*1000)}"
            try:
                with open(SESSIONS_FILE, "r", encoding="utf-8") as f:
                    all_sessions = json.load(f)
            except Exception:
                all_sessions = {}

            # Merge existing or add new
            existing = all_sessions.get(sess_id, {})
            existing.update(session_data)
            existing["last_updated"] = time.strftime("%Y-%m-%d %H:%M:%S")
            all_sessions[sess_id] = existing

            # Atomic JSON save
            tmp_json = SESSIONS_FILE + ".tmp"
            with open(tmp_json, "w", encoding="utf-8") as f:
                json.dump(all_sessions, f, ensure_ascii=False, indent=2)
            os.replace(tmp_json, SESSIONS_FILE)

            # Rebuild summary CSV safely
            self._rebuild_csv(all_sessions)
            return len(all_sessions)

    def _rebuild_csv(self, all_sessions):
        headers = [
            "Participant_ID", "Session_ID", "Interface_Version", "Order_Group",
            "Task_Success", "Completion_Time_Sec", "Total_Clicks", "Task_Errors",
            "Blocked_Attempts", "Guidance_Events", "SUS_Score",
            "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10",
            "Timestamp"
        ]
        tmp_csv = CSV_FILE + ".tmp"
        with open(tmp_csv, "w", encoding="utf-8-sig", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(headers)
            for s in sorted(all_sessions.values(), key=lambda x: x.get("participant_id", "")):
                resp = s.get("survey_responses", {}) or {}
                row = [
                    s.get("participant_id", ""),
                    s.get("session_id", ""),
                    s.get("interface_version", ""),
                    s.get("order_group", ""),
                    1 if s.get("task_success") else 0,
                    s.get("completion_time_sec", 0),
                    s.get("total_clicks", 0),
                    s.get("task_errors", 0),
                    s.get("blocked_attempts", 0),
                    s.get("guidance_events", 0),
                    s.get("usability_score", ""),
                    resp.get("q1", ""),
                    resp.get("q2", ""),
                    resp.get("q3", ""),
                    resp.get("q4", ""),
                    resp.get("q5", ""),
                    resp.get("q6", ""),
                    resp.get("q7", ""),
                    resp.get("q8", ""),
                    resp.get("q9", ""),
                    resp.get("q10", ""),
                    s.get("timestamp", "")
                ]
                writer.writerow(row)
        os.replace(tmp_csv, CSV_FILE)

    def append_logs(self, logs_list):
        if not logs_list:
            return
        with self.lock:
            with open(LOGS_FILE, "a", encoding="utf-8") as f:
                for entry in logs_list:
                    f.write(json.dumps(entry, ensure_ascii=False) + "\n")

    def get_all(self):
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
            return logs

db = SurveyDataManager()

class RideFlowServerHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def log_message(self, format, *args):
        # Keep console output informative but clean
        path = args[0] if len(args) > 0 else ""
        if "/api/" in str(path):
            print(f"[API] {self.address_string()} - {format % args}")

    def end_headers(self):
        # Add CORS & Cache headers
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, ngrok-skip-browser-warning")
        self.send_header("Cache-Control", "no-cache, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        # Handle API routes
        if path == "/api/next_participant":
            parsed_query = parse_qs(parsed.query)
            token = parsed_query.get("token", [""])[0]
            force = parsed_query.get("force_next", ["0"])[0] in ("1", "true", "yes")
            set_num = parsed_query.get("set_num", [None])[0]
            req_pid = f"P{int(set_num):02d}" if set_num and set_num.isdigit() else None

            pid = db.get_next_participant(token=token, force_next=force, requested_pid=req_pid)
            num_match = re.search(r"\d+", pid)
            num = int(num_match.group(0)) if num_match else 1
            order_group = "V1_FIRST" if num <= 20 else "V2_FIRST"
            default_ver = "v1" if num <= 20 else "v2"

            self._send_json({
                "status": "ok",
                "participant_id": pid,
                "number": num,
                "order_group": order_group,
                "interface_version": default_ver
            })
            return

        if path in ("/api/reset_counter", "/api/reset_participant_counter"):
            pid = db.reset_participant_counter()
            self._send_json({
                "status": "ok",
                "participant_id": "P01",
                "number": 1,
                "order_group": "V1_FIRST",
                "interface_version": "v1"
            })
            return

        if path == "/api/current_counter":
            with db.lock:
                completed = db.get_completed_participant_numbers()
                next_num = 1
                for n in range(1, 41):
                    if n not in completed:
                        next_num = n
                        break
                last_completed = max(completed) if completed else 0
            self._send_json({
                "status": "ok",
                "completed_count": len(completed),
                "completed_participants": sorted(list(completed)),
                "last_num": last_completed,
                "last_pid": f"P{last_completed:02d}" if last_completed > 0 else "None",
                "next_pid": f"P{next_num:02d}"
            })
            return

        if path in ("/api/all_data", "/api/audit_data"):
            sessions = db.get_all()
            logs = db.get_all_logs()
            self._send_json({"status": "ok", "count": len(sessions), "sessions": sessions, "logs": logs})
            return

        if path == "/api/health":
            sessions = db.get_all()
            self._send_json({
                "status": "online",
                "total_participants": len(sessions),
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
            })
            return

        if path == "/api/download_csv":
            if os.path.exists(CSV_FILE):
                with open(CSV_FILE, "rb") as f:
                    csv_bytes = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "text/csv; charset=utf-8")
                self.send_header("Content-Disposition", "attachment; filename=survey_summary.csv")
                self.send_header("Content-Length", str(len(csv_bytes)))
                self.end_headers()
                self.wfile.write(csv_bytes)
            else:
                self.send_error(404, "CSV not found")
            return

        # Rewrite legacy /ride_hailing_adaptive_web/... to root
        if path.startswith("/ride_hailing_adaptive_web/"):
            new_path = path[len("/ride_hailing_adaptive_web"):]
            if not new_path or new_path == "/":
                new_path = "/index.html"
            self.path = new_path + (("?" + parsed.query) if parsed.query else "")

        # Map root / to /index.html
        if self.path == "/" or self.path == "":
            self.path = "/index.html"

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        content_length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(content_length)

        try:
            body = json.loads(post_data.decode("utf-8")) if post_data else {}
        except Exception:
            body = {}

        if path in ("/api/reset_counter", "/api/reset_participant_counter"):
            pid = db.reset_participant_counter()
            self._send_json({
                "status": "ok",
                "participant_id": "P01",
                "number": 1,
                "order_group": "V1_FIRST",
                "interface_version": "v1"
            })
            return

        if path == "/api/sync_session":
            # Save or update session summary & survey answers
            count = db.save_session(body)
            self._send_json({
                "status": "ok",
                "message": "Đã lưu kết quả khảo sát an toàn trên máy chủ!",
                "total_sessions": count
            })
            return

        if path == "/api/sync_log":
            # Save log entries
            logs = body if isinstance(body, list) else [body]
            db.append_logs(logs)
            self._send_json({"status": "ok", "saved_logs": len(logs)})
            return

        self.send_error(404, "Endpoint not found")

    def _send_json(self, data, code=200):
        resp = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(resp)))
        self.end_headers()
        self.wfile.write(resp)

class SafeThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True
    request_queue_size = 128

    def handle_error(self, request, client_address):
        exc_type, exc_val, _ = sys.exc_info()
        if exc_type in (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, TimeoutError):
            return
        super().handle_error(request, client_address)

def run_server(port=5500):
    prevent_sleep()
    server_address = ("0.0.0.0", port)
    httpd = SafeThreadingHTTPServer(server_address, RideFlowServerHandler)
    print("=" * 60)
    print(f"[RUNNING] RideFlow Multi-Thread Server on port {port}")
    print(f"[ROOT] Serving: {WEB_DIR}")
    print(f"[DATA] Database: {DATA_DIR}")
    print(f"[NGROK] Public: https://carnivore-gimmick-unusable.ngrok-free.dev")
    print(f"[STATUS] Ready for concurrent survey participants")
    print("=" * 60)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[INFO] Stopping server...")
        httpd.server_close()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5500
    run_server(port)
