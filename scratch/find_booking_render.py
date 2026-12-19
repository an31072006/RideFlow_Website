with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's find where renderBookingPage or case "booking" is defined
import re
pos = text.find('case "booking"')
if pos != -1:
    print("Found case 'booking':")
    print(text[pos:pos+3000])
else:
    print("case 'booking' not found, searching for function renderBooking")
    matches = re.findall(r'function renderBooking\w*', text)
    print("Matches:", matches)
