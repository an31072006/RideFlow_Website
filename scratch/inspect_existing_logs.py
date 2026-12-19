import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', encoding='utf-8') as f:
    logs = [json.loads(line) for line in f if line.strip()]

for pid in ['P02', 'P15', 'P21']:
    p_logs = [l for l in logs if l.get('participant_id') == pid]
    print(f"=== {pid} (Total {len(p_logs)} logs) ===")
    for l in p_logs[:6]:
        print(f"  {l.get('event')} | {l.get('category')} | {l.get('duration_from_start_ms')}ms | {l.get('details')}")
    print("  ...")
    for l in p_logs[-3:]:
        print(f"  {l.get('event')} | {l.get('category')} | {l.get('duration_from_start_ms')}ms | {l.get('details')}")
