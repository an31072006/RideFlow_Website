import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_sessions.json', 'r', encoding='utf-8') as f:
    sessions = json.load(f)

with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    logs = [json.loads(line) for line in f if line.strip()]

# Test pairing for all 20 pairs
print(f"Total sessions: {len(sessions)}, total logs: {len(logs)}")

for i in range(1, 21):
    pid_v1 = f"P{i:02d}"
    pid_v2 = f"P{i+20:02d}"
    
    sess_v1 = next((s for s in sessions.values() if s.get("participant_id") == pid_v1), None)
    sess_v2 = next((s for s in sessions.values() if s.get("participant_id") == pid_v2), None)
    
    assert sess_v1 is not None, f"Missing {pid_v1}"
    assert sess_v2 is not None, f"Missing {pid_v2}"
    
    logs_v1 = [l for l in logs if l.get("session_id") == sess_v1["session_id"]]
    logs_v2 = [l for l in logs if l.get("session_id") == sess_v2["session_id"]]
    
    if i in [1, 2, 20]:
        print(f"\nPair {i}: {pid_v1} ({sess_v1['interface_version']}) vs {pid_v2} ({sess_v2['interface_version']})")
        print(f"  V1 Session: {sess_v1['session_id']} | logs count = {len(logs_v1)} | clicks = {sess_v1['total_clicks']} | time = {sess_v1['completion_time_sec']}s | errors = {sess_v1['task_errors']}")
        print(f"  V2 Session: {sess_v2['session_id']} | logs count = {len(logs_v2)} | clicks = {sess_v2['total_clicks']} | time = {sess_v2['completion_time_sec']}s | blocked = {sess_v2['blocked_attempts']}")
        print(f"  First 3 V1 events: {[l['event'] for l in logs_v1[:3]]}")
        print(f"  First 3 V2 events: {[l['event'] for l in logs_v2[:3]]}")
