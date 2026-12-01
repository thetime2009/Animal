window.AnimalBoard = window.AnimalBoard || {};

(function (ns) {
  const DB_NAME = 'animal_board_db';
  const STORE_NAME = 'app_state';
  const STATE_KEY = 'board_data_v3';
  const SETTINGS_KEY = 'animal_board_settings_v1';
  const GEMINI_KEY_STORAGE = 'animal_board_gemini_api_key';

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function savePages(pages) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(pages, STATE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      try {
        localStorage.setItem(STATE_KEY, JSON.stringify(pages));
      } catch (e) {}
    }
  }

  async function loadPages() {
    try {
      const db = await openDb();
      const data = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (Array.isArray(data) && data.length > 0) return data;
    } catch (err) {
      try {
        const raw = localStorage.getItem(STATE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (e) {}
    }
    return null;
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveGeminiKey(key) {
    try {
      if (key && key.trim()) {
        localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
      } else {
        localStorage.removeItem(GEMINI_KEY_STORAGE);
      }
    } catch (e) {}
  }

  function loadGeminiKey() {
    try {
      return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
    } catch (e) {
      return '';
    }
  }

  ns.db = {
    savePages,
    loadPages,
    saveSettings,
    loadSettings,
    saveGeminiKey,
    loadGeminiKey
  };
})(window.AnimalBoard);
