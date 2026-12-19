import sys, glob
sys.stdout.reconfigure(encoding='utf-8')

for b in glob.glob('ride_hailing_adaptive_web/*.backup*'):
    print(b)
    with open(b, 'r', encoding='utf-8', errors='ignore') as f:
        c = f.read()
        print(f"  Length: {len(c)}")
        for term in ['rideHour', 'data-step="2"', 'trip_time', 'invalid_time']:
            print(f"    {term}: {c.count(term)}")
