import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/participant_counter.json', 'r', encoding='utf-8') as f:
    cnt = json.load(f)
print("participant_counter:", cnt)

with open('survey_data/survey_sessions.json', 'r', encoding='utf-8') as f:
    sess = json.load(f)
print("Total sessions in survey_sessions.json:", len(sess))
print("Session keys:", list(sess.keys())[:10])
