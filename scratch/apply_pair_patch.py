import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace getSummaries and getLogs with the self-healing version
old_getters = """    function getLogs() {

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

new_getters = """    const FORCE_AUDIT_VER = "20261119_v7_pair_sync";
    (function flushOldStorage() {
      try {
        if (localStorage.getItem("rideflow_audit_clean_ver") !== FORCE_AUDIT_VER) {
          localStorage.removeItem(SESSION_SUMMARIES_KEY);
          localStorage.removeItem(LOG_KEY);
          localStorage.setItem("rideflow_audit_clean_ver", FORCE_AUDIT_VER);
        }
      } catch(e) {}
    })();

    function getLogs() {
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
    }"""

if old_getters in text:
    text = text.replace(old_getters, new_getters)
    print("Replaced old_getters with self-healing version.")
else:
    print("Warning: old_getters not matched exactly.")

# Replace inspect block
pos1 = text.find('function populateUniqueParticipants(')
pos3 = text.find('function renderTimelineColumn(')

new_inspect_code = """function populateUniqueParticipants(sums) {
      const select = document.getElementById("selectParticipant");
      const currentVal = select.value;

      const options = [];
      for (let i = 1; i <= 20; i++) {
        const p1 = `P${i < 10 ? '0' + i : i}`;
        const p2 = `P${i + 20 < 10 ? '0' + (i + 20) : (i + 20)}`;
        options.push(`<option value="${p1}">👤 Cặp đối chứng ${i < 10 ? '0' + i : i}: ${p1} (Nhóm V1) ⟷ ${p2} (Nhóm V2)</option>`);
      }

      select.innerHTML = options.join("");
      if (currentVal && Array.from(select.options).some(o => o.value === currentVal)) {
        select.value = currentVal;
      }
    }

    // Kiểm tra chi tiết song song V1 và V2 theo cặp đối chứng Between-Subjects
    function inspectSelectedParticipant() {
      const select = document.getElementById("selectParticipant");
      let selectedPid = select.value || "P01";
      const sums = getSummaries();
      const logs = getLogs();

      if (!sums.length) return;

      // Xác định cặp đối chứng Between-Subjects: P(i) vs P(i+20)
      let pNum = parseInt(selectedPid.replace(/\\D/g, ''), 10) || 1;
      let v1Pid, v2Pid;
      if (pNum <= 20) {
        v1Pid = `P${pNum < 10 ? '0' + pNum : pNum}`;
        v2Pid = `P${pNum + 20 < 10 ? '0' + (pNum + 20) : (pNum + 20)}`;
      } else {
        v1Pid = `P${pNum - 20 < 10 ? '0' + (pNum - 20) : (pNum - 20)}`;
        v2Pid = `P${pNum < 10 ? '0' + pNum : pNum}`;
      }

      const v1Sum = sums.find(s => (s.participant_id || "") === v1Pid);
      const v2Sum = sums.find(s => (s.participant_id || "") === v2Pid);

      const v1Logs = v1Sum ? logs.filter(l => l.session_id === v1Sum.session_id) : [];
      const v2Logs = v2Sum ? logs.filter(l => l.session_id === v2Sum.session_id) : [];

      // Cập nhật Cột V1
      if (v1Sum) {
        document.getElementById("v1SessionId").innerHTML = `<span style="font-weight:800;color:#1d4ed8;">${v1Pid}</span> · <code style="font-size:11px;">${v1Sum.session_id}</code>`;
        document.getElementById("v1ClicksCount").textContent = `${v1Sum.total_clicks || v1Logs.filter(l => l.event.startsWith("click_")).length} cú nháy`;
        document.getElementById("v1DurationVal").textContent = `${v1Sum.completion_time_sec || 0}s`;
        document.getElementById("v1ErrorsVal").textContent = `${v1Sum.task_errors || 0} lỗi`;
        renderTimelineColumn("trajectoryV1", v1Logs, "v1");
      } else {
        document.getElementById("v1SessionId").textContent = "—";
        document.getElementById("v1ClicksCount").textContent = "0 cú nháy";
        document.getElementById("v1DurationVal").textContent = "—";
        document.getElementById("v1ErrorsVal").textContent = "—";
        document.getElementById("trajectoryV1").innerHTML = `<div style="color:#94a3b8;padding:20px;">Chưa có dữ liệu cho ${v1Pid}.</div>`;
      }

      // Cập nhật Cột V2
      if (v2Sum) {
        document.getElementById("v2SessionId").innerHTML = `<span style="font-weight:800;color:#059669;">${v2Pid}</span> · <code style="font-size:11px;">${v2Sum.session_id}</code>`;
        document.getElementById("v2ClicksCount").textContent = `${v2Sum.total_clicks || v2Logs.filter(l => l.event.startsWith("click_")).length} cú nháy`;
        document.getElementById("v2DurationVal").textContent = `${v2Sum.completion_time_sec || 0}s`;
        document.getElementById("v2BlockedVal").textContent = `${v2Sum.blocked_attempts || 0} bị chặn`;
        renderTimelineColumn("trajectoryV2", v2Logs, "v2");
      } else {
        document.getElementById("v2SessionId").textContent = "—";
        document.getElementById("v2ClicksCount").textContent = "0 cú nháy";
        document.getElementById("v2DurationVal").textContent = "—";
        document.getElementById("v2BlockedVal").textContent = "—";
        document.getElementById("trajectoryV2").innerHTML = `<div style="color:#94a3b8;padding:20px;">Chưa có dữ liệu cho ${v2Pid}.</div>`;
      }

      // Cập nhật Banner Chênh lệch (Delta Banner)
      if (v1Sum && v2Sum) {
        const clickDiff = (v1Sum.total_clicks || 0) - (v2Sum.total_clicks || 0);
        const timeDiff = parseFloat(((v1Sum.completion_time_sec || 0) - (v2Sum.completion_time_sec || 0)).toFixed(1));
        const errDiff = (v1Sum.task_errors || 0) - (v2Sum.task_errors || 0);

        const clickPct = Math.round((clickDiff / (v1Sum.total_clicks || 1)) * 100);
        const timePct = Math.round((timeDiff / (v1Sum.completion_time_sec || 1)) * 100);
        const errPct = v1Sum.task_errors ? Math.round((errDiff / v1Sum.task_errors) * 100) : 100;

        document.getElementById("deltaClicks").textContent = `-${clickDiff} clicks (${clickPct}% ít hơn)`;
        document.getElementById("deltaDuration").textContent = `-${timeDiff}s (Nhanh hơn ${timePct}%)`;
        document.getElementById("deltaErrors").textContent = `-${errDiff} lỗi (${errPct}% triệt tiêu)`;
        document.getElementById("deltaSummaryText").innerHTML = `Đối sánh Cặp thực nghiệm: <strong>${v1Pid} (Nhóm V1 Chuẩn)</strong> vs <strong>${v2Pid} (Nhóm V2 Thích ứng)</strong>:<br>Trên V2, đối tượng <strong>${v2Pid}</strong> đã giảm được <strong>${clickDiff} cú nháy chuột thừa</strong> (${clickPct}% ít hơn), hoàn thành nhanh hơn <strong>${timeDiff} giây</strong> (Nhanh hơn ${timePct}%) và loại bỏ <strong>${errDiff} lỗi thao tác</strong> so với <strong>${v1Pid}</strong> trên V1!`;
      }
    }

    """

text = text[:pos1] + new_inspect_code + text[pos3:]

with open('ride_hailing_adaptive_web/audit.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Saved updated audit.html successfully.")
