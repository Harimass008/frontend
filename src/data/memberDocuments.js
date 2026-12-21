const DATABASE_NAME = "lemora-member-documents";
const STORE_NAME = "pdfs";

function openDatabase() {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("This browser does not support local PDF storage."));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    let settled = false;

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
    };
    request.onsuccess = () => {
      if (settled) {
        request.result.close();
        return;
      }
      settled = true;
      resolve(request.result);
    };
    request.onerror = () => {
      if (settled) return;
      settled = true;
      reject(request.error ?? new Error("Could not open local PDF storage."));
    };
    request.onblocked = () => {
      if (settled) return;
      settled = true;
      reject(new Error("Local PDF storage is blocked by another open account tab."));
    };
  });
}

function runTransaction(mode, operation) {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const request = operation(transaction.objectStore(STORE_NAME));
    let result;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      database.close();
      reject(error ?? new Error("Could not access local PDF storage."));
    };

    request.onsuccess = () => {
      result = request.result;
    };
    request.onerror = () => fail(request.error);
    transaction.oncomplete = () => {
      if (settled) return;
      settled = true;
      database.close();
      resolve(result);
    };
    transaction.onerror = () => fail(transaction.error);
    transaction.onabort = () => fail(transaction.error);
  }));
}

function toMetadata({ id, name, size, uploadedAt }) {
  return { id, name, size, uploadedAt };
}

export async function listMemberPdfs() {
  const records = await runTransaction("readonly", (store) => store.getAll());
  return records
    .map(toMetadata)
    .sort((left, right) => right.uploadedAt - left.uploadedAt);
}

export async function saveMemberPdf(file) {
  const record = {
    id: globalThis.crypto?.randomUUID?.() ?? `pdf-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: file.name,
    size: file.size,
    uploadedAt: Date.now(),
    file,
  };

  await runTransaction("readwrite", (store) => store.add(record));
  return toMetadata(record);
}

export function getMemberPdf(id) {
  return runTransaction("readonly", (store) => store.get(id));
}

export function removeMemberPdf(id) {
  return runTransaction("readwrite", (store) => store.delete(id));
}
