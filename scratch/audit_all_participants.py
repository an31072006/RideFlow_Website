import json, sys
sys.stdout.reconfigure(encoding='utf-8')

sess = json.load(open('survey_data/survey_sessions.json', encoding='utf-8'))
logs = [json.loads(l) for l in open('survey_data/survey_logs.jsonl', encoding='utf-8') if l.strip()]

for i in range(1, 41):
    pid = f"P{i:02d}"
    p_sess = [s for s in sess.values() if s.get('participant_id') == pid]
    p_logs = [l for l in logs if l.get('participant_id') == pid]
    
    # find booking details
    booking = {}
    for l in p_logs:
        if l.get('event') == 'confirm_booking':
            booking = l.get('details', {})
            break
    
    # find user name / email
    user_info = {}
    for l in p_logs:
        if l.get('event') == 'change_registerName':
            user_info['name'] = l.get('details', {}).get('value')
        if l.get('event') == 'change_registerEmail':
            user_info['email'] = l.get('details', {}).get('value')
        if l.get('event') == 'change_loginEmail' and 'email' not in user_info:
            user_info['email'] = l.get('details', {}).get('value')
            
    print(f"[{pid}] Sess count: {len(p_sess)} | Logs: {len(p_logs)} | Name: {user_info.get('name')} | Email: {user_info.get('email')} | Pickup: {str(booking.get('pickup'))[:25]}... | Dest: {str(booking.get('destination'))[:25]}...")
