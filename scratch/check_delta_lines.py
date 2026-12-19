import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'document.getElementById("deltaClicks").textContent = "—"' in l:
        print(f"Line {i+1}")
        for j in range(max(0, i-5), min(len(lines), i+20)):
            print(f"  {j+1}: {repr(lines[j])}")
