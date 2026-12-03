# 5. Why it can hang, and how to fix it (Chrome DevTools)

**Source:** https://developer.chrome.com/docs/devtools/storage/indexeddb

| What you see | Likely cause | Fix |
|---|---|---|
| Stuck on "Loading OpenCV…" | opencv.js (10 MB) still downloading or failed | Wait, then reload. Check the **Console** tab for a red error. After 90 s the app shows a banner. |
| Stuck on "Opening your log…" | Blocked upgrade: another tab has an older version of the database open | Close other PeekGuard tabs, then reload (banner appears after 6 s). |
| "Camera is blocked" | Permission denied, or no camera | Click the icon left of the address bar → Camera → Allow → reload. Or use **Test with a photo**. |
| Live view freezes, then "restarted it" toast | Worker stuck on a frame | Automatic: the watchdog restarts the worker after 15 s. |
| Page slower over time | A `cv.Mat` not deleted (Wasm memory leak) | Reload; report it. QA checks memory over repeated detections. |
| Strange old data or errors | Old or broken records | **Reset app data**, or use DevTools as below. |

## DevTools steps
1. Right-click the page → **Inspect** (Mac ⌘⌥I, Windows Ctrl+Shift+I).
2. Open the **Application** tab (it may be under **»**).
3. Under **Storage**, expand **IndexedDB → peekguard**. You see version 1 and the stores `events`, `settings` and `assets`. Click a store to see its records, and click **Refresh** to update the view (it does not refresh live).
4. **Delete database** removes just this database. Or click **Storage** at the top → make sure IndexedDB is ticked under **Clear site data** → **Clear selected**, then reload.
