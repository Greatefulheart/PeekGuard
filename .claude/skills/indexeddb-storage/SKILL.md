---
name: indexeddb-storage
description: Design versioned IndexedDB storage with transactions, Blobs, indexes, blocked-upgrade handling and Reset app data.
---

# indexeddb-storage

- Schema only in onupgradeneeded, guarded by oldVersion checks.
- Resolve writes on transaction `oncomplete`.
- Store images as Blobs; list newest first with an index cursor ('prev').
- Handle `onblocked` (banner) and `onversionchange` (close the connection).
- Reset app data = close connection + `indexedDB.deleteDatabase` + reload.
- Catch QuotaExceededError and tell the user what to do.

Used by: indexeddb-expert.
