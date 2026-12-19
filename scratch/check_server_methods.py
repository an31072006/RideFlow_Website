import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('server.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if any(k in l for k in ['def save_session', 'def append_logs', 'def get_all', 'def _rebuild_csv']):
        print(f"--- Line {i+1} ---")
        for j in range(i, min(len(lines), i+25)):
            print(f"  {lines[j].rstrip()}")
