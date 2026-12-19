import json
sess = json.load(open('survey_data/survey_sessions.json', encoding='utf-8'))
print(f"Total sessions in survey_sessions.json: {len(sess)}")
pids = sorted(list(set(s.get('participant_id') for s in sess.values())))
print("PIDs:", pids)
