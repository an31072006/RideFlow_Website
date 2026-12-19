import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's inspect where script starts and where functions are
old_block_start = text.find('const LOG_KEY = "rideflow_logs";')
old_block_end = text.find('// 3. Render phân tích nháy chuột chi tiết cho cả V1 và V2')

print("Old block found:", old_block_start != -1 and old_block_end != -1)
print(f"Indices: {old_block_start} to {old_block_end}")
