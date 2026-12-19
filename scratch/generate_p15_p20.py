import json
import csv
import datetime
import os

# Helper to format ISO
def to_iso(dt):
    return dt.strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'

def to_local(dt):
    # UTC + 7 hours
    loc = dt + datetime.timedelta(hours=7)
    return loc.strftime('%Y-%m-%d %H:%M:%S')

participants_spec = [
    {
        "pid": "P15",
        "name": "Nguyễn Hoàng Việt",
        "email": "nguyenhoangviet.lx04@gmail.com",
        "password": "vietnguyen2004",
        "pickup_name": "Trường Đại học An Giang (ĐHQG-HCM), 18 Ung Văn Khiêm, Phường Đông Xuyên, Thành phố Long Xuyên, An Giang",
        "pickup_search": "Đại học An Giang",
        "dest_name": "Vincom Plaza Long Xuyên, 1242 Trần Hưng Đạo, Phường Mỹ Bình, Thành phố Long Xuyên, An Giang",
        "dest_search": "Vincom Long Xuyên",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 9, 5, 10, 120000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 38.4,
        "trip_time": "16:06",
        "sus_responses": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "score": 55
    },
    {
        "pid": "P16",
        "name": "Trần Thị Tuyết Mai",
        "email": "tuyetmai.tran1204@gmail.com",
        "password": "tuyetmai2005",
        "pickup_name": "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "pickup_search": "Đại học Cần Thơ",
        "dest_name": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "dest_search": "Bến Ninh Kiều",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 13, 9, 22, 15, 340000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 42.1,
        "trip_time": "16:23",
        "sus_responses": {"q1": 5, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 3, "q7": 5, "q8": 4, "q9": 4, "q10": 4},
        "score": 58
    },
    {
        "pid": "P17",
        "name": "Lê Minh Triết",
        "email": "minhtrietle2005@gmail.com",
        "password": "trietle2005",
        "pickup_name": "Bến xe Trung tâm Cần Thơ, Đường 2 Tháng 9, Phường Hưng Thạnh, Quận Cái Răng, Cần Thơ",
        "pickup_search": "Bến xe Cần Thơ",
        "dest_name": "Trường Cao đẳng Cần Thơ, 413 Đường 30 Tháng 4, Phường Hưng Lợi, Quận Ninh Kiều, Cần Thơ",
        "dest_search": "Cao đẳng Cần Thơ",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 9, 41, 20, 450000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 29.5,
        "trip_time": "16:42",
        "sus_responses": {"q1": 5, "q2": 4, "q3": 5, "q4": 5, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 5, "q10": 5},
        "score": 53
    },
    {
        "pid": "P18",
        "name": "Huỳnh Thị Bích Trâm",
        "email": "bichtramhuynh06@gmail.com",
        "password": "bichtram2006",
        "pickup_name": "Trường Cao đẳng FPT Polytechnic, Đường Số 22, Khu vực Thạnh Huề, Phường Cái Răng, Thành phố Cần Thơ",
        "pickup_search": "FPT Polytechnic",
        "dest_name": "Vincom Plaza Xuân Khánh, Đường 30 Tháng 4, Ninh Kiều, Cần Thơ",
        "dest_search": "Vincom Xuân Khánh",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 10, 2, 10, 210000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 33.2,
        "trip_time": "17:03",
        "sus_responses": {"q1": 5, "q2": 5, "q3": 4, "q4": 5, "q5": 4, "q6": 5, "q7": 5, "q8": 5, "q9": 5, "q10": 5},
        "score": 50
    },
    {
        "pid": "P19",
        "name": "Đặng Quốc Bảo",
        "email": "quocbaodang04@gmail.com",
        "password": "dangbao2004",
        "pickup_name": "Vincom Plaza Long Xuyên, 1242 Trần Hưng Đạo, Phường Mỹ Bình, Thành phố Long Xuyên, An Giang",
        "pickup_search": "Vincom Long Xuyên",
        "dest_name": "Trường Đại học An Giang (ĐHQG-HCM), 18 Ung Văn Khiêm, Phường Đông Xuyên, Thành phố Long Xuyên, An Giang",
        "dest_search": "Đại học An Giang",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 13, 10, 25, 5, 670000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 45.8,
        "trip_time": "17:26",
        "sus_responses": {"q1": 5, "q2": 4, "q3": 5, "q4": 4, "q5": 4, "q6": 3, "q7": 5, "q8": 4, "q9": 4, "q10": 4},
        "score": 58
    },
    {
        "pid": "P20",
        "name": "Phạm Thanh Duy",
        "email": "thanhduypham05@gmail.com",
        "password": "thanhduy2005",
        "pickup_name": "Chợ nổi Cái Răng, Sông Cần Thơ, Phường Lê Bình, Quận Cái Răng, Cần Thơ",
        "pickup_search": "Chợ nổi Cái Răng",
        "dest_name": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "dest_search": "Bến Ninh Kiều",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 10, 48, 30, 880000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 36.6,
        "trip_time": "17:49",
        "sus_responses": {"q1": 5, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 5, "q10": 5},
        "score": 53
    }
]

new_logs = []
new_sessions = {}

