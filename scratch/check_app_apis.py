import re
text = open('ride_hailing_adaptive_web/app.js', encoding='utf-8').read()
matches = re.findall(r'5500|5501|API_BASE|fetch\(', text)
print('matches in app.js:', matches[:20])

idx = text.find('/api/')
while idx != -1:
    print(text[max(0, idx-50):min(len(text), idx+100)])
    print('='*30)
    idx = text.find('/api/', idx+1)
    if idx > 15000: break
