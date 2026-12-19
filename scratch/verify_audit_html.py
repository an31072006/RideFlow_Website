import sys
sys.stdout.reconfigure(encoding='utf-8')

html = open('ride_hailing_adaptive_web/audit.html', encoding='utf-8').read()
print('Has audit_data.js script:', 'src="audit_data.js"' in html)
print('Has PRELOADED_AUDIT_SESSIONS in getSummaries:', 'window.PRELOADED_AUDIT_SESSIONS' in html)
print('Has fallback sync:', 'http://127.0.0.1:5500/api/all_data' in html)
print('Length of audit.html:', len(html))
