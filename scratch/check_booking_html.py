with open('ride_hailing_adaptive_web/booking.html', 'r', encoding='utf-8') as f:
    text = f.read()

for term in ['btnBookNow', 'btnApplyPromo', 'fareEstimate', 'pickup', 'destination', 'vehicle', 'button']:
    print(f"{term} in booking.html: {term in text}")

import re
buttons = re.findall(r'<button[^>]*>', text)
print("Buttons in booking.html:")
for b in buttons:
    print(" ", b)
