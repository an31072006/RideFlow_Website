with open('scratch/generate_realistic_audit_data.py', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(415, 455):
    print(f"{i+1:03d}: {lines[i]}", end="")
