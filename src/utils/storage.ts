/**
 * Thin promise-based wrapper around chrome.storage.local.
 *
 * Falls back to localStorage when the Chrome extension APIs are not
 * available (e.g. when previewing the popup with `npm run dev` in a
 * regular browser tab), so the UI never crashes outside the extension.
 */

interface StorageArea {
  get(keys: string | string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

const chromeArea: StorageArea | null =
  typeof chrome !== "undefined" && chrome.storage?.local
    ? {
        get: (keys) =>
          chrome.storage.local.get(keys) as Promise<Record<string, unknown>>,
        set: (items) =>
          chrome.storage.local.set(items) as Promise<void>,
      }
    : null;

const localFallback: StorageArea = {
  async get(keys) {
    const list = Array.isArray(keys) ? keys : [keys];
    const out: Record<string, unknown> = {};
    for (const key of list) {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        try {
          out[key] = JSON.parse(raw);
        } catch {
          out[key] = raw;
        }
      }
    }
    return out;
  },
  async set(items) {
    for (const [key, value] of Object.entries(items)) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  },
};

export const storage: StorageArea = chromeArea ?? localFallback;