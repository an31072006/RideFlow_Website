import sys, re
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

matches = re.findall(r'bookingState\.time\s*=\s*[^;\n]+', text)
print("bookingState.time assignments:")
for m in matches:
    print(" ", m)

# Let's search for "select_time"
matches2 = [m.start() for m in re.finditer(r'select_time', text)]
for idx in matches2:
    print("select_time context:")
    print(text[idx-200:idx+300])
