import docx
import csv

REPORT_PATH = r"C:\7425-CRP-ThayQuang\BC00598_AnVC_Assignment_Final_Report.docx"
CSV_PATH = r"C:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS\survey_data\survey_summary.csv"

# Load CSV data
with open(CSV_PATH, "r", encoding="utf-8-sig") as f:
    reader = csv.DictReader(f)
    csv_rows = {r["Participant_ID"]: r for r in reader}

doc = docx.Document(REPORT_PATH)
table = doc.tables[7] # Table 12: Master Empirical Dataset

# Table columns:
# 0: Participant ID
# 1: Assigned Group
# 2: Interface Condition
# 3: Task Errors
# 4: Task Success
# 5: Time (sec)
# 6: Clicks
# 7: SUS Usability

updated_count = 0
for row_idx in range(1, len(table.rows)):
    row = table.rows[row_idx]
    pid = row.cells[0].text.strip()
    if pid in csv_rows:
        data = csv_rows[pid]
        # Only updating if there are values to sync
        # Task Errors
        row.cells[3].text = str(data["Task_Errors"])
        # Task Success
        row.cells[4].text = "Yes" if str(data["Task_Success"]) == "1" else "No"
        # Time (sec)
        row.cells[5].text = f"{float(data['Completion_Time_Sec']):.1f} s"
        # Total Clicks
        row.cells[6].text = str(data["Total_Clicks"])
        # SUS Usability
        row.cells[7].text = f"{float(data['SUS_Score']):.1f}"
        updated_count += 1

doc.save(REPORT_PATH)
print(f"Updated {updated_count} rows in Table 12 of {REPORT_PATH} successfully!")
