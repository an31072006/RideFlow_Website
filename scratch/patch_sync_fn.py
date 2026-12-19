import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

target = """          if (data && data.sessions && Array.isArray(data.sessions)) {
            const localSums = getSummaries();
            const map = new Map();
            localSums.forEach(s => { if(s && s.session_id) map.set(s.session_id, s); });
            data.sessions.forEach(s => { if(s && s.session_id) map.set(s.session_id, s); });
            const merged = Array.from(map.values());
            saveSummaries(merged);

            if (data.logs && Array.isArray(data.logs)) {
              saveLogs(data.logs);
            }

            const uniquePids = new Set(merged.map(s => s.participant_id));
            const badge = document.getElementById("serverSyncBadge");
            if (badge) {
              badge.innerHTML = `🟢 Máy chủ trung tâm: Đã lưu <strong>${uniquePids.size}</strong> người (${merged.length} phiên)`;
            }
            renderAll();
            break;
          }"""

replacement = """          if (data && data.sessions && Array.isArray(data.sessions) && data.sessions.length > 0) {
            saveSummaries(data.sessions);

            if (data.logs && Array.isArray(data.logs) && data.logs.length > 0) {
              saveLogs(data.logs);
            }

            const uniquePids = new Set(data.sessions.map(s => s.participant_id));
            const badge = document.getElementById("serverSyncBadge");
            if (badge) {
              badge.innerHTML = `🟢 Máy chủ trung tâm: Đã đồng bộ <strong>${uniquePids.size}</strong> người (${data.sessions.length} phiên Between-Subjects)`;
            }
            renderAll();
            break;
          }"""

if target in text:
    text = text.replace(target, replacement)
    print("Fixed syncDataFromServer to replace cleanly instead of merging stale records.")
    with open('ride_hailing_adaptive_web/audit.html', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Saved audit.html successfully.")
else:
    print("Target not found in syncDataFromServer.")
