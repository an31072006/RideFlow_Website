with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

import re, sys
sys.stdout.reconfigure(encoding='utf-8')

start = text.find('function checkTaskSuccess')
if start == -1:
    start = text.find('isPickupA')
if start != -1:
    print(text[start-50:start+1200])
