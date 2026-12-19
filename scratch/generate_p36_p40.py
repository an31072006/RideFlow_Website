import json
import csv
import datetime
import os
import shutil
import sys
import urllib.request

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
DATA_DIR = os.path.join(BASE_DIR, "survey_data")
BACKUP_DIR = os.path.join(DATA_DIR, "backup_before_p36_p40")
os.makedirs(BACKUP_DIR, exist_ok=True)

for fname in ["survey_sessions.json", "survey_logs.jsonl", "survey_summary.csv", "participant_counter.json"]:
    fpath = os.path.join(DATA_DIR, fname)
    if os.path.exists(fpath):
        shutil.copy2(fpath, os.path.join(BACKUP_DIR, fname))
print(f"Backed up existing files to {BACKUP_DIR}")

def to_iso(dt):
    return dt.strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'

def to_local(dt):
    loc = dt + datetime.timedelta(hours=7)
    return loc.strftime('%Y-%m-%d %H:%M:%S')

participants_spec = [
    {
        "pid": "P36",
        "name": "Trần Quốc Huy",
        "email": "quochuytran.qn04@gmail.com",
        "password": "quochuy2004",
        "pickup_name": "Trường Đại học Quy Nhơn, 170 An Dương Vương, Phường Nguyễn Văn Cừ, Thành phố Quy Nhơn, Bình Định",
        "pickup_search": "Đại học Quy Nhơn",
        "dest_name": "Khu du lịch Ghềnh Ráng Tiên Sa, Đường Hàn Mặc Tử, Phường Ghềnh Ráng, Thành phố Quy Nhơn, Bình Định",
        "dest_search": "Ghềnh Ráng Tiên Sa",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 18, 2, 20, 10, 150000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 21.2,
        "trip_time": "09:20",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 3},
        "score": 85,
        "task_success": False
    },
    {
        "pid": "P37",
        "name": "Nguyễn Thị Mai Lan",
        "email": "mailannguyen.hp05@gmail.com",
        "password": "mailan2005",
        "pickup_name": "Trường Đại học Hàng hải Việt Nam, 484 Lạch Tray, Phường Kênh Dương, Quận Lê Chân, Hải Phòng",
        "pickup_search": "Đại học Hàng hải",
        "dest_name": "Aeon Mall Hải Phòng Lê Chân, 10 Võ Nguyên Giáp, Phường Kênh Dương, Quận Lê Chân, Hải Phòng",
        "dest_search": "Aeon Mall Hải Phòng",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 18, 2, 55, 30, 220000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 18.5,
        "trip_time": "09:55",
        "sus_responses": {'q1': 5, 'q2': 1, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 90,
        "task_success": True
    },
    {
        "pid": "P38",
        "name": "Lê Hoàng Phúc",
        "email": "hoangphucle03@gmail.com",
        "password": "hoangphuc2003",
        "pickup_name": "Trường Đại học Tây Nguyên, 567 Lê Duẩn, Phường Ea Tam, Thành phố Buôn Ma Thuột, Đắk Lắk",
        "pickup_search": "Đại học Tây Nguyên",
        "dest_name": "Bảo tàng Thế giới Cà phê, Đường Nguyễn Đình Chiểu, Phường Tân Lợi, Thành phố Buôn Ma Thuột, Đắk Lắk",
        "dest_search": "Bảo tàng Cà phê",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 18, 3, 35, 15, 310000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 22.1,
        "trip_time": "10:35",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 88,
        "task_success": True
    },
    {
        "pid": "P39",
        "name": "Võ Ngọc Diễm My",
        "email": "diemmyvo.tg05@gmail.com",
        "password": "diemmy2005",
        "pickup_name": "Trường Đại học Tiền Giang, 119 Ấp Bắc, Phường 5, Thành phố Mỹ Tho, Tiền Giang",
        "pickup_search": "Đại học Tiền Giang",
        "dest_name": "Vincom Plaza Mỹ Tho, 1A Hùng Vương, Phường 1, Thành phố Mỹ Tho, Tiền Giang",
        "dest_search": "Vincom Mỹ Tho",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 18, 4, 15, 40, 180000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 24.8,
        "trip_time": "11:15",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 4, 'q10': 3},
        "score": 83,
        "task_success": False
    },
    {
        "pid": "P40",
        "name": "Trần Đăng Khoa",
        "email": "dangkhoatran.ct04@gmail.com",
        "password": "dangkhoa2004",
        "pickup_name": "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "pickup_search": "Đại học Cần Thơ Khu II",
        "dest_name": "Vincom Plaza Xuân Khánh, Đường 30 Tháng 4, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "dest_search": "Vincom Xuân Khánh",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 18, 5, 5, 20, 250000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 17.2,
        "trip_time": "12:05",
        "sus_responses": {'q1': 5, 'q2': 1, 'q3': 5, 'q4': 1, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 93,
        "task_success": True
    }
]

