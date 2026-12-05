/* 笔顺描红（互动） — 纯前端，无框架、无构建，双击 file:// 也能打开。
   笔画数据先找本地田字格字库，再回退到 hanzi-writer-data CDN；
   取到的数据缓存在 localStorage 的 bs_<字> 键里，不和 tianzige 的 hz_<字> 混用。 */
(function (root) {
  'use strict';

  var BUILTIN = '一二三上口耳目手日火田禾六七八十';
  var BUILTIN_CHARS = BUILTIN.split('');
  var LOCAL_BASE = '../tianzige/hanzi/';
  var STROKE_CDNS = [
    'https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0.1/',
    'https://unpkg.com/hanzi-writer-data@2.0.1/',
    'https://gcore.jsdelivr.net/npm/hanzi-writer-data@2.0.1/'
  ];
  var CACHE_PREFIX = 'bs_';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var Y_BASE = 900;            /* 和 tianzige 一样：translate(0,900) scale(1,-1) */
  var GRID_WIDTH = 22;
  var REFERENCE_WIDTH = 360;   /* 20px 的判断宽容度以 360px 画布为基准，再随画布缩放 */
  var BASE_TOLERANCE = 20;
  var PASS_RATIO = 0.8;
  var MIN_POINTS = 3;
  var DEMO_STROKE_MS = 450;

  /* ---------------- 纯函数：判分 / 坐标换算 ---------------- */
  function pointSegmentDistance(px, py, ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    if (!dx && !dy) {
      return Math.sqrt((px - ax) * (px - ax) + (py - ay) * (py - ay));
    }
    var t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    var qx = ax + t * dx;
    var qy = ay + t * dy;
    return Math.sqrt((px - qx) * (px - qx) + (py - qy) * (py - qy));
  }

  function distanceToPolyline(point, median) {
    if (!median || !median.length) return Infinity;
    var best = Infinity;
    var i, d;
    if (median.length === 1) {
      return Math.sqrt(
        (point.x - median[0][0]) * (point.x - median[0][0]) +
        (point.y - median[0][1]) * (point.y - median[0][1])
      );
    }
    for (i = 0; i < median.length - 1; i++) {
      d = pointSegmentDistance(
        point.x, point.y,
        median[i][0], median[i][1],
        median[i + 1][0], median[i + 1][1]
      );
      if (d < best) best = d;
    }
    return best;
  }

  /* points 和 median 必须已经在同一个坐标系里（应用里用的是屏幕 CSS 像素）。
     判定规则：至少 80% 的轨迹点落在 tolerance 像素以内。 */
  function scoreStroke(points, median, tolerance) {
    var total = points && points.length ? points.length : 0;
    var near = 0;
    var i, d;
    if (!total || !median || !median.length) {
      return { ok: false, ratio: 0, near: 0, total: total, tolerance: tolerance };
    }
    if (typeof tolerance !== 'number' || !isFinite(tolerance) || tolerance < 0) {
      tolerance = BASE_TOLERANCE;
    }
    for (i = 0; i < total; i++) {
      d = distanceToPolyline(points[i], median);
      if (d <= tolerance) near++;
    }
    return {
      ok: near / total >= PASS_RATIO,
      ratio: near / total,
      near: near,
      total: total,
      tolerance: tolerance
    };
  }

  function toleranceForWidth(width) {
    if (!(width > 0)) return BASE_TOLERANCE;
    return BASE_TOLERANCE * width / REFERENCE_WIDTH;
  }

  /* 汉字 median 是 1024 坐标、y 向上；这里换成显示像素、y 向下。 */
  function medianToScreen(median, width, height) {
    var out = [];
    var i;
    if (!median) return out;
    for (i = 0; i < median.length; i++) {
      out.push([
        median[i][0] * width / 1024,
        (Y_BASE - median[i][1]) * height / 1024
      ]);
    }
    return out;
  }

  function formatDuration(ms) {
    var sec = Math.max(0, Math.round(ms / 1000));
    if (sec < 60) return sec + ' 秒';
    var min = Math.floor(sec / 60);
    var rest = sec % 60;
    return min + ' 分 ' + (rest < 10 ? '0' : '') + rest + ' 秒';
  }

  function normalizeChar(value) {
    var m = (value || '').match(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/);
    return m ? m[0] : '';
  }

  /* 给 node 单测留一个纯函数入口；正常浏览器里不会走到这里。 */
  if (root.__BS_TEST__) {
    root.BSScore = {
      scoreStroke: scoreStroke,
      distanceToPolyline: distanceToPolyline,
      pointSegmentDistance: pointSegmentDistance,
      toleranceForWidth: toleranceForWidth,
      medianToScreen: medianToScreen
    };
    return;
  }

  /* ---------------- DOM 小工具 / 状态 ---------------- */
  var $ = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };
  var $$ = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };
  var el = function (tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };
  var svgTag = function (tag) {
    return document.createElementNS(SVGNS, tag);
  };
  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  var reduceQuery = null;
  try {
    if (root.matchMedia) reduceQuery = root.matchMedia('(prefers-reduced-motion: reduce)');
  } catch (e) { }
  function prefersReducedMotion() {
    return !!(reduceQuery && reduceQuery.matches);
  }

  var state = {
    ch: '',
    data: null,
    req: 0,
    mode: 'loading',
    progress: 0,
    errors: 0,
    startedAt: 0,
    finishedAt: 0,
    demoStep: 0,
    demoProgress: 0,
    nums: true,
    guide: true,
    printScope: 'one',
    drawing: false,
    pointerId: null,
    points: [],
    svgPoints: [],
    inkPoly: null,
    unitChars: []
  };

  var els = {};
  var layers = {};
  var memoryCache = {};
  var inflight = {};
  var previewSeq = 0;
  var previewState = { key: '', count: 0 };
  var flashOn = false;
  var flashTimer = 0;
  var wrongTimer = 0;
  var charRetryTimer = 0;
  var charRetryLeft = 2;
  var demoToken = 0;
  var demoRaf = null;
  var demoTimer = 0;

  /* ---------------- 笔画数据 ---------------- */
  function normalizeData(strokes, medians) {
    if (!strokes || !medians) return null;
    if (Object.prototype.toString.call(strokes) !== '[object Array]') return null;
    if (Object.prototype.toString.call(medians) !== '[object Array]') return null;
    if (!strokes.length || medians.length !== strokes.length) return null;
    var i, j, med;
    for (i = 0; i < strokes.length; i++) {
      if (typeof strokes[i] !== 'string' || !strokes[i]) return null;
      med = medians[i];
      if (!med || !med.length) return null;
      for (j = 0; j < med.length; j++) {
        if (!med[j] || med[j].length < 2) return null;
        if (!isFinite(med[j][0]) || !isFinite(med[j][1])) return null;
      }
    }
    return { strokes: strokes.slice(0), medians: medians.slice(0) };
  }

  function readCachedChar(ch) {
    var raw, data;
    try {
      raw = root.localStorage.getItem(CACHE_PREFIX + ch);
      if (!raw) return null;
      data = JSON.parse(raw);
      return normalizeData(data && data.s, data && data.m);
    } catch (e) {
      return null;
    }
  }

  function saveCachedChar(ch, data) {
    try {
      root.localStorage.setItem(CACHE_PREFIX + ch, JSON.stringify({
        s: data.strokes,
        m: data.medians
      }));
    } catch (e) { }
  }

  function fetchJSON(url) {
    if (typeof root.fetch !== 'function') {
      return Promise.reject(new Error('fetch unavailable'));
    }
    return root.fetch(url).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  /* 自动换源：jsdelivr 主站在国内经常连不上，一个源失败就换下一个 */
  function fetchStrokeFromCDN(ch) {
    var i = 0;
    function next() {
      if (i >= STROKE_CDNS.length) return Promise.reject(new Error('all stroke sources failed'));
      return fetchJSON(STROKE_CDNS[i++] + encodeURIComponent(ch) + '.json').catch(next);
    }
    return next();
  }

  function parseFetched(raw) {
    var data = normalizeData(raw && raw.strokes, raw && raw.medians);
    if (!data) throw new Error('invalid stroke data');
    return data;
  }

  function loadChar(ch) {
    if (Object.prototype.hasOwnProperty.call(memoryCache, ch)) {
      return Promise.resolve(memoryCache[ch]);
    }
    var cached = readCachedChar(ch);
    if (cached) {
      memoryCache[ch] = cached;
      return Promise.resolve(cached);
    }
    if (Object.prototype.hasOwnProperty.call(inflight, ch)) return inflight[ch];

    var promise = Promise.resolve().then(function () {
      return fetchJSON(LOCAL_BASE + encodeURIComponent(ch) + '.json').then(parseFetched);
    }).catch(function () {
      return fetchStrokeFromCDN(ch).then(parseFetched);
    }).then(function (data) {
      memoryCache[ch] = data;
      saveCachedChar(ch, data);
      return data;
    }).catch(function () {
      return null;
    });

    inflight[ch] = promise;
    promise.then(function () {
      delete inflight[ch];
    }, function () {
      delete inflight[ch];
    });
    return promise;
  }

  /* ---------------- 田字格 / 笔画 SVG ---------------- */
  function buildGrid(width) {
    var w = width || GRID_WIDTH;
    var g = svgTag('g');
    var rect = svgTag('rect');
    rect.setAttribute('x', w / 2);
    rect.setAttribute('y', w / 2);
    rect.setAttribute('width', 1024 - w);
    rect.setAttribute('height', 1024 - w);
    rect.setAttribute('class', 'tz-border');
    rect.setAttribute('stroke-width', w);
    g.appendChild(rect);

    [[512, 0, 512, 1024], [0, 512, 1024, 512]].forEach(function (p) {
      var line = svgTag('line');
      line.setAttribute('x1', p[0]);
      line.setAttribute('y1', p[1]);
      line.setAttribute('x2', p[2]);
      line.setAttribute('y2', p[3]);
      line.setAttribute('class', 'tz-line');
      line.setAttribute('stroke-width', w * 0.7);
      line.setAttribute('stroke-dasharray', (w * 2.1) + ' ' + (w * 1.5));
      g.appendChild(line);
    });
    return g;
  }

  function buildGlyph(strokes, count) {
    var g = svgTag('g');
    g.setAttribute('transform', 'translate(0,' + Y_BASE + ') scale(1,-1)');
    var n = count === undefined || count === null ? strokes.length : Math.min(count, strokes.length);
    var i, p;
    for (i = 0; i < n; i++) {
      p = svgTag('path');
      p.setAttribute('d', strokes[i]);
      p.setAttribute('class', 'glyph-stroke');
      g.appendChild(p);
    }
    return g;
  }

  function medianPointString(median) {
    var parts = [];
    var i;
    for (i = 0; i < median.length; i++) {
      parts.push(median[i][0] + ',' + median[i][1]);
    }
    return parts.join(' ');
  }

  function buildGuideAt(index) {
    var data = state.data;
    if (!data || index < 0 || index >= data.strokes.length) return null;
    var g = svgTag('g');
    g.setAttribute('transform', 'translate(0,' + Y_BASE + ') scale(1,-1)');

    var fill = svgTag('path');
    fill.setAttribute('d', data.strokes[index]);
    fill.setAttribute('class', 'guide-fill');
    g.appendChild(fill);

    var outline = svgTag('path');
    outline.setAttribute('d', data.strokes[index]);
    outline.setAttribute('class', 'guide-outline');
    g.appendChild(outline);

    var med = data.medians[index];
    if (med && med.length > 1) {
      var poly = svgTag('polyline');
      poly.setAttribute('points', medianPointString(med));
      poly.setAttribute('class', 'guide-median');
      g.appendChild(poly);
    }
    return g;
  }

  function buildNumberLayer(entries, activeLabel, compact) {
    var g = svgTag('g');
    entries.forEach(function (entry) {
      var med = entry.median;
      if (!med || !med.length) return;
      var x = med[0][0];
      var y = Y_BASE - med[0][1];
      var active = activeLabel === entry.label;
      var circle = svgTag('circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', compact ? 56 : 98);
      circle.setAttribute('class', 'num-ring' + (active ? ' is-active' : ''));
      g.appendChild(circle);

      var text = svgTag('text');
      text.setAttribute('x', x);
      text.setAttribute('y', y + 4);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'central');
      text.setAttribute('class', 'num-text' + (active ? ' is-active' : ''));
      text.textContent = String(entry.label);
      g.appendChild(text);
    });
    return g;
  }

  function numberEntries(medians) {
    return medians.map(function (med, i) {
      return { median: med, label: i + 1 };
    });
  }

  function setupBoard() {
    clearNode(els.board);
    var svg = svgTag('svg');
    svg.setAttribute('viewBox', '0 0 1024 1024');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.appendChild(buildGrid(GRID_WIDTH));

    layers.completed = svgTag('g');
    layers.completed.setAttribute('class', 'layer-completed');
    svg.appendChild(layers.completed);

    layers.guide = svgTag('g');
    layers.guide.setAttribute('class', 'guide-layer');
    svg.appendChild(layers.guide);

    layers.numbers = svgTag('g');
    layers.numbers.setAttribute('class', 'layer-numbers');
    svg.appendChild(layers.numbers);

    layers.demo = svgTag('g');
    layers.demo.setAttribute('class', 'layer-demo');
    svg.appendChild(layers.demo);

    layers.ink = svgTag('g');
    layers.ink.setAttribute('class', 'layer-ink');
    svg.appendChild(layers.ink);

    var hit = el('div', 'board-hit');
    hit.setAttribute('aria-hidden', 'true');
    hit.addEventListener('pointerdown', onPointerDown);
    layers.hit = hit;

    els.board.appendChild(svg);
    els.board.appendChild(hit);
  }

  function applyGuideClass() {
    if (!layers.guide) return;
    var cls = 'guide-layer';
    if (!state.guide) cls += ' is-off';
    if (flashOn) cls += ' is-flash';
    layers.guide.setAttribute('class', cls);
  }

  function updateBoardMode() {
    if (!els.board) return;
    var total = state.data ? state.data.strokes.length : 0;
    var writable = !!(state.data && state.mode === 'trace' && state.progress < total);
    var cls = 'board';
    if (writable) cls += ' is-writable';
    if (state.drawing) cls += ' is-drawing';
    if (state.mode === 'done') cls += ' is-done';
    els.board.className = cls;
    els.board.setAttribute('aria-busy', state.mode === 'loading' ? 'true' : 'false');
  }

  function updateHud() {
    var data = state.data;
    var total = data ? data.strokes.length : 0;
    var count = state.progress;
    if (state.mode === 'demo' || state.mode === 'demo-manual') count = state.demoStep;
    if (state.mode === 'done') count = total;

    if (state.ch) els.currentChar.textContent = state.ch;
    else els.currentChar.textContent = '—';

    if (total) els.charMeta.textContent = total + ' 画';
    else if (state.mode === 'loading') els.charMeta.textContent = '正在取笔顺…';
    else if (state.mode === 'error') els.charMeta.textContent = '笔顺未取到';
    else els.charMeta.textContent = '—';

    els.strokeTotal.textContent = total ? String(total) : '—';
    if (!total) els.strokeNo.textContent = '—';
    else if (state.mode === 'done') els.strokeNo.textContent = String(total);
    else els.strokeNo.textContent = String(Math.min(count + 1, total));

    var ms = 0;
    if (state.mode === 'done' && state.startedAt && state.finishedAt) {
      ms = state.finishedAt - state.startedAt;
    } else if (state.startedAt) {
      ms = Date.now() - state.startedAt;
    }
    els.elapsed.textContent = formatDuration(ms);
    els.errorCount.textContent = String(state.errors);
  }

  function updateActions() {
    var has = !!(state.data && state.data.strokes.length);
    var total = has ? state.data.strokes.length : 0;
    var demoText = '演示一遍';
    var demoLabel = prefersReducedMotion() ? '逐笔手动演示当前字的笔顺' : '演示当前字的笔顺';
    var demoDisabled = !has;

    if (state.mode === 'demo') {
      demoText = '演示中…';
      demoLabel = '正在演示当前字的笔顺';
      demoDisabled = true;
    } else if (state.mode === 'demo-manual') {
      if (state.demoStep >= total) {
        demoText = '开始描红';
        demoLabel = '结束演示，开始自己写';
      } else {
        demoText = '演示下一笔';
        demoLabel = '手动演示下一笔';
      }
    }
    els.demoBtn.textContent = demoText;
    els.demoBtn.setAttribute('aria-label', demoLabel);
    els.demoBtn.disabled = demoDisabled;

    var traceNow = !!(has && state.mode === 'trace' && state.progress < total);
    els.lookBtn.disabled = !traceNow;
    els.resetBtn.disabled = !has;
  }

  function renderBoard() {
    if (!layers.completed) return;
    clearNode(layers.completed);
    clearNode(layers.guide);
    clearNode(layers.numbers);

    var data = state.data;
    if (data) {
      var total = data.strokes.length;
      var count = state.mode === 'demo' || state.mode === 'demo-manual'
        ? state.demoStep
        : state.progress;
      if (state.mode === 'done') count = total;
      if (count > total) count = total;
      if (count > 0) layers.completed.appendChild(buildGlyph(data.strokes, count));

      if (state.mode === 'trace' && state.progress < total) {
        var guide = buildGuideAt(state.progress);
        if (guide) layers.guide.appendChild(guide);
      }

      if (state.nums) {
        var active = -1;
        if (state.mode === 'trace' && state.progress < total) active = state.progress + 1;
        else if ((state.mode === 'demo' || state.mode === 'demo-manual') && state.demoStep < total) {
          active = state.demoStep + 1;
        }
        layers.numbers.appendChild(buildNumberLayer(numberEntries(data.medians), active, true));
      }
    }

    applyGuideClass();
    updateHud();
    updateBoardMode();
    updateActions();
  }

  function setStatus(text) {
    if (els.status) els.status.textContent = text;
  }

  function setFeedback(text, tone) {
    if (!els.feedback) return;
    els.feedback.textContent = text;
    els.feedback.className = 'feedback' + (tone ? ' ' + tone : '');
  }

  function showLoadError(text) {
    if (!els.loadError) return;
    els.loadError.textContent = text || '';
    els.loadError.hidden = !text;
  }

  function hideDonePanel() {
    if (els.donePanel) els.donePanel.hidden = true;
  }

  function markChips() {
    [els.chips, els.unitChips].forEach(function (box) {
      if (!box) return;
      $$('.char-chip', box).forEach(function (btn) {
        var on = btn.getAttribute('data-char') === state.ch;
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  function updateURL(ch) {
    try {
      var base = root.location.href.split('#')[0].split('?')[0];
      root.history.replaceState(null, '', base + '?ch=' + encodeURIComponent(ch));
    } catch (e) { }
  }

  function readCharQuery() {
    try {
      var q = new root.URLSearchParams(root.location.search);
      return normalizeChar(q.get('ch') || '');
    } catch (e) {
      return '';
    }
  }

  /* ---------------- 描红交互 ---------------- */
  function stopPointerTracking() {
    root.removeEventListener('pointermove', onPointerMove, false);
    root.removeEventListener('pointerup', onPointerUp, false);
    root.removeEventListener('pointercancel', onPointerCancel, false);
    state.drawing = false;
    state.pointerId = null;
  }

  function clearInk() {
    state.points = [];
    state.svgPoints = [];
    state.inkPoly = null;
    if (layers.ink) clearNode(layers.ink);
  }

  function cancelDemo() {
    demoToken++;
    if (demoRaf !== null) {
      if (typeof root.cancelAnimationFrame === 'function') root.cancelAnimationFrame(demoRaf);
      else root.clearTimeout(demoRaf);
      demoRaf = null;
    }
    if (demoTimer) {
      root.clearTimeout(demoTimer);
      demoTimer = 0;
    }
    if (layers.demo) clearNode(layers.demo);
  }

  function stopFlash() {
    if (flashTimer) {
      root.clearTimeout(flashTimer);
      flashTimer = 0;
    }
    if (flashOn) {
      flashOn = false;
      applyGuideClass();
    }
  }

  function clearAttemptState() {
    stopPointerTracking();
    clearInk();
    cancelDemo();
    stopFlash();
  }

  function startTraceRound() {
    if (!state.data) return;
    clearAttemptState();
    state.mode = 'trace';
    state.progress = 0;
    state.errors = 0;
    state.startedAt = 0;
    state.finishedAt = 0;
    state.demoStep = 0;
    state.demoProgress = 0;
    if (els.donePanel) els.donePanel.hidden = true;
    if (els.doneTime) els.doneTime.textContent = '0 秒';
    if (els.doneErrors) els.doneErrors.textContent = '0';
    renderBoard();
  }

  function pointFromEvent(e) {
    var rect = els.board.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      w: rect.width,
      h: rect.height
    };
  }

  function addAttemptPoint(e, force) {
    var p = pointFromEvent(e);
    if (!p) return;
    var last = state.points.length ? state.points[state.points.length - 1] : null;
    if (!force && last) {
      var dx = p.x - last.x;
      var dy = p.y - last.y;
      if (dx * dx + dy * dy < 2.25) return;
    }
    state.points.push({ x: p.x, y: p.y });
    state.svgPoints.push({
      x: p.x * 1024 / p.w,
      y: p.y * 1024 / p.h
    });
    if (state.inkPoly) {
      var parts = [];
      state.svgPoints.forEach(function (pt) {
        parts.push(pt.x.toFixed(1) + ',' + pt.y.toFixed(1));
      });
      state.inkPoly.setAttribute('points', parts.join(' '));
    }
  }

  function onPointerDown(e) {
    if (!state.data || state.mode !== 'trace') return;
    if (state.progress >= state.data.strokes.length) return;
    if (e.isPrimary === false) return;
    if (typeof e.button === 'number' && e.button > 0) return;
    if (state.drawing) return;
    if (e.cancelable) e.preventDefault();

    stopFlash();
    state.drawing = true;
    state.pointerId = e.pointerId === undefined ? 'primary' : e.pointerId;
    clearInk();
    if (!state.startedAt) state.startedAt = Date.now();

    state.inkPoly = svgTag('polyline');
    state.inkPoly.setAttribute('class', 'trace-ink');
    if (layers.ink) layers.ink.appendChild(state.inkPoly);
    addAttemptPoint(e, true);

    updateBoardMode();
    root.addEventListener('pointermove', onPointerMove, { passive: false });
    root.addEventListener('pointerup', onPointerUp, false);
    root.addEventListener('pointercancel', onPointerCancel, false);
  }

  function onPointerMove(e) {
    if (!state.drawing) return;
    if (state.pointerId !== null && e.pointerId !== undefined && e.pointerId !== state.pointerId) return;
    if (e.cancelable) e.preventDefault();
    addAttemptPoint(e, false);
  }

  function samePointer(e) {
    if (state.pointerId === null) return false;
    if (e.pointerId === undefined) return true;
    return e.pointerId === state.pointerId;
  }

  function onPointerUp(e) {
    if (!state.drawing || !samePointer(e)) return;
    addAttemptPoint(e, false);
    stopPointerTracking();
    updateBoardMode();

    var total = state.data ? state.data.strokes.length : 0;
    if (!total || state.progress >= total) {
      clearInk();
      return;
    }
    if (state.points.length < MIN_POINTS) {
      clearInk();
      updateBoardMode();
      setFeedback('沿着这一笔写长一点，写完一笔再松手。', '');
      return;
    }

    var rect = els.board.getBoundingClientRect();
    var med = state.data.medians[state.progress];
    var median = medianToScreen(med, rect.width, rect.height);
    var result = scoreStroke(state.points.slice(0), median, toleranceForWidth(rect.width));
    var strokeNo = state.progress + 1;

    clearInk();
    updateBoardMode();

    if (result.ok) {
      state.progress++;
      if (state.progress >= total) {
        finishRound();
      } else {
        renderBoard();
        setStatus('第 ' + strokeNo + ' 笔写对了');
        setFeedback('对了！接着写第 ' + (state.progress + 1) + ' 笔。', 'is-ok');
      }
    } else {
      state.errors++;
      renderBoard();
      shakeBoard();
      setStatus('第 ' + strokeNo + ' 笔再试一次');
      setFeedback('这一笔有点偏了，再写一次。看清楚浅灰的笔画再下笔。', 'is-bad');
    }
  }

  function onPointerCancel() {
    if (!state.drawing) return;
    stopPointerTracking();
    clearInk();
    updateBoardMode();
    setFeedback('刚才那一笔没写完，再写一次。', '');
  }

  function onWindowBlur() {
    if (state.drawing) onPointerCancel();
  }

  function shakeBoard() {
    if (!els.board) return;
    if (wrongTimer) root.clearTimeout(wrongTimer);
    els.board.classList.remove('is-wrong');
    void els.board.offsetWidth;
    els.board.classList.add('is-wrong');
    wrongTimer = root.setTimeout(function () {
      els.board.classList.remove('is-wrong');
      wrongTimer = 0;
    }, 380);
  }

  function finishRound() {
    var total = state.data ? state.data.strokes.length : 0;
    state.mode = 'done';
    state.finishedAt = Date.now();
    if (!state.startedAt) state.startedAt = state.finishedAt;
    state.progress = total;
    clearAttemptState();
    clearInk();
    renderBoard();

    var used = formatDuration(state.finishedAt - state.startedAt);
    if (els.doneTime) els.doneTime.textContent = used;
    if (els.doneErrors) els.doneErrors.textContent = String(state.errors);
    if (els.donePanel) {
      els.donePanel.hidden = false;
      if (typeof els.donePanel.scrollIntoView === 'function') {
        try {
          els.donePanel.scrollIntoView({ block: 'nearest' });
        } catch (e) {
          els.donePanel.scrollIntoView(false);
        }
      }
    }
    setStatus('写完啦！用时 ' + used + '，写错 ' + state.errors + ' 次');
    setFeedback('写完啦！用时 ' + used + '，写错 ' + state.errors + ' 次。', 'is-ok');
    /* 写错过的字记进错题本（错题本页会汇总成字帖） */
    if (state.errors > 0 && state.ch && window.Mistakes) {
      window.Mistakes.add({ type: 'hanzi', ch: state.ch });
    }
  }

  function flashGuide() {
    if (!state.data || state.mode !== 'trace' || state.progress >= state.data.strokes.length) return;
    stopFlash();
    flashOn = true;
    renderBoard();
    setStatus('第 ' + (state.progress + 1) + ' 笔在这里');
    setFeedback('第 ' + (state.progress + 1) + ' 笔在这里，看清楚再写。', '');
    flashTimer = root.setTimeout(function () {
      flashTimer = 0;
      flashOn = false;
      applyGuideClass();
    }, 1600);
  }

  /* ---------------- 演示 ---------------- */
  function requestFrame(fn) {
    if (typeof root.requestAnimationFrame === 'function') return root.requestAnimationFrame(fn);
    return root.setTimeout(function () { fn(Date.now()); }, 16);
  }

  function startDemo() {
    if (!state.data) return;
    if (prefersReducedMotion()) {
      startManualDemo();
      return;
    }
    clearAttemptState();
    state.mode = 'demo';
    state.progress = 0;
    state.errors = 0;
    state.startedAt = 0;
    state.finishedAt = 0;
    state.demoStep = 0;
    state.demoProgress = 0;
    hideDonePanel();
    renderBoard();
    var token = demoToken;
    setStatus('演示中：一共 ' + state.data.strokes.length + ' 笔');
    setFeedback('跟着蓝色笔尖看：每一笔从哪儿起、往哪儿走。', '');
    runDemoStroke(token);
  }

  function medianPathData(median) {
    var parts = [];
    var i;
    for (i = 0; i < median.length; i++) {
      parts.push((i ? 'L' : 'M') + median[i][0] + ' ' + (Y_BASE - median[i][1]));
    }
    return parts.join(' ');
  }

  function runDemoStroke(token) {
    if (token !== demoToken || !state.data) return;
    var total = state.data.strokes.length;
    if (state.demoStep >= total) {
      finishDemoAuto(token);
      return;
    }
    var med = state.data.medians[state.demoStep];
    if (!med || med.length < 2) {
      demoTimer = root.setTimeout(function () { advanceDemo(token); }, DEMO_STROKE_MS);
      return;
    }

    var path = svgTag('path');
    path.setAttribute('d', medianPathData(med));
    path.setAttribute('class', 'demo-pen');
    layers.demo.appendChild(path);

    var length = 0;
    try { length = path.getTotalLength(); } catch (e) { length = 0; }
    if (!length) {
      demoTimer = root.setTimeout(function () { advanceDemo(token); }, DEMO_STROKE_MS);
      return;
    }

    path.setAttribute('stroke-dasharray', length + ' ' + length);
    path.setAttribute('stroke-dashoffset', String(length));
    var started = 0;

    function frame(ts) {
      if (token !== demoToken) return;
      if (!started) started = typeof ts === 'number' ? ts : Date.now();
      var now = typeof ts === 'number' ? ts : Date.now();
      var p = Math.min(1, (now - started) / DEMO_STROKE_MS);
      path.setAttribute('stroke-dashoffset', String(length * (1 - p)));
      if (p < 1) {
        demoRaf = requestFrame(frame);
      } else {
        demoRaf = null;
        demoTimer = root.setTimeout(function () {
          if (token !== demoToken) return;
          advanceDemo(token);
        }, 40);
      }
    }
    demoRaf = requestFrame(frame);
  }

  function advanceDemo(token) {
    if (token !== demoToken || !state.data) return;
    if (layers.demo) clearNode(layers.demo);
    state.demoStep++;
    state.demoProgress = state.demoStep;
    renderBoard();
    if (state.demoStep >= state.data.strokes.length) {
      finishDemoAuto(token);
      return;
    }
    demoTimer = root.setTimeout(function () { runDemoStroke(token); }, 60);
  }

  function finishDemoAuto(token) {
    if (token !== demoToken || !state.data) return;
    if (layers.demo) clearNode(layers.demo);
    state.demoStep = state.data.strokes.length;
    state.demoProgress = state.demoStep;
    renderBoard();
    setStatus('演示完成，准备描红…');
    setFeedback('演示完成！现在轮到你，一笔一笔写。', 'is-ok');
    demoTimer = root.setTimeout(function () {
      if (token !== demoToken) return;
      startTraceRound();
      setStatus('轮到你啦：从第 1 笔开始写');
      setFeedback('沿着浅灰的笔画写，写完一笔再松手。', '');
    }, 1000);
  }

  function startManualDemo() {
    if (!state.data) return;
    clearAttemptState();
    state.mode = 'demo-manual';
    state.progress = 0;
    state.errors = 0;
    state.startedAt = 0;
    state.finishedAt = 0;
    state.demoStep = 0;
    state.demoProgress = 0;
    hideDonePanel();
    renderBoard();
    setStatus('已开启减少动态：一笔一笔手动看');
    setFeedback('不自动播放。点「演示下一笔」，看一笔、写一笔。', '');
    revealManualStroke();
  }

  function revealManualStroke() {
    if (!state.data) return;
    var total = state.data.strokes.length;
    if (state.demoStep >= total) {
      exitManualDemo();
      return;
    }
    state.demoStep++;
    state.demoProgress = state.demoStep;
    renderBoard();
    if (state.demoStep >= total) {
      setStatus('演示完成，点「开始描红」自己写');
      setFeedback('全部笔画看完了。点「开始描红」，从第 1 笔开始写。', 'is-ok');
    } else {
      setStatus('已显示第 ' + state.demoStep + ' / ' + total + ' 笔');
      setFeedback('看清楚这一笔了，就点「演示下一笔」。', '');
    }
  }

  function exitManualDemo() {
    startTraceRound();
    setStatus('轮到你啦：从第 1 笔开始写');
    setFeedback('沿着浅灰的笔画写，写完一笔再松手。', '');
  }

  function onDemoClick() {
    if (!state.data) return;
    if (state.mode === 'demo') return;
    if (state.mode === 'demo-manual') {
      if (state.demoStep >= state.data.strokes.length) exitManualDemo();
      else revealManualStroke();
      return;
    }
    startDemo();
  }

  /* ---------------- 选字 / 加载 ---------------- */
  function makeChips() {
    BUILTIN_CHARS.forEach(function (ch) {
      var btn = el('button', 'char-chip', ch);
      btn.type = 'button';
      btn.setAttribute('data-char', ch);
      btn.setAttribute('aria-label', '切换到「' + ch + '」');
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        els.charInput.value = ch;
        selectChar(ch, true);
      });
      els.chips.appendChild(btn);
    });
  }

  /* 教材单元的字表：显示成和内置字一样的 chip，点一下就切过去。
     这里不碰打印范围，只负责「换字」，免得改坏原来的笔顺纸。 */
  function renderUnitChips() {
    if (!els || !els.unitChips) return;
    clearNode(els.unitChips);
    state.unitChars.forEach(function (ch) {
      var btn = el('button', 'char-chip', ch);
      btn.type = 'button';
      btn.setAttribute('data-char', ch);
      btn.setAttribute('aria-label', '切换到「' + ch + '」');
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        els.charInput.value = ch;
        selectChar(ch, true);
      });
      els.unitChips.appendChild(btn);
    });
    markChips();
  }

  /* 把「一 二 三 …」这样的单元字表显示出来；loadFirst 时把第一个字加载进描红区 */
  function setUnitChars(text, loadFirst) {
    if (!els || !els.unitChips) return [];
    var seen = {}, out = [];
    String(text || '').split(/[\s,，、;；]+/).forEach(function (part) {
      var ch = normalizeChar(part);
      if (ch && !seen[ch]) { seen[ch] = 1; out.push(ch); }
    });
    state.unitChars = out;
    renderUnitChips();
    if (loadFirst && out.length) {
      els.charInput.value = out[0];
      selectChar(out[0], true);
    }
    return out;
  }

  /* 给 index.html 里的教材面板用（assets/textbook-ui.js 只认 getWords/setWords） */
  root.BISHUN_TOOL = {
    setChars: function (text, loadFirst) { return setUnitChars(text, !!loadFirst); },
    getChar: function () { return state.ch; }
  };

  function loadingPreviewMessage() {
    if (state.printScope !== 'one') return;
    showPreviewLoading('正在准备「' + state.ch + '」的打印页…');
  }

  function failCurrentChar(ch) {
    state.data = null;
    state.mode = 'error';
    state.progress = 0;
    state.errors = 0;
    state.startedAt = 0;
    state.finishedAt = 0;
    state.demoStep = 0;
    state.demoProgress = 0;
    hideDonePanel();
    renderBoard();
    setStatus('「' + ch + '」的笔画数据没下载到');
    setFeedback('没有取到笔顺：已经自动换过几个下载源，网络恢复后会自动重试；也可以先点上面的内置字。', 'is-bad');
    showLoadError('「' + ch + '」的笔画数据没下载到：已自动试过几个下载源。网络恢复后会自动重试；也可以先选内置的 16 个字。');
    if (state.printScope === 'one') refreshPrintPreview();
    scheduleCharRetry();
  }

  /* 下载失败后自动再试：最多两轮，避免用户手动刷新 */
  function scheduleCharRetry() {
    if (charRetryTimer || charRetryLeft <= 0) return;
    charRetryTimer = root.setTimeout(function () {
      charRetryTimer = 0;
      charRetryLeft--;
      if (state.mode === 'error' && state.ch) selectChar(state.ch, true);
    }, 8000);
  }

  function selectChar(raw, preserveInput) {
    var ch = normalizeChar(raw);
    if (!ch) return;
    if (state.ch === ch && state.data) return;
    if (state.ch === ch && state.mode === 'loading') return;

    if (ch !== state.ch) {                 /* 换字就重新给两次自动重试机会 */
      charRetryLeft = 2;
      if (charRetryTimer) { root.clearTimeout(charRetryTimer); charRetryTimer = 0; }
    }

    state.req++;
    var req = state.req;
    state.ch = ch;
    if (!preserveInput) els.charInput.value = ch;
    markChips();
    updateURL(ch);
    showLoadError('');
    clearAttemptState();
    state.data = null;
    state.mode = 'loading';
    state.progress = 0;
    state.errors = 0;
    state.startedAt = 0;
    state.finishedAt = 0;
    state.demoStep = 0;
    state.demoProgress = 0;
    hideDonePanel();
    renderBoard();
    previewState.key = '';
    previewState.count = 0;
    setStatus('正在取「' + ch + '」的笔顺…');
    setFeedback('正在准备笔顺…', '');
    loadingPreviewMessage();

    loadChar(ch).then(function (data) {
      if (req !== state.req) return;
      if (!data) {
        failCurrentChar(ch);
        return;
      }
      state.data = data;
      state.mode = 'trace';
      charRetryLeft = 2;
      startTraceRound();
      setStatus('「' + ch + '」准备好了 · ' + data.strokes.length + ' 画');
      setFeedback('这个字有 ' + data.strokes.length + ' 画。先点「演示一遍」，或者直接写第 1 笔。', '');
      if (state.printScope === 'one') refreshPrintPreview();
    }).catch(function () {
      if (req !== state.req) return;
      failCurrentChar(ch);
    });
  }

  function nextChar() {
    var idx = BUILTIN_CHARS.indexOf(state.ch);
    var next = BUILTIN_CHARS[(idx + 1) % BUILTIN_CHARS.length];
    if (!next) next = BUILTIN_CHARS[0];
    els.charInput.value = next;
    selectChar(next, true);
  }

  function restartCurrent() {
    if (!state.data) return;
    startTraceRound();
    setStatus('重新写「' + state.ch + '」，从第 1 笔开始');
    setFeedback('重来一次：沿着浅灰的笔画，慢慢写第 1 笔。', '');
  }

  /* ---------------- 打印：A4 笔顺分解纸 ---------------- */
  function pageSvg(extraClass) {
    var svg = svgTag('svg');
    svg.setAttribute('viewBox', '0 0 1024 1024');
    svg.setAttribute('class', extraClass || '');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    return svg;
  }

  function buildPrintMainSvg(data) {
    var svg = pageSvg('p-svg-main');
    svg.appendChild(buildGrid(20));
    svg.appendChild(buildGlyph(data.strokes, data.strokes.length));
    svg.appendChild(buildNumberLayer(numberEntries(data.medians), -1));
    return svg;
  }

  function buildPrintMiniSvg(data, index) {
    var svg = pageSvg('p-svg-mini');
    svg.appendChild(buildGrid(18));
    svg.appendChild(buildGlyph([data.strokes[index]], 1));
    svg.appendChild(buildNumberLayer([{
      median: data.medians[index],
      label: index + 1
    }], -1));
    return svg;
  }

  function buildPrintPage(ch, data, pageNo, total) {
    var paper = el('article', 'paper');
    paper.setAttribute('aria-label', ch + ' 的笔顺分解纸，第 ' + pageNo + ' 页，共 ' + total + ' 页');

    var head = el('div', 'p-head');
    var heading = el('div', 'p-heading');
    heading.appendChild(el('div', 'p-title', '笔顺分解纸'));
    heading.appendChild(el('div', 'p-subtitle', '跟着编号，一笔一笔写'));
    head.appendChild(heading);

    var name = el('div', 'p-name');
    name.appendChild(document.createTextNode('姓名'));
    name.appendChild(el('span', 'p-fill'));
    name.appendChild(document.createTextNode(' 日期'));
    name.appendChild(el('span', 'p-fill short'));
    head.appendChild(name);
    paper.appendChild(head);

    var charline = el('div', 'p-charline');
    charline.appendChild(el('span', 'p-char', ch));
    charline.appendChild(el('span', 'p-charmeta', data.strokes.length + ' 画 · 田字格笔顺'));
    paper.appendChild(charline);

    var body = el('div', 'p-body');
    var hero = el('div', 'p-hero');
    hero.appendChild(buildPrintMainSvg(data));
    body.appendChild(hero);

    var side = el('div', 'p-side');
    side.appendChild(el('div', 'p-sidetitle', '笔顺分解（' + data.strokes.length + ' 笔）'));
    var grid = el('div', 'p-strokes');
    var n = data.strokes.length;
    var cols = n <= 8 ? 4 : (n <= 20 ? 5 : (n <= 36 ? 6 : 8));
    grid.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
    var i, cell;
    for (i = 0; i < n; i++) {
      cell = el('div', 'p-mini');
      cell.appendChild(buildPrintMiniSvg(data, i));
      cell.appendChild(el('div', 'p-mini-no', '第 ' + (i + 1) + ' 笔'));
      grid.appendChild(cell);
    }
    side.appendChild(grid);
    body.appendChild(side);
    paper.appendChild(body);

    paper.appendChild(el('p', 'p-note',
      '先看大字上的编号，再照着右边的小图，从第 1 笔开始写。写完一格，再写下一笔。'));

    var foot = el('div', 'p-foot');
    foot.appendChild(el('span', '', '笔顺描红'));
    foot.appendChild(el('span', '', '第 ' + pageNo + ' / ' + total + ' 页'));
    paper.appendChild(foot);
    return paper;
  }

  function setPreviewCount(count, missing) {
    var text = '共 ' + count + ' 页';
    if (els.previewCount) els.previewCount.textContent = text;
    if (els.printCount) {
      els.printCount.textContent = '打印预览：' + text +
        (missing && missing.length ? '（' + missing.length + ' 个字缺数据，未生成）' : '');
    }
  }

  function showPreviewLoading(message) {
    clearNode(els.papers);
    els.papers.appendChild(el('p', 'preview-empty', message));
    previewState.key = '';
    previewState.count = 0;
    if (els.previewCount) els.previewCount.textContent = '正在准备…';
    if (els.printCount) els.printCount.textContent = '打印预览：正在准备…';
    if (els.previewInfo) els.previewInfo.textContent = '预览即打印页数 · A4 纵向';
  }

  function showPreviewEmpty(message) {
    clearNode(els.papers);
    els.papers.appendChild(el('p', 'preview-empty', message));
    previewState.key = '';
    previewState.count = 0;
    setPreviewCount(0, []);
    if (els.previewInfo) els.previewInfo.textContent = '预览即打印页数 · A4 纵向';
  }

  function renderPrintPages(items, missing, key) {
    clearNode(els.papers);
    var total = items.length;
    items.forEach(function (item, i) {
      var wrap = el('div', 'paper-wrap');
      wrap.appendChild(buildPrintPage(item.ch, item.data, i + 1, total));
      els.papers.appendChild(wrap);
    });
    previewState.key = key;
    previewState.count = total;
    setPreviewCount(total, missing);
    if (els.previewInfo) {
      els.previewInfo.textContent = '预览即打印页数 · A4 纵向 · ' +
        (state.printScope === 'all' ? '每个字一页' : '当前字一张');
    }
    try { els.papers.scrollLeft = 0; } catch (e) { }
  }

  function refreshPrintPreview() {
    var scope = state.printScope;
    var seq = ++previewSeq;
    if (scope === 'one') {
      var key = 'one:' + state.ch;
      if (!state.data) {
        if (state.mode === 'loading') showPreviewLoading('正在准备「' + state.ch + '」的打印页…');
        else showPreviewEmpty('当前字还没有笔顺数据，取到后就能生成打印页。');
        return Promise.resolve(0);
      }
      var one = [{ ch: state.ch, data: state.data }];
      renderPrintPages(one, [], key);
      return Promise.resolve(1);
    }

    showPreviewLoading('正在准备这 16 个字的打印页…');
    var chars = BUILTIN_CHARS.slice(0);
    return Promise.all(chars.map(function (ch) {
      return loadChar(ch);
    })).then(function (list) {
      if (seq !== previewSeq) return 0;
      var items = [];
      var missing = [];
      chars.forEach(function (ch, i) {
        if (list[i] && list[i].strokes) items.push({ ch: ch, data: list[i] });
        else missing.push(ch);
      });
      if (!items.length) {
        showPreviewEmpty('这 16 个字现在都取不到笔顺，网络恢复后会自动重试。');
        return 0;
      }
      renderPrintPages(items, missing, 'all');
      return items.length;
    });
  }

  function handlePrint() {
    var scope = state.printScope;
    var key = scope === 'all' ? 'all' : 'one:' + state.ch;
    if (scope === 'one' && !state.data) {
      setStatus('「' + state.ch + '」还没有笔顺，先联网取一次');
      setFeedback('这个字现在打印不了：先联网取到笔顺，再点「打印笔顺纸」。', 'is-bad');
      return;
    }
    if (previewState.key === key && previewState.count > 0) {
      setStatus('打印预览：共 ' + previewState.count + ' 页');
      root.print();
      return;
    }

    var chAt = state.ch;
    setStatus('正在准备打印页…');
    refreshPrintPreview().then(function (count) {
      if (scope !== state.printScope) return;
      if (scope === 'one' && state.ch !== chAt) return;
      if (!count) {
        setStatus('没有可打印的笔顺页');
        return;
      }
      setStatus('正在打开打印：共 ' + count + ' 页');
      root.setTimeout(function () {
        if (scope !== state.printScope) return;
        if (scope === 'one' && state.ch !== chAt) return;
        root.print();
      }, 120);
    });
  }

  /* ---------------- 控件绑定 / 启动 ---------------- */
  function onCharInput() {
    var ch = normalizeChar(els.charInput.value);
    if (!ch) return;
    if (ch === state.ch && (state.data || state.mode === 'loading')) return;
    selectChar(ch, true);
  }

  function applyBoardSize() {
    var value = parseInt(els.sizeRange.value, 10);
    if (!(value >= 300 && value <= 760)) value = 600;
    document.documentElement.style.setProperty('--board-max', value + 'px');
    els.sizeVal.textContent = value + ' px';
  }

  function bindEvents() {
    els.demoBtn.addEventListener('click', onDemoClick);
    els.printBtn.addEventListener('click', handlePrint);
    els.lookBtn.addEventListener('click', flashGuide);
    els.resetBtn.addEventListener('click', restartCurrent);
    els.nextBtn.addEventListener('click', nextChar);
    els.againBtn.addEventListener('click', restartCurrent);
    els.charInput.addEventListener('input', onCharInput);
    els.charInput.addEventListener('compositionend', onCharInput);

    els.showNumbers.addEventListener('change', function () {
      state.nums = !!els.showNumbers.checked;
      renderBoard();
    });
    els.showGuide.addEventListener('change', function () {
      state.guide = !!els.showGuide.checked;
      if (!state.guide) stopFlash();
      renderBoard();
    });
    els.sizeRange.addEventListener('input', applyBoardSize);

    els.scopeOne.addEventListener('change', function () {
      if (!this.checked) return;
      state.printScope = 'one';
      previewState.key = '';
      refreshPrintPreview();
    });
    els.scopeAll.addEventListener('change', function () {
      if (!this.checked) return;
      state.printScope = 'all';
      previewState.key = '';
      refreshPrintPreview();
    });

    root.addEventListener('blur', onWindowBlur);
    root.addEventListener('online', function () {
      if (state.mode === 'error' && state.ch) {
        charRetryLeft = 2;
        selectChar(state.ch, true);
      }
    });
    root.setInterval(function () {
      if (state.data && state.mode === 'trace' && state.startedAt) {
        els.elapsed.textContent = formatDuration(Date.now() - state.startedAt);
      }
    }, 1000);
  }

  function init() {
    els = {
      status: $('#status'),
      demoBtn: $('#demoBtn'),
      printBtn: $('#print'),
      charInput: $('#charInput'),
      chips: $('#chips'),
      unitChips: $('#tbChars'),
      loadError: $('#loadError'),
      showNumbers: $('#showNumbers'),
      showGuide: $('#showGuide'),
      sizeRange: $('#sizeRange'),
      sizeVal: $('#sizeVal'),
      scopeOne: $('#scopeOne'),
      scopeAll: $('#scopeAll'),
      printCount: $('#printCount'),
      previewInfo: $('#previewInfo'),
      previewCount: $('#previewCount'),
      papers: $('#papers'),
      currentChar: $('#currentChar'),
      charMeta: $('#charMeta'),
      strokeNo: $('#strokeNo'),
      strokeTotal: $('#strokeTotal'),
      elapsed: $('#elapsed'),
      errorCount: $('#errorCount'),
      donePanel: $('#donePanel'),
      doneTime: $('#doneTime'),
      doneErrors: $('#doneErrors'),
      nextBtn: $('#nextBtn'),
      againBtn: $('#againBtn'),
      feedback: $('#feedback'),
      lookBtn: $('#lookBtn'),
      resetBtn: $('#resetBtn'),
      board: $('#board')
    };

    state.nums = !!els.showNumbers.checked;
    state.guide = !!els.showGuide.checked;
    state.printScope = els.scopeAll.checked ? 'all' : 'one';

    makeChips();
    setupBoard();
    bindEvents();
    applyBoardSize();

    var initial = readCharQuery() || '一';
    els.charInput.value = initial;
    selectChar(initial, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
