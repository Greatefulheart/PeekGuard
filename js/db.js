// PeekGuard storage: one IndexedDB database, private to this site and this browser.
// Stores: events (alert log with blurred snapshots), settings, assets (cached face model).
export const DB_NAME = 'peekguard';
export const DB_VERSION = 1;

let dbPromise = null;

export function openDB({ onBlocked } = {}) {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = req.result;
      // version 1 schema; future versions add stores or indexes here, step by step
      if (e.oldVersion < 1) {
        const events = db.createObjectStore('events', { keyPath: 'id', autoIncrement: true });
        events.createIndex('time', 'time');
        db.createObjectStore('settings', { keyPath: 'key' });
        db.createObjectStore('assets', { keyPath: 'key' });
      }
    };
    req.onblocked = () => { if (onBlocked) onBlocked(); };
    req.onsuccess = () => {
      const db = req.result;
      // a newer version opened in another tab: step aside so its upgrade can finish
      db.onversionchange = () => { db.close(); dbPromise = null; };
      resolve(db);
    };
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

function tx(storeName, mode, work) {
  return openDB().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(storeName, mode);
    const store = t.objectStore(storeName);
    let result;
    Promise.resolve(work(store)).then((r) => { result = r; });
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('Transaction aborted'));
  }));
}

const wrap = (req) => new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });

// ---- events ----
export const addEvent = (event) => tx('events', 'readwrite', (s) => wrap(s.add(event)));
export const deleteEvent = (id) => tx('events', 'readwrite', (s) => wrap(s.delete(id)));
export const clearEvents = () => tx('events', 'readwrite', (s) => wrap(s.clear()));
export const listEvents = () => tx('events', 'readonly', (s) => new Promise((resolve, reject) => {
  const out = [];
  const req = s.index('time').openCursor(null, 'prev'); // newest first
  req.onsuccess = () => { const c = req.result; if (c) { out.push(c.value); c.continue(); } else resolve(out); };
  req.onerror = () => reject(req.error);
}));

// ---- settings ----
export async function getSetting(key, fallback) {
  const row = await tx('settings', 'readonly', (s) => wrap(s.get(key)));
  return row ? row.value : fallback;
}
export const setSetting = (key, value) => tx('settings', 'readwrite', (s) => wrap(s.put({ key, value })));

// ---- assets (the Haar cascade face model, cached so it is not downloaded every visit) ----
export const getAsset = (key) => tx('assets', 'readonly', (s) => wrap(s.get(key)));
export const putAsset = (key, value) => tx('assets', 'readwrite', (s) => wrap(s.put({ key, ...value })));

// ---- Reset app data ----
export async function resetAll({ onBlocked } = {}) {
  if (dbPromise) { try { (await dbPromise).close(); } catch (_) { /* ignore */ } dbPromise = null; }
  // Wait for the delete to really finish: leaving the page while it is pending can cancel it.
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => { if (onBlocked) onBlocked(); }; // another tab still has it open
  });
}

export async function storageLine() {
  if (!navigator.storage || !navigator.storage.estimate) return '';
  const { usage = 0 } = await navigator.storage.estimate();
  const mb = usage / (1024 * 1024);
  return mb < 0.1 ? '< 0.1 MB' : mb.toFixed(1) + ' MB';
}
