import urllib.request
import json

try:
    with urllib.request.urlopen("http://127.0.0.1:5500/api/all_data", timeout=3) as response:
        data = json.loads(response.read().decode())
        print("Server responds! Sessions count:", len(data.get("sessions", [])))
        print("Logs count:", len(data.get("logs", [])))
except Exception as e:
    print("Server request failed:", e)
