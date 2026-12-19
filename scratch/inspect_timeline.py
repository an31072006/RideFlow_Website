import sys
sys.stdout.reconfigure(encoding='utf-8')

text = open('ride_hailing_adaptive_web/audit.html', encoding='utf-8').read()
idx = text.find('function renderTimelineColumn')
print(text[idx:idx+2000])
