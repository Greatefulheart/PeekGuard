# Example review (approved)
- [x] `grep -rn "fetch(\|sendBeacon\|XMLHttpRequest" js/ peekguard.worker.js` → only the local cascade file is fetched; no user data is sent.
- [x] Snapshot pipeline: `blurFaces()` runs **before** `convertToBlob()`; unblurred pixels are never encoded.
- [x] Camera starts only on the "Start guarding" click; Stop calls `track.stop()`.
- [x] Delete per event, Clear log, Reset app data all present.
- [x] How it works lists limits: profiles, low light, posters, fairness.
- [x] Sample images: generated faces, credited on the Resources page.
Verdict: **APPROVE**
