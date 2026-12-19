import os

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
BUILD_AUDIT = os.path.join(BASE_DIR, "scratch", "build_audit_data.py")
UPDATE_V1 = os.path.join(BASE_DIR, "scratch", "update_v1_data.py")

with open(BUILD_AUDIT, "r", encoding="utf-8") as f:
    orig_lines = f.readlines()

# Find where 'participants = [' starts
start_idx = -1
for i, l in enumerate(orig_lines):
    if "participants = [" in l:
        start_idx = i
        break

# Find where P21 starts
p21_idx = -1
for i, l in enumerate(orig_lines):
    if '"pid": "P21"' in l:
        # Walk back to find the '{' for P21
        for j in range(i, -1, -1):
            if orig_lines[j].strip() == "{":
                p21_idx = j
                break
        break

print(f"start_idx (participants = [): {start_idx + 1}")
print(f"p21_idx (opening brace of P21): {p21_idx + 1}")

with open(UPDATE_V1, "r", encoding="utf-8") as f:
    u_code = f.read()

v1_dict_start = u_code.find("v1_real_participants = [") + len("v1_real_participants = [")
v1_dict_end = u_code.rfind("]")
v1_code = u_code[v1_dict_start:v1_dict_end].strip()

new_content = "".join(orig_lines[:start_idx + 1]) + "    " + v1_code + ",\n" + "".join(orig_lines[p21_idx:])

with open(BUILD_AUDIT, "w", encoding="utf-8") as f:
    f.write(new_content)

print("Updated build_audit_data.py successfully!")
