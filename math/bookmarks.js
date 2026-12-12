const storageKey = "mak.bookmarks.v1";

// Preserve every kind of bookmark when moving between a story and an experiment.
export function bookmarks(change, storageUnavailable) {
  let values = new Set(), temporary = false;
  function unavailable() {
    temporary = true;
    storageUnavailable("当前无法使用本地存储，收藏仅保留在本页。");
  }
  function read() {
    if (temporary) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      values = new Set(Array.isArray(saved) ? saved.filter(id => typeof id === "string") : []);
    } catch {
      unavailable();
    }
  }
  function sync() {
    read();
    change();
  }
  read();
  window.addEventListener("storage", e => {
    if (!e.key || e.key === storageKey) sync();
  });
  window.addEventListener("pageshow", e => { if (e.persisted) sync(); });
  return {
    has: id => values.has(id),
    toggle(id) {
      read();
      if (values.has(id)) values.delete(id);
      else values.add(id);
      if (!temporary) {
        try { localStorage.setItem(storageKey, JSON.stringify([...values])); }
        catch { unavailable(); }
      }
      change();
    }
  };
}
