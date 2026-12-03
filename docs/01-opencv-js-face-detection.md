# 1. OpenCV.js face detection

**Sources**
- OpenCV.js Tutorials: https://docs.opencv.org/4.13.0/d5/d10/tutorial_js_root.html
- Using OpenCV.js: https://docs.opencv.org/4.13.0/d0/d84/tutorial_js_usage.html
- Face Detection using Haar Cascades: https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html
- Face Detection in Video Capture: https://docs.opencv.org/4.13.0/df/d6c/tutorial_js_face_detection_camera.html
- Image Processing (imgproc) table of contents: https://docs.opencv.org/4.13.0/d2/df0/tutorial_js_table_of_contents_imgproc.html
- Haar cascade files: https://github.com/opencv/opencv/tree/4.x/data/haarcascades

## How the detector works (Viola–Jones)
Haar-cascade detection was proposed by Paul Viola and Michael Jones in 2001. It is trained on many images with and without faces. Each "Haar feature" is one number: the sum of the pixels under a white rectangle minus the sum under a black rectangle (for example, the eyes are darker than the cheeks). AdaBoost picks the few thousand most useful features out of more than 160,000. They are grouped into a **cascade** of stages, so most windows that are not faces are rejected after only a few cheap checks. OpenCV ships pre-trained XML models. We use `haarcascade_frontalface_default.xml` (about 0.9 MB).

## Functions PeekGuard uses
| Step | Function | Why |
|------|----------|-----|
| Frame → Mat | `cv.matFromImageData(imageData)` | In a Web Worker there is no DOM `<img>`/`<canvas>`, so `cv.imread` is not available. We draw the ImageBitmap on an OffscreenCanvas, read its `ImageData` and turn it into an RGBA `cv.Mat`. |
| Gray | `cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)` | The cascade works on 8-bit single-channel images (CV_8U). |
| Even lighting | `cv.equalizeHist(gray, gray)` | Spreads out the brightness so faces in dim or uneven light are still found. |
| Find faces | `classifier.detectMultiScale(gray, faces, 1.1, 5, 0, minSize, maxSize)` | Scans the image at many scales. `scaleFactor` 1.1 controls the steps between scales. `minNeighbors` 5 cuts false positives. Live camera scans down to the model's 24-pixel window so a smaller face behind you is not skipped. Photo tests still use a minimum of 8% of the short side or 24 pixels, whichever is larger. |
| Blur faces for the snapshot | `mat.roi(rect)`, `cv.resize` (pixelate, INTER_AREA then INTER_NEAREST), `cv.GaussianBlur` | The saved evidence must not identify anyone. |
| Outline | `cv.rectangle` | Shows where faces were. |
| Display | (main thread) canvas `drawImage` / `<img>` from a Blob | `cv.imshow` needs a DOM canvas, which the worker does not have. |

`detectMultiScale(image, objects, scaleFactor = 1.1, minNeighbors = 3, flags = 0, minSize = new cv.Size(0, 0), maxSize = new cv.Size(0, 0))`. Here `image` must be CV_8U, and `objects` is a `cv.RectVector`. The docs warn: *"Don't forget to delete CascadeClassifier and RectVector!"*

## Loading the cascade file
`CascadeClassifier.load(path)` reads from OpenCV's in-memory Emscripten file system, not from a URL. So:
1. The main thread fetches the XML (or reads the cached copy from IndexedDB) as an ArrayBuffer.
2. It transfers the bytes to the worker.
3. The worker writes them with `cv.FS_createDataFile('/', 'frontalface.xml', new Uint8Array(buf), true, false, false)`.
4. Then it calls `classifier.load('frontalface.xml')`, which returns `true` on success.

## Loading opencv.js and knowing it is ready
- The official docs load `opencv.js` with a `<script async>` tag and an `onload` / `cv['onRuntimeInitialized']` callback.
- We serve the `@techstark/opencv-js` 4.12.0 build (about 10.4 MB, with the WebAssembly embedded as base64) from `vendor/opencv/opencv.js`. Inside a worker we load it with `importScripts`.
- The build is a "modularized" Emscripten module. `self.cv` may be a Promise, an already-initialized module, or a *thenable* module object. Awaiting a thenable Emscripten module can loop forever, because its `then` resolves to itself. Our `whenCvReady()` handles all three cases and deletes `then` before resolving. We hit and fixed this during testing: `await require('opencv.js')` hung in Node.

## Verified
`knowledge/opencv-expert/examples/count-faces.node.js` loads the same build in Node. It finds **1 face** in `samples/alone.jpg` and **2 faces** in `samples/peek.jpg`.
