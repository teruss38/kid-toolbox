/* 奥数思维 —— 按年级出题、不挂教材、每题带解题思路。
   题源：bank.js 精选题库（年级 × 题型）+ 四个运行时生成器（找规律 / 排队问题 / 等量代换 / 付钱枚举），
   生成器实例和题库题共用 { type, q, ans, idea } 形状，答案页逐题给「答案 + 思路」。
   纯 ES5、无构建；node 里可以 require 做测试（document 不存在时只跑逻辑）。 */
(function (root) {
  'use strict';

  /* ---------- 小工具 ---------- */
  function makeRnd(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ri(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function shuffle(rnd, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ---------- 题库 ---------- */
  function bank() {
    if (root && root.AOSHU_BANK) return root.AOSHU_BANK;
    if (typeof window !== 'undefined' && window.AOSHU_BANK) return window.AOSHU_BANK;
    if (typeof globalThis !== 'undefined' && globalThis.AOSHU_BANK) return globalThis.AOSHU_BANK;
    return [];
  }

  var GRADES = [1, 2, 3, 4, 5, 6];

  /* 生成器题型：名字 → { 生成函数, 最低/最高年级 } */
  var GEN_META = {
    '找规律': { min: 1, max: 6 },
    '排队问题': { min: 1, max: 2 },
    '等量代换': { min: 1, max: 6 },
    '付钱枚举': { min: 1, max: 6 }
  };

  /* 某年级可用的生成器题型（按轮转顺序） */
  function genTypesFor(g) {
    var out = [];
    for (var k in GEN_META) {
      if (Object.prototype.hasOwnProperty.call(GEN_META, k) &&
        g >= GEN_META[k].min && g <= GEN_META[k].max) out.push(k);
    }
    return out;
  }

  /* 某年级题库里出现过的题型（保持题库顺序） */
  function curatedTypes(g) {
    var out = [], seen = {};
    bank().forEach(function (b) {
      if (b.g === g && !seen[b.type]) { seen[b.type] = 1; out.push(b.type); }
    });
    return out;
  }

  /* ---------- 四个生成器 ---------- */
  /* 等差数列填数：藏一个中间项，思路里带验证 */
  function genPattern(rnd, g) {
    var max = g <= 2 ? 20 : (g <= 4 ? 100 : 200);
    var d = ri(rnd, 2, g <= 2 ? 5 : 9);
    /* 项数受年级上限约束：start + d×n ≤ max 且 start ≥ 1 */
    var nMax = Math.min(5, Math.floor((max - 1) / d));
    var n = ri(rnd, 3, nMax);
    var start = ri(rnd, 1, max - d * n);
    var seq = [], i;
    for (i = 0; i <= n; i++) seq.push(start + d * i);
    var hi = ri(rnd, 1, n - 1);
    var parts = [];
    for (i = 0; i <= n; i++) parts.push(i === hi ? '（　　）' : String(seq[i]));
    return {
      type: '找规律',
      q: '按规律填数：' + parts.join('、') + '。',
      ans: String(seq[hi]),
      idea: '相邻两数的差都是 ' + d + '（如 ' + seq[0] + ' + ' + d + ' = ' + seq[1] +
        '）。空格里 = 前一个数 + ' + d + ' = ' + seq[hi - 1] + ' + ' + d + ' = ' + seq[hi] +
        '；再验后一个：' + seq[hi] + ' + ' + d + ' = ' + seq[hi + 1] + '，和给出的数一致。'
    };
  }

  /* 排队问题：三形态（求总数 / 求从后数 / 求中间隔几个） */
  function genQueue(rnd, g) {
    var a = ri(rnd, 2, 6), b = ri(rnd, 2, 6);
    var tot = a + b - 1;
    var forms = [0, 1];
    if (g >= 2 && tot - a - b >= 1) forms.push(2);
    var f = pick(rnd, forms);
    if (f === 0) {
      return {
        type: '排队问题',
        q: '一队人做操，小明从前数是第 ' + a + ' 个，从后数是第 ' + b + ' 个，这一队一共多少人？',
        ans: tot + ' 人',
        idea: '从前数和从后数都数到了小明，多算 1 次：' + a + ' + ' + b + ' − 1 = ' + tot + '（人）。'
      };
    }
    if (f === 1) {
      var back = tot - a + 1;
      return {
        type: '排队问题',
        q: '一队共 ' + tot + ' 人，小明从前数是第 ' + a + ' 个，他从后数是第几个？',
        ans: '第 ' + back + ' 个',
        idea: '他后面还有 ' + (tot - a) + ' 人，加上他自己：' + tot + ' − ' + a + ' + 1 = ' + back + '（个）。'
      };
    }
    var mid = tot - a - b;
    var fromFront = tot - b + 1;
    return {
      type: '排队问题',
      q: '一队共 ' + tot + ' 人，小明从前数是第 ' + a + ' 个，小华从后数是第 ' + b + ' 个，两人中间隔几个人？',
      ans: mid + ' 人',
      idea: '先把小华换成从前数：' + tot + ' − ' + b + ' + 1 = 第 ' + fromFront + ' 个；' +
        '中间的人 = ' + fromFront + ' − ' + a + ' − 1 = ' + mid + '（人）。'
    };
  }

  /* 等量代换：三形态（倍换 / 加换 / 链换） */
  function genSwap(rnd, g) {
    var k = ri(rnd, 2, 4);
    var unit = pick(rnd, ['菠萝', '面包', '饼干']);
    var big = pick(rnd, ['西瓜', '蛋糕']);
    var small = pick(rnd, ['草莓', '奶糖']);
    var forms = [0, 1];
    if (g >= 3) forms.push(2);
    var f = pick(rnd, forms);
    if (f === 0) {
      var m = ri(rnd, 2, 5);
      return {
        type: '等量代换',
        q: '1 个' + big + '换 ' + k + ' 个' + unit + '，' + m + ' 个' + big + '换几个' + unit + '？',
        ans: (m * k) + ' 个',
        idea: '每个' + big + '换 ' + k + ' 个' + unit + '，' + m + ' 个' + big + '就是 ' +
          m + ' × ' + k + ' = ' + (m * k) + '（个）。'
      };
    }
    if (f === 1) {
      return {
        type: '等量代换',
        q: '1 个' + big + '换 ' + k + ' 个' + unit + '，1 个' + big + '加 1 个' + unit + '等于几个' + unit + '？',
        ans: (k + 1) + ' 个',
        idea: '把 1 个' + big + '换成 ' + k + ' 个' + unit + '，再加 1 个：' + k + ' + 1 = ' + (k + 1) + '（个）。'
      };
    }
    return {
      type: '等量代换',
      q: '1 个' + big + '换 ' + k + ' 个' + unit + '，1 个' + unit + '换 2 个' + small + '，1 个' + big + '换几个' + small + '？',
      ans: (k * 2) + ' 个',
      idea: '先把' + big + '换成 ' + k + ' 个' + unit + '，再把每个' + unit + '换成 2 个' + small + '：' +
        k + ' × 2 = ' + (k * 2) + '（个）。'
    };
  }

  /* 付钱枚举：面额随年级升（5+1 → 5+2 → 10+5），枚举所有付法 */
  function genPay(rnd, g) {
    var p = pick(rnd, g <= 2 ? [8, 10, 12] : (g <= 4 ? [12, 15, 20] : [15, 20, 25]));
    var d1 = g <= 2 ? 5 : (g <= 4 ? 5 : 10);
    var d2 = g <= 2 ? 1 : (g <= 4 ? 2 : 5);
    var ways = [], a, rest;
    for (a = Math.floor(p / d1); a >= 0; a--) {
      rest = p - d1 * a;
      if (rest % d2 === 0) ways.push(a + ' 张 ' + d1 + ' 元 + ' + (rest / d2) + ' 张 ' + d2 + ' 元');
    }
    ways.reverse();
    var shown = ways.length > 3 ? ways.slice(0, 3).join('；') + '；……' : ways.join('；');
    return {
      type: '付钱枚举',
      q: '买一个 ' + p + ' 元的东西，只用 ' + d1 + ' 元和 ' + d2 + ' 元的纸币付，有几种付法？',
      ans: ways.length + ' 种',
      idea: '从 ' + d1 + ' 元的张数试起，剩下的钱要正好被 ' + d2 + ' 整除：' + shown +
        '。共 ' + ways.length + ' 种。'
    };
  }

  var GEN_FN = { '找规律': genPattern, '排队问题': genQueue, '等量代换': genSwap, '付钱枚举': genPay };

  function genInstance(type, rnd, g) {
    return GEN_FN[type](rnd, g);
  }

  /* ---------- 组卷 ---------- */
  function norm(b) { return { type: b.type, q: b.q, ans: b.ans, idea: b.idea, svg: b.svg || '' }; }
  function hasQ(items, q) {
    for (var i = 0; i < items.length; i++) if (items[i].q === q) return true;
    return false;
  }

  /* opts: { g, type: 'all' | 题型名 | 题型名数组（空数组 = 全部），count, seed }
     多选语义：选中非空时只从选中的题型里出卷；全不选 = 全部题型。 */
  function buildPaper(opts) {
    opts = opts || {};
    var g = opts.g;
    if (GRADES.indexOf(g) < 0) g = 1;
    var count = opts.count == null ? 10 : opts.count;
    var rnd = makeRnd(opts.seed || 1);
    var curatedAll = bank().filter(function (b) { return b.g === g; });
    /* 选择归一成数组，滤掉对不上的名字；滤空了回全部，别出空卷 */
    var raw = opts.type;
    var types = [];
    if (Array.isArray(raw)) {
      raw.forEach(function (t) { if (t && types.indexOf(t) < 0) types.push(t); });
    } else if (raw && raw !== 'all') {
      types = [raw];
    }
    types = types.filter(function (t) {
      if (GEN_META[t]) return true;
      var hit = false;
      curatedAll.forEach(function (b) { if (b.type === t) hit = true; });
      return hit;
    });
    var allMode = types.length === 0;
    var curated = allMode ? curatedAll : curatedAll.filter(function (b) {
      return types.indexOf(b.type) >= 0;
    });
    var items = shuffle(rnd, curated.slice()).map(norm);
    var note = '';
    var gens = allMode ? genTypesFor(g) : types.filter(function (t) {
      return GEN_META[t] && g >= GEN_META[t].min && g <= GEN_META[t].max;
    });
    var genOnly = !allMode && gens.length === types.length;
    if (genOnly) {
      /* 选中的全是生成器题型：整卷生成，换 seed 即新题 */
      var n = count === 'all' ? 12 : count;
      items = [];
      for (var i = 0; i < n; i++) items.push(genInstance(types[i % types.length], rnd, g));
    } else if (count === 'all') {
      /* 全部题量：题库全出 + 每个生成器题型补 1 道（不无限填） */
      gens.forEach(function (gt) {
        var q = genInstance(gt, rnd, g);
        if (!hasQ(items, q.q)) items.push(q);
      });
      items = shuffle(rnd, items);
    } else {
      /* 题库池 + 生成器轮转补到题量；补不满就全印并提示 */
      var gi = 0, guard = 0;
      while (items.length < count && guard++ < 300 && gens.length) {
        var q2 = genInstance(gens[gi % gens.length], rnd, g);
        gi++;
        if (!hasQ(items, q2.q)) items.push(q2);
      }
      items = shuffle(rnd, items).slice(0, count);
      if (items.length < count) note = '这组题型只能抽出 ' + items.length + ' 题，已全部印上。';
    }
    return {
      items: items,
      meta: { g: g, type: allMode ? 'all' : types.join(','), count: items.length, note: note }
    };
  }

  /* ---------- 浏览器部分 ---------- */
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = {
        buildPaper: buildPaper, genPattern: genPattern, genQueue: genQueue,
        genSwap: genSwap, genPay: genPay, genTypesFor: genTypesFor,
        curatedTypes: curatedTypes, GRADES: GRADES, GEN_META: GEN_META,
        makeRnd: makeRnd
      };
    }
    return;
  }

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  /* 一、二年级题面带拼音（data/pinyin.js 的 PINYIN 表）；答案与思路不注音。
     手写 ruby：原生 <ruby> 在 Chromium 里 rt 比rb 宽时会把整个 ruby 盒撑宽，
     正文被挤出空隙、拼音串视觉粘连（「小明 从」错位）；改成每字一个
     .zh 容器 + 绝对定位的拼音，盒宽恒等于字宽，拼音居中悬在字上方。 */
  function pyOf(ch) {
    var P = (typeof window !== 'undefined' && window.PINYIN) ||
      (typeof globalThis !== 'undefined' && globalThis.PINYIN);
    if (!P) return '';
    var v = P[ch];
    return Array.isArray(v) ? (v[0] || '') : (v || '');
  }
  function appendZh(parent, text) {
    String(text == null ? '' : text).split('').forEach(function (ch) {
      if (!/[一-龥]/.test(ch)) { parent.appendChild(document.createTextNode(ch)); return; }
      var py = pyOf(ch);
      if (!py) { parent.appendChild(document.createTextNode(ch)); return; }
      var w = document.createElement('span');
      w.className = 'zh';
      var i = document.createElement('i');
      i.textContent = py;
      w.appendChild(i);
      w.appendChild(document.createTextNode(ch));
      parent.appendChild(w);
    });
    return parent;
  }
  function qTextSpan(g, text) {
    var sp = el('span', 'q-text');
    if (g <= 2) appendZh(sp, text); else sp.textContent = text;
    return sp;
  }

  var cfg = { g: 1, t: 'all', n: 10, s: 1, r: 0, a: 1 };

  function readURL() {
    var q = {};
    (location.search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var p = kv.split('=');
      q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
    });
    var g = parseInt(q.g, 10);
    if (GRADES.indexOf(g) >= 0) cfg.g = g;
    if (q.t) cfg.t = q.t;
    var n = q.n;
    if (n === 'all') cfg.n = 'all';
    else { n = parseInt(n, 10); if (n >= 1 && n <= 30) cfg.n = n; }
    var s = parseInt(q.s, 10);
    if (s > 0) cfg.s = s;
    if (q.r === '1') cfg.r = 1;
    if (q.a === '0') cfg.a = 0;
  }
  function writeURL() {
    var q = '?g=' + cfg.g + '&t=' + encodeURIComponent(cfg.t) + '&n=' + cfg.n +
      '&s=' + cfg.s + '&r=' + cfg.r + '&a=' + cfg.a;
    if (history.replaceState) history.replaceState(null, '', location.pathname + q);
  }

  /* 题型 chips：多选。cfg.t = 'all' 或逗号连接的题型名 */
  function cfgTypes() {
    return cfg.t === 'all' ? [] : cfg.t.split(',').filter(Boolean);
  }
  function syncChips() {
    var sel = cfgTypes();
    var bs = document.querySelectorAll('#asTypes .achip');
    for (var i = 0; i < bs.length; i++) {
      var v = bs[i].getAttribute('data-t');
      var on = v === 'all' ? sel.length === 0 : sel.indexOf(v) >= 0;
      bs[i].className = 'achip' + (on ? ' on' : '');
    }
  }
  function toggleType(val) {
    if (val === 'all') {
      cfg.t = 'all';
    } else {
      var sel = cfgTypes();
      var ix = sel.indexOf(val);
      if (ix >= 0) sel.splice(ix, 1); else sel.push(val);
      cfg.t = sel.length ? sel.join(',') : 'all';
    }
    syncChips();
    render();
    writeURL();
  }
  function fillTypes() {
    var box = $('#asTypes');
    while (box.firstChild) box.removeChild(box.firstChild);
    /* 换年级后把选中项裁到新年级还存在的题型，裁空了回全部 */
    var avail = curatedTypes(cfg.g);
    genTypesFor(cfg.g).forEach(function (t) { if (avail.indexOf(t) < 0) avail.push(t); });
    if (cfg.t !== 'all') {
      var sel = cfgTypes().filter(function (t) { return avail.indexOf(t) >= 0; });
      cfg.t = sel.length ? sel.join(',') : 'all';
    }
    var mk = function (val, label) {
      var b = el('button', 'achip', label);
      b.setAttribute('data-t', val);
      b.addEventListener('click', function () { toggleType(val); });
      box.appendChild(b);
    };
    mk('all', '全部题型');
    avail.forEach(function (t) { mk(t, t); });
    syncChips();
  }

  function itemRow(it, i) {
    var row = el('div', 'q-item');
    row.appendChild(el('span', 'qn', (i + 1) + '.'));
    var body = el('div', 'q-body');
    var line = el('div', 'q-line');
    line.appendChild(qTextSpan(cfg.g, it.q));
    if (!/（　　）/.test(it.q)) line.appendChild(el('span', 'blank', ''));
    body.appendChild(line);
    if (it.svg) {
      var fig = el('div', 'q-fig');
      fig.innerHTML = it.svg;
      body.appendChild(fig);
    }
    if (cfg.r) body.appendChild(el('div', 'q-idea', '思路：' + it.idea));
    row.appendChild(body);
    return row;
  }

  function ansRow(it, i) {
    var row = el('div', 'a-item');
    var head = el('div', 'a-head');
    head.appendChild(el('span', 'qn', (i + 1) + '.'));
    head.appendChild(el('span', 'a-type', '[' + it.type + ']'));
    head.appendChild(el('b', '', it.ans));
    row.appendChild(head);
    row.appendChild(el('div', 'a-idea', '思路：' + it.idea));
    return row;
  }

  function render() {
    var wrap = $('#sheets');
    while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
    var paper = buildPaper({
      g: cfg.g, type: cfg.t === 'all' ? 'all' : cfg.t.split(','),
      count: cfg.n, seed: cfg.s
    });
    var meta = paper.meta;

    var page = el('section', 'page');
    var head = el('div', 'p-head');
    head.appendChild(el('h1', '', '奥数思维练习'));
    head.appendChild(el('div', 'p-meta',
      meta.g + ' 年级 · ' + (meta.type === 'all' ? '全部题型' : meta.type.split(',').join('、')) +
      ' · 共 ' + meta.count + ' 题'));
    var nameLine = el('div', 'p-name');
    nameLine.appendChild(el('span', '', '姓名：'));
    nameLine.appendChild(el('span', 'name-fill', ''));
    nameLine.appendChild(el('span', '', '日期：'));
    nameLine.appendChild(el('span', 'name-fill', ''));
    head.appendChild(nameLine);
    page.appendChild(head);
    paper.items.forEach(function (it, i) { page.appendChild(itemRow(it, i)); });
    wrap.appendChild(page);

    if (cfg.a) {
      var ap = el('section', 'page ans');
      var ah = el('div', 'p-head');
      ah.appendChild(el('h1', '', '答案与思路'));
      ah.appendChild(el('div', 'p-meta', '对答案时先让孩子说说思路，再核答案。'));
      ap.appendChild(ah);
      paper.items.forEach(function (it, i) { ap.appendChild(ansRow(it, i)); });
      wrap.appendChild(ap);
    }
    $('#asNote').textContent = meta.note || '';
    $('#asSeed').textContent = String(cfg.s);
    fit();
  }

  /* 屏幕上把 A4 纸缩到容器宽度；打印不受影响 */
  function fit() {
    var pages = document.querySelectorAll('#sheets .page');
    var box = $('#sheets');
    var w = box.clientWidth || 800;
    for (var i = 0; i < pages.length; i++) {
      var sc = Math.min(1, w / 794);
      pages[i].style.transform = 'scale(' + sc + ')';
      pages[i].style.transformOrigin = 'top left';
      pages[i].style.marginBottom = (pages[i].offsetHeight * (sc - 1)) + 'px';
    }
  }

  function bind() {
    var seg = $('#asGrade');
    GRADES.forEach(function (g) {
      var b = el('button', '', g + ' 年级');
      b.setAttribute('data-g', String(g));
      b.addEventListener('click', function () {
        cfg.g = g;
        syncGrade();
        fillTypes();
        render();
        writeURL();
      });
      seg.appendChild(b);
    });
    function syncGrade() {
      var bs = seg.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) {
        bs[i].className = bs[i].getAttribute('data-g') === String(cfg.g) ? 'on' : '';
      }
    }
    $('#asCount').addEventListener('change', function () {
      cfg.n = this.value === 'all' ? 'all' : parseInt(this.value, 10);
      render(); writeURL();
    });
    $('#asIdea').addEventListener('change', function () {
      cfg.r = this.checked ? 1 : 0; render(); writeURL();
    });
    $('#asAns').addEventListener('change', function () {
      cfg.a = this.checked ? 1 : 0; render(); writeURL();
    });
    $('#asRegen').addEventListener('click', function () {
      cfg.s = ri(makeRnd(Date.now() & 0x7fffffff), 1, 999999);
      render(); writeURL();
    });
    $('#asPrint').addEventListener('click', function () { window.print(); });
    $('#asCopy').addEventListener('click', function () {
      var url = location.origin + location.pathname +
        '?g=' + cfg.g + '&t=' + encodeURIComponent(cfg.t) + '&n=' + cfg.n +
        '&s=' + cfg.s + '&r=' + cfg.r + '&a=' + cfg.a;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url);
      }
      $('#asStatus').textContent = '链接已复制（含 seed，同一套题可复现）';
    });
    window.addEventListener('resize', fit);
  }

  function boot() {
    readURL();
    bind();
    syncControls();
    fillTypes();
    render();
    writeURL();
  }
  function syncControls() {
    $('#asCount').value = String(cfg.n);
    $('#asIdea').checked = !!cfg.r;
    $('#asAns').checked = !!cfg.a;
    var seg = $('#asGrade');
    var bs = seg.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      bs[i].className = bs[i].getAttribute('data-g') === String(cfg.g) ? 'on' : '';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : this);