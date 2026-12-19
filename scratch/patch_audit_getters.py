import re

with open("ride_hailing_adaptive_web/audit.html", "r", encoding="utf-8") as f:
    html = f.read()

# Replace DOMContentLoaded
dom_pattern = r'document\.addEventListener\("DOMContentLoaded",\s*\(\)\s*=>\s*\{[\s\S]*?\}\);\s*'
new_dom = """document.addEventListener("DOMContentLoaded", () => {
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
    });

    """

html = re.sub(dom_pattern, new_dom, html, count=1)

# Replace getLogs & getSummaries
getters_pattern = r'function\s+getLogs\(\)\s*\{[\s\S]*?function\s+getSummaries\(\)\s*\{[\s\S]*?\}\s*\}'
new_getters = """function getLogs() {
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

html = re.sub(getters_pattern, new_getters, html, count=1)

with open("ride_hailing_adaptive_web/audit.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Updated DOMContentLoaded and getters successfully.")
