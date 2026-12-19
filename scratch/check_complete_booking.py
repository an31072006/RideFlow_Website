import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(22200, 22550):
    if i < len(lines):
        l = lines[i].strip()
        if l:
            print(f"{i+1}: {l}")
