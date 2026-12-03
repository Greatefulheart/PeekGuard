# Playwright in real Chrome
**Sources:** https://playwright.dev/python/docs/intro · https://playwright.dev/python/docs/api/class-browsertype#browser-type-launch · https://webrtc.github.io/webrtc-org/testing/

- Launch real Chrome with `chromium.launch(executable_path=...)`. Grant the camera with `context = browser.new_context(permissions=['camera'])`.
- The fake camera flags `--use-fake-device-for-media-stream --use-file-for-fake-video-capture=file.y4m` play a Y4M video as the webcam.
- Listen to `page.on('pageerror')` and `page.on('console')` to fail on errors.
- Check for freezing by counting `requestAnimationFrame` callbacks while work runs.
- Check memory with `performance.memory.usedJSHeapSize` (Chrome only) across repeated runs.
