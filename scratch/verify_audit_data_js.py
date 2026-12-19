import json

content = open('ride_hailing_adaptive_web/audit_data.js', encoding='utf-8').read()
assert 'window.PRELOADED_AUDIT_SESSIONS =' in content
assert 'window.PRELOADED_AUDIT_LOGS =' in content

# extract JSON parts
part1 = content.split('window.PRELOADED_AUDIT_SESSIONS =')[1].split(';')[0].strip()
part2 = content.split('window.PRELOADED_AUDIT_LOGS =')[1].split(';\n')[0].strip()

sess = json.loads(part1)
logs = json.loads(part2)

print(f"Verified audit_data.js: {len(sess)} sessions, {len(logs)} logs.")
unique_pids = sorted(list(set(s['participant_id'] for s in sess)))
print(f"Participants ({len(unique_pids)}): {unique_pids[0]} to {unique_pids[-1]}")
