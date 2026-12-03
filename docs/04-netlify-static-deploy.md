# 4. Deploying on Netlify (static site)

**Sources**
- Netlify file-based configuration: https://docs.netlify.com/configure-builds/file-based-configuration/
- Netlify custom headers: https://docs.netlify.com/routing/headers/
- MDN Secure contexts: https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts

## Decisions
- **No build step:** `publish = "."`, `command = ""`. Netlify only serves files.
- **File sizes:** `vendor/opencv/opencv.js` is 10.4 MB, and the WebAssembly is embedded inside it. Netlify compresses it to roughly 3–4 MB on the wire. The cascade XML is 0.93 MB.
- **MIME types:** `.js` is served as JavaScript by default. We explicitly set `application/xml` for the cascade. A rule for `/*.wasm` sets `application/wasm`, which `WebAssembly.instantiateStreaming` requires, in case a separate .wasm build is used later.
- **Caching:** `vendor/opencv/*` gets `max-age=86400, must-revalidate`: one day, then revalidate, so an update still arrives. The face model is also cached in IndexedDB after the first visit.
- **HTTPS:** `getUserMedia` only works in a secure context (https or localhost). Netlify serves https by default.
- **Permissions-Policy:** `camera=(self)` allows the camera only for our own origin, and the microphone and geolocation are off.
