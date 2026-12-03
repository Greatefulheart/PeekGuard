# PeekGuard research

Research for **PeekGuard**, a shoulder-surfing detector that runs 100% in the browser. OpenCV.js (OpenCV compiled to WebAssembly) counts the faces in the webcam view. If a second face appears behind the user, the screen is covered and the event is logged, with every face blurred, in IndexedDB. It is deployed on Netlify as a static site.

These files are the shared context for the expert agent team in `.claude/agents/`.

| # | File | Question it answers |
|---|------|---------------------|
| 1 | [01-opencv-js-face-detection.md](01-opencv-js-face-detection.md) | Which OpenCV.js functions we need, how to load opencv.js and the Haar cascade, and how to know it is ready |
| 2 | [02-webassembly-and-workers.md](02-webassembly-and-workers.md) | How WebAssembly makes OpenCV.js fast, why every `cv.Mat` must be deleted, and how to run detection on camera frames in a Web Worker |
| 3 | [03-indexeddb-storage.md](03-indexeddb-storage.md) | How to store events (Blobs), settings and the cached cascade with versions, transactions and storage limits |
| 4 | [04-netlify-static-deploy.md](04-netlify-static-deploy.md) | Serving opencv.js, its WebAssembly and the XML model from Netlify; MIME types, caching, HTTPS for the camera |
| 5 | [05-troubleshooting-devtools.md](05-troubleshooting-devtools.md) | Why a browser app like this can hang, and how a user fixes it in Chrome DevTools |
| 6 | [06-camera-getusermedia.md](06-camera-getusermedia.md) | Getting webcam frames safely: permissions, errors, frame rate |
| 7 | [07-responsible-ai-and-privacy.md](07-responsible-ai-and-privacy.md) | Limits of Haar cascades, false alarms, fairness, and why on-device processing protects privacy |

Team documents: [expert-roster.md](expert-roster.md) · [agent-brains.md](agent-brains.md) · [handoff-log.md](handoff-log.md)
