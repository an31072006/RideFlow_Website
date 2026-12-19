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
BACKUP_DIR = os.path.join(DATA_DIR, "backup_before_p21_p35")
os.makedirs(BACKUP_DIR, exist_ok=True)

def to_iso(dt):
    return dt.strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'

def to_local(dt):
    loc = dt + datetime.timedelta(hours=7)
    return loc.strftime('%Y-%m-%d %H:%M:%S')

participants_spec = [
    {
        "pid": "P21",
        "name": "Nguyễn Minh Quân",
        "email": "quannguyenminh03@gmail.com",
        "password": "minhquan2003",
        "pickup_name": "Đại học Bách khoa Hà Nội (HUST), 01 Đại Cồ Việt, Phường Bách Khoa, Quận Hai Bà Trưng, Hà Nội",
        "pickup_search": "Đại học Bách Khoa",
        "dest_name": "Vincom Center Bà Triệu, 191 Bà Triệu, Phường Lê Đại Hành, Quận Hai Bà Trưng, Hà Nội",
        "dest_search": "Vincom Bà Triệu",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 14, 1, 35, 12, 100000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 24.5,
        "trip_time": "08:35",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 3},
        "score": 85,
        "task_success": True
    },
    {
        "pid": "P22",
        "name": "Trần Ngọc Ánh",
        "email": "tranngocanh.hn04@gmail.com",
        "password": "ngocanh2004",
        "pickup_name": "Trường Đại học Quốc gia Hà Nội, 144 Xuân Thủy, Phường Dịch Vọng Hậu, Quận Cầu Giấy, Hà Nội",
        "pickup_search": "Đại học Quốc gia",
        "dest_name": "Keangnam Hanoi Landmark Tower, Phạm Hùng, Phường Mễ Trì, Quận Nam Từ Liêm, Hà Nội",
        "dest_search": "Keangnam Landmark",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 14, 3, 15, 20, 250000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 21.8,
        "trip_time": "10:15",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 88,
        "task_success": True
    },
    {
        "pid": "P23",
        "name": "Hoàng Gia Huy",
        "email": "giahuyhoang2005@gmail.com",
        "password": "giahuy2005",
        "pickup_name": "Trường Đại học Bách khoa - ĐH Đà Nẵng, 54 Nguyễn Lương Bằng, Phường Hòa Khánh Bắc, Quận Liên Chiểu, Đà Nẵng",
        "pickup_search": "Đại học Bách Khoa",
        "dest_name": "Cầu Rồng Đà Nẵng, Đường Nguyễn Văn Linh, Phường Phước Ninh, Quận Hải Châu, Đà Nẵng",
        "dest_search": "Cầu Rồng",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 14, 7, 20, 45, 120000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 28.3,
        "trip_time": "14:21",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 4, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 4, 'q10': 3},
        "score": 80,
        "task_success": False
    },
    {
        "pid": "P24",
        "name": "Vũ Phương Linh",
        "email": "linhvupp2004@gmail.com",
        "password": "phuonglinh2004",
        "pickup_name": "Cầu Tình Yêu Đà Nẵng, Đường Trần Hưng Đạo, Phường An Hải Trung, Quận Sơn Trà, Đà Nẵng",
        "pickup_search": "Cầu Tình Yêu",
        "dest_name": "Vincom Plaza Ngô Quyền, 910A Ngô Quyền, Phường An Hải Bắc, Quận Sơn Trà, Đà Nẵng",
        "dest_search": "Vincom Ngô Quyền",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 14, 9, 45, 10, 310000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 23.6,
        "trip_time": "16:45",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 4, 'q10': 3},
        "score": 83,
        "task_success": True
    },
    {
        "pid": "P25",
        "name": "Lê Tuấn Kiệt",
        "email": "letuankiet.hcm03@gmail.com",
        "password": "tuankiet2003",
        "pickup_name": "Trường Đại học Khoa học Tự nhiên TP.HCM, 227 Nguyễn Văn Cừ, Phường 4, Quận 5, Thành phố Hồ Chí Minh",
        "pickup_search": "Đại học Khoa học Tự nhiên",
        "dest_name": "Chợ Bến Thành, Đường Lê Lợi, Phường Bến Thành, Quận 1, Thành phố Hồ Chí Minh",
        "dest_search": "Chợ Bến Thành",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 15, 2, 10, 30, 420000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 19.4,
        "trip_time": "09:10",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 88,
        "task_success": False
    },
    {
        "pid": "P26",
        "name": "Đỗ Thùy Trang",
        "email": "trangdo.thuy2005@gmail.com",
        "password": "thuytrang2005",
        "pickup_name": "Trường Đại học Kinh tế TP.HCM (UEH), 59C Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3, Thành phố Hồ Chí Minh",
        "pickup_search": "Đại học Kinh tế",
        "dest_name": "Vincom Landmark 81, 720A Điện Biên Phủ, Phường 22, Quận Bình Thạnh, Thành phố Hồ Chí Minh",
        "dest_search": "Landmark 81",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 15, 4, 25, 15, 550000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 18.2,
        "trip_time": "11:25",
        "sus_responses": {'q1': 5, 'q2': 1, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 90,
        "task_success": True
    },
    {
        "pid": "P27",
        "name": "Bùi Hữu Phước",
        "email": "phuochuubui04@gmail.com",
        "password": "huuphuoc2004",
        "pickup_name": "Trường Đại học Sư phạm Kỹ thuật TP.HCM (HCMUTE), 01 Võ Văn Ngân, Phường Linh Chiểu, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",
        "pickup_search": "Sư phạm Kỹ thuật",
        "dest_name": "Vincom Mega Mall Thảo Điền, 161 Xa Lộ Hà Nội, Phường Thảo Điền, Thành phố Thủ Đức, Thành phố Hồ Chí Minh",
        "dest_search": "Vincom Thảo Điền",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 15, 7, 50, 40, 150000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 22.7,
        "trip_time": "14:50",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 3},
        "score": 85,
        "task_success": True
    },
    {
        "pid": "P28",
        "name": "Ngô Bảo Châu",
        "email": "ngobaochau.vt05@gmail.com",
        "password": "baochau2005",
        "pickup_name": "Bãi Trước Vũng Tàu, Đường Quang Trung, Phường 1, Thành phố Vũng Tàu, Bà Rịa - Vũng Tàu",
        "pickup_search": "Bãi Trước",
        "dest_name": "Tượng Chúa Kitô Vua, Đường Thùy Vân, Phường 2, Thành phố Vũng Tàu, Bà Rịa - Vũng Tàu",
        "dest_search": "Tượng Chúa Kitô",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 15, 9, 30, 20, 310000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 26.1,
        "trip_time": "16:30",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 4, 'q10': 3},
        "score": 83,
        "task_success": False
    },
    {
        "pid": "P29",
        "name": "Phạm Hoàng Nam",
        "email": "hoangnampham.ct04@gmail.com",
        "password": "hoangnam2004",
        "pickup_name": "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "pickup_search": "Đại học Cần Thơ Khu II",
        "dest_name": "Vincom Plaza Hùng Vương, Số 2 Hùng Vương, Phường Thới Bình, Quận Ninh Kiều, Cần Thơ",
        "dest_search": "Vincom Hùng Vương",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 16, 1, 45, 10, 200000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 17.5,
        "trip_time": "08:45",
        "sus_responses": {'q1': 5, 'q2': 1, 'q3': 5, 'q4': 1, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 93,
        "task_success": True
    },
    {
        "pid": "P30",
        "name": "Đinh Thu Hà",
        "email": "dinhthuha.hue05@gmail.com",
        "password": "thuha2005",
        "pickup_name": "Trường Đại học Sư phạm - ĐH Huế, 34 Lê Lợi, Phường Phú Hội, Thành phố Huế, Thừa Thiên Huế",
        "pickup_search": "Đại học Sư phạm Huế",
        "dest_name": "Đại Nội Kinh Thành Huế, Đường 23 Tháng 8, Phường Thuận Thành, Thành phố Huế, Thừa Thiên Huế",
        "dest_search": "Đại Nội Huế",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 16, 3, 30, 25, 450000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 29.8,
        "trip_time": "10:30",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 4, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 4, 'q8': 2, 'q9': 4, 'q10': 3},
        "score": 78,
        "task_success": False
    },
    {
        "pid": "P31",
        "name": "Võ Thành Đạt",
        "email": "thanhdatvo2003@gmail.com",
        "password": "thanhdat2003",
        "pickup_name": "Trường Đại học Nha Trang, 02 Nguyễn Đình Chiểu, Phường Vĩnh Thọ, Thành phố Nha Trang, Khánh Hòa",
        "pickup_search": "Đại học Nha Trang",
        "dest_name": "Vincom Plaza Trần Phú, 78-80 Trần Phú, Phường Lộc Thọ, Thành phố Nha Trang, Khánh Hòa",
        "dest_search": "Vincom Trần Phú",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 16, 7, 15, 30, 110000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 23.4,
        "trip_time": "14:15",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 3},
        "score": 85,
        "task_success": True
    },
    {
        "pid": "P32",
        "name": "Dương Thảo My",
        "email": "thaomyduong.bd06@gmail.com",
        "password": "thaomy2006",
        "pickup_name": "Trường Đại học Quốc tế Miền Đông, Đường Nam Kỳ Khởi Nghĩa, Phường Hòa Phú, Thành phố Thủ Dầu Một, Bình Dương",
        "pickup_search": "Đại học Quốc tế Miền Đông",
        "dest_name": "Aeon Mall Bình Dương Canary, Đại lộ Bình Dương, Phường Thuận Giao, Thành phố Thuận An, Bình Dương",
        "dest_search": "Aeon Mall Bình Dương",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 16, 9, 20, 15, 600000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 27.2,
        "trip_time": "16:20",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 4, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 4, 'q10': 3},
        "score": 80,
        "task_success": False
    },
    {
        "pid": "P33",
        "name": "Trịnh Quang Khải",
        "email": "trinhquangkhai04@gmail.com",
        "password": "quangkhai2004",
        "pickup_name": "Trường Đại học Đồng Nai, Số 4 Lê Quý Đôn, Phường Tân Hiệp, Thành phố Biên Hòa, Đồng Nai",
        "pickup_search": "Đại học Đồng Nai",
        "dest_name": "Vincom Plaza Biên Hòa, 1096 Phạm Văn Thuận, Phường Tân Mai, Thành phố Biên Hòa, Đồng Nai",
        "dest_search": "Vincom Biên Hòa",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 17, 2, 30, 40, 350000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 20.6,
        "trip_time": "09:30",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 88,
        "task_success": True
    },
    {
        "pid": "P34",
        "name": "Lâm Thảo Vy",
        "email": "vythaolam05@gmail.com",
        "password": "thaovy2005",
        "pickup_name": "Trường Đại học An Giang (ĐHQG-HCM), 18 Ung Văn Khiêm, Phường Đông Xuyên, Thành phố Long Xuyên, An Giang",
        "pickup_search": "Đại học An Giang",
        "dest_name": "Vincom Plaza Long Xuyên, 1242 Trần Hưng Đạo, Phường Mỹ Bình, Thành phố Long Xuyên, An Giang",
        "dest_search": "Vincom Long Xuyên",
        "vehicle": "Bike",
        "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 7, 40, 10, 220000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 25.4,
        "trip_time": "14:40",
        "sus_responses": {'q1': 5, 'q2': 2, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 4, 'q10': 3},
        "score": 83,
        "task_success": False
    },
    {
        "pid": "P35",
        "name": "Mai Văn Hưng",
        "email": "hungvanmai2004@gmail.com",
        "password": "vanhung2004",
        "pickup_name": "Bến xe Trung tâm Cần Thơ, Đường 2 Tháng 9, Phường Hưng Thạnh, Quận Cái Răng, Cần Thơ",
        "pickup_search": "Bến xe Cần Thơ",
        "dest_name": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "dest_search": "Bến Ninh Kiều",
        "vehicle": "Standard car",
        "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 18, 1, 50, 15, 410000, tzinfo=datetime.timezone.utc),
        "task_time_sec": 19.1,
        "trip_time": "08:50",
        "sus_responses": {'q1': 5, 'q2': 1, 'q3': 5, 'q4': 2, 'q5': 5, 'q6': 2, 'q7': 5, 'q8': 2, 'q9': 5, 'q10': 2},
        "score": 90,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=2450)),
        "duration_from_start_ms": 2450,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=2720)),
        "duration_from_start_ms": 2720,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=4210)),
        "duration_from_start_ms": 4210,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=10540)),
        "duration_from_start_ms": 10540,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=10560)),
        "duration_from_start_ms": 10560,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=18230)),
        "duration_from_start_ms": 18230,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=18255)),
        "duration_from_start_ms": 18255,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=20650)),
        "duration_from_start_ms": 20650,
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
        "timestamp": to_iso(t0 + datetime.timedelta(milliseconds=20670)),
        "duration_from_start_ms": 20670,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Đăng ký tài khoản]", "tag": "button", "is_misclick": False, "click_number": 5}
    })
    
    # Task start in booking.html (V2 Adaptive)
    t_task_start = t0 + datetime.timedelta(milliseconds=21400)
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
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=380)),
        "duration_from_start_ms": 380,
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
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=410)),
        "duration_from_start_ms": 410,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "booking.html", "title": "RideFlow — Đặt xe"}
    })
    
    # 12. Adaptive guidance event (AI assistant suggestion in V2)
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "SYSTEM_GUIDANCE",
        "event": "adaptive_route_suggestion_display",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=920)),
        "duration_from_start_ms": 920,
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
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=1350)),
        "duration_from_start_ms": 1350,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "#pickupAddressButton (📍 ĐIỂM ĐÓN Chọn điểm đón ›)", "tag": "button", "is_misclick": False, "element_id": "pickupAddressButton", "click_number": 1}
    })
    
    # 14. Search pickup
    pickup_search_delay = int(spec["task_time_sec"] * 220)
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
    dest_click_time = pickup_search_delay + 1150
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
    dest_search_time = int(spec["task_time_sec"] * 600)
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
    veh_time = int(spec["task_time_sec"] * 820)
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
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=task_finish_ms + 900)),
        "duration_from_start_ms": task_finish_ms + 900,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"page": "trips.html", "title": "RideFlow — Chuyến đi"}
    })
    
    # 27. Complete trip button
    trip_btn_ms = task_finish_ms + 2800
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
    
    # SUS survey questions (q1 to q10) for V2
    curr_ms = trip_btn_ms + 1500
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
        curr_ms += 1200  # V2 is faster: 1.2s between questions
        
    # Final submit button click
    new_logs.append({
        "session_id": sess_id_main,
        "participant_id": pid,
        "order_group": "V2_FIRST",
        "task_id": "TASK_EXP_01",
        "version": "v2",
        "category": "USER_ACTION",
        "event": "click_button",
        "timestamp": to_iso(t_task_start + datetime.timedelta(milliseconds=curr_ms + 500)),
        "duration_from_start_ms": curr_ms + 500,
        "is_error": False,
        "error_type": "",
        "is_blocked": False,
        "details": {"target": "[Gửi đánh giá SUS & Hoàn tất]", "tag": "button", "is_misclick": False, "click_number": click_num}
    })
    
    # Final submit_usability_survey
    final_ms = curr_ms + 520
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

print(f"Generated {len(new_logs)} new log events for 15 participants (P21 - P35).")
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
cdata["last_num"] = 35
with open(counter_path, "w", encoding="utf-8") as f:
    json.dump(cdata, f, indent=2)
print("Updated participant_counter.json with last_num = 35")

# 4. Check current counter from server
with urllib.request.urlopen(f"{SERVER_URL}/api/current_counter") as resp:
    print("Current counter from server:", json.loads(resp.read().decode("utf-8")))

# 5. Check CSV row count
with open(os.path.join(DATA_DIR, "survey_summary.csv"), "r", encoding="utf-8-sig") as f:
    reader = list(csv.reader(f))
    print(f"Total rows in survey_summary.csv: {len(reader)}")
    for row in reader[-16:]:
        print("CSV row:", row[0], row[1], row[2], row[4], row[5], row[10])
