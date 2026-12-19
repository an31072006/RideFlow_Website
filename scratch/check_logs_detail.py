import json, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', encoding='utf-8') as f:
    logs = [json.loads(line) for line in f if line.strip()]

from collections import defaultdict
p_versions = defaultdict(set)
for l in logs:
    p_versions[l.get('participant_id')].add(l.get('version'))

for pid in sorted(p_versions.keys(), key=lambda x: int(x[1:]) if x[1:].isdigit() else 999):
    print(f'{pid}: {p_versions[pid]}', end=' | ')
print()
