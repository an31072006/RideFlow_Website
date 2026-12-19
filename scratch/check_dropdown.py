import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('function populateParticipantDropdown(')
if pos == -1:
    pos = text.find('selectParticipant')
print(text[pos:pos+2000])
