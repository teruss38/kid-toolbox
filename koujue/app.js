/* 乘法口诀表 · 竖式计算纸
   ------------------------------------------------------------------
   纯原生、无框架、无网络请求，file:// 双击也能用。
   ES5 写法（var / function / IIFE），和站里其他工具保持一致。

   两个模式：
     table    乘法口诀表：三角形 45 格 / 方形 9×9 81 格，可留空、可加口诀文字
     vertical 竖式计算：20 以内 / 100 以内，加 / 减 / 混合，8 / 12 / 16 题

   URL：?mode=table|vertical
        ?mode=table&style=triangle|square&blank=0|1&mn=0|1
        ?mode=vertical&type=add|sub|mix&range=10|20|100&count=8|12|16&ans=0|1&seed=123
   同一个 seed 生成同一套题；链接就是分享凭据。
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 版面常量：A4 210×297，页边 12mm → 内容区 186×273mm
   * ------------------------------------------------------------------ */
  var MM = 96 / 25.4;                    /* 1mm ≈ 3.78 CSS px */
  var PAPER_W = 210;
  var PAGE_W = 186;                      /* 210 - 左右各 12mm */
  var PAGE_H = 273;                      /* 297 - 上下各 12mm */
  var HEAD_MM = 14;                      /* 页眉 11mm + 下边距 3mm */
  var FOOT_MM = 9;                       /* 页脚约 8.5mm，按 9mm 留 */
  var SAFE_MM = 2;                       /* 打印安全余量，宁可留白不顶满 */

  var T_COLS = 9;
  var T_ROWS = 9;
  var T_CELL_W = PAGE_W / T_COLS;        /* 20.67mm */
  var T_CELL_H = Math.min(
    T_CELL_W * 1.2,
    (PAGE_H - HEAD_MM - FOOT_MM - SAFE_MM) / T_ROWS
  );

  var V_GAP = 4;                         /* 竖式行间距 mm */
  var V_COL_GAP = 10;                    /* 两列之间 mm */
  var V_ROW_MAX = 40;                    /* 题少时行高上限，免得框大得离谱 */

  var CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  var TYPE_NAME = { add: '加法', sub: '减法', mix: '加减混合' };
  var COUNTS = [8, 12, 16];
  var RANGES = [10, 20, 100];

  /* ------------------------------------------------------------------ *
   * 随机数：种子固定 → 同一套题可复现
   * ------------------------------------------------------------------ */
  function makeRnd(seed) {
    var s = (seed >>> 0) || 0x9e3779b9;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function ri(rnd, lo, hi) {
    return lo + Math.floor(rnd() * (hi - lo + 1));
  }

  /* ------------------------------------------------------------------ *
   * 出题
   *   20 以内：结果 0–20，减法不出负数
   *   100 以内：两位数，和 ≤ 100，减法不出负数
   * ------------------------------------------------------------------ */
  function genAdd(rnd, range) {
    var a, b;
    if (range === 10) {
      a = ri(rnd, 1, 9);
      b = ri(rnd, 1, 10 - a);
      return { a: a, op: '+', b: b, ans: a + b };
    }
    if (range === 100) {
      a = ri(rnd, 10, 90);              /* b 也保证两位数 */
      b = ri(rnd, 10, 100 - a);
    } else {
      a = ri(rnd, 1, 19);
      b = ri(rnd, 1, 20 - a);
    }
    return { a: a, op: '+', b: b, ans: a + b };
  }

  function genSub(rnd, range) {
    var a, b;
    if (range === 10) {
      a = ri(rnd, 1, 10);
      b = ri(rnd, 1, a);
      return { a: a, op: '-', b: b, ans: a - b };
    }
    if (range === 100) {
      a = ri(rnd, 10, 99);
      b = ri(rnd, 10, a);
    } else {
      a = ri(rnd, 1, 20);
      b = ri(rnd, 1, a);
    }
    return { a: a, op: '-', b: b, ans: a - b };
  }

  function genMix(rnd, range) {
    if (rnd() < 0.5) return genAdd(rnd, range);
    return genSub(rnd, range);
  }

  var GEN = { add: genAdd, sub: genSub, mix: genMix };

  function genQuestion(type, rnd, range) {
    var fn = GEN[type] || genAdd;
    return fn(rnd, range);
  }

  /* 生成一套竖式题：尽量不出重复题；重试次数有上限，绝不会卡死 */
  function generateVertical(type, range, count, seed) {
    var rnd = makeRnd(seed);
    var list = [];
    var seen = {};
    for (var i = 0; i < count; i++) {
      var q = null;
      var key = '';
      var tries = 0;
      do {
        q = genQuestion(type, rnd, range);
        key = q.a + q.op + q.b;
        tries++;
      } while (seen[key] && tries < 60);
      seen[key] = 1;
      list.push({ n: i + 1, a: q.a, op: q.op, b: q.b, ans: q.ans });
    }
    return list;
  }

  /* ------------------------------------------------------------------ *
   * 口诀文字：三四十二、一一得一、二五一十……
   * ------------------------------------------------------------------ */
  function cnNum(n) {
    if (n < 10) return CN[n];
    if (n === 10) return '一十';        /* 口诀里读「二五一十」 */
    if (n < 20) return '十' + CN[n - 10];
    var t = Math.floor(n / 10);
    var u = n % 10;
    return CN[t] + '十' + (u ? CN[u] : '');
  }
  function mnemonic(a, b) {
    var lo = Math.min(a, b);
    var hi = Math.max(a, b);
    var p = lo * hi;
    return CN[lo] + CN[hi] + (p < 10 ? '得' : '') + cnNum(p);
  }

  /* ------------------------------------------------------------------ *
   * 排版计算（node 测试会直接调用）
   * ------------------------------------------------------------------ */
  function tableMetrics(style) {
    var cells = style === 'square' ? 81 : 45;
    var innerW = T_CELL_W - 3;          /* 左右各 1.5mm 内边距 */
    var fmm = Math.min(innerW / 3.6, T_CELL_H * 0.5);
    var fpt = Math.floor(fmm * 2.8346 * 2) / 2;
    if (fpt > 16) fpt = 16;
    if (fpt < 9) fpt = 9;
    var mpt = Math.floor(fpt * 0.64 * 2) / 2;
    if (mpt < 7) mpt = 7;
    var tableH = T_ROWS * T_CELL_H;
    return {
      style: style === 'square' ? 'square' : 'triangle',
      rows: T_ROWS,
      cells: cells,
      cellW: T_CELL_W,
      cellH: T_CELL_H,
      tableH: tableH,
      headH: HEAD_MM,
      footH: FOOT_MM,
      totalH: HEAD_MM + tableH + FOOT_MM,
      formulaPt: fpt,
      mnemonicPt: mpt
    };
  }

  function verticalMetrics(count) {
    var rows = Math.ceil(count / 2);
    var avail = PAGE_H - HEAD_MM - FOOT_MM - SAFE_MM;
    var rowH = (avail - (rows - 1) * V_GAP) / rows;
    if (rowH > V_ROW_MAX) rowH = V_ROW_MAX;
    rowH = Math.floor(rowH * 10) / 10;
    var tableH = rows * rowH + (rows - 1) * V_GAP;

    var fmm = Math.min(8.5, (rowH - 11) / 2.3);
    var fpt = Math.floor(fmm * 2.8346);
    if (fpt > 24) fpt = 24;
    if (fpt < 13) fpt = 13;
    var realFmm = fpt / 2.8346;
    var ansMm = rowH - 3.2 - 2 * 1.15 * realFmm - 1;
    if (ansMm < 4) ansMm = 4;

    return {
      rows: rows,
      rowH: rowH,
      gap: V_GAP,
      tableH: tableH,
      headH: HEAD_MM,
      footH: FOOT_MM,
      totalH: HEAD_MM + tableH + FOOT_MM,
      fontPt: fpt,
      ansMm: ansMm,
      boxW: 60,
      colW: (PAGE_W - V_COL_GAP) / 2
    };
  }

  /* 口诀表的行 / 格数据：三角形第 r 行 r 格，方形每行 9 格 */
  function tableRows(style) {
    var out = [];
    for (var r = 1; r <= T_ROWS; r++) {
      var row = [];
      var n = style === 'square' ? T_COLS : r;
      for (var c = 1; c <= n; c++) row.push({ c: c, r: r, p: c * r });
      out.push(row);
    }
    return out;
  }

  /* ------------------------------------------------------------------ *
   * node 里只导出纯逻辑，不碰 DOM
   * ------------------------------------------------------------------ */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) {
      module.exports = {
        makeRnd: makeRnd,
        genAdd: genAdd,
        genSub: genSub,
        genMix: genMix,
        generateVertical: generateVertical,
        tableRows: tableRows,
        tableMetrics: tableMetrics,
        verticalMetrics: verticalMetrics,
        mnemonic: mnemonic,
        cnNum: cnNum,
        PAGE_W: PAGE_W,
        PAGE_H: PAGE_H,
        TYPES: Object.keys(GEN),
        COUNTS: COUNTS,
        RANGES: RANGES
      };
    }
    return;
  }

  /* ------------------------------------------------------------------ *
   * DOM 小工具：只用 textContent，不拼 HTML 字符串
   * ------------------------------------------------------------------ */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = String(txt);
    return n;
  }

  /* ------------------------------------------------------------------ *
   * 状态
   * ------------------------------------------------------------------ */
  var cfg = {
    mode: 'table',
    style: 'triangle',
    blank: 0,
    mnemonic: 0,
    type: 'add',
    range: 20,
    count: 12,
    ans: 0,
    seed: 0
  };

  function newSeed() {
    return (Math.floor(Math.random() * 899999) + 100000) >>> 0;
  }
  function typeText() {
    return (cfg.range === 10 ? '10 以内' : cfg.range === 100 ? '100 以内' : '20 以内') + (TYPE_NAME[cfg.type] || '加法');
  }
  function pageTotal() {
    return cfg.mode === 'vertical' && cfg.ans ? 2 : 1;
  }

  /* ------------------------------------------------------------------ *
   * URL：手写查询串，顺序固定，方便眼看 / 分享
   * ------------------------------------------------------------------ */
  function getQuery() {
    var out = {};
    var s = String(location.search || '');
    if (s.charAt(0) === '?') s = s.slice(1);
    if (!s) return out;
    var parts = s.split('&');
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      var eq = parts[i].indexOf('=');
      var k = eq < 0 ? parts[i] : parts[i].slice(0, eq);
      var v = eq < 0 ? '' : parts[i].slice(eq + 1);
      try {
        k = decodeURIComponent(k.replace(/\+/g, ' '));
        v = decodeURIComponent(v.replace(/\+/g, ' '));
      } catch (e) {
        /* 坏转义就按原文用 */
      }
      out[k] = v;
    }
    return out;
  }

  function readURL() {
    var q = getQuery();
    if (q.mode === 'vertical') cfg.mode = 'vertical';
    if (q.mode === 'table') cfg.mode = 'table';

    if (q.style === 'square') cfg.style = 'square';
    if (q.style === 'triangle') cfg.style = 'triangle';

    if (q.blank === '1') cfg.blank = 1;
    if (q.blank === '0') cfg.blank = 0;
    if (q.mn === '1') cfg.mnemonic = 1;
    if (q.mn === '0') cfg.mnemonic = 0;

    if (q.type === 'add' || q.type === 'sub' || q.type === 'mix') cfg.type = q.type;
    if (q.range === '10') cfg.range = 10;
    else if (q.range === '20') cfg.range = 20;
    if (q.range === '100') cfg.range = 100;

    var c = parseInt(q.count, 10);
    if (COUNTS.indexOf(c) >= 0) cfg.count = c;
    if (q.ans === '1') cfg.ans = 1;
    if (q.ans === '0') cfg.ans = 0;

    var s = parseInt(q.seed, 10);
    if (!isNaN(s) && s > 0) cfg.seed = s >>> 0;
  }

  function writeURL() {
    var qs;
    if (cfg.mode === 'vertical') {
      qs = 'mode=vertical&type=' + cfg.type + '&range=' + cfg.range +
        '&count=' + cfg.count + '&ans=' + (cfg.ans ? 1 : 0) + '&seed=' + cfg.seed;
    } else {
      qs = 'mode=table&style=' + cfg.style + '&blank=' + (cfg.blank ? 1 : 0) +
        '&mn=' + (cfg.mnemonic ? 1 : 0);
    }
    try {
      history.replaceState(null, '', location.pathname + '?' + qs);
    } catch (e) {
      /* file:// 下个别浏览器不让改地址栏，工具照常能用 */
    }
  }

  /* ------------------------------------------------------------------ *
   * 纸张骨架
   * ------------------------------------------------------------------ */
  function pageHead(title, fields) {
    var h = el('div', 'ph');
    h.appendChild(el('div', 'ph-title', title));
    var meta = el('div', 'ph-meta');
    for (var i = 0; i < fields.length; i++) {
      var s = el('span');
      s.appendChild(document.createTextNode(fields[i]));
      s.appendChild(el('i'));
      meta.appendChild(s);
    }
    h.appendChild(meta);
    return h;
  }
  function pageFoot(left, right) {
    var f = el('div', 'pfoot');
    f.appendChild(el('span', '', left));
    f.appendChild(el('span', '', right));
    return f;
  }
  function pageWrap(pi, total) {
    var wrap = el('div', 'sheet-wrap');
    var sheet = el('article', 'sheet');
    wrap.appendChild(sheet);
    return { wrap: wrap, sheet: sheet, pi: pi, total: total };
  }

  /* ------------------------------------------------------------------ *
   * A. 乘法口诀表
   * ------------------------------------------------------------------ */
  function buildTablePage() {
    var m = tableMetrics(cfg.style);
    var page = pageWrap(1, 1);
    var sheet = page.sheet;

    sheet.style.setProperty('--ch', m.cellH.toFixed(2) + 'mm');
    sheet.style.setProperty('--tfs', m.formulaPt + 'pt');
    sheet.style.setProperty('--mfs', m.mnemonicPt + 'pt');

    sheet.appendChild(pageHead('乘法口诀表', ['姓名', '日期']));

    var grid = el('div', 'tg');
    var rows = tableRows(cfg.style);
    for (var i = 0; i < rows.length; i++) {
      var rowEl = el('div', 'trow');
      for (var j = 0; j < rows[i].length; j++) {
        var it = rows[i][j];
        var cell = el('div', 'tcell');
        cell.appendChild(el('span', 'tf',
          it.c + '×' + it.r + '=' + (cfg.blank ? '□' : String(it.p))));
        if (cfg.mnemonic) {
          cell.appendChild(el('span', 'tm', mnemonic(it.c, it.r)));
        }
        rowEl.appendChild(cell);
      }
      grid.appendChild(rowEl);
    }
    sheet.appendChild(grid);

    var left = (cfg.style === 'square' ? '方形 9×9 · 81 格' : '三角形 · 45 格');
    if (cfg.blank) left += ' · 留空练习';
    if (cfg.mnemonic) left += ' · 口诀文字版';
    sheet.appendChild(pageFoot(left, '第 1 / 1 页'));

    return page.wrap;
  }

  /* ------------------------------------------------------------------ *
   * B. 竖式计算
   * ------------------------------------------------------------------ */
  function buildVerticalPage(list, m) {
    var total = pageTotal();
    var page = pageWrap(1, total);
    var sheet = page.sheet;

    sheet.style.setProperty('--vh', m.rowH.toFixed(2) + 'mm');
    sheet.style.setProperty('--vfs', m.fontPt + 'pt');
    sheet.style.setProperty('--vans', m.ansMm.toFixed(2) + 'mm');

    sheet.appendChild(pageHead('竖式计算', ['姓名', '日期', '用时', '得分']));

    var grid = el('div', 'vgrid');
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      var cell = el('div', 'vq');
      var box = el('div', 'vbox');
      box.appendChild(el('span', 'vno', q.n + '.'));

      var calc = el('div', 'vcalc');
      var r1 = el('div', 'vrow');
      r1.appendChild(el('span', 'vop', ''));
      r1.appendChild(el('span', 'vnum', String(q.a)));
      var r2 = el('div', 'vrow');
      r2.appendChild(el('span', 'vop', q.op));
      r2.appendChild(el('span', 'vnum', String(q.b)));
      calc.appendChild(r1);
      calc.appendChild(r2);
      calc.appendChild(el('div', 'vrule'));
      calc.appendChild(el('div', 'vans'));

      box.appendChild(calc);
      cell.appendChild(box);
      grid.appendChild(cell);
    }
    sheet.appendChild(grid);

    sheet.appendChild(pageFoot(
      typeText() + ' · 共 ' + list.length + ' 题',
      '第 1 / ' + total + ' 页'
    ));

    return page.wrap;
  }

  function buildAnswerPage(list) {
    var total = pageTotal();
    var page = pageWrap(2, total);
    var sheet = page.sheet;

    sheet.appendChild(pageHead('答案 · 竖式计算', []));

    var grid = el('div', 'anslist');
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      var item = el('div', 'aitem');
      item.appendChild(el('span', 'ano', q.n + '.'));
      item.appendChild(el('span', 'aeq',
        q.a + ' ' + q.op + ' ' + q.b + ' = ' + q.ans));
      grid.appendChild(item);
    }
    sheet.appendChild(grid);

    sheet.appendChild(pageFoot(
      typeText() + ' · 参考答案',
      '第 2 / ' + total + ' 页'
    ));

    return page.wrap;
  }

  /* ------------------------------------------------------------------ *
   * 渲染
   * ------------------------------------------------------------------ */
  function updateInfo() {
    var total = pageTotal();
    var status, info, hint;

    if (cfg.mode === 'vertical') {
      status = cfg.count + ' 题 · ' + total + ' 页' + (cfg.ans ? ' · 附答案' : '');
      info = typeText() + ' · 共 ' + cfg.count + ' 题 · 共 ' + total + ' 页';
      hint = '共 ' + total + ' 页' +
        (cfg.ans ? '（练习 1 页 + 答案 1 页）' : '（A4 纵向）');
    } else {
      var cells = cfg.style === 'square' ? 81 : 45;
      var shape = cfg.style === 'square' ? '方形 9×9' : '三角形';
      status = shape + ' · ' + cells + ' 格 · 1 页';
      info = (cfg.style === 'square' ? '方形 9×9 口诀表' : '三角形口诀表') +
        ' · ' + cells + ' 格 · 共 1 页';
      hint = '共 1 页（A4 纵向，' + cells + ' 格）';
    }

    $('#status').textContent = status;
    $('#sheetInfo').textContent = info + ' · 预览即打印';
    $('#pageHint').textContent = hint;
  }

  function fit() {
    var stage = $('.stage');
    if (!stage) return;
    var w = stage.clientWidth;
    if (!w) return;
    var s = Math.min(1, (w - 24) / (PAPER_W * MM));
    if (s < 0.2) s = 0.2;
    s = Math.round(s * 1000) / 1000;
    document.documentElement.style.setProperty('--fit', String(s));
  }

  function render() {
    var host = $('#sheets');
    if (!host) return;
    while (host.firstChild) host.removeChild(host.firstChild);

    if (cfg.mode === 'vertical') {
      if (!cfg.seed) cfg.seed = newSeed();
      var list = generateVertical(cfg.type, cfg.range, cfg.count, cfg.seed);
      host.appendChild(buildVerticalPage(list, verticalMetrics(cfg.count)));
      if (cfg.ans) host.appendChild(buildAnswerPage(list));
    } else {
      host.appendChild(buildTablePage());
    }

    updateInfo();
    fit();
  }

  /* ------------------------------------------------------------------ *
   * 控件
   * ------------------------------------------------------------------ */
  function markGroup(name, value) {
    var nodes = $$('[data-seg="' + name + '"]');
    for (var i = 0; i < nodes.length; i++) {
      var on = nodes[i].getAttribute('data-val') === String(value);
      nodes[i].className = 'segbtn' + (on ? ' on' : '');
      nodes[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function syncControls() {
    markGroup('mode', cfg.mode);
    markGroup('style', cfg.style);
    markGroup('type', cfg.type);
    markGroup('range', cfg.range);
    markGroup('count', cfg.count);
    $('#blank').checked = !!cfg.blank;
    $('#mnemonic').checked = !!cfg.mnemonic;
    $('#answers').checked = !!cfg.ans;
    $('#grpTable').hidden = cfg.mode !== 'table';
    $('#grpVertical').hidden = cfg.mode !== 'vertical';
  }

  function onChange() {
    syncControls();
    writeURL();
    render();
  }

  function copyLink() {
    var btn = $('#copy');
    var restore = '复制分享链接';
    var fallback = function () { window.prompt('复制这个链接：', location.href); };
    var done = function () {
      btn.textContent = '✓ 已复制';
      setTimeout(function () { btn.textContent = restore; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(done, fallback);
    } else {
      fallback();
    }
  }

  function bindSeg(name, handler) {
    var nodes = $$('[data-seg="' + name + '"]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].addEventListener('click', function () {
        handler(this.getAttribute('data-val'));
      });
    }
  }

  function bind() {
    bindSeg('mode', function (v) {
      if (v === cfg.mode) return;
      cfg.mode = v;
      if (v === 'vertical' && !cfg.seed) cfg.seed = newSeed();
      onChange();
    });
    bindSeg('style', function (v) {
      if (v === cfg.style) return;
      cfg.style = v;
      onChange();
    });
    bindSeg('type', function (v) {
      if (v === cfg.type) return;
      cfg.type = v;
      onChange();
    });
    bindSeg('range', function (v) {
      var n = parseInt(v, 10);
      if (n === cfg.range) return;
      cfg.range = n;
      onChange();
    });
    bindSeg('count', function (v) {
      var n = parseInt(v, 10);
      if (n === cfg.count) return;
      cfg.count = n;
      onChange();
    });

    $('#blank').addEventListener('change', function () {
      cfg.blank = this.checked ? 1 : 0;
      onChange();
    });
    $('#mnemonic').addEventListener('change', function () {
      cfg.mnemonic = this.checked ? 1 : 0;
      onChange();
    });
    $('#answers').addEventListener('change', function () {
      cfg.ans = this.checked ? 1 : 0;
      onChange();
    });
    $('#regen').addEventListener('click', function () {
      if (cfg.mode !== 'vertical') return;
      cfg.seed = newSeed();
      onChange();
    });
    $('#copy').addEventListener('click', copyLink);
    $('#print').addEventListener('click', function () { window.print(); });

    var timer = null;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(fit, 120);
    });
  }

  /* ------------------------------------------------------------------ *
   * 启动
   * ------------------------------------------------------------------ */
  readURL();
  if (cfg.mode === 'vertical' && !cfg.seed) cfg.seed = newSeed();
  bind();
  syncControls();
  writeURL();
  render();
})();
