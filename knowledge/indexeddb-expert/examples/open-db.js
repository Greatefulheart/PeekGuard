// Worked example (js/db.js): open a versioned database, create the schema once, survive blocked upgrades.
export function openDB(onBlocked) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('peekguard', 1);
    req.onupgradeneeded = (e) => {
      const db = req.result;
      if (e.oldVersion < 1) {
        db.createObjectStore('events', { keyPath: 'id', autoIncrement: true }).createIndex('time', 'time');
        db.createObjectStore('settings', { keyPath: 'key' });
        db.createObjectStore('assets', { keyPath: 'key' });
      }
      // if (e.oldVersion < 2) { ...next schema change... }
    };
    req.onblocked = () => onBlocked && onBlocked();
    req.onsuccess = () => { const db = req.result; db.onversionchange = () => db.close(); resolve(db); };
    req.onerror = () => reject(req.error);
  });
}

// Save an event with a Blob snapshot; resolve only when the transaction commits.
export function addEvent(db, event) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('events', 'readwrite');
    tx.objectStore('events').add(event);  // { time, faces, source, snapshot: Blob }
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}
