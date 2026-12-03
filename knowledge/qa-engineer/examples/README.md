# QA examples
The full suite is `tests/test_app.py`, and `tests/make_fake_camera.py` builds the fake webcam. Last local run: **all checks passed** (see docs/handoff-log.md). The checks:
1. OpenCV.js loads in the worker and reports ready
2. The peek sample finds 2 faces, and the alone sample finds 1
3. The page keeps painting during detection (no freeze)
4. A peek is saved to the log, the log survives a refresh, and the face model is cached in IndexedDB
5. Live fake camera: the curtain appears with 2 faces and lifts when only 1 remains, and the live peek is logged
6. No runaway memory over 12 detections
7. Reset app data empties the log
8. The How it works and Resources pages load, with no console errors
