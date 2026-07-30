/* UI rendering – kept deliberately light for B7 */
var UI = (function () {
  var viewMode = 'cards';

  function setViewMode(mode) {
    viewMode = mode || 'cards';
    var content = document.getElementById('content');
    if (viewMode === 'list') {
      content.classList.add('list-mode');
    } else {
      content.classList.remove('list-mode');
    }
  }

  function createCard(item, focusable) {
    var card = document.createElement('div');
    card.className = 'card';
    card.tabIndex = focusable ? 0 : -1;
    card.dataset.id = item.id;
    card.dataset.url = item.url;
    card.dataset.type = item.type;
    card.dataset.name = item.name;

    var imgHtml;
    if (item.logo) {
      imgHtml = '<img class="card-img" src="' + item.logo + '" alt="" loading="lazy" onerror="this.style.display=\'none\';this.nextSibling.style.display=\'flex\'">';
      imgHtml += '<div class="card-placeholder" style="display:none">▶</div>';
    } else {
      imgHtml = '<div class="card-placeholder">▶</div>';
    }

    card.innerHTML = imgHtml +
      '<div class="card-body">' +
        '<div class="card-title">' + escapeHtml(item.name) + '</div>' +
        '<div class="card-sub">' + escapeHtml(item.group || item.type) + '</div>' +
      '</div>';

    return card;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;');
  }

  function renderRow(containerId, items, limit) {
    var el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    if (!items || items.length === 0) {
      el.innerHTML = '<div class="empty">Nothing here yet</div>';
      return;
    }
    var max = limit || items.length;
    for (var i = 0; i < max && i < items.length; i++) {
      el.appendChild(createCard(items[i], true));
    }
  }

  function renderGrid(containerId, items) {
    var el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    if (!items || items.length === 0) {
      el.innerHTML = '<div class="empty">No items found. Check your playlist or filters.</div>';
      return;
    }
    // Render in batches to avoid long freeze on B7
    var i = 0;
    function batch() {
      var end = Math.min(i + 24, items.length);
      for (; i < end; i++) {
        el.appendChild(createCard(items[i], true));
      }
      if (i < items.length) {
        setTimeout(batch, 20);
      }
    }
    batch();
  }

  function showSection(name) {
    var sections = document.querySelectorAll('.section');
    for (var i = 0; i < sections.length; i++) {
      sections[i].classList.remove('active');
    }
    var target = document.getElementById('section-' + name);
    if (target) target.classList.add('active');

    var navs = document.querySelectorAll('.nav-btn');
    for (var j = 0; j < navs.length; j++) {
      navs[j].classList.toggle('active', navs[j].dataset.section === name);
    }
  }

  function showSplash(show) {
    document.getElementById('splash').classList.toggle('active', show);
    document.getElementById('app').classList.toggle('active', !show);
  }

  function showOverlay(id, show) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle('active', show);
  }

  function updateEPG(nowTitle, nextTitle) {
    var box = document.getElementById('epg-now-next');
    if (!box) return;
    if (nowTitle || nextTitle) {
      box.classList.remove('hidden');
      document.getElementById('epg-now-title').textContent = nowTitle || '—';
      document.getElementById('epg-next-title').textContent = nextTitle || '—';
    } else {
      box.classList.add('hidden');
    }
  }

  return {
    setViewMode: setViewMode,
    renderRow: renderRow,
    renderGrid: renderGrid,
    showSection: showSection,
    showSplash: showSplash,
    showOverlay: showOverlay,
    updateEPG: updateEPG,
    createCard: createCard
  };
})();
