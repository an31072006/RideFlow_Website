import os
import re

# 1. Update app.js
app_path = r"ride_hailing_adaptive_web/app.js"
with open(app_path, "r", encoding="utf-8") as f:
    app_code = f.read()

target_open = 'picker.classList.remove("hidden");picker.setAttribute("aria-hidden","false");'
target_open_block = 'document.body.classList.add("address-picker-open");'

if target_open in app_code and target_open_block in app_code:
    replacement_open = '''document.body.classList.add("address-picker-open");
  if (picker.parentElement !== document.body) {
    document.body.appendChild(picker);
  }
  const mbNav = document.querySelector(".mobile-bottom-nav");
  if (mbNav) mbNav.style.setProperty("display", "none", "important");
  const fai = document.querySelector(".floating-ai-root");
  if (fai) fai.style.setProperty("display", "none", "important");'''
    app_code = app_code.replace(target_open_block, replacement_open, 1)

target_close = 'document.body.classList.remove("address-picker-open");'
if target_close in app_code:
    replacement_close = '''document.body.classList.remove("address-picker-open");
  const mbNav = document.querySelector(".mobile-bottom-nav");
  if (mbNav) mbNav.style.removeProperty("display");
  const fai = document.querySelector(".floating-ai-root");
  if (fai) fai.style.removeProperty("display");'''
    app_code = app_code.replace(target_close, replacement_close, 1)

with open(app_path, "w", encoding="utf-8") as f:
    f.write(app_code)
print("Updated app.js successfully")

# 2. Update styles.css
css_path = r"ride_hailing_adaptive_web/styles.css"
with open(css_path, "r", encoding="utf-8") as f:
    css_code = f.read()

# Update .mobile-bottom-nav definition
old_mbnav = '''.mobile-bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-top: 1px solid rgba(226, 232, 240, 0.95);
    box-shadow: 0 -4px 20px rgba(15, 23, 42, 0.07);
    z-index: 999;
    justify-content: space-around;
    align-items: center;
    padding: 0 4px;
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }'''

new_mbnav = '''.mobile-bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: calc(62px + env(safe-area-inset-bottom, 8px));
    min-height: 62px;
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-top: 1px solid rgba(226, 232, 240, 0.95);
    box-shadow: 0 -4px 20px rgba(15, 23, 42, 0.08);
    z-index: 999;
    justify-content: space-around;
    align-items: flex-start;
    padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 8px));
    box-sizing: border-box;
  }'''

if old_mbnav in css_code:
    css_code = css_code.replace(old_mbnav, new_mbnav, 1)

# Ensure mobile 600px floating-ai-root doesn't overlap
old_600 = '''@media (max-width: 600px) {
  .floating-ai-root {
    bottom: 16px;
    right: 16px;
  }'''
new_600 = '''@media (max-width: 600px) {
  .floating-ai-root {
    bottom: calc(74px + env(safe-area-inset-bottom, 8px)) !important;
    right: 16px;
  }'''

if old_600 in css_code:
    css_code = css_code.replace(old_600, new_600, 1)

# Append ultimate hide rule at the end of styles.css
hide_rule = '''
/* Ultimate guarantee: Hide mobile bottom nav & floating AI when address picker modal is active */
body.address-picker-open .mobile-bottom-nav,
body.address-picker-open .floating-ai-root,
.address-picker-open .mobile-bottom-nav,
.address-picker-open .floating-ai-root {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
  z-index: -1 !important;
}
'''
if "Ultimate guarantee: Hide mobile bottom nav" not in css_code:
    css_code += hide_rule

with open(css_path, "w", encoding="utf-8") as f:
    f.write(css_code)
print("Updated styles.css successfully")

# 3. Update HTML files (viewport-fit=cover & cache buster ?v=2.2)
html_files = [
    "ride_hailing_adaptive_web/booking.html",
    "ride_hailing_adaptive_web/index.html",
    "ride_hailing_adaptive_web/home.html",
    "ride_hailing_adaptive_web/trips.html",
    "ride_hailing_adaptive_web/offers.html",
    "ride_hailing_adaptive_web/audit.html",
    "ride_hailing_adaptive_web/profile.html",
    "ride_hailing_adaptive_web/help.html",
    "ride_hailing_adaptive_web/research.html"
]

for html_file in html_files:
    if os.path.exists(html_file):
        with open(html_file, "r", encoding="utf-8") as f:
            content = f.read()
        
        # Add viewport-fit=cover
        content = re.sub(
            r'<meta name="viewport" content="width=device-width, initial-scale=1\.0">',
            '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">',
            content
        )
        # Add cache buster
        content = re.sub(
            r'href="styles\.css(?:\?v=[\d\.]+)*"',
            'href="styles.css?v=2.2"',
            content
        )
        content = re.sub(
            r'src="app\.js(?:\?v=[\d\.]+)*"',
            'src="app.js?v=2.2"',
            content
        )
        with open(html_file, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated {html_file}")
