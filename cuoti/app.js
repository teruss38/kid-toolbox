/* 错题本 —— 纯原生 JS：无框架、无网络请求，数据全部来自本机浏览器。
   全部用 var / function / IIFE（ES5 写法），双击 file:// 也能直接用。

   数据来源（只读）：
   - assets/mistakes.js 的 window.Mistakes：口算错题 kousuan、写错的字 hanzi
   - localStorage['words_wrong_v1']：单词卡 / 背单词写下的英语生词（字符串数组）
   - localStorage['kt.mathfun.wrong']：趣味数学的错题（mathfun 自己的存储，
     这里只合并展示 + 给一个「去再练」的链接，不读改不写）
   英语生词本和趣味数学错题这个页面都只读，不清、不写。 */
(function (global) {
  'use strict';

  /* ---------------- 常量 ---------------- */
  var WORDS_KEY = 'words_wrong_v1';
  var MATHFUN_KEY = 'kt.mathfun.wrong';
  var MF_LIST_MAX = 12;          /* 趣味数学错题最多列 12 条 */
  var COLS = 2;                 /* 错题纸两列 */
  var ROWS_PER_PAGE = 10;       /* 一列 10 行，一页 20 道 */
  var PER_PAGE = COLS * ROWS_PER_PAGE;
  var LIST_MAX = 20;            /* 面板最多列 20 条；字帖最多带 20 个字 */
  var WORD_MAX = 40;            /* 拼读错词最多列 40 个，链接也只带这 40 个 */
  var MAX_ROWH_MM = 28;         /* 题再少，行高也不超过 28mm */
  var OPS = { '+': 1, '-': 1, '×': 1, '÷': 1 };
  var CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩',
                 '⑪', '⑫', '⑬', '⑭', '⑮', '⑯', '⑰', '⑱', '⑲', '⑳'];

  /* A4 版面账本：@page margin 14mm → 可印区 182 × 269mm。
     页眉 11mm + 下边距 3mm = 14mm；页脚 4 + 2 + 一行 ≈ 10mm；
     题区预算 240mm = 10 行 × 24mm；整页 264mm，比 269mm 还松 5mm。
     任务书给的核算框是 186 × 273mm，这里一并保留做对照。 */
  var PAGE = {
    paperWmm: 210,
    paperHmm: 297,
    marginMm: 14,
    contentWmm: 182,     /* 210 - 14 * 2 */
    contentHmm: 269,     /* 297 - 14 * 2 */
    checkWmm: 186,
    checkHmm: 273,
    headMm: 14,
    footMm: 10,
    qBudgetMm: 240       /* 留给题目的高度 */
  };

  /* ---------------- 小工具：只用 textContent，不拼 innerHTML ---------------- */
  function byId(id) {
    return (typeof document !== 'undefined' && document) ? document.getElementById(id) : null;
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }
  function setText(node, text) {
    if (node) node.textContent = text;
  }
  function setShown(node, shown) {
    if (node) node.hidden = !shown;
  }
  function setLink(node, href) {
    if (!node) return;
    if (href) {
      node.setAttribute('href', href);
      node.removeAttribute('aria-disabled');
      node.removeAttribute('tabindex');
    } else {
      node.removeAttribute('href');
      node.setAttribute('aria-disabled', 'true');
      node.setAttribute('tabindex', '-1');
    }
  }
  function storageRead(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (e) { return null; }
  }

  /* ---------------- 读数据 ---------------- */
  function mistakeList(type) {
    if (!global.Mistakes || typeof global.Mistakes.list !== 'function') return [];
    var list;
    try { list = global.Mistakes.list(type); } catch (e) { return []; }
    return Array.isArray(list) ? list : [];
  }

  function readKou() {
    var list = mistakeList('kousuan');
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      var d = entry && entry.data;
      if (!d) continue;
      var a = Number(d.a);
      var b = Number(d.b);
      var op = String(d.op == null ? '' : d.op);
      if (!isFinite(a) || !isFinite(b) || !OPS[op]) continue;
      var item = { key: entry.key, a: a, op: op, b: b };
      /* 链式题（连加连减/加减混合）多一节 op2 c，只认 +、-；
         节数据坏了就整条跳过——只印前两个数会变成另一道题，误导孩子 */
      if (d.c != null || d.op2 != null) {
        var op2 = String(d.op2 == null ? '' : d.op2);
        var c = Number(d.c);
        if ((op2 !== '+' && op2 !== '-') || !isFinite(c) || c !== Math.floor(c) || c < 0) continue;
        item.op2 = op2;
        item.c = c;
      }
      out.push(item);
    }
    return out;
  }

  /* 口算题的算式文本：链式题带第二节（2 + 3 + 4 =）；末尾的 = 由调用方接 */
  function kouExpr(q) {
    return q.a + ' ' + q.op + ' ' + q.b +
      (q.c != null && q.op2 ? ' ' + q.op2 + ' ' + q.c : '');
  }

  function readHanzi() {
    var list = mistakeList('hanzi');
    var out = [];
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      var d = entry && entry.data;
      var ch = d && d.ch != null ? String(d.ch).replace(/\s+/g, '') : '';
      if (!ch) continue;
      if (ch.length > 2) ch = ch.slice(0, 2);       /* 正常就是一个汉字 */
      var hkey = '#' + ch;
      if (Object.prototype.hasOwnProperty.call(seen, hkey)) continue;
      seen[hkey] = 1;
      out.push(ch);
    }
    return out;
  }

  function readWords() {
    var raw = storageRead(WORDS_KEY);
    var arr;
    try { arr = JSON.parse(raw || '[]'); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    var out = [];
    var seen = {};
    for (var i = 0; i < arr.length; i++) {
      if (typeof arr[i] !== 'string') continue;
      var w = arr[i].replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
      if (!w) continue;
      var wkey = '#' + w;
      if (Object.prototype.hasOwnProperty.call(seen, wkey)) continue;
      seen[wkey] = 1;
      out.push(w);
    }
    return out;
  }

  /* ---------------- 趣味数学错题（mathfun 自己的存储，只读） ----------------
     mathfun 存的是 [{ key, q:{type,stem,options,answer,explain,...}, ts,
     mastered, ans, tname }]。这里只列还没掌握的（mastered 为假）；
     答对算掌握的逻辑在 mathfun 里，本页不改这份数据。 */
  var MF_SHAPE = { circle: '圆形', triangle: '三角形', square: '正方形', rect: '长方形' };

  /* 兼容旧记录：没存 ans 字段时，从选项里尽量推一个能看的文本 */
  function mfAnswerText(q) {
    var o = q && q.options && q.options[q.answer];
    if (!o) return '';
    if (o.t === 'text') return String(o.v);
    if (o.t === 'shape') return MF_SHAPE[o.v] || '图形';
    return '图标';
  }

  function readMathfun() {
    var raw = storageRead(MATHFUN_KEY);
    var arr;
    try { arr = JSON.parse(raw || '[]'); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var e = arr[i];
      if (!e || !e.q || e.mastered) continue;
      var q = e.q;
      var stem = cleanText(q.stem);
      if (!stem) continue;
      out.push({
        key: String(e.key == null ? '' : e.key),
        tname: cleanText(e.tname) || '数学',
        stem: stem,
        ans: cleanText(e.ans) || mfAnswerText(q),
        explain: cleanText(q.explain)
      });
    }
    return out;
  }

  /* ---------------- 拼读错词（Mistakes 里 type:'word'） ----------------
     自然拼读写入 { type:'word', data:{ w, zh } }；也兼容直接写在顶层的
     { type:'word', w, zh }。同一个词（不区分大小写）合并计数，
     先按次数、再按最近答错时间倒序，最多 WORD_MAX 个。 */
  function cleanText(v) {
    return v == null ? '' : String(v).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  function wordEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    var data = entry.data && typeof entry.data === 'object' ? entry.data : entry;
    var w = cleanText(data.w != null ? data.w : entry.w);
    if (!w) return null;
    var zh = cleanText(data.zh != null ? data.zh : entry.zh);
    var ts = Number(entry.ts);
    if (!isFinite(ts)) ts = 0;
    return { w: w, zh: zh, ts: ts };
  }

  function collectPhonics(entries) {
    var list = Array.isArray(entries) ? entries : [];
    var map = {};
    var keys = [];
    for (var i = 0; i < list.length; i++) {
      var item = wordEntry(list[i]);
      if (!item) continue;
      var k = item.w.toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(map, k)) {
        map[k] = { w: item.w, zh: item.zh, count: 1, ts: item.ts };
        keys.push(k);
        continue;
      }
      var rec = map[k];
      rec.count += 1;
      if (item.ts > rec.ts) rec.ts = item.ts;
      if (item.zh && (!rec.zh || item.ts >= rec.ts)) rec.zh = item.zh;
    }

    var out = [];
    for (var j = 0; j < keys.length; j++) out.push(map[keys[j]]);
    out.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      if (b.ts !== a.ts) return b.ts - a.ts;
      return a.w < b.w ? -1 : (a.w > b.w ? 1 : 0);
    });
    return out;
  }

  function readPhonics() {
    return collectPhonics(mistakeList('word'));
  }

  /* 抄写纸 / 单词卡链接：词用逗号连接后整体 URL 编码；没词就不给链接 */
  function phonicsHref(base, rows) {
    if (!rows || !rows.length) return '';
    var words = [];
    for (var i = 0; i < rows.length; i++) words.push(rows[i].w);
    return base + '?words=' + encodeURIComponent(words.join(','));
  }

  function listModel() {
    var kou = readKou();
    var han = readHanzi();
    var words = readWords();
    var pho = readPhonics();
    var mf = readMathfun();
    var phoShown = pho.slice(0, WORD_MAX);
    return {
      kou: kou,
      han: han,
      words: words,
      phonics: pho,
      phonicsShown: phoShown,
      mathfun: mf,
      mathfunShown: mf.slice(0, MF_LIST_MAX),
      mathfunHref: mf.length ? '../mathfun/index.html?mode=wrong' : '',
      tianzigeHref: han.length
        ? '../tianzige/?chars=' + encodeURIComponent(han.slice(0, LIST_MAX).join(''))
        : '',
      sheetHref: words.length
        ? '../sheet/?words=' + encodeURIComponent(words.join('\n'))
        : '',
      phonicsSheetHref: phonicsHref('../sheet/', phoShown),
      phonicsWordsHref: phonicsHref('../words/', phoShown),
      /* 口算错题 → 口算练习的错题重练模式（没题就不给链接） */
      retryHref: kou.length ? '../kousuan/?wrong=1' : '',
      /* 弱项扫描：口算错题按技能点聚合 + 补法（assets/mistakes.js 纯函数） */
      kouWeak: (global.Mistakes && global.Mistakes.skillSummary)
        ? global.Mistakes.skillSummary(mistakeList('kousuan'))
        : []
    };
  }

  /* ---------------- 版面计算（node 里也直接用） ---------------- */
  function rowsOf(n) {
    return n > 0 ? Math.ceil(n / COLS) : 0;
  }
  function rowHeightOf(rows) {
    if (rows <= 0) return MAX_ROWH_MM;
    var h = Math.min(MAX_ROWH_MM, PAGE.qBudgetMm / rows);
    return Math.max(7.5, Math.floor(h * 2) / 2);    /* 取到 0.5mm，宁可留白也别顶满 */
  }
  function fontPtOf(rowh) {
    var pt = Math.min(16, Math.max(10, rowh * 0.58));
    return Math.round(pt * 2) / 2;
  }
  function pageMetrics(n) {
    var rows = rowsOf(n);
    var rowh = rowHeightOf(rows);
    var table = rows * rowh;
    return {
      count: n,
      rows: rows,
      columns: COLS,
      rowHeightMm: rowh,
      tableMm: table,
      headMm: PAGE.headMm,
      footMm: PAGE.footMm,
      totalMm: PAGE.headMm + table + PAGE.footMm,
      fontPt: fontPtOf(rowh)
    };
  }
  function sheetMetrics(n) {
    var count = Math.max(0, Math.floor(Number(n) || 0));
    var pages = Math.ceil(count / PER_PAGE);
    var list = [];
    for (var p = 0; p < pages; p++) {
      list.push(pageMetrics(Math.min(PER_PAGE, count - p * PER_PAGE)));
    }
    return {
      total: count,
      pages: pages,
      perPage: PER_PAGE,
      pageList: list,
      contentWmm: PAGE.contentWmm,
      contentHmm: PAGE.contentHmm,
      checkWmm: PAGE.checkWmm,
      checkHmm: PAGE.checkHmm,
      columnWidthMm: PAGE.contentWmm / COLS
    };
  }

  /* ---------------- 左侧面板 ---------------- */
  function renderKouPanel(model) {
    var kou = model.kou;
    setText(byId('kouCount'), kou.length + ' 道');
    setShown(byId('kouEmpty'), kou.length === 0);
    setShown(byId('kouBody'), kou.length > 0);

    var ul = byId('kouList');
    if (ul) {
      clearNode(ul);
      var n = Math.min(kou.length, LIST_MAX);
      for (var i = 0; i < n; i++) {
        var q = kou[i];
        ul.appendChild(el('li', '', kouExpr(q) + ' = ___'));
      }
    }

    var more = byId('kouMore');
    if (more) {
      if (kou.length > LIST_MAX) {
        more.textContent = '还有 ' + (kou.length - LIST_MAX) + ' 道';
        more.hidden = false;
      } else {
        more.textContent = '';
        more.hidden = true;
      }
    }

    var btn = byId('clearKou');
    if (btn) btn.disabled = kou.length === 0;

    /* 弱项扫描一行：错得最多的技能点 + 补法（屏幕版，打印版在卷首另有一块）；
       末尾挂图谱锚点（assets/kmap-diag.js：口算弱项都落在四则运算节点） */
    var weakEl = byId('kouWeak');
    if (weakEl) {
      var wk = model.kouWeak || [];
      if (wk.length) {
        var parts = wk.slice(0, 3).map(function (w) { return w.skill + ' ×' + w.n; });
        var tips = wk.slice(0, 2).filter(function (w) { return w.tip; })
          .map(function (w) { return w.skill + '：' + w.tip; });
        var anch = (global.KDIAG && global.KDIAG.skillAnchor)
          ? global.KDIAG.skillAnchor(wk[0].skill) : '';
        var nid = (global.KDIAG && global.KDIAG.nodeOfSkill)
          ? global.KDIAG.nodeOfSkill(wk[0].skill) : '';
        weakEl.textContent = '弱项扫描：' + parts.join(' · ') +
          (tips.length ? '。补法：' + tips.join('；') : '') + (anch ? '。' : '');
        /* 屏幕版锚点做成链接跳图谱（graph/?node= 深链）；打印卷首那块仍是纯文本 */
        if (anch && nid) {
          var a = el('a', 'maplink', anch);
          a.href = '../graph/?node=' + encodeURIComponent(nid);
          weakEl.appendChild(a);
        }
        weakEl.hidden = false;
      } else {
        weakEl.textContent = '';
        weakEl.hidden = true;
      }
    }

    /* 口算错题 → 一键生成重练卷（没题时链接禁用，并在下面一行说明） */
    var retryLink = byId('goRetry');
    setLink(retryLink, model.retryHref);
    if (retryLink) {
      if (model.retryHref) retryLink.removeAttribute('title');
      else retryLink.setAttribute('title', '还没有口算错题');
    }
    var hint = byId('kouRetryHint');
    if (hint) {
      hint.textContent = kou.length
        ? '生成口算重练卷：错题排在最前面，再补足题量；打印版式和口算练习一样。'
        : '还没有口算错题：先去口算练习做一组，答错的题会自动攒起来，再来生成重练卷。';
    }
  }

  /* 趣味数学错题面板：题型 + 题干 + 答案 + 讲解，只展示不清空。
     「去趣味数学再练」带 ?mode=wrong，mathfun 打开后直接进错题再练。 */
  function mfItem(entry) {
    var li = el('li');
    var p1 = el('p', 'mf-line');
    p1.appendChild(el('span', 'mf-t', entry.tname));
    p1.appendChild(el('span', 'mf-q', entry.stem));
    li.appendChild(p1);
    if (entry.ans) li.appendChild(el('p', 'mf-a', '正确答案：' + entry.ans));
    if (entry.explain) li.appendChild(el('p', 'mf-e', entry.explain));
    return li;
  }

  function renderMathfunPanel(model) {
    var mf = model.mathfun;
    var shown = model.mathfunShown;
    setText(byId('mfCount'), mf.length + ' 道');
    setShown(byId('mfEmpty'), mf.length === 0);

    var ul = byId('mfList');
    if (ul) {
      clearNode(ul);
      for (var i = 0; i < shown.length; i++) ul.appendChild(mfItem(shown[i]));
      ul.hidden = shown.length === 0;
    }

    var more = byId('mfMore');
    if (more) {
      if (mf.length > shown.length) {
        more.textContent = '还有 ' + (mf.length - shown.length) + ' 道，去趣味数学里练';
        more.hidden = false;
      } else {
        more.textContent = '';
        more.hidden = true;
      }
    }

    setLink(byId('goMathfun'), model.mathfunHref);
    var link = byId('goMathfun');
    if (link) {
      if (model.mathfunHref) link.removeAttribute('title');
      else link.setAttribute('title', '还没有趣味数错题');
    }

    var hint = byId('mfHint');
    if (hint) {
      if (!mf.length) {
        hint.textContent = '趣味数学里答错的题会攒到这里；在趣味数学里答对就算掌握，这里会自动消失。';
      } else {
        hint.textContent = '点「去趣味数学再练」直接重练这些题；答对一道少一道。';
      }
    }
  }

  /* 一个简单的田字格：外框 + 虚线十字，一个字一格（不引外部字体 / 图片） */
  function tianzigeSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'tian');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    var rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', '1');
    rect.setAttribute('y', '1');
    rect.setAttribute('width', '98');
    rect.setAttribute('height', '98');
    svg.appendChild(rect);

    var lines = [[50, 1, 50, 99], [1, 50, 99, 50]];
    for (var i = 0; i < lines.length; i++) {
      var l = document.createElementNS(ns, 'line');
      l.setAttribute('x1', lines[i][0]);
      l.setAttribute('y1', lines[i][1]);
      l.setAttribute('x2', lines[i][2]);
      l.setAttribute('y2', lines[i][3]);
      svg.appendChild(l);
    }
    return svg;
  }

  function ziItem(ch) {
    var li = el('li', 'zi-item');
    var box = el('span', 'zi-box');
    box.appendChild(tianzigeSvg());
    box.appendChild(el('span', 'zi-ch', ch));
    li.appendChild(box);
    return li;
  }

  function renderHanziPanel(model) {
    var han = model.han;
    setText(byId('hanCount'), han.length + ' 个');
    setShown(byId('hanEmpty'), han.length === 0);

    var ul = byId('hanList');
    if (ul) {
      clearNode(ul);
      for (var i = 0; i < han.length; i++) ul.appendChild(ziItem(han[i]));
      ul.hidden = han.length === 0;
    }

    setLink(byId('goTianzige'), model.tianzigeHref);

    var btn = byId('clearHan');
    if (btn) btn.disabled = han.length === 0;

    var hint = byId('hanHint');
    if (hint) {
      if (!han.length) {
        hint.textContent = '在写字练习里写错的字会自动攒到这里，攒够了再生成字帖。';
      } else if (han.length > LIST_MAX) {
        hint.textContent = '字帖一次带最近 ' + LIST_MAX + ' 个字，剩下的下次再练。';
      } else {
        hint.textContent = '生成字帖会直接打开田字格页，字已经填好。';
      }
    }
  }

  function renderWordsPanel(model) {
    var words = model.words;
    setText(byId('wordCount'), words.length + ' 个');
    setShown(byId('wordEmpty'), words.length === 0);

    var ul = byId('wordList');
    if (ul) {
      clearNode(ul);
      for (var i = 0; i < words.length; i++) ul.appendChild(el('li', '', words[i]));
      ul.hidden = words.length === 0;
    }

    setLink(byId('goSheet'), model.sheetHref);
  }

  function phonicsItem(row) {
    var li = el('li', 'word-item');
    li.appendChild(el('span', 'w', row.w));
    if (row.zh) li.appendChild(el('span', 'zh', row.zh));
    if (row.count > 1) li.appendChild(el('span', 'times', '×' + row.count));
    return li;
  }

  function renderPhonicsPanel(model) {
    var all = model.phonics;
    var shown = model.phonicsShown;
    setText(byId('phonicsCount'), all.length + ' 个');
    setShown(byId('phonicsEmpty'), shown.length === 0);

    var ul = byId('phonicsList');
    if (ul) {
      clearNode(ul);
      for (var i = 0; i < shown.length; i++) ul.appendChild(phonicsItem(shown[i]));
      ul.hidden = shown.length === 0;
    }

    setLink(byId('goPhonicsSheet'), model.phonicsSheetHref);
    setLink(byId('goPhonicsWords'), model.phonicsWordsHref);

    var btn = byId('clearPhonics');
    if (btn) btn.disabled = all.length === 0;

    var hint = byId('phonicsHint');
    if (hint) {
      if (!all.length) {
        hint.textContent = '答错的单词会自动攒到这里，同一个词错得越多排得越前。';
      } else if (all.length > shown.length) {
        hint.textContent = '列表和链接一次只带前 ' + WORD_MAX + ' 个词，剩下的下次再练。';
      } else {
        hint.textContent = '生成抄写纸 / 单词卡会把这些词直接填好，不用再输入。';
      }
    }
  }

  /* ---------------- 右侧 A4 预览 = 打印内容 ---------------- */
  function pageHead() {
    var h = el('header', 'page-head');
    h.appendChild(el('h2', 'p-title', '口算错题'));

    var meta = el('div', 'p-meta');
    var labels = ['姓名', '日期', '用时', '得分'];
    for (var i = 0; i < labels.length; i++) {
      var s = el('span');
      s.textContent = labels[i];
      s.appendChild(el('i'));
      meta.appendChild(s);
    }
    h.appendChild(meta);
    return h;
  }

  function questionCell(q, idx) {
    var td = el('td', 'q-cell');
    var line = el('div', 'q-line');

    line.appendChild(el('span', 'qn', CIRCLED[idx] || (idx + 1) + '.'));
    line.appendChild(el('span', 'qe', kouExpr(q) + ' ='));

    var blank = el('span', 'qb');
    blank.setAttribute('aria-hidden', 'true');
    line.appendChild(blank);
    line.appendChild(el('span', 'sr-only', '多少'));

    td.appendChild(line);
    return td;
  }

  function questionTable(list, pageNo, pageTotal, totalCount) {
    var table = el('table', 'q-table');
    table.appendChild(el('caption', 'sr-only',
      '口算错题，共 ' + totalCount + ' 道，第 ' + pageNo + ' / ' + pageTotal + ' 页'));

    var tbody = el('tbody');
    var rows = rowsOf(list.length);
    var idx = 0;
    for (var r = 0; r < rows; r++) {
      var tr = el('tr');
      for (var c = 0; c < COLS; c++) {
        if (idx < list.length) {
          tr.appendChild(questionCell(list[idx], idx));
          idx++;
        } else {
          var empty = el('td', 'q-empty');
          empty.setAttribute('aria-hidden', 'true');
          tr.appendChild(empty);
        }
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    return table;
  }

  function pageFoot(pageNo, pageTotal, totalCount) {
    var f = el('footer', 'page-foot');
    f.appendChild(el('span', '', '口算错题 · 共 ' + totalCount + ' 道'));
    f.appendChild(el('span', '', '第 ' + pageNo + ' / ' + pageTotal + ' 页'));
    return f;
  }

  function buildPage(list, pageNo, pageTotal, totalCount) {
    var pm = pageMetrics(list.length);
    var wrap = el('div', 'page-wrap');
    var page = el('article', 'page');
    page.style.setProperty('--rowh', pm.rowHeightMm + 'mm');
    page.style.setProperty('--qfs', pm.fontPt + 'pt');

    page.appendChild(pageHead());
    page.appendChild(questionTable(list, pageNo, pageTotal, totalCount));
    page.appendChild(pageFoot(pageNo, pageTotal, totalCount));

    wrap.appendChild(page);
    return wrap;
  }

  function weakBlock(weak) {
    var box = el('div', 'weak');
    box.appendChild(el('h2', '', '弱项扫描'));
    box.appendChild(el('p', 'weak-line', weak.slice(0, 4).map(function (w) {
      return w.skill + ' ×' + w.n;
    }).join(' · ')));
    weak.slice(0, 3).forEach(function (w) {
      if (w.tip) box.appendChild(el('p', 'weak-tip', w.skill + '：' + w.tip));
    });
    /* 图谱锚点：口算弱项都落在「四则运算与运算顺序」节点（kmap-diag 映射） */
    var anch = (global.KDIAG && global.KDIAG.skillAnchor && weak.length)
      ? global.KDIAG.skillAnchor(weak[0].skill) : '';
    if (anch) box.appendChild(el('p', 'weak-tip', anch));
    return box;
  }

  function renderPreview(model) {
    var host = byId('preview');
    var info = byId('previewInfo');
    if (host) clearNode(host);

    if (!model.kou.length) {
      if (host) host.appendChild(el('p', 'preview-empty no-print', '没有口算错题'));
      setText(info, '没有口算错题');
      return;
    }

    if (model.kouWeak && model.kouWeak.length && host) host.appendChild(weakBlock(model.kouWeak));
    var sm = sheetMetrics(model.kou.length);
    for (var p = 0; p < sm.pages; p++) {
      var chunk = model.kou.slice(p * PER_PAGE, (p + 1) * PER_PAGE);
      if (host) host.appendChild(buildPage(chunk, p + 1, sm.pages, model.kou.length));
    }
    setText(info, '口算错题 ' + model.kou.length + ' 道 · ' + sm.pages + ' 页');
  }

  /* ---------------- 状态 / 打印 ---------------- */
  function statusText(model) {
    if (!model.kou.length && !model.han.length && !model.words.length &&
        !model.phonics.length && !model.mathfun.length) {
      return '错题本是空的，今天很顺';
    }
    return model.kou.length + ' 道口算 · ' + model.han.length + ' 个错字 · ' +
      model.phonics.length + ' 个拼读错词 · ' + model.words.length + ' 个生词 · ' +
      model.mathfun.length + ' 道趣味数学';
  }

  function announce(text) {
    setText(byId('status'), text);
  }

  function updatePrintButton(model) {
    var btn = byId('print');
    if (!btn) return;
    btn.disabled = model.kou.length === 0;
    if (btn.disabled) btn.setAttribute('title', '还没有口算错题');
    else btn.removeAttribute('title');
  }

  function fit() {
    if (typeof document === 'undefined' || !document || !document.documentElement) return;
    var host = byId('preview');
    if (!host) return;
    var w = host.clientWidth || 0;
    if (!w) return;
    var pageW = PAGE.paperWmm * 96 / 25.4;       /* 210mm 换成 CSS px */
    var s = Math.min(1, (w - 2) / pageW);
    if (s < 0.2) s = 0.2;
    document.documentElement.style.setProperty('--fit', String(Math.round(s * 1000) / 1000));
  }

  /* ---------------- 渲染 ---------------- */
  function render() {
    var model = listModel();
    state = model;

    renderKouPanel(model);
    renderMathfunPanel(model);
    renderHanziPanel(model);
    renderPhonicsPanel(model);
    renderWordsPanel(model);
    renderPreview(model);
    updatePrintButton(model);
    setText(byId('status'), statusText(model));
    fit();
    return model;
  }

  /* ---------------- 清空 / 打印 ---------------- */
  function clearKou() {
    var n = readKou().length;
    if (!n) return;
    if (typeof global.confirm === 'function' &&
        !global.confirm('清空 ' + n + ' 道口算错题？清空后就找不回来了。')) return;
    if (global.Mistakes && typeof global.Mistakes.clear === 'function') {
      global.Mistakes.clear('kousuan');
    }
    var left = readKou().length;
    render();
    announce(left === 0 ? '已清空口算错题' : '清空失败：这台浏览器不让写本地存储');
  }

  function clearHan() {
    var n = readHanzi().length;
    if (!n) return;
    if (typeof global.confirm === 'function' &&
        !global.confirm('清空 ' + n + ' 个写错的字？清空后就找不回来了。')) return;
    if (global.Mistakes && typeof global.Mistakes.clear === 'function') {
      global.Mistakes.clear('hanzi');
    }
    var left = readHanzi().length;
    render();
    announce(left === 0 ? '已清空写错的字' : '清空失败：这台浏览器不让写本地存储');
  }

  function clearPhonics() {
    var n = readPhonics().length;
    if (!n) return;
    if (typeof global.confirm === 'function' &&
        !global.confirm('清空 ' + n + ' 个拼读错词？清空后就找不回来了。')) return;
    if (global.Mistakes && typeof global.Mistakes.clear === 'function') {
      global.Mistakes.clear('word');
    }
    var left = readPhonics().length;
    render();
    announce(left === 0 ? '已清空拼读错词' : '清空失败：这台浏览器不让写本地存储');
  }

  function onPrint() {
    if (!state || !state.kou.length) return;
    if (typeof global.print === 'function') global.print();
  }

  /* ---------------- 启动 ---------------- */
  var state = null;

  function init() {
    var status = byId('status');
    if (status) {
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.setAttribute('aria-atomic', 'true');
    }

    var print = byId('print');
    if (print) print.addEventListener('click', onPrint);
    var ck = byId('clearKou');
    if (ck) ck.addEventListener('click', clearKou);
    var ch = byId('clearHan');
    if (ch) ch.addEventListener('click', clearHan);
    var cp = byId('clearPhonics');
    if (cp) cp.addEventListener('click', clearPhonics);

    if (global.addEventListener) {
      global.addEventListener('resize', fit);
      /* 从单词卡 / 写字练习返回时（bfcache）重新读一遍，刚错的题马上出现 */
      global.addEventListener('pageshow', function (e) {
        if (e && e.persisted) render();
      });
    }
    render();
  }

  /* node 测试用：不碰 DOM 的部分也导出，浏览器里不影响 */
  var api = {
    init: init,
    render: render,
    listModel: listModel,
    sheetMetrics: sheetMetrics,
    pageMetrics: pageMetrics,
    rowHeightOf: rowHeightOf,
    readKou: readKou,
    kouExpr: kouExpr,
    readHanzi: readHanzi,
    readWords: readWords,
    readPhonics: readPhonics,
    readMathfun: readMathfun,
    mfAnswerText: mfAnswerText,
    collectPhonics: collectPhonics,
    phonicsHref: phonicsHref,
    PAGE: PAGE,
    PER_PAGE: PER_PAGE,
    LIST_MAX: LIST_MAX,
    WORD_MAX: WORD_MAX,
    MF_LIST_MAX: MF_LIST_MAX
  };
  if (typeof module !== 'undefined' && module && module.exports) module.exports = api;

  if (typeof document !== 'undefined' && document && typeof document.getElementById === 'function') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
