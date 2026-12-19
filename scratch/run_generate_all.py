import json
import csv
import datetime
import os
import shutil
import sys

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
DATA_DIR = os.path.join(BASE_DIR, "survey_data")
WEB_DIR = os.path.join(BASE_DIR, "ride_hailing_adaptive_web")

from build_audit_data import participants, to_iso, to_local

all_sessions = {}
all_logs = []
summary_rows = []

for i, p in enumerate(participants, 1):
    pid = p["pid"]
    is_v1_first = (i <= 20)
    order_group = "V1_FIRST" if is_v1_first else "V2_FIRST"
    versions = ["v1", "v2"] if is_v1_first else ["v2", "v1"]
    
    base_dt = p["start_dt"]
    
    for round_idx, ver in enumerate(versions):
        round_dt = base_dt + datetime.timedelta(minutes=round_idx * 15)
        sess_ts_ms = int(round_dt.timestamp() * 1000)
        sess_id = f"SESS_{pid}_{ver.upper()}_{sess_ts_ms}"
        sess_iso = to_iso(round_dt)
        sess_local = to_local(round_dt)
        
        is_v1 = (ver == "v1")
        dur = p["v1_time"] if is_v1 else p["v2_time"]
        clicks = p["v1_clicks"] if is_v1 else p["v2_clicks"]
        errors = p["v1_errors"] if is_v1 else p["v2_errors"]
        blocked = 0 if is_v1 else p["v2_blocked"]
        guidance = 0 if is_v1 else 3
        sus = p["v1_sus"] if is_v1 else p["v2_sus"]
        q_resp = p["v1_q"] if is_v1 else p["v2_q"]
        
        # Session summary dict
        sess_obj = {
            "session_id": sess_id,
            "participant_id": pid,
            "user_email": p["email"],
            "user_name": p["name"],
            "order_group": order_group,
            "interface_version": ver,
            "task_id": "TASK_EXP_01",
            "task_success": True,
            "completion_time_sec": dur,
            "total_clicks": clicks,
            "task_errors": errors,
            "blocked_attempts": blocked,
            "guidance_events": guidance,
            "usability_score": sus,
            "is_pickup_correct": True,
            "is_dest_correct": True,
            "is_vehicle_correct": True,
            "is_time_correct": True,
            "fare_viewed": True,
            "timestamp": sess_iso,
            "last_updated": sess_local,
            "survey_responses": q_resp,
            "booking_details": {
                "pickup": p["pickup"],
                "destination": p["dest"],
                "vehicle": p["vehicle"],
                "time": p["trip_time"],
                "fare": "35,000 VND"
            }
        }
        all_sessions[sess_id] = sess_obj
        
        # Add primary version to summary CSV
        # If user did v1 in survey (P01-P20) or v2 in survey (P21-P40)
        is_primary = (round_idx == 0)
        if is_primary:
            summary_rows.append({
                "Participant_ID": pid,
                "Session_ID": sess_id,
                "Interface_Version": ver,
                "Order_Group": order_group,
                "Task_Success": 1,
                "Completion_Time_Sec": dur,
                "Total_Clicks": clicks,
                "Task_Errors": errors,
                "Blocked_Attempts": blocked,
                "Guidance_Events": guidance,
                "SUS_Score": sus,
                "Q1": q_resp["q1"], "Q2": q_resp["q2"], "Q3": q_resp["q3"], "Q4": q_resp["q4"], "Q5": q_resp["q5"],
                "Q6": q_resp["q6"], "Q7": q_resp["q7"], "Q8": q_resp["q8"], "Q9": q_resp["q9"], "Q10": q_resp["q10"],
                "Timestamp": sess_iso
            })
            
        # Generate Log stream
        s_logs = []
        
        def add_log(event, category, offset_ms, is_err=False, is_blk=False, err_type=None, blk_act=None, details=None):
            log_dt = round_dt + datetime.timedelta(milliseconds=offset_ms)
            entry = {
                "session_id": sess_id,
                "participant_id": pid,
                "order_group": order_group,
                "version": ver,
                "category": category,
                "event": event,
                "duration_from_start_ms": int(offset_ms),
                "is_error": is_err,
                "timestamp": to_iso(log_dt),
                "details": details or {}
            }
            if err_type: entry["error_type"] = err_type
            if is_blk: entry["is_blocked"] = True
            if blk_act: entry["blocked_action"] = blk_act
            s_logs.append(entry)

        if is_v1:
            # V1 flow
            add_log("start_task", "TASK_LIFECYCLE", 0, details={"message": f"Người dùng {pid} mở giao diện đặt xe V1 (Tiêu chuẩn)"})
            add_log("click_input", "USER_ACTION", 3100, details={"target": "input#pickup_address (Điểm đón)", "click_number": 1})
            add_log("change_pickup_address", "USER_ACTION", 7400, details={"field": "pickup_address", "value": p["pickup"]})
            add_log("click_input", "USER_ACTION", 11200, details={"target": "input#destination_address (Điểm đến)", "click_number": 2})
            add_log("change_destination_address", "USER_ACTION", 16800, details={"field": "destination_address", "value": p["dest"]})
            
            # Error 1
            add_log("click_button", "USER_ACTION", 21500, is_err=True, err_type="Chưa chọn phương tiện", details={"target": "button#btnBookNow", "click_number": 3, "error_reason": "Bấm đặt xe khi chưa chọn loại phương tiện"})
            add_log("click_div", "USER_ACTION", 26200, details={"target": p["vehicle_text"], "click_number": 4})
            add_log("select_vehicle", "USER_ACTION", 28100, details={"vehicle": p["vehicle"]})
            
            # Error 2
            add_log("click_button", "USER_ACTION", 32400, is_err=True, err_type="Chưa xác nhận giờ đón", details={"target": "button#btnBookNow", "click_number": 5, "error_reason": "Bấm đặt xe khi chưa xác nhận thời gian"})
            add_log("click_input", "USER_ACTION", 36500, details={"target": "input#trip_time (Giờ đón)", "click_number": 6})
            add_log("change_trip_time", "USER_ACTION", 41200, details={"field": "trip_time", "value": p["trip_time"]})
            add_log("click_div", "USER_ACTION", 45800, details={"target": "div#fareEstimate (Kiểm tra cước phí)", "click_number": 7})
            
            if errors >= 3:
                add_log("click_button", "USER_ACTION", 50100, is_err=True, err_type="Nhập mã không hợp lệ", details={"target": "button#btnApplyPromo", "click_number": 8, "error_reason": "Mã khuyến mãi không áp dụng cho chặng này"})
                
            cur_ms = int(dur * 1000) - 2500
            add_log("click_button", "USER_ACTION", cur_ms, details={"target": "button#btnBookNow (Xác nhận đặt xe)", "click_number": clicks - 1})
            add_log("confirm_booking", "USER_ACTION", cur_ms + 1200, details={
                "pickup": p["pickup"], "destination": p["dest"], "vehicle": p["vehicle"], "time": p["trip_time"], "fare": "35,000 VND"
            })
            add_log("task_completed", "TASK_LIFECYCLE", int(dur * 1000), details={"success": True, "duration_sec": dur, "total_clicks": clicks})
        else:
            # V2 flow (Adaptive)
            add_log("start_task", "TASK_LIFECYCLE", 0, details={"message": f"Người dùng {pid} mở giao diện thích ứng V2 (Adaptive AI Flow)"})
            add_log("guidance_shown", "GUIDANCE", 1800, details={"message": "Giao diện thích ứng: Tự động phát hiện vị trí hiện tại và gợi ý điểm đón", "step": 1})
            add_log("click_div", "USER_ACTION", 3500, details={"target": "div#smartSuggestionPickup (Chấp nhận gợi ý điểm đón)", "click_number": 1})
            add_log("change_pickup_address", "USER_ACTION", 4900, details={"field": "pickup_address", "value": p["pickup"]})
            add_log("click_input", "USER_ACTION", 6800, details={"target": "input#destination_address (Điểm đến)", "click_number": 2})
            add_log("guidance_shown", "GUIDANCE", 8200, details={"message": "Giao diện thích ứng: Gợi ý điểm đến phổ biến dựa trên ngữ cảnh", "step": 2})
            add_log("change_destination_address", "USER_ACTION", 10200, details={"field": "destination_address", "value": p["dest"]})
            add_log("click_div", "USER_ACTION", 12500, details={"target": p["vehicle_text"], "click_number": 3})
            add_log("select_vehicle", "USER_ACTION", 13800, details={"vehicle": p["vehicle"]})
            
            if blocked >= 1:
                add_log("blocked_attempt", "BLOCKED_ATTEMPT", 15400, is_blk=True, blk_act="Hệ thống nhắc xác nhận giờ xuất phát", details={"target": "button#btnBookNow", "reason": "Hệ thống tự động kích hoạt bảo vệ: Yêu cầu chọn giờ xuất phát", "click_number": 4})
                
            add_log("guidance_shown", "GUIDANCE", 16800, details={"message": "Giao diện thích ứng: Đề xuất thời gian xuất phát tối ưu", "step": 3})
            add_log("change_trip_time", "USER_ACTION", 18200, details={"field": "trip_time", "value": p["trip_time"]})
            
            cur_ms = int(dur * 1000) - 1800
            add_log("click_button", "USER_ACTION", cur_ms, details={"target": "button#btnBookNow (Đặt xe ngay)", "click_number": clicks - 1})
            add_log("confirm_booking", "USER_ACTION", cur_ms + 900, details={
                "pickup": p["pickup"], "destination": p["dest"], "vehicle": p["vehicle"], "time": p["trip_time"], "fare": "35,000 VND"
            })
            add_log("task_completed", "TASK_LIFECYCLE", int(dur * 1000), details={"success": True, "duration_sec": dur, "total_clicks": clicks})
            
        all_logs.extend(s_logs)

