with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'function inspectSelectedParticipant' in l:
        print(f"Start at line {i+1}")
        for j in range(i, i+60):
            print(f"{j+1}: {repr(lines[j])}")
        break
