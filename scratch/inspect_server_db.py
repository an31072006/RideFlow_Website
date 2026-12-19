import sys
sys.stdout.reconfigure(encoding='utf-8')

txt = open('server.py', 'rb').read()
idx = txt.find(b'def get_all(self):')
print(repr(txt[idx-30:idx+250]))
