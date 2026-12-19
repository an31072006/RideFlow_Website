with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r'(function\s+\w+\([^\)]*\)|fetch\([^\)]+\)|/api/\w+)', text)
for m in matches[:30]:
    print(m)
