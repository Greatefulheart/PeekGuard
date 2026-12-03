// Worked example (js/db.js): "Reset app data" — close our connection, delete the database, reload.
export async function resetAppData(db) {
  if (db) db.close();
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase('peekguard');
    req.onsuccess = resolve;
    req.onerror = () => reject(req.error);
    req.onblocked = resolve; // other tabs close themselves on versionchange; deletion then completes
  });
  location.reload();
}
