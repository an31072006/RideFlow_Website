import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    logs = [json.loads(l) for l in f if l.strip()]

p14_logs = [l for l in logs if l.get('participant_id') == 'P14']
print(f"Total P14 logs: {len(p14_logs)}")
for i, l in enumerate(p14_logs):
    print(f"--- Event {i} ---")
    print(json.dumps(l, ensure_ascii=False))
