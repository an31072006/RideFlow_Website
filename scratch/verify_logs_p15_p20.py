import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    logs = [json.loads(line) for line in f if line.strip()]

participants = {}
for log in logs:
    pid = log.get('participant_id')
    if pid not in participants:
        participants[pid] = {'events': 0, 'emails': set(), 'names': set(), 'sessions': set()}
    participants[pid]['events'] += 1
    participants[pid]['sessions'].add(log.get('session_id'))
    details = log.get('details', {})
    if isinstance(details, dict):
        if details.get('field') == 'registerEmail':
            participants[pid]['emails'].add(details.get('value'))
        if details.get('field') == 'registerName':
            participants[pid]['names'].add(details.get('value'))

for pid in sorted(participants.keys()):
    if pid in [f"P{i:02d}" for i in range(15, 21)]:
        p = participants[pid]
        print(f"{pid}: name={list(p['names'])}, email={list(p['emails'])}, events={p['events']}, sessions={list(p['sessions'])}")
