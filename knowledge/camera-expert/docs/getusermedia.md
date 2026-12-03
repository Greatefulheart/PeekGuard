# getUserMedia
**Sources:** https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia · https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts · https://docs.opencv.org/4.13.0/dd/d00/tutorial_js_video_display.html

- `navigator.mediaDevices.getUserMedia(constraints)` returns a Promise for a MediaStream. It is only available in **secure contexts** (https, localhost).
- Errors: `NotAllowedError` (user denied, or blocked by policy), `NotFoundError` (no matching device), `NotReadableError` (device busy in another app), `OverconstrainedError`.
- Use `ideal` values (`width: {ideal: 1280}`) so the request does not fail on cameras that can't match exactly.
- Show the stream with `video.srcObject = stream; await video.play()`. Add `playsinline muted` for iOS.
- Stop with `stream.getTracks().forEach(t => t.stop())`, which turns the camera light off.
