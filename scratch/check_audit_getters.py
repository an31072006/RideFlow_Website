import sys
sys.stdout.reconfigure(encoding='utf-8')

html = open("ride_hailing_adaptive_web/audit.html", "r", encoding="utf-8").read()
idx = html.find("function getLogs()")
print("getLogs snippet:")
print(html[idx:idx+600])

idx2 = html.find("DOMContentLoaded")
print("DOMContentLoaded snippet:")
print(html[idx2-50:idx2+400])
