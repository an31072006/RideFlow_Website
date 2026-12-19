import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's search for PRELOADED or data loading in audit.html
import re
matches = [m.start() for m in re.finditer(r'PRELOADED', text)]
for idx in matches:
    print(text[idx-100:idx+300])
    print("="*40)
