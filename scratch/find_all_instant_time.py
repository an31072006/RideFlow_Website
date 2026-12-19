import sys, re
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/app.js', 'r', encoding='utf-8') as f:
    text = f.read()

matches = [m.start() for m in re.finditer(r'instantTimeDisplay', text)]
print("Total occurrences of instantTimeDisplay:", len(matches))
for idx in matches:
    print(text[idx-200:idx+200])
    print("="*40)