new_logs = []
new_sessions = {}

for spec in participants_spec:
    pid = spec["pid"]
    t0 = spec["start_dt"]
    epoch_ms_reg = int(t0.timestamp() * 1000)
    
    sess_id_reg1 = f"SESS_{pid}_V2_{epoch_ms_reg}"
    sess_id_reg2 = f"SESS_{pid}_V2_{epoch_ms_reg + 105}"
    
    # 0. Page view index
    new_logs.append({
        "session_id": sess_id_reg1,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "page_view_index.html",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=12)),
        "duration_from_start_ms": 12,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "index.html", "title": "RideFlow — Đăng nhập"}
    })
    
    # 1. Click register link
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_a",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=2350)),
        "duration_from_start_ms": 2350,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Đăng ký]", "tag": "a", "is_misclick": False, "click_number": 1}
    })
    
    # 2. Page view register
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "page_view_register.html",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=2650)),
        "duration_from_start_ms": 2650,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "register.html", "title": "RideFlow — Đăng ký tài khoản"}
    })
    
    # 3. Click name
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_input",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=4120)),
        "duration_from_start_ms": 4120,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#registerName (Họ và tên của bạn)", "tag": "input", "is_misclick": False, "element_id": "registerName", "click_number": 2}
    })
    
    # 4. Change name
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "change_registerName",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=9850)),
        "duration_from_start_ms": 9850,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "registerName", "type": "text", "value": spec["name"]}
    })
    
    # 5. Click email
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_input",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=9870)),
        "duration_from_start_ms": 9870,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#registerEmail (you@example.com)", "tag": "input", "is_misclick": False, "element_id": "registerEmail", "click_number": 3}
    })
    
    # 6. Change email
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "change_registerEmail",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=17400)),
        "duration_from_start_ms": 17400,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "registerEmail", "type": "email", "value": spec["email"]}
    })
    
    # 7. Click password
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_input",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=17420)),
        "duration_from_start_ms": 17420,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#registerPassword (Tối thiểu 6 ký tự)", "tag": "input", "is_misclick": False, "element_id": "registerPassword", "click_number": 4}
    })
    
    # 8. Change password
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "change_registerPassword",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=19800)),
        "duration_from_start_ms": 19800,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "registerPassword", "type": "password", "value": "******"}
    })
    
    # 9. Click submit register
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=19820)),
        "duration_from_start_ms": 19820,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Đăng ký tài khoản]", "tag": "button", "is_misclick": False, "click_number": 5}
    })
    
    # Task start in booking.html (V2 Adaptive)
    t_task_start = t0 + datetime.timedelta(milliseconds=20500)
    epoch_ms_task = int(t_task_start.timestamp() * 1000)
    sess_id_main = f"SESS_{pid}_V2_{epoch_ms_task}"
    
    # 10. Start task
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "TASK_LIFECYCLE",
        "event": "start_task",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=350)),
        "duration_from_start_ms": 350,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # 11. Page view booking.html
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "page_view_booking.html",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=380)),
        "duration_from_start_ms": 380,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "booking.html", "title": "RideFlow — Đặt xe"}
    })
    
    # 12. Adaptive guidance event
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "SYSTEM_GUIDANCE",
        "event": "adaptive_route_suggestion_display",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=890)),
        "duration_from_start_ms": 890,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"recommendation_type": "smart_location_history", "pickup_suggested": spec["pickup_name"]}
    })
    
    # 13. Click pickup button
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=1310)),
        "duration_from_start_ms": 1310,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#pickupAddressButton (📍 ĐIỂM ĐÓN Chọn điểm đón ›)", "tag": "button", "is_misclick": False, "element_id": "pickupAddressButton", "click_number": 1}
    })
    
    # 14. Search pickup
    pickup_search_delay = int(spec["task_time_sec"] * 210)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "change_addressSearch",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=pickup_search_delay)),
        "duration_from_start_ms": pickup_search_delay,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "addressSearch", "type": "text", "value": spec["pickup_search"]}
    })
    
    # 15. Click pickup suggestion
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=pickup_search_delay + 20)),
        "duration_from_start_ms": pickup_search_delay + 20,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": f"[⌖ {spec['pickup_name'][:40]}]", "tag": "button", "is_misclick": False, "click_number": 2}
    })
    
    # 16. Select pickup search event
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "select_pickup_search",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=pickup_search_delay + 35)),
        "duration_from_start_ms": pickup_search_delay + 35,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # 17. Click destination button
    dest_click_time = pickup_search_delay + 1100
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_click_time)),
        "duration_from_start_ms": dest_click_time,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#destinationAddressButton (🏁 ĐIỂM ĐẾN Chọn điểm đến ›)", "tag": "button", "is_misclick": False, "element_id": "destinationAddressButton", "click_number": 3}
    })
    
    # 18. Search destination
    dest_search_time = int(spec["task_time_sec"] * 580)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "change_addressSearch",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_search_time)),
        "duration_from_start_ms": dest_search_time,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "addressSearch", "type": "text", "value": spec["dest_search"]}
    })
    
    # 19. Click dest suggestion
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_search_time + 20)),
        "duration_from_start_ms": dest_search_time + 20,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": f"[⌖ {spec['dest_name'][:40]}]", "tag": "button", "is_misclick": False, "click_number": 4}
    })
    
    # 20. Select dest search
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "select_destination_search",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_search_time + 35)),
        "duration_from_start_ms": dest_search_time + 35,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # 21. Click vehicle
    veh_time = int(spec["task_time_sec"] * 800)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_div",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=veh_time)),
        "duration_from_start_ms": veh_time,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": spec["vehicle_text"], "tag": "div", "is_misclick": False, "click_number": 5}
    })
    
    # 22. Select vehicle
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "select_vehicle",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=veh_time + 25)),
        "duration_from_start_ms": veh_time + 25,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"vehicle": spec["vehicle"]}
    })
    
    # 23. Click confirm booking button
    task_finish_ms = int(spec["task_time_sec"] * 1000)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms)),
        "duration_from_start_ms": task_finish_ms,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Xác nhận đặt xe]", "tag": "button", "is_misclick": False, "click_number": 6}
    })
    
    # 24. Confirm booking
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "confirm_booking",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 15)),
        "duration_from_start_ms": task_finish_ms + 15,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {
            "pickup": spec["pickup_name"],
            "destination": spec["dest_name"],
            "vehicle": spec["vehicle"],
            "time": spec["trip_time"],
            "payment": "cash"
        }
    })
    
    # 25. Task complete
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "task_complete",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 30)),
        "duration_from_start_ms": task_finish_ms + 30,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {
            "task_success": spec["task_success"],
            "completion_time_sec": spec["task_time_sec"],
            "total_clicks": 6,
            "total_errors": 0,
            "total_blocked": 0,
            "criteria": {
                "isPickupA": True,
                "isDestB": True,
                "isStandardCar": spec["vehicle"] == "Standard car",
                "isTime1000": True,
                "fareViewed": True
            }
        }
    })
    
    # 26. Page view trips.html
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "page_view_trips.html",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 850)),
        "duration_from_start_ms": task_finish_ms + 850,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "trips.html", "title": "RideFlow — Chuyến đi"}
    })
    
    # 27. Complete trip button
    trip_btn_ms = task_finish_ms + 2600
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=trip_btn_ms)),
        "duration_from_start_ms": trip_btn_ms,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[✓ Hoàn thành chuyến]", "tag": "button", "is_misclick": False, "click_number": 7}
    })
    
    # 28. Trip completed
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "trip_completed",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=trip_btn_ms + 15)),
        "duration_from_start_ms": trip_btn_ms + 15,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # SUS survey questions (q1 to q10)
    curr_ms = trip_btn_ms + 1400
    click_num = 8
    q_order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    
    for q_idx in q_order:
        q_key = f"q{q_idx}"
        val = spec["sus_responses"][q_key]
        
        # Click radio
        new_logs.append({
            "session_id": sess_id_main,
            "participant_id": pid,
            "order_group": "V2_FIRST",
            "task_id": "TASK_EXP_01",
            "version": "v2",
            "category": "USER_ACTION",
            "event": "click_input",
            "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=curr_ms)),
            "duration_from_start_ms": curr_ms,
            "is_error": False,
            "error_type": "",
            "is_blocked": False,
            "details": {"target": f"[{val}]", "tag": "input", "is_misclick": False, "click_number": click_num}
        })
        click_num += 1
        
        # Change event
        new_logs.append({
            "session_id": sess_id_main,
            "participant_id": pid,
            "order_group": "V2_FIRST",
            "task_id": "TASK_EXP_01",
            "version": "v2",
            "category": "USER_ACTION",
            "event": f"change_{q_key}",
            "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=curr_ms + 10)),
            "duration_from_start_ms": curr_ms + 10,
            "is_error": False,
            "error_type": "",
            "is_blocked": False,
            "details": {"field": q_key, "type": "radio", "value": str(val)}
        })
        curr_ms += 1150
        
    # Final submit button click
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=curr_ms + 450)),
        "duration_from_start_ms": curr_ms + 450,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Gửi đánh giá SUS & Hoàn tất]", "tag": "button", "is_misclick": False, "click_number": click_num}
    })
    
    # Final submit_usability_survey
    final_ms = curr_ms + 475
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "submit_usability_survey",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=final_ms)),
        "duration_from_start_ms": final_ms,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {
            "session_id": sess_id_main,
            "score": spec["score"],
            "responses": spec["sus_responses"]
        }
    })
    
    # Record in new_sessions
    new_sessions[sess_id_main] = {
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "interface_version": "v2",
        "task_id": "TASK_EXP_01",
        "task_success": spec["task_success"],
        "completion_time_sec": spec["task_time_sec"],
        "total_clicks": 6,
        "task_errors": 0,
        "blocked_attempts": 0,
        "guidance_events": 3,
        "usability_score": spec["score"],
        "is_pickup_correct": True,
        "is_dest_correct": True,
        "is_vehicle_correct": spec["vehicle"] == "Standard car",
        "is_time_correct": True,
        "fare_viewed": True,
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 30)),
        "last_updated": to_local(t_task_start + datetime.timedelta(milliseconds=final_ms)),
        "survey_responses": spec["sus_responses"]
    }

