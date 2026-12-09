/* 知识图谱 · 图视图（ego-graph 邻域图）—— 仿 cn-math-taxonomy /explore 的直观看法：
   选一个知识点，只画它附近的先修 cone（可选 1 / 2 / 3 / 全部层）+ 后面一层会用到它的知识点，
   不一次铺开全部；点节点换选中项；滚轮 / 拖动缩放平移；名称太长省略、悬停看全名。
   纯原生 JS + SVG，离线、无构建、不引 CDN。布局是纯函数（GV.layout），node 里可单测。
   依赖：先加载 data/kmap.js（window.KMAP）。挂 window.GV 给 app.js / 探针用。 */
(function (global) {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var NODE_W = 132, NODE_H = 52, COL_W = 176, ROW_H = 64;
  var VB_W = 1000, VB_H = 460;

  var state = { sel: '', layers: 2, scale: 1, tx: 0, ty: 0 };
  var svg, gRoot, hintEl, selLabelEl;
  var byId = {}, children = {}, softSet = {};

  function index() {
    byId = {}; children = {}; softSet = {};
    ((global.KMAP && global.KMAP.nodes) || []).forEach(function (n) { byId[n.id] = n; });
    ((global.KMAP && global.KMAP.nodes) || []).forEach(function (n) {
      (n.prereq || []).forEach(function (p) { (children[p] = children[p] || []).push(n.id); });
    });
    ((global.KMAP && global.KMAP.soft) || []).forEach(function (p) { softSet[p[0] + '>' + p[1]] = 1; });
  }

  /* ---------- 纯布局：以 sel 为中心的邻域，列 = 带符号深度（先修往左、下游往右） ---------- */
  function layout(sel, layers) {
    var set = {};           /* id -> {col} */
    var edges = [];
    var n0 = byId[sel];
    if (!n0) return { nodes: [], edges: [] };
    set[sel] = { col: 0 };
    /* 上游 BFS，层数上限 layers（'all' = 不限） */
    var q = [{ id: sel, d: 0 }], seen = { };
    seen[sel] = 1;
    while (q.length) {
      var cur = q.shift();
      if (layers !== 'all' && cur.d >= layers) continue;
      (n0ById(cur.id).prereq || []).forEach(function (p) {
        if (seen[p]) return;
        seen[p] = 1;
        set[p] = { col: -(cur.d + 1) };
        q.push({ id: p, d: cur.d + 1 });
      });
    }
    /* 下游一层（后面会用到它的） */
    (children[sel] || []).forEach(function (c) {
      if (!set[c]) set[c] = { col: 1 };
    });
    /* 边：集合内的先修关系 */
    Object.keys(set).forEach(function (id) {
      (n0ById(id).prereq || []).forEach(function (p) {
        if (set[p]) edges.push({ from: p, to: id });
      });
    });
    /* 列内垂直排布（按学段、id 排序稳定） */
    var cols = {};
    Object.keys(set).forEach(function (id) {
      var c = set[id].col;
      (cols[c] = cols[c] || []).push(id);
    });
    var nodes = [];
    Object.keys(cols).forEach(function (c) {
      var list = cols[c].sort(function (a, b) {
        return (byId[a].grade - byId[b].grade) || (a < b ? -1 : 1);
      });
      list.forEach(function (id, i) {
        var n = byId[id];
        nodes.push({
          id: id, name: n.name, grade: n.grade, subj: n.subj,
          x: c * COL_W, y: i * ROW_H - (list.length - 1) / 2 * ROW_H,
          isSel: id === sel
        });
      });
    });
    return { nodes: nodes, edges: edges };
  }
  function n0ById(id) { return byId[id] || { prereq: [] }; }

  /* ---------- 渲染 ---------- */
  function el(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    return n;
  }
  function bandColor(grade) { return grade <= 6 ? '#2f9e63' : '#2f6df6'; }

  function render() {
    if (!svg) return;
    var lay = layout(state.sel, state.layers);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '0 0 ' + VB_W + ' ' + VB_H);
    gRoot = el('g', {});
    svg.appendChild(gRoot);
    applyTransform();
    if (!lay.nodes.length) {
      if (hintEl) hintEl.textContent = '图谱数据没加载。';
      return;
    }
    /* 边 */
    lay.edges.forEach(function (e) {
      var a = null, b = null;
      lay.nodes.forEach(function (n) { if (n.id === e.from) a = n; if (n.id === e.to) b = n; });
      if (!a || !b) return;
      var x1 = a.x + NODE_W / 2, y1 = a.y, x2 = b.x - NODE_W / 2, y2 = b.y;
      var mx = (x1 + x2) / 2;
      var attrs = {
        d: 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2,
        fill: 'none', stroke: '#b9c4cf', 'stroke-width': 1.6
      };
      /* 软先修画虚线、硬先修实线（同 cn-math-taxonomy 图例口径） */
      if (softSet[e.from + '>' + e.to]) attrs['stroke-dasharray'] = '5 4';
      gRoot.appendChild(el('path', attrs));
    });
    /* 节点 */
    lay.nodes.forEach(function (n) {
      var g = el('g', { class: 'gv-node', transform: 'translate(' + n.x + ',' + n.y + ')', style: 'cursor:pointer' });
      g.appendChild(el('rect', {
        x: -NODE_W / 2, y: -NODE_H / 2, width: NODE_W, height: NODE_H, rx: 9,
        fill: n.isSel ? '#2f6df6' : '#fff',
        stroke: n.isSel ? '#2f6df6' : bandColor(n.grade), 'stroke-width': n.isSel ? 2.4 : 1.6
      }));
      /* 名字不省略：超 8 字自动断成两行，保证看全 */
      var name = n.name;
      var half = Math.ceil(name.length / 2);
      var lines = name.length > 8 ? [name.slice(0, half), name.slice(half)] : [name];
      var t = el('text', {
        x: 0, 'text-anchor': 'middle', 'font-size': 12,
        fill: n.isSel ? '#fff' : '#24303c'
      });
      lines.forEach(function (ln, i) {
        var ts = el('tspan', { x: 0, y: lines.length === 1 ? 4 : (i === 0 ? -4 : 12) });
        ts.textContent = ln;
        t.appendChild(ts);
      });
      g.appendChild(t);
      var ti = el('title', {});
      ti.textContent = n.name;
      g.appendChild(ti);
      g.addEventListener('click', function () { pick(n.id); });
      gRoot.appendChild(g);
    });
    fit();
    if (hintEl) {
      var sn = byId[state.sel];
      hintEl.textContent = sn ? ('当前：' + sn.name + '（绿=小学 蓝=初中；实线=先修；点节点换选中）') : '';
    }
    if (selLabelEl) {
      var sn2 = byId[state.sel];
      selLabelEl.textContent = sn2 ? sn2.name : '';
    }
  }

  function applyTransform() {
    if (gRoot) gRoot.setAttribute('transform',
      'translate(' + (VB_W / 2 + state.tx) + ',' + (VB_H / 2 + state.ty) + ') scale(' + state.scale + ')');
  }
  function fit() {
    var lay = layout(state.sel, state.layers);
    if (!lay.nodes.length) return;
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    lay.nodes.forEach(function (n) {
      minX = Math.min(minX, n.x - NODE_W / 2); maxX = Math.max(maxX, n.x + NODE_W / 2);
      minY = Math.min(minY, n.y - NODE_H / 2); maxY = Math.max(maxY, n.y + NODE_H / 2);
    });
    var w = maxX - minX, h = maxY - minY;
    state.scale = Math.min(1.4, Math.min((VB_W - 60) / w, (VB_H - 40) / h));
    state.tx = -((minX + maxX) / 2) * state.scale;
    state.ty = -((minY + maxY) / 2) * state.scale;
    applyTransform();
  }
  function zoom(f) {
    state.scale = Math.max(0.3, Math.min(3, state.scale * f));
    applyTransform();
  }

  /* ---------- 领域归类（视图筛选用，不落数据；规则内联、拿不准归主领域） ---------- */
  var GEO = {
    'g1-solid': 1, 'g1-shape2': 1, 'g2-observe': 1, 'g2-move': 1, 'g3-perim': 1, 'g3-area': 1,
    'g4-angle': 1, 'g4-trap': 1, 'g4-tri': 1, 'g5-area': 1, 'g5-solid': 1, 'g5-move3': 1,
    'g6-circle': 1, 'g6-solid3': 1, 'elem-angle': 1, 'elem-shape': 1,
    'coord': 1, 'lines': 1, 'tri': 1, 'congr': 1, 'iso': 1, 'axis': 1, 'circle': 1, 'proj': 1
  };
  var STAT = { 'g1-classify': 1, 'g2-data': 1, 'g4-bar': 1, 'g4-avg': 1, 'g5-line': 1 };
  function domainOf(n) {
    if (!n) return '';
    if (n.subj === 'math') {
      if (n.id === 'g6-review') return '综合与实践';
      if (GEO[n.id]) return '图形与几何';
      if (STAT[n.id]) return '统计与概率';
      return '数与代数';
    }
    if (n.subj === 'zh') {
      if (n.id.indexOf('zh-class') === 0) return '文言文';
      if (n.id === 'zh-mater') return '习作';
      if (n.id === 'zh-vocab') return '积累运用';
      return '阅读';
    }
    if (n.subj === 'en') {
      if (n.id === 'en-vocab') return '词汇';
      if (n.id === 'en-read') return '语篇';
      return '语法';
    }
    return '';
  }

  function pick(id) {
    state.sel = id;
    render();
    if (typeof global.KGV_ONSELECT === 'function') global.KGV_ONSELECT(id);
  }
  function select(id) { if (byId[id]) { state.sel = id; render(); } }

  /* ---------- 缩放 / 平移 ---------- */
  function bindPan() {
    var dragging = false, lx = 0, ly = 0;
    svg.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      zoom(ev.deltaY < 0 ? 1.12 : 0.9);
    }, { passive: false });
    svg.addEventListener('pointerdown', function (ev) {
      dragging = true; lx = ev.clientX; ly = ev.clientY;
      svg.setPointerCapture(ev.pointerId);
    });
    svg.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      state.tx += (ev.clientX - lx) * (VB_W / svg.clientWidth);
      state.ty += (ev.clientY - ly) * (VB_H / svg.clientHeight);
      lx = ev.clientX; ly = ev.clientY;
      applyTransform();
    });
    svg.addEventListener('pointerup', function () { dragging = false; });
    svg.addEventListener('pointercancel', function () { dragging = false; });
  }

  function init() {
    index();
    svg = document.getElementById('gvSvg');
    hintEl = document.getElementById('gvHint');
    selLabelEl = document.getElementById('gvSel');
    if (!svg) return;
    state.sel = (global.KGV_DEFAULT && byId[global.KGV_DEFAULT]) ? global.KGV_DEFAULT
      : (byId['elem-ops'] ? 'elem-ops' : ((global.KMAP.nodes || [])[0] || {}).id || '');
    /* 层数控件 */
    Array.prototype.forEach.call(document.querySelectorAll('#gvLayers button'), function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-layers');
        state.layers = (v === 'all') ? 'all' : +v;
        Array.prototype.forEach.call(document.querySelectorAll('#gvLayers button'), function (x) {
          var on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        render();
      });
    });
    var zin = document.getElementById('gvZoomIn'), zout = document.getElementById('gvZoomOut'), zfit = document.getElementById('gvFit');
    if (zin) zin.addEventListener('click', function () { zoom(1.2); });
    if (zout) zout.addEventListener('click', function () { zoom(0.85); });
    if (zfit) zfit.addEventListener('click', fit);
    bindPan();
    render();
  }

  global.GV = {
    layout: layout,
    domainOf: domainOf,
    select: select,
    pick: pick,
    getSel: function () { return state.sel; },
    getLayers: function () { return state.layers; }
  };

  /* node 单测用：layout 是纯函数，先 require data/kmap.js 再 _setIndex() 即可跑 */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { layout: layout, domainOf: domainOf, _setIndex: index, _state: state };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);