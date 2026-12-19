import sys, os
sys.stdout.reconfigure(encoding='utf-8')

for root, dirs, files in os.walk('.'):
    for f in files:
        if f.endswith(('.js', '.py', '.html', '.md', '.json', '.txt')):
            p = os.path.join(root, f)
            with open(p, 'r', encoding='utf-8', errors='ignore') as fl:
                c = fl.read()
                if 'invalid_time' in c:
                    print(f"Found invalid_time in {p}")
