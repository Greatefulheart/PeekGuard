# Static vanilla JS app structure
**Sources:** https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules · https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog · https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static

- `<script type="module" src="js/app.js">` loads ES modules (`import * as db from './db.js'`), with no bundler needed.
- `<dialog>` + `showModal()` gives an accessible confirm dialog (Reset app data) with a built-in backdrop and Escape handling.
- Blob previews come from `URL.createObjectURL(blob)`. Call `URL.revokeObjectURL` when re-rendering to avoid leaks.
- Keep state in one object (`state`) and expose it as `window.__peekguard` so tests and DevTools can inspect it.
