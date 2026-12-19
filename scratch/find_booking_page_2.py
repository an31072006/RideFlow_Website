import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('function bookingPage(')
print(text[pos+2500:pos+6000])
