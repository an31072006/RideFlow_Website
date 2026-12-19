import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('ride_hailing_adaptive_web/audit.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's inspect the entire script block in audit.html
import re
match = re.search(r'<script>\s*const LOG_KEY = .*?</script>', text, re.DOTALL)
if match:
    script_content = match.group(0)
    print("Script found! Length:", len(script_content))
    with open('scratch/current_audit_script.txt', 'w', encoding='utf-8') as sf:
        sf.write(script_content)
    print("Saved to scratch/current_audit_script.txt")
else:
    print("Script block not matched directly")
