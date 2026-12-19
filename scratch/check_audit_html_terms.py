import sys, re
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

for term in ['80', '40 phiên V1', 'cân bằng thứ tự', '80 phiên']:
    matches = [m.start() for m in re.finditer(re.escape(term), text)]
    print(f"Term '{term}': count = {len(matches)}")
    for idx in matches[:5]:
        print(text[max(0, idx-100):min(len(text), idx+150)])
        print("-" * 30)
