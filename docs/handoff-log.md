# Hand-off log: how the team built PeekGuard

**How the experts ran:** the agents were created in the same Claude Code session that built the app. Agent files load only in a *new* session, so here Claude worked through each expert's file, skills and knowledge folder in turn, with every hand-off going through the orchestrator (Nova). That matches the course guide's own worked run. To run them as separate subagents with their own models, open a new session on this repo and talk to `@agent-orchestrator`.

## Who did what
| Expert | Delivered |
|---|---|
| **Nova** (orchestrator) | Plan and dependency graph (knowledge/orchestrator/docs/parallel-plan.md), routing, peer reviews, this log |
| **Iris** (OpenCV.js) | Vision pipeline: cvtColor → equalizeHist → CascadeClassifier.detectMultiScale (1.1, 5, minSize 8%), `blurFaces()` (pixelate + GaussianBlur + outline) |
| **Forge** (WebAssembly) | `peekguard.worker.js`: one-time `importScripts`, safe ready-detection for the Emscripten module, transferable ImageBitmaps, one frame in flight at ~5 fps, always-reply, 15 s watchdog, Mat deletion audit, WebAssembly heap metric |
| **Ledger** (IndexedDB) | `js/db.js`: database `peekguard` v1 (events with Blob snapshots and a time index, settings, assets with the cached cascade), onblocked/onversionchange, Reset app data |
| **Juno** (camera) | getUserMedia flow, NotAllowed/NotFound messages, mirrored preview, track.stop() |
| **Wren** (UX, Apple HIG) | State map (loading, ready, asking, denied, guarding, peek, photo result, error) and alert copy |
| **Sable** (UI, Liquid Glass) | `css/styles.css`: blurred privacy curtain, glass status pill, segmented control, cards, dark mode, reduced motion |
| **Theo** (front end) | `index.html` and `js/app.js` integration, photo test mode, peek log, toasts |
| **Shield** (privacy and responsible AI) | Privacy review, synthetic sample faces (StyleGAN), limits section on How it works |
| **Quinn** (QA) | `tests/test_app.py`: 15 checks in real Chrome with a fake webcam video |
| **Dex** (Netlify) | `netlify.toml` (publish ".", headers, caching, Permissions-Policy) and deploy |
| **Page** (docs) | README, How it works page, Resources page |
| **Echo** (meta agent) | Agent files, skills, knowledge folders, consistency check |

## Hand-offs (all through Nova)
| # | From → To | What | Result |
|---|---|---|---|
| 1 | Nova → Iris ∥ Ledger ∥ Juno ∥ Wren ∥ Dex | Parallel kick-off: pipeline, database, camera, states, Netlify config | Started together |
| 2 | Iris → Nova → Forge | Pipeline verified in Node (1 face / 2 faces on samples) | Forge: CHANGES. `await` on the opencv.js module **hung forever** (thenable Emscripten module). Forge added `whenCvReady()`, which deletes `.then` before resolving |
| 3 | Forge → Nova → Iris | Worker can't use `cv.imread`/`imshow` (no DOM) | Iris switched to `matFromImageData` + OffscreenCanvas |
| 4 | Wren → Nova → Sable | State map + alert copy | Styled; curtain uses backdrop-filter blur |
| 5 | Juno + Ledger + Forge → Nova → Theo | Camera, db.js, worker | Integrated in app.js |
| 6 | Theo → Nova → Quinn ∥ Shield | First full build | Reviews ran in parallel |
| 7 | Shield → Nova → Iris | Review of the first snapshot: the small face behind the user was only lightly pixelated (16-px blocks) and still recognizable | Iris changed it to a fixed 7 blocks across every face, plus blur. Shield: APPROVE |
| 8 | Shield → Nova | Need test photos without real people | Synthetic StyleGAN faces composed into two scenes; credited on Resources |
| 9 | Quinn → Nova → Forge | Memory check used `performance.memory`, which only sees the page heap, not the worker's WebAssembly heap | Forge added `wasmHeap` (cv.HEAP8 size) to every result. Test: heap stays flat over 30 detections |
| 10 | Quinn → Nova → Ledger | **Reset app data failed** (17 entries left) when clicked while a save was in progress; leaving the page cancelled the pending delete | Ledger: saves are chained and awaited, reset waits for `deleteDatabase` success, and a banner shows if blocked. Re-test passed |
| 11 | Quinn → Nova | Full suite | **15/15 passed** |
| 12 | Nova → Page ∥ Dex | Docs + deploy in parallel | README, pages, Netlify live |

## What the tests prove (tests/test_app.py, real Chrome)
OpenCV.js loads in the worker in under 1 s from cache. The samples give 1 and 2 faces. The page keeps painting during detection. Peeks persist after reload. The face model is cached in IndexedDB. The fake webcam raises the curtain with 2 faces and lifts it with 1. The live peek is logged. WebAssembly memory is flat over 30 detections. Reset empties the log. Both info pages load, and there are no console errors.

## Limits to know before presenting
Frontal faces only (profiles are missed). Low light reduces detection. Posters with faces count as faces. Performance across skin tones has not been formally measured. It is a helper, not a guarantee.
