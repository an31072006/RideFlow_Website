import re
from collections import Counter

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

events = re.findall(r'logEvent\(\s*["\']([^"\']+)["\']', text)
c = Counter(events)
for ev, cnt in c.most_common():
    print(f'{ev}: {cnt}')
