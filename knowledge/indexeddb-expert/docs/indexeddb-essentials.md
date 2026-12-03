# IndexedDB essentials
**Sources:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API · https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB · https://developer.mozilla.org/en-US/docs/Web/API/IDBOpenDBRequest/blocked_event · https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/versionchange_event

- `indexedDB.open(name, version)`. If the version is higher than the stored one, `upgradeneeded` fires. This is the **only** place you can create or delete object stores and indexes.
- Object stores hold structured-cloneable values, including **Blob** and ArrayBuffer. `keyPath` with `autoIncrement` gives automatic ids.
- `store.createIndex('time','time')` and then `index.openCursor(null,'prev')` iterate newest first.
- All reads and writes happen inside a **transaction** (`readonly` or `readwrite`). It auto-commits when no more requests are queued. Listen to `complete`, `error` and `abort`.
- `blocked`: an upgrade or delete waits because another connection (often another tab) is still open. `versionchange` fires on those older connections, which should call `db.close()`.
- `indexedDB.deleteDatabase(name)` removes everything. This powers Reset app data.
