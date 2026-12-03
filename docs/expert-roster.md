# Expert roster: the PeekGuard team

Decision: everything runs in the browser and is deployed on Netlify as a static site (no servers, no API keys). OpenCV.js does the computer vision, WebAssembly makes it fast and runs in a Web Worker, and IndexedDB keeps the peek log.

**Required four:** orchestrator, OpenCV.js expert, WebAssembly expert, IndexedDB expert. **Also requested:** meta agent, Wren (UX, Apple HIG), Sable (UI, Apple Liquid Glass). **Added for this use case:** a camera expert (getUserMedia is central here) and a privacy & responsible AI reviewer (a camera app must prove it protects people).

**Why no backend developer or database administrator?** IndexedDB lives in the user's browser and Netlify only serves files, so there is no server or shared database to run.

## Roles
| Name | Agent | Job |
|------|-------|-----|
| Nova | `orchestrator` | Runs the team: plans the work, hands each part to the right expert, passes results between experts, runs peer reviews, and keeps the hand-off log. |
| Iris | `opencv-expert` | Owns the OpenCV.js vision pipeline: grayscale, equalizeHist, Haar cascade face detection, face blurring for snapshots. |
| Forge | `wasm-expert` | Loads opencv.js and the cascade once inside a Web Worker, moves frames with transferables, adds back-pressure and a watchdog, and audits Mat deletion. |
| Ledger | `indexeddb-expert` | Designs the versioned peekguard database: events with Blob snapshots, settings, cached face model; blocked upgrades; Reset app data. |
| Juno | `camera-expert` | Owns webcam capture: permission flow, errors (denied, no camera), mirrored preview, frame sampling, turning the camera fully off. |
| Shield | `privacy-reviewer` | Responsible AI and privacy reviewer: confirms nothing is uploaded, faces are blurred before saving, limits are disclosed, sample data is synthetic. |
| Theo | `frontend-engineer` | Builds the page structure and app.js glue: tabs, live loop, photo test mode, peek log rendering, status pill, toasts. |
| Wren | `ux-designer-apple-hig` | Designs the flow and every state: loading OpenCV, asking for the camera, camera denied, guarding, alert, test with a photo, error, reset. |
| Sable | `ui-designer-apple-liquid-glass` | Styles PeekGuard Apple-style: the blurred privacy curtain, glass status pill, segmented control, cards, dark mode. |
| Quinn | `qa-engineer` | Tests in real Chrome with Playwright: samples, fake webcam video, no freezing, memory, persistence after reload, Reset app data, no console errors. |
| Dex | `netlify-deploy` | Writes netlify.toml (publish folder, headers for .js/.wasm/.xml, caching, Permissions-Policy) and deploys. |
| Page | `docs-writer` | Writes the README, How it works page, Resources page and keeps docs/ current. |
| Echo | `meta-agent` | Creates and maintains the agent files, skills and knowledge folders; adds new experts when the orchestrator finds a gap. |

## Skills and who shares them
| Skill | What it covers | Agents |
|-------|----------------|--------|
| `team-orchestration` | Plan work across expert agents, run independent experts in parallel, route hand-offs and peer reviews, and keep docs/handoff-log.md. | `orchestrator`, `meta-agent` |
| `opencv-js-pipeline` | Write and check OpenCV.js computer vision code: loading opencv.js, Mats, cvtColor, equalizeHist, CascadeClassifier.detectMultiScale, ROI, resize, GaussianBlur. | `opencv-expert`, `wasm-expert` |
| `wasm-memory-hygiene` | Keep WebAssembly-backed OpenCV.js fast and leak-free: Web Workers, transferables, back-pressure, watchdogs, deleting Mats. | `opencv-expert`, `wasm-expert` |
| `indexeddb-storage` | Design versioned IndexedDB storage with transactions, Blobs, indexes, blocked-upgrade handling and Reset app data. | `indexeddb-expert` |
| `camera-capture` | Capture webcam frames with getUserMedia safely: permission timing, error handling, mirrored preview, stopping tracks. | `camera-expert` |
| `privacy-by-design` | Review features for privacy and responsible AI: on-device only, data minimization, blurred faces, disclosed limits, synthetic test data. | `opencv-expert`, `camera-expert`, `privacy-reviewer` |
| `apple-hig-design` | Design and style UI following Apple's Human Interface Guidelines: clear hierarchy, every state designed, system font, materials, light and dark mode, 44 pt targets. | `frontend-engineer`, `ux-designer-apple-hig`, `ui-designer-apple-liquid-glass` |
| `browser-qa` | Test the app in real Chrome with Playwright: fake webcam, samples, responsiveness, memory, persistence, reset, console errors. | `wasm-expert`, `frontend-engineer`, `qa-engineer` |
| `netlify-static-deploy` | Configure and deploy a static site on Netlify with netlify.toml: publish dir, headers, MIME types, caching. | `netlify-deploy` |
| `devtools-troubleshooting` | Explain and fix why a browser app hangs using Chrome DevTools: Console, Application → IndexedDB, Clear site data. | `indexeddb-expert`, `qa-engineer` |
| `plain-language-docs` | Write documentation in plain words for non-experts: short sentences, analogies, what it means for the user. | `orchestrator`, `privacy-reviewer`, `docs-writer` |
