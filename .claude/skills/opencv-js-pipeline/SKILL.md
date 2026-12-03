---
name: opencv-js-pipeline
description: Write and check OpenCV.js computer vision code: loading opencv.js, Mats, cvtColor, equalizeHist, CascadeClassifier.detectMultiScale, ROI, resize, GaussianBlur.
---

# opencv-js-pipeline

- Load the cascade into the Emscripten FS with `cv.FS_createDataFile` before `classifier.load(name)`; check it returns true.
- detectMultiScale needs a CV_8U gray image; use scaleFactor 1.1, minNeighbors 5, minSize ≈ 8% of the short side for webcam frames.
- In a worker use `cv.matFromImageData` (no `imread`/`imshow` — no DOM).
- Every Mat, RectVector, ROI and the classifier is deleted in `finally`.
- Prove it: run the pipeline on samples/alone.jpg (expect 1) and samples/peek.jpg (expect 2).

Used by: opencv-expert, wasm-expert.
