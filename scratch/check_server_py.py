import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('server.py', 'r', encoding='utf-8') as f:
    text = f.read()

print("Length of server.py:", len(text))
for line in text.split('\n'):
    if any(k in line for k in ['def ', 'class ', '@app', 'route', '/api/']):
        print(" ", line.strip()[:100])
