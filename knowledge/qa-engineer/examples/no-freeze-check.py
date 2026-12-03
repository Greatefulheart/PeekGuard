# Worked example: prove the page does not freeze while OpenCV works.
page.evaluate("window.__frames=0; (function f(){window.__frames++; requestAnimationFrame(f)})()")
page.click('#sample-peek')
page.wait_for_selector('#verdict:not([hidden])')
assert page.evaluate('window.__frames') > 10, 'main thread was blocked'
