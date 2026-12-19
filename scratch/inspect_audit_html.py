import sys
sys.stdout.reconfigure(encoding='utf-8')

txt = open('ride_hailing_adaptive_web/audit.html', encoding='utf-8').read()
idx = txt.find('function loadSampleClickData()')
print(txt[idx:idx+1500])
