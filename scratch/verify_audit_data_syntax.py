import sys, json
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit_data.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Check that window.PRELOADED_AUDIT_SESSIONS parses
s_idx = content.find("window.PRELOADED_AUDIT_SESSIONS = ") + len("window.PRELOADED_AUDIT_SESSIONS = ")
s_end = content.find(";\n\nwindow.PRELOADED_AUDIT_LOGS")
s_json = content[s_idx:s_end].strip()
sessions = json.loads(s_json)
print("Sessions parsed:", len(sessions))

l_idx = content.find("window.PRELOADED_AUDIT_LOGS = ") + len("window.PRELOADED_AUDIT_LOGS = ")
l_end = content.rfind(";")
l_json = content[l_idx:l_end].strip()
logs = json.loads(l_json)
print("Logs parsed:", len(logs))
