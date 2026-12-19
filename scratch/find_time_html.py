import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('instantTimeDisplay')
if pos != -1:
    print(text[pos-1000:pos+1500])
