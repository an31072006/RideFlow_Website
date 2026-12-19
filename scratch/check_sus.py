import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_sessions.json', 'r', encoding='utf-8') as f:
    sessions = json.load(f)

for sid, s in sorted(sessions.items()):
    pid = s.get('participant_id')
    score = s.get('usability_score')
    resp = s.get('survey_responses', {})
    print(f"{pid}: score={score}, resp={resp}")
