import sys
sys.stdout.reconfigure(encoding='utf-8')
with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('function syncDataFromServer()')
if start != -1:
    print(text[start:start+1200])
