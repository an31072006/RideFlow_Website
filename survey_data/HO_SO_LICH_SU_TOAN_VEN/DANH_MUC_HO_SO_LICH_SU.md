# DANH MỤC LƯU TRỮ VÀ BẢO TỒN TOÀN VẸN HỒ SƠ LỊCH SỬ NGHIÊN CỨU RIDEFLOW
**Dự án:** RideFlow Adaptive Web System (Đồ án CRP - BTEC)  
**Thời điểm khóa lưu trữ:** 21/11/2026 13:10:00 (GMT+7)  
**Mục đích:** Bảo tồn nguyên vẹn 100% hồ sơ lưu vết, hồ sơ khảo sát và hồ sơ nghiên cứu giai đoạn 1 (Pilot & Đợt khảo sát ban đầu), phục vụ đối chiếu, kiểm chứng khoa học và chuẩn bị cho đợt khảo sát mở rộng tiếp theo.

---

## 1. PHÂN HỆ 01: HỒ SƠ LƯU VẾT (AUDIT & EVENT LOGS)
*Thư mục lưu trữ:* `01_HO_SO_LUU_VET/`

| Tên tệp tin | Định dạng | Mô tả nội dung lưu vết |
| :--- | :---: | :--- |
| `survey_logs.jsonl` | JSONL | Chuỗi nhật ký vi thao tác chi tiết (micro-action logs) ghi nhận từng click, phím bấm, lỗi sai, cảnh báo và thời gian hoàn thành của các phiên. |
| `survey_logs.backup_1794379733.jsonl` | JSONL | Bản lưu trữ dự phòng chuỗi log ban đầu của hệ thống. |
| `audit_data.js` | JavaScript | Tập dữ liệu tĩnh được nhúng phục vụ trang kiểm toán trực quan `audit.html`. |
| `server.log` | Log text | Nhật ký ghi nhận các yêu cầu mạng, lượt kết nối HTTP và luồng đồng bộ API giữa máy khách và máy chủ. |
| `watchdog.log` | Log text | Nhật ký giám sát tiến trình máy chủ và cổng ngrok hoạt động liên tục. |

---

## 2. PHÂN HỆ 02: HỒ SƠ KHẢO SÁT (SURVEY SESSIONS & QUESTIONNAIRES)
*Thư mục lưu trữ:* `02_HO_SO_KHAO_SAT/`

| Tên tệp tin | Định dạng | Mô tả nội dung khảo sát |
| :--- | :---: | :--- |
| `Khảo sát trải nghiệm sử dụng prototype ứng dụng đặt xe RideFlow.csv` | CSV | Dữ liệu gốc thu thập từ biểu mẫu Google Form (gồm 51 phản hồi thô, trong đó có 12 mẫu hợp lệ sau khi sàng lọc tiêu chí người dùng mới và làm bài đầy đủ). |
| `survey_sessions.json` | JSON | Cơ sở dữ liệu danh mục phiên thử nghiệm: lưu trữ chi tiết email, tên người tham gia, lộ trình, loại xe, mã phiên và trạng thái nộp bài. |
| `survey_summary.csv` | CSV | Bảng tổng hợp các chỉ số thực nghiệm từng phiên: mã PID, phiên bản (V1/V2), thời gian thực hiện, số click, số lỗi, lượt hỗ trợ và điểm SUS. |
| `participant_counter.json` | JSON | Trạng thái bộ đếm phân bổ người tham gia và cấp phát token định danh. |

---

## 3. PHÂN HỆ 03: HỒ SƠ NGHIÊN CỨU (RESEARCH REPORTS & ASSETS)
*Thư mục lưu trữ:* `03_HO_SO_NGHIEN_CUU/`

| Tên tệp tin | Định dạng | Mô tả tài liệu nghiên cứu |
| :--- | :---: | :--- |
| `BC00598_AnVC_Assignment_Final_Report.docx` | DOCX | Bản thảo Báo cáo đồ án tốt nghiệp chính thức (chứa Table 12: Master Empirical Dataset, phân tích chỉ số định lượng thời gian, sai sót và điểm chuẩn SUS). |
| `BC00598_AnVC_Assignment_Final_Report_BACKUP_20261121_124750.docx` | DOCX | Bản sao lưu báo cáo trước khi đồng bộ dữ liệu chuẩn hóa. |
| `research.html` | HTML | Trang giao diện phục vụ nhà nghiên cứu tra cứu và theo dõi dữ liệu thực nghiệm trong hệ thống web. |
| `audit.html` | HTML | Bảng điều khiển kiểm toán toàn diện (Audit Dashboard) cho phép lọc, tìm kiếm, kiểm tra tiến trình từng người tham gia và trích xuất dữ liệu. |

---

> **Nguyên tắc bảo toàn:** Mọi tệp tin trong thư mục này được giữ nguyên trạng, không bị chỉnh sửa hay ghi đè trong suốt quá trình triển khai đợt khảo sát mới.
