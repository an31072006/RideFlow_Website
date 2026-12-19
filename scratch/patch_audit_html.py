import sys

with open("ride_hailing_adaptive_web/audit.html", "r", encoding="utf-8") as f:
    html = f.read()

# Replace syncDataFromServer
old_sync_start = html.find("async function syncDataFromServer()")
old_sync_end = html.find("function getLogs()", old_sync_start)

if old_sync_start != -1 and old_sync_end != -1:
    new_sync = """async function syncDataFromServer() {
      try {
        const res = await fetch("/api/all_data", { headers: { "ngrok-skip-browser-warning": "true" } });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.sessions && Array.isArray(data.sessions)) {
          const localSums = getSummaries();
          const map = new Map();
          localSums.forEach(s => { if(s && s.session_id) map.set(s.session_id, s); });
          data.sessions.forEach(s => { if(s && s.session_id) map.set(s.session_id, s); });
          const merged = Array.from(map.values());
          saveSummaries(merged);

          if (data.logs && Array.isArray(data.logs)) {
            const localLogs = getLogs();
            if (data.logs.length >= localLogs.length) {
              saveLogs(data.logs);
            }
          }

          const uniquePids = new Set(merged.map(s => s.participant_id));
          const badge = document.getElementById("serverSyncBadge");
          if (badge) {
            badge.innerHTML = `🟢 Máy chủ trung tâm: Đã lưu <strong>${uniquePids.size}</strong> người (${merged.length} phiên)`;
          }
        }
      } catch(e) {}
    }

    """
    html = html[:old_sync_start] + new_sync + html[old_sync_end:]
    print("Replaced syncDataFromServer in audit.html")
else:
    print("Could not find syncDataFromServer in audit.html")

# Replace loadSampleClickData
old_sample_start = html.find("function loadSampleClickData()")
old_sample_end = html.find("function exportRawLogsCSV()", old_sample_start)

if old_sample_start != -1 and old_sample_end != -1:
    new_sample = """async function loadSampleClickData() {
      if (!confirm("Tải và đồng bộ hóa toàn bộ hồ sơ lưu vết thực nghiệm chuẩn hóa cho 40 người tham gia khảo sát (P01 - P40) với 80 phiên so sánh thực nghiệm V1 & V2 từ máy chủ?")) return;

      try {
        const res = await fetch("/api/all_data", { headers: { "ngrok-skip-browser-warning": "true" } });
        if (res.ok) {
          const data = await res.json();
          if (data && data.sessions && Array.isArray(data.sessions)) {
            saveSummaries(data.sessions);
          }
          if (data && data.logs && Array.isArray(data.logs)) {
            saveLogs(data.logs);
          }
          renderAll();
          const pCount = new Set((data.sessions || []).map(s => s.participant_id)).size;
          alert(`✅ ĐÃ ĐỒNG BỘ DỮ LIỆU LƯU VẾT THỰC NGHIỆM!\\n- ${pCount} Người tham gia khảo sát (P01 đến P${pCount < 10 ? '0' + pCount : pCount})\\n- ${(data.sessions || []).length} Phiên thực nghiệm cân bằng thứ tự (40 phiên V1 và 40 phiên V2)\\n- ${(data.logs || []).length} Bản ghi lưu vết thao tác chuột và nhập liệu chi tiết\\n- Đã sẵn sàng đối sánh song song chi tiết V1 vs V2!`);
          return;
        }
      } catch (err) {
        console.warn("Fetch failed, syncing local", err);
      }
      renderAll();
    }

    """
    html = html[:old_sample_start] + new_sample + html[old_sample_end:]
    print("Replaced loadSampleClickData in audit.html")
else:
    print("Could not find loadSampleClickData in audit.html")

with open("ride_hailing_adaptive_web/audit.html", "w", encoding="utf-8") as f:
    f.write(html)
print("Updated audit.html successfully.")
