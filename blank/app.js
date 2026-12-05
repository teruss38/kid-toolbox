/* 空白练习纸 —— 纯原生 JS（ES5 写法），无框架、无网络请求。
   双击 index.html 用 file:// 打开也能用。
   排版数字集中在 layout* 函数里，并用同一组数字生成预览，避免“算一套、画一套”。 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 版面常量（mm）
   * A4 210×297，四边各 12mm 页边 → 内容区 186×273。
   * ------------------------------------------------------------------ */
  var PAPER_W = 210;
  var PAPER_H = 297;
  var INNER_W = 186;
  var INNER_H = 273;

  var HEAD_MM = 18;          /* 页眉 15mm + 下方 3mm 间距 */
  var FOOT_MM = 8;           /* 页脚 5mm + 上方 3mm 间距 */
  var BODY_MM = INNER_H - HEAD_MM - FOOT_MM;   /* 247mm */

  var LINE_PITCH = 16;       /* 四线三格每行占高 */
  var LINE_RULE_H = 9;       /* 四线三格高度固定 9mm */
  var SIDE_MM = 12;
  var SIDE_GAP = 2;

  var V_GAP = 4;
  var V_ROWS = 4;
  var V_GRID_MM = BODY_MM - 3;   /* 竖式网格比正文区少 3mm，留一点余量 */

  var TYPE_NAME = {
    line: '四线三格',
    grid: '作文方格',
    tian: '田字格',
    vertical: '竖式'
  };

  var activeType = 'line';

  /* ------------------------------------------------------------------ *
   * 纯排版：既给浏览器渲染用，也能在 node 里直接 require 做验证
   * ------------------------------------------------------------------ */
  function floor2(n) {
    return Math.floor(n * 100 + 0.000001) / 100;
  }

  function pick(value, allowed, fallback) {
    var n = parseInt(value, 10);
    for (var i = 0; i < allowed.length; i++) {
      if (n === allowed[i]) return n;
    }
    return fallback;
  }

  function layoutLine(cfg) {
    cfg = cfg || {};
    var rows = pick(cfg.rows, [8, 10, 12, 15], 12);
    var side = !!cfg.side;
    var contentW = INNER_W - (side ? (SIDE_MM + SIDE_GAP) : 0);
    var contentH = rows * LINE_PITCH;
    var total = HEAD_MM + contentH + FOOT_MM;
    return {
      type: 'line',
      rows: rows,
      cols: 1,
      cells: 0,
      lines: rows,
      side: side,
      ruleMM: LINE_RULE_H,
      pitchMM: LINE_PITCH,
      contentWmm: contentW,
      contentHmm: contentH,
      totalMM: total,
      fits: total <= INNER_H + 1e-9 && contentW <= INNER_W + 1e-9
    };
  }

  function layoutGrid(cfg) {
    cfg = cfg || {};
    var cols = pick(cfg.cols, [15, 20], 20);
    var wantedRows = pick(cfg.rows, [10, 15, 20], 15);
    var wantedCell = pick(cfg.cell, [8, 9, 10], 9);

    /* 稿纸格是正方形；20 列 × 10mm 会超过 186mm 纸宽，按纸宽自动缩到 9.3mm。 */
    var maxCell = floor2(INNER_W / cols);
    var cell = Math.min(wantedCell, maxCell);
    var maxRows = Math.floor((BODY_MM + 1e-9) / cell);
    var rows = Math.min(wantedRows, maxRows);

    var width = cols * cell;
    var height = rows * cell;
    var total = HEAD_MM + height + FOOT_MM;

    return {
      type: 'grid',
      rows: rows,
      rowsWanted: wantedRows,
      cols: cols,
      cells: rows * cols,
      cellMM: cell,
      cellWantedMM: wantedCell,
      widthMM: width,
      heightMM: height,
      maxRows: maxRows,
      totalMM: total,
      widthShrunk: cell < wantedCell - 0.001,
      rowsTrimmed: rows < wantedRows,
      fits: total <= INNER_H + 1e-9 && width <= INNER_W + 1e-9
    };
  }

  function layoutTian(cfg) {
    cfg = cfg || {};
    var cols = pick(cfg.cols, [8, 10, 12], 10);
    var cell = INNER_W / cols;
    var rows = Math.floor((BODY_MM + 1e-9) / cell);
    var height = rows * cell;
    var total = HEAD_MM + height + FOOT_MM;
    return {
      type: 'tian',
      rows: rows,
      cols: cols,
      cells: rows * cols,
      cellMM: cell,
      widthMM: INNER_W,
      heightMM: height,
      totalMM: total,
      fits: total <= INNER_H + 1e-9
    };
  }

  function layoutVertical(cfg) {
    cfg = cfg || {};
    var count = pick(cfg.count, [8, 12, 16], 12);
    var cols = count === 8 ? 2 : (count === 12 ? 3 : 4);
    var total = HEAD_MM + V_GRID_MM + FOOT_MM;
    var cardW = (INNER_W - V_GAP * (cols - 1)) / cols;
    var rowH = (V_GRID_MM - V_GAP * (V_ROWS - 1)) / V_ROWS;
    return {
      type: 'vertical',
      rows: V_ROWS,
      cols: cols,
      cells: count,
      count: count,
      cardWmm: cardW,
      cardHmm: rowH,
      gridHmm: V_GRID_MM,
      totalMM: total,
      fits: total <= INNER_H + 1e-9
    };
  }

  /* ------------------------------------------------------------------ *
   * 浏览器里的 DOM 工具
   * ------------------------------------------------------------------ */
  function $(id) {
    return document.getElementById(id);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      return '&#39;';
    });
  }

  function trim(s) {
    return String(s == null ? '' : s).replace(/^\s+|\s+$/g, '');
  }

  function fmtMM(n) {
    var rounded = Math.round(n * 10) / 10;
    return String(rounded).replace(/\.0$/, '');
  }

  function numberText(n) {
    return String(n);
  }

  /* ------------------------------------------------------------------ *
   * 可打印页的骨架
   * ------------------------------------------------------------------ */
  function metaHTML(show) {
    if (!show) return '';
    return '<div class="ph-meta"><span>姓名<i></i></span><span>日期<i></i></span><span>得分<i></i></span></div>';
  }

  function pageHTML(cfg, page, pageNo, total) {
    var info = page.info ? '<div class="ph-info">' + esc(page.info) + '</div>' : '';
    var label = 'A4 预览：' + (cfg.title || '练习纸') + '，第 ' + pageNo + ' 页，共 ' + total + ' 页';
    return '<div class="page-wrap">' +
      '<div class="sheet" role="img" aria-label="' + esc(label) + '">' +
        '<div class="page-head">' +
          '<div class="ph-main">' +
            '<div class="ph-title">' + esc(cfg.title || '练习纸') + '</div>' +
            '<div class="ph-sub">' + esc(page.subtitle || '') + '</div>' +
          '</div>' +
          '<div class="ph-side">' + metaHTML(cfg.showMeta) + info + '</div>' +
        '</div>' +
        '<div class="page-body">' + page.body + '</div>' +
        '<div class="page-foot"><span>第 ' + pageNo + ' / ' + total + ' 页</span></div>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ *
   * 四线三格
   * ------------------------------------------------------------------ */
  function lineSVG(widthMM, withSample) {
    var w = Number(widthMM).toFixed(3);
    var out = [];
    out.push('<svg class="ln-svg" viewBox="0 0 ' + w + ' 9" preserveAspectRatio="none" aria-hidden="true" focusable="false">');
    out.push('<line class="ln-rail" x1="0" y1="0" x2="' + w + '" y2="0"/>');
    out.push('<line class="ln-mid" x1="0" y1="3" x2="' + w + '" y2="3"/>');
    out.push('<line class="ln-base" x1="0" y1="6" x2="' + w + '" y2="6"/>');
    out.push('<line class="ln-rail" x1="0" y1="9" x2="' + w + '" y2="9"/>');
    if (withSample) {
      out.push('<text class="ln-sample" x="4" y="6" font-size="6">a</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  function buildLine(cfg) {
    var L = layoutLine(cfg);
    var rows = [];
    for (var i = 0; i < L.rows; i++) {
      rows.push('<div class="ln-row">' +
        (L.side ? '<span class="ln-side">' + numberText(i + 1) + '</span>' : '') +
        '<div class="ln-main">' + lineSVG(L.contentWmm, !!cfg.sample) + '</div>' +
      '</div>');
    }
    var body = '<div class="ln-wrap">' + rows.join('') + '</div>';
    return {
      pages: [{
        body: body,
        subtitle: '四线三格 · 线高 ' + LINE_RULE_H + 'mm',
        info: ''
      }],
      panelNote: '',
      layout: L
    };
  }

  /* ------------------------------------------------------------------ *
   * 作文方格
   * ------------------------------------------------------------------ */
  function buildGrid(cfg) {
    var L = layoutGrid(cfg);
    var cells = [];
    for (var r = 0; r < L.rows; r++) {
      for (var c = 0; c < L.cols; c++) {
        var cls = 'csq';
        if (r === 0) cls += ' row-first';
        if (c === 0) cls += ' col-first';
        if (c === L.cols - 1) cls += ' col-last';
        if (r === L.rows - 1) cls += ' row-last';
        if (cfg.rule5 && (r + 1) % 5 === 0) cls += ' deep';
        cells.push('<span class="' + cls + '" aria-hidden="true"></span>');
      }
    }
    var grid = '<div class="cgrid" style="grid-template-columns:repeat(' + L.cols + ',' + L.cellMM + 'mm);' +
      'grid-auto-rows:' + L.cellMM + 'mm;width:' + L.widthMM + 'mm">' + cells.join('') + '</div>';

    var info = '';
    if (cfg.showCount) {
      info = '每行 ' + L.cols + ' 字 × ' + L.rows + ' 行 = ' + (L.cols * L.rows) + ' 字';
    }

    var panel = '实际按 ' + fmtMM(L.cellMM) + 'mm 方格排，' + L.cols + ' 列 × ' + L.rows +
      ' 行，共 ' + L.cells + ' 格。';
    if (L.widthShrunk) {
      panel += ' ' + L.cols + ' 列用 ' + L.cellWantedMM + 'mm 会超宽，已按纸宽缩到 ' + fmtMM(L.cellMM) + 'mm。';
    }
    if (L.rowsTrimmed) {
      panel += ' 按纸高只放得下 ' + L.maxRows + ' 行，已自动减行。';
    }

    return {
      pages: [{
        body: '<div class="grid-wrap">' + grid + '</div>',
        subtitle: '作文方格 · 每格一字，标点也占一格',
        info: info
      }],
      panelNote: panel,
      layout: L
    };
  }

  /* ------------------------------------------------------------------ *
   * 田字格 / 米字格
   * ------------------------------------------------------------------ */
  function tianSVG(L, mode) {
    var w = L.widthMM;
    var h = L.heightMM;
    var cell = L.cellMM;
    var out = [];
    var r, c, x, y;

    out.push('<svg class="tz-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" ' +
      'style="width:' + w + 'mm;height:' + h + 'mm" aria-hidden="true" focusable="false">');
    out.push('<rect class="tz-border" x="0" y="0" width="' + w + '" height="' + h + '"/>');

    for (c = 1; c < L.cols; c++) {
      x = c * cell;
      out.push('<line class="tz-grid" x1="' + x + '" y1="0" x2="' + x + '" y2="' + h + '"/>');
    }
    for (r = 1; r < L.rows; r++) {
      y = r * cell;
      out.push('<line class="tz-grid" x1="0" y1="' + y + '" x2="' + w + '" y2="' + y + '"/>');
    }

    /* 和 tianzige 的线样式保持一致：内部辅助线是浅色虚线。 */
    for (r = 0; r < L.rows; r++) {
      for (c = 0; c < L.cols; c++) {
        x = c * cell;
        y = r * cell;
        out.push('<line class="tz-cross" x1="' + x + '" y1="' + (y + cell / 2) + '" x2="' + (x + cell) + '" y2="' + (y + cell / 2) + '"/>');
        out.push('<line class="tz-cross" x1="' + (x + cell / 2) + '" y1="' + y + '" x2="' + (x + cell / 2) + '" y2="' + (y + cell) + '"/>');
        if (mode === 'mi') {
          out.push('<line class="tz-cross" x1="' + x + '" y1="' + y + '" x2="' + (x + cell) + '" y2="' + (y + cell) + '"/>');
          out.push('<line class="tz-cross" x1="' + (x + cell) + '" y1="' + y + '" x2="' + x + '" y2="' + (y + cell) + '"/>');
        }
      }
    }
    out.push('</svg>');
    return out.join('');
  }

  function buildTian(cfg) {
    var L = layoutTian(cfg);
    var mode = cfg.mode === 'mi' ? 'mi' : 'tian';
    var name = mode === 'mi' ? '米字格' : '田字格';
    return {
      pages: [{
        body: '<div class="tz-wrap">' + tianSVG(L, mode) + '</div>',
        subtitle: '每行 ' + L.cols + ' 格 · 自动铺满 ' + L.rows + ' 行',
        info: ''
      }],
      panelNote: name + '：每格约 ' + fmtMM(L.cellMM) + 'mm，自动排 ' + L.rows + ' 行，共 ' + L.cells + ' 格。',
      layout: L
    };
  }

  /* ------------------------------------------------------------------ *
   * 竖式
   * ------------------------------------------------------------------ */
  function kindName(kind) {
    if (kind === 'sub') return '减法';
    if (kind === 'mix') return '加减混合';
    return '加法';
  }

  function rangeName(range) {
    return range === '100' ? '100 以内（两位数）' : '20 以内';
  }

  function signFor(cfg, i) {
    if (!cfg.sign) return '';
    if (cfg.kind === 'sub') return '-';
    if (cfg.kind === 'mix') return i % 2 === 0 ? '+' : '-';
    return '+';
  }

  function buildVertical(cfg) {
    var L = layoutVertical(cfg);
    var cards = [];
    for (var i = 0; i < L.count; i++) {
      var sign = signFor(cfg, i);
      cards.push('<div class="v-card">' +
        '<span class="v-no">' + (i + 1) + '</span>' +
        '<div class="v-form">' +
          '<div class="v-top"></div>' +
          '<div class="v-rule"><span class="v-line"></span>' +
            (sign ? '<span class="v-op">' + sign + '</span>' : '') +
          '</div>' +
          '<div class="v-ans"></div>' +
        '</div>' +
      '</div>');
    }
    var grid = '<div class="v-grid" style="grid-template-columns:repeat(' + L.cols + ',minmax(0,1fr))">' +
      cards.join('') + '</div>';

    return {
      pages: [{
        body: grid,
        subtitle: '竖式要对齐数位，横线下的答案也要对齐。',
        info: rangeName(cfg.range) + ' · ' + kindName(cfg.kind) + ' · ' + L.count + ' 题'
      }],
      panelNote: '空白竖式：' + L.count + ' 格（' + L.cols + ' 列 × ' + L.rows + ' 行），只排框，不出题。',
      layout: L
    };
  }

  /* ------------------------------------------------------------------ *
   * 读设置、渲染
   * ------------------------------------------------------------------ */
  function readConfig() {
    var cfg = {
      type: activeType,
      title: trim($('title').value) || '练习纸',
      showMeta: $('showMeta').checked
    };
    if (activeType === 'line') {
      cfg.rows = parseInt($('lineRows').value, 10);
      cfg.side = $('lineSide').checked;
      cfg.sample = $('lineSample').checked;
    } else if (activeType === 'grid') {
      cfg.cols = parseInt($('gridCols').value, 10);
      cfg.rows = parseInt($('gridRows').value, 10);
      cfg.cell = parseInt($('gridCell').value, 10);
      cfg.rule5 = $('gridRule').checked;
      cfg.showCount = $('gridCount').checked;
    } else if (activeType === 'tian') {
      cfg.cols = parseInt($('tianCols').value, 10);
      cfg.mode = $('tianMode').value;
    } else if (activeType === 'vertical') {
      cfg.kind = $('vKind').value;
      cfg.range = $('vRange').value;
      cfg.count = parseInt($('vCount').value, 10);
      cfg.sign = $('vSign').checked;
    }
    return cfg;
  }

  function build(cfg) {
    if (activeType === 'grid') return buildGrid(cfg);
    if (activeType === 'tian') return buildTian(cfg);
    if (activeType === 'vertical') return buildVertical(cfg);
    return buildLine(cfg);
  }

  function setNote(id, text) {
    var el = $(id);
    if (!el) return;
    if (text) {
      el.textContent = text;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  function render() {
    var cfg = readConfig();
    var result = build(cfg);
    var pages = result.pages;
    var total = pages.length;
    var html = [];
    var i;

    for (i = 0; i < total; i++) {
      html.push(pageHTML(cfg, pages[i], i + 1, total));
    }

    $('preview').innerHTML = html.join('');
    $('status').textContent = '共 ' + total + ' 页';
    $('panelInfo').textContent = '共 ' + total + ' 页';
    $('stageInfo').textContent = '共 ' + total + ' 页 · A4 纵向';

    if (activeType === 'grid') setNote('gridNote', result.panelNote);
    if (activeType === 'tian') setNote('tianNote', result.panelNote);

    fit();
  }

  /* 把 210mm 宽的 A4 预览缩放到舞台宽度内；打印时 CSS 会取消 transform。 */
  function fit() {
    var preview = $('preview');
    if (!preview) return;
    var available = preview.clientWidth;
    if (!available) return;
    var pagePx = PAPER_W * 96 / 25.4;
    var scale = available / pagePx;
    if (scale > 1) scale = 1;
    if (scale < 0.1) scale = 0.1;
    document.documentElement.style.setProperty('--fit', scale.toFixed(4));
  }

  function scheduleFit() {
    window.clearTimeout(scheduleFit.timer);
    scheduleFit.timer = window.setTimeout(fit, 100);
  }

  /* ------------------------------------------------------------------ *
   * 类型切换与 URL
   * ------------------------------------------------------------------ */
  function typeFromURL() {
    var m = location.search.match(/[?&]type=(line|grid|tian|vertical)(?:[&#]|$)/);
    return m ? m[1] : 'line';
  }

  /* 姓名栏开关也存链接：刷新 / 分享后还是同一个版式 */
  function metaFromURL() {
    var m = location.search.match(/[?&]meta=(0|1)(?:[&#]|$)/);
    return m ? m[1] === '1' : true;
  }

  function writeTypeURL(type) {
    try {
      if (window.history && window.history.replaceState) {
        var meta = $('showMeta').checked ? '1' : '0';
        window.history.replaceState(null, '', '?type=' + type + '&meta=' + meta);
      }
    } catch (e) {
      /* file:// 或隐私设置不允许改地址栏时，页面本身照常工作 */
    }
  }

  function setType(type, persist) {
    if (!TYPE_NAME[type]) type = 'line';
    activeType = type;

    var buttons = document.querySelectorAll('.type-btn');
    var i;
    for (i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute('data-type') === type;
      buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    var opts = document.querySelectorAll('.opts');
    for (i = 0; i < opts.length; i++) {
      opts[i].hidden = opts[i].getAttribute('data-opts') !== type;
    }

    if (persist) writeTypeURL(type);
    render();
  }

  /* ------------------------------------------------------------------ *
   * 启动
   * ------------------------------------------------------------------ */
  function bindEvents() {
    var buttons = document.querySelectorAll('.type-btn');
    var i;
    for (i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        setType(this.getAttribute('data-type'), true);
      });
    }

    $('print').addEventListener('click', function () {
      window.print();
    });

    var panel = document.querySelector('.panel');
    panel.addEventListener('change', render);
    $('title').addEventListener('input', render);
    $('showMeta').addEventListener('change', function () { writeTypeURL(activeType); });
    window.addEventListener('resize', scheduleFit);
  }

  function boot() {
    $('showMeta').checked = metaFromURL();
    bindEvents();
    setType(typeFromURL(), false);
    scheduleFit();
  }

  /* ------------------------------------------------------------------ *
   * node 验证入口：不碰 DOM，只返回纯排版数字
   * ------------------------------------------------------------------ */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      constants: {
        paperW: PAPER_W,
        paperH: PAPER_H,
        innerW: INNER_W,
        innerH: INNER_H,
        head: HEAD_MM,
        body: BODY_MM,
        foot: FOOT_MM,
        lineRule: LINE_RULE_H,
        linePitch: LINE_PITCH,
        verticalGrid: V_GRID_MM
      },
      line: layoutLine,
      grid: layoutGrid,
      tian: layoutTian,
      vertical: layoutVertical
    };
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
