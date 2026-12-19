with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos1 = text.find('function populateUniqueParticipants(')
pos2 = text.find('function inspectSelectedParticipant(')
pos3 = text.find('function renderTimelineColumn(')
pos4 = text.find('function renderClickBreakdownBoth(')

print("pos1:", pos1, "pos2:", pos2, "pos3:", pos3, "pos4:", pos4)
