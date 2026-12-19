import json, sys
sys.stdout.reconfigure(encoding='utf-8')

sess = json.load(open('survey_data/survey_sessions.json', encoding='utf-8'))
print('=== P02 ===')
print(json.dumps(sess['SESS_P02_V1_1794374885186'], indent=2, ensure_ascii=False))
print('=== P21 ===')
print(json.dumps(sess['SESS_P21_V2_1794620133500'], indent=2, ensure_ascii=False))
