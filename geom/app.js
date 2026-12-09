/* 图形运动 —— 平移 / 旋转 / 轴对称 动态交互（纯原生 JS、离线、无构建、不引 CDN）。
   ---------------------------------------------------------------
   原图留淡灰影子，彩色像跟着动：平移靠拖、旋转靠角度滑杆、轴对称靠对称轴滑杆。
   学段档位：小学读大白话（向右几格 / 转了几度 / 沿哪条线翻），初中补数值（向量 / 度数 / 第几格）。
   纯 ES5；三个变换 + 读结果文案都是纯函数，node 里 require 可单测（tools/test/geom.test.js）。
   浏览器里挂 window.GEOM 给探针 / 控制台用。 */
(function (global) {
  'use strict';

  var N = 12;                       /* 网格 12×12 格 */
  var SHAPES = {
    tri: { name: '三角形', pts: [[2, 2], [8, 2], [2, 6]] },
    rect: { name: '长方形', pts: [[2, 2], [8, 2], [8, 5], [2, 5]] }
  };

  /* ---------- 纯变换（grid 坐标，y 向下，与 SVG 一致） ---------- */
  function translatePts(pts, dx, dy) {
    return pts.map(function (p) { return [p[0] + dx, p[1] + dy]; });
  }
  /* 绕 pivot 旋转 deg 度；SVG 约定正角 = 屏幕顺时针（y 向下所致） */
  function rotatePts(pts, pivot, deg) {
    var r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return pts.map(function (p) {
      var x = p[0] - pivot[0], y = p[1] - pivot[1];
      return [pivot[0] + x * c - y * s, pivot[1] + x * s + y * c];
    });
  }
  /* 轴对称：axis 'x' = 竖线 x=a；axis 'y' = 横线 y=b */
  function reflectPts(pts, axis, a) {
    return pts.map(function (p) {
      return axis === 'x' ? [2 * a - p[0], p[1]] : [p[0], 2 * a - p[1]];
    });
  }
  function r2(n) { return Math.round(n * 100) / 100; }

  /* ---------- 读结果文案（纯函数；grade: 'elem' 小学 / 'junior' 初中） ---------- */
  function describe(st) {
    var shape = SHAPES[st.shape] || SHAPES.tri;
    if (st.mode === 'move') {
      if (!st.dx && !st.dy) return '拖彩色图形试一试；淡灰的是原来的位置。';
      var hw = st.dx > 0 ? '向右 ' + st.dx + ' 格' : st.dx < 0 ? '向左 ' + (-st.dx) + ' 格' : '';
      var vt = st.dy > 0 ? '向下 ' + st.dy + ' 格' : st.dy < 0 ? '向上 ' + (-st.dy) + ' 格' : '';
      var words = [hw, vt].filter(Boolean).join('、');
      if (st.grade === 'elem') return words;
      /* 向量约定：右为正、上为正（屏幕上往下是 -y） */
      return words + '（向量 (' + st.dx + ', ' + (-st.dy) + ')）';
    }
    if (st.mode === 'rot') {
      var a = ((st.angle % 360) + 360) % 360;
      if (st.grade === 'elem') return '绕顶点顺时针转了 ' + a + '°';
      return '绕顶点顺时针旋转 ' + a + '°（拖不动原图，转的是彩色像）';
    }
    /* sym */
    var line = st.axis === 'x' ? '竖线' : '横线';
    if (st.grade === 'elem') return '沿' + line + '对折，两边完全重合';
    return '对称轴：' + line + ' 第 ' + st.ax + ' 格';
  }

  /* 当前像的顶点（给渲染 / 测试用） */
  function imagePts(st) {
    var pts = (SHAPES[st.shape] || SHAPES.tri).pts;
    if (st.mode === 'move') return translatePts(pts, st.dx, st.dy);
    if (st.mode === 'rot') return rotatePts(pts, pts[0], st.angle);
    return reflectPts(pts, st.axis, st.ax);
  }

  /* ---------- 浏览器部分 ---------- */
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = {
        N: N, SHAPES: SHAPES, translatePts: translatePts, rotatePts: rotatePts,
        reflectPts: reflectPts, describe: describe, imagePts: imagePts, r2: r2
      };
    }
    return;
  }

  var state = { mode: 'move', shape: 'tri', grade: 'elem', angle: 90, axis: 'x', ax: 6, dx: 0, dy: 0 };
  var drag = null;

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function ptsAttr(pts) {
    return pts.map(function (p) { return r2(p[0]) + ',' + r2(p[1]); }).join(' ');
  }

  /* ---------- 画布 ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    return n;
  }

  var svg, gGrid, gNum, gGhost, gImage, gPivot, gAxis, readEl;

  function buildGrid() {
    gGrid = svgEl('g', { 'stroke': '#dfe6ee', 'stroke-width': '1', 'vector-effect': 'non-scaling-stroke' });
    var i;
    for (i = 0; i <= N; i++) {
      gGrid.appendChild(svgEl('line', { x1: i, y1: 0, x2: i, y2: N, 'vector-effect': 'non-scaling-stroke' }));
      gGrid.appendChild(svgEl('line', { x1: 0, y1: i, x2: N, y2: i, 'vector-effect': 'non-scaling-stroke' }));
    }
    svg.appendChild(gGrid);
    /* 刻度数字：只初中档显示 */
    gNum = svgEl('g', { 'font-size': '0.5', 'fill': '#9aa7b4' });
    for (i = 1; i < N; i++) {
      gNum.appendChild(svgEl('text', { x: i + 0.08, y: N - 0.12 })).textContent = String(i);
      gNum.appendChild(svgEl('text', { x: 0.12, y: i + 0.45 })).textContent = String(i);
    }
    svg.appendChild(gNum);
    gGhost = svgEl('polygon', { fill: 'none', stroke: '#b9c4cf', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke', 'stroke-dasharray': '4 3' });
    gImage = svgEl('polygon', { fill: 'rgba(47,109,246,.18)', stroke: '#2f6df6', 'stroke-width': '2.5', 'vector-effect': 'non-scaling-stroke' });
    gImage.style.cursor = 'grab';
    gPivot = svgEl('circle', { r: '0.18', fill: '#d0342c' });
    gAxis = svgEl('line', { stroke: '#c77700', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke' });
    svg.appendChild(gGhost);
    svg.appendChild(gAxis);
    svg.appendChild(gPivot);
    svg.appendChild(gImage);
  }

  function toGrid(ev) {
    var r = svg.getBoundingClientRect();
    return [(ev.clientX - r.left) / r.width * N, (ev.clientY - r.top) / r.height * N];
  }

  function onDown(ev) {
    if (state.mode !== 'move') return;
    ev.preventDefault();
    var g = toGrid(ev);
    drag = { gx: g[0], gy: g[1], dx: state.dx, dy: state.dy };
    try { gImage.setPointerCapture(ev.pointerId); } catch (e) { /* 合成事件 / 不支持时忽略 */ }
    gImage.style.cursor = 'grabbing';
  }
  function onMove(ev) {
    if (!drag) return;
    var g = toGrid(ev);
    state.dx = drag.dx + Math.round(g[0] - drag.gx);
    state.dy = drag.dy + Math.round(g[1] - drag.gy);
    /* 别拖出网格太多 */
    state.dx = Math.max(-N, Math.min(N, state.dx));
    state.dy = Math.max(-N, Math.min(N, state.dy));
    render();
  }
  function onUp(ev) {
    if (!drag) return;
    drag = null;
    gImage.style.cursor = 'grab';
  }

  /* ---------- 渲染 ---------- */
  function render() {
    var pts = (SHAPES[state.shape] || SHAPES.tri).pts;
    gGhost.setAttribute('points', ptsAttr(pts));
    gImage.setAttribute('points', ptsAttr(imagePts(state)));
    /* 旋转支点 = 原图第一个顶点；对称轴位置 */
    if (state.mode === 'rot') {
      gPivot.style.display = '';
      gPivot.setAttribute('cx', pts[0][0]);
      gPivot.setAttribute('cy', pts[0][1]);
    } else { gPivot.style.display = 'none'; }
    if (state.mode === 'sym') {
      gAxis.style.display = '';
      if (state.axis === 'x') {
        gAxis.setAttribute('x1', state.ax); gAxis.setAttribute('y1', 0);
        gAxis.setAttribute('x2', state.ax); gAxis.setAttribute('y2', N);
      } else {
        gAxis.setAttribute('x1', 0); gAxis.setAttribute('y1', state.ax);
        gAxis.setAttribute('x2', N); gAxis.setAttribute('y2', state.ax);
      }
    } else { gAxis.style.display = 'none'; }
    gNum.style.display = state.grade === 'junior' ? '' : 'none';
    readEl.textContent = describe(state);
    /* 控件显隐 */
    var rot = state.mode === 'rot', sym = state.mode === 'sym';
    setShown($('#ctlAngle'), rot);
    setShown($('#ctlAxis'), sym);
    setShown($('#angleVal'), rot);
    setShown($('#axisVal'), sym);
    setModeBtn();
    setGradeBtn();
  }
  function setShown(n, on) { if (n) n.hidden = !on; }
  function setModeBtn() {
    Array.prototype.forEach.call(document.querySelectorAll('#modeSeg button'), function (b) {
      var on = b.getAttribute('data-mode') === state.mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function setGradeBtn() {
    Array.prototype.forEach.call(document.querySelectorAll('#gradeSeg button'), function (b) {
      var on = b.getAttribute('data-grade') === state.grade;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function bind() {
    svg = $('#stage');
    readEl = $('#readout');
    buildGrid();
    gImage.addEventListener('pointerdown', onDown);
    gImage.addEventListener('pointermove', onMove);
    gImage.addEventListener('pointerup', onUp);
    gImage.addEventListener('pointercancel', onUp);

    Array.prototype.forEach.call(document.querySelectorAll('#modeSeg button'), function (b) {
      b.addEventListener('click', function () { state.mode = b.getAttribute('data-mode'); render(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#gradeSeg button'), function (b) {
      b.addEventListener('click', function () { state.grade = b.getAttribute('data-grade'); render(); });
    });
    var shape = $('#shapeSel');
    shape.addEventListener('change', function () { state.shape = this.value; resetMove(); render(); });
    var ang = $('#angleRange');
    ang.addEventListener('input', function () { state.angle = +this.value; $('#angleVal').textContent = state.angle + '°'; render(); });
    var axT = $('#axisType');
    axT.addEventListener('change', function () { state.axis = this.value; render(); });
    var axR = $('#axisRange');
    axR.addEventListener('input', function () { state.ax = +this.value; $('#axisVal').textContent = '第 ' + state.ax + ' 格'; render(); });
    $('#reset').addEventListener('click', function () { resetMove(); render(); });
  }
  function resetMove() { state.dx = 0; state.dy = 0; }

  function init() {
    bind();
    $('#angleVal').textContent = state.angle + '°';
    $('#axisVal').textContent = '第 ' + state.ax + ' 格';
    render();
  }

  global.GEOM = {
    N: N, SHAPES: SHAPES, state: state,
    translatePts: translatePts, rotatePts: rotatePts, reflectPts: reflectPts,
    describe: describe, imagePts: imagePts,
    setMode: function (m) { state.mode = m; render(); },
    setGrade: function (g) { state.grade = g; render(); },
    setAngle: function (a) { state.angle = a; render(); },
    setAxis: function (t, a) { state.axis = t; state.ax = a; render(); },
    setShape: function (s) { state.shape = s; resetMove(); render(); },
    reset: function () { resetMove(); render(); },
    readout: function () { return describe(state); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);