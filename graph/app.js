/* 知识图谱 · 先修地图 —— 纯原生 JS：筛选 / 搜索 / 点节点看先修链与下游。
   数据来自 data/kmap.js 的 window.KMAP（手工整理，不引外部数据集）。
   纯 ES5、无构建；打印 = 当前筛选后的清单。 */
(function (global) {
  'use strict';

  var byId = {}, children = {};
  (global.KMAP && global.KMAP.nodes || []).forEach(function (n) {
    byId[n.id] = n;
    (n.prereq || []).forEach(function (p) {
      (children[p] = children[p] || []).push(n.id);
    });
  });

  var SUBJ_NAME = {
    math: '数学', zh: '语文', en: '英语', sci: '科学', phys: '物理', chem: '化学',
    bio: '生物', hist: '历史', geo: '地理', mor: '道法', pol: '政治'
  };
  var GRADE_NAME = {
    1: '一年级', 2: '二年级', 3: '三年级', 4: '四年级', 5: '五年级',
    6: '六年级', 7: '七年级', 8: '八年级', 9: '九年级',
    10: '高一', 11: '高二', 12: '高三'
  };

  var state = { subj: 'all', grade: 'all', domain: 'all', q: '', sel: '' };

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function visible() {
    var q = state.q.trim();
    return (global.KMAP.nodes || []).filter(function (n) {
      if (state.subj !== 'all' && n.subj !== state.subj) return false;
      /* 'elem' = 小学整体（1~6 年级）、'hs' = 高中整体（10~12 年级）；其余按精确年级匹配 */
      if (state.grade === 'elem') { if (!(n.grade <= 6)) return false; }
      else if (state.grade === 'hs') { if (!(n.grade >= 10)) return false; }
      else if (state.grade !== 'all' && String(n.grade) !== state.grade) return false;
      /* 领域筛选：domainOf 是视图层归类（graphview.js），GV 没加载时不筛 */
      if (state.domain !== 'all' && global.GV && global.GV.domainOf &&
          global.GV.domainOf(n) !== state.domain) return false;
      if (q && n.name.indexOf(q) < 0) return false;
      return true;
    });
  }

  function upstream(id, depth, out, seen) {
    if (depth > 6) return;
    var n = byId[id];
    if (!n) return;
    (n.prereq || []).forEach(function (p) {
      if (seen[p]) return;
      seen[p] = 1;
      out.push({ id: p, depth: depth });
      upstream(p, depth + 1, out, seen);
    });
  }

  function renderChain() {
    var box = $('#kChain');
    box.innerHTML = '';
    var n = byId[state.sel];
    if (!n) { box.hidden = true; return; }
    box.hidden = false;
    box.appendChild(el('h2', '', n.name));
    box.appendChild(el('p', 'chain-meta',
      (SUBJ_NAME[n.subj] || '') + ' · ' + (GRADE_NAME[n.grade] || '')));

    /* 语数英知识点 → 测试卷深链（exam 支持 ?subject=&grade=&exam=unit） */
    if (n.subj === 'math' || n.subj === 'zh' || n.subj === 'en') {
      var go = el('a', 'btn', '去测试卷出这一档的题');
      go.href = '../exam/?subject=' + n.subj + '&grade=' + n.grade + '&exam=unit';
      go.style.textDecoration = 'none';
      go.style.marginTop = '6px';
      box.appendChild(go);
    }

    box.appendChild(el('h3', '', '先学这些（先修链）'));
    var up = [];
    upstream(n.id, 1, up, {});
    if (!up.length) box.appendChild(el('p', 'chain-none', '根节点：可以直接学。'));
    up.forEach(function (u) {
      var row = el('p', 'chain-row');
      row.style.paddingLeft = (u.depth * 14) + 'px';
      var b = el('button', 'chain-link', byId[u.id] ? byId[u.id].name : u.id);
      b.type = 'button';
      b.addEventListener('click', function () { select(u.id); });
      row.appendChild(b);
      box.appendChild(row);
    });

    box.appendChild(el('h3', '', '往下接（直接下游）'));
    var down = children[n.id] || [];
    if (!down.length) box.appendChild(el('p', 'chain-none', '暂时没有直接下游。'));
    down.forEach(function (d) {
      var row = el('p', 'chain-row');
      var b = el('button', 'chain-link', byId[d] ? byId[d].name : d);
      b.type = 'button';
      b.addEventListener('click', function () { select(d); });
      row.appendChild(b);
      box.appendChild(row);
    });
  }

  function render() {
    var list = $('#kList');
    list.innerHTML = '';
    var vis = visible();
    if (!vis.length) {
      list.appendChild(el('p', 'hint', '没有匹配的知识点，换个词或放宽筛选。'));
    }
    vis.forEach(function (n) {
      var row = el('div', 'k-row' + (state.sel === n.id ? ' sel' : ''));
      row.appendChild(el('span', 'badge b-grade', GRADE_NAME[n.grade] || ''));
      row.appendChild(el('span', 'badge b-subj', SUBJ_NAME[n.subj] || ''));
      row.appendChild(el('span', 'k-name', n.name));
      var pre = n.prereq || [];
      if (pre.length) {
        var pbox = el('span', 'k-pre');
        pre.forEach(function (p) {
          var b = el('button', 'chain-link', byId[p] ? byId[p].name : p);
          b.type = 'button';
          b.addEventListener('click', function (ev) {
            ev.stopPropagation();
            select(p);
          });
          pbox.appendChild(b);
        });
        row.appendChild(pbox);
      }
      var down = (children[n.id] || []).length;
      if (down) row.appendChild(el('span', 'k-down', '下游 ' + down));
      row.addEventListener('click', function () { select(n.id); });
      list.appendChild(row);
    });
    var cnt = vis.length + ' 个知识点';
    var kc = $('#kCount'); if (kc) kc.textContent = cnt;
    var ks = $('#kCountSide'); if (ks) ks.textContent = cnt;
    renderChain();
  }

  function select(id) {
    state.sel = (state.sel === id) ? '' : id;
    render();
    /* 列表选中 → 图视图跟着换中心 */
    if (state.sel && global.GV) global.GV.select(state.sel);
  }

  function markSeg(sel, attr, val) {
    Array.prototype.forEach.call(document.querySelectorAll(sel + ' button'), function (b) {
      var on = b.getAttribute(attr) === val;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function bind() {
    Array.prototype.forEach.call(document.querySelectorAll('#kSubj button'), function (b) {
      b.addEventListener('click', function () {
        state.subj = b.getAttribute('data-subj');
        markSeg('#kSubj', 'data-subj', state.subj);
        var ss = $('#kSubjSel'); if (ss) ss.value = state.subj;
        render();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#kGrade button'), function (b) {
      b.addEventListener('click', function () {
        state.grade = b.getAttribute('data-grade');
        markSeg('#kGrade', 'data-grade', state.grade);
        var gs = $('#kGradeSel'); if (gs) gs.value = state.grade;
        render();
      });
    });
    /* 手机 / 平板的下拉与按钮组双向同步 */
    var subjSel = $('#kSubjSel'), gradeSel = $('#kGradeSel');
    if (subjSel) subjSel.addEventListener('change', function () {
      state.subj = this.value;
      markSeg('#kSubj', 'data-subj', state.subj);
      render();
    });
    if (gradeSel) gradeSel.addEventListener('change', function () {
      state.grade = this.value;
      markSeg('#kGrade', 'data-grade', state.grade);
      render();
    });
    if (subjSel) subjSel.value = state.subj;
    if (gradeSel) gradeSel.value = state.grade;
    $('#kq').addEventListener('input', function () {
      state.q = this.value;
      render();
    });
    var dom = $('#kDomain');
    if (dom) dom.addEventListener('change', function () {
      state.domain = this.value;
      render();
    });
    $('#kPrint').addEventListener('click', function () { global.print(); });
    /* 侧边栏目录收起 / 展开；手机默认收起 */
    var sideToggle = $('#kSideToggle'), side = $('#kSide');
    if (sideToggle && side) {
      var setSide = function (collapsed) {
        side.classList.toggle('collapsed', collapsed);
        sideToggle.textContent = collapsed ? '展开目录' : '收起目录';
      };
      sideToggle.addEventListener('click', function () {
        setSide(!side.classList.contains('collapsed'));
      });
      if (window.matchMedia && window.matchMedia('(max-width:760px)').matches) setSide(true);
    }
  }

  /* ?node=<id> 深链：从错题本 / 测试卷的诊断锚点跳过来时直接选中该节点
     （默认筛选是全学科全学段，选中即可见；id 不存在就当没带） */
  (function () {
    try {
      var m = /[?&]node=([a-zA-Z0-9-]+)/.exec(location.search || '');
      if (m && byId[m[1]]) { state.sel = m[1]; global.KGV_DEFAULT = m[1]; }
    } catch (e) { /* 忽略坏参数 */ }
  })();

  bind();
  /* 图视图点节点 → 列表 / 侧栏跟着选（graphview.js 后加载，init 时该钩子已就位） */
  global.KGV_ONSELECT = function (id) { state.sel = id; render(); };
  render();
})(typeof window !== 'undefined' ? window : globalThis);