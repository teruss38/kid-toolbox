/* 舒尔特方格 · 专注力训练 — 纯前端，无依赖、无网络请求，不收集任何数据 */
(function () {
  'use strict';

  var KEY = 'kt.schulte.v1';
  var N_LIST = [3, 4, 5, 6];
  var N_IDS = ['#n3', '#n4', '#n5', '#n6'];
  var MAX_RUNS = 10;
  var PAL = 6;

  var P = { n: 5, order: 'asc', color: 0, count: 2, pages: 1, answer: 0, seed: 0 };

  var puzzles = [];
  var puzzle = { nums: [], cols: null };
  var previewTiles = {};
  var state = { idx: 0, errs: 0, started: 0, t0: 0, elapsed: 0, timer: null, finished: false };
  var records = {};
  var lastFocus = null;
  var clearArmed = false;
  var clearTimer = null;

  var $ = function (sel) { return document.querySelector(sel); };
  var el = function (tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = String(txt);
    return n;
  };
  var clearNode = function (n) { while (n.firstChild) n.removeChild(n.firstChild); };

  function nowMs() {
    return (window.performance && window.performance.now) ? window.performance.now() : Date.now();
  }
  function totalN() { return P.n * P.n; }
  function randomSeed() { return (Math.floor(Math.random() * 4294967296) >>> 0); }
  function modeKey() { return P.n + '-' + P.order; }

  /* ---------------- 确定性洗牌：mulberry32 ---------------- */
  function mulberry32(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function puzzleSeed(i) { return (P.seed + i * 2654435761) >>> 0; }

  function makePuzzle(i) {
    var total = totalN();
    var rnd = mulberry32(puzzleSeed(i));
    var nums = [], cols = null, k, j, t;
    for (k = 1; k <= total; k++) nums.push(k);
    for (k = total - 1; k > 0; k--) {
      j = Math.floor(rnd() * (k + 1));
      t = nums[k]; nums[k] = nums[j]; nums[j] = t;
    }
    if (P.color) {
      cols = [];
      for (k = 0; k < total; k++) cols.push(1 + Math.floor(rnd() * PAL));
    }
    return { nums: nums, cols: cols };
  }

  function buildAll() {
    var total = P.pages * P.count, i;
    puzzles = [];
    for (i = 0; i < total; i++) puzzles.push(makePuzzle(i));
    if (!puzzles.length) puzzles.push(makePuzzle(0));
    puzzle = puzzles[0];
  }

  /* ---------------- URL ---------------- */
  function readURL() {
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    var has = function (k) { return q ? q.has(k) : false; };
    var get = function (k) { return q ? q.get(k) : null; };
    if (has('n')) { var n = parseInt(get('n'), 10); if (N_LIST.indexOf(n) >= 0) P.n = n; }
    if (has('order')) P.order = get('order') === 'desc' ? 'desc' : 'asc';
    if (has('count')) { var c = parseInt(get('count'), 10); if (c === 1 || c === 2 || c === 4) P.count = c; }
    if (has('pages')) { var pg = parseInt(get('pages'), 10); if (pg >= 1 && pg <= 4) P.pages = pg; }
    if (has('color')) P.color = get('color') === '1' ? 1 : 0;
    if (has('answer')) P.answer = get('answer') === '1' ? 1 : 0;
    if (has('seed')) {
      var s = parseInt(get('seed'), 10);
      P.seed = isNaN(s) ? randomSeed() : (s >>> 0);
    } else {
      P.seed = randomSeed();
    }
  }

  function writeURL() {
    var q = new URLSearchParams();
    q.set('n', String(P.n));
    q.set('order', P.order);
    q.set('count', String(P.count));
    q.set('pages', String(P.pages));
    q.set('color', String(P.color));
    q.set('answer', String(P.answer));
    q.set('seed', String(P.seed));
    try {
      history.replaceState(null, '', location.pathname + '?' + q.toString());
    } catch (e) {
      /* file:// 下个别浏览器不让改地址栏，忽略即可，功能不受影响 */
    }
  }

  /* ---------------- 成绩记录 ---------------- */
  function loadRecords() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return {};
      var o = JSON.parse(raw);
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) {
      return {};
    }
  }
  function saveRecords() {
    try { window.localStorage.setItem(KEY, JSON.stringify(records)); } catch (e) { /* 隐私模式可能禁用 */ }
  }
  function modeRec() {
    var k = modeKey();
    var r = records[k];
    if (!r || typeof r !== 'object') { r = { best: null, runs: [] }; records[k] = r; }
    if (!Array.isArray(r.runs)) r.runs = [];
    if (!r.best || typeof r.best.t !== 'number') r.best = null;
    return r;
  }
  function when(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '—';
    var p2 = function (x) { return x < 10 ? '0' + x : String(x); };
    return p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }

  /* ---------------- 打印页 ---------------- */
  function pageFoot(no, all) {
    var f = el('div', 'page-foot');
    f.appendChild(el('span', '', P.n + '×' + P.n + ' ' + (P.order === 'asc' ? '正序 1→' + totalN() : '倒序 ' + totalN() + '→1')));
    f.appendChild(el('span', '', '舒尔特方格'));
    f.appendChild(el('span', '', '第 ' + no + ' / ' + all + ' 页'));
    return f;
  }

  function buildSlot(pz, idx) {
    var slot = el('div', 'slot s' + P.count);
    var head = el('div', 'slot-head');
    head.appendChild(el('span', 'q', P.count === 4 ? ('第' + (idx + 1) + '题') : ('第 ' + (idx + 1) + ' 题')));
    var fields = el('span', 'fields');
    ['姓名', '日期', '用时', '错误'].forEach(function (label) {
      var sp = el('span');
      sp.appendChild(document.createTextNode(label));
      sp.appendChild(el('i'));
      fields.appendChild(sp);
    });
    head.appendChild(fields);
    slot.appendChild(head);

    var g = el('div', 'sg sgsprint');
    g.style.setProperty('--n', String(P.n));
    g.setAttribute('role', 'img');
    g.setAttribute('aria-label', P.n + '×' + P.n + ' 舒尔特方格（第 ' + (idx + 1) + ' 题）');
    for (var i = 0; i < pz.nums.length; i++) {
      var cell = el('span', 'tile', pz.nums[i]);
      if (idx === 0) previewTiles[pz.nums[i]] = cell;
      g.appendChild(cell);
    }
    slot.appendChild(g);
    return slot;
  }

  function buildAnswerPage(all) {
    var page = el('div', 'page answer');
    var body = el('div', 'page-body');
    body.appendChild(el('h2', 'ans-title', '答案页'));
    body.appendChild(el('p', 'ans-sub', '格子里的数字＝第几步点这个位置（' + P.n + '×' + P.n + ' · '
      + (P.order === 'asc' ? '正序' : '倒序') + '）'));

    var total = puzzles.length;
    var cols = total <= 4 ? 2 : (total <= 9 ? 3 : 4);
    var gw = total <= 4 ? '82mm' : (total <= 9 ? '56mm' : '42mm');
    var wrap = el('div', 'ans-grid');
    wrap.style.gridTemplateColumns = 'repeat(' + cols + ', auto)';
    for (var i = 0; i < puzzles.length; i++) {
      var cell = el('div', 'ans-cell');
      cell.appendChild(el('div', 'ans-no', '第 ' + (i + 1) + ' 题'));
      var g = el('div', 'sg sgsprint ans');
      g.style.setProperty('--n', String(P.n));
      g.style.setProperty('--gw', gw);
      g.setAttribute('role', 'img');
      g.setAttribute('aria-label', '第 ' + (i + 1) + ' 题答案');
      var nums = puzzles[i].nums;
      for (var k = 0; k < nums.length; k++) {
        var step = P.order === 'asc' ? nums[k] : (totalN() - nums[k] + 1);
        g.appendChild(el('span', 'tile', step));
      }
      cell.appendChild(g);
      wrap.appendChild(cell);
    }
    body.appendChild(wrap);
    page.appendChild(body);
    page.appendChild(pageFoot(all, all));
    return page;
  }

  function scalerWrap(page) {
    var slot = el('div', 'page-slot');
    var sc = el('div', 'scaler');
    sc.appendChild(page);
    slot.appendChild(sc);
    return slot;
  }

  function renderPages() {
    var host = $('#sheets');
    clearNode(host);
    previewTiles = {};
    var all = P.pages + (P.answer ? 1 : 0);
    var pageNo = 0, p, s, idx, page, body, wraps;
    for (p = 0; p < P.pages; p++) {
      pageNo++;
      page = el('div', 'page');
      body = el('div', 'page-body');
      wraps = el('div', 'puzzles c' + P.count);
      for (s = 0; s < P.count; s++) {
        idx = p * P.count + s;
        if (idx < puzzles.length) wraps.appendChild(buildSlot(puzzles[idx], idx));
      }
      body.appendChild(wraps);
      page.appendChild(body);
      page.appendChild(pageFoot(pageNo, all));
      host.appendChild(scalerWrap(page));
    }
    if (P.answer) host.appendChild(scalerWrap(buildAnswerPage(all)));
    $('#pagesMeta').textContent = '预览即打印效果 · 共 ' + all + ' 页';
    $('#mode').textContent = P.n + '×' + P.n + ' · '
      + (P.order === 'asc' ? '正序 1→' + totalN() : '倒序 ' + totalN() + '→1');
  }

  /* ---------------- 练习区 ---------------- */
  function targetVal() {
    return P.order === 'asc' ? state.idx + 1 : totalN() - state.idx;
  }

  function renderPlay() {
    var g = $('#play');
    clearNode(g);
    g.style.setProperty('--n', String(P.n));
    g.setAttribute('aria-label', P.n + '×' + P.n + ' 舒尔特方格，按 '
      + (P.order === 'asc' ? '1 到 ' + totalN() : totalN() + ' 到 1') + ' 的顺序点数字');
    for (var i = 0; i < puzzle.nums.length; i++) {
      var v = puzzle.nums[i];
      var b = el('button', 'tile', v);
      b.setAttribute('type', 'button');
      b.setAttribute('aria-label', '数字 ' + v);
      if (puzzle.cols) b.classList.add('c' + puzzle.cols[i]);
      b.addEventListener('click', (function (btn, val) {
        return function () { onTile(btn, val); };
      })(b, v));
      g.appendChild(b);
    }
  }

  function markPreview(val) {
    var t = previewTiles[val];
    if (t) t.classList.add('picked');
  }
  function clearPreviewMarks() {
    for (var k in previewTiles) {
      if (Object.prototype.hasOwnProperty.call(previewTiles, k)) previewTiles[k].classList.remove('picked');
    }
  }

  function startTimer() {
    if (state.started) return;
    state.started = 1;
    state.t0 = nowMs();
    if (state.timer) clearInterval(state.timer);
    state.timer = setInterval(function () {
      if (!state.started || state.finished) return;
      $('#time').textContent = ((nowMs() - state.t0) / 1000).toFixed(1);
    }, 100);
  }

  function flashBad(btn) {
    btn.classList.remove('bad');
    void btn.offsetWidth;              /* 强制重排，连续点错也能重新抖一次 */
    btn.classList.add('bad');
    window.setTimeout(function () { btn.classList.remove('bad'); }, 380);
  }

  function onTile(btn, val) {
    if (state.finished) return;
    if (btn.classList.contains('done')) return;
    startTimer();
    if (val === targetVal()) {
      btn.classList.add('done');
      btn.setAttribute('aria-label', '数字 ' + val + '，已点过');
      state.idx++;
      markPreview(val);
      updateHud();
      if (state.idx >= totalN()) finish();
    } else {
      state.errs++;
      flashBad(btn);
      updateHud();
    }
  }

  function updateHud() {
    $('#errs').textContent = String(state.errs);
    $('#progFill').style.width = Math.round(state.idx / totalN() * 100) + '%';
    if (state.finished) {
      $('#next').textContent = '✓';
      $('#progTxt').textContent = '完成：' + state.elapsed.toFixed(1) + ' 秒，错误 ' + state.errs + ' 次';
    } else {
      $('#next').textContent = String(targetVal());
      $('#progTxt').textContent = state.started
        ? '下一个 ' + targetVal() + ' · 已点 ' + state.idx + ' / ' + totalN()
        : '点 ' + targetVal() + ' 开始计时';
    }
  }

  function finish() {
    state.finished = true;
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
    var t = Math.round((nowMs() - state.t0) / 100) / 10;
    if (t < 0.1) t = 0.1;
    state.elapsed = t;
    var e = state.errs;
    var rec = modeRec();
    var prev = rec.best;
    var isRec = !prev || t < prev.t - 0.0001 || (Math.abs(t - prev.t) < 0.0001 && e < prev.e);
    var at = Date.now();
    if (isRec) rec.best = { t: t, e: e, at: at };
    rec.runs.push({ t: t, e: e, at: at });
    if (rec.runs.length > MAX_RUNS) rec.runs = rec.runs.slice(rec.runs.length - MAX_RUNS);
    saveRecords();
    $('#time').textContent = t.toFixed(1);
    updateHud();
    showResult(t, e, isRec, prev);
    updateRecordUI();
    updateStatus();
  }

  function showResult(t, e, isRec, prev) {
    $('#resTime').textContent = t.toFixed(1);
    $('#resMeta').textContent = P.n + '×' + P.n + ' · ' + (P.order === 'asc' ? '正序' : '倒序')
      + ' · 错误 ' + e + ' 次';
    var badge = $('#resBadge');
    if (isRec) {
      if (prev) {
        var dt = Math.round((prev.t - t) * 10) / 10;
        badge.textContent = dt > 0
          ? '新纪录！比之前最好快 ' + dt.toFixed(1) + ' 秒'
          : '新纪录！和最好成绩一样快，错误更少';
      } else {
        badge.textContent = '第一次记录，已经存下来了';
      }
      badge.hidden = false;
    } else if (prev) {
      if (Math.abs(t - prev.t) < 0.05) {
        badge.textContent = '和最好成绩一样快（' + prev.t.toFixed(1) + ' 秒）';
      } else {
        badge.textContent = '最好成绩 ' + prev.t.toFixed(1) + ' 秒，这次慢了 '
          + (Math.round((t - prev.t) * 10) / 10).toFixed(1) + ' 秒';
      }
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
    lastFocus = document.activeElement;
    $('#modal').hidden = false;
    $('#resRetry').focus();
  }

  function closeResult() {
    var m = $('#modal');
    if (m.hidden) return;
    m.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  function resetPlay() {
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
    state.idx = 0; state.errs = 0; state.started = 0; state.t0 = 0; state.elapsed = 0; state.finished = false;
    var tiles = $('#play').children, i, b;
    for (i = 0; i < tiles.length; i++) {
      b = tiles[i];
      b.classList.remove('done', 'bad');
      b.setAttribute('aria-label', '数字 ' + b.textContent);
    }
    $('#time').textContent = '0.0';
    clearPreviewMarks();
    closeResult();
    updateHud();
  }

  /* ---------------- 面板 / 顶栏 ---------------- */
  function syncControls() {
    var i;
    for (i = 0; i < N_LIST.length; i++) {
      var b = $(N_IDS[i]);
      b.classList.toggle('on', N_LIST[i] === P.n);
      b.setAttribute('aria-pressed', N_LIST[i] === P.n ? 'true' : 'false');
    }
    var a = $('#oAsc'), d = $('#oDesc');
    a.classList.toggle('on', P.order === 'asc');
    d.classList.toggle('on', P.order === 'desc');
    a.setAttribute('aria-pressed', P.order === 'asc' ? 'true' : 'false');
    d.setAttribute('aria-pressed', P.order === 'desc' ? 'true' : 'false');
    $('#color').checked = !!P.color;
    $('#answer').checked = !!P.answer;
    $('#count').value = String(P.count);
    $('#pages').value = String(P.pages);
  }

  function updateRecordUI() {
    var rec = modeRec();
    var best = rec.best;
    $('#best').textContent = best
      ? ('最好 ' + best.t.toFixed(1) + ' 秒 · ' + best.e + ' 次错误')
      : '还没有记录';
    var body = $('#runsBody');
    clearNode(body);
    if (!rec.runs.length) {
      $('#runs').hidden = true;
      $('#noRec').hidden = false;
    } else {
      $('#runs').hidden = false;
      $('#noRec').hidden = true;
      for (var i = rec.runs.length - 1; i >= 0; i--) {
        var r = rec.runs[i];
        if (!r || typeof r.t !== 'number') continue;
        var tr = el('tr');
        tr.appendChild(el('td', '', when(r.at)));
        tr.appendChild(el('td', 'num', r.t.toFixed(1)));
        tr.appendChild(el('td', 'num', String(r.e)));
        body.appendChild(tr);
      }
    }
    $('#recMode').textContent = '· ' + P.n + '×' + P.n + ' ' + (P.order === 'asc' ? '正序' : '倒序');
  }

  function updateStatus() {
    var best = modeRec().best;
    $('#status').textContent = P.n + '×' + P.n + ' ' + (P.order === 'asc' ? '正序' : '倒序')
      + (best ? ' · 最好 ' + best.t.toFixed(1) + ' 秒' : ' · 还没有记录');
  }

  function fit() {
    var host = $('#sheets');
    var stage = $('#stage');
    var w = (host && host.clientWidth) ? host.clientWidth
          : (stage && stage.clientWidth) ? stage.clientWidth
          : window.innerWidth;
    var avail = w - 24;
    var pageW = 210 * 96 / 25.4;
    var s = avail / pageW;
    if (!isFinite(s) || s <= 0) s = 1;
    document.documentElement.style.setProperty('--s', Math.min(1, s).toFixed(3));
  }

  function apply(newSeed) {
    closeResult();
    lastFocus = null;
    if (newSeed) P.seed = randomSeed();
    buildAll();
    renderPages();
    renderPlay();
    syncControls();
    resetPlay();
    updateRecordUI();
    updateStatus();
    writeURL();
    fit();
  }

  function clearRecords() {
    var btn = $('#clearRec');
    if (!clearArmed) {
      clearArmed = true;
      btn.textContent = '再点一次清空';
      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(function () {
        clearArmed = false; clearTimer = null;
        btn.textContent = '清空记录';
      }, 3000);
      return;
    }
    clearArmed = false;
    if (clearTimer) { clearTimeout(clearTimer); clearTimer = null; }
    btn.textContent = '清空记录';
    records = {};
    try { window.localStorage.removeItem(KEY); } catch (e) { /* 忽略 */ }
    updateRecordUI();
    updateStatus();
  }

  function onKey(ev) {
    var m = $('#modal');
    if (m.hidden) return;
    if (ev.key === 'Escape' || ev.key === 'Esc') { closeResult(); return; }
    if (ev.key === 'Tab') {
      var f = [$('#resRetry'), $('#resNew'), $('#resClose')];
      var i = f.indexOf(document.activeElement);
      if (i < 0) return;
      ev.preventDefault();
      f[ev.shiftKey ? (i + f.length - 1) % f.length : (i + 1) % f.length].focus();
    }
  }

  function bind() {
    var i;
    for (i = 0; i < N_LIST.length; i++) {
      (function (n, id) {
        $(id).addEventListener('click', function () {
          if (P.n === n) return;
          P.n = n;
          apply(false);
        });
      })(N_LIST[i], N_IDS[i]);
    }
    $('#oAsc').addEventListener('click', function () {
      if (P.order === 'asc') return;
      P.order = 'asc';
      apply(false);
    });
    $('#oDesc').addEventListener('click', function () {
      if (P.order === 'desc') return;
      P.order = 'desc';
      apply(false);
    });
    $('#color').addEventListener('change', function () {
      P.color = this.checked ? 1 : 0;
      apply(false);
    });
    $('#answer').addEventListener('change', function () {
      P.answer = this.checked ? 1 : 0;
      apply(false);
    });
    $('#count').addEventListener('change', function () {
      var v = parseInt(this.value, 10);
      if (v === 1 || v === 2 || v === 4) P.count = v;
      apply(false);
    });
    $('#pages').addEventListener('change', function () {
      var v = parseInt(this.value, 10);
      if (v >= 1 && v <= 4) P.pages = v;
      apply(false);
    });
    $('#restart').addEventListener('click', resetPlay);
    $('#again').addEventListener('click', function () { apply(true); });
    $('#print').addEventListener('click', function () { window.print(); });
    $('#clearRec').addEventListener('click', clearRecords);
    $('#resRetry').addEventListener('click', function () { resetPlay(); });
    $('#resNew').addEventListener('click', function () { closeResult(); apply(true); });
    $('#resClose').addEventListener('click', closeResult);
    window.addEventListener('resize', fit);
    document.addEventListener('keydown', onKey);
  }

  readURL();
  records = loadRecords();
  bind();
  apply(false);
})();
