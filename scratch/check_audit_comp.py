with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

import sys
sys.stdout.reconfigure(encoding='utf-8')

start = text.find('function loadSampleClickData()')
if start != -1:
    print(text[start:start+2500])
