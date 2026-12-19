import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open(r'c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS\survey_data\survey_sessions.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for pid in [f'P{i:02d}' for i in range(1, 21)]:
    for k, v in data.items():
        if v['participant_id'] == pid:
            print(f"{pid}: Name={v['user_name']:<18} | Email={v['user_email']:<32} | SUS={v['usability_score']} | Q={v['survey_responses']}")
