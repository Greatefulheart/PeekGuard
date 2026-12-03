# 2. WebAssembly and Web Workers

**Sources**
- WebAssembly: https://webassembly.org/
- MDN WebAssembly: https://developer.mozilla.org/en-US/docs/WebAssembly
- MDN Using Web Workers: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers
- MDN Transferable objects: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects
- MDN OffscreenCanvas: https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas

## Why WebAssembly makes OpenCV.js fast
WebAssembly is a compact binary instruction format that runs at near-native speed inside the same sandbox as JavaScript. OpenCV's C++ code is compiled to Wasm with Emscripten. When we call `classifier.detectMultiScale`, the loops over pixels run as Wasm machine code, not as JavaScript.

## Why every cv.Mat must be deleted
A Wasm module has its own **linear memory**, one big ArrayBuffer. A `cv.Mat` in JavaScript is only a small handle to pixels stored inside that memory. JavaScript's garbage collector frees the handle but **cannot see or free the pixels**. At 5 frames per second, one forgotten 640×480 RGBA Mat leaks about 1.2 MB per frame, or roughly 6 MB per second. So every Mat, RectVector and the classifier are deleted in a `finally` block, including ROI views (`roi.delete()` frees the header).

## Running detection in a Web Worker
- The worker (`peekguard.worker.js`) calls `importScripts('vendor/opencv/opencv.js')` once, so it compiles a single time.
- The main thread draws the video frame into a small canvas (at most 640 px wide) and makes an `ImageBitmap`. It sends it with `postMessage(msg, [bitmap])`. The bitmap is **transferred**, not copied.
- The worker draws it on an `OffscreenCanvas`, runs the pipeline and replies with face boxes. When asked, it also sends a JPEG `Blob` from `OffscreenCanvas.convertToBlob`.
- **Back-pressure:** only one frame is in flight at a time (`state.busy`). The loop waits 200 ms between frames (about 5 per second), so frames never pile up.
- **Always reply:** every message gets either a `result` or an `error` reply, so the page never waits forever.
- **Watchdog:** if a frame takes over 15 s, the main thread calls `worker.terminate()`, creates a new worker and re-sends the cascade bytes. The main thread keeps its own copy for this.

## Measured
In Chrome (QA run), detection on a 960×720 sample takes about 30–60 ms. The page kept painting animation frames throughout.
