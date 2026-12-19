import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('scratch/build_audit_data.py', 'r', encoding='utf-8') as f:
    text = f.read()

print("Length of build_audit_data.py:", len(text))
print("First 3000 chars of build_audit_data.py:")
print(text[:3000])
