import sys, re
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

matches = re.findall(r'.{0,60}(?:khảo sát|survey|form|hoàn tất nhiệm vụ).{0,60}', text, re.IGNORECASE)
print(f"Total matches: {len(matches)}")
for m in matches[:15]:
    print("-->", m.strip())
