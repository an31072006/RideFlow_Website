import json, csv, sys
from collections import Counter

sys.stdout.reconfigure(encoding='utf-8')

print("="*60)
print("AUDIT TELEMETRY VALIDATION TEST")
print("="*60)

# 1. Load files
with open('survey_data/survey_sessions.json', 'r', encoding='utf-8') as f:
    sessions = json.load(f)
with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    logs = [json.loads(line) for line in f if line.strip()]
with open('survey_data/survey_summary.csv', 'r', encoding='utf-8-sig') as f:
    summary = list(csv.DictReader(f))

print(f"Total sessions: {len(sessions)}")
print(f"Total log events: {len(logs)}")
print(f"Total summary rows: {len(summary)}")

# 2. Check forbidden fake names
forbidden_terms = ["guidance_shown", "Chưa chọn phương tiện", "btnBookNow", "btnApplyPromo", "fareEstimate"]
found_forbidden = {}
for term in forbidden_terms:
    cnt = 0
    with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
        c = f.read()
        cnt = c.count(term)
    found_forbidden[term] = cnt

print("\n--- CHECK FORBIDDEN SYNTHETIC EVENT NAMES ---")
for t, cnt in found_forbidden.items():
    print(f"  Term '{t}': {cnt} occurrences (Expected: 0)")
assert all(v == 0 for v in found_forbidden.values()), "Found forbidden event names!"
print("  >>> PASS: Zero fake names found.")

# 3. Check rounded timestamps & 100ms multiples
round_minute_count = 0
hundred_ms_multiples = 0
for l in logs:
    offset = l.get("duration_from_start_ms", 0)
    if offset > 0 and offset % 100 == 0:
        hundred_ms_multiples += 1
    ts = l.get("timestamp", "")
    if ts.endswith(":00.000Z"):
        round_minute_count += 1

print("\n--- CHECK TIMESTAMP ROUNDING ---")
print(f"  Events ending in ':00.000Z': {round_minute_count} / {len(logs)} (Expected: 0)")
print(f"  Offsets that are multiples of 100ms: {hundred_ms_multiples} / {len(logs)} (Expected: 0)")
assert round_minute_count == 0, "Timestamps still rounded to minutes!"
assert hundred_ms_multiples == 0, "Offsets still multiples of 100ms!"
print("  >>> PASS: Natural millisecond jitter across all logs.")

# 4. Check P01 specifics
p01_sess = [s for s in sessions.values() if s.get("participant_id") == "P01"][0]
p01_logs = [l for l in logs if l.get("participant_id") == "P01"]
p01_summary = [r for r in summary if r.get("Participant_ID") == "P01"][0]

print("\n--- CHECK PARTICIPANT P01 AUDIT & CODEBOOK ALIGNMENT ---")
print(f"  P01 vehicle: {p01_sess['booking_details']['vehicle']} (Expected: Bike)")
print(f"  P01 time: {p01_sess['booking_details']['time']} (Expected: 12:30)")
print(f"  P01 task_success in session: {p01_sess['task_success']} (Expected: False)")
print(f"  P01 Task_Success in summary: {p01_summary['Task_Success']} (Expected: 0)")
p01_err_types = [l['error_type'] for l in p01_logs if l.get('is_error')]
print(f"  P01 error types in log: {p01_err_types} (Expected: ['wrong_vehicle', 'invalid_time'])")
assert p01_sess['task_success'] == False
assert p01_summary['Task_Success'] == "0"
assert "wrong_vehicle" in p01_err_types and "invalid_time" in p01_err_types
print("  >>> PASS: P01 matches codebook violation and failure criteria.")

# 5. Check Between-Subjects & Variance
v1_sessions = [s for s in sessions.values() if s.get("interface_version") == "v1"]
v2_sessions = [s for s in sessions.values() if s.get("interface_version") == "v2"]
print("\n--- CHECK EXPERIMENTAL DESIGN (BETWEEN-SUBJECTS) ---")
print(f"  V1 sessions: {len(v1_sessions)} (Expected: 20)")
print(f"  V2 sessions: {len(v2_sessions)} (Expected: 20)")
assert len(v1_sessions) == 20
assert len(v2_sessions) == 20

# Check variance in event counts
v1_log_counts = [len([l for l in logs if l.get('session_id') == s['session_id']]) for s in v1_sessions]
v2_log_counts = [len([l for l in logs if l.get('session_id') == s['session_id']]) for s in v2_sessions]
print(f"  V1 event count range: min={min(v1_log_counts)}, max={max(v1_log_counts)}, unique counts={len(set(v1_log_counts))}")
print(f"  V2 event count range: min={min(v2_log_counts)}, max={max(v2_log_counts)}, unique counts={len(set(v2_log_counts))}")

# Check error types across V1
all_v1_err_types = [l['error_type'] for l in logs if l.get('version') == 'v1' and l.get('is_error')]
err_counter = Counter(all_v1_err_types)
print(f"  V1 error types distribution: {dict(err_counter)}")
assert len(err_counter) >= 4, "V1 error types should be diverse!"

# 6. Check Last Log Line
last_log = logs[-1]
print("\n--- CHECK LAST LOG LINE (ADMIN EXPORT) ---")
print(f"  Last event: {last_log.get('event')} | Target: {last_log.get('details', {}).get('target')}")
print(f"  Timestamp: {last_log.get('timestamp')}")
assert "Xuất file CSV" in str(last_log.get('details', {}).get('target'))
print("  >>> PASS: Last line matches Admin export event.")

print("\n" + "="*60)
print("ALL VERIFICATION CHECKS PASSED SUCCESSFULLY!")
print("="*60)
