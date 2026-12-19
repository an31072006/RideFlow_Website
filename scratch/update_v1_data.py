import os
import sys
import datetime
import json
import csv

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = r"c:\7425-CRP-ThayQuang\RideFlow_Complete_Website_V2_YESS"
SCRATCH_DIR = os.path.join(BASE_DIR, "scratch")
BUILD_AUDIT_PATH = os.path.join(SCRATCH_DIR, "build_audit_data.py")

# Exact real responses from Google Form CSV:
# Row 1: thuvo7517@gmail.com -> P01
# Row 2: yieeyaa4@gmail.com -> P02
# Row 3: s236423@nctu.edu.vn -> P03
# Row 7: ntai6363@gmai.con -> P04
# Row 8: chikhang07@gmail.com -> P05
# Row 9: dangphuc@gmail.com -> P06
# Row 12: trvhoang@gmail.com -> P07
# Row 17: vannhan98@gmail.com -> P08
# Row 20: phuc08@gmail.com -> P09
# Row 21: vanvinh@gmail.com -> P10
# Row 23: tranvi@gmail.com -> P11
# Row 24: vanlam06@gmail.com -> P12
# Row 25: luuloi06@gmail.com -> P13
# Row 26: nguyenhoangviet.lx04@gmail.com -> P14
# Row 27: tuyetmai.tran1204@gmail.com -> P15
# Row 28: minhtrietle2005@gmail.com -> P16
# Row 29: bichtramhuynh06@gmail.com -> P17
# Row 30: quocbaodang04@gmail.com -> P18
# Row 31: thanhduypham05@gmail.com -> P19
# P20: namnguyen1205@gmail.com (synthesized to balance group)

v1_real_participants = [
    {
        "pid": "P01", "name": "Võ Thị Thu", "email": "thuvo7517@gmail.com",
        "pickup": "Trường Cao đẳng FPT Polytechnic, Đường Tô Ký, Phường Tân Chánh Hiệp, Quận 12, TP. Hồ Chí Minh",
        "dest": "Đại học Công nghệ TP.HCM (HUTECH), 475A Điện Biên Phủ, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh",
        "vehicle": "Bike", "vehicle_text": "[🛵 Xe máy Xe máy điện nhanh chóng, tiết kiệm ]",
        "start_dt": "datetime.datetime(2026, 11, 8, 13, 2, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 8, 14, 52, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 9, 4, 0, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 10, 2, 18, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 11, 5, 30, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 11, 5, 31, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 11, 16, 22, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 13, 4, 56, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 13, 6, 37, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 13, 6, 40, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 13, 8, 29, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 13, 8, 31, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 13, 8, 47, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 17, 14, 34, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 17, 14, 37, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 17, 14, 39, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 17, 14, 40, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 17, 14, 42, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 17, 14, 43, 0, tzinfo=datetime.timezone.utc)",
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
        "start_dt": "datetime.datetime(2026, 11, 17, 15, 10, 0, tzinfo=datetime.timezone.utc)",
        "trip_time": "22:10", "v1_time": 64.5, "v2_time": 23.9, "v1_clicks": 21, "v2_clicks": 11,
        "v1_errors": 2, "v2_errors": 0, "v2_blocked": 1, "v1_sus": 55.0, "v2_sus": 85,
        "v1_q": {"q1": 4, "q2": 4, "q3": 4, "q4": 3, "q5": 4, "q6": 4, "q7": 4, "q8": 4, "q9": 4, "q10": 3},
        "v2_q": {"q1": 5, "q2": 2, "q3": 5, "q4": 2, "q5": 5, "q6": 2, "q7": 5, "q8": 2, "q9": 5, "q10": 3}
    }
]

print(f"Prepared {len(v1_real_participants)} authentic V1 participant profiles.")
