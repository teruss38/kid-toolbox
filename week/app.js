/* 一周练习包 — 英语 / 语文 / 数学，一次生成周一到周五 5 页 A4 练习
   ------------------------------------------------------------------
   纯原生 JS，无框架、无后端；词表和设置只存在本机 localStorage。
   英语：抄写 / 默写 / 听写 / 补全 / 自测（沿用原来的四线三格）
   语文：描红 / 临写 / 看拼音写 / 听写 / 自测（田字格，拼音表按需加载）
   数学：口算 A / 口算 B / 混合口算 / 竖式（或乘除口算）/ 自测（seed 可复现）

   node 下（typeof document === 'undefined'）只导出纯逻辑，方便跑范围断言。
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  /* ================================================================
   * 常量
   * ================================================================ */
  var MAX_WORDS = 20;
  var MAX_ZH = 8;
  var KEY_EN = 'kt.week.words.v1';
  var KEY_ZH = 'kt.week.zh.v1';
  var KEY_MATH = 'kt.week.math.v1';
  var GRID_H = 9;          /* 四线三格总高 mm（和教材本一致） */
  var CELL_W = 30;         /* 英语每格宽 mm */
  var SVGNS = 'http://www.w3.org/2000/svg';

  var DEFAULT_EN = 'family\nparent\nmother\nfather\nbrother\nsister';
  var DEFAULT_ZH = '天\n地\n人\n你\n我\n他\n日\n月\n水\n火';

  /* 语文版面：10 行 × 24mm；每行 5 个 22mm 田字格 */
  var ZH = { rows: 8, cells: 5, cell: 20, rowH: 22, headH: 7, footH: 5, contentH: 262 };
  var PY_H = 7;            /* 每行上方拼音线的高度 mm */
  /* 数学版面：每行 4 题；40 题 = 10 行；竖式每行 2 题，一周 8 道 */
  var MATH = {
    cols: 4, headH: 7, footH: 5, rowHMax: 26,
    vCount: 8, vCols: 2, vGap: 4, vRowMax: 40, contentH: 262
  };

  var W = (typeof window !== 'undefined') ? window : {};

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
      }
    }
    return n;
  }

  /* ================================================================
   * 英语词表：教材释义优先
   * ================================================================ */
  var TB = {};
  (W.TEXTBOOKS || []).forEach(function (b) {
    (b.units || []).forEach(function (u) {
      (u.words || []).forEach(function (it) {
        var o = (typeof it === 'string') ? { w: it } : it;
        if (o && o.w) TB[o.w.toLowerCase()] = o;
      });
    });
  });
  function zhOf(w) {
    var k = w.toLowerCase();
    if (TB[k] && TB[k].zh) return TB[k].zh;
    var e = W.ENZH && W.ENZH[k];
    return (e && e[2]) || '';
  }

  function parseWords(raw) {
    var out = [], seen = {};
    String(raw || '').split(/[\n,，、;；\t]+/).forEach(function (x) {
      x = x.replace(/[^A-Za-z' -]/g, '').trim().replace(/\s+/g, ' ');
      if (!x) return;
      var k = x.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      out.push(x);
    });
    return out;
  }

  /* 补全：保留首尾字母，把中间的元音挖掉；挖不到就把中间那个字母挖掉。
     同一个词每次结果一样（确定性）。 */
  function maskWord(w) {
    if (!w) return '';
    if (w.length <= 2) return w.charAt(0) + '_';
    var out = w.split('');
    for (var i = 1; i < w.length - 1; i++) {
      if (/[aeiou]/i.test(out[i])) out[i] = '_';
    }
    if (out.join('') === w) {
      var mid = Math.max(1, Math.floor(w.length / 2));
      out[mid] = '_';
    }
    return out.join('');
  }

  /* 拼音书写线：四线，最下面那条当基线 */
  function pinyinStrip(w, model, cellW, fill) {
    var h = PY_H;
    var s = '<svg width="' + w.toFixed(2) + 'mm" height="' + h + 'mm" viewBox="0 0 ' + w.toFixed(2) + ' ' + h +
      '" preserveAspectRatio="xMinYMid slice" aria-hidden="true">';
    [[0, 0.3, '#b9c6d3'], [h / 3, 0.2, '#d7e0e8'], [2 * h / 3, 0.45, '#8ea4bc'], [h, 0.25, '#c3cfda']].forEach(function (ln) {
      s += '<line x1="0" y1="' + ln[0] + '" x2="' + w.toFixed(2) + '" y2="' + ln[0] +
        '" stroke="' + ln[2] + '" stroke-width="' + ln[1] + '" stroke-linecap="square"/>';
    });
    if (model) {
      var cx = (cellW ? cellW / 2 : 12);
      s += '<text x="' + cx.toFixed(2) + '" y="' + (2 * h / 3) + '" text-anchor="middle"' +
        ' font-family="\'Times New Roman\',serif" font-size="5.6" font-weight="700"' +
        ' fill="' + (fill || '#cbb0b0') + '">' + String(model).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
    }
    return s + '</svg>';
  }

  /* 四线三格 */
  function gridSVG(cells, cellW) {
    var cw = cellW || CELL_W;
    var w = cells * cw;
    var s = '<svg width="' + w + 'mm" height="' + GRID_H + 'mm" viewBox="0 0 ' + w + ' ' + GRID_H +
      '" preserveAspectRatio="none" aria-hidden="true">';
    [[0, 0.35, '#8ea4bc'], [3, 0.25, '#cbd6e2'], [6, 0.7, '#6f869e'], [9, 0.3, '#a7b7c7']].forEach(function (ln) {
      s += '<line x1="0" y1="' + ln[0] + '" x2="' + w + '" y2="' + ln[0] +
        '" stroke="' + ln[2] + '" stroke-width="' + ln[1] + '" stroke-linecap="square"/>';
    });
    for (var i = 1; i < cells; i++) {
      s += '<line x1="' + (i * cw) + '" y1="0" x2="' + (i * cw) + '" y2="' + GRID_H +
        '" stroke="#cfd9e3" stroke-width="0.25"/>';
    }
    return s + '</svg>';
  }

  var EN_DAYS = [
    { day: '周一', name: '抄写', cells: 3, sub: '先看范字，再照着写',
      label: function (w) { return w; }, cls: '' },
    { day: '周二', name: '默写', cells: 3, sub: '看中文，写出英文',
      label: function (w) { return zhOf(w); }, cls: 'zh' },
    { day: '周三', name: '听写', cells: 3, sub: '家长报词，孩子写',
      label: function () { return ''; }, cls: '' },
    { day: '周四', name: '补全', cells: 2, sub: '把缺的字母补上，再写一遍',
      label: function (w) { return maskWord(w); }, cls: 'mask' },
    { day: '周五', name: '自测', cells: 2, sub: '看中文写英文，写完打分',
      label: function (w) { return zhOf(w); }, cls: 'zh', score: true }
  ];

  /* ================================================================
   * 语文：字词表 / 拼音 / 田字格
   * ================================================================ */
  var ZH_DAYS = [
    { day: '周一', name: '描红', model: 'trace', pinyin: false, sub: '先描浅灰范字，再自己写' },
    { day: '周二', name: '临写', model: 'model', pinyin: false, sub: '看黑色范字，照着写' },
    { day: '周三', name: '看拼音写', pinyin: true, sub: '看左边拼音，把字写出来' },
    { day: '周四', name: '听写', pinyin: false, sub: '家长报字，孩子写' },
    { day: '周五', name: '自测', pinyin: true, score: true, sub: '看拼音写字，写完打分' }
  ];

  /* 一行一个字或词；汉字以外的字符忽略，去重，最多 10 个。
     容错：如果整段只有一行、又是一长串汉字（直接粘贴「天地人…」），按单字拆开。 */
  function parseZh(raw) {
    var out = [], seen = {};
    function add(x) {
      if (!x || seen[x]) return;
      seen[x] = 1;
      out.push(x);
    }
    var tokens = String(raw || '').split(/[\n,，、;；\t ]+/).filter(function (x) {
      return !!x.replace(/[^\u3400-\u9fa5]/g, '');
    });
    tokens.forEach(function (x) {
      x = x.replace(/[^\u3400-\u9fa5]/g, '').trim();
      if (!x) return;
      if (tokens.length === 1 && x.length > 4) x.split('').forEach(add);
      else add(x);
    });
    return out;
  }

  /* 拼音：window.PINYIN[字]；多字词逐字查、空格连接，查不到就留空 */
  function pinyinOf(text) {
    var map = W.PINYIN;
    if (!map || !text) return '';
    var out = [];
    for (var i = 0; i < text.length; i++) out.push(map[text.charAt(i)] || '');
    return out.join(' ').replace(/\s+/g, ' ').trim();
  }

  /* 267KB 的拼音表按需加载：HTML 里不写 <script>，第一次要拼音时动态插 */
  var pinyinLoading = null, pinyinTried = false, pinyinQueued = false;
  function needPinyin(items) {
    if (W.PINYIN || pinyinTried) return false;
    return !!(items && items.length);
  }
  function loadPinyin() {
    if (pinyinLoading) return pinyinLoading;
    pinyinLoading = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = '../data/pinyin.js';
      s.onload = s.onerror = function () {
        pinyinTried = true;
        resolve();
      };
      document.head.appendChild(s);
    });
    return pinyinLoading;
  }

  function cellFontSize(text) {
    var n = String(text || '').length;
    if (n <= 1) return 14.9;          /* 约 24mm 格子的 62% */
    if (n === 2) return 11;
    if (n === 3) return 7.4;
    return Math.max(2, 22 / n);
  }

  /* 一个 24mm 正方形田字格：红实线外框 + 红虚线十字 + 可选范字 */
  function tianzigeCell(text, model, size) {
    var mm = (size || 24).toFixed(2) + 'mm';
    var s = svgEl('svg', {
      'class': 'cell tz',
      width: mm, height: mm, viewBox: '0 0 24 24',
      'aria-hidden': 'true', focusable: 'false'
    });
    s.appendChild(svgEl('rect', {
      x: '0.35', y: '0.35', width: '23.3', height: '23.3',
      fill: 'none', stroke: '#e2635c', 'stroke-width': '0.7', 'stroke-linejoin': 'round'
    }));
    s.appendChild(svgEl('line', {
      x1: '12', y1: '0.35', x2: '12', y2: '23.65',
      stroke: '#efb3ae', 'stroke-width': '0.35', 'stroke-dasharray': '1.6 1.2'
    }));
    s.appendChild(svgEl('line', {
      x1: '0.35', y1: '12', x2: '23.65', y2: '12',
      stroke: '#efb3ae', 'stroke-width': '0.35', 'stroke-dasharray': '1.6 1.2'
    }));
    if (text) {
      var t = svgEl('text', {
        x: '12', y: '12.5', 'text-anchor': 'middle', 'dominant-baseline': 'middle',
        'font-family': '"Kaiti SC","KaiTi","STKaiti","SimSun",serif',
        'font-size': String(cellFontSize(text)),
        fill: model === 'trace' ? '#d9c4c4' : '#1c1c1c'
      });
      t.textContent = text;
      s.appendChild(t);
    }
    return s;
  }

  /* ================================================================
   * 数学：出题
   * ================================================================ */
  var RANGE_LABEL = { '10': '10 以内', '20': '20 以内', '100': '100 以内', 'muldiv': '表内乘除', 'mix': '四则混合' };

  function makeRnd(seed) {
    var s = (seed >>> 0) || 0x9e3779b9;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function ri(rnd, lo, hi) { return lo + Math.floor(rnd() * (hi - lo + 1)); }

  /* 10 以内加法：和 ≤ 10 */
  function genAdd10(rnd) {
    var a = ri(rnd, 1, 9);
    var b = ri(rnd, 1, 10 - a);
    return { a: a, op: '+', b: b, ans: a + b };
  }
  /* 10 以内减法：差 ≥ 0 */
  function genSub10(rnd) {
    var a = ri(rnd, 1, 10);
    var b = ri(rnd, 1, a);
    return { a: a, op: '-', b: b, ans: a - b };
  }
  /* 20 以内加法：和 ≤ 20 */
  function genAdd20(rnd) {
    var a = ri(rnd, 1, 19);
    var b = ri(rnd, 1, 20 - a);
    return { a: a, op: '+', b: b, ans: a + b };
  }
  /* 20 以内减法：差 ≥ 0 */
  function genSub20(rnd) {
    var a = ri(rnd, 1, 20);
    var b = ri(rnd, 1, a);
    return { a: a, op: '-', b: b, ans: a - b };
  }
  /* 100 以内加法：两个操作数 ≤ 100，和 ≤ 100 */
  function genAdd100(rnd) {
    var a = ri(rnd, 1, 99);
    var b = ri(rnd, 1, 100 - a);
    return { a: a, op: '+', b: b, ans: a + b };
  }
  /* 100 以内减法：两个操作数 ≤ 100，差 ≥ 0 */
  function genSub100(rnd) {
    var a = ri(rnd, 2, 100);
    var b = ri(rnd, 1, a);
    return { a: a, op: '-', b: b, ans: a - b };
  }
  /* 表内乘法：1–9 × 1–9 */
  function genMul(rnd) {
    var a = ri(rnd, 1, 9);
    var b = ri(rnd, 1, 9);
    return { a: a, op: '×', b: b, ans: a * b };
  }
  /* 表内除法：整除，商 1–9，除数 2–9 */
  function genDiv(rnd) {
    var d = ri(rnd, 2, 9);
    var q = ri(rnd, 1, 9);
    return { a: q * d, op: '÷', b: d, ans: q };
  }
  var GEN = {
    add10: genAdd10, sub10: genSub10,
    add20: genAdd20, sub20: genSub20,
    add100: genAdd100, sub100: genSub100,
    mul: genMul, div: genDiv
  };

  function normalizeRange(v) {
    v = String(v == null ? '' : v);
    return (v === '10' || v === '100' || v === 'muldiv' || v === 'mix') ? v : '20';
  }
  function normalizeCount(v) {
    return parseInt(v, 10) === 40 ? 40 : 20;
  }
  function newSeed() { return (Math.floor(Math.random() * 899999) + 100000) >>> 0; }
  function pageSeed(seed, idx) { return ((seed >>> 0) + (idx + 1) * 7919) >>> 0; }

  /* 每页题型（固定、同一周内递进） */
  function pageKinds(range, idx) {
    if (range === 'muldiv') {
      if (idx === 0) return ['mul'];
      if (idx === 1) return ['div'];
      return ['mul', 'div'];
    }
    if (range === 'mix') {
      if (idx === 0) return ['add100'];
      if (idx === 1) return ['sub100'];
      /* 周四仍是竖式：竖式只排加减，乘除留给周三 / 周五的四则混合 */
      if (idx === 3) return ['add100', 'sub100'];
      return ['add100', 'sub100', 'mul', 'div'];
    }
    var add = range === '100' ? 'add100' : (range === '10' ? 'add10' : 'add20');
    var sub = range === '100' ? 'sub100' : (range === '10' ? 'sub10' : 'sub20');
    if (idx === 0) return [add];
    if (idx === 1) return [sub];
    return [add, sub];
  }
  function mathDayFor(range, idx) {
    if (idx === 3) {
      var oral = (range === 'muldiv');       /* 只有「乘除」范围把周四改成乘除口算 */
      return { day: '周四', name: oral ? '乘除口算' : '竖式', vertical: !oral };
    }
    if (idx === 4) return { day: '周五', name: '自测', vertical: false };
    return {
      day: ['周一', '周二', '周三'][idx],
      name: ['口算 A', '口算 B', '混合口算'][idx],
      vertical: false
    };
  }

  /* 出题：同页不重复；万一题库撞满也有重试上限，绝不卡死 */
  function drawQuestions(kinds, count, seed) {
    var rnd = makeRnd(seed);
    var seen = {}, out = [];
    for (var i = 0; i < count; i++) {
      var kind = kinds[i % kinds.length];
      var q = null, key = '';
      for (var t = 0; t < 500; t++) {
        q = GEN[kind](rnd);
        key = q.a + q.op + q.b;
        if (!seen[key]) break;
      }
      seen[key] = 1;
      q.n = i + 1;
      q.kind = kind;
      out.push(q);
    }
    return out;
  }

  function buildMathPlan(range, count, seed) {
    range = normalizeRange(range);
    count = normalizeCount(count);
    seed = (seed >>> 0) || 1;
    var pages = [];
    for (var p = 0; p < 5; p++) {
      var d = mathDayFor(range, p);
      var n = (p === 3 && d.vertical) ? MATH.vCount : count;
      pages.push({
        idx: p, day: d.day, name: d.name, vertical: !!d.vertical,
        score: p === 4, range: range, count: n,
        qs: drawQuestions(pageKinds(range, p), n, pageSeed(seed, p))
      });
    }
    return pages;
  }

  /* ================================================================
   * 版面尺寸（node 测试会直接调用）
   * ================================================================ */
  function zhMetrics() {
    var rowsH = ZH.rows * ZH.rowH;
    return {
      rows: ZH.rows, cells: ZH.cells, cell: ZH.cell, rowH: ZH.rowH,
      rowsH: rowsH, headH: ZH.headH, footH: ZH.footH,
      totalH: ZH.headH + rowsH + ZH.footH, contentH: ZH.contentH
    };
  }
  function mathMetrics(count, vertical) {
    var rows, rowH, gap = 0, rowsH;
    var avail = MATH.contentH - MATH.headH - MATH.footH;
    if (vertical) {
      rows = Math.ceil(count / 2);
      gap = MATH.vGap;
      rowH = (avail - (rows - 1) * gap) / rows;
      if (rowH > MATH.vRowMax) rowH = MATH.vRowMax;
    } else {
      rows = Math.ceil(count / 4);
      rowH = avail / rows;
      if (rowH > MATH.rowHMax) rowH = MATH.rowHMax;
    }
    rowH = Math.floor(rowH * 10) / 10;
    rowsH = vertical ? rows * rowH + (rows - 1) * gap : rows * rowH;
    return {
      rows: rows, rowH: rowH, rowsH: rowsH, gap: gap,
      headH: MATH.headH, footH: MATH.footH,
      totalH: MATH.headH + rowsH + MATH.footH,
      cols: vertical ? 2 : 4, contentH: MATH.contentH
    };
  }

  /* ================================================================
   * node：只导出纯逻辑，不碰 DOM
   * ================================================================ */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) {
      module.exports = {
        MAX_ZH: MAX_ZH,
        parseWords: parseWords,
        parseZh: parseZh,
        maskWord: maskWord,
        GEN: GEN,
        buildMathPlan: buildMathPlan,
        drawQuestions: drawQuestions,
        pageKinds: pageKinds,
        mathDayFor: mathDayFor,
        mathMetrics: mathMetrics,
        zhMetrics: zhMetrics,
        makeRnd: makeRnd,
        ri: ri,
        newSeed: newSeed,
        normalizeRange: normalizeRange,
        normalizeCount: normalizeCount,
        ZH: ZH,
        MATH: MATH
      };
    }
    return;
  }

  /* ================================================================
   * 状态
   * ================================================================ */
  var cfg = {
    mode: 'en', title: '第 1 周', head: 1,
    words: DEFAULT_EN, rows: 20,
    zhWords: DEFAULT_ZH,
    range: '20', count: 20, seed: 0, urlSeed: false,
    repsEn: 3, repsZh: 4
  };

  /* ================================================================
   * 本地存储
   * ================================================================ */
  function loadText(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function saveText(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { /* 隐私模式存不了就算 */ }
  }
  function saveMath() {
    try {
      localStorage.setItem(KEY_MATH, JSON.stringify({
        range: cfg.range, count: cfg.count, seed: cfg.seed
      }));
    } catch (e) { }
  }

  function loadStores() {
    var w = loadText(KEY_EN);
    cfg.words = (w == null) ? DEFAULT_EN : w;
    var z = loadText(KEY_ZH);
    cfg.zhWords = (z == null) ? DEFAULT_ZH : z;
    try {
      var m = JSON.parse(localStorage.getItem(KEY_MATH) || 'null');
      if (m && typeof m === 'object') {
        if (m.range) cfg.range = normalizeRange(m.range);
        if (m.count) cfg.count = normalizeCount(m.count);
      }
    } catch (e) { }
  }

  /* ================================================================
   * URL：?mode=en|zh|math
   *      ?mode=math&range=10|20|100|muldiv|mix&count=20|40&seed=123
   * ================================================================ */
  function readURL() {
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var mode = q.get('mode');
    if (mode === 'en' || mode === 'zh' || mode === 'math' || mode === 'kb') cfg.mode = mode;

    var r = parseInt(q.get('rows'), 10);
    if (r === 15 || r === 20) cfg.rows = r;

    var re = parseInt(q.get('reps'), 10);
    if (re >= 1 && re <= 6) cfg.repsEn = re;
    var rz = parseInt(q.get('repsZh'), 10);
    if (rz >= 1 && rz <= 8) cfg.repsZh = rz;

    if (q.has('title')) cfg.title = String(q.get('title') || '').slice(0, 16) || cfg.title;
    if (q.has('head')) cfg.head = q.get('head') === '0' ? 0 : 1;

    if (q.has('range')) cfg.range = normalizeRange(q.get('range'));
    if (q.has('count')) cfg.count = normalizeCount(q.get('count'));
    if (q.has('seed')) {
      var s = parseInt(q.get('seed'), 10);
      if (!isNaN(s) && s > 0) {
        cfg.seed = s >>> 0;
        cfg.urlSeed = true;
      }
    }
  }

  function writeURL() {
    try {
      if (cfg.mode === 'math' && !cfg.seed) cfg.seed = newSeed();
      var q = new URLSearchParams();
      q.set('mode', cfg.mode);
      if (cfg.mode === 'en') { q.set('rows', cfg.rows); q.set('reps', cfg.repsEn); }
      if (cfg.mode === 'zh') q.set('repsZh', cfg.repsZh);
      if (cfg.mode === 'math') {
        q.set('range', cfg.range);
        q.set('count', cfg.count);
        q.set('seed', cfg.seed);
      }
      if (cfg.title !== '第 1 周') q.set('title', cfg.title);
      if (!cfg.head) q.set('head', '0');
      if (cfg.mode === 'en') {
        var old = new URLSearchParams(location.search);
        if (old.has('book')) q.set('book', old.get('book'));
        if (old.has('unit')) q.set('unit', old.get('unit'));
      }
      history.replaceState(null, '', location.pathname + '?' + q.toString());
    } catch (e) {
      /* file:// 下个别浏览器不让改地址栏，忽略即可 */
    }
  }

  /* ================================================================
   * 纸张骨架
   * ================================================================ */
  function headHTML(title) {
    var ph = el('div', 'ph');
    ph.appendChild(el('h2', '', title));
    if (cfg.head) {
      var meta = el('div', 'meta');
      var a = el('span', '', '姓名');
      a.appendChild(el('i'));
      var b = el('span', '', '日期');
      b.appendChild(el('i'));
      meta.appendChild(a);
      meta.appendChild(b);
      ph.appendChild(meta);
    }
    return ph;
  }
  function footHTML(dayIdx, right, score) {
    var foot = el('div', 'pfoot');
    foot.appendChild(el('span', '', '第 ' + (dayIdx + 1) + ' / 5 页'));
    foot.appendChild(el('span', score ? 'score' : '', right));
    return foot;
  }

  /* ================================================================
   * 英语 5 页
   * ================================================================ */
  function enPageHTML(dayIdx, words) {
    var day = EN_DAYS[dayIdx];
    var page = el('div', 'page en-page');
    page.appendChild(headHTML(cfg.title + ' · ' + day.day + ' · ' + day.name));

    var rows = el('div', 'rows');
    var body = words.slice(0, cfg.rows);
    body.forEach(function (w, i) {
      var row = el('div', 'row');
      row.appendChild(el('span', 'no', String(i + 1)));
      row.appendChild(el('span', 'lab' + (day.cls ? ' ' + day.cls : ''), day.label(w)));
      var g = el('span', 'grids');
      var cells = cfg.repsEn;
      var cellW = Math.min(CELL_W, 141 / cells);
      g.innerHTML = gridSVG(cells, cellW);
      row.appendChild(g);
      rows.appendChild(row);
    });
    page.appendChild(rows);
    page.appendChild(footHTML(dayIdx,
      day.score ? '得分 ____ / ' + body.length : day.sub, day.score));
    return page;
  }

  function renderEn(preview) {
    var words = parseWords(cfg.words).slice(0, MAX_WORDS);
    if (!words.length) {
      preview.appendChild(el('p', 'hint', '左边贴词表，或者用「教材词表」选一个单元。'));
      $('#count').textContent = '';
      $('#status').textContent = '';
      return;
    }
    for (var d = 0; d < EN_DAYS.length; d++) {
      var wrap = el('div', 'sheet-wrap');
      wrap.appendChild(enPageHTML(d, words));
      preview.appendChild(wrap);
    }
    var shown = Math.min(words.length, cfg.rows);
    $('#count').textContent = '共 5 页 · ' + words.length + ' 个词' +
      (shown < words.length ? '（每页只放得下 ' + cfg.rows + ' 行，先显示前 ' + shown + ' 个）' : '');
    $('#status').textContent = '已生成 5 页';
  }

  /* ================================================================
   * 语文 5 页
   * ================================================================ */
  function zhPageHTML(dayIdx, items) {
    var day = ZH_DAYS[dayIdx];
    var page = el('div', 'page zh-page');
    page.appendChild(headHTML(cfg.title + ' · ' + day.day + ' · ' + day.name));

    var rows = el('div', 'rows zh-rows');
    var cells = 1 + cfg.repsZh;
    var labW = day.pinyin ? 34 : 0;
    var avail0 = (179 - labW) - (cells - 1) * 2;
    var cell0 = Math.min(ZH.cell, avail0 / cells);
    var stripW = cells * cell0 + (cells - 1) * 2;

    items.forEach(function (item, i) {
      var unit = el('div', 'zh-unit');
      var py = el('div', 'zh-pyline');
      py.style.marginLeft = (day.pinyin ? 45 : 9) + 'mm';
      py.innerHTML = pinyinStrip(stripW, pinyinOf(item), cell0, dayIdx === 0 ? '#cbb0b0' : '#111111');
      unit.appendChild(py);

      var row = el('div', 'row zh-row');
      row.appendChild(el('span', 'no', String(i + 1)));
      if (day.pinyin) row.appendChild(el('span', 'zh-lab', pinyinOf(item)));
      var g = el('span', 'grids zh-grids');
      var avail = (day.pinyin ? 146 : 179) - (cells - 1) * 2;
      var cellW = Math.min(ZH.cell, avail / cells);
      for (var c = 0; c < cells; c++) {
        var model = (c === 0 && day.model) ? day.model : '';
        g.appendChild(tianzigeCell(model ? item : '', model, cellW));
      }
      row.appendChild(g);
      unit.appendChild(row);
      rows.appendChild(unit);
    });
    page.appendChild(rows);
    page.appendChild(footHTML(dayIdx,
      day.score ? '得分 ____ / ' + items.length : day.sub, day.score));
    return page;
  }

  function updateZhHint(allCount) {
    var hint = $('#zhHint');
    if (!hint) return;
    hint.textContent = allCount > MAX_ZH
      ? '已输入 ' + allCount + ' 个，超过 8 个只取前 8 个（超出的请删掉）。'
      : '一行一个字或词，自动去重；最多 8 个，正好 8 行，每行上面有一条拼音书写线。';
  }

  function renderZh(preview) {
    var all = parseZh(cfg.zhWords);
    var items = all.slice(0, MAX_ZH);
    updateZhHint(all.length);

    if (!items.length) {
      preview.appendChild(el('p', 'hint', '左边填 1–10 个字或词，一行一个。'));
      $('#count').textContent = '';
      $('#status').textContent = '';
      return;
    }

    /* 第一次需要拼音时动态加载，加载完重渲染一次（失败也重渲染，不留空循环） */
    if (needPinyin(items) && !pinyinQueued) {
      pinyinQueued = true;
      loadPinyin().then(function () {
        pinyinQueued = false;
        render();
      });
    }

    for (var d = 0; d < ZH_DAYS.length; d++) {
      var wrap = el('div', 'sheet-wrap');
      wrap.appendChild(zhPageHTML(d, items));
      preview.appendChild(wrap);
    }
    $('#count').textContent = '共 5 页 · ' + items.length + ' 个字' +
      (all.length > MAX_ZH ? '（只取前 8 个）' : '');
    $('#status').textContent = '已生成 5 页';
  }

  /* ================================================================
   * 数学 5 页
   * ================================================================ */
  function oralQuestion(q) {
    var item = el('div', 'mq');
    item.appendChild(el('span', 'qn', q.n + '.'));
    item.appendChild(el('span', 'qe', q.a + ' ' + q.op + ' ' + q.b + ' ='));
    item.appendChild(el('span', 'qb'));
    return item;
  }
  function verticalQuestion(q) {
    var box = el('div', 'vq');
    box.appendChild(el('span', 'vno', q.n + '.'));

    var calc = el('div', 'vcalc');
    var r1 = el('div', 'vline');
    r1.appendChild(el('span', 'vop', ''));
    r1.appendChild(el('span', 'vnum', String(q.a)));
    var r2 = el('div', 'vline');
    r2.appendChild(el('span', 'vop', q.op));
    r2.appendChild(el('span', 'vnum', String(q.b)));
    calc.appendChild(r1);
    calc.appendChild(r2);
    calc.appendChild(el('div', 'vrule'));
    calc.appendChild(el('div', 'vans'));
    box.appendChild(calc);
    return box;
  }

  function mathSubLabel(p) {
    var rl = RANGE_LABEL[p.range] || '';
    if (p.vertical) return p.range === 'mix'
      ? '四则混合 · 加减竖式 8 道'
      : rl + ' · 8 道竖式';
    if (p.idx === 2) return (p.range === 'mix' ? '四则混合' : rl + ' · 混合') + ' · ' + p.count + ' 题';
    if (p.idx === 3) return '表内乘除 · ' + p.count + ' 题';
    var kind = p.qs.length ? p.qs[0].kind : '';
    var names = { add20: '加法', add100: '加法', sub20: '减法', sub100: '减法', mul: '乘法', div: '除法' };
    return rl + ' · ' + (names[kind] || '口算') + ' · ' + p.count + ' 题';
  }

  function mathPageHTML(p) {
    var page = el('div', 'page math-page');
    page.appendChild(headHTML(cfg.title + ' · ' + p.day + ' · ' + p.name));

    var m = mathMetrics(p.count, p.vertical);
    page.style.setProperty('--mrowh', m.rowH + 'mm');
    page.style.setProperty('--vrowh', m.rowH + 'mm');
    page.style.setProperty('--vfs', (p.vertical ? 18 : 16) + 'pt');
    page.style.setProperty('--vans', (p.vertical ? 8 : 7) + 'mm');

    if (p.vertical) {
      var vrows = el('div', 'vrows');
      for (var i = 0; i < p.qs.length; i += 2) {
        var vr = el('div', 'vrow2');
        vr.appendChild(verticalQuestion(p.qs[i]));
        if (p.qs[i + 1]) vr.appendChild(verticalQuestion(p.qs[i + 1]));
        vrows.appendChild(vr);
      }
      page.appendChild(vrows);
    } else {
      var rows = el('div', 'rows mrows');
      for (var j = 0; j < p.qs.length; j += 4) {
        var row = el('div', 'mrow');
        for (var k = 0; k < 4; k++) {
          if (p.qs[j + k]) row.appendChild(oralQuestion(p.qs[j + k]));
        }
        rows.appendChild(row);
      }
      page.appendChild(rows);
    }

    page.appendChild(footHTML(p.idx,
      p.score ? '得分 ____ / ' + p.count : mathSubLabel(p), p.score));
    return page;
  }

  function renderMath(preview) {
    if (!cfg.seed) cfg.seed = newSeed();
    var plan = buildMathPlan(cfg.range, cfg.count, cfg.seed);
    plan.forEach(function (p) {
      var wrap = el('div', 'sheet-wrap');
      wrap.appendChild(mathPageHTML(p));
      preview.appendChild(wrap);
    });
    var week = (cfg.range === '20' || cfg.range === '100' || cfg.range === 'mix')
      ? 4 * cfg.count + MATH.vCount
      : 5 * cfg.count;
    $('#count').textContent = '共 5 页 · ' + (RANGE_LABEL[cfg.range] || '') +
      ' · 每页 ' + cfg.count + ' 题' + (week ? ' · 一周 ' + week + ' 题' : '');
    $('#status').textContent = '已生成 5 页';
  }

  /* ================================================================
   * 渲染 / 自适应缩放
   * ================================================================ */
  /* ================================================================
   * 按课程表排：每天只排课程表上有课的科目；三科都没课 = 自习日页。
   * 课程表数据读 kebiao 的本机存储（kt.kebiao.v1，7 天 × 8 节科目字符串）。
   * ================================================================ */
  var KB_KEY = 'kt.kebiao.v1';
  var KB_DAYS5 = ['周一', '周二', '周三', '周四', '周五'];
  var KB_SUBJ = { '语文': 'zh', '数学': 'math', '英语': 'en' };

  function kbCells() {
    try {
      var o = JSON.parse(localStorage.getItem(KB_KEY) || 'null');
      var cells = o && o.kb && o.kb.cells;
      return Array.isArray(cells) ? cells : null;
    } catch (e) { return null; }
  }
  function kbSubjectsOf(cells, d) {
    var row = (cells && cells[d]) || [];
    var has = {};
    row.forEach(function (name) {
      var m = KB_SUBJ[name];
      if (m) has[m] = 1;
    });
    return ['zh', 'math', 'en'].filter(function (m) { return has[m]; });
  }
  function selfStudyPage(d) {
    var page = el('div', 'page');
    page.appendChild(headHTML('自习日 · ' + KB_DAYS5[d]));
    var box = el('div', 'self-study');
    box.appendChild(el('p', '', '课程表上今天没有语文 / 数学 / 英语课，练习包就不排这三科的练习。'));
    box.appendChild(el('p', '', '自习建议：① 「间隔复习卡」把到期的复习过一遍；② 「错题本」看弱项扫描，错得最多的先补哪一环；③ 想写点东西就用空白练习纸，把这周的字词默一遍。'));
    page.appendChild(box);
    return page;
  }
  function renderKb(preview) {
    var cells = kbCells();
    var sum = $('#kbSum');
    if (sum) {
      while (sum.firstChild) sum.removeChild(sum.firstChild);
      if (cells) {
        for (var d2 = 0; d2 < 5; d2++) {
          var names = kbSubjectsOf(cells, d2).map(function (m) {
            return m === 'en' ? '英语' : m === 'zh' ? '语文' : '数学';
          });
          sum.appendChild(el('p', 'kb-day', KB_DAYS5[d2] + '：' + (names.length ? names.join(' + ') : '自习日')));
        }
      } else {
        sum.appendChild(el('p', 'kb-day', '课程表还没填。'));
      }
    }
    if (!cells) {
      preview.appendChild(el('p', 'hint',
        '课程表还没填：先去「课程表 / 作息」第一个标签填好，再回这里就自动按天排。'));
      $('#count').textContent = '';
      $('#status').textContent = '';
      return;
    }

    var words = parseWords(cfg.words).slice(0, MAX_WORDS);
    var zhItems = parseZh(cfg.zhWords).slice(0, MAX_ZH);
    /* 语文页要拼音时动态加载，加载完重渲染一次 */
    if (needPinyin(zhItems) && !pinyinQueued) {
      pinyinQueued = true;
      loadPinyin().then(function () {
        pinyinQueued = false;
        render();
      });
    }
    var mathPlan = null;
    var pages = 0, notes = [];
    for (var d = 0; d < 5; d++) {
      var subs = kbSubjectsOf(cells, d);
      if (!subs.length) {
        var w0 = el('div', 'sheet-wrap');
        w0.appendChild(selfStudyPage(d));
        preview.appendChild(w0);
        pages++;
        continue;
      }
      subs.forEach(function (m) {
        var wrap = el('div', 'sheet-wrap');
        if (m === 'en') {
          if (!words.length) { notes.push(KB_DAYS5[d] + ' 英语没贴词表，跳过'); return; }
          wrap.appendChild(enPageHTML(d, words));
        } else if (m === 'zh') {
          if (!zhItems.length) { notes.push(KB_DAYS5[d] + ' 语文没填字词，跳过'); return; }
          wrap.appendChild(zhPageHTML(d, zhItems));
        } else {
          if (!mathPlan) {
            if (!cfg.seed) cfg.seed = newSeed();
            mathPlan = buildMathPlan(cfg.range, cfg.count, cfg.seed);
          }
          wrap.appendChild(mathPageHTML(mathPlan[d]));
        }
        preview.appendChild(wrap);
        pages++;
      });
    }
    $('#count').textContent = '共 ' + pages + ' 页' + (notes.length ? ' · ' + notes.join('；') : '');
    $('#status').textContent = '已按课程表排好';
  }

  function render() {
    var preview = $('#preview');
    if (!preview) return;
    preview.innerHTML = '';
    if (cfg.mode === 'zh') renderZh(preview);
    else if (cfg.mode === 'math') renderMath(preview);
    else if (cfg.mode === 'kb') renderKb(preview);
    else renderEn(preview);
    fit();
  }

  function fit() {
    var stage = document.querySelector('.stage');
    if (!stage) return;
    var pageW = 210 * 96 / 25.4;
    var avail = stage.clientWidth - 24;
    var s = Math.min(1, avail / pageW);
    if (!(s > 0.2)) s = 0.2;
    document.documentElement.style.setProperty('--s', s.toFixed(3));
  }

  /* ================================================================
   * 控件状态
   * ================================================================ */
  function markSeg(sel, attr, val) {
    $$(sel + ' button').forEach(function (b) {
      var on = b.getAttribute(attr) === String(val);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function syncMathUI() {
    markSeg('#mathRange', 'data-range', cfg.range);
    markSeg('#mathCount', 'data-count', String(cfg.count));
    var seedEl = $('#mathSeed');
    if (seedEl) seedEl.textContent = cfg.seed ? String(cfg.seed) : '—';
    var mh = $('#mathHint');
    if (mh) {
      var vertical = (cfg.range === '20' || cfg.range === '100' || cfg.range === 'mix');
      mh.textContent = vertical
        ? '每页 ' + cfg.count + ' 题；周四 8 道竖式；一周共 ' + (4 * cfg.count + 8) + ' 题。'
        : '每页 ' + cfg.count + ' 题；周四乘除口算；一周共 ' + (5 * cfg.count) + ' 题。';
    }
  }

  function syncModeUI() {
    var mode = cfg.mode;
    /* 按课程表模式：三个输入面板都露着（词表 / 字词 / 数学档位都要填），另加课程表概览 */
    $('#panelEn').hidden = !(mode === 'en' || mode === 'kb');
    $('#panelZh').hidden = !(mode === 'zh' || mode === 'kb');
    $('#panelMath').hidden = !(mode === 'math' || mode === 'kb');
    var pk = $('#panelKb');
    if (pk) pk.hidden = mode !== 'kb';

    $$('#modeSeg button').forEach(function (b) {
      var on = b.getAttribute('data-mode') === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    var sub = $('#barSub');
    if (sub) {
      sub.textContent = mode === 'kb' ? '按课程表：每天只排当天有课的科目'
        : mode === 'en' ? '一份词表 → 周一到周五 5 页'
        : mode === 'zh' ? '8 个字 → 描红到自测 5 页'
          : '选范围 → 口算、竖式、自测 5 页';
    }

    var rowsSel = $('#rows');
    var rowsCtl = $('#rowsCtl');
    if (rowsCtl) rowsCtl.hidden = (mode === 'math');
    if (rowsSel) {
      var pm = mode === 'kb' ? 'en' : mode;
      if (pm === 'zh') {
        if (rowsSel.options.length !== 1 || rowsSel.options[0].value !== '8') {
          rowsSel.innerHTML = '<option value="8">8 行（固定）</option>';
        }
        rowsSel.value = '8';
        rowsSel.disabled = true;
      } else if (pm === 'en') {
        if (rowsSel.options.length !== 2 || rowsSel.options[0].value !== '15') {
          rowsSel.innerHTML = '<option value="15">15 行</option><option value="20">20 行</option>';
        }
        rowsSel.value = String(cfg.rows);
        rowsSel.disabled = false;
      } else {
        rowsSel.disabled = true;
      }
    }

    var hint = $('#modeHint');
    if (hint) {
      hint.textContent = mode === 'kb'
        ? '每天按课程表排当天有课的科目的练习页；语数英都没课排自习日页。词表 / 字词 / 数学档位用下面面板的设置，课程表没填会提示去填。'
        : mode === 'en'
        ? '5 页对应周一到周五：抄写 → 默写 → 听写 → 补全 → 自测。词表只存在本机。'
        : mode === 'zh'
          ? '5 页对应周一到周五：描红 → 临写 → 看拼音写 → 听写 → 自测。字词只存在本机；拼音表第一次用时会临时加载。'
          : '5 页对应周一到周五：口算 A → 口算 B → 混合口算 → 竖式/乘除 → 自测。同一个 seed 题目一样。';
    }

    [['#enReps', cfg.repsEn], ['#zhReps', cfg.repsZh]].forEach(function (pair) {
      var box = $(pair[0]);
      if (!box) return;
      $$(pair[0] + ' button').forEach(function (b) {
        var on = parseInt(b.getAttribute('data-reps'), 10) === pair[1];
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });

    syncMathUI();
  }

  /* ================================================================
   * 绑定
   * ================================================================ */
  var timer = null;
  function onChange() {
    writeURL();
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  }

  function setMode(mode) {
    if (mode !== 'en' && mode !== 'zh' && mode !== 'math' && mode !== 'kb') return;
    if (cfg.mode === mode) return;
    cfg.mode = mode;
    if (mode === 'math') {
      if (!cfg.seed) cfg.seed = newSeed();
      saveMath();
    }
    syncModeUI();
    writeURL();
    render();
  }

  function applyMath() {
    saveMath();
    writeURL();
    syncMathUI();
    render();
  }

  function bind() {
    var ta = $('#words');
    ta.value = cfg.words;
    ta.addEventListener('input', function () {
      cfg.words = ta.value;
      saveText(KEY_EN, cfg.words);
      onChange();
    });

    var zta = $('#zhWords');
    zta.value = cfg.zhWords;
    zta.addEventListener('input', function () {
      cfg.zhWords = zta.value;
      saveText(KEY_ZH, cfg.zhWords);
      updateZhHint(parseZh(cfg.zhWords).length);
      onChange();
    });

    $$('#enReps button').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.repsEn = parseInt(b.getAttribute('data-reps'), 10) || 3;
        writeURL(); syncModeUI(); render();
      });
    });
    $$('#zhReps button').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.repsZh = parseInt(b.getAttribute('data-reps'), 10) || 4;
        writeURL(); syncModeUI(); render();
      });
    });

    $('#rows').addEventListener('change', function () {
      if (cfg.mode !== 'en') return;
      var v = parseInt(this.value, 10);
      if (v === 15 || v === 20) {
        cfg.rows = v;
        onChange();
      }
    });

    $('#title').value = cfg.title;
    $('#title').addEventListener('input', function () {
      cfg.title = this.value.slice(0, 16);
      onChange();
    });

    $('#head').checked = !!cfg.head;
    $('#head').addEventListener('change', function () {
      cfg.head = this.checked ? 1 : 0;
      onChange();
    });

    $('#demo').addEventListener('click', function () {
      cfg.words = DEFAULT_EN;
      ta.value = DEFAULT_EN;
      saveText(KEY_EN, cfg.words);
      onChange();
    });
    $('#clear').addEventListener('click', function () {
      cfg.words = '';
      ta.value = '';
      saveText(KEY_EN, '');
      onChange();
    });
    $('#zhDemo').addEventListener('click', function () {
      cfg.zhWords = DEFAULT_ZH;
      zta.value = DEFAULT_ZH;
      saveText(KEY_ZH, cfg.zhWords);
      updateZhHint(parseZh(cfg.zhWords).length);
      onChange();
    });
    $('#zhClear').addEventListener('click', function () {
      cfg.zhWords = '';
      zta.value = '';
      saveText(KEY_ZH, '');
      updateZhHint(0);
      onChange();
    });

    $('#print').addEventListener('click', function () { window.print(); });

    $$('#modeSeg button').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
    });
    $$('#mathRange button').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = normalizeRange(b.getAttribute('data-range'));
        if (v === cfg.range) return;
        cfg.range = v;
        applyMath();
      });
    });
    $$('#mathCount button').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = normalizeCount(b.getAttribute('data-count'));
        if (v === cfg.count) return;
        cfg.count = v;
        applyMath();
      });
    });
    $('#mathRegen').addEventListener('click', function () {
      cfg.seed = newSeed();
      applyMath();
    });

    window.addEventListener('resize', fit);

    if (window.TextbookUI) {
      TextbookUI.mount({
        getWords: function () { return ta.value; },
        setWords: function (t) {
          ta.value = t;
          cfg.words = t;
          saveText(KEY_EN, t);
          onChange();
        },
        parse: parseWords
      });
    }
  }

  /* ================================================================
   * 启动
   * ================================================================ */
  loadStores();
  readURL();
  if (cfg.mode === 'math') {
    if (!cfg.seed) cfg.seed = newSeed();
    saveMath();
  }
  bind();
  syncModeUI();
  if (cfg.mode !== 'en' || location.search) writeURL();
  render();
})();
