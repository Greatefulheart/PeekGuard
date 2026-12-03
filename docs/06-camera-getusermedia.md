# 6. Camera frames with getUserMedia

**Sources**
- MDN getUserMedia: https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- OpenCV.js Getting Started with Videos: https://docs.opencv.org/4.13.0/dd/d00/tutorial_js_video_display.html

- We ask only after the user presses **Start guarding**, with `{ video: { width: {ideal:1280}, height: {ideal:720}, facingMode: 'user' }, audio: false }`.
- Errors: `NotAllowedError` (user or policy said no) and `NotFoundError` (no camera) each get their own message, plus a path to "Test with a photo".
- The `<video>` element is mirrored with CSS (`scaleX(-1)`) so it feels like a mirror. Face boxes are drawn on a canvas overlay with the same `object-fit: contain`, so they line up.
- Stop means `track.stop()` on every track, so the camera light turns off.
- The frame rate is about 5 per second, which is enough to notice a person who stays for a second and keeps CPU use low on laptops.
