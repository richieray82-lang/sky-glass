/* Lightweight localStorage helpers for Sky Glass Hybrid */
var Storage = (function () {
  var PREFIX = 'skyglass_';

  function get(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) {}
  }

  function remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch (e) {}
  }

  return {
    getSettings: function () {
      return get('settings', {
        loginType: 'm3u',
        m3u: '',
        epg: '',
        server: '',
        user: '',
        pass: '',
        workerUrl: '',          // e.g. https://sky-glass-filter.yourname.workers.dev
        viewMode: 'cards',
        bufferMs: 800
      });
    },
    saveSettings: function (s) {
      set('settings', s);
    },
    getFavourites: function () {
      return get('favourites', []);
    },
    saveFavourites: function (list) {
      set('favourites', list);
    },
    getContinue: function () {
      return get('continue', []);
    },
    saveContinue: function (list) {
      set('continue', list);
    },
    clearContinue: function () {
      remove('continue');
    },
    clearFavourites: function () {
      remove('favourites');
    }
  };
})();
