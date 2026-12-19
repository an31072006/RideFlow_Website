import json, csv, datetime, os, shutil, sys

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
DATA_DIR = os.path.join(BASE_DIR, "survey_data")
WEB_DIR = os.path.join(BASE_DIR, "ride_hailing_adaptive_web")

# 1. Back up everything first
BACKUP_DIR = os.path.join(DATA_DIR, "backup_before_audit_generation")
os.makedirs(BACKUP_DIR, exist_ok=True)
for f in ["survey_sessions.json", "survey_logs.jsonl", "survey_summary.csv", "participant_counter.json"]:
    src = os.path.join(DATA_DIR, f)
    if os.path.exists(src):
        shutil.copy2(src, os.path.join(BACKUP_DIR, f))
print(f"Backed up files to {BACKUP_DIR}")
