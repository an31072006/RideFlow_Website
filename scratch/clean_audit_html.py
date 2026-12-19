import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Replace Within-Subject
text = text.replace("Kết quả đối sánh Within-Subject của người này:", "Kết quả đối sánh thực nghiệm Between-Subjects (20 V1 vs 20 V2):")

# 2. Replace button and options text
text = text.replace('⚡ Nạp 40 người (Cả V1 & V2)', '⚡ Nạp 40 người (20 V1 & 20 V2)')
text = text.replace('⚡ Nạp 40 người mẫu', '⚡ Nạp 40 người (20 V1 & 20 V2)')
text = text.replace('// Nạp 40 người mẫu thực nghiệm cân bằng cả V1 và V2', '// Nạp 40 người thực nghiệm Between-Subjects (20 V1 và 20 V2)')

with open('ride_hailing_adaptive_web/audit.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("audit.html clean-up finished successfully.")
