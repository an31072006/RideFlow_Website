import sys
sys.stdout.reconfigure(encoding='utf-8')

from build_audit_data import participants

print(f"Total participants in build_audit_data: {len(participants)}")
for p in participants:
    print(f"{p['pid']}: {p['name']} | vehicle: {p.get('vehicle')} | time: {p.get('trip_time')} | pickup: {p.get('pickup')[:30]}... | dest: {p.get('dest')[:30]}...")
