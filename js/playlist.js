/* Playlist – calls Cloudflare Worker for all heavy work */
var Playlist = (function () {
  var data = {
    tv: [],
    movies: [],
    vod: [],
    vod_au: [],
    all: []
  };

  function load(settings, callback) {
    if (!settings.workerUrl) {
      callback('Please set your Cloudflare Worker URL in Settings first.');
      return;
    }

    var workerBase = settings.workerUrl.replace(/\/$/, '');
    var endpoint = workerBase + '/filter';

    var body = {
      type: settings.loginType || 'm3u'
    };

    if (body.type === 'xtream') {
      body.server = settings.server;
      body.user = settings.user;
      body.pass = settings.pass;
    } else {
      body.m3u = settings.m3u;
    }

    var xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 60000;

    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var res = JSON.parse(xhr.responseText);
          if (res.error) {
            callback(res.error);
            return;
          }
          data.tv = res.tv || [];
          data.movies = res.movies || [];
          data.vod = res.vod || [];
          data.vod_au = res.vod_au || [];
          data.all = data.tv.concat(data.movies, data.vod);
          callback(null, data, res.counts);
        } catch (e) {
          callback('Bad response from Worker');
        }
      } else {
        callback('Worker HTTP ' + xhr.status);
      }
    };

    xhr.onerror = function () {
      callback('Could not reach Worker. Check the Worker URL and your internet.');
    };

    xhr.ontimeout = function () {
      callback('Worker timed out. Try again.');
    };

    xhr.send(JSON.stringify(body));
  }

  function getData() {
    return data;
  }

  function search(query) {
    query = (query || '').toLowerCase().trim();
    if (!query) return [];
    var results = [];
    for (var i = 0; i < data.all.length; i++) {
      var item = data.all[i];
      if ((item.name || '').toLowerCase().indexOf(query) !== -1 ||
          (item.group || '').toLowerCase().indexOf(query) !== -1) {
        results.push(item);
      }
    }
    return results.slice(0, 60);
  }

  return {
    load: load,
    getData: getData,
    search: search
  };
})();
