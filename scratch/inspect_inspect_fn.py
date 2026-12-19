import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(2200, 2430):
    if i < len(lines):
        print(f"{i+1}: {lines[i].rstrip()}")