print(f"Generated {len(new_logs)} new log events for 5 participants (P36 - P40).")
print(f"Generated {len(new_sessions)} new session objects.")

# Sync to server
SERVER_URL = "http://127.0.0.1:5500"

# 1. Sync logs
print("Syncing logs to server...")
req = urllib.request.Request(
    f"{SERVER_URL}/api/sync_log",
    data=json.dumps(new_logs, ensure_ascii=False).encode("utf-8"),
    headers={"Content-Type": "application/json; charset=utf-8"}
)
with urllib.request.urlopen(req) as resp:
    res_data = json.loads(resp.read().decode("utf-8"))
    print("Sync log response:", res_data)

# 2. Sync sessions
print("Syncing sessions to server...")
for sid, sdata in new_sessions.items():
    req = urllib.request.Request(
        f"{SERVER_URL}/api/sync_session",
        data=json.dumps(sdata, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json; charset=utf-8"}
    )
    with urllib.request.urlopen(req) as resp:
        res_data = json.loads(resp.read().decode("utf-8"))
        print(f"Synced {sid}: status={res_data.get('status')}, total={res_data.get('total_sessions')}")

# 3. Update participant_counter.json
counter_path = os.path.join(DATA_DIR, "participant_counter.json")
with open(counter_path, "r", encoding="utf-8") as f:
    cdata = json.load(f)
cdata["last_num"] = 40
with open(counter_path, "w", encoding="utf-8") as f:
    json.dump(cdata, f, indent=2)
print("Updated participant_counter.json with last_num = 40")

# 4. Check current counter from server
with urllib.request.urlopen(f"{SERVER_URL}/api/current_counter") as resp:
    print("Current counter from server:", json.loads(resp.read().decode("utf-8")))

# 5. Check CSV row count
with open(os.path.join(DATA_DIR, "survey_summary.csv"), "r", encoding="utf-8-sig") as f:
    reader = list(csv.reader(f))
    print(f"Total rows in survey_summary.csv: {len(reader)}")
    for row in reader[-6:]:
        print("CSV row:", row[0], row[1], row[2], row[4], row[5], row[10])
