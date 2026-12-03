// Worked example (used in peekguard.worker.js): load opencv.js once in a worker and know when it is ready,
// whatever shape the Emscripten build hands back.
self.importScripts('vendor/opencv/opencv.js');
let cvReady = null;
function whenCvReady() {
  if (cvReady) return cvReady;
  const raw = self.cv;
  cvReady = new Promise((resolve, reject) => {
    if (!raw) return reject(new Error('opencv.js did not load'));
    if (raw instanceof Promise) return raw.then(resolve, reject);   // Promise build
    if (raw.Mat) return resolve(raw);                               // already initialized
    if (typeof raw.then === 'function') {                           // thenable Module: drop .then or await loops forever
      raw.then((m) => { try { delete m.then; } catch (_) {} resolve(m); });
    } else {
      raw.onRuntimeInitialized = () => resolve(raw);                // classic build
    }
  }).then((m) => { self.cv = m; return m; });
  return cvReady;
}
// Always reply, so the page never waits forever:
self.onmessage = async (e) => {
  try { await whenCvReady(); self.postMessage({ type: 'ready' }); }
  catch (err) { self.postMessage({ type: 'error', message: String(err.message || err) }); }
};
