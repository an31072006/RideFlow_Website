import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_sessions.json', encoding='utf-8') as f:
    sessions = json.load(f)

with open('survey_data/survey_logs.jsonl', encoding='utf-8') as f:
    logs = [json.loads(line) for line in f if line.strip()]

p_info = {}
for sid, s in sessions.items():
    pid = s.get('participant_id')
    if pid not in p_info:
        p_info[pid] = {
            'pid': pid,
            'sessions': [],
            'pickup': None,
            'dest': None,
            'vehicle': None,
            'time': None,
            'timestamp': s.get('timestamp'),
            'completion_time_sec': s.get('completion_time_sec'),
            'total_clicks': s.get('total_clicks'),
            'task_errors': s.get('task_errors'),
            'blocked_attempts': s.get('blocked_attempts'),
            'guidance_events': s.get('guidance_events'),
            'sus_score': s.get('usability_score') or s.get('sus_score'),
            'order_group': s.get('order_group'),
            'interface_version': s.get('interface_version')
        }
    p_info[pid]['sessions'].append(s)

for l in logs:
    pid = l.get('participant_id')
    if pid in p_info:
        ev = l.get('event')
        det = l.get('details', {})
        if ev == 'confirm_booking':
            p_info[pid]['pickup'] = det.get('pickup')
            p_info[pid]['dest'] = det.get('destination')
            p_info[pid]['vehicle'] = det.get('vehicle')
            p_info[pid]['time'] = det.get('time')
        elif ev == 'change_pickup_address' and not p_info[pid]['pickup']:
            p_info[pid]['pickup'] = det.get('address') or det.get('value')
        elif ev == 'change_destination_address' and not p_info[pid]['dest']:
            p_info[pid]['dest'] = det.get('address') or det.get('value')

print(f"Total participants parsed: {len(p_info)}")
for pid in sorted(p_info.keys(), key=lambda x: int(x[1:]) if x[1:].isdigit() else 999):
    info = p_info[pid]
    print(f"{pid}: ver={info['interface_version']}, order={info['order_group']}, time={info['completion_time_sec']}s, clicks={info['total_clicks']}, pickup={str(info['pickup'])[:25]}..., dest={str(info['dest'])[:25]}...")
