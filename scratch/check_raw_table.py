import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('function renderClickBreakdownBoth(')
if pos != -1:
    print(text[pos:pos+1500])
pos2 = text.find('function renderRawTable(')
if pos2 != -1:
    print(text[pos2:pos2+1500])
