import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_sessions.json', 'r', encoding='utf-8') as f:
    sessions = json.load(f)

for sid in ['SESS_P13_V1_1794558572476', 'SESS_P14_V1_1794559493855']:
    print(f"=== {sid} ===")
    print(json.dumps(sessions.get(sid), indent=2, ensure_ascii=False))
