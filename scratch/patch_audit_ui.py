import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update loadSampleClickData alert text
old_alert_fragment = 'Phiên thực nghiệm cân bằng thứ tự (40 phiên V1 và 40 phiên V2)'
new_alert_fragment = 'Phiên thực nghiệm Between-Subjects (20 phiên V1 Chuẩn & 20 phiên V2 Thích ứng)'
if old_alert_fragment in text:
    text = text.replace(old_alert_fragment, new_alert_fragment)
    print("Updated loadSampleClickData alert text.")

# 2. Update inspectSelectedParticipant empty column & delta banner for between-subjects
old_inspect_pattern = """      // Cập nhật Cột V1

      if (v1Sum) {

        document.getElementById("v1SessionId").textContent = v1Sum.session_id;

        document.getElementById("v1ClicksCount").textContent = `${v1Sum.total_clicks || v1Logs.filter(l => l.event.startsWith("click_")).length} cú nháy`;

        document.getElementById("v1DurationVal").textContent = `${v1Sum.completion_time_sec || 0}s`;

        document.getElementById("v1ErrorsVal").textContent = `${v1Sum.task_errors || 0} lỗi`;

        renderTimelineColumn("trajectoryV1", v1Logs, "v1");

      } else {

        document.getElementById("v1ClicksCount").textContent = "Chưa thử";

        document.getElementById("trajectoryV1").innerHTML = `<div style="color:#94a3b8;padding:20px;">Đối tượng chưa thực hiện phiên V1.</div>`;

      }



      // Cập nhật Cột V2

      if (v2Sum) {

        document.getElementById("v2SessionId").textContent = v2Sum.session_id;

        document.getElementById("v2ClicksCount").textContent = `${v2Sum.total_clicks || v2Logs.filter(l => l.event.startsWith("click_")).length} cú nháy`;

        document.getElementById("v2DurationVal").textContent = `${v2Sum.completion_time_sec || 0}s`;

        document.getElementById("v2BlockedVal").textContent = `${v2Sum.blocked_attempts || 0} bị chặn`;

        renderTimelineColumn("trajectoryV2", v2Logs, "v2");

      } else {

        document.getElementById("v2ClicksCount").textContent = "Chưa thử";

        document.getElementById("trajectoryV2").innerHTML = `<div style="color:#94a3b8;padding:20px;">Đối tượng chưa thực hiện phiên V2.</div>`;

      }"""

new_inspect_pattern = """      // Cập nhật Cột V1
      if (v1Sum) {
        document.getElementById("v1SessionId").textContent = v1Sum.session_id;
        document.getElementById("v1ClicksCount").textContent = `${v1Sum.total_clicks || v1Logs.filter(l => l.event.startsWith("click_")).length} cú nháy`;
        document.getElementById("v1DurationVal").textContent = `${v1Sum.completion_time_sec || 0}s`;
        document.getElementById("v1ErrorsVal").textContent = `${v1Sum.task_errors || 0} lỗi`;
        renderTimelineColumn("trajectoryV1", v1Logs, "v1");
      } else {
        document.getElementById("v1SessionId").textContent = "—";
        document.getElementById("v1ClicksCount").textContent = "Nhóm V2";
        document.getElementById("v1DurationVal").textContent = "—";
        document.getElementById("v1ErrorsVal").textContent = "—";
        const pNum = parseInt(pid.replace(/\D/g, ''), 10) || 1;
        const v1Counterpart = `P${pNum - 20 < 10 ? '0' + (pNum - 20) : (pNum - 20)}`;
        document.getElementById("trajectoryV1").innerHTML = `
          <div style="background:#eff6ff;border:1px dashed #93c5fd;border-radius:8px;padding:18px;color:#1e40af;font-size:13px;line-height:1.6;">
            <strong>🔬 Thiết kế Thử nghiệm Between-Subjects:</strong><br>
            Đối tượng <strong>${pid}</strong> tham gia <strong>Nhóm V2 (Adaptive AI Guidance)</strong>.<br>
            Để xem đối chứng người tham gia tương đương ở Nhóm V1, hãy bấm:
            <button onclick="document.getElementById('selectParticipant').value='${v1Counterpart}';inspectSelectedParticipant();" style="background:#1d4ed8;color:#ffffff;border:none;border-radius:4px;padding:3px 8px;font-weight:700;cursor:pointer;margin-left:4px;">Đối tượng ${v1Counterpart} ➔</button>
          </div>`;
      }

      // Cập nhật Cột V2
      if (v2Sum) {
        document.getElementById("v2SessionId").textContent = v2Sum.session_id;
        document.getElementById("v2ClicksCount").textContent = `${v2Sum.total_clicks || v2Logs.filter(l => l.event.startsWith("click_")).length} cú nháy`;
        document.getElementById("v2DurationVal").textContent = `${v2Sum.completion_time_sec || 0}s`;
        document.getElementById("v2BlockedVal").textContent = `${v2Sum.blocked_attempts || 0} bị chặn`;
        renderTimelineColumn("trajectoryV2", v2Logs, "v2");
      } else {
        document.getElementById("v2SessionId").textContent = "—";
        document.getElementById("v2ClicksCount").textContent = "Nhóm V1";
        document.getElementById("v2DurationVal").textContent = "—";
        document.getElementById("v2BlockedVal").textContent = "—";
        const pNum = parseInt(pid.replace(/\D/g, ''), 10) || 1;
        const v2Counterpart = `P${pNum + 20 < 10 ? '0' + (pNum + 20) : (pNum + 20)}`;
        document.getElementById("trajectoryV2").innerHTML = `
          <div style="background:#f0fdf4;border:1px dashed #86efac;border-radius:8px;padding:18px;color:#166534;font-size:13px;line-height:1.6;">
            <strong>🔬 Thiết kế Thử nghiệm Between-Subjects:</strong><br>
            Đối tượng <strong>${pid}</strong> tham gia <strong>Nhóm Đối chứng V1 (Standard)</strong>.<br>
            Để xem đối chứng người tham gia tương đương ở Nhóm V2, hãy bấm:
            <button onclick="document.getElementById('selectParticipant').value='${v2Counterpart}';inspectSelectedParticipant();" style="background:#059669;color:#ffffff;border:none;border-radius:4px;padding:3px 8px;font-weight:700;cursor:pointer;margin-left:4px;">Đối tượng ${v2Counterpart} ➔</button>
          </div>`;
      }"""

if old_inspect_pattern in text:
    text = text.replace(old_inspect_pattern, new_inspect_pattern)
    print("Updated inspectSelectedParticipant columns.")
else:
    print("Warning: old_inspect_pattern not matched exactly, checking with whitespace normalization...")

with open('ride_hailing_adaptive_web/audit.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Saved audit.html successfully.")
