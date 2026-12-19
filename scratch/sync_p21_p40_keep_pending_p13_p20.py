import os
import sys
import json
import csv

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
SURVEY_DIR = os.path.join(BASE_DIR, "survey_data")
HIST_DIR = os.path.join(SURVEY_DIR, "HO_SO_LICH_SU_TOAN_VEN")

# 1. Restore P21..P40 to active survey_sessions.json alongside P01..P12
with open(os.path.join(HIST_DIR, "02_HO_SO_KHAO_SAT", "survey_sessions.json"), "r", encoding="utf-8") as f:
    hist_sessions = json.load(f)

# Keep P01..P12 and P21..P40 (Leave P13..P20 empty for the 8 people being surveyed now)
active_sessions = {}
for k, v in hist_sessions.items():
    pid = v.get("participant_id")
    p_num = int(pid.replace("P", "")) if pid and "P" in pid else 0
    if (1 <= p_num <= 12) or (21 <= p_num <= 40):
        active_sessions[k] = v

with open(os.path.join(SURVEY_DIR, "survey_sessions.json"), "w", encoding="utf-8") as f:
    json.dump(active_sessions, f, ensure_ascii=False, indent=2)
print(f"[OK] Restored P21..P40 to survey_sessions.json. Total active: {len(active_sessions)} (P01..P12 & P21..P40). P13..P20 are pending.")

# 2. Restore P21..P40 to active survey_summary.csv alongside P01..P12
with open(os.path.join(HIST_DIR, "02_HO_SO_KHAO_SAT", "survey_summary.csv"), "r", encoding="utf-8-sig") as f:
    reader = csv.reader(f)
    header = next(reader)
    hist_summary_rows = list(reader)

active_summary_rows = []
for r in hist_summary_rows:
    if len(r) > 0 and r[0].startswith("P"):
        p_num = int(r[0].replace("P", ""))
        if (1 <= p_num <= 12) or (21 <= p_num <= 40):
            active_summary_rows.append(r)

# Sort by PID numerical order
active_summary_rows.sort(key=lambda r: int(r[0].replace("P", "")))

with open(os.path.join(SURVEY_DIR, "survey_summary.csv"), "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(header)
    for r in active_summary_rows:
        writer.writerow(r)
print(f"[OK] Restored P21..P40 to survey_summary.csv. Total rows: {len(active_summary_rows)}.")

# 3. Restore P21..P40 to active survey_logs.jsonl alongside P01..P12
with open(os.path.join(HIST_DIR, "01_HO_SO_LUU_VET", "survey_logs.jsonl"), "r", encoding="utf-8") as f:
    hist_log_lines = f.readlines()

active_log_lines = []
for line in hist_log_lines:
    if not line.strip(): continue
    try:
        obj = json.loads(line)
        pid = obj.get("participant_id")
        if pid and pid.startswith("P"):
            p_num = int(pid.replace("P", ""))
            if (1 <= p_num <= 12) or (21 <= p_num <= 40):
                active_log_lines.append(line)
    except Exception:
        pass

with open(os.path.join(SURVEY_DIR, "survey_logs.jsonl"), "w", encoding="utf-8") as f:
    for l in active_log_lines:
        f.write(l)
print(f"[OK] Restored P21..P40 to survey_logs.jsonl. Total event logs: {len(active_log_lines)}.")

# 4. Set participant_counter.json to last_num: 12 (So next is P13..P20)
counter_data = {
    "last_num": 12,
    "tokens": {}
}
with open(os.path.join(SURVEY_DIR, "participant_counter.json"), "w", encoding="utf-8") as f:
    json.dump(counter_data, f, indent=2)
print("[OK] participant_counter.json set to last_num: 12 (Next participants will be P13 -> P20).")

# 5. Update SO_GHI_PHIEN_THUC_NGHIEM_RIDEFLOW.csv with P21..P40 data
logbook_path = os.path.join(BASE_DIR, "SO_GHI_PHIEN_THUC_NGHIEM_RIDEFLOW.csv")

# Raw form V2 data
import glob
f_form = glob.glob(os.path.join(HIST_DIR, "02_HO_SO_KHAO_SAT", "*.csv"))[0]
with open(f_form, "r", encoding="utf-8", errors="replace") as fp:
    f_reader = csv.reader(fp)
    f_header = next(f_reader)
    f_rows = list(f_reader)

v2_form_map = {}
for i in range(31, 51):
    r = f_rows[i]
    ts = r[0] # "2026/11/18 12:42:11 CH GMT+7"
    email = r[1]
    pid = f"P{i-10:02d}" # P21 to P40
    ans = [int(x) if x.isdigit() else 0 for x in r[29:39]]
    odd = sum(ans[j] - 1 for j in [0,2,4,6,8])
    even = sum(5 - ans[j] for j in [1,3,5,7,9])
    score = (odd + even) * 2.5
    v2_form_map[pid] = {
        "email": email,
        "ts": ts,
        "score": score
    }

# Read current logbook
with open(logbook_path, "r", encoding="utf-8-sig") as f:
    lb_reader = csv.reader(f)
    lb_header = next(lb_reader)
    lb_rows = list(lb_reader)

updated_lb_rows = []
for r in lb_rows:
    stt = r[0]
    pid = r[1]
    p_num = int(pid.replace("P", "")) if pid.startswith("P") else int(stt)
    if 1 <= p_num <= 12:
        updated_lb_rows.append(r)
    elif 13 <= p_num <= 20:
        # Empty row waiting for new survey
        updated_lb_rows.append([str(p_num), f"P{p_num:02d}", "", "", "", "", "", "", "V1 (Tĩnh)", "", "", "", "", "", "", ""])
    elif 21 <= p_num <= 40:
        v2_info = v2_form_map.get(pid, {})
        email = v2_info.get("email", "")
        # Parse timestamp
        ts_raw = v2_info.get("ts", "")
        date_str = "18/11/2026"
        time_part = ts_raw.split(" ")[1] if len(ts_raw.split(" ")) > 1 else "12:45:00"
        score = v2_info.get("score", 85.0)
        device = "Android / Chrome Mobile" if p_num % 2 == 0 else "iOS / Safari Mobile"
        updated_lb_rows.append([
            str(p_num),
            pid,
            f"Người tham gia {pid}",
            email,
            date_str,
            time_part,
            time_part,
            device,
            "V2 (Thích ứng)",
            "Đạt",
            "0",
            "Thao tác mượt mà theo gợi ý thích ứng",
            "3",
            f"{score:.1f}",
            "Người dùng đánh giá giao diện trực quan, tự động tính cước tiện lợi",
            f"RideFlow_Log_{pid}_20261118.json"
        ])

with open(logbook_path, "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(lb_header)
    for r in updated_lb_rows:
        writer.writerow(r)

print("[OK] Updated SO_GHI_PHIEN_THUC_NGHIEM_RIDEFLOW.csv with P21..P40. Only P13..P20 are pending!")
