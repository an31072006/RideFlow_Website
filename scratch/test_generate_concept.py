import sys, os, json, random, datetime
sys.stdout.reconfigure(encoding='utf-8')

from build_audit_data import participants

print(f"Total participants loaded: {len(participants)}")
print("Sample participant 1:", participants[0]["pid"], participants[0]["name"])
