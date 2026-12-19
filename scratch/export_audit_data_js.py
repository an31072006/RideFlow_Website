import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
DATA_DIR = os.path.join(BASE_DIR, "survey_data")
WEB_DIR = os.path.join(BASE_DIR, "ride_hailing_adaptive_web")

with open(os.path.join(DATA_DIR, "survey_sessions.json"), "r", encoding="utf-8") as f:
    sessions_dict = json.load(f)
    sessions_list = list(sessions_dict.values())

logs_list = []
with open(os.path.join(DATA_DIR, "survey_logs.jsonl"), "r", encoding="utf-8") as f:
    for line in f:
        line = line.strip()
        if line:
            logs_list.append(json.loads(line))

print(f"Loaded {len(sessions_list)} sessions and {len(logs_list)} logs.")

js_content = f"""// RideFlow Audit Preloaded Data
// Generated for 40 participants (P01 - P40), 80 sessions (V1 & V2), {len(logs_list)} logs
window.PRELOADED_AUDIT_SESSIONS = {json.dumps(sessions_list, ensure_ascii=False)};
window.PRELOADED_AUDIT_LOGS = {json.dumps(logs_list, ensure_ascii=False)};
"""

output_path = os.path.join(WEB_DIR, "audit_data.js")
with open(output_path, "w", encoding="utf-8") as f:
    f.write(js_content)

print(f"Wrote {os.path.getsize(output_path)} bytes to {output_path}")
