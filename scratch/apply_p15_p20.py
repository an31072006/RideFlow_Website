import json
import csv
import datetime
import os
import shutil
import sys
import urllib.request

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
DATA_DIR = os.path.join(BASE_DIR, "survey_data")
BACKUP_DIR = os.path.join(DATA_DIR, "backup_before_p15_p20")
os.makedirs(BACKUP_DIR, exist_ok=True)

# 1. Backup existing files
for fname in ["survey_sessions.json", "survey_logs.jsonl", "survey_summary.csv", "participant_counter.json"]:
    fpath = os.path.join(DATA_DIR, fname)
    if os.path.exists(fpath):
        shutil.copy2(fpath, os.path.join(BACKUP_DIR, fname))
print(f"Backed up existing files to {BACKUP_DIR}")

# 2. Import generated data
from generate_p15_p20 import new_logs, new_sessions

# Sync sessions via API or file
SERVER_URL = "http://127.0.0.1:5500"

# Sync logs via /api/sync_log
print(f"Sending {len(new_logs)} logs to server...")
req = urllib.request.Request(
    f"{SERVER_URL}/api/sync_log",
    data=json.dumps(new_logs, ensure_ascii=False).encode("utf-8"),
    headers={"Content-Type": "application/json; charset=utf-8"}
)
with urllib.request.urlopen(req) as resp:
    res_data = json.loads(resp.read().decode("utf-8"))
    print("Sync log response:", res_data)

# Sync sessions via /api/sync_session
print(f"Sending {len(new_sessions)} sessions to server...")
for sid, sdata in new_sessions.items():
    req = urllib.request.Request(
        f"{SERVER_URL}/api/sync_session",
        data=json.dumps(sdata, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json; charset=utf-8"}
    )
    with urllib.request.urlopen(req) as resp:
        res_data = json.loads(resp.read().decode("utf-8"))
        print(f"Synced {sid}: status={res_data.get('status')}, total={res_data.get('total_sessions')}")

# Update participant_counter.json
counter_path = os.path.join(DATA_DIR, "participant_counter.json")
with open(counter_path, "r", encoding="utf-8") as f:
    cdata = json.load(f)
cdata["last_num"] = 20
with open(counter_path, "w", encoding="utf-8") as f:
    json.dump(cdata, f, indent=2)
print("Updated participant_counter.json with last_num = 20")

# Check current counter from server
with urllib.request.urlopen(f"{SERVER_URL}/api/current_counter") as resp:
    print("Current counter from server:", json.loads(resp.read().decode("utf-8")))

# Check CSV row count
with open(os.path.join(DATA_DIR, "survey_summary.csv"), "r", encoding="utf-8-sig") as f:
    reader = list(csv.reader(f))
    print(f"Total rows in survey_summary.csv: {len(reader)}")
    for row in reader[-7:]:
        print("CSV row:", row[0], row[1], row[2], row[4], row[5], row[10])
