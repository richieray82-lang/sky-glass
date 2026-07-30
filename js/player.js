/* Simple player for webOS B7 – keep it minimal */
var Player = (function () {
  var video = null;
  var currentItem = null;
  var hideTimer = null;
  var bufferMs = 800;

  function init() {
    video = document.getElementById('video');
    if (!video) return;

    video.addEventListener('error', function () {
      // Fail silently – user can go back
      console.log('Playback error');
    });
  }

  function setBuffer(ms) {
    bufferMs = Math.max(0, Math.min(3000, ms || 800));
  }

  function play(item) {
    if (!item || !item.url) return;
    currentItem = item;

    document.getElementById('player-title').textContent = item.name || '';
    document.getElementById('player-meta').textContent = (item.group || item.type || '').toUpperCase();

    // Update favourite button state
    var favs = Storage.getFavourites();
    var isFav = favs.some(function (f) { return f.id === item.id; });
    document.getElementById('btn-fav').textContent = isFav ? '★' : '☆';

    // Show player screen
    document.getElementById('app').classList.remove('active');
    document.getElementById('player-screen').classList.add('active');
    document.getElementById('player-screen').classList.add('show-ui');

    // Small delay helps some streams on old webOS
    setTimeout(function () {
      video.src = item.url;
      video.load();
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }, bufferMs);

    // Auto-hide UI
    resetHideTimer();

    // Save to Continue Watching
    addToContinue(item);
  }

  function stop() {
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    currentItem = null;
    document.getElementById('player-screen').classList.remove('active');
    document.getElementById('player-screen').classList.remove('show-ui');
    document.getElementById('app').classList.add('active');
  }

  function toggleFavourite() {
    if (!currentItem) return;
    var favs = Storage.getFavourites();
    var idx = -1;
    for (var i = 0; i < favs.length; i++) {
      if (favs[i].id === currentItem.id) { idx = i; break; }
    }
    if (idx >= 0) {
      favs.splice(idx, 1);
      document.getElementById('btn-fav').textContent = '☆';
    } else {
      favs.unshift({
        id: currentItem.id,
        name: currentItem.name,
        group: currentItem.group,
        logo: currentItem.logo,
        url: currentItem.url,
        type: currentItem.type
      });
      // Keep list reasonable
      if (favs.length > 80) favs.length = 80;
      document.getElementById('btn-fav').textContent = '★';
    }
    Storage.saveFavourites(favs);
  }

  function addToContinue(item) {
    var list = Storage.getContinue();
    // Remove if already present
    list = list.filter(function (x) { return x.id !== item.id; });
    list.unshift({
      id: item.id,
      name: item.name,
      group: item.group,
      logo: item.logo,
      url: item.url,
      type: item.type
    });
    if (list.length > 20) list.length = 20;
    Storage.saveContinue(list);
  }

  function resetHideTimer() {
    document.getElementById('player-screen').classList.add('show-ui');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      document.getElementById('player-screen').classList.remove('show-ui');
    }, 4000);
  }

  function getCurrent() {
    return currentItem;
  }

  return {
    init: init,
    play: play,
    stop: stop,
    toggleFavourite: toggleFavourite,
    setBuffer: setBuffer,
    resetHideTimer: resetHideTimer,
    getCurrent: getCurrent
  };
})();
