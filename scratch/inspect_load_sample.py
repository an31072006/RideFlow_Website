import sys

txt = open('ride_hailing_adaptive_web/audit.html', encoding='utf-8').read()
idx1 = txt.find('function loadSampleClickData()')
idx2 = txt.find('function exportRawLogsCSV()')
print(f'Length of loadSampleClickData: {idx2 - idx1} characters')
print(txt[idx1:idx1+300])
print('=== END ===')
print(txt[idx2-200:idx2])
