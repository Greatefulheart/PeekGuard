# PeekGuard — project instructions

PeekGuard is a browser-only shoulder-surfing detector: OpenCV.js (WebAssembly) face detection in a Web Worker, IndexedDB for the peek log, deployed on Netlify as a static site. Research lives in `docs/`.

## The team
13 expert subagents live in `.claude/agents/`, each wired to shared skills in `.claude/skills/` and its own knowledge in `knowledge/<agent>/`. Roster: `docs/expert-roster.md`. Models and personalities: `docs/agent-brains.md`.

- **The orchestrator (Nova) runs the team.** Talk to it with `@agent-orchestrator`.
- The orchestrator runs experts **in parallel** whenever their inputs are ready, and runs peer reviews in parallel too.
- Agents **hand work to each other through the orchestrator**, never directly. Every hand-off is logged in `docs/handoff-log.md`.
- Every agent reads its knowledge folder before answering and prefers it over memory.

## Rules for the code
- Static files only; no build step, no server, no API keys.
- Every `cv.Mat`, `cv.RectVector`, ROI and classifier is deleted.
- No user data leaves the device. Faces are blurred before any snapshot is stored.
- Run `python3 tests/test_app.py` before pushing to main.
