/* Device-only attachment repository. Blob data never enters localStorage. */
(function (root) {
  "use strict";
  function open() {
    return new Promise(function (resolve, reject) {
      if (!root.indexedDB) return reject(new Error("File storage is unavailable in this browser."));
      var request = root.indexedDB.open("lensmake-v5-files", 1);
      request.onupgradeneeded = function () { request.result.createObjectStore("files", { keyPath: "id" }); };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
  }
  function transaction(mode, operation) {
    return open().then(function (db) { return new Promise(function (resolve, reject) {
      var tx = db.transaction("files", mode), request = operation(tx.objectStore("files"));
      tx.oncomplete = function () { var value = request && request.result; db.close(); resolve(value); };
      tx.onerror = tx.onabort = function () { db.close(); reject(tx.error || new Error("Could not save the attachment.")); };
    }); });
  }
  root.LensmakeAttachments = {
    put: function (file) {
      if (["image/jpeg", "image/png", "image/webp", "application/pdf"].indexOf(file.type) === -1) return Promise.reject(new Error("Choose a JPG, PNG, WebP or PDF file."));
      if (!file.size || file.size > 5 * 1024 * 1024) return Promise.reject(new Error("Choose a file smaller than 5 MB."));
      var record = { id: "rx-" + Date.now() + "-" + Math.random().toString(36).slice(2), name: file.name, type: file.type, size: file.size, blob: file };
      return transaction("readwrite", function (s) { return s.put(record); }).then(function () {
        return { id: record.id, name: record.name, type: record.type, size: record.size };
      });
    },
    get: function (id) { return transaction("readonly", function (s) { return s.get(id); }); },
    clear: function () { return transaction("readwrite", function (s) { return s.clear(); }); }
  };
})(window);
