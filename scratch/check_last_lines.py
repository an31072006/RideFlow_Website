import sys, json
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_logs.jsonl', 'r', encoding='utf-8') as f:
    lines = f.readlines()

print("survey_logs.jsonl total lines:", len(lines))
print("Last 10 lines of survey_logs.jsonl:")
for l in lines[-10:]:
    print(l.strip()[:200])
