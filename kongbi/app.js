/* 控笔练习 —— 纯原生 JS（ES5），无框架、无网络请求，双击 file:// 也能用。
   所有图案都是内联 SVG 路径：viewBox 的单位就是 mm，
   所以线宽 0.4mm、线距按难度变化这些数字，在屏幕预览和打印里是同一套。 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 纸张与难度
   * ------------------------------------------------------------------ */
  var PAPERS = {
    a4: { id: 'a4', name: 'A4', w: 210, h: 297, margin: 12, head: 18, foot: 8, gap: 3.2 },
    b5: { id: 'b5', name: 'B5', w: 176, h: 250, margin: 10, head: 16, foot: 7, gap: 2.6 }
  };

  /* pitch：平行线之间的距离（mm）；stroke：描摹线宽（mm）；
     普通档的线宽正好是需求里的 0.4mm，简单更粗、难更细。 */
  var LEVELS = {
    1: { name: '简单', pitch: 8.4, stroke: 0.52, dash: '3 2' },
    2: { name: '普通', pitch: 6.2, stroke: 0.4, dash: '2.4 1.7' },
    3: { name: '难', pitch: 4.6, stroke: 0.32, dash: '1.9 1.3' }
  };

  var TYPE_ORDER = ['line', 'curve', 'zigzag', 'shape', 'dots'];

  var PAD = 4;          /* 图案左右留白（mm），条本身仍然占满版心 */
  var STRIP_FIX = 7.6;  /* 条内固定占用：上 1.4 + 标题 4.6 + 下 1.6 */

  /* ------------------------------------------------------------------ *
   * 几何小工具
   * ------------------------------------------------------------------ */
  function floor2(n) {
    return Math.floor(n * 100 + 0.000001) / 100;
  }

  function fx(n) {
    return String(Math.round(n * 100) / 100);
  }

  function addPath(list, d, solid) {
    list.push({ d: d, solid: !!solid });
  }

  function addDot(list, x, y, start) {
    list.push({ x: x, y: y, start: !!start });
  }

  /* 两点之间的直线 */
  function seg(x1, y1, x2, y2) {
    return 'M ' + fx(x1) + ' ' + fx(y1) + ' L ' + fx(x2) + ' ' + fx(y2);
  }

  /* 整圆（用两段弧拼成 path，描摹线统一是 path） */
  function circlePath(cx, cy, r) {
    return 'M ' + fx(cx - r) + ' ' + fx(cy) +
      ' A ' + fx(r) + ' ' + fx(r) + ' 0 0 1 ' + fx(cx + r) + ' ' + fx(cy) +
      ' A ' + fx(r) + ' ' + fx(r) + ' 0 0 1 ' + fx(cx - r) + ' ' + fx(cy);
  }

  /* 正弦波：每一段用二次曲线，控制点偏移 2A，峰值正好是 A */
  function sinePath(x0, x1, y, amp, period) {
    var d = 'M ' + fx(x0) + ' ' + fx(y);
    var x = x0;
    var half = period / 2;
    var up = true;
    var nx, cx;
    while (x < x1 - 0.05) {
      nx = Math.min(x + half, x1);
      cx = (x + nx) / 2;
      d += ' Q ' + fx(cx) + ' ' + fx(y + (up ? -amp * 2 : amp * 2)) +
        ' ' + fx(nx) + ' ' + fx(y);
      x = nx;
      up = !up;
    }
    return d;
  }

  /* 锯齿的一行：在 y0 上下交替，返回 path */
  function sawPath(x0, x1, y0, amp, half) {
    var d = 'M ' + fx(x0) + ' ' + fx(y0);
    var x = x0;
    var dir = -1;
    var nx;
    while (x < x1 - 0.05) {
      nx = Math.min(x + half, x1);
      d += ' L ' + fx(nx) + ' ' + fx(y0 + dir * amp);
      x = nx;
      dir = -dir;
    }
    return d;
  }

  /* 方波的一行 */
  function squarePath(x0, x1, y0, amp, half) {
    var top = y0 - amp;
    var d = 'M ' + fx(x0) + ' ' + fx(top);
    var x = x0;
    var y = top;
    var nx;
    while (x < x1 - 0.05) {
      nx = Math.min(x + half, x1);
      d += ' L ' + fx(nx) + ' ' + fx(y);
      y = (y === top) ? (y0 + amp) : top;
      d += ' L ' + fx(nx) + ' ' + fx(y);
      x = nx;
    }
    return d;
  }

  /* 把无限长的直线裁到矩形里（Liang-Barsky），返回 [x1,y1,x2,y2] 或 null */
  function clipLine(x1, y1, x2, y2, xmin, ymin, xmax, ymax) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var t0 = 0;
    var t1 = 1;
    var p = [-dx, dx, -dy, dy];
    var q = [x1 - xmin, xmax - x1, y1 - ymin, ymax - y1];
    var i, r;
    for (i = 0; i < 4; i++) {
      if (p[i] === 0) {
        if (q[i] < 0) return null;
      } else {
        r = q[i] / p[i];
        if (p[i] < 0) {
          if (r > t1) return null;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return null;
          if (r < t1) t1 = r;
        }
      }
    }
    return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
  }

  /* ------------------------------------------------------------------ *
   * 1. 直线：横线 / 竖线 / 斜线 / 横竖斜组合
   * ------------------------------------------------------------------ */
  function lineRows(W, H, L) {
    var paths = [], dots = [];
    var gap = L.pitch;
    var n = Math.max(2, Math.floor((H - 2 * PAD) / gap) + 1);
    var top = (H - (n - 1) * gap) / 2;
    var i, y;
    for (i = 0; i < n; i++) {
      y = top + i * gap;
      addPath(paths, seg(PAD, y, W - PAD, y), true);
      addDot(dots, PAD, y, true);
    }
    return { paths: paths, dots: dots };
  }

  function lineCols(W, H, L) {
    var paths = [], dots = [];
    var gap = Math.max(10, L.pitch * 2.2);
    var n = Math.max(2, Math.floor((W - 2 * PAD) / gap) + 1);
    var left = (W - (n - 1) * gap) / 2;
    var i, x;
    for (i = 0; i < n; i++) {
      x = left + i * gap;
      addPath(paths, seg(x, PAD, x, H - PAD), true);
      addDot(dots, x, PAD, true);
    }
    return { paths: paths, dots: dots };
  }

  function lineDiag(W, H, L) {
    var paths = [], dots = [];
    var gap = Math.max(11, L.pitch * 2.4);
    var slope = 0.55;
    var run = (H - 2 * PAD) / slope;
    var x0, cut;
    for (x0 = PAD - run; x0 <= W - PAD + 0.01; x0 += gap) {
      cut = clipLine(x0, H - PAD, x0 + run, PAD, PAD, PAD, W - PAD, H - PAD);
      if (cut) {
        addPath(paths, seg(cut[0], cut[1], cut[2], cut[3]), false);
        addDot(dots, cut[0], cut[1], true);
      }
    }
    return { paths: paths, dots: dots };
  }

  function lineMix(W, H, L) {
    var paths = [], dots = [];
    var band = (H - 2 * PAD) / 3;
    var top = PAD;
    var i, x, y, cut, x0;

    /* 上：两条横线 */
    y = top + band * 0.34;
    addPath(paths, seg(PAD, y, W - PAD, y), true);
    addDot(dots, PAD, y, true);
    y = top + band * 0.7;
    addPath(paths, seg(PAD, y, W - PAD, y), true);
    addDot(dots, PAD, y, true);

    /* 中：一排水斜线 */
    var y0 = top + band;
    var y1 = top + 2 * band;
    var run = (y1 - y0) / 0.6;
    var gap = Math.max(10, L.pitch * 2);
    for (x0 = PAD - run; x0 <= W - PAD + 0.01; x0 += gap) {
      cut = clipLine(x0, y1, x0 + run, y0, PAD, y0, W - PAD, y1);
      if (cut) {
        addPath(paths, seg(cut[0], cut[1], cut[2], cut[3]), false);
        addDot(dots, cut[0], cut[1], true);
      }
    }

    /* 下：一排竖线 */
    var gy0 = top + 2 * band;
    var gy1 = top + 3 * band;
    var vgap = Math.max(10, L.pitch * 1.9);
    var vn = Math.max(2, Math.floor((W - 2 * PAD) / vgap) + 1);
    var left = (W - (vn - 1) * vgap) / 2;
    for (i = 0; i < vn; i++) {
      x = left + i * vgap;
      addPath(paths, seg(x, gy0, x, gy1), true);
      addDot(dots, x, gy0, true);
    }
    return { paths: paths, dots: dots };
  }

  /* 斜线交叉：两组相反方向的斜线，练到交叉点也不跑偏 */
  function lineCross(W, H, L) {
    var paths = [], dots = [];
    var gap = Math.max(13, L.pitch * 2.7);
    var slope = 0.55;
    var run = (H - 2 * PAD) / slope;
    var dir, x0, cut, y1, y2;
    for (dir = -1; dir <= 1; dir += 2) {
      for (x0 = PAD - run; x0 <= W - PAD + 0.01; x0 += gap) {
        y1 = dir > 0 ? (H - PAD) : PAD;
        y2 = dir > 0 ? PAD : (H - PAD);
        cut = clipLine(x0, y1, x0 + run, y2, PAD, PAD, W - PAD, H - PAD);
        if (cut) {
          addPath(paths, seg(cut[0], cut[1], cut[2], cut[3]), false);
          addDot(dots, cut[0], cut[1], true);
        }
      }
    }
    return { paths: paths, dots: dots };
  }

  /* ------------------------------------------------------------------ *
   * 2. 曲线：波浪 / 弧线 / 圆圈 / 连笔圈
   * ------------------------------------------------------------------ */
  function curveWave(W, H, L) {
    var paths = [], dots = [];
    var amp = Math.min(L.pitch * 0.45, H / 8);
    var period = L.pitch * 2.6;
    var gap = L.pitch * 1.15;
    var n = Math.max(2, Math.floor((H - 2 * PAD) / gap) + 1);
    var top = (H - (n - 1) * gap) / 2;
    var i, y;
    for (i = 0; i < n; i++) {
      y = top + i * gap;
      addPath(paths, sinePath(PAD, W - PAD, y, amp, period), false);
      addDot(dots, PAD, y, true);
    }
    return { paths: paths, dots: dots };
  }

  function curveArc(W, H, L) {
    var paths = [], dots = [];
    var r = Math.min(L.pitch * 1.45, (H - 2 * PAD) / 5.2);
    var rowGap = r * 1.35;
    var n = Math.max(2, Math.floor((H - 2 * PAD) / rowGap) + 1);
    var used = (n - 1) * rowGap + r;
    var top = (H - used) / 2;
    var cols = Math.max(2, Math.floor((W - 2 * PAD) / (2 * r)));
    var left = (W - cols * 2 * r) / 2;
    var i, j, y, x, d;
    for (i = 0; i < n; i++) {
      y = top + r + i * rowGap;
      d = 'M ' + fx(left) + ' ' + fx(y);
      for (j = 0; j < cols; j++) {
        x = left + j * 2 * r;
        d += ' A ' + fx(r) + ' ' + fx(r) + ' 0 0 1 ' + fx(x + 2 * r) + ' ' + fx(y);
      }
      addPath(paths, d, false);
      addDot(dots, left, y, true);
    }
    return { paths: paths, dots: dots };
  }

  function curveCircle(W, H, L) {
    var paths = [], dots = [];
    var r = Math.min(L.pitch * 0.85, (H - 2 * PAD) / 4.6);
    var gapX = L.pitch * 0.8;
    var gapY = L.pitch * 0.9;
    var cols = Math.max(2, Math.floor((W - 2 * PAD + gapX) / (2 * r + gapX)));
    var rows = Math.max(1, Math.floor((H - 2 * PAD + gapY) / (2 * r + gapY)));
    var totalW = cols * 2 * r + (cols - 1) * gapX;
    var totalH = rows * 2 * r + (rows - 1) * gapY;
    var left = (W - totalW) / 2;
    var top = (H - totalH) / 2;
    var i, j, cx, cy;
    for (i = 0; i < rows; i++) {
      for (j = 0; j < cols; j++) {
        cx = left + r + j * (2 * r + gapX);
        cy = top + r + i * (2 * r + gapY);
        addPath(paths, circlePath(cx, cy, r), false);
        addDot(dots, cx - r, cy, true);
      }
    }
    return { paths: paths, dots: dots };
  }

  function curveLoop(W, H, L) {
    var paths = [], dots = [];
    var r = Math.min(L.pitch * 0.52, (H - 2 * PAD) / 8);
    var rowGap = Math.max(2 * r + 1.2, L.pitch * 1.15);
    var n = Math.max(2, Math.floor((H - 2 * PAD - 2 * r) / rowGap) + 1);
    var totalH = 2 * r + (n - 1) * rowGap;
    var top = (H - totalH) / 2;
    var i, t, x, y, cy, d, first;
    var a = 1.55;
    var tMax = (W / r) + 8;
    for (i = 0; i < n; i++) {
      cy = top + r + i * rowGap;
      d = '';
      first = true;
      for (t = 0; t < tMax; t += 0.22) {
        x = PAD + r + r * (t - a * Math.sin(t));
        if (x > W - PAD) break;
        y = cy - r * Math.cos(t);
        d += (first ? 'M ' : ' L ') + fx(x) + ' ' + fx(y);
        if (first) {
          addDot(dots, x, y, true);
          first = false;
        }
      }
      if (d) addPath(paths, d, false);
    }
    return { paths: paths, dots: dots };
  }

  /* 弧浪：半圆一上一下交替，像连绵的拱门 */
  function curveMeader(W, H, L) {
    var paths = [], dots = [];
    var r = Math.min(L.pitch * 1.25, (H - 2 * PAD) / 5.4);
    var rowGap = Math.max(2 * r + 1.2, L.pitch * 1.6);
    var n = Math.max(2, Math.floor((H - 2 * PAD - 2 * r) / rowGap) + 1);
    var totalH = 2 * r + (n - 1) * rowGap;
    var baseline = (H - totalH) / 2 + r;
    var cols = Math.max(2, Math.floor((W - 2 * PAD) / (2 * r)));
    var left = (W - cols * 2 * r) / 2;
    var i, j, y, x, flag, d;
    for (i = 0; i < n; i++) {
      y = baseline + i * rowGap;
      d = 'M ' + fx(left) + ' ' + fx(y);
      x = left;
      flag = 1;
      for (j = 0; j < cols; j++) {
        d += ' A ' + fx(r) + ' ' + fx(r) + ' 0 0 ' + flag + ' ' +
          fx(x + 2 * r) + ' ' + fx(y);
        x += 2 * r;
        flag = flag ? 0 : 1;
      }
      addPath(paths, d, false);
      addDot(dots, left, y, true);
    }
    return { paths: paths, dots: dots };
  }

  /* ------------------------------------------------------------------ *
   * 3. 折线：锯齿 / 方波 / 竖折线 / 锯齿 + 方波 / 竖方波
   * ------------------------------------------------------------------ */
  function zigzagSaw(W, H, L) {
    var paths = [], dots = [];
    var amp = Math.min(L.pitch * 0.5, H / 10);
    var half = Math.max(4, L.pitch * 1.1);
    var gap = L.pitch * 1.25;
    var n = Math.max(2, Math.floor((H - 2 * PAD) / gap) + 1);
    var top = (H - (n - 1) * gap) / 2;
    var i, y;
    for (i = 0; i < n; i++) {
      y = top + i * gap;
      addPath(paths, sawPath(PAD, W - PAD, y, amp, half), false);
      addDot(dots, PAD, y, true);
    }
    return { paths: paths, dots: dots };
  }

  function zigzagSquare(W, H, L) {
    var paths = [], dots = [];
    var amp = Math.min(L.pitch * 0.45, H / 10);
    var half = Math.max(4, L.pitch * 1.05);
    var gap = L.pitch * 1.3;
    var n = Math.max(2, Math.floor((H - 2 * PAD) / gap) + 1);
    var top = (H - (n - 1) * gap) / 2;
    var i, y;
    for (i = 0; i < n; i++) {
      y = top + i * gap;
      addPath(paths, squarePath(PAD, W - PAD, y, amp, half), true);
      addDot(dots, PAD, y - amp, true);
    }
    return { paths: paths, dots: dots };
  }

  function zigzagCols(W, H, L) {
    var paths = [], dots = [];
    var gap = Math.max(11, L.pitch * 2.2);
    var amp = Math.min(L.pitch * 0.45, 8);
    var half = Math.max(4, L.pitch * 0.95);
    var n = Math.max(2, Math.floor((W - 2 * PAD) / gap) + 1);
    var left = (W - (n - 1) * gap) / 2;
    var i, y, cx, dir, d, ny;
    for (i = 0; i < n; i++) {
      cx = left + i * gap;
      d = 'M ' + fx(cx) + ' ' + fx(PAD);
      y = PAD;
      dir = 1;
      while (y < H - PAD - 0.05) {
        ny = Math.min(y + half, H - PAD);
        d += ' L ' + fx(cx + dir * amp) + ' ' + fx(ny);
        y = ny;
        dir = -dir;
      }
      addPath(paths, d, false);
      addDot(dots, cx, PAD, true);
    }
    return { paths: paths, dots: dots };
  }

  function zigzagMix(W, H, L) {
    var paths = [], dots = [];
    var amp = Math.min(L.pitch * 0.48, H / 10);
    var half = Math.max(4, L.pitch * 1.05);
    var gap = L.pitch * 1.3;
    var n = Math.max(2, Math.floor((H - 2 * PAD) / gap) + 1);
    var top = (H - (n - 1) * gap) / 2;
    var i, y;
    for (i = 0; i < n; i++) {
      y = top + i * gap;
      if (i % 2 === 0) {
        addPath(paths, sawPath(PAD, W - PAD, y, amp, half), false);
        addDot(dots, PAD, y, true);
      } else {
        addPath(paths, squarePath(PAD, W - PAD, y, amp, half), true);
        addDot(dots, PAD, y - amp, true);
      }
    }
    return { paths: paths, dots: dots };
  }

  /* 竖方波：从顶到底，左右横跳的方波 */
  function zigzagSquareCols(W, H, L) {
    var paths = [], dots = [];
    var gap = Math.max(12, L.pitch * 2.4);
    var amp = Math.min(L.pitch * 0.5, 9);
    var half = Math.max(4, L.pitch * 1);
    var n = Math.max(2, Math.floor((W - 2 * PAD) / gap) + 1);
    var left = (W - (n - 1) * gap) / 2;
    var i, x, cx, y, ny, side, d;
    for (i = 0; i < n; i++) {
      cx = left + i * gap;
      x = cx;
      y = PAD;
      side = 1;
      d = 'M ' + fx(x) + ' ' + fx(y);
      while (y < H - PAD - 0.05) {
        ny = Math.min(y + half, H - PAD);
        d += ' L ' + fx(x) + ' ' + fx(ny);
        y = ny;
        if (y >= H - PAD - 0.05) break;
        x = cx + side * amp;
        d += ' L ' + fx(x) + ' ' + fx(y);
        side = -side;
      }
      addPath(paths, d, false);
      addDot(dots, cx, PAD, true);
    }
    return { paths: paths, dots: dots };
  }

  /* ------------------------------------------------------------------ *
   * 4. 组合图形：螺旋 / 回形 / 三角形 / 圆形 / 五角星
   * ------------------------------------------------------------------ */
  function shapeSpiral(W, H, L) {
    var paths = [], dots = [];
    var count = 3;
    var cell = W / count;
    var rMax = Math.min(cell * 0.38, (H - 2 * PAD) * 0.47);
    var turns = 4.2;
    var total = turns * 2 * Math.PI;
    var i, t, x, y, cx, cy, d, first;
    for (i = 0; i < count; i++) {
      cx = cell * (i + 0.5);
      cy = H / 2;
      d = '';
      first = true;
      for (t = 0; t <= total + 0.001; t += 0.26) {
        x = cx + (rMax * t / total) * Math.cos(t);
        y = cy + (rMax * t / total) * Math.sin(t);
        d += (first ? 'M ' : ' L ') + fx(x) + ' ' + fx(y);
        first = false;
      }
      addPath(paths, d, false);
      addDot(dots, cx, cy, true);
    }
    return { paths: paths, dots: dots };
  }

  function shapeMaze(W, H, L) {
    var paths = [], dots = [];
    var left = PAD + 1.5;
    var right = W - PAD - 1.5;
    var topY = PAD + 1.5;
    var bottom = H - PAD - 1.5;
    var step = Math.max(4.2, Math.min((bottom - topY) / 5.2, (right - left) / 16));
    var pts = [];
    var px = left, py = topY;
    var x0 = left, y0 = topY, x1 = right, y1 = bottom;
    pts.push([px, py]);
    while (x1 - x0 > step * 2 && y1 - y0 > step * 2) {
      px = x1; pts.push([px, py]);
      py = y1; pts.push([px, py]);
      px = x0; pts.push([px, py]);
      py = y0 + step; pts.push([px, py]);
      px = x0 + step; pts.push([px, py]);
      x0 += step; y0 += step; x1 -= step; y1 -= step;
    }
    var d = 'M ' + fx(pts[0][0]) + ' ' + fx(pts[0][1]);
    var i;
    for (i = 1; i < pts.length; i++) {
      d += ' L ' + fx(pts[i][0]) + ' ' + fx(pts[i][1]);
    }
    addPath(paths, d, true);
    addDot(dots, left, topY, true);
    return { paths: paths, dots: dots };
  }

  function shapeTriangle(W, H, L) {
    var paths = [], dots = [];
    var count = 3;
    var cell = (W - 2 * PAD) / count;
    var side = Math.min(cell * 0.72, (H - 2 * PAD) / 0.866);
    var h = side * 0.866;
    var cy = H / 2;
    var i, cx, topY, d;
    for (i = 0; i < count; i++) {
      cx = PAD + cell * (i + 0.5);
      topY = cy - h / 2;
      d = 'M ' + fx(cx) + ' ' + fx(topY) +
        ' L ' + fx(cx + side / 2) + ' ' + fx(topY + h) +
        ' L ' + fx(cx - side / 2) + ' ' + fx(topY + h) + ' Z';
      addPath(paths, d, false);
      addDot(dots, cx, topY, true);
    }
    return { paths: paths, dots: dots };
  }

  function shapeCircle(W, H, L) {
    var paths = [], dots = [];
    var count = 3;
    var cell = (W - 2 * PAD) / count;
    var r = Math.min(cell * 0.34, (H - 2 * PAD) * 0.47);
    var cy = H / 2;
    var i, cx;
    for (i = 0; i < count; i++) {
      cx = PAD + cell * (i + 0.5);
      addPath(paths, circlePath(cx, cy, r), true);
      addPath(paths, circlePath(cx, cy, r * 0.6), true);
      addDot(dots, cx - r, cy, true);
    }
    return { paths: paths, dots: dots };
  }

  /* 五角星轮廓：三个一排，外圈 / 内圈交替连成 path */
  function shapeStar(W, H, L) {
    var paths = [], dots = [];
    var count = 3;
    var cell = (W - 2 * PAD) / count;
    var R = Math.min(cell * 0.38, (H - 2 * PAD) * 0.48);
    var r = R * 0.42;
    var cy = H / 2;
    var i, k, cx, ang, rad, x, y, d;
    for (i = 0; i < count; i++) {
      cx = PAD + cell * (i + 0.5);
      d = '';
      for (k = 0; k < 10; k++) {
        ang = -Math.PI / 2 + k * Math.PI / 5;
        rad = (k % 2 === 0) ? R : r;
        x = cx + rad * Math.cos(ang);
        y = cy + rad * Math.sin(ang);
        d += (k === 0 ? 'M ' : ' L ') + fx(x) + ' ' + fx(y);
      }
      d += ' Z';
      addPath(paths, d, false);
      addDot(dots, cx, cy - R, true);
    }
    return { paths: paths, dots: dots };
  }

  /* ------------------------------------------------------------------ *
   * 5. 描点连线：横排点 / 斜排点 / 波浪点 / 圆环点 / 点阵
   * ------------------------------------------------------------------ */
  function dotsRows(W, H, L) {
    var paths = [], dots = [];
    var step = Math.max(7, L.pitch * 1.7);
    var gap = Math.max(7, L.pitch * 1.25);
    var cols = Math.max(3, Math.floor((W - 2 * PAD) / step) + 1);
    var rows = Math.max(2, Math.floor((H - 2 * PAD) / gap) + 1);
    var left = (W - (cols - 1) * step) / 2;
    var top = (H - (rows - 1) * gap) / 2;
    var i, j, y, x;
    for (i = 0; i < rows; i++) {
      y = top + i * gap;
      addPath(paths, seg(left, y, left + (cols - 1) * step, y), false);
      for (j = 0; j < cols; j++) {
        x = left + j * step;
        addDot(dots, x, y, j === 0);
      }
    }
    return { paths: paths, dots: dots };
  }

  function dotsDiag(W, H, L) {
    var paths = [], dots = [];
    var gap = Math.max(13, L.pitch * 3);
    var slope = 0.6;
    var run = (H - 2 * PAD) / slope;
    var dotStep = Math.max(6, L.pitch * 1.35);
    var x0, cut, dx, dy, len, cnt, j, t, x, y;
    for (x0 = PAD - run; x0 <= W - PAD + 0.01; x0 += gap) {
      cut = clipLine(x0, H - PAD, x0 + run, PAD, PAD, PAD, W - PAD, H - PAD);
      if (!cut) continue;
      dx = cut[2] - cut[0];
      dy = cut[3] - cut[1];
      len = Math.sqrt(dx * dx + dy * dy);
      cnt = Math.floor(len / dotStep);
      if (cnt < 2) continue;
      addPath(paths, seg(cut[0], cut[1], cut[2], cut[3]), false);
      for (j = 0; j <= cnt; j++) {
        t = j / cnt;
        x = cut[0] + dx * t;
        y = cut[1] + dy * t;
        addDot(dots, x, y, j === 0);
      }
    }
    return { paths: paths, dots: dots };
  }

  function dotsWave(W, H, L) {
    var paths = [], dots = [];
    var amp = Math.min(L.pitch * 0.55, (H - 2 * PAD) / 6);
    var period = L.pitch * 3.2;
    var step = Math.max(6, L.pitch * 1.5);
    var gap = Math.max(2 * amp + 2.2, L.pitch * 1.1);
    var rows = Math.max(2, Math.floor((H - 2 * PAD - 2 * amp) / gap) + 1);
    var totalH = 2 * amp + (rows - 1) * gap;
    var top = (H - totalH) / 2 + amp;
    var i, x, y, base, d, first;
    for (i = 0; i < rows; i++) {
      base = top + i * gap;
      d = '';
      first = true;
      for (x = PAD; x <= W - PAD + 0.01; x += step) {
        y = base + amp * Math.sin((x - PAD) / period * 2 * Math.PI);
        d += (first ? 'M ' : ' L ') + fx(x) + ' ' + fx(y);
        addDot(dots, x, y, first);
        first = false;
      }
      addPath(paths, d, false);
    }
    return { paths: paths, dots: dots };
  }

  function dotsRing(W, H, L) {
    var paths = [], dots = [];
    var count = 3;
    var cell = (W - 2 * PAD) / count;
    var r = Math.min(cell * 0.36, (H - 2 * PAD) * 0.42);
    var cy = H / 2;
    var i, j, ang, x, y, cx;
    for (i = 0; i < count; i++) {
      cx = PAD + cell * (i + 0.5);
      addPath(paths, circlePath(cx, cy, r), false);
      for (j = 0; j < 8; j++) {
        ang = Math.PI + (j / 8) * Math.PI * 2;
        x = cx + r * Math.cos(ang);
        y = cy + r * Math.sin(ang);
        addDot(dots, x, y, j === 0);
      }
    }
    return { paths: paths, dots: dots };
  }

  /* 点阵：横竖虚线把圆点串成网格，练到拐点也停得住 */
  function dotsGrid(W, H, L) {
    var paths = [], dots = [];
    var stepX = Math.max(7, L.pitch * 1.6);
    var stepY = Math.max(7, L.pitch * 1.4);
    var cols = Math.max(3, Math.floor((W - 2 * PAD) / stepX) + 1);
    var rows = Math.max(2, Math.floor((H - 2 * PAD) / stepY) + 1);
    var left = (W - (cols - 1) * stepX) / 2;
    var top = (H - (rows - 1) * stepY) / 2;
    var i, j, x, y;
    for (i = 0; i < rows; i++) {
      y = top + i * stepY;
      addPath(paths, seg(left, y, left + (cols - 1) * stepX, y), false);
    }
    for (j = 0; j < cols; j++) {
      x = left + j * stepX;
      addPath(paths, seg(x, top, x, top + (rows - 1) * stepY), false);
    }
    for (i = 0; i < rows; i++) {
      y = top + i * stepY;
      for (j = 0; j < cols; j++) {
        x = left + j * stepX;
        addDot(dots, x, y, j === 0);
      }
    }
    return { paths: paths, dots: dots };
  }

  /* ------------------------------------------------------------------ *
   * 类型表（顺序就是页面上的顺序，也是 URL 里的顺序）
   * ------------------------------------------------------------------ */
  var TYPES = [
    { id: 'line', name: '直线', desc: '横线、竖线、斜线', variants: [
      { key: 'h', name: '横线', build: lineRows },
      { key: 'v', name: '竖线', build: lineCols },
      { key: 'd', name: '斜线', build: lineDiag },
      { key: 'mix', name: '横竖斜', build: lineMix },
      { key: 'cross', name: '斜线交叉', build: lineCross }
    ] },
    { id: 'curve', name: '曲线', desc: '波浪、弧线、圆圈', variants: [
      { key: 'wave', name: '波浪', build: curveWave },
      { key: 'arc', name: '弧线', build: curveArc },
      { key: 'circle', name: '圆圈', build: curveCircle },
      { key: 'loop', name: '连笔圈', build: curveLoop },
      { key: 'meader', name: '弧浪', build: curveMeader }
    ] },
    { id: 'zigzag', name: '折线', desc: '锯齿、方波', variants: [
      { key: 'saw', name: '锯齿', build: zigzagSaw },
      { key: 'square', name: '方波', build: zigzagSquare },
      { key: 'cols', name: '竖折线', build: zigzagCols },
      { key: 'mix', name: '锯齿 + 方波', build: zigzagMix },
      { key: 'scols', name: '竖方波', build: zigzagSquareCols }
    ] },
    { id: 'shape', name: '组合图形', desc: '螺旋、回形、三角形 / 圆形轮廓', variants: [
      { key: 'spiral', name: '螺旋', build: shapeSpiral },
      { key: 'maze', name: '回形', build: shapeMaze },
      { key: 'triangle', name: '三角形', build: shapeTriangle },
      { key: 'circle', name: '圆形', build: shapeCircle },
      { key: 'star', name: '五角星', build: shapeStar }
    ] },
    { id: 'dots', name: '描点连线', desc: '圆点阵列', variants: [
      { key: 'rows', name: '横排点', build: dotsRows },
      { key: 'diag', name: '斜排点', build: dotsDiag },
      { key: 'wave', name: '波浪点', build: dotsWave },
      { key: 'ring', name: '圆环点', build: dotsRing },
      { key: 'grid', name: '点阵', build: dotsGrid }
    ] }
  ];

  var TYPE_MAP = {};
  (function () {
    var i;
    for (i = 0; i < TYPES.length; i++) TYPE_MAP[TYPES[i].id] = TYPES[i];
  })();

  /* ------------------------------------------------------------------ *
   * 版面：每页 4–6 条，条高由纸张与条数一起算
   * ------------------------------------------------------------------ */
  function computeLayout(cfg) {
    cfg = cfg || {};
    var paper = PAPERS[cfg.paper] || PAPERS.a4;
    var lv = parseInt(cfg.level, 10);
    if (!LEVELS[lv]) lv = 2;
    var level = LEVELS[lv];
    var types = (cfg.types && cfg.types.length) ? cfg.types.slice() : TYPE_ORDER.slice();
    var n = 3 + lv;
    if (n < types.length) n = types.length;
    if (n > 6) n = 6;
    if (n < 4) n = 4;

    var bodyH = paper.h - paper.margin * 2 - paper.head - paper.foot;
    var stripH = floor2((bodyH - paper.gap * (n - 1)) / n);
    var svgH = floor2(stripH - STRIP_FIX);

    var strips = [];
    var i, t, round, v;
    for (i = 0; i < n; i++) {
      t = TYPE_MAP[types[i % types.length]];
      round = Math.floor(i / types.length);
      v = t.variants[round % t.variants.length];
      strips.push({
        no: i + 1,
        type: t.id,
        typeName: t.name,
        variant: v.key,
        name: v.name,
        h: stripH
      });
    }

    return {
      paper: paper,
      level: level,
      levelNo: lv,
      types: types,
      n: n,
      bodyH: bodyH,
      stripH: stripH,
      svgH: svgH,
      strips: strips
    };
  }

  /* ------------------------------------------------------------------ *
   * 生成 SVG / HTML
   * ------------------------------------------------------------------ */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      return '&#39;';
    });
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function variantOf(type, key) {
    var i;
    for (i = 0; i < type.variants.length; i++) {
      if (type.variants[i].key === key) return type.variants[i];
    }
    return type.variants[0];
  }

  function stripSVG(strip, W, H, level) {
    var type = TYPE_MAP[strip.type];
    var v = variantOf(type, strip.variant);
    var art = v.build(W, H, level);
    var out = [];
    var i, p, d;

    out.push('<svg class="kb-svg" viewBox="0 0 ' + fx(W) + ' ' + fx(H) +
      '" width="' + fx(W) + 'mm" height="' + fx(H) + 'mm" data-stroke="' +
      level.stroke + '" aria-hidden="true" focusable="false">');
    out.push('<g class="kb-ink" fill="none" stroke-width="' + level.stroke +
      '" stroke-linecap="round" stroke-linejoin="round">');
    for (i = 0; i < art.paths.length; i++) {
      p = art.paths[i];
      out.push('<path class="kb-path" d="' + p.d + '"' +
        (p.solid ? '' : ' stroke-dasharray="' + level.dash + '"') + '/>');
    }
    out.push('</g>');
    if (art.dots.length) {
      out.push('<g class="kb-dots">');
      for (i = 0; i < art.dots.length; i++) {
        d = art.dots[i];
        out.push('<circle class="' + (d.start ? 'kb-dot' : 'kb-node') +
          '" cx="' + fx(d.x) + '" cy="' + fx(d.y) + '" r="' +
          (d.start ? 1.1 : 0.72) + '"/>');
      }
      out.push('</g>');
    }
    out.push('</svg>');
    return out.join('');
  }

  function stripHTML(strip, W, svgH, level) {
    return '<div class="kb-strip" data-type="' + strip.type + '" data-variant="' +
      strip.variant + '" style="height:' + fx(strip.h) + 'mm">' +
      '<div class="kb-strip-head">' +
        '<span class="kb-no">' + pad2(strip.no) + '</span>' +
        '<span class="kb-name">' + esc(strip.typeName) + ' · ' + esc(strip.name) + '</span>' +
        (strip.no === 1 ? '<span class="kb-tip">从圆点开始，沿着线慢慢画</span>' : '') +
      '</div>' +
      stripSVG(strip, W, svgH, level) +
    '</div>';
  }

  function pageHTML(L) {
    var names = [];
    var i;
    for (i = 0; i < L.types.length; i++) names.push(TYPE_MAP[L.types[i]].name);
    var sub = names.join(' · ') + ' · ' + L.level.name;
    var W = L.paper.w - L.paper.margin * 2;
    var strips = [];
    for (i = 0; i < L.strips.length; i++) {
      strips.push(stripHTML(L.strips[i], W, L.svgH, L.level));
    }
    var label = '控笔练习 ' + L.paper.name + ' 预览：' + names.join('、') + '，' +
      L.level.name + '，共 ' + L.n + ' 条';
    return '<div class="page-wrap">' +
      '<div class="sheet" role="img" aria-label="' + esc(label) +
        '" data-level="' + L.levelNo + '" data-paper="' + L.paper.id + '">' +
        '<div class="page-head">' +
          '<div class="ph-main">' +
            '<div class="ph-title">控笔练习</div>' +
            '<div class="ph-sub">' + esc(sub) + '</div>' +
          '</div>' +
          '<div class="ph-side">' +
            '<div class="ph-meta"><span>姓名<i></i></span><span>日期<i></i></span></div>' +
            '<div class="ph-info">' + L.level.name + ' · 线距 ' + L.level.pitch + 'mm · ' +
              L.n + ' 条</div>' +
          '</div>' +
        '</div>' +
        '<div class="page-body"><div class="kb-strips" data-count="' + L.n + '">' +
          strips.join('') + '</div></div>' +
        '<div class="page-foot"><span>从圆点开始，沿着线慢慢描，尽量画直、画匀</span>' +
          '<span>第 1 / 1 页</span></div>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ *
   * 状态 / URL / DOM
   * ------------------------------------------------------------------ */
  var state = {
    types: TYPE_ORDER.slice(),
    level: 2,
    paper: 'a4'
  };

  function $(id) {
    return document.getElementById(id);
  }

  function parseParam(name) {
    var m = location.search.match(new RegExp('[?&]' + name + '=([^&#]*)'));
    if (!m) return '';
    try {
      return decodeURIComponent(m[1]);
    } catch (e) {
      return m[1];
    }
  }

  function readStateFromURL() {
    var raw = parseParam('types');
    var picked = [];
    var parts, i, id;
    if (raw) {
      parts = raw.split(',');
      for (i = 0; i < parts.length; i++) {
        id = parts[i].replace(/^\s+|\s+$/g, '');
        if (TYPE_MAP[id] && picked.indexOf(id) < 0) picked.push(id);
      }
      picked.sort(function (a, b) {
        return TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b);
      });
    }
    state.types = picked.length ? picked : TYPE_ORDER.slice();

    var lv = parseInt(parseParam('level'), 10);
    state.level = LEVELS[lv] ? lv : 2;

    var pp = parseParam('paper');
    state.paper = (pp === 'b5' || pp === 'a4') ? pp : 'a4';
  }

  function writeURL() {
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '?types=' + state.types.join(',') +
          '&level=' + state.level + '&paper=' + state.paper);
      }
    } catch (e) {
      /* file:// 或隐私设置不让改地址栏时，页面照常工作 */
    }
  }

  function applyPaper() {
    var b5 = state.paper === 'b5';
    document.body.className = b5 ? 'paper-b5' : 'paper-a4';
    var st = $('pageRule');
    if (st) {
      st.textContent = b5
        ? '@page{size:176mm 250mm;margin:10mm}'
        : '@page{size:210mm 297mm;margin:12mm}';
    }
  }

  function syncUI(L) {
    var i, on;
    var typeBtns = document.querySelectorAll('.type-btn');
    for (i = 0; i < typeBtns.length; i++) {
      on = state.types.indexOf(typeBtns[i].getAttribute('data-type')) >= 0;
      typeBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var levelBtns = document.querySelectorAll('.level-btn');
    for (i = 0; i < levelBtns.length; i++) {
      on = parseInt(levelBtns[i].getAttribute('data-level'), 10) === state.level;
      levelBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var paperBtns = document.querySelectorAll('.paper-btn');
    for (i = 0; i < paperBtns.length; i++) {
      on = paperBtns[i].getAttribute('data-paper') === state.paper;
      paperBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    $('typeNote').textContent = '已选 ' + state.types.length + ' 种' +
      (state.types.length === TYPE_ORDER.length ? '（全选）' : '') +
      '。每页每类至少一条。';
    $('levelNote').textContent = L.level.name + '：线距约 ' + L.level.pitch +
      'mm，线宽 ' + L.level.stroke + 'mm，每页 ' + L.n + ' 条。';
    $('paperNote').textContent = L.paper.name + '（' + L.paper.w + '×' + L.paper.h +
      'mm），页边距 ' + L.paper.margin + 'mm；只做纵向。';
    $('panelInfo').textContent = '共 1 页';
    $('stageInfo').textContent = '共 1 页 · ' + L.paper.name + ' 纵向';
  }

  function render() {
    var L = computeLayout(state);
    $('preview').innerHTML = pageHTML(L);
    syncUI(L);
    $('status').textContent = '共 1 页';
    scheduleFit();
  }

  /* 预览缩放：把整张纸塞进舞台；打印时 CSS 会取消 transform */
  function fit() {
    var preview = $('preview');
    if (!preview) return;
    var available = preview.clientWidth;
    if (!available) return;
    var paper = PAPERS[state.paper] || PAPERS.a4;
    var pagePx = paper.w * 96 / 25.4;
    var scale = available / pagePx;
    if (scale > 1) scale = 1;
    if (scale < 0.1) scale = 0.1;
    document.documentElement.style.setProperty('--fit', scale.toFixed(4));
  }

  function scheduleFit() {
    window.clearTimeout(scheduleFit.timer);
    scheduleFit.timer = window.setTimeout(fit, 100);
  }

  function toggleType(id) {
    if (!TYPE_MAP[id]) return;
    var i = state.types.indexOf(id);
    if (i >= 0) {
      if (state.types.length <= 1) return;  /* 至少保留一种 */
      state.types.splice(i, 1);
    } else {
      state.types.push(id);
      state.types.sort(function (a, b) {
        return TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b);
      });
    }
    writeURL();
    render();
  }

  function setLevel(lv) {
    if (!LEVELS[lv] || state.level === lv) return;
    state.level = lv;
    writeURL();
    render();
  }

  function setPaper(p) {
    if ((p !== 'a4' && p !== 'b5') || state.paper === p) return;
    state.paper = p;
    applyPaper();
    writeURL();
    render();
  }

  function bindEvents() {
    var i;
    var typeBtns = document.querySelectorAll('.type-btn');
    for (i = 0; i < typeBtns.length; i++) {
      typeBtns[i].addEventListener('click', function () {
        toggleType(this.getAttribute('data-type'));
      });
    }
    var levelBtns = document.querySelectorAll('.level-btn');
    for (i = 0; i < levelBtns.length; i++) {
      levelBtns[i].addEventListener('click', function () {
        setLevel(parseInt(this.getAttribute('data-level'), 10));
      });
    }
    var paperBtns = document.querySelectorAll('.paper-btn');
    for (i = 0; i < paperBtns.length; i++) {
      paperBtns[i].addEventListener('click', function () {
        setPaper(this.getAttribute('data-paper'));
      });
    }
    $('print').addEventListener('click', function () {
      window.print();
    });
    window.addEventListener('resize', scheduleFit);
  }

  function boot() {
    readStateFromURL();
    bindEvents();
    applyPaper();
    render();
    scheduleFit();
  }

  /* ------------------------------------------------------------------ *
   * node 验证入口：不碰 DOM，只返回版面和图案数据
   * ------------------------------------------------------------------ */
  function debugPattern(type, key, W, H, level) {
    var t = TYPE_MAP[type];
    if (!t) return null;
    var v = variantOf(t, key);
    return v.build(W, H, LEVELS[level] || LEVELS[2]);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      papers: PAPERS,
      levels: LEVELS,
      order: TYPE_ORDER,
      types: TYPES,
      layout: computeLayout,
      pattern: debugPattern
    };
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
