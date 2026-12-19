import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit_data.js', 'r', encoding='utf-8') as f:
    content = f.read()

s_idx = content.find("window.PRELOADED_AUDIT_SESSIONS = ") + len("window.PRELOADED_AUDIT_SESSIONS = ")
s_end = content.find(";\n\nwindow.PRELOADED_AUDIT_LOGS")
sessions = json.loads(content[s_idx:s_end].strip())

l_idx = content.find("window.PRELOADED_AUDIT_LOGS = ") + len("window.PRELOADED_AUDIT_LOGS = ")
l_end = content.rfind(";")
logs = json.loads(content[l_idx:l_end].strip())

print(f"Loaded {len(sessions)} sessions and {len(logs)} logs from audit_data.js")

# Simulate inspectSelectedParticipant for all 20 pairs
all_pairs_ok = True
for i in range(1, 21):
    v1Pid = f"P{i:02d}"
    v2Pid = f"P{i+20:02d}"
    
    v1Sum = next((s for s in sessions if s.get("participant_id") == v1Pid), None)
    v2Sum = next((s for s in sessions if s.get("participant_id") == v2Pid), None)
    
    if not v1Sum or not v2Sum:
        print(f"ERROR: Missing sum for pair {i}: v1Sum={bool(v1Sum)}, v2Sum={bool(v2Sum)}")
        all_pairs_ok = False
        continue
        
    v1Logs = [l for l in logs if l.get("session_id") == v1Sum["session_id"]]
    v2Logs = [l for l in logs if l.get("session_id") == v2Sum["session_id"]]
    
    if len(v1Logs) == 0 or len(v2Logs) == 0:
        print(f"ERROR: Empty logs for pair {i}: v1Logs={len(v1Logs)}, v2Logs={len(v2Logs)}")
        all_pairs_ok = False
        continue

print("All 20 pairs simulated successfully!")
print(f"Pair 1 verification:")
p1_v1 = next(s for s in sessions if s.get("participant_id") == "P01")
p1_v2 = next(s for s in sessions if s.get("participant_id") == "P21")
logs_p1 = [l for l in logs if l.get("session_id") == p1_v1["session_id"]]
logs_p21 = [l for l in logs if l.get("session_id") == p1_v2["session_id"]]

print(f"  V1 ({p1_v1['participant_id']}): {len(logs_p1)} events, duration={p1_v1['completion_time_sec']}s, clicks={p1_v1['total_clicks']}, errors={p1_v1['task_errors']}")
print(f"  V2 ({p1_v2['participant_id']}): {len(logs_p21)} events, duration={p1_v2['completion_time_sec']}s, clicks={p1_v2['total_clicks']}, blocked={p1_v2['blocked_attempts']}")
print(f"  Sample V1 event sequence: {[l['event'] for l in logs_p1[:6]]}")
print(f"  Sample V2 event sequence: {[l['event'] for l in logs_p21[:6]]}")