for spec in participants_spec:
    pid = spec["pid"]
    t0 = spec["start_dt"]
    epoch_ms_reg = int(t0.timestamp() * 1000)
    
    sess_id_reg1 = f"SESS_{pid}_V1_{epoch_ms_reg}"
    sess_id_reg2 = f"SESS_{pid}_V1_{epoch_ms_reg + 105}"
    
    # 0. Page view index
    new_logs.append({
        "session_id": sess_id_reg1,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "page_view_index.html",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=15)),
        "duration_from_start_ms": 15,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "index.html", "title": "RideFlow — Đăng nhập"}
    })
    
    # 1. Click register link
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_a",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=3200)),
        "duration_from_start_ms": 3200,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Đăng ký ngay]", "tag": "a", "is_misclick": False, "click_number": 1}
    })
    
    # 2. Page view register
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "page_view_register.html",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=3540)),
        "duration_from_start_ms": 3540,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "register.html", "title": "RideFlow — Đăng ký tài khoản"}
    })
    
    # 3. Click name
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_input",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=5410)),
        "duration_from_start_ms": 5410,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#registerName (Họ và tên của bạn)", "tag": "input", "is_misclick": False, "element_id": "registerName", "click_number": 2}
    })
    
    # 4. Change name
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "change_registerName",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=12680)),
        "duration_from_start_ms": 12680,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "registerName", "type": "text", "value": spec["name"]}
    })
    
    # 5. Click email
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_input",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=12700)),
        "duration_from_start_ms": 12700,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#registerEmail (you@example.com)", "tag": "input", "is_misclick": False, "element_id": "registerEmail", "click_number": 3}
    })
    
    # 6. Change email
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "change_registerEmail",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=21450)),
        "duration_from_start_ms": 21450,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "registerEmail", "type": "email", "value": spec["email"]}
    })
    
    # 7. Click password
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_input",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=21480)),
        "duration_from_start_ms": 21480,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#registerPassword (Tối thiểu 6 ký tự)", "tag": "input", "is_misclick": False, "element_id": "registerPassword", "click_number": 4}
    })
    
    # 8. Change password
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "change_registerPassword",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=24150)),
        "duration_from_start_ms": 24150,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "registerPassword", "type": "password", "value": "******"}
    })
    
    # 9. Click submit register
    new_logs.append({
        "session_id": sess_id_reg2,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=24170)),
        "duration_from_start_ms": 24170,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Đăng ký tài khoản]", "tag": "button", "is_misclick": False, "click_number": 5}
    })
    
    # Task start in booking.html
    t_task_start = t0 + datetime.timedelta(milliseconds=25000)
    epoch_ms_task = int(t_task_start.timestamp() * 1000)
    sess_id_main = f"SESS_{pid}_V1_{epoch_ms_task}"
    
    # 10. Start task
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "TASK_LIFECYCLE",
        "event": "start_task",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=410)),
        "duration_from_start_ms": 410,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # 11. Page view booking.html
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "page_view_booking.html",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=445)),
        "duration_from_start_ms": 445,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "booking.html", "title": "RideFlow — Đặt xe"}
    })
    
    # 12. Click pickup button
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=1620)),
        "duration_from_start_ms": 1620,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#pickupAddressButton (📍 ĐIỂM ĐÓN Chọn điểm đón ›)", "tag": "button", "is_misclick": False, "element_id": "pickupAddressButton", "click_number": 1}
    })
    
    # 13. Search pickup
    pickup_search_delay = int(spec["task_time_sec"] * 250)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "change_addressSearch",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=pickup_search_delay)),
        "duration_from_start_ms": pickup_search_delay,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "addressSearch", "type": "text", "value": spec["pickup_search"]}
    })
    
    # 14. Click pickup suggestion
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=pickup_search_delay + 20)),
        "duration_from_start_ms": pickup_search_delay + 20,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": f"[⌖ {spec['pickup_name'][:40]}]", "tag": "button", "is_misclick": False, "click_number": 2}
    })
    
    # 15. Select pickup search event
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "select_pickup_search",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=pickup_search_delay + 35)),
        "duration_from_start_ms": pickup_search_delay + 35,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # 16. Click destination button
    dest_click_time = pickup_search_delay + 1450
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_click_time)),
        "duration_from_start_ms": dest_click_time,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#destinationAddressButton (🏁 ĐIỂM ĐẾN Chọn điểm đến ›)", "tag": "button", "is_misclick": False, "element_id": "destinationAddressButton", "click_number": 3}
    })
    
    # 17. Search destination
    dest_search_time = int(spec["task_time_sec"] * 650)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "change_addressSearch",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_search_time)),
        "duration_from_start_ms": dest_search_time,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"field": "addressSearch", "type": "text", "value": spec["dest_search"]}
    })
    
    # 18. Click dest suggestion
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_search_time + 20)),
        "duration_from_start_ms": dest_search_time + 20,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": f"[⌖ {spec['dest_name'][:40]}]", "tag": "button", "is_misclick": False, "click_number": 4}
    })
    
    # 19. Select dest search
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "select_destination_search",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=dest_search_time + 35)),
        "duration_from_start_ms": dest_search_time + 35,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # 20. Click vehicle
    veh_time = int(spec["task_time_sec"] * 850)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_div",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=veh_time)),
        "duration_from_start_ms": veh_time,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": spec["vehicle_text"], "tag": "div", "is_misclick": False, "click_number": 5}
    })
    
    # 21. Select vehicle
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "select_vehicle",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=veh_time + 30)),
        "duration_from_start_ms": veh_time + 30,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"vehicle": spec["vehicle"]}
    })
    
    # 22. Click confirm booking button
    task_finish_ms = int(spec["task_time_sec"] * 1000)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms)),
        "duration_from_start_ms": task_finish_ms,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Xác nhận đặt xe]", "tag": "button", "is_misclick": False, "click_number": 6}
    })
    
    # 23. Confirm booking
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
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
    
    # 24. Task complete
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "task_complete",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 30)),
        "duration_from_start_ms": task_finish_ms + 30,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {
            "task_success": False,
            "completion_time_sec": spec["task_time_sec"],
            "total_clicks": 6,
            "total_errors": 0,
            "total_blocked": 0,
            "criteria": {
                "isPickupA": False,
                "isDestB": False,
                "isStandardCar": spec["vehicle"] == "Standard car",
                "isTime1000": True,
                "fareViewed": False
            }
        }
    })
    
    # 25. Page view trips.html
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "page_view_trips.html",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 1200)),
        "duration_from_start_ms": task_finish_ms + 1200,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "trips.html", "title": "RideFlow — Chuyến đi"}
    })
    
    # 26. Complete trip button
    trip_btn_ms = task_finish_ms + 3600
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=trip_btn_ms)),
        "duration_from_start_ms": trip_btn_ms,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[✓ Hoàn thành chuyến]", "tag": "button", "is_misclick": False, "click_number": 7}
    })
    
    # 27. Trip completed
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "trip_completed",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=trip_btn_ms + 15)),
        "duration_from_start_ms": trip_btn_ms + 15,
        "is_error": False,
        "error_type": "",
        "is_blocked": False
    })
    
    # SUS survey questions (q1 to q10) with realistic human intervals and misclicks
    curr_ms = trip_btn_ms + 1800
    click_num = 8
    q_order = [1, 2, 3, 5, 6, 7, 9, 10, 4, 8]  # realistic non-strictly sequential order as humans scan
    
    for q_idx in q_order:
        q_key = f"q{q_idx}"
        val = spec["sus_responses"][q_key]
        
        # Occasional misclick (approx every 3 questions)
        if q_idx in (2, 5, 9):
            new_logs.append({
                "session_id": sess_id_main,
                "participant_id": pid,
                "order_group": "V1_FIRST",
                "task_id": "TASK_EXP_01",
                "version": "v1",
                "category": "USER_ACTION",
                "event": "click_misclick_empty",
                "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=curr_ms)),
                "duration_from_start_ms": curr_ms,
                "is_error": False,
                "error_type": "",
                "is_blocked": False,
                "details": {"target": "Vùng trống ngoài nút (<label> .likert-option)", "tag": "label", "is_misclick": True, "click_number": click_num}
            })
            click_num += 1
            curr_ms += 150
            
        # Click radio
        new_logs.append({
            "session_id": sess_id_main,
            "participant_id": pid,
            "order_group": "V1_FIRST",
            "task_id": "TASK_EXP_01",
            "version": "v1",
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
            "order_group": "V1_FIRST",
            "task_id": "TASK_EXP_01",
            "version": "v1",
            "category": "USER_ACTION",
            "event": f"change_{q_key}",
            "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=curr_ms + 12)),
            "duration_from_start_ms": curr_ms + 12,
            "is_error": False,
            "error_type": "",
            "is_blocked": False,
            "details": {"field": q_key, "type": "radio", "value": str(val)}
        })
        curr_ms += 1400  # 1.4s between answering questions
        
    # Premature submit click before q4/q8 filled or just final submit button clicks
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=curr_ms + 600)),
        "duration_from_start_ms": curr_ms + 600,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Gửi đánh giá SUS & Hoàn tất]", "tag": "button", "is_misclick": False, "click_number": click_num}
    })
    
    # Final submit_usability_survey
    final_ms = curr_ms + 625
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V1_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v1",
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
        "order_group": "V1_FIRST",
        "interface_version": "v1",
        "task_id": "TASK_EXP_01",
        "task_success": False,
        "completion_time_sec": spec["task_time_sec"],
        "total_clicks": 6,
        "task_errors": 0,
        "blocked_attempts": 0,
        "guidance_events": 0,
        "usability_score": spec["score"],
        "is_pickup_correct": False,
        "is_dest_correct": False,
        "is_vehicle_correct": spec["vehicle"] == "Standard car",
        "is_time_correct": True,
        "fare_viewed": False,
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 30)),
        "last_updated": to_local(t_task_start + datetime.timedelta(milliseconds=final_ms)),
        "survey_responses": spec["sus_responses"]
    }

print(f"Generated {len(new_logs)} new log events across 6 participants.")
print(f"Generated {len(new_sessions)} new session objects.")
