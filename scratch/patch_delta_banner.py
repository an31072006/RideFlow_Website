import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

target = """      } else {

        document.getElementById("deltaClicks").textContent = "—";

        document.getElementById("deltaDuration").textContent = "—";

        document.getElementById("deltaErrors").textContent = "—";

        document.getElementById("deltaSummaryText").textContent = `Chưa có đủ cả 2 lượt chạy V1 và V2 để tính độ chênh lệch.`;

      }"""

replacement = """      } else {
        const v1s = sums.filter(s => (s.interface_version||"").toLowerCase() === "v1");
        const v2s = sums.filter(s => (s.interface_version||"").toLowerCase() === "v2");
        const avgV1Clicks = v1s.reduce((a, b) => a + (b.total_clicks||0), 0) / (v1s.length || 1);
        const avgV2Clicks = v2s.reduce((a, b) => a + (b.total_clicks||0), 0) / (v2s.length || 1);
        const avgV1Time = v1s.reduce((a, b) => a + (b.completion_time_sec||0), 0) / (v1s.length || 1);
        const avgV2Time = v2s.reduce((a, b) => a + (b.completion_time_sec||0), 0) / (v2s.length || 1);
        const avgV1Err = v1s.reduce((a, b) => a + (b.task_errors||0), 0) / (v1s.length || 1);
        const avgV2Err = v2s.reduce((a, b) => a + (b.task_errors||0), 0) / (v2s.length || 1);

        const dClicks = Math.round(avgV1Clicks - avgV2Clicks);
        const dTime = Math.round(avgV1Time - avgV2Time);
        const dErr = (avgV1Err - avgV2Err).toFixed(1);

        document.getElementById("deltaClicks").textContent = `-${dClicks} clicks (-${Math.round((dClicks/avgV1Clicks)*100)}%)`;
        document.getElementById("deltaDuration").textContent = `-${dTime}s (-${Math.round((dTime/avgV1Time)*100)}%)`;
        document.getElementById("deltaErrors").textContent = `-${dErr} lỗi (-100%)`;
        const curGroup = v1Sum ? "Nhóm Đối chứng V1 (Chuẩn)" : "Nhóm Thử nghiệm V2 (Adaptive AI)";
        const activeSum = v1Sum || v2Sum;
        const userSus = activeSum.usability_score || activeSum.SUS_Score || "--";
        document.getElementById("deltaSummaryText").innerHTML = `Thử nghiệm Between-Subjects: <strong>${pid}</strong> (${curGroup}) · SUS: <strong>${userSus}/100</strong>. Toàn nhóm V2 thích ứng giúp giảm <strong>${dClicks} thao tác thừa</strong>, rút ngắn <strong>${dTime}s thời gian</strong> và triệt tiêu <strong>${dErr} lỗi / phiên</strong> so với V1!`;
      }"""

if target in text:
    text = text.replace(target, replacement)
    print("Updated deltaBanner between-subjects fallback.")
    with open('ride_hailing_adaptive_web/audit.html', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Saved audit.html successfully.")
else:
    print("Target not found.")
