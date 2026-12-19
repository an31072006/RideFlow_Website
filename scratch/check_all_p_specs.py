import sys
sys.stdout.reconfigure(encoding='utf-8')

from build_audit_data import participants

for p in participants:
    print(f"PID: {p['pid']}, Name: {p['name']}, Email: {p['email']}")
    print(f"  V1: time={p.get('v1_time')}, clicks={p.get('v1_clicks')}, errors={p.get('v1_errors')}, sus={p.get('v1_sus')}")
    print(f"  V2: time={p.get('v2_time')}, clicks={p.get('v2_clicks')}, errors={p.get('v2_errors')}, blocked={p.get('v2_blocked')}, sus={p.get('v2_sus')}")
