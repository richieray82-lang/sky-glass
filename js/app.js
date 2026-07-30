/* Sky Glass Hybrid – Frontend controller
   Heavy work is done by the Cloudflare Worker */
(function () {
  var settings = Storage.getSettings();
  var isLoaded = false;

  function init() {
    Player.init();
    Player.setBuffer(settings.bufferMs);
    UI.setViewMode(settings.viewMode);
    bindEvents();
    loadPlaylist();
  }

  function bindEvents() {
    var navBtns = document.querySelectorAll('.nav-btn');
    for (var i = 0; i < navBtns.length; i++) {
      navBtns[i].addEventListener('click', function () {
        UI.showSection(this.dataset.section);
        if (this.dataset.section === 'favourites') renderFavourites();
        if (this.dataset.section === 'tv') renderTV();
        if (this.dataset.section === 'movies') renderMovies();
        if (this.dataset.section === 'vod') renderVOD();
        if (this.dataset.section === 'home') renderHome();
      });
    }

    document.getElementById('btn-search').addEventListener('click', openSearch);
    document.getElementById('btn-settings').addEventListener('click', openSettings);
    document.getElementById('search-close').addEventListener('click', closeSearch);
    document.getElementById('btn-close-settings').addEventListener('click', closeSettings);

    // FebBox button – opens the user’s FebBox cloud storage
    var febBtn = document.getElementById('btn-febbox');
    if (febBtn) {
      febBtn.addEventListener('click', function () {
        window.location.href = 'https://www.febbox.com/';
      });
    }

    var loginToggles = document.querySelectorAll('[data-login]');
    for (var j = 0; j < loginToggles.length; j++) {
      loginToggles[j].addEventListener('click', function () {
        setLoginType(this.dataset.login);
      });
    }
    var viewToggles = document.querySelectorAll('[data-view]');
    for (var k = 0; k < viewToggles.length; k++) {
      viewToggles[k].addEventListener('click', function () {
        setViewType(this.dataset.view);
      });
    }

    document.getElementById('btn-save-settings').addEventListener('click', saveAndReload);
    document.getElementById('btn-clear-continue').addEventListener('click', function () {
      Storage.clearContinue();
      renderHome();
      alert('Continue Watching cleared');
    });
    document.getElementById('btn-clear-favs').addEventListener('click', function () {
      Storage.clearFavourites();
      renderFavourites();
      alert('Favourites cleared');
    });

    var searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', function () {
      var q = this.value.trim();
      if (q.length < 2) {
        document.getElementById('search-results').innerHTML = '';
        return;
      }
      UI.renderGrid('search-results', Playlist.search(q));
    });

    document.getElementById('content').addEventListener('click', onCardClick);
    document.getElementById('search-results').addEventListener('click', onCardClick);

    document.getElementById('btn-back').addEventListener('click', function () {
      Player.stop();
    });
    document.getElementById('btn-fav').addEventListener('click', function () {
      Player.toggleFavourite();
    });

    document.getElementById('player-screen').addEventListener('click', function () {
      Player.resetHideTimer();
    });

    document.addEventListener('keydown', function (e) {
      if (e.keyCode === 461 || e.key === 'Back' || e.keyCode === 27) {
        if (document.getElementById('player-screen').classList.contains('active')) {
          Player.stop();
          e.preventDefault();
        } else if (document.getElementById('search-overlay').classList.contains('active')) {
          closeSearch();
          e.preventDefault();
        } else if (document.getElementById('settings-overlay').classList.contains('active')) {
          closeSettings();
          e.preventDefault();
        }
      }
    });
  }

  function onCardClick(e) {
    var card = e.target.closest('.card');
    if (!card || !card.dataset.url) return;

    var item = {
      id: card.dataset.id,
      name: card.dataset.name,
      url: card.dataset.url,
      type: card.dataset.type,
      group: '',
      logo: ''
    };

    var data = Playlist.getData();
    var all = data.tv.concat(data.movies, data.vod);
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === item.id) {
        item = all[i];
        break;
      }
    }
    Player.play(item);
  }

  function loadPlaylist() {
    UI.showSplash(true);
    settings = Storage.getSettings();

    if (!settings.workerUrl) {
      UI.showSplash(false);
      openSettings();
      return;
    }

    if (settings.loginType === 'xtream') {
      if (!settings.server || !settings.user || !settings.pass) {
        UI.showSplash(false);
        openSettings();
        return;
      }
    } else {
      if (!settings.m3u) {
        UI.showSplash(false);
        openSettings();
        return;
      }
    }

    Playlist.load(settings, onPlaylistLoaded);
  }

  function onPlaylistLoaded(err, data, counts) {
    UI.showSplash(false);
    if (err) {
      alert('Could not load playlist:\n' + err + '\n\nCheck Settings (Worker URL + login details).');
      openSettings();
      return;
    }
    isLoaded = true;
    console.log('Loaded', counts);
    renderHome();
    UI.showSection('home');
  }

  function renderHome() {
    var data = Playlist.getData();
    var cont = Storage.getContinue();
    UI.renderRow('continue-cards', cont, 12);
    UI.renderRow('tv-preview-cards', data.tv, 10);
    UI.renderRow('movies-preview-cards', data.movies, 10);
  }

  function renderTV() {
    UI.renderGrid('tv-list', Playlist.getData().tv);
  }

  function renderMovies() {
    UI.renderGrid('movies-list', Playlist.getData().movies);
  }

  function renderVOD() {
    var data = Playlist.getData();
    UI.renderRow('vod-au-cards', data.vod_au || [], 15);
    UI.renderGrid('vod-list', data.vod);
  }

  function renderFavourites() {
    UI.renderGrid('favourites-list', Storage.getFavourites());
  }

  function openSettings() {
    settings = Storage.getSettings();
    document.getElementById('input-m3u').value = settings.m3u || '';
    document.getElementById('input-epg').value = settings.epg || '';
    document.getElementById('input-server').value = settings.server || '';
    document.getElementById('input-user').value = settings.user || '';
    document.getElementById('input-pass').value = settings.pass || '';
    document.getElementById('input-buffer').value = settings.bufferMs || 800;

    // Worker URL field
    var workerInput = document.getElementById('input-worker');
    if (workerInput) workerInput.value = settings.workerUrl || '';

    setLoginType(settings.loginType || 'm3u');
    setViewType(settings.viewMode || 'cards');
    UI.showOverlay('settings-overlay', true);
  }

  function closeSettings() {
    UI.showOverlay('settings-overlay', false);
  }

  function openSearch() {
    document.getElementById('search-input').value = '';
    document.getElementById('search-results').innerHTML = '';
    UI.showOverlay('search-overlay', true);
    setTimeout(function () {
      document.getElementById('search-input').focus();
    }, 100);
  }

  function closeSearch() {
    UI.showOverlay('search-overlay', false);
  }

  function setLoginType(type) {
    settings.loginType = type;
    var m3uFields = document.getElementById('m3u-fields');
    var xtreamFields = document.getElementById('xtream-fields');
    var toggles = document.querySelectorAll('[data-login]');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].classList.toggle('active', toggles[i].dataset.login === type);
    }
    if (type === 'xtream') {
      m3uFields.classList.add('hidden');
      xtreamFields.classList.remove('hidden');
    } else {
      m3uFields.classList.remove('hidden');
      xtreamFields.classList.add('hidden');
    }
  }

  function setViewType(mode) {
    settings.viewMode = mode;
    var toggles = document.querySelectorAll('[data-view]');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].classList.toggle('active', toggles[i].dataset.view === mode);
    }
  }

  function saveAndReload() {
    settings.m3u = document.getElementById('input-m3u').value.trim();
    settings.epg = document.getElementById('input-epg').value.trim();
    settings.server = document.getElementById('input-server').value.trim();
    settings.user = document.getElementById('input-user').value.trim();
    settings.pass = document.getElementById('input-pass').value;
    settings.bufferMs = parseInt(document.getElementById('input-buffer').value, 10) || 800;

    var workerInput = document.getElementById('input-worker');
    if (workerInput) {
      settings.workerUrl = workerInput.value.trim();
    }

    Storage.saveSettings(settings);
    Player.setBuffer(settings.bufferMs);
    UI.setViewMode(settings.viewMode);
    closeSettings();
    loadPlaylist();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
