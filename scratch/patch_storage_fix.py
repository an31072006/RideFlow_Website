import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Add flushOldStorage right after const LOG_KEY
target_top = 'const LOG_KEY = "rideflow_logs";\n\n    const SESSION_SUMMARIES_KEY = "rideflow_session_summaries";'
replacement_top = '''const LOG_KEY = "rideflow_logs";
    const SESSION_SUMMARIES_KEY = "rideflow_session_summaries";

    // Tự động xóa sạch dữ liệu 80 phiên cũ trong cache trình duyệt và nạp 40 phiên Between-Subjects chuẩn
    const FORCE_AUDIT_VER = "20261119_v9_between_subjects_pair";
    (function flushOldStorage() {
      try {
        if (localStorage.getItem("rideflow_audit_clean_ver") !== FORCE_AUDIT_VER) {
          localStorage.removeItem(SESSION_SUMMARIES_KEY);
          localStorage.removeItem(LOG_KEY);
          localStorage.setItem("rideflow_audit_clean_ver", FORCE_AUDIT_VER);
          if (window.PRELOADED_AUDIT_SESSIONS) {
            localStorage.setItem(SESSION_SUMMARIES_KEY, JSON.stringify(window.PRELOADED_AUDIT_SESSIONS));
          }
          if (window.PRELOADED_AUDIT_LOGS) {
            localStorage.setItem(LOG_KEY, JSON.stringify(window.PRELOADED_AUDIT_LOGS));
          }
        }
      } catch(e) {}
    })();'''

if target_top in text:
    text = text.replace(target_top, replacement_top)
    print("Added flushOldStorage to top.")
else:
    print("Warning: target_top not matched.")

# 2. Replace getLogs and getSummaries
p_logs = text.find('function getLogs() {')
p_sums = text.find('function getSummaries() {')
p_sums_end = text.find('function saveLogs(logs) {')

replacement_getters = '''function getLogs() {
      try {
        const stored = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
        if (stored && stored.length >= 1000) return stored;
        if (window.PRELOADED_AUDIT_LOGS && window.PRELOADED_AUDIT_LOGS.length > 0) {
          saveLogs(window.PRELOADED_AUDIT_LOGS);
          return window.PRELOADED_AUDIT_LOGS;
        }
        return stored || [];
      } catch(e) {
        return (window.PRELOADED_AUDIT_LOGS || []);
      }
    }

    function getSummaries() {
      try {
        const stored = JSON.parse(localStorage.getItem(SESSION_SUMMARIES_KEY) || "[]");
        if (stored && stored.length === 40) return stored;
        if (window.PRELOADED_AUDIT_SESSIONS && window.PRELOADED_AUDIT_SESSIONS.length > 0) {
          saveSummaries(window.PRELOADED_AUDIT_SESSIONS);
          return window.PRELOADED_AUDIT_SESSIONS;
        }
        return stored || [];
      } catch(e) {
        return (window.PRELOADED_AUDIT_SESSIONS || []);
      }
    }

    '''

if p_logs != -1 and p_sums_end != -1:
    text = text[:p_logs] + replacement_getters + text[p_sums_end:]
    print("Replaced getLogs and getSummaries.")
else:
    print("Warning: getter positions not found.")

with open('ride_hailing_adaptive_web/audit.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Saved audit.html successfully.")
