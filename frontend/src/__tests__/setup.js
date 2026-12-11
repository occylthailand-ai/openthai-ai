import '@testing-library/jest-dom';

// Node 25+ exposes a built-in localStorage/sessionStorage that is undefined
// unless --localstorage-file is set, and it shadows jsdom's Storage in Vitest.
function makeMemoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: (k) => { m.delete(String(k)); },
    clear: () => { m.clear(); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}
for (const name of ['localStorage', 'sessionStorage']) {
  let cur;
  try { cur = globalThis[name]; } catch { cur = undefined; }
  if (!cur || typeof cur.getItem !== 'function') {
    const s = makeMemoryStorage();
    Object.defineProperty(globalThis, name, { value: s, configurable: true, writable: true });
    if (typeof window !== 'undefined' && window !== globalThis) {
      try { Object.defineProperty(window, name, { value: s, configurable: true, writable: true }); } catch { /* ignore */ }
    }
  }
}
