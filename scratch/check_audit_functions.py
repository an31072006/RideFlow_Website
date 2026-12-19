import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('scratch/current_audit_script.txt', 'r', encoding='utf-8') as f:
    text = f.read()

def show_fn(name):
    pos = text.find(f"function {name}")
    if pos != -1:
        print(f"=== {name} ===")
        print(text[pos:pos+1200])
        print("="*40)

show_fn("populateUniqueParticipants")
show_fn("inspectSelectedParticipant")
show_fn("renderTimelineColumn")
