import sys, csv
sys.stdout.reconfigure(encoding='utf-8')

from build_audit_data import participants

with open('survey_data/survey_summary.csv', 'r', encoding='utf-8-sig') as f:
    csv_rows = list(csv.DictReader(f))

print(f"CSV rows: {len(csv_rows)}, participants: {len(participants)}")
for i in range(min(5, len(csv_rows))):
    cr = csv_rows[i]
    p = participants[i]
    print(f"Row {i+1}: PID={cr['Participant_ID']} Ver={cr['Interface_Version']} Time={cr['Completion_Time_Sec']} Clicks={cr['Total_Clicks']} Errors={cr['Task_Errors']} Blocked={cr['Blocked_Attempts']} SUS={cr['SUS_Score']}")
    is_v1 = (cr['Interface_Version'] == 'v1')
    p_time = p['v1_time'] if is_v1 else p['v2_time']
    p_clicks = p['v1_clicks'] if is_v1 else p['v2_clicks']
    p_err = p['v1_errors'] if is_v1 else p['v2_errors']
    print(f"  Match P: Time={p_time} Clicks={p_clicks} Errors={p_err}")

print("Checking P21:")
cr21 = csv_rows[20]
p21 = participants[20]
print(f"Row 21: PID={cr21['Participant_ID']} Ver={cr21['Interface_Version']} Time={cr21['Completion_Time_Sec']} Clicks={cr21['Total_Clicks']} Errors={cr21['Task_Errors']} Blocked={cr21['Blocked_Attempts']} SUS={cr21['SUS_Score']}")
print(f"  Match P21: Time={p21['v2_time']} Clicks={p21['v2_clicks']} Errors={p21['v2_errors']} Blocked={p21['v2_blocked']}")
