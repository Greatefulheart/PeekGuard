# 3. IndexedDB storage

**Sources**
- MDN IndexedDB API: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- MDN Using IndexedDB: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- MDN Storage quotas and eviction criteria: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- Chrome DevTools IndexedDB: https://developer.chrome.com/docs/devtools/storage/indexeddb

## Schema: database `peekguard`, version 1
| Store | keyPath | Indexes | Holds |
|-------|---------|---------|-------|
| `events` | `id` (autoIncrement) | `time` | `{ id, time, faces, source: 'camera' \| 'photo', snapshot: Blob }` |
| `settings` | `key` | none | `{ key: 'sensitivity' \| 'sound', value }` |
| `assets` | `key` | none | `{ key: 'cascade', bytes: ArrayBuffer, savedAt, source }` |

## Key ideas we use
- **Versions:** `indexedDB.open('peekguard', 1)`. The schema is created only in `onupgradeneeded`, guarded by `if (e.oldVersion < 1)`, so future versions can add changes step by step.
- **Transactions:** every read and write runs inside `db.transaction(store, mode)`. We resolve on `oncomplete`, not on the request's `onsuccess`, so data is really committed.
- **Blobs:** snapshots are stored directly as JPEG `Blob`s (structured clone supports Blob). No base64 is needed.
- **Newest first:** we list events by opening a cursor on the `time` index with direction `'prev'`.
- **Blocked upgrades:** `onblocked` shows a banner ("Close other PeekGuard tabs"). Each open connection listens for `onversionchange` and closes itself, so a newer tab is never stuck.
- **Reset app data:** close the connection, then call `indexedDB.deleteDatabase('peekguard')` and reload.
- **Quota:** Chrome lets a site use a large share of free disk. Each snapshot is a 640 px JPEG (about 30–60 KB), so thousands fit. If `QuotaExceededError` happens, we show a toast asking the user to clear the log. `navigator.storage.estimate()` powers the "Using X MB" footer line.
