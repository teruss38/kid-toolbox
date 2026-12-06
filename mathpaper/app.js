/* 数学练习纸 · 出题与排版
   ------------------------------------------------------------------
   照学校练习卷的样子：知识巩固（口算 / 数的分解 / 看图列式 / 比大小）
   + 思维空间（思维题），A4 一页，中文带拼音，答案页单独一页。
   纯 ES5、无网络、file:// 可用；动态文本一律 textContent，
   只有自生成的 SVG 字符串走 innerHTML。
   依赖：data/pinyin.js（window.PINYIN）、exam/figures.js（window.EXAM_FIGURES，可缺省降级）。
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[ri(0, arr.length - 1)]; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = ri(0, i), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ===== 配置 ===== */
  var CFG_KEY = 'kt.mathpaper.cfg';
  var cfg = {
    range: 10,
    types: { ks: true, fc: true, tu: true, bj: true, sw: true },
    count: 20,
    answers: true,
    pinyin: true
  };
  var paper = null;   /* 本次生成的题目数据（答案页用） */

  function loadCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o.range === 10 || o.range === 20) cfg.range = o.range;
      if (o.types) {
        for (var k in cfg.types) {
          if (Object.prototype.hasOwnProperty.call(cfg.types, k) && typeof o.types[k] === 'boolean') cfg.types[k] = o.types[k];
        }
      }
      if (typeof o.count === 'number' && o.count >= 5 && o.count <= 60) cfg.count = Math.round(o.count);
      if (typeof o.answers === 'boolean') cfg.answers = o.answers;
      if (typeof o.pinyin === 'boolean') cfg.pinyin = o.pinyin;
    } catch (e) { /* 隐私模式 / 数据坏了：用默认 */ }
  }
  function saveCfg() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* 就算了 */ }
  }

  /* ===== 拼音（照 exam/app.js 的做法：ruby 标在汉字上方；查不到就跳过该字） ===== */
  function pyOf(ch) {
    var P = window.PINYIN;
    if (!P) return '';
    var v = P[ch];
    return Array.isArray(v) ? (v[0] || '') : (v || '');
  }
  function appendZh(parent, text) {
    String(text == null ? '' : text).split('').forEach(function (ch) {
      if (!/[\u4e00-\u9fa5]/.test(ch)) { parent.appendChild(document.createTextNode(ch)); return; }
      var py = cfg.pinyin ? pyOf(ch) : '';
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

  /* ===== 小工具 ===== */
  function mk(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var FIG = window.EXAM_FIGURES || null;

  /* figures.js 不在时兜底：画一排实心圆点（减法把最后几个打叉） */
  function fallbackFig(kind, rows, opts) {
    opts = opts || {};
    var size = opts.size || 6, gap = opts.gap || 2, pad = 0.6;
    if (typeof rows === 'number') rows = [rows];
    var list = [], i, r;
    for (i = 0; i < rows.length; i++) {
      r = rows[i];
      if (typeof r === 'number') list.push({ count: r, cross: 0 });
      else list.push({ count: Math.max(0, Math.floor(r.count || 0)), cross: Math.max(0, Math.floor(r.cross || 0)) });
    }
    var maxN = 0;
    for (i = 0; i < list.length; i++) if (list[i].count > maxN) maxN = list[i].count;
    var w = pad * 2 + maxN * size + Math.max(0, maxN - 1) * gap;
    var h = pad * 2 + list.length * size + Math.max(0, list.length - 1) * 1;
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + 'mm" height="' + h + 'mm" viewBox="0 0 ' + w + ' ' + h + '">');
    s.push('<g stroke="#111" stroke-width="0.5" fill="none">');
    var x, y, j;
    for (i = 0; i < list.length; i++) {
      x = pad; y = pad + i * (size + 1);
      for (j = 0; j < list[i].count; j++) {
        s.push('<circle cx="' + (x + size / 2) + '" cy="' + (y + size / 2) + '" r="' + (size / 2 - 0.6) + '"/>');
        if (list[i].cross > 0 && j >= list[i].count - list[i].cross) {
          s.push('<path stroke-width="0.6" d="M' + (x + 1.4) + ' ' + (y + 1.4) + 'L' + (x + size - 1.4) + ' ' + (y + size - 1.4) +
                 'M' + (x + size - 1.4) + ' ' + (y + 1.4) + 'L' + (x + 1.4) + ' ' + (y + size - 1.4) + '"/>');
        }
        x += size + gap;
      }
    }
    s.push('</g></svg>');
    return s.join('');
  }
  function figSVG(icon, rows, opts) {
    if (FIG && FIG.figure) return FIG.figure(icon, rows, opts);
    return fallbackFig(icon, rows, opts);
  }
  function iconList() {
    return (FIG && FIG.ICONS && FIG.ICONS.length) ? FIG.ICONS : ['apple', 'ball', 'star', 'flower'];
  }

  /* ===== 出题 ===== */

  /* 1. 口算：范围内加减，结果非负、不越界，尽量不重复 */
  function genKousuan(n, max) {
    var out = [], seen = {}, guard = 0;
    while (out.length < n && guard++ < n * 80) {
      var add = Math.random() < 0.5, a, b;
      if (add) { a = ri(1, max); b = ri(0, max - a); }
      else { a = ri(1, max); b = ri(0, a); }
      var key = a + (add ? '+' : '-') + b;
      if (seen[key]) continue;
      seen[key] = 1;
      out.push({ a: a, op: add ? '+' : '-', b: b, ans: add ? a + b : a - b });
    }
    return out;
  }

  /* 2. 数的分解：5 组，第 1 组是样子（两个数都给），其余空一个 */
  function genDecom(max) {
    var out = [], seen = {}, guard = 0;
    while (out.length < 5 && guard++ < 300) {
      var n = ri(2, max);
      var a = ri(1, n - 1);
      var key = n + ':' + a;
      if (seen[key]) continue;
      seen[key] = 1;
      out.push({ n: n, a: a, b: n - a, example: out.length === 0 });
    }
    return out;
  }

  /* 3. 看图列式：3 小题，保证一加一减，第三题随机 */
  function genPicture(max) {
    var kinds = ['add', 'sub', Math.random() < 0.5 ? 'add' : 'sub'];
    shuffle(kinds);
    var icons = iconList();
    var out = [];
    for (var i = 0; i < kinds.length; i++) {
      var icon = icons[(i + ri(0, icons.length - 1)) % icons.length];
      if (kinds[i] === 'add') {
        var a = ri(1, Math.min(12, max - 1));
        var b = ri(1, Math.min(12, max - a));
        out.push({
          kind: 'add', icon: icon, a: a, b: b,
          caption: '一共有多少个？',
          expr: a + ' + ' + b, ans: a + b
        });
      } else {
        var n = ri(2, max);
        var k = ri(1, n - 1);
        out.push({
          kind: 'sub', icon: icon, n: n, k: k,
          caption: '还剩几个？',
          expr: n + ' - ' + k, ans: n - k
        });
      }
    }
    return out;
  }

  /* 4. 比大小：4 列 × 2 行，左边算式或数，右边算式或数，○ 空着 */
  function genCompare(max) {
    var out = [], seen = {}, guard = 0;
    while (out.length < 8 && guard++ < 400) {
      var item, lval, rval;
      if (Math.random() < 0.5) {
        /* a + b ○ c */
        var a = ri(0, max - 1), b = ri(1, max - a);
        lval = a + b;
        var c = clamp(lval + pick([-2, -1, 0, 1, 2]), 0, max);
        rval = c;
        item = { left: a + ' + ' + b, right: String(c) };
      } else {
        /* a ○ b - c */
        var b2 = ri(1, max), c2 = ri(0, b2);
        rval = b2 - c2;
        var a2 = clamp(rval + pick([-2, -1, 0, 1, 2]), 0, max);
        lval = a2;
        item = { left: String(a2), right: b2 + ' - ' + c2 };
      }
      if (lval === 0 && rval === 0) continue;
      var key = item.left + '|' + item.right;
      if (seen[key]) continue;
      seen[key] = 1;
      item.lval = lval; item.rval = rval;
      item.sign = lval > rval ? '>' : (lval < rval ? '<' : '=');
      out.push(item);
    }
    return out;
  }

  /* 5. 思维题：符号等式，3 小题（□ 里填数） */
  function genThink(max) {
    var out = [];
    for (var i = 0; i < 3; i++) {
      var f = i === 0 ? 'a' : pick(['a', 'b1', 'b2']);
      if (f === 'a') {
        /* a + b = c + □ */
        var s = ri(3, max);
        var a = ri(1, s - 1), b = s - a;
        var c = ri(1, s - 1), x = s - c;
        out.push({
          segs: [{ t: a + ' + ' + b + ' = ' + c + ' + ' }, { box: true }],
          ans: x, done: a + ' + ' + b + ' = ' + c + ' + ' + x
        });
      } else if (f === 'b1') {
        /* □ + b = c */
        var c2 = ri(3, max), b1 = ri(1, c2 - 1), x1 = c2 - b1;
        out.push({
          segs: [{ box: true }, { t: ' + ' + b1 + ' = ' + c2 }],
          ans: x1, done: x1 + ' + ' + b1 + ' = ' + c2
        });
      } else {
        /* □ - b = c */
        var t = ri(3, max), b2 = ri(1, t - 1), c3 = t - b2;
        out.push({
          segs: [{ box: true }, { t: ' - ' + b2 + ' = ' + c3 }],
          ans: t, done: t + ' - ' + b2 + ' = ' + c3
        });
      }
    }
    return out;
  }

  /* ===== 版面部件 ===== */

  var SECTIONS = [
    { key: 'ks', basic: true, title: '细心算一算。' },
    { key: 'fc', basic: true, title: '照样子，填一填。' },
    { key: 'tu', basic: true, title: '看图列式计算。' },
    { key: 'bj', basic: true, title: '在○里填上「>」「<」或「=」。' },
    { key: 'sw', basic: false, title: '想一想，填一填。' }
  ];

  function buildHead() {
    var head = mk('div', 'phead');
    var h1 = mk('h1');
    appendZh(h1, '数学练习纸');
    head.appendChild(h1);
    var meta = mk('div', 'pmeta');
    var s1 = mk('span'); appendZh(s1, '姓名：'); s1.appendChild(mk('i')); meta.appendChild(s1);
    var s2 = mk('span'); appendZh(s2, '日期：'); s2.appendChild(mk('i')); meta.appendChild(s2);
    head.appendChild(meta);
    return head;
  }

  function buildBanner(title) {
    var sec = mk('div', 'sec');
    appendZh(sec, title);
    return sec;
  }

  function qHead(no, title) {
    var qt = mk('div', 'qt');
    qt.appendChild(mk('span', 'no', no + '.'));
    appendZh(qt, title);
    return qt;
  }

  function bondSVG(n, a, bText) {
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 50" role="img" aria-label="' + n + '的分解图">');
    s.push('<g stroke="#111" stroke-width="0.7" fill="#fff">');
    s.push('<line x1="36" y1="13" x2="13" y2="38"/><line x1="36" y1="13" x2="59" y2="38"/>');
    s.push('<circle cx="36" cy="13" r="11"/><circle cx="13" cy="38" r="11"/><circle cx="59" cy="38" r="11"/>');
    s.push('</g>');
    s.push('<g fill="#111" font-family="Times New Roman,serif" font-size="13" text-anchor="middle">');
    s.push('<text x="36" y="17.5">' + n + '</text>');
    s.push('<text x="13" y="42.5">' + a + '</text>');
    if (bText !== '') s.push('<text x="59" y="42.5">' + bText + '</text>');
    s.push('</g></svg>');
    return s.join('');
  }

  function exprBoxes() {
    /* □ ○ □ = □：方框填数，圆圈填 + 或 - */
    var row = mk('div', 'exprrow');
    row.appendChild(mk('span', 'bx'));
    row.appendChild(mk('span', 'oc'));
    row.appendChild(mk('span', 'bx'));
    row.appendChild(mk('span', null, '='));
    row.appendChild(mk('span', 'bx'));
    return row;
  }

  /* ===== 各大题 ===== */

  function bodyKousuan(q, data) {
    var rows = Math.ceil(data.length / 5);
    var h = rows <= 4 ? 7.6 : rows <= 6 ? 6.8 : rows <= 8 ? 6 : 5.4;
    q.style.setProperty('--ksrow-h', h + 'mm');
    q.style.setProperty('--ksrow-gap', (rows <= 4 ? 2.2 : rows <= 8 ? 1.6 : 1.2) + 'mm');
    var grid = mk('div', 'kgrid');
    data.forEach(function (it) {
      var cell = mk('div', 'kcell');
      cell.appendChild(mk('span', null, it.a + ' ' + it.op + ' ' + it.b + ' ='));
      cell.appendChild(mk('span', 'al'));
      grid.appendChild(cell);
    });
    q.appendChild(grid);
  }

  function bodyDecom(q, data) {
    var row = mk('div', 'bondrow');
    data.forEach(function (it) {
      var bond = mk('div', 'bond');
      var fig = mk('div');
      /* 样子那组两个数都给；其余右边空着让孩子写 */
      fig.innerHTML = bondSVG(it.n, it.a, it.example ? it.b : '');
      bond.appendChild(fig);
      if (it.example) {
        var tag = mk('span', 'btag');
        appendZh(tag, '例');
        bond.appendChild(tag);
      }
      row.appendChild(bond);
    });
    q.appendChild(row);
  }

  function bodyPicture(q, data) {
    var opts = { size: cfg.range === 10 ? 5.8 : 5.2, gap: 1.8, stroke: 0.5 };
    data.forEach(function (it, i) {
      var line = mk('div', 'picq');
      line.appendChild(mk('span', 'pno', '(' + (i + 1) + ')'));
      var body = mk('div', 'picbody');
      var figrow = mk('div', 'figrow');
      if (it.kind === 'add') {
        var g1 = mk('span'); g1.innerHTML = figSVG(it.icon, [it.a], opts);
        var g2 = mk('span'); g2.innerHTML = figSVG(it.icon, [it.b], opts);
        figrow.appendChild(g1); figrow.appendChild(g2);
      } else {
        var g3 = mk('span'); g3.innerHTML = figSVG(it.icon, [{ count: it.n, cross: it.k }], opts);
        figrow.appendChild(g3);
      }
      body.appendChild(figrow);
      var cap = mk('div', 'piccap');
      appendZh(cap, it.caption);
      body.appendChild(cap);
      body.appendChild(exprBoxes());
      line.appendChild(body);
      q.appendChild(line);
    });
  }

  function bodyCompare(q, data) {
    var grid = mk('div', 'cgrid');
    data.forEach(function (it) {
      var cell = mk('div', 'ccell');
      cell.appendChild(mk('span', null, it.left));
      cell.appendChild(mk('span', 'oc'));
      cell.appendChild(mk('span', null, it.right));
      grid.appendChild(cell);
    });
    q.appendChild(grid);
  }

  function bodyThink(q, data) {
    data.forEach(function (it, i) {
      var line = mk('div', 'tline');
      line.appendChild(mk('span', 'tno', '(' + (i + 1) + ')'));
      it.segs.forEach(function (sg) {
        if (sg.box) line.appendChild(mk('span', 'bx'));
        else line.appendChild(mk('span', null, sg.t));
      });
      q.appendChild(line);
    });
  }

  var BODIES = { ks: bodyKousuan, fc: bodyDecom, tu: bodyPicture, bj: bodyCompare, sw: bodyThink };

  /* ===== 答案页 ===== */

  function aSec(no, title) {
    var sec = mk('div', 'asec');
    var h2 = mk('h2');
    h2.appendChild(mk('span', null, no + '. '));
    appendZh(h2, title);
    sec.appendChild(h2);
    return sec;
  }

  function buildAnswerPage(nums) {
    var page = mk('div', 'page apage');
    var h1 = mk('h1');
    appendZh(h1, '答案（家长看）');
    page.appendChild(h1);

    if (paper.ks) {
      var s1 = aSec(nums.ks, '细心算一算。');
      var grid = mk('div', 'kline');
      paper.ks.forEach(function (it) {
        grid.appendChild(mk('p', null, it.a + ' ' + it.op + ' ' + it.b + ' = ' + it.ans));
      });
      s1.appendChild(grid);
      page.appendChild(s1);
    }
    if (paper.fc) {
      var s2 = aSec(nums.fc, '照样子，填一填。');
      paper.fc.forEach(function (it) {
        var p = mk('p');
        p.textContent = (it.example ? '例：' : '') + it.n + ' 可以分成 ' + it.a + ' 和 ' + it.b;
        s2.appendChild(p);
      });
      page.appendChild(s2);
    }
    if (paper.tu) {
      var s3 = aSec(nums.tu, '看图列式计算。');
      paper.tu.forEach(function (it, i) {
        var p = mk('p');
        p.textContent = '(' + (i + 1) + ') ' + it.expr + ' = ' + it.ans;
        s3.appendChild(p);
      });
      page.appendChild(s3);
    }
    if (paper.bj) {
      var s4 = aSec(nums.bj, '在○里填上「>」「<」或「=」。');
      var g4 = mk('div', 'cgrid');
      paper.bj.forEach(function (it) {
        g4.appendChild(mk('p', null, it.left + ' ' + it.sign + ' ' + it.right));
      });
      s4.appendChild(g4);
      page.appendChild(s4);
    }
    if (paper.sw) {
      var s5 = aSec(nums.sw, '想一想，填一填。');
      paper.sw.forEach(function (it, i) {
        var p = mk('p');
        p.textContent = '(' + (i + 1) + ') ';
        it.segs.forEach(function (sg) {
          if (sg.box) p.appendChild(mk('span', 'ans-hl', String(it.ans)));
          else p.appendChild(document.createTextNode(sg.t));
        });
        s5.appendChild(p);
      });
      page.appendChild(s5);
    }
    return page;
  }

  /* ===== 总渲染 ===== */

  function render() {
    var host = $('pages');
    host.innerHTML = '';
    paper = { ks: null, fc: null, tu: null, bj: null, sw: null };

    var enabled = SECTIONS.filter(function (s) { return cfg.types[s.key]; });
    enabled.forEach(function (s) {
      if (s.key === 'ks') paper.ks = genKousuan(cfg.count, cfg.range);
      else if (s.key === 'fc') paper.fc = genDecom(cfg.range);
      else if (s.key === 'tu') paper.tu = genPicture(cfg.range);
      else if (s.key === 'bj') paper.bj = genCompare(cfg.range);
      else if (s.key === 'sw') paper.sw = genThink(cfg.range);
    });

    var page = mk('div', 'page');
    page.appendChild(buildHead());

    var nums = {}, no = 0;
    var basics = enabled.filter(function (s) { return s.basic; });
    var thinks = enabled.filter(function (s) { return !s.basic; });

    if (!enabled.length) {
      var empty = mk('p', null, '左侧至少选一种题型，这里就会出题。');
      page.appendChild(empty);
    } else {
      if (basics.length) {
        page.appendChild(buildBanner('知识巩固（练基础）'));
        basics.forEach(function (s) {
          no += 1; nums[s.key] = no;
          var q = mk('div', 'q');
          q.appendChild(qHead(no, s.title));
          BODIES[s.key](q, paper[s.key]);
          page.appendChild(q);
        });
      }
      if (thinks.length) {
        page.appendChild(buildBanner('思维空间（练培优）'));
        thinks.forEach(function (s) {
          no += 1; nums[s.key] = no;
          var q = mk('div', 'q');
          q.appendChild(qHead(no, s.title));
          BODIES[s.key](q, paper[s.key]);
          page.appendChild(q);
        });
      }
    }

    var slot1 = mk('div', 'page-slot');
    var scaler1 = mk('div', 'scaler');
    scaler1.appendChild(page);
    slot1.appendChild(scaler1);
    host.appendChild(slot1);

    if (cfg.answers) {
      var ap = buildAnswerPage(nums);
      var slot2 = mk('div', 'page-slot');
      var scaler2 = mk('div', 'scaler');
      scaler2.appendChild(ap);
      slot2.appendChild(scaler2);
      host.appendChild(slot2);
    }

    /* 一页排不下时自动收紧（最多两档），再不行就提示 */
    var note = $('fitNote');
    note.textContent = '';
    var tight = false;
    var pages = host.querySelectorAll('.page');
    for (var i = 0; i < pages.length; i++) {
      var p = pages[i];
      if (p.scrollHeight > p.clientHeight + 2) {
        p.classList.add('squeeze');
        if (p.scrollHeight > p.clientHeight + 2) {
          p.classList.add('squeeze2');
          if (p.scrollHeight > p.clientHeight + 2) tight = true;
        }
      }
    }
    if (tight) note.textContent = '题量偏多，这一页可能排不下了，请减少口算题量或题型。';
    fit();
  }

  /* 预览缩放 */
  function fit() {
    var stage = document.querySelector('.stage');
    if (!stage) return;
    var pageW = 210 * 96 / 25.4;
    var avail = stage.clientWidth - 24;
    var s = Math.min(1, avail / pageW);
    document.documentElement.style.setProperty('--s', s.toFixed(3));
  }

  /* ===== 控件绑定 ===== */

  function syncUI() {
    var radios = document.querySelectorAll('input[name="range"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = (radios[i].value === String(cfg.range));
    var boxes = document.querySelectorAll('input[data-type]');
    for (var j = 0; j < boxes.length; j++) boxes[j].checked = !!cfg.types[boxes[j].getAttribute('data-type')];
    $('ksCount').value = String(cfg.count);
    $('optAnswers').checked = cfg.answers;
    $('optPinyin').checked = cfg.pinyin;
  }

  function bind() {
    var radios = document.querySelectorAll('input[name="range"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].addEventListener('change', function () {
        cfg.range = parseInt(this.value, 10) === 20 ? 20 : 10;
        saveCfg(); render();
      });
    }
    var boxes = document.querySelectorAll('input[data-type]');
    for (var j = 0; j < boxes.length; j++) {
      boxes[j].addEventListener('change', function () {
        cfg.types[this.getAttribute('data-type')] = this.checked;
        saveCfg(); render();
      });
    }
    $('ksCount').addEventListener('change', function () {
      var v = parseInt(this.value, 10);
      if (!isFinite(v)) v = 20;
      cfg.count = clamp(Math.round(v), 5, 60);
      this.value = String(cfg.count);
      saveCfg(); render();
    });
    $('optAnswers').addEventListener('change', function () {
      cfg.answers = this.checked; saveCfg(); render();
    });
    $('optPinyin').addEventListener('change', function () {
      cfg.pinyin = this.checked; saveCfg(); render();
    });
    $('regen').addEventListener('click', function () { render(); });
    $('print').addEventListener('click', function () { window.print(); });
    window.addEventListener('resize', fit);
  }

  loadCfg();
  syncUI();
  bind();
  render();
})();