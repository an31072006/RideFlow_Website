import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('data-step="2"')
if pos != -1:
    print(text[pos-100:pos+1500])
else:
    print('data-step="2" not found, searching for tripTime or time picker')
    pos2 = text.find('trip_time')
    print("trip_time pos:", pos2)
    pos3 = text.find('tripTime')
    print("tripTime pos:", pos3)
