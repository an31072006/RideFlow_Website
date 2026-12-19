with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('function getLogs()')
if start != -1:
    print(text[start:start+1200])
