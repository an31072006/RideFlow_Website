import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    logs = [json.loads(l) for l in f if l.strip()]

for l in logs:
    if l.get('event') == 'confirm_booking':
        pid = l.get('participant_id')
        det = l.get('details', {})
        print(f"{pid}: pickup='{det.get('pickup')}', dest='{det.get('destination')}', vehicle='{det.get('vehicle')}', time='{det.get('time')}'")
