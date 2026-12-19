import os
import sys
import time
import json
import socket
import ctypes
import subprocess
import urllib.request
import urllib.error

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "survey_data")
os.makedirs(DATA_DIR, exist_ok=True)

SERVER_SCRIPT = os.path.join(BASE_DIR, "server.py")
NGROK_EXE = r"C:\Users\ADMIN\Downloads\ngrok-v3-stable-windows-amd64 (1)\ngrok.exe"
PUBLIC_URL = "https://carnivore-gimmick-unusable.ngrok-free.dev"
PORT = 5500
MUTEX_PORT = 5599

WATCHDOG_LOG = os.path.join(DATA_DIR, "watchdog.log")
SERVER_LOG = os.path.join(DATA_DIR, "server.log")
NGROK_LOG = os.path.join(DATA_DIR, "ngrok.log")

CREATE_NO_WINDOW = 0x08000000
ES_CONTINUOUS = 0x80000000
ES_SYSTEM_REQUIRED = 0x00000001


def keep_awake():
    try:
        if os.name == "nt":
            ctypes.windll.kernel32.SetThreadExecutionState(
                ES_CONTINUOUS | ES_SYSTEM_REQUIRED
            )
    except Exception:
        pass


def log(msg):
    ts = time.strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{ts}] {msg}"
    try:
        if os.path.exists(WATCHDOG_LOG) and os.path.getsize(WATCHDOG_LOG) > 5 * 1024 * 1024:
            backup = WATCHDOG_LOG + ".old"
            if os.path.exists(backup):
                os.remove(backup)
            os.replace(WATCHDOG_LOG, backup)
        with open(WATCHDOG_LOG, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass
    try:
        if sys.stdout:
            print(line, flush=True)
    except Exception:
        pass


def http_get_json(url, headers=None, timeout=4):
    req = urllib.request.Request(url, headers=headers or {})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            return None
        raw = resp.read().decode("utf-8", errors="replace")
        return json.loads(raw)


def is_local_server_healthy():
    try:
        data = http_get_json(f"http://127.0.0.1:{PORT}/api/health", timeout=4)
        return isinstance(data, dict) and data.get("status") == "online"
    except Exception:
        return False


def is_ngrok_local_online():
    try:
        status = http_get_json("http://127.0.0.1:4040/api/status", timeout=3)
        tunnels = http_get_json("http://127.0.0.1:4040/api/tunnels", timeout=3)
        if not isinstance(status, dict) or status.get("status") != "online":
            return False
        tlist = tunnels.get("tunnels", []) if isinstance(tunnels, dict) else []
        return any(PUBLIC_URL in t.get("public_url", "") for t in tlist)
    except Exception:
        return False


def has_internet():
    try:
        sock = socket.create_connection(("1.1.1.1", 53), timeout=3)
        sock.close()
        return True
    except OSError:
        return False


def kill_port_owner(port):
    try:
        out = subprocess.check_output(
            ["powershell", "-NoProfile", "-Command",
             f"Get-NetTCPConnection -LocalPort {port} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess"],
            creationflags=CREATE_NO_WINDOW,
            text=True,
            timeout=5,
        )
        for line in out.strip().splitlines():
            pid = line.strip()
            if pid.isdigit() and int(pid) != os.getpid():
                subprocess.run(
                    ["taskkill", "/F", "/PID", pid],
                    creationflags=CREATE_NO_WINDOW,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
    except Exception:
        pass


def kill_ngrok():
    try:
        subprocess.run(
            ["taskkill", "/F", "/IM", "ngrok.exe"],
            creationflags=CREATE_NO_WINDOW,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=5,
        )
    except Exception:
        pass


def _open_rotated_log(path, max_bytes=5 * 1024 * 1024):
    try:
        if os.path.exists(path) and os.path.getsize(path) > max_bytes:
            backup = path + ".old"
            if os.path.exists(backup):
                os.remove(backup)
            os.replace(path, backup)
    except Exception:
        pass
    return open(path, "a", encoding="utf-8")


def start_server():
    kill_port_owner(PORT)
    time.sleep(0.5)
    py_exe = sys.executable
    if py_exe.lower().endswith("pythonw.exe"):
        py_cli = py_exe[:-5] + ".exe"
        if os.path.exists(py_cli):
            py_exe = py_cli
    with _open_rotated_log(SERVER_LOG) as log_f:
        proc = subprocess.Popen(
            [py_exe, "-u", SERVER_SCRIPT, str(PORT)],
            cwd=BASE_DIR,
            stdin=subprocess.DEVNULL,
            stdout=log_f,
            stderr=subprocess.STDOUT,
            creationflags=CREATE_NO_WINDOW,
        )
    log(f"Started server.py (PID {proc.pid}) on port {PORT}")
    return proc


def start_ngrok():
    kill_ngrok()
    time.sleep(0.8)
    if not os.path.exists(NGROK_EXE):
        log(f"ERROR: ngrok.exe not found at {NGROK_EXE}")
        return None
    with _open_rotated_log(NGROK_LOG) as log_f:
        proc = subprocess.Popen(
            [NGROK_EXE, "http", str(PORT), "--log=stdout"],
            cwd=BASE_DIR,
            stdin=subprocess.DEVNULL,
            stdout=log_f,
            stderr=subprocess.STDOUT,
            creationflags=CREATE_NO_WINDOW,
        )
    log(f"Started ngrok.exe (PID {proc.pid}) -> {PUBLIC_URL}")
    return proc


def main():
    mutex_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        mutex_sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        mutex_sock.bind(("127.0.0.1", MUTEX_PORT))
        mutex_sock.listen(1)
    except OSError as e:
        log(f"Another watchdog instance is already running or mutex port {MUTEX_PORT} is in TIME_WAIT: {e}")
        return

    keep_awake()
    log("Watchdog started. Supervising RideFlow server & Ngrok tunnel...")

    server_fail_streak = 0
    ngrok_fail_streak = 0
    tick = 0

    while True:
        keep_awake()

        if is_local_server_healthy():
            server_fail_streak = 0
        else:
            server_fail_streak += 1
            log(f"Local server health check failed ({server_fail_streak}/2)")
            if server_fail_streak >= 2 or tick == 0:
                start_server()
                server_fail_streak = 0
                time.sleep(2)

        if is_ngrok_local_online():
            ngrok_fail_streak = 0
        else:
            ngrok_fail_streak += 1
            log(f"Ngrok local status offline ({ngrok_fail_streak}/2)")
            if ngrok_fail_streak >= 2 or tick == 0:
                if has_internet():
                    start_ngrok()
                    ngrok_fail_streak = 0
                    time.sleep(4)
                else:
                    log("No internet connection detected, waiting before restarting ngrok...")

        tick += 1
        time.sleep(10)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        import traceback
        log(f"CRITICAL WATCHDOG CRASH: {exc}\n{traceback.format_exc()}")
