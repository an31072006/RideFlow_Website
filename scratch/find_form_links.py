import re, os

for root, dirs, files in os.walk('.'):
    for f in files:
        if f.endswith(('.js', '.html', '.py')):
            p = os.path.join(root, f)
            try:
                with open(p, 'r', encoding='utf-8') as fl:
                    c = fl.read()
                    matches = re.findall(r'https?://(?:forms\.gle|docs\.google\.com/forms)[^\s"\'`]+', c)
                    if matches:
                        print(f"Found in {p}: {matches}")
            except Exception:
                pass
