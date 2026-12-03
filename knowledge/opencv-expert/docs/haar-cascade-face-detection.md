# Haar cascade face detection in OpenCV.js
**Sources:** https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html · https://docs.opencv.org/4.13.0/df/d6c/tutorial_js_face_detection_camera.html

- Method: Viola–Jones (2001). Haar features (white-rectangle sum minus black-rectangle sum) are chosen by AdaBoost and arranged in a cascade of stages, so non-face windows are rejected early. On average only about 10 of 6000+ features are evaluated per window.
- Pre-trained models live in `opencv/data/haarcascades/`. We use `haarcascade_frontalface_default.xml`.
- `detectMultiScale(image, objects, scaleFactor = 1.1, minNeighbors = 3, flags = 0, minSize = new cv.Size(0,0), maxSize = new cv.Size(0,0))`
  - `image`: CV_8U matrix (gray). `objects`: `cv.RectVector`.
  - `scaleFactor`: how much the image shrinks at each scale. `minNeighbors`: how many overlapping candidates a face needs (higher means fewer false positives).
  - `minSize`/`maxSize`: ignore objects outside this range.
- The docs say: **"Don't forget to delete CascadeClassifier and RectVector!"**
- The camera tutorial runs detection on every video frame. The same pipeline works per frame, but we throttle to about 5 fps and run it in a worker.
