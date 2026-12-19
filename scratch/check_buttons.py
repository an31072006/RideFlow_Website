import sys
sys.stdout.reconfigure(encoding='utf-8')

txt = open('ride_hailing_adaptive_web/audit.html', encoding='utf-8').read()
for i, line in enumerate(txt.splitlines()):
    if 'Nạp' in line or 'loadSample' in line:
        print(f"Line {i}: {line.strip()[:100]}")