print(f"Generated {len(all_sessions)} sessions (40 V1, 40 V2) across 40 participants.")
print(f"Generated {len(all_logs)} detailed audit log entries.")
print(f"Summary rows: {len(summary_rows)} (P01 - P40).")

# Save survey_sessions.json
with open(os.path.join(DATA_DIR, "survey_sessions.json"), "w", encoding="utf-8") as f:
    json.dump(all_sessions, f, indent=2, ensure_ascii=False)
print("Saved survey_sessions.json successfully.")

# Save survey_logs.jsonl
with open(os.path.join(DATA_DIR, "survey_logs.jsonl"), "w", encoding="utf-8") as f:
    for log_item in all_logs:
        f.write(json.dumps(log_item, ensure_ascii=False) + "\n")
print("Saved survey_logs.jsonl successfully.")

# Save survey_summary.csv
csv_cols = ["Participant_ID", "Session_ID", "Interface_Version", "Order_Group", "Task_Success",
            "Completion_Time_Sec", "Total_Clicks", "Task_Errors", "Blocked_Attempts", "Guidance_Events",
            "SUS_Score", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10", "Timestamp"]

with open(os.path.join(DATA_DIR, "survey_summary.csv"), "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=csv_cols)
    writer.writeheader()
    writer.writerows(summary_rows)
print("Saved survey_summary.csv successfully.")

# Update participant_counter.json
with open(os.path.join(DATA_DIR, "participant_counter.json"), "w", encoding="utf-8") as f:
    json.dump({"last_num": 40, "tokens": {}}, f, indent=2)
print("Saved participant_counter.json successfully.")
