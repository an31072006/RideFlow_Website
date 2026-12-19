import sys
sys.stdout.reconfigure(encoding='utf-8')
text = open('ride_hailing_adaptive_web/app.js', encoding='utf-8').read()
idx = text.find('const STORE')
print(text[idx:idx+800])
