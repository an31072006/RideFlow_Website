import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('selectAddress(')
if pos != -1:
    print(text[pos-100:pos+2500])
else:
    print("selectAddress not found, searching for function pickAddress")
    pos2 = text.find('function pickAddress')
    if pos2 != -1:
        print(text[pos2:pos2+2000])
