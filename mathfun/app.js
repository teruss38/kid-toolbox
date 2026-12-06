/* 趣味数学 · 一次一题的互动练习（一年级 · 北师大版思路）
   ------------------------------------------------------------------
   纯原生 ES5：无框架、无网络、file:// 可用。动态文字一律 textContent /
   DOM 创建；只有我们自己生成的 SVG 图形字符串才走 innerHTML。

   复用：
   - ../exam/figures.js   window.EXAM_FIGURES（物件图标 SVG）
   - ../data/pinyin.js    window.PINYIN（汉字 → 拼音，ruby 注音）
   - ../assets/stats.js   window.Stats.log()（学习周报成绩）

   错题存 localStorage['kt.mathfun.wrong']，去重、带时间；
   「错题再练」里答对 → 标记已掌握（从待练移除）。

   题型（全部程序生成，不存题库文件）：
   add20 20以内加法 / sub20 20以内减法 / compare 比大小
   count 数一数 / pattern 找规律 / shape 认图形
*/
(function (global) {
  'use strict';

  /* ================= 小工具 ================= */

  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[rnd(0, arr.length - 1)]; }
  function shuffle(arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = rnd(0, i);
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function say(text) {
    var n = $('#liveRegion');
    if (n) n.textContent = text;
  }

  /* ===== 中文注音（ruby）：照 exam/app.js 的 appendZh 模式 ===== */
  function pyOf(ch) {
    var P = global.PINYIN;
    if (!P) return '';
    var v = P[ch];
    return Array.isArray(v) ? (v[0] || '') : (v || '');
  }
  function appendZh(parent, text) {
    String(text == null ? '' : text).split('').forEach(function (ch) {
      if (!/[\u4e00-\u9fa5]/.test(ch)) { parent.appendChild(document.createTextNode(ch)); return; }
      var py = pyOf(ch);
      if (!py) { parent.appendChild(document.createTextNode(ch)); return; }
      var r = document.createElement('ruby');
      r.appendChild(document.createTextNode(ch));
      var rt = document.createElement('rt');
      rt.textContent = py;
      r.appendChild(rt);
      parent.appendChild(r);
    });
    return parent;
  }
  function zhSpan(cls, text) {
    var sp = document.createElement('span');
    if (cls) sp.className = cls;
    return appendZh(sp, text);
  }

  /* ================= 几何图形（mathfun 自己的简单 SVG） =================
     线条风格跟 figures.js 一致：8×8 方框、单色 #111 描边、线宽 0.45。
     深色模式由 style.css 把 stroke / fill 换成浅色。 */
  var GEO = {
    circle:   { name: '圆形',   d: '<circle cx="4" cy="4" r="3.1"/>' },
    triangle: { name: '三角形', d: '<path d="M4 .9 7.1 6.9H.9Z"/>' },
    square:   { name: '正方形', d: '<path d="M1.1 1.1H6.9V6.9H1.1Z"/>' },
    rect:     { name: '长方形', d: '<path d="M.7 2.3H7.3V5.7H.7Z"/>' }
  };
  var GEO_ORDER = ['circle', 'triangle', 'square', 'rect'];
  var SHAPE_TIP = {
    circle: '圆形弯弯的，没有角。',
    triangle: '三角形有 3 条边、3 个角。',
    square: '正方形有 4 条一样长的边。',
    rect: '长方形有 4 条边，相对的两条边一样长。'
  };

  function geoSVG(kind, cls) {
    var g = GEO[kind] || GEO.circle;
    return '<svg class="geo' + (cls ? ' ' + cls : '') + '" viewBox="0 0 8 8" role="img" ' +
      'aria-label="' + g.name + '"><g fill="none" stroke="#111" stroke-width=".45" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + g.d + '</g></svg>';
  }

  /* 物件图标（复用 EXAM_FIGURES）。figures.js 画的是 mm 尺寸，
     屏幕上由 CSS 统一控制显示大小。 */
  function F() { return global.EXAM_FIGURES; }
  function iconFig(name, count) {
    var fig = F();
    if (!fig) return '';
    return fig.figure(name, [count], { size: 8, gap: 2, rowGap: 1 });
  }
  function iconFigRow(name) {
    return iconFig(name, 1);
  }

  /* ================= 题型定义 ================= */

  var TYPES = {
    add20:   { name: '20 以内加法', emoji: '➕' },
    sub20:   { name: '20 以内减法', emoji: '➖' },
    compare: { name: '比大小',     emoji: '⚖️' },
    count:   { name: '数一数',     emoji: '🔢' },
    pattern: { name: '找规律',     emoji: '🧩' },
    shape:   { name: '认图形',     emoji: '🔷' }
  };
  var TYPE_ORDER = ['add20', 'sub20', 'compare', 'count', 'pattern', 'shape'];

  function typeName(t) { return (TYPES[t] && TYPES[t].name) || '数学'; }

  /* 选项：{ t:'text'|'icon'|'shape', v:... }；answer 是正确选项的下标 */
  function numOptions(ans, n, max) {
    var seen = {}, out = [ans], guard = 0, v;
    seen[ans] = 1;
    while (out.length < n && guard < 300) {
      guard++;
      v = rnd(1, max);
      if (!seen[v]) { seen[v] = 1; out.push(v); }
    }
    out = shuffle(out);
    return {
      options: out.map(function (x) { return { t: 'text', v: String(x) }; }),
      answer: out.indexOf(ans)
    };
  }

  function optText(opt) {
    if (!opt) return '';
    if (opt.t === 'icon') return (F() && F().NAMES[opt.v]) || '图';
    if (opt.t === 'shape') return (GEO[opt.v] && GEO[opt.v].name) || '图形';
    return String(opt.v);
  }

  /* ---------- 1. add20：20 以内加法 ---------- */
  function genAdd20() {
    var a = rnd(1, 10);
    var b = rnd(1, 20 - a);
    var sum = a + b;
    var explain;
    if (sum > 10) {
      var need = 10 - a, rest = b - need;
      explain = '凑十法：先算 ' + a + ' + ' + need + ' = 10，再算 10 + ' + rest + ' = ' + sum + '。';
    } else {
      explain = '从 ' + a + ' 接着往后数 ' + b + ' 个，数到 ' + sum + '。';
    }
    var q = {
      type: 'add20',
      stem: a + ' + ' + b + ' = ?',
      fig: null,
      options: [], answer: 0,
      explain: explain
    };
    var no = numOptions(sum, 4, 20);
    q.options = no.options; q.answer = no.answer;
    if (Math.random() < 0.5) {
      q.fig = { kind: 'add', icon: pick(['apple', 'star', 'fish', 'flower']), a: a, b: b };
    }
    q.key = q.type + '|' + q.stem + '|' + optText(q.options[q.answer]);
    return q;
  }

  /* ---------- 2. sub20：20 以内减法 ---------- */
  function genSub20() {
    var total = rnd(11, 18);
    var sub = rnd(2, 9);
    if (sub >= total) sub = total - 1;
    var rest = total - sub;
    var q = {
      type: 'sub20',
      stem: total + ' - ' + sub + ' = ?',
      fig: null,
      options: [], answer: 0,
      explain: '想加法算减法：因为 ' + sub + ' + ' + rest + ' = ' + total +
        '，所以 ' + total + ' - ' + sub + ' = ' + rest + '。'
    };
    var no = numOptions(rest, 4, 20);
    q.options = no.options; q.answer = no.answer;
    if (Math.random() < 0.5) {
      q.fig = { kind: 'sub', icon: pick(['apple', 'ball', 'fish', 'flower']), total: total, cross: sub };
    }
    q.key = q.type + '|' + q.stem + '|' + optText(q.options[q.answer]);
    return q;
  }

  /* ---------- 3. compare：比大小 ---------- */
  function genCompare() {
    var isAdd = Math.random() < 0.5;
    var leftText, value;
    if (isAdd) {
      var a = rnd(1, 9), b = rnd(1, 9);
      if (a + b > 20) b = 20 - a;
      leftText = a + ' + ' + b;
      value = a + b;
    } else {
      var t = rnd(6, 18), s = rnd(1, t - 1);
      leftText = t + ' - ' + s;
      value = t - s;
    }
    var right = value + pick([-3, -2, -1, 0, 0, 1, 2, 3]);   /* 0 出现两次：约 1/4 的题填 ＝ */
    if (right < 1) right = value + 1;
    if (right > 20) right = value - 1;
    var sign = value > right ? '＞' : (value < right ? '＜' : '＝');
    var word = value > right ? '大' : (value < right ? '小' : '一样大');
    var q = {
      type: 'compare',
      stem: leftText + ' ○ ' + right + '，○ 里填什么？',
      fig: null,
      options: shuffle(['＞', '＜', '＝']).map(function (x) { return { t: 'text', v: x }; }),
      answer: 0,
      explain: '先算左边：' + leftText + ' = ' + value + '；' + value + ' 和 ' + right +
        ' 比，' + value + ' ' + word + '，所以填 ' + sign + '。'
    };
    for (var i = 0; i < q.options.length; i++) {
      if (q.options[i].v === sign) { q.answer = i; break; }
    }
    q.key = q.type + '|' + q.stem + '|' + sign;
    return q;
  }

  /* ---------- 4. count：数一数 ---------- */
  var MEASURE = { apple: '个', ball: '个', star: '颗', pencil: '支', block: '块', fish: '条', flower: '朵' };

  function genCount() {
    var fig = F();
    var icons = fig ? fig.ICONS : ['apple'];
    var icon = pick(icons);
    var n = rnd(4, 12);
    var name = (fig && fig.NAMES[icon]) || '图';
    var m = MEASURE[icon] || '个';
    var q = {
      type: 'count',
      stem: '有几' + m + name + '？',
      fig: { kind: 'count', icon: icon, n: n },
      options: [], answer: 0,
      explain: '跟着图一个一个数，数到几就是有几个。一共有 ' + n + ' ' + m + name + '。'
    };
    var no = numOptions(n, 4, 15);
    q.options = no.options; q.answer = no.answer;
    q.key = q.type + '|' + q.stem + '|' + n;
    return q;
  }

  /* ---------- 5. pattern：找规律 ---------- */
  function genPattern() {
    var fig = F();
    var icons = fig ? fig.ICONS : ['apple', 'ball'];
    var period = Math.random() < 0.5 ? 2 : 3;
    var pool = shuffle(icons).slice(0, period);
    var showLen = period + rnd(1, 2);
    var seq = [], i;
    for (i = 0; i < showLen; i++) seq.push(pool[i % period]);
    var nextIcon = pool[showLen % period];
    var names = pool.map(function (k) { return (fig && fig.NAMES[k]) || k; });

    /* 4 个图标选项：正确 + 3 个别的（互不相同） */
    var others = shuffle(icons.filter(function (k) { return pool.indexOf(k) < 0; }));
    var optIcons = shuffle([nextIcon].concat(others.slice(0, 3)));
    var q = {
      type: 'pattern',
      stem: '找规律，下一个是什么？',
      fig: { kind: 'pattern', icons: seq },
      options: optIcons.map(function (k) { return { t: 'icon', v: k }; }),
      answer: 0,
      explain: '规律是「' + names.join('、') + '」一组一组重复，所以下一个是「' +
        ((fig && fig.NAMES[nextIcon]) || nextIcon) + '」。'
    };
    for (i = 0; i < q.options.length; i++) {
      if (q.options[i].v === nextIcon) { q.answer = i; break; }
    }
    q.key = q.type + '|' + seq.join(',') + '|' + nextIcon;
    return q;
  }

  /* ---------- 6. shape：认图形（认一认 / 数一数 两种） ---------- */
  function genShape() {
    var q;
    if (Math.random() < 0.5) {
      /* 认一认：下面哪个是 X？ */
      var target = pick(GEO_ORDER);
      var opts = shuffle(GEO_ORDER).map(function (k) { return { t: 'shape', v: k }; });
      q = {
        type: 'shape',
        stem: '下面哪个是' + GEO[target].name + '？',
        fig: null,
        options: opts, answer: 0,
        explain: SHAPE_TIP[target]
      };
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].v === target) { q.answer = i; break; }
      }
      q.key = q.type + '|identify|' + target;
    } else {
      /* 数图形：有几个 X？ */
      var target2 = pick(GEO_ORDER);
      var total = rnd(7, 9);
      var count = rnd(2, 4);
      var items = [], k;
      for (k = 0; k < count; k++) items.push(target2);
      var othersKinds = GEO_ORDER.filter(function (x) { return x !== target2; });
      for (k = count; k < total; k++) items.push(pick(othersKinds));
      items = shuffle(items);
      q = {
        type: 'shape',
        stem: '有几个' + GEO[target2].name + '？',
        fig: { kind: 'shapes', items: items },
        options: [], answer: 0,
        explain: '跟着图一个一个数，「' + GEO[target2].name + '」有 ' + count + ' 个。'
      };
      var no = numOptions(count, 4, 9);
      q.options = no.options; q.answer = no.answer;
      q.key = q.type + '|count|' + target2 + '|' + count + '|' + total;
    }
    return q;
  }

  var GEN = {
    add20: genAdd20, sub20: genSub20, compare: genCompare,
    count: genCount, pattern: genPattern, shape: genShape
  };

  function genQuestion(type) {
    return GEN[type] ? GEN[type]() : genAdd20();
  }

  /* ================= 错题本（mathfun 自己的） ================= */

  var WK = 'kt.mathfun.wrong';

  function wLoad() {
    try {
      var a = JSON.parse(localStorage.getItem(WK) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function wSave(list) {
    try { localStorage.setItem(WK, JSON.stringify(list)); } catch (e) { /* 存不了就算了 */ }
  }
  function wAdd(q) {
    var list = wLoad().filter(function (x) { return x && x.key !== q.key; });
    list.unshift({ key: q.key, q: q, ts: Date.now(), mastered: false });
    if (list.length > 100) list = list.slice(0, 100);
    wSave(list);
  }
  function wMaster(key) {
    var list = wLoad(), changed = false, i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && list[i].key === key) { list[i].mastered = true; changed = true; }
    }
    if (changed) wSave(list);
  }
  function wPending() {
    return wLoad().filter(function (x) { return x && x.q && !x.mastered; });
  }

  /* ================= 反馈动画（纯 CSS + JS） ================= */

  function firework() {
    var layer = $('#fxLayer');
    if (!layer) return;
    var colors = ['#f6a821', '#2f6df6', '#1f9d55', '#e0534b', '#8b5cf6', '#f472b6'];
    var burst, i, p, ang, dist;
    for (burst = 0; burst < 2; burst++) {
      for (i = 0; i < 14; i++) {
        p = document.createElement('i');
        p.className = 'fw';
        ang = Math.random() * Math.PI * 2;
        dist = 60 + Math.random() * 130;
        p.style.setProperty('--tx', Math.round(Math.cos(ang) * dist) + 'px');
        p.style.setProperty('--ty', Math.round(Math.sin(ang) * dist) + 'px');
        p.style.background = colors[(i + burst * 3) % colors.length];
        p.style.animationDelay = (burst * 0.18 + Math.random() * 0.06).toFixed(2) + 's';
        layer.appendChild(p);
        removeLater(p, 1800);
      }
    }
    var star = el('span', 'fx-star', '⭐');
    layer.appendChild(star);
    removeLater(star, 1600);
  }

  function leaves() {
    var layer = $('#fxLayer');
    if (!layer) return;
    var emojis = ['🍃', '🍂', '🍃', '🍁'];
    for (var i = 0; i < 6; i++) {
      var l = el('span', 'leaf', emojis[i % emojis.length]);
      l.style.left = (6 + Math.random() * 86) + '%';
      l.style.animationDuration = (2.4 + Math.random() * 1.3).toFixed(2) + 's';
      l.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
      layer.appendChild(l);
      removeLater(l, 4600);
    }
  }

  function removeLater(node, ms) {
    setTimeout(function () {
      if (node && node.parentNode) node.parentNode.removeChild(node);
    }, ms);
  }

  var PRAISE = [
    '答对啦，继续保持！',
    '真棒！',
    '太厉害啦！',
    '好准呀！',
    '真不错，再来！',
    '哇，算得又快又好！'
  ];
  var SOFT = [
    '我们再想一想。',
    '没关系，一起看一看。',
    '别急，我们再想想。'
  ];

  /* ================= 状态 & 流程 ================= */

  var S = {
    mode: null,          /* 'daily' | 'spec' | 'wrong' */
    types: [],           /* 专项选中的题型 */
    queue: [],
    i: 0,
    ok: 0,
    wrongRound: [],      /* 本轮答错的题对象 */
    locked: false,
    startTs: 0
  };

  function showScreen(name) {
    $('#homeScreen').hidden = name !== 'home';
    $('#quizScreen').hidden = name !== 'quiz';
    $('#resultScreen').hidden = name !== 'result';
    $('#exitBtn').hidden = name !== 'quiz';
    $('#progressLabel').hidden = name !== 'quiz';
    $('#screenTitle').textContent =
      name === 'home' ? '趣味数学' :
      name === 'result' ? '练习完成' :
      (S.mode === 'wrong' ? '错题再练' : typeName((S.queue[S.i] && S.queue[S.i].type) || 'add20'));
  }

  function goHome() {
    S.mode = null; S.queue = []; S.i = 0;
    updateWrongSub();
    showScreen('home');
  }

  function updateWrongSub() {
    var n = wPending().length;
    var sub = $('#wrongSub');
    var btn = $('#wrongBtn');
    if (n > 0) {
      sub.textContent = '有 ' + n + ' 题等着重练';
      btn.disabled = false;
    } else {
      sub.textContent = '还没有错题，先练一轮吧';
      btn.disabled = true;
    }
  }

  /* 组一轮题 */
  function startRound(mode, types) {
    var queue = [], i, t;
    if (mode === 'wrong') {
      var pending = wPending();
      if (!pending.length) return;
      queue = shuffle(pending.map(function (x) { return x.q; })).slice(0, 10);
    } else if (mode === 'spec' && types && types.length) {
      for (i = 0; i < 10; i++) {
        t = types[i % types.length];
        queue.push(genQuestion(t));
      }
      queue = shuffle(queue);
    } else {
      for (i = 0; i < 10; i++) {
        queue.push(genQuestion(pick(TYPE_ORDER)));
      }
    }
    S.mode = mode;
    S.types = types || [];
    S.queue = queue;
    S.i = 0;
    S.ok = 0;
    S.wrongRound = [];
    S.startTs = Date.now();
    showScreen('quiz');
    renderQ();
  }

  /* ---------- 图形区 ---------- */

  function svgFrag(str) {
    var span = el('span', 'fig-part');
    span.innerHTML = str;   /* 只放我们自己生成的 SVG 字符串 */
    return span;
  }

  function renderFig(q) {
    var area = $('#figArea');
    clearNode(area);
    var f = q.fig;
    if (!f) { area.hidden = true; return; }
    area.hidden = false;

    if (f.kind === 'add') {
      area.appendChild(svgFrag(iconFig(f.icon, f.a)));
      area.appendChild(el('span', 'fig-op', '+'));
      area.appendChild(svgFrag(iconFig(f.icon, f.b)));
    } else if (f.kind === 'sub') {
      /* 画总数，划掉减数（figures.js 的 cross） */
      var fig = F();
      var svg = fig ? fig.figure(f.icon, [{ count: f.total, cross: f.cross }], { size: 8, gap: 2 }) : '';
      area.appendChild(svgFrag(svg));
    } else if (f.kind === 'count') {
      area.appendChild(svgFrag(iconFig(f.icon, f.n)));
    } else if (f.kind === 'pattern') {
      var row = el('div', 'fig-row');
      for (var i = 0; i < f.icons.length; i++) {
        row.appendChild(svgFrag(iconFigRow(f.icons[i])));
      }
      row.appendChild(el('span', 'fig-qmark', '?'));
      area.appendChild(row);
    } else if (f.kind === 'shapes') {
      var box = el('div', 'fig-row');
      for (var j = 0; j < f.items.length; j++) {
        box.appendChild(svgFrag(geoSVG(f.items[j])));
      }
      area.appendChild(box);
    }
  }

  /* ---------- 题目渲染 ---------- */

  function renderQ() {
    var q = S.queue[S.i];
    if (!q) { finish(); return; }
    S.locked = false;

    $('#progressLabel').textContent =
      (S.mode === 'wrong' ? '错题再练' : typeName(q.type)) + ' · ' + (S.i + 1) + ' / ' + S.queue.length;
    $('#screenTitle').textContent = S.mode === 'wrong' ? '错题再练' : typeName(q.type);

    renderFig(q);

    var stem = $('#stem');
    clearNode(stem);
    appendZh(stem, q.stem);

    var box = $('#opts');
    clearNode(box);
    box.className = 'opts n' + Math.min(q.options.length, 4);
    q.options.forEach(function (opt, idx) {
      var b = el('button', 'opt');
      b.type = 'button';
      if (opt.t === 'text') {
        b.textContent = opt.v;
      } else if (opt.t === 'icon') {
        b.innerHTML = iconFigRow(opt.v);   /* 自己生成的 SVG */
        b.setAttribute('aria-label', optText(opt));
      } else if (opt.t === 'shape') {
        b.innerHTML = geoSVG(opt.v);
        b.setAttribute('aria-label', optText(opt));
      }
      b.addEventListener('click', function () { answer(idx); });
      box.appendChild(b);
    });

    $('#feedback').hidden = true;
    $('#nextBtn').hidden = true;
    showScreen('quiz');
  }

  /* ---------- 判对错 ---------- */

  function answer(idx) {
    if (S.locked) return;
    S.locked = true;
    var q = S.queue[S.i];
    var correct = idx === q.answer;
    var btns = $('#opts').children;
    var i;

    for (i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      if (i === q.answer) btns[i].classList.add('right');
      if (i === idx && !correct) btns[i].classList.add('wrongp');
    }

    var fb = $('#feedback');
    var fbMain = $('#fbMain');
    var fbExplain = $('#fbExplain');
    fb.hidden = false;
    fb.className = 'feedback ' + (correct ? 'good' : 'soft');

    clearNode(fbMain);
    clearNode(fbExplain);
    fbExplain.hidden = true;

    if (correct) {
      S.ok++;
      appendZh(fbMain, pick(PRAISE));
      firework();
      say('答对了');
      if (S.mode === 'wrong') wMaster(q.key);
    } else {
      appendZh(fbMain, pick(SOFT) + '正确答案是 ' + optText(q.options[q.answer]) + '。');
      fbExplain.hidden = false;
      appendZh(fbExplain, q.explain);
      leaves();
      say('再想一想，正确答案是 ' + optText(q.options[q.answer]));
      wAdd(q);
      S.wrongRound.push(q);
    }

    var next = $('#nextBtn');
    next.hidden = false;
    next.textContent = (S.i + 1 >= S.queue.length) ? '完成练习' : '下一题';
    next.focus();
  }

  /* ---------- 结果页 ---------- */

  function fmtTime(sec) {
    if (sec >= 60) {
      var m = Math.floor(sec / 60), s = sec % 60;
      return m + ' 分 ' + s + ' 秒';
    }
    return sec + ' 秒';
  }

  function finish() {
    var total = S.queue.length;
    var ok = S.ok;
    var sec = Math.max(0, Math.round((Date.now() - S.startTs) / 1000));

    if (global.Stats && typeof global.Stats.log === 'function') {
      global.Stats.log({ tool: 'mathfun', subject: 'math', total: total, ok: ok });
    }

    $('#resultScore').textContent = '答对 ' + ok + ' / ' + total;
    $('#resultTime').textContent = '用时 ' + fmtTime(sec);
    var rate = total ? ok / total : 0;
    $('#resultEmoji').textContent = rate === 1 ? '🏆' : (rate >= 0.6 ? '🎉' : '💪');
    var note = rate === 1 ? '全对！太厉害啦！'
      : rate >= 0.6 ? '很不错！错的那几题，再来一轮就会了。'
      : '没关系，错的不怕，我们练着练着就熟了。';
    $('#resultNote').textContent = note;

    /* 本轮错题列表 */
    var list = $('#rwList');
    clearNode(list);
    var wrongShown = $('#resultWrong');
    var btn = $('#showWrongBtn');
    wrongShown.hidden = true;
    if (S.wrongRound.length) {
      btn.hidden = false;
      btn.textContent = '看看错题（' + S.wrongRound.length + '）';
      S.wrongRound.forEach(function (q) {
        var li = el('li', 'rw-item');
        var p1 = el('p', 'rw-q');
        appendZh(p1, q.stem);
        li.appendChild(p1);
        var p2 = el('p', 'rw-a');
        appendZh(p2, '正确答案：' + optText(q.options[q.answer]));
        li.appendChild(p2);
        var p3 = el('p', 'rw-e');
        appendZh(p3, q.explain);
        li.appendChild(p3);
        list.appendChild(li);
      });
    } else {
      btn.hidden = true;
    }

    showScreen('result');
    say('练习完成，答对 ' + ok + ' 题，共 ' + total + ' 题');
  }

  /* ================= 首页交互 ================= */

  function buildSpecGrid() {
    var grid = $('#specGrid');
    clearNode(grid);
    TYPE_ORDER.forEach(function (t) {
      var b = el('button', 'spec-btn');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.type = t;
      b.appendChild(el('span', 'spec-emoji', TYPES[t].emoji));
      b.appendChild(zhSpan('spec-name', TYPES[t].name));
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', on ? 'false' : 'true');
        b.classList.toggle('on', !on);
        updateSpecStart();
      });
      grid.appendChild(b);
    });
  }

  function selectedTypes() {
    var out = [];
    var btns = $('#specGrid').children;
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute('aria-pressed') === 'true') out.push(btns[i].dataset.type);
    }
    return out;
  }

  function updateSpecStart() {
    $('#specStart').disabled = selectedTypes().length === 0;
  }

  function bindHome() {
    $('#dailyBtn').addEventListener('click', function () {
      startRound('daily');
    });

    $('#specBtn').addEventListener('click', function () {
      var panel = $('#specPanel');
      var show = panel.hidden;
      panel.hidden = !show;
      $('#specBtn').setAttribute('aria-expanded', show ? 'true' : 'false');
      if (show) updateSpecStart();
    });

    $('#specStart').addEventListener('click', function () {
      var types = selectedTypes();
      if (types.length) startRound('spec', types);
    });

    $('#wrongBtn').addEventListener('click', function () {
      startRound('wrong');
    });

    $('#exitBtn').addEventListener('click', function () {
      if (global.confirm) {
        if (!global.confirm('退出现在的练习吗？这一轮的进度不会保存。')) return;
      }
      goHome();
    });

    $('#nextBtn').addEventListener('click', function () {
      S.i++;
      if (S.i >= S.queue.length) finish();
      else renderQ();
    });

    $('#showWrongBtn').addEventListener('click', function () {
      var w = $('#resultWrong');
      w.hidden = !w.hidden;
    });

    $('#againBtn').addEventListener('click', function () {
      if (S.mode === 'spec') startRound('spec', S.types);
      else if (S.mode === 'wrong') startRound('wrong');
      else startRound('daily');
    });

    $('#homeBtn').addEventListener('click', goHome);
  }

  /* ================= 启动 ================= */

  function init() {
    buildSpecGrid();
    bindHome();
    updateWrongSub();
    showScreen('home');
  }

  if (typeof document !== 'undefined' && document) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  /* node 测试用：不碰 DOM 的部分也导出 */
  var api = {
    TYPES: TYPES,
    TYPE_ORDER: TYPE_ORDER,
    GEO: GEO,
    GEO_ORDER: GEO_ORDER,
    genQuestion: genQuestion,
    optText: optText,
    /* 本地验证（CDP 脚本）读当前题的正确答案下标；不暴露任何用户数据 */
    correctIndex: function () {
      var q = S.queue[S.i];
      return q ? q.answer : -1;
    }
  };
  if (typeof module !== 'undefined' && module && module.exports) module.exports = api;
  global.__mathfun = api;

})(typeof window !== 'undefined' ? window : globalThis);