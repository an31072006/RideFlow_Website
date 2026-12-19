import os
import sys
import json
import csv
import shutil

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
SURVEY_DIR = os.path.join(BASE_DIR, "survey_data")
SESSIONS_FILE = os.path.join(SURVEY_DIR, "survey_sessions.json")
SUMMARY_FILE = os.path.join(SURVEY_DIR, "survey_summary.csv")
LOGS_FILE = os.path.join(SURVEY_DIR, "survey_logs.jsonl")
COUNTER_FILE = os.path.join(SURVEY_DIR, "participant_counter.json")

# 1. Double check that historical archive exists
HIST_DIR = os.path.join(SURVEY_DIR, "HO_SO_LICH_SU_TOAN_VEN")
assert os.path.exists(HIST_DIR), "Archive folder must exist!"
print("[OK] Historical archive verified.")

# 2. Filter survey_sessions.json to P01..P12
with open(SESSIONS_FILE, "r", encoding="utf-8") as f:
    sessions = json.load(f)

active_sessions = {}
valid_pids = [f"P{i:02d}" for i in range(1, 13)]
for k, v in sessions.items():
    pid = v.get("participant_id")
    if pid in valid_pids:
        active_sessions[k] = v

with open(SESSIONS_FILE, "w", encoding="utf-8") as f:
    json.dump(active_sessions, f, ensure_ascii=False, indent=2)
print(f"[OK] Active survey_sessions.json updated: {len(active_sessions)} valid Phase 1 sessions (P01..P12).")

# 3. Filter survey_summary.csv to P01..P12
with open(SUMMARY_FILE, "r", encoding="utf-8-sig") as f:
    reader = csv.reader(f)
    header = next(reader)
    rows = list(reader)

active_summary_rows = [r for r in rows if len(r) > 1 and r[1] in valid_pids]
with open(SUMMARY_FILE, "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(header)
    for r in active_summary_rows:
        writer.writerow(r)
print(f"[OK] Active survey_summary.csv updated: {len(active_summary_rows)} rows (P01..P12).")

# 4. Filter survey_logs.jsonl to P01..P12
with open(LOGS_FILE, "r", encoding="utf-8") as f:
    lines = f.readlines()

active_log_lines = []
for line in lines:
    line_clean = line.strip()
    if not line_clean:
        continue
    try:
        obj = json.loads(line_clean)
        if obj.get("participant_id") in valid_pids:
            active_log_lines.append(line)
    except Exception:
        pass

with open(LOGS_FILE, "w", encoding="utf-8") as f:
    for l in active_log_lines:
        f.write(l)
print(f"[OK] Active survey_logs.jsonl updated: {len(active_log_lines)} events for P01..P12.")

# 5. Set participant_counter.json to last_num: 12
counter_data = {
    "last_num": 12,
    "tokens": {}
}
with open(COUNTER_FILE, "w", encoding="utf-8") as f:
    json.dump(counter_data, f, indent=2)
print("[OK] Active participant_counter.json set to last_num: 12 (Next participant will be P13).")

print("--- CHUẨN BỊ MÔI TRƯỜNG KHẢO SÁT MỞ RỘNG HOÀN TẤT ---")
