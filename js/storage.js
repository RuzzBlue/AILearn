// storage.js - handles reading/writing lesson JSON files locally.
// Prefers the File System Access API (Chrome/Edge) to work directly with a real
// "lessons" folder. Falls back to localStorage + manual download for browsers
// that don't support it (e.g. Firefox), so the app still works 100% offline.

const Storage = (() => {
  const DB_NAME = "doit-app";
  const DB_STORE = "handles";
  const LS_LESSONS_KEY = "doit_lessons_fallback";
  const LS_CHECKLIST_PREFIX = "doit_checklist_";

  let dirHandle = null;
  const supportsFS = "showDirectoryPicker" in window;

  function idbOpen() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(DB_STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbSet(key, value) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbGet(key) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readonly");
      const req = tx.objectStore(DB_STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function getFallbackLessons() {
    try { return JSON.parse(localStorage.getItem(LS_LESSONS_KEY) || "{}"); }
    catch { return {}; }
  }
  function setFallbackLessons(obj) {
    localStorage.setItem(LS_LESSONS_KEY, JSON.stringify(obj));
  }

  async function ensurePermission(handle) {
    const opts = { mode: "readwrite" };
    if ((await handle.queryPermission(opts)) === "granted") return true;
    if ((await handle.requestPermission(opts)) === "granted") return true;
    return false;
  }

  async function tryRestoreHandle() {
    if (!supportsFS) return false;
    try {
      const saved = await idbGet("lessonsDir");
      if (!saved) return false;
      const ok = await ensurePermission(saved);
      if (!ok) return false;
      dirHandle = saved;
      return true;
    } catch { return false; }
  }

  async function connectFolder() {
    if (!supportsFS) throw new Error("NO_FS_API");
    const handle = await window.showDirectoryPicker({ id: "doit-lessons", mode: "readwrite" });
    const ok = await ensurePermission(handle);
    if (!ok) throw new Error("PERMISSION_DENIED");
    dirHandle = handle;
    await idbSet("lessonsDir", handle);
    return true;
  }

  function isConnected() { return !!dirHandle; }
  function fsSupported() { return supportsFS; }

  async function listLessons() {
    const lessons = [];
    if (dirHandle) {
      for await (const [name, handle] of dirHandle.entries()) {
        if (handle.kind !== "file" || !name.toLowerCase().endsWith(".json")) continue;
        if (name.startsWith("_")) continue; // skip template/example files
        try {
          const file = await handle.getFile();
          const text = await file.text();
          const data = JSON.parse(text);
          lessons.push({ fileName: name, data });
        } catch (e) {
          console.warn("Skipping invalid lesson file:", name, e);
        }
      }
    } else {
      const fallback = getFallbackLessons();
      Object.entries(fallback).forEach(([id, data]) => {
        lessons.push({ fileName: id + ".json", data });
      });
    }
    return lessons;
  }

  async function saveLesson(lessonObj) {
    const id = lessonObj.id;
    const fileName = id.endsWith(".json") ? id : id + ".json";
    if (dirHandle) {
      const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(JSON.stringify(lessonObj, null, 2));
      await writable.close();
      return { mode: "fs", fileName };
    } else {
      const fallback = getFallbackLessons();
      fallback[id] = lessonObj;
      setFallbackLessons(fallback);
      return { mode: "fallback", fileName };
    }
  }

  function downloadLesson(lessonObj) {
    const id = lessonObj.id || "lesson";
    const blob = new Blob([JSON.stringify(lessonObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = id + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  // Checklist state persistence (per lesson id)
  function getChecklistState(lessonId) {
    try { return JSON.parse(localStorage.getItem(LS_CHECKLIST_PREFIX + lessonId) || "{}"); }
    catch { return {}; }
  }
  function setChecklistState(lessonId, state) {
    localStorage.setItem(LS_CHECKLIST_PREFIX + lessonId, JSON.stringify(state));
  }

  return {
    tryRestoreHandle, connectFolder, isConnected, fsSupported,
    listLessons, saveLesson, downloadLesson,
    getChecklistState, setChecklistState
  };
})();
