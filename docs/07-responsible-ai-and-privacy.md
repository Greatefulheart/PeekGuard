# 7. Responsible AI and privacy

**Sources**
- OpenCV Haar cascade tutorial (method and limits): https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html
- NIST Face Recognition Vendor Test, demographic effects (background on why face systems can perform unevenly): https://www.nist.gov/programs-projects/face-recognition-vendor-test-frvt
- StyleGAN (source of the synthetic sample faces, CC BY-NC 4.0): https://github.com/NVlabs/stylegan

## Principles applied
1. **Detection, not recognition.** PeekGuard counts faces. It never tries to identify anyone, and it stores no face templates.
2. **Data minimization.** Frames are processed in memory and discarded. Only peek events are stored, and only with every face pixelated and blurred *before* the JPEG is created.
3. **On-device.** No server, analytics or upload. The camera stays off until the user acts.
4. **User control.** Delete one event, clear the log, or reset all data.
5. **Honest limits.** Haar frontal-face cascades miss profiles, struggle in poor light and can misfire on posters. Classic detectors may perform unevenly across skin tones and lighting. The app says this on the How it works page and calls itself a helper, not a guarantee.
6. **Synthetic test data.** The sample photos use AI-generated faces (StyleGAN), not photos of real people.

## False alarms and alert fatigue
- The sensitivity setting requires 2+ faces for 1, 5 or 10 frames in a row before alerting (Low means about 2 seconds).
- After an alert, PeekGuard does not alert again until the extra face has left. A poster on the wall can't cause an endless loop.
