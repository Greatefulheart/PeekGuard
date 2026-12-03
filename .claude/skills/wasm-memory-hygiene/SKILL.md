---
name: wasm-memory-hygiene
description: Keep WebAssembly-backed OpenCV.js fast and leak-free: Web Workers, transferables, back-pressure, watchdogs, deleting Mats.
---

# wasm-memory-hygiene

- opencv.js is loaded once with importScripts in the worker; handle Promise, ready module, or thenable module (delete `.then` before resolving).
- Transfer ImageBitmaps (`postMessage(msg, [bitmap])`), never copy big buffers per frame.
- One frame in flight at a time; ~5 fps.
- The worker always replies (result or error). The page restarts a worker that has not answered in 15 s.
- Every `new cv.Mat()`/RectVector/roi has a matching `.delete()` — grep for both and compare counts.

Used by: opencv-expert, wasm-expert.
