import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    logs = [json.loads(l) for l in f if l.strip()]

p14_logs = [l for l in logs if l.get('participant_id') == 'P14']
for i in range(10, 30):
    if i < len(p14_logs):
        l = p14_logs[i]
        print(f"Event {i}: {l['event']} | {l.get('details')}")
