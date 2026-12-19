import urllib.request, json, subprocess, time, websocket, sys
sys.stdout.reconfigure(encoding='utf-8')

edge_path = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
proc = subprocess.Popen([
    edge_path,
    '--headless=new',
    '--remote-debugging-port=9223',
    '--disable-gpu',
    'http://127.0.0.1:5500/ride_hailing_adaptive_web/booking.html'
])

time.sleep(2)
try:
    tabs = json.loads(urllib.request.urlopen('http://127.0.0.1:9223/json').read())
    page_tabs = [t for t in tabs if t.get('type') == 'page']
    ws = websocket.create_connection(page_tabs[0]['webSocketDebuggerUrl'])
    msg_id = [0]
    def send(method, params=None):
        msg_id[0] += 1
        current_id = msg_id[0]
        ws.send(json.dumps({'id': current_id, 'method': method, 'params': params or {}}))
        while True:
            resp = json.loads(ws.recv())
            if resp.get('id') == current_id:
                return resp

    send('Runtime.evaluate', {'expression': """
        localStorage.setItem('rideflow_current', JSON.stringify({id: 'u1', name: 'Test User', phone: '0901234567'}));
    """})
    send('Page.navigate', {'url': 'http://127.0.0.1:5500/ride_hailing_adaptive_web/booking.html'})
    time.sleep(3)

    # Open address picker for destination
    send('Runtime.evaluate', {'expression': """
        bookingState.pickupCoords = [105.757189, 9.991101];
        bookingState.pickup = 'Doanh trại quân đội nhân dân Việt Nam';
        openAddressPicker('destination');
    """})
    time.sleep(1)

    js = """(async () => {
        const input = document.getElementById('addressSearch');
        input.value = 'đại học HUE';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 4000));
        
        const status = document.getElementById('addressPickerStatus')?.textContent;
        const listHtml = document.getElementById('addressChoiceList')?.innerHTML;
        const items = Array.from(document.querySelectorAll('.address-result')).map(el => ({
            title: el.querySelector('strong')?.textContent?.trim(),
            sub: el.querySelector('small')?.textContent?.trim()
        }));
        return { status, itemsCount: items.length, items, listHtml: listHtml?.slice(0, 300) };
    })()"""
    res = send('Runtime.evaluate', {'expression': js, 'awaitPromise': True, 'returnByValue': True})
    val = res['result']['result']['value']
    print('Picker Status:', val['status'])
    print('Items count:', val['itemsCount'])
    for i, it in enumerate(val['items']):
        print(f"{i+1}. {it['title']} -> {it['sub']}")
    print('List HTML:', val['listHtml'])
finally:
    proc.terminate()
