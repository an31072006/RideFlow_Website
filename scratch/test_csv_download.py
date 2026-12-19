import urllib.request

try:
    with urllib.request.urlopen("http://127.0.0.1:5500/api/download_csv", timeout=3) as response:
        content = response.read().decode('utf-8-sig')
        lines = content.strip().split('\n')
        print("CSV Download lines:", len(lines))
        print("Header:", lines[0])
        print("P01:", lines[1])
        print("P21:", lines[21])
except Exception as e:
    print("CSV download failed:", e)
