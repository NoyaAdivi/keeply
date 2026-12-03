// Keeply storage: IndexedDB on the user's own device. Used by the page and by the service worker.
(function (root) {
  const NAME = 'keeply', VER = 1;
  let dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open(NAME, VER);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains('items')) db.createObjectStore('items', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('files')) db.createObjectStore('files');
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => { dbp = null; rej(r.error); };
    });
    return dbp;
  }
  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode), s = t.objectStore(store);
      let out; const req = fn(s);
      if (req) req.onsuccess = () => { out = req.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  };
  root.KeeplyDB = {
    all: () => tx('items', 'readonly', (s) => s.getAll()).then((a) => a || []),
    get: (id) => tx('items', 'readonly', (s) => s.get(id)),
    put: (item) => tx('items', 'readwrite', (s) => s.put(item)),
    del: async (id) => { await tx('items', 'readwrite', (s) => s.delete(id)); await tx('files', 'readwrite', (s) => s.delete(id)); },
    getFile: (id) => tx('files', 'readonly', (s) => s.get(id)),
    putFile: (id, blob) => tx('files', 'readwrite', (s) => s.put(blob, id)),
    getMeta: (k) => tx('meta', 'readonly', (s) => s.get(k)),
    setMeta: (k, v) => tx('meta', 'readwrite', (s) => s.put(v, k)),
    clear: async () => { for (const s of ['items', 'files', 'meta']) await tx(s, 'readwrite', (x) => x.clear()); },
  };
})(typeof self !== 'undefined' ? self : this);
