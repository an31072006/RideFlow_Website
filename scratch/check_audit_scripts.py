import sys
sys.stdout.reconfigure(encoding='utf-8')

txt = open('ride_hailing_adaptive_web/audit.html', encoding='utf-8').read()
idx = txt.find('<script')
while idx != -1:
    print(txt[idx:idx+120].replace('\n', ' '))
    idx = txt.find('<script', idx+1)
