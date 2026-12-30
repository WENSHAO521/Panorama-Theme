
(function () {
  'use strict';
  if (window.psgPosiSyncV1) return;
  var PERIOD = 10800000, RETRY = 300000, states = Object.create(null);
  var DATA = 'https://data.posi.panorama-sg.com/site/v1/';
  var STATS = 'https://raw.githubusercontent.com/WENSHAO521/Panorama-Open-Scholarly-Index/master/src/lib/citation-stats.json';
  function numeric(value) { return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null; }
  function issn(value) { var s = String(value || '').toUpperCase().replace(/[^0-9X]/g, ''); return /^\d{7}[\dX]$/.test(s) ? s.slice(0, 4) + '-' + s.slice(4) : ''; }
  function shard(key) { var h = 0x811c9dc5; for (var ch of key.toUpperCase()) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return String(h % 1024).padStart(4, '0'); }
  function json(url) {
    var controller = new AbortController(), timer = setTimeout(function () { controller.abort(); }, 12000);
    return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + '_posi_sync=' + Date.now(), { credentials: 'omit', mode: 'cors', cache: 'no-store', signal: controller.signal })
      .then(function (response) { if (response.status === 404) return null; if (!response.ok) throw new Error('POSI HTTP ' + response.status); return response.json(); })
      .finally(function () { clearTimeout(timer); });
  }
  function profile(key) {
    if (!key) return Promise.resolve(null);
    return json(DATA + 'j/' + shard(key) + '.json').then(function (data) {
      if (!data || !data.p || !data.a) return null;
      if (data.p[key]) return data.p[key];
      var target = data.a[key];
      if (!target) return null;
      return json(DATA + 'j/' + shard(target) + '.json').then(function (home) { return home && home.p && home.p[target] || null; });
    });
  }
  function publish(state) {
    state.listeners.forEach(function (render) { render(state.metrics); });
  }
  function schedule(state, delay) {
    clearTimeout(state.timer);
    state.timer = setTimeout(function () { refresh(state); }, delay);
  }
  function refresh(state) {
    if (state.busy) return;
    state.busy = true;
    var failures = 0;
    function safe(promise) { return promise.catch(function () { failures++; return null; }); }
    var recordRequest = safe(json(DATA + 'journal/' + encodeURIComponent(state.code) + '.json'));
    var statsRequest = safe(json(STATS));
    var profileRequest = state.issn ? safe(profile(state.issn)) : recordRequest.then(function (data) {
      var record = data && data.record || {};
      return safe(profile(issn(record.issn_online || record.issn_print)));
    });
    Promise.all([recordRequest, statsRequest, profileRequest]).then(function (values) {
      var recordData = values[0], records = values[1], current = values[2];
      var record = recordData && recordData.record || {};
      var key = state.issn || issn(record.issn_online || record.issn_print);
      var statsEntry = records && records[state.code];
      if (!statsEntry && records && key) statsEntry = Object.values(records).find(function (entry) { return issn(entry && entry.issn) === key; });
      var stats = statsEntry && statsEntry.stats;
      var indicator = recordData && recordData.indicators && recordData.indicators.pcs;
      var citations = recordData && recordData.evaluation && recordData.evaluation.citations;
      var metrics = Object.assign({}, state.metrics);
      var hasSource = !!(recordData || statsEntry || current);
      if (!hasSource) throw new Error('POSI record unavailable');
      if (statsEntry) {
        metrics.twoYrCitedness = numeric(stats && stats.two_yr_mean_citedness);
        if (!current) { metrics.hIndex = numeric(stats && stats.h_index); metrics.totalCitations = numeric(stats && stats.cited_by_count); }
        metrics.statsDate = statsEntry.fetched_at || '';
      }
      if (recordData && !current) {
        metrics.pcs = numeric(citations && citations.pcs !== undefined ? citations.pcs : indicator && indicator.pcs);
        metrics.pcsWindow = indicator && indicator.pcs_window_start_year && indicator.pcs_window_end_year ? indicator.pcs_window_start_year + '-' + indicator.pcs_window_end_year : '';
      }
      if (current) {
        if (!current.k || !Array.isArray(current.is) || (key && current.k !== key && !current.is.includes(key))) throw new Error('POSI profile identity mismatch');
        metrics.pcs = numeric(current.ev && current.ev.pcs);
        metrics.hIndex = numeric(current.h);
        metrics.totalCitations = numeric(current.c);
        metrics.publications = numeric(current.w);
        metrics.yearly = Array.isArray(current.cy) ? current.cy.filter(function (row) { return Array.isArray(row) && row.length === 3 && row.every(function (v) { return numeric(v) !== null; }); }) : [];
        metrics.pcsWindow = indicator && numeric(indicator.pcs) === metrics.pcs && indicator.pcs_window_start_year && indicator.pcs_window_end_year ? indicator.pcs_window_start_year + '-' + indicator.pcs_window_end_year : '';
        metrics.sourceUrl = 'https://posi.panorama-sg.com/journal/?issn=' + encodeURIComponent(current.k);
      } else if (key) metrics.sourceUrl = 'https://posi.panorama-sg.com/journal/?issn=' + encodeURIComponent(key);
      metrics.sourceUrl = metrics.sourceUrl || 'https://posi.panorama-sg.com/journal/' + state.code + '/';
      state.metrics = metrics;
      if (!failures) state.ts = Date.now();
      try { localStorage.setItem(state.key, JSON.stringify({ ts: state.ts, metrics: metrics })); } catch (e) {}
      publish(state);
      schedule(state, failures ? RETRY : PERIOD);
    }).catch(function () { schedule(state, RETRY); }).finally(function () { state.busy = false; });
  }
  window.psgPosiSyncV1 = {
    subscribe: function (config, render) {
      var code = String(config.code || '').toLowerCase();
      if (!/^[a-z0-9-]+$/.test(code)) return;
      var state = states[code];
      if (!state) {
        state = states[code] = { code: code, issn: issn(config.issn), key: 'psg_posi_sync_v4_' + code, ts: 0, metrics: { twoYrCitedness: null, pcs: null, hIndex: null, totalCitations: null, pcsWindow: '' }, listeners: [] };
        try { var cached = JSON.parse(localStorage.getItem(state.key) || 'null'); if (cached && cached.metrics && Number.isFinite(cached.ts) && cached.ts <= Date.now()) { state.ts = cached.ts; state.metrics = cached.metrics; } } catch (e) {}
        function due() { if (Date.now() - state.ts >= PERIOD) refresh(state); }
        document.addEventListener('visibilitychange', function () { if (!document.hidden) due(); });
        window.addEventListener('online', due);
      }
      state.listeners.push(render);
      render(state.metrics);
      var age = Date.now() - state.ts;
      if (age >= PERIOD) refresh(state); else schedule(state, PERIOD - age);
    },
    mark: function (node, metrics) {
      if (!node) return;
      node.setAttribute('data-posi-sync-period', String(PERIOD));
      if (metrics.sourceUrl) {
        node.setAttribute('data-posi-source', metrics.sourceUrl);
        node.querySelectorAll('.afs-metrics-link,.jc-posi-source').forEach(function (link) { link.href = metrics.sourceUrl; });
      }
    }
  };
})();

