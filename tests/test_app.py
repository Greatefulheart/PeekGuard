"""QA for PeekGuard in real Chrome: samples, persistence, worker responsiveness, fake camera, reset."""
import sys, time, subprocess, os
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
URL = sys.argv[1] if len(sys.argv) > 1 else None  # optional: test a live URL
CAM = os.path.join(HERE, 'cam.y4m')
subprocess.run([sys.executable, os.path.join(HERE, 'make_fake_camera.py')], check=True)
server = None
if not URL:
    server = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    URL = 'http://localhost:8765/'
    time.sleep(1)

results, errors = [], []
def check(name, ok, extra=''):
    results.append((name, ok)); print(('PASS ' if ok else 'FAIL ') + name, extra)

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=[
        '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
        '--use-file-for-fake-video-capture=' + CAM])
    ctx = b.new_context(viewport={'width': 1200, 'height': 900}, permissions=['camera'])
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    t0 = time.time()
    page.goto(URL)
    page.wait_for_function("window.__peekguard && window.__peekguard.ready", timeout=120000)
    check('OpenCV.js loads in worker and reports ready', True, f'{time.time()-t0:.1f}s')

    page.click('#tab-photo')
    # responsiveness: count animation frames while detection runs
    page.evaluate("window.__frames=0; (function f(){window.__frames++; requestAnimationFrame(f)})()")
    page.click('#sample-peek')
    page.wait_for_selector('#verdict:not([hidden])', timeout=30000)
    v = page.inner_text('#verdict'); check('Peek sample finds 2 faces', '2 faces' in v, v)
    page.screenshot(path='' + HERE + '/shot-peek.png')
    page.click('#sample-alone-2'); page.wait_for_function("document.querySelector('#verdict').innerText.includes('1 face')", timeout=30000)
    check('Alone sample finds 1 face', True)
    frames = page.evaluate('window.__frames'); check('Page keeps painting during detection (no freeze)', frames > 10, f'{frames} frames')

    n = page.locator('#log li').count(); check('Peek saved to log', n == 1, f'{n} entries')
    page.reload(); page.wait_for_function("window.__peekguard && window.__peekguard.ready", timeout=120000)
    n = page.locator('#log li').count(); check('Log survives a refresh (IndexedDB)', n == 1, f'{n} entries')
    cached = page.evaluate("""new Promise(r=>{const q=indexedDB.open('peekguard');q.onsuccess=()=>{const t=q.result.transaction('assets').objectStore('assets').get('cascade');t.onsuccess=()=>r(!!(t.result&&t.result.bytes))}})""")
    check('Face model cached in IndexedDB', cached)

    page.evaluate("""() => {
        const video = document.querySelector('#video');
        video.play = () => {
            window.failedCameraTrack = video.srcObject.getVideoTracks()[0];
            delete video.play;
            return Promise.reject(new DOMException('Playback blocked', 'NotAllowedError'));
        };
    }""")
    page.click('#start-btn')
    page.wait_for_selector('#camera-denied:not([hidden])')
    check('Failed playback releases the camera and allows a retry',
          page.locator('#start-btn').is_enabled() and page.evaluate("""() =>
              window.failedCameraTrack.readyState === 'ended' && !document.querySelector('#video').srcObject"""))

    page.click('#start-btn')
    try:
        page.wait_for_function("document.querySelector('#face-count').textContent === '1 face'", timeout=10000)
        check('Live camera finds one face without an alert', page.locator('#curtain').is_hidden())
        page.wait_for_selector('#curtain:not([hidden])', timeout=30000)
        check('Live camera detects a distant second face and raises an alert',
              page.locator('#face-count').text_content() == '2 faces')
        page.screenshot(path='' + HERE + '/shot-curtain.png')
        page.wait_for_selector('#curtain', state='hidden', timeout=30000)
        check('Curtain lifts when only one face remains', True)
    except Exception as e:
        check('Live camera alert cycle', False, str(e)[:200])
    page.screenshot(path='' + HERE + '/shot-live.png')
    page.click('#start-btn')
    n2 = page.locator('#log li').count(); check('Live peek logged', n2 >= 2, f'{n2} entries')
    page.screenshot(path='' + HERE + '/shot-home.png', full_page=True)

    # memory: WebAssembly heap must stop growing over repeated detections (a leaked cv.Mat would keep growing it)
    page.click('#tab-photo')
    page.click('#sample-alone'); page.wait_for_selector('#photo-controls:not([hidden])')
    heap = []
    for i in range(30):
        page.click('#sample-peek-2' if i % 2 else '#sample-alone-2'); page.wait_for_timeout(250)
        if i in (5, 29):
            heap.append(page.evaluate("window.__peekguard.wasmHeap"))
    check('WebAssembly memory stable over 30 detections (Mats deleted)', heap[0] > 0 and heap[1] == heap[0], str(heap))

    # Reset app data
    page.click('#reset-btn'); page.click('#reset-ok')
    page.wait_for_function("window.__peekguard && window.__peekguard.ready", timeout=120000)
    n = page.locator('#log li').count(); check('Reset app data empties the log', n == 0, f'{n} entries')

    for path in ['how-it-works.html', 'resources.html']:
        r = page.goto(URL + path); check(f'{path} loads', r.status == 200)

    preview = ctx.new_page()
    preview.goto(URL)
    preview.set_content(f'<iframe src="{URL}" allow="camera \'none\'" width="900" height="700"></iframe>')
    embedded = preview.frame_locator('iframe')
    embedded.locator('#start-btn').click(timeout=120000)
    direct = embedded.locator('#camera-direct')
    direct.wait_for()
    with ctx.expect_page() as popup:
        direct.click()
    popup.value.wait_for_url(URL)
    check('Blocked camera in a preview offers to open the app directly', True)
    b.close()

if server: server.terminate()
real_errors = [e for e in errors if 'favicon' not in e]
check('No console errors', not real_errors, '; '.join(real_errors[:3]))
print(f"\n{sum(ok for _, ok in results)}/{len(results)} checks passed")
sys.exit(0 if all(ok for _, ok in results) else 1)
