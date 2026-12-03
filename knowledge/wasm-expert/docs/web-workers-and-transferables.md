# Web Workers and transferable objects
**Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers · https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects · https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas

- A dedicated worker runs a script on a background thread, and the page stays responsive. Communication happens only through `postMessage` / `onmessage`.
- Classic workers can call `importScripts(url)` to load a script synchronously. That is how opencv.js is loaded once.
- **Transferable** objects (ArrayBuffer, ImageBitmap, OffscreenCanvas…) move ownership to the worker with zero copying: `worker.postMessage(msg, [bitmap])`. After the transfer, the sender's copy is unusable.
- `OffscreenCanvas` works in workers: `getContext('2d')`, `getImageData`, and `convertToBlob({type:'image/jpeg'})`.
- `worker.terminate()` stops a stuck worker immediately. Create a new one and re-initialize it.
