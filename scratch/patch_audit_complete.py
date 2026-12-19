import sys

with open("ride_hailing_adaptive_web/audit.html", "r", encoding="utf-8") as f:
    html = f.read()

# 1. Add <script src="audit_data.js"></script> before the main script
target_script = '  <!-- SCRIPT LƯU VẾT V1 & V2 -->\n  <script>'
repl_script = '  <!-- SCRIPT LƯU VẾT V1 & V2 -->\n  <script src="audit_data.js"></script>\n  <script>'

html = html.replace("\r\n", "\n")
if target_script in html:
    html = html.replace(target_script, repl_script, 1)
    print("Added audit_data.js script tag")
else:
    # Alternative placement
    idx = html.find('const LOG_KEY = "rideflow_logs";')
    if idx != -1:
        script_idx = html.rfind('<script>', 0, idx)
        html = html[:script_idx] + '<script src="audit_data.js"></script>\n  ' + html[script_idx:]
        print("Added audit_data.js before inline script")

# 2. Update getLogs and getSummaries to fallback to PRELOADED data
old_getters = """    function getLogs() {
      try { return JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); }
      catch(e) { return []; }
    }

    function getSummaries() {
      try { return JSON.parse(localStorage.getItem(SESSION_SUMMARIES_KEY) || "[]"); }
      catch(e) { return []; }
    }"""

new_getters = """    function getLogs() {
      try {
        const stored = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
        if (stored && stored.length > 0) return stored;
        if (window.PRELOADED_AUDIT_LOGS && window.PRELOADED_AUDIT_LOGS.length > 0) {
          saveLogs(window.PRELOADED_AUDIT_LOGS);
          return window.PRELOADED_AUDIT_LOGS;
        }
        return [];
      } catch(e) {
        return (window.PRELOADED_AUDIT_LOGS || []);
      }
    }

    function getSummaries() {
      try {
        const stored = JSON.parse(localStorage.getItem(SESSION_SUMMARIES_KEY) || "[]");
        if (stored && stored.length > 0) return stored;
        if (window.PRELOADED_AUDIT_SESSIONS && window.PRELOADED_AUDIT_SESSIONS.length > 0) {
          saveSummaries(window.PRELOADED_AUDIT_SESSIONS);
          return window.PRELOADED_AUDIT_SESSIONS;
        }
        return [];
      } catch(e) {
        return (window.PRELOADED_AUDIT_SESSIONS || []);
      }
    }"""

if old_getters in html:
    html = html.replace(old_getters, new_getters, 1)
    print("Updated getLogs and getSummaries")
else:
    print("old_getters not found")

# 3. Update DOMContentLoaded
old_dom = """    document.addEventListener("DOMContentLoaded", () => {
      syncDataFromServer();
      renderAll();
      setInterval(() => {
        syncDataFromServer();
        renderAll();
      }, 5000);
    });"""

new_dom = """    document.addEventListener("DOMContentLoaded", () => {
      // Auto-load preloaded data if localStorage is empty
      const currSums = getSummaries();
      const currLogs = getLogs();
      if ((!currSums || !currSums.length) && window.PRELOADED_AUDIT_SESSIONS) {
        saveSummaries(window.PRELOADED_AUDIT_SESSIONS);
      }
      if ((!currLogs || !currLogs.length) && window.PRELOADED_AUDIT_LOGS) {
        saveLogs(window.PRELOADED_AUDIT_LOGS);
      }
      renderAll();
      syncDataFromServer();
      setInterval(() => {
        syncDataFromServer();
        renderAll();
      }, 5000);
    });"""

if old_dom in html:
    html = html.replace(old_dom, new_dom, 1)
    print("Updated DOMContentLoaded")
else:
    print("old_dom not found")

# 4. Update syncDataFromServer to try multiple candidates (port 5500, etc.)
old_sync_start = html.find("async function syncDataFromServer()")
old_sync_end = html.find("function getLogs()", old_sync_start)

new_sync = """async function syncDataFromServer() {
      const candidates = ["/api/all_data", "http://127.0.0.1:5500/api/all_data", "http://localhost:5500/api/all_data"];
      for (const url of candidates) {
        try {
          const res = await fetch(url, { headers: { "ngrok-skip-browser-warning": "true" } });
          if (!res.ok) continue;
          const data = await res.json();
          if (data && data.sessions && Array.isArray(data.sessions)) {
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
          }
        } catch(e) {}
      }
    }

    """

if old_sync_start != -1 and old_sync_end != -1:
    html = html[:old_sync_start] + new_sync + html[old_sync_end:]
    print("Updated syncDataFromServer with fallback URLs")

# 5. Update loadSampleClickData
old_sample_start = html.find("async function loadSampleClickData()")
if old_sample_start == -1: old_sample_start = html.find("function loadSampleClickData()")
old_sample_end = html.find("function exportRawLogsCSV()", old_sample_start)

new_sample = """function loadSampleClickData() {
      if (window.PRELOADED_AUDIT_SESSIONS && window.PRELOADED_AUDIT_LOGS) {
        saveSummaries(window.PRELOADED_AUDIT_SESSIONS);
        saveLogs(window.PRELOADED_AUDIT_LOGS);
        renderAll();
        const pCount = new Set(window.PRELOADED_AUDIT_SESSIONS.map(s => s.participant_id)).size;
        alert(`✅ ĐÃ ĐỒNG BỘ THÀNH CÔNG HỒ SƠ LƯU VẾT!\\n- ${pCount} Người tham gia khảo sát (P01 đến P${pCount < 10 ? '0' + pCount : pCount})\\n- ${window.PRELOADED_AUDIT_SESSIONS.length} Phiên thực nghiệm cân bằng thứ tự (40 phiên V1 và 40 phiên V2)\\n- ${window.PRELOADED_AUDIT_LOGS.length} Bản ghi lưu vết thao tác chuột và nhập liệu chi tiết\\n- Đã sẵn sàng đối sánh song song chi tiết V1 vs V2!`);
      } else {
        syncDataFromServer();
        renderAll();
      }
    }

    """

if old_sample_start != -1 and old_sample_end != -1:
    html = html[:old_sample_start] + new_sample + html[old_sample_end:]
    print("Updated loadSampleClickData with immediate preloaded loader")

with open("ride_hailing_adaptive_web/audit.html", "w", encoding="utf-8") as f:
    f.write(html)
print("Updated audit.html completely.")
