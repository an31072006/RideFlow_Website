with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos1 = text.find('function populateUniqueParticipants(')
pos3 = text.find('function renderTimelineColumn(')
with open('scratch/current_inspect_block.txt', 'w', encoding='utf-8') as out:
    out.write(text[pos1:pos3])
print("Saved to scratch/current_inspect_block.txt, length:", len(text[pos1:pos3]))
