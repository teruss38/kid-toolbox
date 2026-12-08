/* 识字卡 / 听写卡 —— 纯原生 JS：无框架、无网络请求，生字只在本机浏览器处理。
   全部用 var / function / IIFE（ES5 写法），双击 file:// 也能直接用。 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 常量：与 index.html 的 mm 尺寸一一对应，改一处要同步改另一处
   * ------------------------------------------------------------------ */
  var SVGNS = 'http://www.w3.org/2000/svg';
  var MM = 96 / 25.4;                 /* 1mm ≈ 3.78 CSS px */
  var PAGE_W = 210;                   /* A4 宽 */
  var PAGE_BUDGET = 272;              /* 实际使用的正文高度（@page 内容区 273mm，留 1mm 余量） */
  var CARD_HEAD = 8;                  /* .sheet-head 高 */
  var HEAD_GAP = 3;                   /* .sheet-head 下边距 */
  var CARD_AREA = PAGE_BUDGET - CARD_HEAD - HEAD_GAP;   /* 261mm */
  var CARD_W = 93;                    /* 186mm / 2 列 */
  var CARD_PAD_Y = 2.5;               /* .kcard 上下内边距 */
  var CARD_PAD_X = 3;                 /* .kcard 左右内边距 */
  var CPY_H = 6.8;                    /* .cpinyin 行高 */
  var CPY_GAP = 1.4;                  /* .cpinyin 下边距 */
  var WORDS_H = 10.6;                  /* .cwords 行高 */
  var WORDS_GAP = 1.2;
  var STRIP_H = 8.8;
  var STRIP_MIN_CELL = 19;
  /* 笔画数据下载源：jsdelivr 主站在国内经常连不上，自动按顺序换镜像 */
  var STROKE_CDNS = [
    'https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0.1/',
    'https://unpkg.com/hanzi-writer-data@2.0.1/',
    'https://gcore.jsdelivr.net/npm/hanzi-writer-data@2.0.1/'
  ];
  var DICT_HEAD = 12;                 /* 有姓名/日期/得分时 .dhead 高 */
  var DICT_HEAD_PLAIN = 8;            /* 不显示表格线时 .dhead 高 */
  var DICT_GAP = 3;                   /* .dhead 下边距 */
  var DICT_ROW_PAD = 1.6;             /* 听写行高度扣除的上下留白 */
  var DICT_CELL_MAX = 26;
  var DICT_ROOM_W = 186 - 7 - 38;      /* 去掉序号和拼音列后，留给格子的宽度 */
  var DICT_CELL_GAP = 2.6;             /* .dcells 的列间距 */
  var DICT_CELLS = [2, 3, 4, 5, 6, 8, 10, 12];             /* 田字格再大也没必要 */
  var DEMO_FALLBACK = '一二三上口耳目手日火田禾六七八十';

  var cfg = {
    raw: '', chars: '', mode: 'card',
    per: 8, grid: 'tian', py: 1, words: 1, strokes: 0, strip: 1,
    rows: 15, cells: 4, dpy: 1, dhead: 1
  };

  var preview = null, charsInput = null, statusEl = null, countEl = null;
  var cardOpts = null, dictOpts = null;
  var inputTimer = null;

  var PY = { loading: false, failed: false, loaded: !!window.PINYIN };

  /* ------------------------------------------------------------------ *
   * DOM 小工具：不拼 HTML 字符串，用户输入一律走 textContent
   * ------------------------------------------------------------------ */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function svgTag(tag) { return document.createElementNS(SVGNS, tag); }
  function has(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }
  function num(v) { return String(Math.round(v * 1000) / 1000); }
  function clearNode(n) {
    while (n.firstChild) n.removeChild(n.firstChild);
  }

  /* ------------------------------------------------------------------ *
   * 生字清洗 / 拼音
   * ------------------------------------------------------------------ */
  function sanitize(s) {
    s = (s == null) ? '' : String(s);
    var out = [], seen = {}, i, code, c;
    for (i = 0; i < s.length; i++) {
      code = s.charCodeAt(i);
      if (code < 0x4e00 || code > 0x9fa5) continue;   /* 只留常用汉字 */
      c = s.charAt(i);
      if (!has(seen, c)) { seen[c] = 1; out.push(c); }
    }
    return out.join('');
  }
  function splitChars(s) { return s ? s.split('') : []; }

  function demoChars() {
    var out = [], seen = {}, k, code;
    if (window.LESSON) {
      for (k in window.LESSON) {
        if (!has(window.LESSON, k) || k.length !== 1) continue;
        code = k.charCodeAt(0);
        if (code < 0x4e00 || code > 0x9fa5) continue;
        if (!has(seen, k)) { seen[k] = 1; out.push(k); }
      }
    }
    return out.length ? out.join('') : DEMO_FALLBACK;
  }

  function firstPy(v) {
    if (!v) return '';
    if (Object.prototype.toString.call(v) === '[object Array]') {
      return v.length ? String(v[0]) : '';
    }
    return String(v);
  }
  function pinyinOf(ch) {
    var info = (window.LESSON && has(window.LESSON, ch)) ? window.LESSON[ch] : null;
    if (info && info.py) return firstPy(info.py);
    if (window.PINYIN && has(window.PINYIN, ch)) return firstPy(window.PINYIN[ch]);
    return '';
  }
  function pinyinWanted() {
    if (cfg.mode === 'card') return !!(cfg.py || cfg.words);
    return !!cfg.dpy;
  }

  /* 拼音表很大，默认不加载；遇到本课 16 字以外的字再按需注入本地脚本。 */
  function loadPinyin() {
    if (PY.loading || window.PINYIN) {
      if (window.PINYIN && !PY.loaded) PY.loaded = true;
      return;
    }
    if (PY.failed) return;
    PY.loading = true;
    var s = document.createElement('script');
    s.src = '../data/pinyin.js';
    s.async = true;
    s.onload = function () {
      PY.loading = false;
      PY.loaded = !!window.PINYIN;
      if (!PY.loaded) PY.failed = true;
      render();
    };
    s.onerror = function () {
      PY.loading = false;
      PY.failed = true;
      render();
    };
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------------ *
   * 读 / 写地址栏（手机分享用；file:// 下个别浏览器不让改，失败就只在本页生效）
   * ------------------------------------------------------------------ */
  function readURL() {
    cfg.raw = demoChars();
    cfg.chars = cfg.raw;
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }

    if (q.has('chars')) {
      cfg.chars = sanitize(q.get('chars'));
      cfg.raw = cfg.chars;
    }
    var mode = q.get('mode');
    if (mode === 'dict' || mode === 'card') cfg.mode = mode;

    var per = parseInt(q.get('per'), 10);
    if (per === 6 || per === 8 || per === 12) cfg.per = per;

    if (q.get('grid') === 'mi') cfg.grid = 'mi';
    else if (q.get('grid') === 'tian') cfg.grid = 'tian';

    if (q.has('py')) cfg.py = q.get('py') === '0' ? 0 : 1;
    if (q.has('words')) cfg.words = q.get('words') === '0' ? 0 : 1;
    if (q.has('strokes')) cfg.strokes = q.get('strokes') === '0' ? 0 : 1;
    if (q.has('strip')) cfg.strip = q.get('strip') === '0' ? 0 : 1;

    var rows = parseInt(q.get('rows'), 10);
    if (rows === 10 || rows === 15 || rows === 20) cfg.rows = rows;
    var cells = parseInt(q.get('cells'), 10);
    if (DICT_CELLS.indexOf(cells) >= 0) cfg.cells = cells;
    if (q.has('dpy')) cfg.dpy = q.get('dpy') === '0' ? 0 : 1;
    if (q.has('head')) cfg.dhead = q.get('head') === '0' ? 0 : 1;
  }

  function writeURL() {
    if (typeof URLSearchParams === 'undefined') return;
    try {
      var q = new URLSearchParams();
      q.set('chars', cfg.chars);
      q.set('mode', cfg.mode);
      if (cfg.mode === 'card') {
        q.set('per', String(cfg.per));
        q.set('grid', cfg.grid);
        q.set('py', cfg.py ? '1' : '0');
        q.set('words', cfg.words ? '1' : '0');
        q.set('strokes', cfg.strokes ? '1' : '0');
    q.set('strip', cfg.strip ? '1' : '0');
      } else {
        q.set('rows', String(cfg.rows));
        q.set('cells', String(cfg.cells));
        q.set('dpy', cfg.dpy ? '1' : '0');
        q.set('head', cfg.dhead ? '1' : '0');
      }
      /* 教材来源的 grade/term/book/unit 由页面上的教材面板写入：原样保留，
         别在改设置时被冲掉（分享链接才能带着面板状态） */
      try {
        var oldQ = new URLSearchParams(location.search);
        ['grade', 'term', 'book', 'unit'].forEach(function (k) {
          var v = oldQ.get(k);
          if (v != null) q.set(k, v);
        });
      } catch (e) { /* 读不了旧地址就算了 */ }
      history.replaceState(null, '', location.pathname + '?' + q.toString());
    } catch (e) { /* file:// 下可能被拒绝，不影响页面功能 */ }
  }

  /* ------------------------------------------------------------------ *
   * 田字格 / 米字格（画法沿用 tianzige/app.js 的 grid 数学，线宽按实际格子换算）
   * ------------------------------------------------------------------ */
  function gridSVG(cellMM, mi) {
    var s = svgTag('svg');
    s.setAttribute('viewBox', '0 0 1024 1024');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');

    /* 让外框在纸上始终约 0.34mm 粗，不随格子大小变粗变细 */
    var w = 0.34 * 1024 / cellMM;
    w = Math.max(5, Math.min(40, w));

    var rect = svgTag('rect');
    rect.setAttribute('x', num(w / 2));
    rect.setAttribute('y', num(w / 2));
    rect.setAttribute('width', num(1024 - w));
    rect.setAttribute('height', num(1024 - w));
    rect.setAttribute('fill', 'none');
    rect.setAttribute('stroke', '#d98b8b');
    rect.setAttribute('stroke-width', num(w));
    s.appendChild(rect);

    var lines = [[512, 0, 512, 1024], [0, 512, 1024, 512]];
    if (mi) {
      lines.push([0, 0, 1024, 1024]);
      lines.push([1024, 0, 0, 1024]);
    }
    lines.forEach(function (a) {
      var l = svgTag('line');
      l.setAttribute('x1', num(a[0]));
      l.setAttribute('y1', num(a[1]));
      l.setAttribute('x2', num(a[2]));
      l.setAttribute('y2', num(a[3]));
      l.setAttribute('stroke', '#eccac8');
      l.setAttribute('stroke-width', num(w * 0.68));
      l.setAttribute('stroke-dasharray', num(w * 2.1) + ' ' + num(w * 1.5));
      s.appendChild(l);
    });

    return s;
  }

  /* ------------------------------------------------------------------ *
   * 排版计算
   * ------------------------------------------------------------------ */
  function cardMetrics(per) {
    var rows = per / 2;
    var cardH = CARD_AREA / rows;
    var fixed = CARD_PAD_Y * 2;                 /* 上下内边距 */
    if (cfg.py) fixed += CPY_H + CPY_GAP;       /* 拼音行 + 下间距 */
    if (cfg.words) fixed += WORDS_H + WORDS_GAP;/* 组词行 + 上间距 */
    var strip = !!(cfg.strip && (cardH - fixed - STRIP_H) >= STRIP_MIN_CELL);
    if (strip) fixed += STRIP_H;
    var cell = Math.min(CARD_W - CARD_PAD_X * 2, cardH - fixed);
    cell = Math.max(6, cell);
    return { rows: rows, cardH: cardH, cell: cell, strip: strip };
  }

  function dictMetrics() {
    var headH = cfg.dhead ? DICT_HEAD : DICT_HEAD_PLAIN;
    var rowsH = PAGE_BUDGET - headH - DICT_GAP;
    var rowH = rowsH / cfg.rows;
    var byW = (DICT_ROOM_W - DICT_CELL_GAP * (cfg.cells - 1)) / cfg.cells;
    var cell = Math.min(DICT_CELL_MAX, rowH - DICT_ROW_PAD, byW);
    cell = Math.max(7, cell);
    return { headH: headH, rowsH: rowsH, rowH: rowH, cell: cell };
  }

  /* ------------------------------------------------------------------ *
   * 识字卡
   * ------------------------------------------------------------------ */
  var STROKE = {};
  var STROKE_TRIED = {};
  var STROKE_FAIL = {};
  var SVGNS2 = 'http://www.w3.org/2000/svg';

  function fetchStrokeJSON(ch) {
    var i = 0;
    function next() {
      if (i >= STROKE_CDNS.length) return Promise.reject(new Error('all stroke sources failed'));
      var url = STROKE_CDNS[i++] + encodeURIComponent(ch) + '.json';
      return Promise.resolve().then(function () { return fetch(url); }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).catch(next);
    }
    return next();
  }

  function cachedStroke(ch) {
    try {
      var v = localStorage.getItem('shz_' + ch);
      if (!v) return null;
      var d = JSON.parse(v);
      return (d && d.s && d.s.length) ? d : null;
    } catch (e) { return null; }
  }
  function strokeOf(ch) {
    if (STROKE[ch]) return STROKE[ch];
    if (window.HANZI && window.HANZI[ch] && window.HANZI[ch].s) {
      return (STROKE[ch] = { s: window.HANZI[ch].s, m: window.HANZI[ch].m || [] });
    }
    var c = cachedStroke(ch);
    if (c) return (STROKE[ch] = c);
    return null;
  }
  function fetchStrokes(chars) {
    var need = [];
    chars.forEach(function (ch) {
      if (!ch || strokeOf(ch) || STROKE_TRIED[ch]) return;
      if (STROKE_FAIL[ch] && Date.now() - STROKE_FAIL[ch] < 20000) return;   /* 失败不常驻，20 秒后自动再试 */
      STROKE_TRIED[ch] = 1;
      need.push(ch);
    });
    if (!need.length) return;
    Promise.all(need.map(function (ch) {
      return fetchStrokeJSON(ch)
        .then(function (d) {
          if (!d || !d.strokes || !d.strokes.length) throw new Error('bad stroke data');
          var o = { s: d.strokes, m: d.medians || [] };
          STROKE[ch] = o;
          delete STROKE_FAIL[ch];
          try { localStorage.setItem('shz_' + ch, JSON.stringify(o)); } catch (e) { }
        })
        .catch(function () { STROKE_FAIL[ch] = Date.now(); })
        .then(function () { delete STROKE_TRIED[ch]; });
    })).then(function () { render(); });
  }

  /* 网一恢复就自动重试没下到的笔画，不用用户手动刷新 */
  window.addEventListener('online', function () {
    STROKE_FAIL = {};
    render();
  });

  function stripBox(ch) {
    var data = strokeOf(ch);
    var n = data ? data.s.length : 0;
    var wrap = el('div', 'cstrip');
    if (!n) return wrap;
    var avail = CARD_W - CARD_PAD_X * 2;
    var size = Math.min(7.8, (avail - (n - 1) * 0.8) / n);
    for (var i = 1; i <= n; i++) {
      var svg = document.createElementNS(SVGNS2, 'svg');
      svg.setAttribute('viewBox', '0 0 1024 1024');
      svg.setAttribute('width', size.toFixed(2) + 'mm');
      svg.setAttribute('height', size.toFixed(2) + 'mm');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('class', 'sq');
      /* 笔画数据的 y 轴朝上（基线 900），和字帖用同一套翻转 */
      var g = document.createElementNS(SVGNS2, 'g');
      g.setAttribute('transform', 'translate(0,900) scale(1,-1)');
      for (var k = 0; k < i; k++) {
        var path = document.createElementNS(SVGNS2, 'path');
        path.setAttribute('d', data.s[k]);
        path.setAttribute('fill', k === i - 1 ? '#c62828' : '#cfcfcf');
        g.appendChild(path);
      }
      svg.appendChild(g);
      wrap.appendChild(svg);
    }
    return wrap;
  }

  /* 组词：每个字上面标拼音；和卡片同一个字的那一格（含拼音）标红 */
  function wordsRuby(words, target) {
    var wrap = el('div', 'cwords');
    words.forEach(function (w, wi) {
      if (wi) wrap.appendChild(el('span', 'wsep', '\u3001'));
      var word = el('span', 'wword');
      String(w).split('').forEach(function (c) {
        var cell = el('span', 'wchar');
        var py = el('i', 'wp', pinyinOf(c) || '\u00a0');
        py.setAttribute('lang', 'zh-Latn-pinyin');
        var hz = el('b', 'wh', c);
        hz.setAttribute('lang', 'zh-Hans');
        if (c === target) { py.className = 'wp on'; hz.className = 'wh on'; }
        cell.appendChild(py);
        cell.appendChild(hz);
        word.appendChild(cell);
      });
      wrap.appendChild(word);
    });
    return wrap;
  }

  function buildCard(ch, cell, useStrip) {
    var card = el('div', 'kcard');
    var info = (window.LESSON && has(window.LESSON, ch)) ? window.LESSON[ch] : null;

    if (cfg.py) {
      var py = pinyinOf(ch);
      var p = el('div', 'cpinyin', py || '\u00a0');
      p.setAttribute('lang', 'zh-Latn-pinyin');
      card.appendChild(p);
    }

    var box = el('div', 'cgrid');
    box.appendChild(gridSVG(cell, cfg.grid === 'mi'));
    var big = el('span', 'cchar', ch);
    big.setAttribute('lang', 'zh-Hans');
    box.appendChild(big);
    card.appendChild(box);

    if (useStrip) card.appendChild(stripBox(ch));

    if (cfg.words) {
      var words = (info && info.words && info.words.length) ? info.words : [];
      if (words.length) {
        card.appendChild(wordsRuby(words, ch));
      } else {
        card.appendChild(el('div', 'cwords'));
      }
    }
    if (cfg.strokes && info && info.strokes && info.strokes.length) {
      card.appendChild(el('span', 'cstroke', info.strokes.length + ' 画'));
    }
    return card;
  }

  function addCuts(cards, usedRows, cardH, count) {
    if (count > 1) cards.appendChild(el('span', 'cut cut-v'));
    for (var k = 1; k < usedRows; k++) {
      var h = el('span', 'cut cut-h');
      h.style.top = (k * cardH).toFixed(3) + 'mm';
      cards.appendChild(h);
    }
  }

  function renderCards(chars) {
    var m = cardMetrics(cfg.per);
    var total = Math.ceil(chars.length / cfg.per);
    var i;

    for (i = 0; i < total; i++) {
      var slice = chars.slice(i * cfg.per, (i + 1) * cfg.per);
      var slot = el('div', 'page-slot');
      var page = el('div', 'page');
      var head = el('div', 'sheet-head');
      head.appendChild(el('span', 'sh-title', '识字卡'));
      head.appendChild(el('span', 'sh-meta',
        '第 ' + (i + 1) + ' / ' + total + ' 页 · ' + (cfg.grid === 'mi' ? '米字格' : '田字格')));
      page.appendChild(head);

      var cards = el('div', 'cards');
      var usedRows = Math.ceil(slice.length / 2);
      cards.style.setProperty('--cardh', m.cardH.toFixed(3) + 'mm');
      cards.style.setProperty('--ccell', m.cell.toFixed(3) + 'mm');
      cards.style.setProperty('--cfont', (m.cell * 0.78).toFixed(3) + 'mm');
      cards.style.height = (usedRows * m.cardH).toFixed(3) + 'mm';

      slice.forEach(function (ch) { cards.appendChild(buildCard(ch, m.cell, m.strip)); });
      addCuts(cards, usedRows, m.cardH, slice.length);

      page.appendChild(cards);
      slot.appendChild(page);
      preview.appendChild(slot);
    }
    if (m.strip) fetchStrokes(chars);
    return total;
  }

  /* ------------------------------------------------------------------ *
   * 听写卡
   * ------------------------------------------------------------------ */
  function dictFields() {
    var fields = el('div', 'dfields');
    ['姓名', '日期'].forEach(function (label) {
      var sp = el('span');
      sp.appendChild(document.createTextNode(label));
      sp.appendChild(el('i'));
      fields.appendChild(sp);
    });
    var score = el('span', 'score');
    score.appendChild(document.createTextNode('得分'));
    score.appendChild(el('i'));
    fields.appendChild(score);
    return fields;
  }

  function renderDict(chars) {
    var m = dictMetrics();
    var total = Math.ceil(chars.length / cfg.rows);
    var i, k;

    for (i = 0; i < total; i++) {
      var slice = chars.slice(i * cfg.rows, (i + 1) * cfg.rows);
      var slot = el('div', 'page-slot');
      var page = el('div', 'page');
      var head = el('div', 'dhead' + (cfg.dhead ? '' : ' no-fields'));

      var title = el('div', 'dtitle', '听写练习');
      title.appendChild(el('span', 'dpage', '第 ' + (i + 1) + ' / ' + total + ' 页'));
      head.appendChild(title);
      if (cfg.dhead) head.appendChild(dictFields());
      page.appendChild(head);

      var rowsWrap = el('div', 'drows');
      page.style.setProperty('--rowh', m.rowH.toFixed(4) + 'mm');
      page.style.setProperty('--dcell', m.cell.toFixed(3) + 'mm');
      rowsWrap.style.height = m.rowsH.toFixed(3) + 'mm';

      for (k = 0; k < cfg.rows; k++) {
        var ch = slice[k] || '';
        var row = el('div', 'drow');
        row.appendChild(el('span', 'dno', String(i * cfg.rows + k + 1)));

        if (cfg.dpy) {
          var py = ch ? pinyinOf(ch) : '';
          var p = el('span', 'dpy', py || '\u00a0');
          p.setAttribute('lang', 'zh-Latn-pinyin');
          row.appendChild(p);
        }

        var cells = el('div', 'dcells');
        for (var c = 0; c < cfg.cells; c++) {
          var box = el('div', 'dcell');
          box.appendChild(gridSVG(m.cell, false));
          cells.appendChild(box);
        }
        row.appendChild(cells);
        rowsWrap.appendChild(row);
      }

      page.appendChild(rowsWrap);
      slot.appendChild(page);
      preview.appendChild(slot);
    }
    return total;
  }

  /* ------------------------------------------------------------------ *
   * 状态 / 空状态 / 预览缩放
   * ------------------------------------------------------------------ */
  function updateStatus(pages) {
    var n = splitChars(cfg.chars).length;
    if (!n) {
      statusEl.textContent = '先粘贴生字，或点「填入课文示例」';
      countEl.textContent = 'A4 纵向 · 预览即打印';
      return;
    }
    var missingPy = false, i;
    if (pinyinWanted()) {
      var list = splitChars(cfg.chars);
      for (i = 0; i < list.length; i++) {
        if (!pinyinOf(list[i])) { missingPy = true; break; }
      }
    }
    var note = (PY.failed && missingPy) ? ' · 拼音表未加载，其他字暂无拼音' : '';
    if (cfg.mode === 'card') {
      statusEl.textContent = '共 ' + n + ' 字 · 识字卡 ' + pages + ' 页 · 每页 ' + cfg.per + ' 张' + note;
      countEl.textContent = '每页 ' + cfg.per + ' 张（2 列 × ' + (cfg.per / 2) + ' 行）· '
        + (cfg.grid === 'mi' ? '米字格' : '田字格') + ' · A4';
    } else {
      statusEl.textContent = '共 ' + n + ' 字 · 听写卡 ' + pages + ' 页 · 每页 ' + cfg.rows + ' 行' + note;
      countEl.textContent = '每字 ' + cfg.cells + ' 格 · ' + (cfg.dpy ? '带拼音提示' : '无拼音提示') + ' · A4';
    }
  }

  function emptyState() {
    var d = el('div', 'empty');
    d.appendChild(el('b', '', '还没有生字'));
    d.appendChild(document.createElement('br'));
    d.appendChild(document.createTextNode('在左侧粘贴课文生字，或点「填入课文示例」。'));
    return d;
  }

  function fit() {
    var stage = $('.stage');
    if (!stage) return;
    var avail = stage.clientWidth - 24;
    var s = avail > 0 ? Math.min(1, avail / (PAGE_W * MM)) : 1;
    document.documentElement.style.setProperty('--fit', s.toFixed(4));
  }

  /* ------------------------------------------------------------------ *
   * 主渲染
   * ------------------------------------------------------------------ */
  function render() {
    var chars = splitChars(cfg.chars);
    var needPy = false, i;
    if (pinyinWanted()) {
      var look = chars.slice();
      if (cfg.mode === 'card' && cfg.words) {
        chars.forEach(function (ch) {
          var wi = (window.LESSON && window.LESSON[ch]) ? window.LESSON[ch].words : null;
          if (!wi) return;
          wi.forEach(function (w) {
            String(w).split('').forEach(function (c) { look.push(c); });
          });
        });
      }
      for (i = 0; i < look.length; i++) {
        if (!pinyinOf(look[i])) { needPy = true; break; }
      }
    }
    if (needPy && !window.PINYIN && !PY.loading && !PY.failed) loadPinyin();

    clearNode(preview);
    if (!chars.length) {
      preview.appendChild(emptyState());
      updateStatus(0);
      fit();
      return;
    }
    var pages = (cfg.mode === 'card') ? renderCards(chars) : renderDict(chars);
    updateStatus(pages);
    fit();
  }

  /* ------------------------------------------------------------------ *
   * 控件同步 / 事件
   * ------------------------------------------------------------------ */
  function syncUI() {
    var i, b;
    var modeBtns = $$('.modebar button[data-mode]');
    for (i = 0; i < modeBtns.length; i++) {
      b = modeBtns[i];
      var on = b.getAttribute('data-mode') === cfg.mode;
      if (on) b.classList.add('on'); else b.classList.remove('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    var perBtns = $$('#cardOpts button[data-per]');
    for (i = 0; i < perBtns.length; i++) {
      b = perBtns[i];
      on = parseInt(b.getAttribute('data-per'), 10) === cfg.per;
      if (on) b.classList.add('on'); else b.classList.remove('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var gridBtns = $$('#cardOpts button[data-grid]');
    for (i = 0; i < gridBtns.length; i++) {
      b = gridBtns[i];
      on = b.getAttribute('data-grid') === cfg.grid;
      if (on) b.classList.add('on'); else b.classList.remove('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var rowBtns = $$('#dictOpts button[data-rows]');
    for (i = 0; i < rowBtns.length; i++) {
      b = rowBtns[i];
      on = parseInt(b.getAttribute('data-rows'), 10) === cfg.rows;
      if (on) b.classList.add('on'); else b.classList.remove('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var cellBtns = $$('#dictOpts button[data-cells]');
    for (i = 0; i < cellBtns.length; i++) {
      b = cellBtns[i];
      on = parseInt(b.getAttribute('data-cells'), 10) === cfg.cells;
      if (on) b.classList.add('on'); else b.classList.remove('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    $('#py').checked = !!cfg.py;
    $('#words').checked = !!cfg.words;
    $('#strokes').checked = !!cfg.strokes;
    $('#strip').checked = !!cfg.strip;
    $('#dpy').checked = !!cfg.dpy;
    $('#dhead').checked = !!cfg.dhead;
    cardOpts.hidden = cfg.mode !== 'card';
    dictOpts.hidden = cfg.mode !== 'dict';
  }

  function setChars(s) {
    var clean = sanitize(s);
    cfg.raw = clean;
    cfg.chars = clean;
    charsInput.value = clean;
    clearTimeout(inputTimer);
    writeURL();
    syncUI();
    render();
  }

  function onCharsInput() {
    cfg.raw = charsInput.value;
    cfg.chars = sanitize(cfg.raw);
    writeURL();
    clearTimeout(inputTimer);
    inputTimer = setTimeout(function () {
      syncUI();
      render();
    }, 140);
  }

  function normalizeChars() {
    var clean = sanitize(charsInput.value);
    if (clean === charsInput.value && clean === cfg.chars) return;
    cfg.raw = clean;
    cfg.chars = clean;
    charsInput.value = clean;
    clearTimeout(inputTimer);
    writeURL();
    syncUI();
    render();
  }

  function setMode(m) {
    if (m !== 'card' && m !== 'dict') return;
    if (cfg.mode === m) return;
    cfg.mode = m;
    writeURL();
    syncUI();
    render();
  }

  function setNum(key, value, allowed) {
    if (allowed.indexOf(value) < 0) return;
    cfg[key] = value;
    writeURL();
    syncUI();
    render();
  }

  function setBool(key, checked) {
    cfg[key] = checked ? 1 : 0;
    writeURL();
    syncUI();
    render();
  }

  function copyLink() {
    var btn = $('#copy');
    var old = '复制分享链接';
    var done = function () {
      btn.textContent = '✓ 已复制';
      setTimeout(function () { btn.textContent = old; }, 1500);
    };
    var fallback = function () {
      window.prompt('复制这个链接：', location.href);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(location.href).then(done, fallback);
        return;
      } catch (e) { /* 落到 prompt */ }
    }
    fallback();
  }

  function bind() {
    preview = $('#preview');
    charsInput = $('#chars');
    statusEl = $('#status');
    countEl = $('#count');
    cardOpts = $('#cardOpts');
    dictOpts = $('#dictOpts');

    charsInput.value = cfg.raw;
    charsInput.addEventListener('input', onCharsInput);
    charsInput.addEventListener('blur', normalizeChars);
    $('#demo').addEventListener('click', function () { setChars(demoChars()); });
    $('#clear').addEventListener('click', function () { setChars(''); });
    $('#print').addEventListener('click', function () { window.print(); });
    $('#copy').addEventListener('click', copyLink);

    $$('.modebar button[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
    });
    $$('#cardOpts button[data-per]').forEach(function (b) {
      b.addEventListener('click', function () {
        setNum('per', parseInt(b.getAttribute('data-per'), 10), [6, 8, 12]);
      });
    });
    $$('#cardOpts button[data-grid]').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.grid = b.getAttribute('data-grid') === 'mi' ? 'mi' : 'tian';
        writeURL();
        syncUI();
        render();
      });
    });
    $$('#dictOpts button[data-rows]').forEach(function (b) {
      b.addEventListener('click', function () {
        setNum('rows', parseInt(b.getAttribute('data-rows'), 10), [10, 15, 20]);
      });
    });
    $$('#dictOpts button[data-cells]').forEach(function (b) {
      b.addEventListener('click', function () {
        setNum('cells', parseInt(b.getAttribute('data-cells'), 10), DICT_CELLS);
      });
    });

    [['py', 'py'], ['words', 'words'], ['strokes', 'strokes'], ['strip', 'strip'], ['dpy', 'dpy'], ['dhead', 'dhead']]
      .forEach(function (pair) {
        var input = $('#' + pair[0]);
        input.addEventListener('change', function () { setBool(pair[1], input.checked); });
      });

    window.addEventListener('resize', fit);
  }

  /* ------------------------------------------------------------------ *
   * 启动
   * ------------------------------------------------------------------ */
  readURL();
  bind();
  syncUI();
  render();
})();
