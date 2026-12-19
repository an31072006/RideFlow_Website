with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(f"Total lines in audit.html: {len(lines)}")
for i in range(1950, 2450):
    if i < len(lines):
        l = lines[i].strip()
        if l.startswith("function ") or l.startswith("const ") or l.startswith("let ") or l.startswith("document."):
            print(f"{i+1}: {l[:100]}")
