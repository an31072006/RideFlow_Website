import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r'selectParticipant', text)]
for idx in matches:
    if idx > 15000: # inside script
        print(text[idx-100:idx+300])
        print("="*40)
