import glob, json, sys, os
sys.stdout.reconfigure(encoding='utf-8')

pattern = r'C:/Users/ADMIN/.gemini/antigravity/brain/**/transcript*.jsonl'
for p in glob.glob(pattern, recursive=True):
    norm = p.replace('\\', '/')
    conv = norm.split('/')[-3]
    try:
        with open(p, encoding='utf-8') as f:
            for line in f:
                d = json.loads(line)
                if d.get('type') == 'USER_INPUT':
                    c = d.get('content', '')
                    if any(w in c for w in ['khảo sát', 'P12', 'P40', 'người']):
                        print(f"[{conv}] {c[:100].strip()}...")
    except Exception as e:
        pass
