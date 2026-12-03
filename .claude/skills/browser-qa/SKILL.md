---
name: browser-qa
description: Test the app in real Chrome with Playwright: fake webcam, samples, responsiveness, memory, persistence, reset, console errors.
---

# browser-qa

Run `python3 tests/test_app.py` (starts a local server, or pass a live URL). Uses a fake webcam video built from the samples (tests/make_fake_camera.py). Every check prints PASS/FAIL.

Used by: wasm-expert, frontend-engineer, qa-engineer.
