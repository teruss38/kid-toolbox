/* 测试卷 · 看图题的图标库
   ------------------------------------------------------------------
   只画图，不出题。所有图标都是手写的内联 SVG 线条/单色填充：
     - 不用 emoji、不用外部图片、不联网，file:// 直接可用；
     - 描边 #111，实心部分也是 #111（打印时由 style.css 统一压成纯黑）；
     - 每个图标默认 8mm × 8mm，横排间距 2mm，多行行距 1mm；
     - 图标多到一行放不下时，按 maxW 等比缩小图形，但线宽保持 0.5mm
       （打印要求线条 ≥ 0.4mm），所以图缩小也不会糊。

   暴露到 window.EXAM_FIGURES：
     ICONS   ['apple','ball','star','pencil','block','fish','flower']
     NAMES   { apple:'苹果', ... }
     icon(name, count[, opts])       一行 count 个同款图标，返回 SVG 字符串
     figure(kind, rows[, opts])      多行；rows 可以是数字、数组或
                                     [{ count, icon, cross }, ...]
     layout(kind, rows[, opts])      只算尺寸（不生成 SVG），给测试和排版用

   opts：
     size    单个图标边长（mm，默认 8）
     gap     同一行图标间距（mm，默认 2）
     rowGap  行距（mm，默认 1）
     maxW    整幅图最大宽度（mm，默认 0 = 不限）；超了会等比缩小
     pad     四周留白（mm，默认 0.6），给描边留地方
     stroke  线宽（mm，默认 0.5）

   node 里 require 也能用（`module.exports` + `global.EXAM_FIGURES`）。
*/
(function (root) {
  'use strict';

  var SIZE = 8;      /* mm */
  var GAP = 2;       /* mm */
  var ROW_GAP = 1;   /* mm */
  var PAD = 0.6;     /* mm */
  var STROKE = 0.5;  /* mm */

  var ICONS = ['apple', 'ball', 'star', 'pencil', 'block', 'fish', 'flower'];
  var NAMES = {
    apple: '苹果', ball: '球', star: '星星', pencil: '铅笔',
    block: '方块', fish: '鱼', flower: '花'
  };

  /* 7 个 8×8mm 的图标。坐标写死在 0~8 的方框里，统一由外层 g 缩放。 */
  function appleBody() {
    return '<path d="M4 2.2C3.4 1.4 2.2 1.4 1.7 2.4 1.1 3.6 1.5 5.4 2.6 6.5 3.1 7 3.7 6.9 4 6.8 4.3 6.9 4.9 7 5.4 6.5 6.5 5.4 6.9 3.6 6.3 2.4 5.8 1.4 4.6 1.4 4 2.2Z"/>' +
      '<path d="M4 2.1V1"/>' +
      '<path class="solid" fill="#111" d="M4.1 1.7C4.7 1 5.5 .9 6 1 5.9 1.7 5.2 2.1 4.4 2Z"/>';
  }
  function ballBody() {
    return '<circle cx="4" cy="4" r="3"/>' +
      '<path d="M4 1C2.6 2.6 2.6 5.4 4 7"/>' +
      '<path d="M4 1C5.4 2.6 5.4 5.4 4 7"/>';
  }
  function starBody() {
    return '<path class="solid" fill="#111" d="M4 .9 4.852 2.927 7.043 3.111 5.379 4.548 5.881 6.689 4 5.55 2.119 6.689 2.621 4.548 .957 3.111 3.148 2.927Z"/>';
  }
  function pencilBody() {
    return '<path d="M4 7.4 2.7 5.3V1.3H5.3V5.3Z"/>' +
      '<path d="M2.7 2.4H5.3"/>' +
      '<path class="solid" fill="#111" d="M4 7.4 3.38 6.2H4.62Z"/>';
  }
  function blockBody() {
    return '<path d="M1.3 2.6 4 1.2 6.7 2.6V5.6L4 7 1.3 5.6Z"/>' +
      '<path d="M1.3 2.6 4 4 6.7 2.6"/>' +
      '<path d="M4 4V7"/>';
  }
  function fishBody() {
    return '<path d="M6.6 4C6 2.7 4.7 1.9 3.5 2.2 2.5 2.4 1.7 3.2 1.4 4 1.7 4.8 2.5 5.6 3.5 5.8 4.7 6.1 6 5.3 6.6 4Z"/>' +
      '<path d="M1.5 4 .5 2.8V5.2Z"/>' +
      '<circle class="solid" fill="#111" cx="5.4" cy="3.5" r=".28"/>';
  }
  function flowerBody() {
    return '<circle cx="4" cy="1.75" r=".95"/>' +
      '<circle cx="5.4" cy="2.75" r=".95"/>' +
      '<circle cx="4.85" cy="4.35" r=".95"/>' +
      '<circle cx="3.15" cy="4.35" r=".95"/>' +
      '<circle cx="2.6" cy="2.75" r=".95"/>' +
      '<circle class="solid" fill="#111" cx="4" cy="3.3" r=".85"/>' +
      '<path d="M4 4.2V7.4"/>' +
      '<path class="solid" fill="#111" d="M4 5.6C4.9 4.9 5.9 5 6.3 5.4 5.9 6.1 4.8 6.2 4 5.6Z"/>';
  }

  var DRAW = {
    apple: appleBody,
    ball: ballBody,
    star: starBody,
    pencil: pencilBody,
    block: blockBody,
    fish: fishBody,
    flower: flowerBody
  };

  function num(v, d) {
    var n = parseFloat(v);
    return isFinite(n) && n > 0 ? n : d;
  }
  function fmt(n) {
    var r = Math.round(n * 1000) / 1000;
    return String(r);
  }
  function iconName(k) { return DRAW[k] ? k : 'apple'; }

  /* rows 统一成 [{ count, icon, cross }] */
  function normRows(kind, rows) {
    var out = [], i, row;
    if (rows == null) rows = 1;
    if (typeof rows === 'number') rows = [rows];
    if (!(rows && typeof rows.length === 'number')) rows = [1];
    for (i = 0; i < rows.length; i++) {
      row = rows[i];
      if (typeof row === 'number') {
        out.push({ count: Math.max(0, Math.floor(row)), icon: iconName(kind), cross: 0 });
      } else if (row && typeof row === 'object') {
        out.push({
          count: Math.max(0, Math.floor(num(row.count, 0))),
          icon: iconName(row.icon || kind),
          cross: Math.max(0, Math.floor(num(row.cross, 0)))
        });
      } else {
        out.push({ count: 0, icon: iconName(kind), cross: 0 });
      }
    }
    if (!out.length) out.push({ count: 0, icon: iconName(kind), cross: 0 });
    return out;
  }

  /* 纯尺寸计算：返回 mm 数字，不生成 SVG */
  function layout(kind, rows, opts) {
    opts = opts || {};
    var list = normRows(kind, rows);
    var size = num(opts.size, SIZE);
    var gap = num(opts.gap, GAP);
    var rowGap = num(opts.rowGap, ROW_GAP);
    var pad = num(opts.pad, PAD);
    var stroke = num(opts.stroke, STROKE);
    var maxW = num(opts.maxW, 0);

    var maxN = 0, i;
    for (i = 0; i < list.length; i++) if (list[i].count > maxN) maxN = list[i].count;

    var naturalW = pad * 2 + maxN * size + Math.max(0, maxN - 1) * gap;
    var scale = 1;
    if (maxW > 0 && naturalW > maxW && maxN > 0) {
      scale = (maxW - pad * 2) / (maxN * size + Math.max(0, maxN - 1) * gap);
      if (scale < 0.2) scale = 0.2;
    }
    var sSize = size * scale;
    var sGap = gap * scale;
    var sRowGap = rowGap * scale;
    var width = pad * 2 + maxN * sSize + Math.max(0, maxN - 1) * sGap;
    var height = pad * 2 + list.length * sSize + Math.max(0, list.length - 1) * sRowGap;

    return {
      rows: list,
      size: size,
      gap: gap,
      rowGap: rowGap,
      pad: pad,
      stroke: stroke,
      maxW: maxW,
      scale: scale,
      iconSize: sSize,
      iconGap: sGap,
      rowSize: sRowGap,
      width: Math.round(width * 1000) / 1000,
      height: Math.round(height * 1000) / 1000
    };
  }

  function ariaLabel(list) {
    var parts = [], i;
    for (i = 0; i < list.length; i++) {
      parts.push((NAMES[list[i].icon] || '图') + list[i].count + '个');
    }
    return parts.join('，');
  }

  /* 生成 SVG 字符串。kind 是默认图标名（apple/ball/...），rows 见文件头。 */
  function figure(kind, rows, opts) {
    var m = layout(kind, rows, opts);
    var list = m.rows;
    var sw = m.stroke / m.scale; /* 缩放后仍是 m.stroke mm */
    var out = [];
    var y = m.pad;
    var i, j, x, row, t, name, draw;

    out.push('<svg xmlns="http://www.w3.org/2000/svg" class="exam-fig" role="img" ' +
      'width="' + fmt(m.width) + 'mm" height="' + fmt(m.height) + 'mm" ' +
      'viewBox="0 0 ' + fmt(m.width) + ' ' + fmt(m.height) + '" ' +
      'aria-label="' + ariaLabel(list).replace(/"/g, '&quot;') + '">');
    out.push('<g fill="none" stroke="#111" stroke-width="' + fmt(sw) +
      '" stroke-linecap="round" stroke-linejoin="round">');

    for (i = 0; i < list.length; i++) {
      row = list[i];
      x = m.pad;
      for (j = 0; j < row.count; j++) {
        name = iconName(row.icon);
        draw = DRAW[name]();
        t = 'translate(' + fmt(x) + ' ' + fmt(y) + ')';
        if (m.scale !== 1) t += ' scale(' + fmt(m.scale) + ')';
        out.push('<g class="fi" data-icon="' + name + '" transform="' + t + '">' + draw);
        if (row.cross > 0 && j >= row.count - row.cross) {
          out.push('<path class="fx" stroke-width="' + fmt(sw * 1.2) +
            '" d="M1.4 1.4 6.6 6.6M6.6 1.4 1.4 6.6"/>');
        }
        out.push('</g>');
        x += m.iconSize + m.iconGap;
      }
      y += m.iconSize + m.rowSize;
    }
    out.push('</g></svg>');
    return out.join('');
  }

  function icon(name, count, opts) {
    return figure(name, [count], opts);
  }

  var API = {
    ICONS: ICONS,
    NAMES: NAMES,
    SIZE: SIZE,
    GAP: GAP,
    ROW_GAP: ROW_GAP,
    icon: icon,
    figure: figure,
    layout: layout
  };

  root.EXAM_FIGURES = API;
  if (typeof module === 'object' && module && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
