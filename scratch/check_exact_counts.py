import json, csv, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_sessions.json', 'r', encoding='utf-8') as f:
    sess = json.load(f)

v1 = [s for s in sess.values() if s.get('interface_version') == 'v1']
v2 = [s for s in sess.values() if s.get('interface_version') == 'v2']

print(f"Total participants in survey_sessions.json: {len(sess)}")
print(f"V1 (Control): {len(v1)} người (từ {v1[0]['participant_id']} đến {v1[-1]['participant_id']})")
print(f"V2 (Adaptive): {len(v2)} người (từ {v2[0]['participant_id']} đến {v2[-1]['participant_id']})")
