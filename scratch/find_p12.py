import sys
sys.stdout.reconfigure(encoding='utf-8')

txt = open('server.py', encoding='utf-8').read()
idx = txt.find('# Ai vao tiep theo')
print(txt[idx-300:idx+600])
