import docx
import sys

sys.stdout.reconfigure(encoding='utf-8')

doc = docx.Document(r'C:\7425-CRP-ThayQuang\BC00598_AnVC_Assignment_Final_Report.docx')

print("=== CHECKING TABLE 7 (Table 12) ===")
t = doc.tables[7]
for idx, r in enumerate(t.rows[:22]):
    cells = [c.text.strip().replace('\n', ' ') for c in r.cells]
    print(f"Row {idx:02d}: {' | '.join(cells)}")

print("\n=== PARAGRAPHS MENTIONING V1 SUS / 54.75 ===")
for i, p in enumerate(doc.paragraphs):
    if "54.75" in p.text or "54.8" in p.text or "Table 12" in p.text:
        print(f"P{i:03d}: {p.text}")
