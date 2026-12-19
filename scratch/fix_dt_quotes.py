import re

with open("scratch/build_audit_data.py", "r", encoding="utf-8") as f:
    content = f.read()

# Replace "datetime.datetime(...)" with datetime.datetime(...)
content = re.sub(r'"datetime\.datetime\((.*?)\)"', r'datetime.datetime(\1)', content)

with open("scratch/build_audit_data.py", "w", encoding="utf-8") as f:
    f.write(content)

print("Cleaned start_dt quotes in build_audit_data.py")
