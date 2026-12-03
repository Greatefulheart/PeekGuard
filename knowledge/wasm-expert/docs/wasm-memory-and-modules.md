# WebAssembly memory and modules
**Sources:** https://webassembly.org/ · https://developer.mozilla.org/en-US/docs/WebAssembly · https://developer.mozilla.org/en-US/docs/WebAssembly/JavaScript_interface/Memory · https://developer.mozilla.org/en-US/docs/WebAssembly/JavaScript_interface/instantiateStreaming_static

- WebAssembly is a portable binary format that runs at near-native speed inside the browser's JavaScript sandbox.
- A module's **linear memory** is a resizable ArrayBuffer (`WebAssembly.Memory`). Objects that C++ allocates live there, and JS garbage collection cannot free them, so `cv.Mat.delete()` is required.
- `WebAssembly.instantiateStreaming(fetch(url))` compiles while downloading, but **the response must have the `application/wasm` MIME type**. Our opencv.js build embeds the wasm as base64, so this does not apply today, but netlify.toml still sets the header for `*.wasm`.
- Emscripten "modularized" builds return a Promise or a thenable Module. Awaiting a thenable that resolves to itself never finishes. Remove `then` before resolving (see the example).
