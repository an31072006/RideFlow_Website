import sys
import os

app_js_path = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS\ride_hailing_adaptive_web\app.js"

with open(app_js_path, "r", encoding="utf-8") as f:
    content = f.read()

export_fn_code = '''
function exportCurrentDeviceLog(){
  const cfg = getExperimentConfig();
  const pid = cfg.participantId || "P_UNKNOWN";
  const sid = cfg.sessionId || "SESS_UNKNOWN";
  const logs = getJSON(STORE.logs, []);
  const summaries = getJSON(STORE.sessionSummaries, []);
  const targetSummary = summaries.find(s => s.session_id === sid) || (summaries.length > 0 ? summaries[0] : null);

  const payload = {
    export_metadata: {
      tool: "RideFlow Usability Testing Client Logger",
      exported_at: new Date().toISOString(),
      local_time: new Date().toLocaleString("vi-VN"),
      user_agent: navigator.userAgent,
      screen_resolution: `${window.screen ? window.screen.width : window.innerWidth}x${window.screen ? window.screen.height : window.innerHeight}`,
      platform: navigator.platform || "unknown",
      storage_type: "browser_localStorage"
    },
    participant: {
      participant_id: pid,
      session_id: sid,
      interface_version: getInterfaceVersion(),
      order_group: cfg.orderGroup || "V1_FIRST"
    },
    session_summary: targetSummary,
    total_log_events: logs.length,
    raw_micro_action_logs: logs
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const timeStr = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  a.download = `RideFlow_DeviceLog_${pid}_${timeStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`✓ Đã xuất tệp nhật ký thiết bị của ${pid}!`);
}
'''

if "function exportCurrentDeviceLog()" not in content:
    target_pos = content.find("function exportAuditLogs(){")
    if target_pos != -1:
        content = content[:target_pos] + export_fn_code + "\n\n" + content[target_pos:]
        print("[OK] Added exportCurrentDeviceLog function.")
    else:
        print("[ERR] Could not find exportAuditLogs position.")
else:
    print("[INFO] exportCurrentDeviceLog already exists.")

# Replace button in tripsPage banner
old_part = 'onclick="advanceToNextParticipant()"'
new_button_html = '''<button type="button" class="btn btn-secondary" onclick="exportCurrentDeviceLog()" style="background:#ffffff; border:1px solid #4f46e5; color:#4f46e5; font-weight:700; padding:7px 14px; font-size:13px; display:inline-flex; align-items:center; gap:5px; margin-right:8px;">
          📥 Xuất Log thiết bị này (.JSON)
        </button>
        <button type="button" class="btn btn-primary" onclick="advanceToNextParticipant()"'''

if old_part in content and "exportCurrentDeviceLog()" not in content[content.find(old_part)-200:content.find(old_part)]:
    content = content.replace(old_part, new_button_html, 1)
    print("[OK] Added export button before advanceToNextParticipant button in tripsPage.")

with open(app_js_path, "w", encoding="utf-8") as f:
    f.write(content)

print("[DONE] app.js patched successfully.")
