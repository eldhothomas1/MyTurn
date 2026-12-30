const library = new Promise((resolve, reject) => {
  const request = indexedDB.open("myturn-practice", 1);
  request.onupgradeneeded = () => {
    for (const name of ["cards", "reviews"]) request.result.createObjectStore(name, { keyPath: "id" });
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function readAll(name) {
  const db = await library;
  return new Promise((resolve, reject) => {
    const request = db.transaction(name).objectStore(name).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function writeStores(names, change) {
  const db = await library;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, "readwrite");
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    change(tx);
  });
}
