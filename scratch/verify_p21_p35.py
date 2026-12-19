import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    logs = [json.loads(line) for line in f if line.strip()]

participants = {}
for log in logs:
    pid = log.get('participant_id')
    if pid not in participants:
        participants[pid] = {'events': 0, 'emails': set(), 'names': set(), 'sessions': set(), 'ver': set()}
    participants[pid]['events'] += 1
    participants[pid]['sessions'].add(log.get('session_id'))
    participants[pid]['ver'].add(log.get('version'))
    details = log.get('details', {})
    if isinstance(details, dict):
        if details.get('field') == 'registerEmail':
            participants[pid]['emails'].add(details.get('value'))
        if details.get('field') == 'registerName':
            participants[pid]['names'].add(details.get('value'))

print("=== VERIFY P21 - P35 ===")
for pid in [f"P{i:02d}" for i in range(21, 36)]:
    p = participants.get(pid, {})
    print(f"{pid}: name={list(p.get('names', []))}, email={list(p.get('emails', []))}, events={p.get('events')}, ver={list(p.get('ver', []))}")
