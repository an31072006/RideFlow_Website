import csv, sys
sys.stdout.reconfigure(encoding='utf-8')

with open('survey_data/survey_summary.csv', 'r', encoding='utf-8-sig') as f:
    reader = csv.DictReader(f)
    rows = list(reader)

print(f"Total rows in survey_summary.csv: {len(rows)}")
print(f"{'PID':<6} {'Ver':<5} {'Succ':<5} {'Time':<6} {'Clicks':<7} {'Errors':<7} {'Blocked':<8} {'SUS':<5} {'Timestamp'}")
print("-" * 75)
for r in rows:
    print(f"{r['Participant_ID']:<6} {r['Interface_Version']:<5} {r['Task_Success']:<5} {r['Completion_Time_Sec']:<6} {r['Total_Clicks']:<7} {r['Task_Errors']:<7} {r['Blocked_Attempts']:<8} {r['SUS_Score']:<5} {r['Timestamp']}")
