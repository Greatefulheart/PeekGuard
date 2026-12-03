/* PeekGuard vision worker
 * Runs OpenCV.js (WebAssembly) off the main thread so the page never freezes.
 * Messages in:  {type:'init', cascade:ArrayBuffer}
 *               {type:'detect', id, bitmap:ImageBitmap, snapshot:boolean, minFaceRatio:number}
 * Messages out: {type:'ready'} | {type:'error', id?, message}
 *               {type:'result', id, faces:[{x,y,width,height}], width, height, ms, snapshot?:Blob}
 * Rule: every cv.Mat / cv.RectVector created here is deleted in a finally block.
 */
/* global cv */
self.importScripts('vendor/opencv/opencv.js');

let cvReady = null;
let classifier = null;
const CASCADE_MIN_FACE_PX = 24;

function whenCvReady() {
  if (cvReady) return cvReady;
  const raw = self.cv;
  cvReady = new Promise((resolve, reject) => {
    if (!raw) return reject(new Error('opencv.js did not load'));
    if (raw instanceof Promise) return raw.then(resolve, reject);
    if (raw.Mat) return resolve(raw);
    if (typeof raw.then === 'function') {
      // Emscripten modules are "thenable"; remove .then so awaiting does not loop forever.
      raw.then((m) => { try { delete m.then; } catch (_) { /* ignore */ } resolve(m); });
    } else {
      raw.onRuntimeInitialized = () => resolve(raw);
    }
  }).then((m) => { self.cv = m; return m; });
  return cvReady;
}

async function init(cascadeBuffer) {
  await whenCvReady();
  const path = 'frontalface.xml';
  try { cv.FS_unlink('/' + path); } catch (_) { /* first load: nothing to remove */ }
  cv.FS_createDataFile('/', path, new Uint8Array(cascadeBuffer), true, false, false);
  if (classifier) classifier.delete();
  classifier = new cv.CascadeClassifier();
  if (!classifier.load(path)) throw new Error('The face model could not be loaded');
}

function bitmapToImageData(bitmap) {
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/** Blur every face region in place, then outline it. Works on an RGBA Mat. */
function blurFaces(rgba, faces) {
  for (const f of faces) {
    // grow the box a little so hair and edges are covered too
    const pad = Math.round(f.width * 0.15);
    const x = Math.max(0, f.x - pad), y = Math.max(0, f.y - pad);
    const w = Math.min(rgba.cols - x, f.width + pad * 2), h = Math.min(rgba.rows - y, f.height + pad * 2);
    const roi = rgba.roi(new cv.Rect(x, y, w, h));
    const small = new cv.Mat();
    try {
      // pixelate (shrink then enlarge), then blur: faces cannot be recovered
      // 7 blocks across, whatever the face size: small faces are hidden as well as big ones
      cv.resize(roi, small, new cv.Size(7, Math.max(1, Math.round(7 * h / w))), 0, 0, cv.INTER_AREA);
      cv.resize(small, roi, new cv.Size(w, h), 0, 0, cv.INTER_NEAREST);
      const k = Math.max(3, (Math.round(w / 8) | 1));
      cv.GaussianBlur(roi, roi, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT);
      cv.rectangle(rgba, new cv.Point(x, y), new cv.Point(x + w, y + h), new cv.Scalar(255, 69, 58, 255), 3);
    } finally {
      roi.delete();
      small.delete();
    }
  }
}

async function detect(msg) {
  const t0 = performance.now();
  const imageData = bitmapToImageData(msg.bitmap);
  const src = cv.matFromImageData(imageData);
  const gray = new cv.Mat();
  const faces = new cv.RectVector();
  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.equalizeHist(gray, gray); // evens out lighting so faces in dim rooms are still found
    const min = Math.max(CASCADE_MIN_FACE_PX, Math.round((msg.minFaceRatio ?? 0.08) * Math.min(src.cols, src.rows)));
    classifier.detectMultiScale(gray, faces, 1.1, 5, 0, new cv.Size(min, min), new cv.Size(0, 0));
    const list = [];
    for (let i = 0; i < faces.size(); i++) {
      const r = faces.get(i);
      list.push({ x: r.x, y: r.y, width: r.width, height: r.height });
    }
    const out = { type: 'result', id: msg.id, faces: list, width: src.cols, height: src.rows };
    if (msg.snapshot) {
      blurFaces(src, list);
      const canvas = new OffscreenCanvas(src.cols, src.rows);
      canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(src.data), src.cols, src.rows), 0, 0);
      out.snapshot = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.82 });
    }
    out.ms = Math.round(performance.now() - t0);
    out.wasmHeap = cv.HEAP8 ? cv.HEAP8.length : 0; // WebAssembly memory size, for leak checks
    self.postMessage(out);
  } finally {
    src.delete();
    gray.delete();
    faces.delete();
  }
}

self.onmessage = async (e) => {
  const msg = e.data;
  try {
    if (msg.type === 'init') {
      await init(msg.cascade);
      self.postMessage({ type: 'ready' });
    } else if (msg.type === 'detect') {
      if (!classifier) throw new Error('Not ready yet');
      await detect(msg);
    }
  } catch (err) {
    if (msg.bitmap && msg.bitmap.close) try { msg.bitmap.close(); } catch (_) { /* already closed */ }
    // always reply, so the page never waits forever
    self.postMessage({ type: 'error', id: msg.id, message: String(err && err.message || err) });
  }
};
