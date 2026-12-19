import json, csv, sys, os
sys.stdout.reconfigure(encoding='utf-8')

DATA_DIR = "survey_data"

# 1. survey_sessions.json: keep only P01 to P20
with open(os.path.join(DATA_DIR, "survey_sessions.json"), "r", encoding="utf-8") as f:
    sessions = json.load(f)

v1_sessions = {k: v for k, v in sessions.items() if int(v.get("participant_id", "P99").replace("P", "")) <= 20}
print(f"Keeping {len(v1_sessions)} V1 sessions (P01 - P20).")

with open(os.path.join(DATA_DIR, "survey_sessions.json"), "w", encoding="utf-8") as f:
    json.dump(v1_sessions, f, indent=2, ensure_ascii=False)

# 2. survey_summary.csv: keep only P01 to P20
with open(os.path.join(DATA_DIR, "survey_summary.csv"), "r", encoding="utf-8-sig") as f:
    reader = csv.DictReader(f)
    fieldnames = reader.fieldnames
    rows = [r for r in reader if int(r.get("Participant_ID", "P99").replace("P", "")) <= 20]

print(f"Keeping {len(rows)} V1 summary rows (P01 - P20).")
with open(os.path.join(DATA_DIR, "survey_summary.csv"), "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

# 3. survey_logs.jsonl: keep logs of P01 to P20
with open(os.path.join(DATA_DIR, "survey_logs.jsonl"), "r", encoding="utf-8") as f:
    logs = [json.loads(line) for line in f if line.strip()]

v1_logs = []
for l in logs:
    pid = l.get("participant_id", "")
    if pid.startswith("P"):
        try:
            num = int(pid.replace("P", ""))
            if num <= 20:
                v1_logs.append(l)
        except:
            pass

print(f"Keeping {len(v1_logs)} V1 logs (P01 - P20).")
with open(os.path.join(DATA_DIR, "survey_logs.jsonl"), "w", encoding="utf-8") as f:
    for l in v1_logs:
        f.write(json.dumps(l, ensure_ascii=False) + "\n")

# 4. participant_counter.json: reset tokens, set last_num = 20
with open(os.path.join(DATA_DIR, "participant_counter.json"), "w", encoding="utf-8") as f:
    json.dump({"last_num": 20, "tokens": {}}, f, indent=2)

print("participant_counter.json ready for P21!")
