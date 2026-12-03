# Storage quotas and DevTools
**Sources:** https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria · https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/estimate · https://developer.chrome.com/docs/devtools/storage/indexeddb

- Browsers give each origin a quota based on free disk space. When it is exceeded, writes fail with `QuotaExceededError`, so catch it and tell the user.
- `navigator.storage.estimate()` returns `{usage, quota}`, which we use for the footer line.
- Data is "best-effort" by default and can be evicted under storage pressure.
- In Chrome DevTools, go to Application → Storage → IndexedDB → database → store to see records. The view does **not** refresh by itself, so click Refresh. Use **Delete database** for this one database, or Storage → **Clear site data** to wipe everything.
