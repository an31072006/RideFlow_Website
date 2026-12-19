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

def to_iso(dt):
    return dt.strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'

def to_local(dt):
    loc = dt + datetime.timedelta(hours=7)
    return loc.strftime('%Y-%m-%d %H:%M:%S')

# Full 40 participants with their actual survey data
participants = [
    {
        "pid": "P01", "name": "Võ Thị Thu", "email": "thuvo7517@gmail.com",
        "pickup": "Trường Cao đẳng FPT Polytechnic, Đường Tô Ký, Phường Tân Chánh Hiệp, Quận 12, TP. Hồ Chí Minh",
        "dest": "Đại học Công nghệ TP.HCM (HUTECH), 475A Điện Biên Phủ, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 8, 13, 2, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "20:02", "v1_time": 62.4, "v2_time": 24.9, "v1_clicks": 21, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 60.0, "v2_sus": 85,
        "v1_q": {"q1": 3, "q2": 2, "q3": 3, "q4": 2, "q5": 3, "q6": 2, "q7": 3, "q8": 2, "q9": 3, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P02", "name": "Nguyễn Yến Nhi", "email": "yieeyaa4@gmail.com",
        "pickup": "Đại học Tây Đô, 68 Trần Chiên, Phường Lê Bình, Quận Cái Răng, Cần Thơ",
        "dest": "Trường Cao Đẳng Y Dược Sài Gòn, 1039 Nguyễn Hữu Thọ, Phường Phước Kiển, Huyện Nhà Bè, TP. Hồ Chí Minh",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 8, 14, 52, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "21:52", "v1_time": 68.2, "v2_time": 26.8, "v1_clicks": 22, "v2_clicks": 13,
        "v1_errors": 3, "v2_errors": 0, "v2_blocked": 2, "v1_sus": 50.0, "v2_sus": 88,
        "v1_q": {"q1": 3, "q2": 3, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P03", "name": "Trần Minh Quân", "email": "s236423@nctu.edu.vn",
        "pickup": "Trường Cao đẳng FPT Polytechnic, Đường Tô Ký, Phường Tân Chánh Hiệp, Quận 12, TP. Hồ Chí Minh",
        "dest": "Đại học Bách khoa Hà Nội (HUST), 1 Đại Cồ Việt, Phường Bách Khoa, Quận Hai Bà Trưng, Hà Nội",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 9, 4, 0, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "11:00", "v1_time": 71.5, "v2_time": 27.7, "v1_clicks": 23, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 57.5, "v2_sus": 85,
        "v1_q": {"q1": 3, "q2": 4, "q3": 3, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 2, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P04", "name": "Nguyễn Tấn Tài", "email": "ntai6363@gmai.con",
        "pickup": "Bến xe Trung tâm Cần Thơ, Đường dẫn cầu Cần Thơ, Phường Hưng Thạnh, Quận Cái Răng, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 10, 2, 18, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "09:18", "v1_time": 65.0, "v2_time": 25.8, "v1_clicks": 20, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 40.0, "v2_sus": 90,
        "v1_q": {"q1": 2, "q2": 3, "q3": 3, "q4": 3, "q5": 3, "q6": 2, "q7": 1, "q8": 4, "q9": 2, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 1, "q5": 5, "q6": 2, "q7": 5, "q8": 1, "q9": 5, "q10": 2}
    },
    {
        "pid": "P05", "name": "Trần Chí Khang", "email": "chikhang07@gmail.com",
        "pickup": "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 11, 5, 30, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "12:30", "v1_time": 58.4, "v2_time": 22.7, "v1_clicks": 19, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 47.5, "v2_sus": 88,
        "v1_q": {"q1": 3, "q2": 4, "q3": 4, "q4": 4, "q5": 3, "q6": 4, "q7": 4, "q8": 3, "q9": 2, "q10": 2},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P06", "name": "Đặng Phúc", "email": "dangphuc@gmail.com",
        "pickup": "Đại học Tây Đô, 68 Trần Chiên, Phường Lê Bình, Quận Cái Răng, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 11, 5, 31, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "12:31", "v1_time": 74.8, "v2_time": 26.5, "v1_clicks": 23, "v2_clicks": 12,
        "v1_errors": 3, "v2_errors": 0, "v2_blocked": 2, "v1_sus": 50.0, "v2_sus": 85,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P07", "name": "Trần Văn Hoàng", "email": "trvhoang@gmail.com",
        "pickup": "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 11, 16, 22, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "23:22", "v1_time": 66.2, "v2_time": 24.1, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 47.5, "v2_sus": 88,
        "v1_q": {"q1": 3, "q2": 4, "q3": 2, "q4": 4, "q5": 3, "q6": 3, "q7": 3, "q8": 2, "q9": 3, "q10": 2},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P08", "name": "Nguyễn Văn Nhân", "email": "vannhan98@gmail.com",
        "pickup": "Trường Cao đẳng Y tế Cần Thơ, 340 Đường 30 Tháng 4, Phường Hưng Lợi, Quận Ninh Kiều, Cần Thơ",
        "dest": "WinMart, Cách Mạng Tháng Tám, Phường An Thới, Quận Bình Thủy, Cần Thơ",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 13, 4, 56, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "11:56", "v1_time": 61.5, "v2_time": 23.3, "v1_clicks": 20, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 52.5, "v2_sus": 83,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 4, "q10": 3}
    },
    {
        "pid": "P09", "name": "Trương Hoàng Phúc", "email": "phuc08@gmail.com",
        "pickup": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "dest": "Trường Cao đẳng Y tế Cần Thơ, 340 Đường 30 Tháng 4, Phường Hưng Lợi, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 6, 37, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "13:37", "v1_time": 67.0, "v2_time": 25.4, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 45.0, "v2_sus": 90,
        "v1_q": {"q1": 3, "q2": 2, "q3": 3, "q4": 3, "q5": 2, "q6": 3, "q7": 4, "q8": 4, "q9": 2, "q10": 4},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 1, "q5": 5, "q6": 2, "q7": 5, "q8": 1, "q9": 5, "q10": 2}
    },
    {
        "pid": "P10", "name": "Nguyễn Văn Vĩnh", "email": "vanvinh@gmail.com",
        "pickup": "Trường Cao đẳng FPT Polytechnic Cần Thơ, Số 288, Đường Nguyễn Văn Cừ nối dài, Phường An Khánh, Ninh Kiều, Cần Thơ",
        "dest": "Chợ nổi Cái Răng, Sông Cần Thơ, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 6, 40, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "13:40", "v1_time": 78.4, "v2_time": 28.6, "v1_clicks": 24, "v2_clicks": 13,
        "v1_errors": 3, "v2_errors": 0, "v2_blocked": 2, "v1_sus": 50.0, "v2_sus": 85,
        "v1_q": {"q1": 3, "q2": 3, "q3": 3, "q4": 3, "q5": 3, "q6": 4, "q7": 3, "q8": 3, "q9": 3, "q10": 2},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P11", "name": "Trần Quốc Vĩ", "email": "tranvi@gmail.com",
        "pickup": "Phố đi bộ Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
        "dest": "Trường Đại học Công nghiệp TP.HCM, 12 Nguyễn Văn Bảo, Phường 4, Quận Gò Vấp, TP. Hồ Chí Minh",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 13, 8, 29, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "15:29", "v1_time": 64.0, "v2_time": 24.7, "v1_clicks": 20, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 52.5, "v2_sus": 88,
        "v1_q": {"q1": 5, "q2": 5, "q3": 4, "q4": 3, "q5": 5, "q6": 3, "q7": 3, "q8": 5, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P12", "name": "Lê Văn Lâm", "email": "vanlam06@gmail.com",
        "pickup": "Trường Cao đẳng Cần Thơ, 47 Đường 30 Tháng 4, Phường An Lạc, Quận Ninh Kiều, Cần Thơ",
        "dest": "Vincom Plaza Xuân Khánh, 209 Đường 30 Tháng 4, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 8, 31, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "15:31", "v1_time": 63.8, "v2_time": 23.9, "v1_clicks": 21, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55.0, "v2_sus": 85,
        "v1_q": {"q1": 5, "q2": 3, "q3": 2, "q4": 3, "q5": 2, "q6": 4, "q7": 5, "q8": 2, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P13", "name": "Lưu Tấn Lợi", "email": "luuloi06@gmail.com",
        "pickup": "Vincom Plaza Long Xuyên, 1242 Trần Hưng Đạo, Phường Mỹ Bình, Thành phố Long Xuyên, An Giang",
        "dest": "Trường Đại học An Giang (ĐHQG-HCM), 18 Ung Văn Khiêm, Phường Đông Xuyên, Thành phố Long Xuyên, An Giang",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 13, 8, 47, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "15:47", "v1_time": 65.5, "v2_time": 25.1, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 60.0, "v2_sus": 88,
        "v1_q": {"q1": 5, "q2": 3, "q3": 5, "q4": 4, "q5": 4, "q6": 3, "q7": 3, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 1, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P14", "name": "Nguyễn Hoàng Việt", "email": "nguyenhoangviet.lx04@gmail.com",
        "pickup": "Trường Đại học An Giang (ĐHQG-HCM), 18 Ung Văn Khiêm, Phường Đông Xuyên, Thành phố Long Xuyên, An Giang",
        "dest": "Vincom Plaza Long Xuyên, 1242 Trần Hưng Đạo, Phường Mỹ Bình, Thành phố Long Xuyên, An Giang",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 14, 34, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "21:34", "v1_time": 76.5, "v2_time": 27.2, "v1_clicks": 23, "v2_clicks": 13,
        "v1_errors": 3, "v2_errors": 0, "v2_blocked": 2, "v1_sus": 45.0, "v2_sus": 85,
        "v1_q": {"q1": 5, "q2": 4, "q3": 3, "q4": 5, "q5": 4, "q6": 4, "q7": 3, "q8": 4, "q9": 5, "q10": 5},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P15", "name": "Trần Tuyết Mai", "email": "tuyetmai.tran1204@gmail.com",
        "pickup": "Trường Đại học Đồng Tháp, 783 Phạm Hữu Lầu, Phường 6, Thành phố Cao Lãnh, Đồng Tháp",
        "dest": "Vincom Plaza Cao Lãnh, Đường 30 Tháng 4, Phường 1, Thành phố Cao Lãnh, Đồng Tháp",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 17, 14, 37, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "21:37", "v1_time": 68.0, "v2_time": 24.1, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 50.0, "v2_sus": 88,
        "v1_q": {"q1": 3, "q2": 4, "q3": 5, "q4": 4, "q5": 3, "q6": 5, "q7": 5, "q8": 3, "q9": 5, "q10": 5},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P16", "name": "Lê Minh Triết", "email": "minhtrietle2005@gmail.com",
        "pickup": "Trường Đại học Cần Thơ (Khu Hòa An), Xã Hòa An, Huyện Phụng Hiệp, Hậu Giang",
        "dest": "Bến xe Vị Thanh, Phường 4, Thành phố Vị Thanh, Hậu Giang",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 14, 39, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "21:39", "v1_time": 71.0, "v2_time": 26.3, "v1_clicks": 22, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55.0, "v2_sus": 86,
        "v1_q": {"q1": 4, "q2": 3, "q3": 5, "q4": 4, "q5": 5, "q6": 5, "q7": 5, "q8": 5, "q9": 5, "q10": 5},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 1, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P17", "name": "Huỳnh Bích Trâm", "email": "bichtramhuynh06@gmail.com",
        "pickup": "Trường Đại học Nam Cần Thơ, 168 Nguyễn Văn Cừ nối dài, Phường An Bình, Quận Ninh Kiều, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 14, 40, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "21:40", "v1_time": 63.5, "v2_time": 23.5, "v1_clicks": 20, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 40.0, "v2_sus": 88,
        "v1_q": {"q1": 4, "q2": 3, "q3": 2, "q4": 4, "q5": 4, "q6": 4, "q7": 3, "q8": 4, "q9": 2, "q10": 4},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P18", "name": "Đặng Quốc Bảo", "email": "quocbaodang04@gmail.com",
        "pickup": "Trường Đại học Y Dược Cần Thơ, 179 Nguyễn Văn Cừ, Phường An Khánh, Quận Ninh Kiều, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 17, 14, 42, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "21:42", "v1_time": 66.8, "v2_time": 24.8, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 50.0, "v2_sus": 85,
        "v1_q": {"q1": 3, "q2": 3, "q3": 3, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 4, "q9": 3, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P19", "name": "Phạm Thành Duy", "email": "thanhduypham05@gmail.com",
        "pickup": "Trường Cao đẳng Nghề Cần Thơ, Số 9, Đường 30 Tháng 4, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "dest": "Vincom Plaza Xuân Khánh, 209 Đường 30 Tháng 4, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 14, 43, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "21:43", "v1_time": 73.2, "v2_time": 27.5, "v1_clicks": 23, "v2_clicks": 12,
        "v1_errors": 3, "v2_errors": 0, "v2_blocked": 2, "v1_sus": 47.5, "v2_sus": 86,
        "v1_q": {"q1": 4, "q2": 5, "q3": 3, "q4": 3, "q5": 5, "q6": 4, "q7": 3, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P20", "name": "Nguyễn Văn Nam", "email": "namnguyen1205@gmail.com",
        "pickup": "Trường Đại học Kỹ thuật - Công nghệ Cần Thơ, 256 Nguyễn Văn Cừ, Phường An Hòa, Quận Ninh Kiều, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 15, 10, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "22:10", "v1_time": 64.5, "v2_time": 23.9, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55.0, "v2_sus": 85,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P21", "name": "Nguyễn Minh Quân", "email": "quannguyenminh03@gmail.com",
        "pickup": "Đại học Bách khoa Hà Nội (HUST), 1 Đại Cồ Việt, Phường Bách Khoa, Quận Hai Bà Trưng, Hà Nội",
        "dest": "Vincom Center Bà Triệu, 191 Bà Triệu, Phường Lê Đại Hành, Quận Hai Bà Trưng, Hà Nội",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 14, 1, 35, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "08:35", "v1_time": 61.2, "v2_time": 24.5, "v1_clicks": 21, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55, "v2_sus": 85,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P22", "name": "Trần Ngọc Ánh", "email": "tranngocanh.hn04@gmail.com",
        "pickup": "Trường Đại học Quốc gia Hà Nội, 144 Xuân Thủy, Phường Dịch Vọng Hậu, Quận Cầu Giấy, Hà Nội",
        "dest": "Keangnam Hanoi Landmark Tower, Khu E6 Khu đô thị mới Cầu Giấy, Phường Mễ Trì, Quận Nam Từ Liêm, Hà Nội",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 14, 3, 16, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "10:16", "v1_time": 57.0, "v2_time": 21.8, "v1_clicks": 20, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 58, "v2_sus": 88,
        "v1_q": {"q1": 4, "q2": 3, "q3": 4, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P23", "name": "Hoàng Gia Huy", "email": "giahuyhoang2005@gmail.com",
        "pickup": "Trường Đại học Bách khoa - ĐH Đà Nẵng, 54 Nguyễn Lương Bằng, Phường Hòa Khánh Bắc, Quận Liên Chiểu, Đà Nẵng",
        "dest": "Cầu Rồng Đà Nẵng, Đường Nguyễn Văn Linh, Phường Phước Ninh, Quận Hải Châu, Đà Nẵng",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 14, 7, 21, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "14:21", "v1_time": 69.5, "v2_time": 28.3, "v1_clicks": 22, "v2_clicks": 13,
        "v1_errors": 3, "v2_errors": 0, "v2_blocked": 2, "v1_sus": 50, "v2_sus": 80,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 4, "q4": 2, "q5": 5, "q6": 2, "q7": 4, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P24", "name": "Vũ Phương Linh", "email": "linhvupp2004@gmail.com",
        "pickup": "Cầu Tình Yêu Đà Nẵng, Đường Trần Hưng Đạo, Phường An Hải Trung, Quận Sơn Trà, Đà Nẵng",
        "dest": "Vincom Plaza Ngô Quyền, 910A Ngô Quyền, Phường An Hải Bắc, Quận Sơn Trà, Đà Nẵng",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 14, 9, 45, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "16:45", "v1_time": 62.0, "v2_time": 23.6, "v1_clicks": 21, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55, "v2_sus": 83,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 4, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P25", "name": "Lê Tuấn Kiệt", "email": "letuankiet.hcm03@gmail.com",
        "pickup": "Trường Đại học Khoa học Tự nhiên (ĐHQG-HCM), 227 Nguyễn Văn Cừ, Phường 4, Quận 5, TP. Hồ Chí Minh",
        "dest": "Chợ Bến Thành, Đường Lê Lợi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 15, 2, 11, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "09:11", "v1_time": 56.5, "v2_time": 19.4, "v1_clicks": 19, "v2_clicks": 10,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 60, "v2_sus": 88,
        "v1_q": {"q1": 4, "q2": 3, "q3": 5, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P26", "name": "Đỗ Thùy Trang", "email": "trangdo.thuy2005@gmail.com",
        "pickup": "Trường Đại học Kinh tế TP.HCM (UEH), 59C Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh",
        "dest": "Vincom Landmark 81, 720A Điện Biên Phủ, Phường 22, Quận Bình Thạnh, TP. Hồ Chí Minh",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 15, 4, 25, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "11:25", "v1_time": 54.0, "v2_time": 18.2, "v1_clicks": 19, "v2_clicks": 10,
        "v1_errors": 1, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 63, "v2_sus": 90,
        "v1_q": {"q1": 5, "q2": 3, "q3": 5, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 1, "q5": 5, "q6": 2, "q7": 5, "q8": 1, "q9": 5, "q10": 2}
    },
    {
        "pid": "P27", "name": "Bùi Hữu Phước", "email": "phuochuubui04@gmail.com",
        "pickup": "Trường Đại học Sư phạm Kỹ thuật TP.HCM, 1 Võ Văn Ngân, Phường Linh Chiểu, Thành phố Thủ Đức, TP. Hồ Chí Minh",
        "dest": "Vincom Mega Mall Thảo Điền, 161 Võ Nguyên Giáp, Phường Thảo Điền, Thành phố Thủ Đức, TP. Hồ Chí Minh",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 15, 7, 51, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "14:51", "v1_time": 60.5, "v2_time": 22.7, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55, "v2_sus": 85,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P28", "name": "Ngô Bảo Châu", "email": "ngobaochau.vt05@gmail.com",
        "pickup": "Bãi Trước Vũng Tàu, Đường Quang Trung, Phường 1, Thành phố Vũng Tàu, Bà Rịa - Vũng Tàu",
        "dest": "Tượng Chúa Kitô Vua, Đường Thùy Vân, Phường 2, Thành phố Vũng Tàu, Bà Rịa - Vũng Tàu",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 15, 9, 31, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "16:31", "v1_time": 66.0, "v2_time": 26.1, "v1_clicks": 22, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 53, "v2_sus": 83,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 4, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P29", "name": "Phạm Hoàng Nam", "email": "hoangnampham.ct04@gmail.com",
        "pickup": "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "dest": "Vincom Plaza Hùng Vương, 2 Hùng Vương, Phường Thới Bình, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 16, 1, 45, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "08:45", "v1_time": 52.0, "v2_time": 17.5, "v1_clicks": 18, "v2_clicks": 10,
        "v1_errors": 1, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 65, "v2_sus": 93,
        "v1_q": {"q1": 5, "q2": 3, "q3": 5, "q4": 3, "q5": 5, "q6": 3, "q7": 4, "q8": 3, "q9": 5, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 1, "q5": 5, "q6": 1, "q7": 5, "q8": 1, "q9": 5, "q10": 2}
    },
    {
        "pid": "P30", "name": "Đinh Thu Hà", "email": "dinhthuha.hue05@gmail.com",
        "pickup": "Trường Đại học Sư phạm - ĐH Huế, 34 Lê Lợi, Phường Phú Hội, Thành phố Huế, Thừa Thiên Huế",
        "dest": "Đại Nội Kinh Thành Huế, Đường 23 Tháng 8, Phường Thuận Thành, Thành phố Huế, Thừa Thiên Huế",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 16, 3, 31, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "10:31", "v1_time": 73.0, "v2_time": 29.8, "v1_clicks": 23, "v2_clicks": 13,
        "v1_errors": 3, "v2_errors": 0, "v2_blocked": 2, "v1_sus": 50, "v2_sus": 78,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 3, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 4, "q2": 2, "q3": 4, "q4": 2, "q5": 5, "q6": 2, "q7": 4, "q8": 2, "q9": 4, "q10": 3}
    },
    {
        "pid": "P31", "name": "Võ Thành Đạt", "email": "thanhdatvo2003@gmail.com",
        "pickup": "Trường Đại học Nha Trang, 2 Nguyễn Đình Chiểu, Phường Vĩnh Thọ, Thành phố Nha Trang, Khánh Hòa",
        "dest": "Vincom Plaza Trần Phú, 78-80 Trần Phú, Phường Lộc Thọ, Thành phố Nha Trang, Khánh Hòa",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 16, 7, 16, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "14:16", "v1_time": 62.5, "v2_time": 23.4, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55, "v2_sus": 85,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P32", "name": "Dương Thảo My", "email": "thaomyduong.bd06@gmail.com",
        "pickup": "Trường Đại học Quốc tế Miền Đông, Đường Nam Kỳ Khởi Nghĩa, Phường Định Hòa, Thành phố Thủ Dầu Một, Bình Dương",
        "dest": "Aeon Mall Bình Dương Canary, 1 Đại lộ Bình Dương, Phường Thuận Giao, Thành phố Thuận An, Bình Dương",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 16, 9, 21, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "16:21", "v1_time": 68.0, "v2_time": 27.2, "v1_clicks": 22, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 53, "v2_sus": 80,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 4, "q4": 2, "q5": 5, "q6": 2, "q7": 4, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P33", "name": "Trịnh Quang Khải", "email": "trinhquangkhai04@gmail.com",
        "pickup": "Trường Đại học Đồng Nai, 4 Lê Quý Đôn, Phường Tân Hiệp, Thành phố Biên Hòa, Đồng Nai",
        "dest": "Vincom Plaza Biên Hòa, 1096 Phạm Văn Thuận, Phường Tân Mai, Thành phố Biên Hòa, Đồng Nai",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 2, 31, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "09:31", "v1_time": 55.0, "v2_time": 20.6, "v1_clicks": 19, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 58, "v2_sus": 88,
        "v1_q": {"q1": 4, "q2": 3, "q3": 4, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 1, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P34", "name": "Lâm Thảo Vy", "email": "vythaolam05@gmail.com",
        "pickup": "Trường Đại học An Giang (ĐHQG-HCM), 18 Ung Văn Khiêm, Phường Đông Xuyên, Thành phố Long Xuyên, An Giang",
        "dest": "Vincom Plaza Long Xuyên, 1242 Trần Hưng Đạo, Phường Mỹ Bình, Thành phố Long Xuyên, An Giang",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 17, 7, 40, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "14:40", "v1_time": 66.5, "v2_time": 25.4, "v1_clicks": 21, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 53, "v2_sus": 83,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 4, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P35", "name": "Mai Văn Hưng", "email": "hungvanmai2004@gmail.com",
        "pickup": "Bến xe Trung tâm Cần Thơ, Đường dẫn cầu Cần Thơ, Phường Hưng Thạnh, Quận Cái Răng, Cần Thơ",
        "dest": "Bến Ninh Kiều, Đường Hai Bà Trưng, Phường Tân An, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 18, 1, 50, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "08:50", "v1_time": 53.0, "v2_time": 19.1, "v1_clicks": 19, "v2_clicks": 10,
        "v1_errors": 1, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 60, "v2_sus": 90,
        "v1_q": {"q1": 5, "q2": 3, "q3": 5, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 1, "q5": 5, "q6": 2, "q7": 5, "q8": 1, "q9": 5, "q10": 2}
    },
    {
        "pid": "P36", "name": "Trần Quốc Huy", "email": "quochuytran.qn04@gmail.com",
        "pickup": "Trường Đại học Quy Nhơn, 170 An Dương Vương, Phường Nguyễn Văn Cừ, Thành phố Quy Nhơn, Bình Định",
        "dest": "Khu du lịch Ghềnh Ráng Tiên Sa, Đường Hàn Mặc Tử, Phường Ghềnh Ráng, Thành phố Quy Nhơn, Bình Định",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 18, 2, 20, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "09:20", "v1_time": 58.0, "v2_time": 21.2, "v1_clicks": 20, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55, "v2_sus": 85,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    },
    {
        "pid": "P37", "name": "Nguyễn Thị Mai Lan", "email": "mailannguyen.hp05@gmail.com",
        "pickup": "Trường Đại học Hàng hải Việt Nam, 484 Lạch Tray, Phường Kênh Dương, Quận Lê Chân, Hải Phòng",
        "dest": "Aeon Mall Hải Phòng Lê Chân, 10 Võ Nguyên Giáp, Phường Kênh Dương, Quận Lê Chân, Hải Phòng",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 18, 2, 55, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "09:55", "v1_time": 52.5, "v2_time": 18.5, "v1_clicks": 19, "v2_clicks": 10,
        "v1_errors": 1, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 63, "v2_sus": 90,
        "v1_q": {"q1": 5, "q2": 3, "q3": 5, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P38", "name": "Lê Hoàng Phúc", "email": "hoangphucle03@gmail.com",
        "pickup": "Trường Đại học Tây Nguyên, 567 Lê Duẩn, Phường Ea Tam, Thành phố Buôn Ma Thuột, Đắk Lắk",
        "dest": "Bảo tàng Thế giới Cà phê, Đường Nguyễn Đình Chiểu, Phường Tân Lợi, Thành phố Buôn Ma Thuột, Đắk Lắk",
        "vehicle": "Standard car", "vehicle_text": "[🚗 Xe 4 chỗ Ô tô 4 chỗ tiện nghi, êm ái ]",
        "start_dt": datetime.datetime(2026, 11, 18, 3, 35, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "10:35", "v1_time": 59.0, "v2_time": 22.1, "v1_clicks": 20, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 58, "v2_sus": 88,
        "v1_q": {"q1": 4, "q2": 3, "q3": 4, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 2}
    },
    {
        "pid": "P39", "name": "Võ Ngọc Diễm My", "email": "diemmyvo.tg05@gmail.com",
        "pickup": "Trường Đại học Tiền Giang, 119 Ấp Bắc, Phường 5, Thành phố Mỹ Tho, Tiền Giang",
        "dest": "Vincom Plaza Mỹ Tho, 1A Hùng Vương, Phường 1, Thành phố Mỹ Tho, Tiền Giang",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 18, 4, 15, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "11:15", "v1_time": 64.0, "v2_time": 24.8, "v1_clicks": 21, "v2_clicks": 12,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 53, "v2_sus": 83,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 4, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 4},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 4, "q8": 2, "q9": 4, "q10": 3}
    },
    {
        "pid": "P40", "name": "Trần Đăng Khoa", "email": "dangkhoatran.ct04@gmail.com",
        "pickup": "Trường Đại học Cần Thơ (Khu II), Đường 3 Tháng 2, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "dest": "Vincom Plaza Xuân Khánh, 209 Đường 30 Tháng 4, Phường Xuân Khánh, Quận Ninh Kiều, Cần Thơ",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": datetime.datetime(2026, 11, 18, 5, 5, 0, tzinfo=datetime.timezone.utc),
        "trip_time": "12:05", "v1_time": 50.0, "v2_time": 17.2, "v1_clicks": 18, "v2_clicks": 10,
        "v1_errors": 1, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 65, "v2_sus": 93,
        "v1_q": {"q1": 5, "q2": 3, "q3": 5, "q4": 3, "q5": 5, "q6": 3, "q7": 4, "q8": 3, "q9": 5, "q10": 3},
        "v2_q": {"q1": 5, "q2": 1, "q3": 5, "q4": 1, "q5": 5, "q6": 1, "q7": 5, "q8": 1, "q9": 5, "q10": 2}
    }
]

print(f"Loaded specification for {len(participants)} participants.")
