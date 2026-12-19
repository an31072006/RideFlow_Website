import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('function chooseVehicle(')
if pos != -1:
    print(text[pos:pos+1500])
else:
    print("chooseVehicle not found as function")
