/* 教材词表控件（英语 / 语文工具共用）
   ---------------------------------------------------------------
   依赖：英语先加载 data/textbook.js（定义 window.TEXTBOOKS）；
         语文先加载 data/textbook-zh.js（定义 window.TEXTBOOKS_ZH）。
   用法：
     var ui = TextbookUI.mount({
       source: 'zh',                                       // 可选，默认 'en'（英语，行为不变）
       grade: '#tbGrade',                                  // 可选：年级下拉；不传就自动插在教材下拉之前
       term: '#tbTerm',                                    // 可选：学期下拉；不传就自动插在教材下拉之前
       join: '\n',                                         // 可选：填入时怎么连字（语文默认空格，英语默认换行）
       getWords: function () { return textarea.value; },   // 读当前词表
       setWords: function (text) { ... },                  // 写回词表并重排页面
       parse: function (text) { return [...]; }            // 可选：存自定义单元时怎么拆词
     });
     if (ui.restoreFromURL()) ui.apply('replace');         // 分享链接 → 直接铺好

   语文模式：书/单元来自 TEXTBOOKS_ZH，单元下拉直接显示 u.name，
   填入的是该单元 chars[].c 用空格连成的一行；没有 TEXTBOOKS_ZH 时安静降级。
*/
(function (global) {
  'use strict';

  var EN_BOOKS = (global.TEXTBOOKS || []).slice();
  var CUSTOM_ID = '__custom';
  var KEY = 'kt.textbook.customUnits.v1';
  var OLD_KEY = 'kt.sheet.customUnits.v1';     /* 旧版本只给抄写纸用过的键 */
  var LAST_KEY = 'kt.textbook.lastApply';      /* 上次铺过哪个单元，防刷新时把手改的词覆盖掉 */

  function readCustom() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!Array.isArray(a)) {
        var old = JSON.parse(localStorage.getItem(OLD_KEY) || '[]');
        a = Array.isArray(old) ? old : [];
        if (a.length) localStorage.setItem(KEY, JSON.stringify(a));
      }
      return a;
    } catch (e) { return []; }
  }
  var custom = readCustom();

  /* 教材词条的释义/音标（词典里 mum=菊花、ruler=统治者，不能直接用），
     给单词卡、背单词这些也要用教材释义的页面查 */
  var INFO = {};
  var PHRASES = {};
  EN_BOOKS.forEach(function (b) {
    (b.units || []).forEach(function (u) {
      (u.words || []).forEach(function (it) {
        var o = (typeof it === 'string') ? { w: it } : it;
        if (!o || !o.w) return;
        var k = o.w.toLowerCase();
        INFO[k] = o;
        if (k.indexOf(' ') >= 0) PHRASES[k] = 1;
      });
    });
  });

  function saveCustom() {
    try { localStorage.setItem(KEY, JSON.stringify(custom)); } catch (e) { /* 隐私模式存不了就算 */ }
  }

  function defaultParse(text) {
    var out = [];
    String(text || '').split(/[\n,，、;；\t]+/).forEach(function (x) {
      x = x.trim();
      if (!x) return;
      x.split(/\s+/).forEach(function (w) { if (w && out.indexOf(w) < 0) out.push(w); });
    });
    return out;
  }

  function zhBooks() {
    var list = global.TEXTBOOKS_ZH;
    return Array.isArray(list) ? list.slice() : [];
  }

  /* ---------------- 年级 / 学期 ----------------
     老数据没有 grade/term 时按 1 / 上 处理，不报错；
     term 兼容 '上' / '下' / '上册' / '下册' 几种写法。 */
  var GRADE_NAMES = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
  var TERMS = ['上', '下'];
  var TERM_NAMES = { '上': '上册', '下': '下册' };

  function normGrade(book) {
    var g = parseInt(book && book.grade, 10);
    return (g >= 1 && g <= 6) ? g : 1;
  }
  function normTerm(book) {
    return String((book && book.term) || '').charAt(0) === '下' ? '下' : '上';
  }
  function gradeName(g) {
    return GRADE_NAMES[g] || (g + ' 年级');
  }
  function termName(t) {
    return TERM_NAMES[t] || (t + '册');
  }
  function filterBooks(list, grade, term) {
    var g = parseInt(grade, 10);
    if (!(g >= 1 && g <= 6)) g = 1;
    var t = String(term == null ? '' : term).charAt(0) === '下' ? '下' : '上';
    return (list || []).filter(function (b) {
      return normGrade(b) === g && normTerm(b) === t;
    });
  }
  function gradesOf(list) {
    var seen = {}, out = [];
    (list || []).forEach(function (b) {
      var g = normGrade(b);
      if (!seen[g]) { seen[g] = 1; out.push(g); }
    });
    out.sort(function (a, b) { return a - b; });
    return out;
  }
  function termsOf(list, grade) {
    var g = parseInt(grade, 10);
    if (!(g >= 1 && g <= 6)) g = 1;
    var seen = {}, out = [];
    (list || []).forEach(function (b) {
      if (normGrade(b) !== g) return;
      var t = normTerm(b);
      if (!seen[t]) { seen[t] = 1; out.push(t); }
    });
    out.sort(function (a, b) { return TERMS.indexOf(a) - TERMS.indexOf(b); });
    return out;
  }

  /* 语文单元的字：兼容 chars:[{c,py,words}] 和 chars:['一','二'] 两种写法 */
  function charsOf(unit) {
    var out = [];
    if (!unit || !unit.chars) return out;
    unit.chars.forEach(function (it) {
      var c = (typeof it === 'string') ? it : (it && it.c);
      if (c) out.push(String(c));
    });
    return out;
  }

  function unitLabel(unit) {
    return (unit && unit.name) ? String(unit.name) : ('第 ' + unit.no + ' 单元');
  }

  /* 语文全册字表（识字表/写字表）：有 data/zh-charlist-*.js 时作为两个合成单元
     插进单元下拉，消费端（charsOf / 填入）零改动就能用。 */
  function charlistUnits(bookId, isZh) {
    var cl = global.ZH_CHARLIST_G1A;
    if (!isZh || !cl || cl.book !== bookId) return [];
    function mk(no, name, groups) {
      var chars = [];
      (groups || []).forEach(function (g) {
        String(g.chars || '').split('').forEach(function (c) { chars.push(c); });
      });
      return { no: no, name: name, title: name, chars: chars };
    }
    return [mk('__recog', '识字表·全册', cl.recog), mk('__write', '写字表·全册', cl.write)];
  }

  function mount(opts) {
    opts = opts || {};
    var q = function (s) { return document.querySelector(s); };
    var bookSel = q(opts.book || '#tbBook');
    var unitSel = q(opts.unit || '#tbUnit');
    var noteEl = q(opts.note || '#tbNote');
    var fillBtn = q(opts.fill || '#tbFill');
    var addBtn = q(opts.add || '#tbAdd');
    var saveBtn = q(opts.save || '#tbSave');
    var delBtn = q(opts.del || '#tbDel');
    var parse = opts.parse || defaultParse;

    var noop = { apply: function () {}, autoApply: function () { return false; }, restoreFromURL: function () { return false; }, currentUnit: function () { return null; } };
    if (!bookSel || !unitSel) return noop;

    var isZh = opts.source === 'zh';
    var CATALOG = isZh ? zhBooks() : EN_BOOKS;
    var SEP = opts.join || (isZh ? ' ' : '\n');
    if (isZh && !CATALOG.length) {
      if (noteEl) noteEl.textContent = '语文教材数据没加载（data/textbook-zh.js），可以先把生字直接贴进上面的输入框。';
      return noop;
    }

    /* ---------------- 年级 / 学期下拉 ----------------
       页面传了选择器就用页面的；没传（或页面上找不到）就自动建一个
       .tbrow 插在教材下拉所在行的前面，页面 HTML 不用改也能四级联动。 */
    var gradeSel = opts.grade ? q(opts.grade) : null;
    var termSel = opts.term ? q(opts.term) : null;
    var autoRow = null;

    function autoSelectId(kind) {
      var base = bookSel.id || 'tbBook';
      var suffix = base.indexOf('tbBook') === 0 ? base.slice(6) : ('-' + base);
      return 'tb' + (kind === 'grade' ? 'Grade' : 'Term') + suffix;
    }
    function rowOf(node) {
      var n = node;
      for (var i = 0; i < 4 && n; i++) {
        if (n.classList && n.classList.contains('tbrow')) return n;
        n = n.parentNode;
      }
      return node;
    }
    function ensureSelect(kind) {
      var id = autoSelectId(kind);
      var el = document.getElementById(id);
      if (el) return el;
      if (!autoRow) {
        autoRow = document.createElement('div');
        autoRow.className = 'tbrow';
        autoRow.style.marginBottom = '8px';   /* 不依赖各页 .tbrow 的间距写法 */
        var anchor = rowOf(bookSel);
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(autoRow, anchor);
        else if (bookSel.parentNode) bookSel.parentNode.insertBefore(autoRow, bookSel);
      }
      el = document.createElement('select');
      el.id = id;
      el.setAttribute('aria-label', kind === 'grade' ? '选择年级' : '选择学期');
      autoRow.appendChild(el);
      return el;
    }
    if (!gradeSel) gradeSel = ensureSelect('grade');
    if (!termSel) termSel = ensureSelect('term');

    function currentGrade() {
      var g = parseInt(gradeSel.value, 10);
      if (g >= 1 && g <= 6) return g;
      var gs = gradesOf(CATALOG);
      return gs.length ? gs[0] : 1;
    }
    function currentTerm() {
      var t = String(termSel.value || '');
      if (t === '上' || t === '下') return t;
      var ts = termsOf(CATALOG, currentGrade());
      return ts.length ? ts[0] : '上';
    }
    function filteredCatalog() {
      return filterBooks(CATALOG, currentGrade(), currentTerm());
    }

    function books() {
      var list = filteredCatalog();
      return isZh ? list : list.concat([{ id: CUSTOM_ID, name: '我的词表', note: '' }]);
    }
    function findBook(id) {
      /* 找书时不按年级/学期过滤：旧链接可能带着别的年级的书，
         restoreFromURL 会先把年级/学期切到这本书自己的档位。 */
      var list = CATALOG.slice();
      if (!isZh) list = list.concat([{ id: CUSTOM_ID, name: '我的词表', note: '' }]);
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    }
    function unitsOf(bookId) {
      if (!isZh && bookId === CUSTOM_ID) {
        return custom.map(function (u) { return { no: u.id, title: u.name, words: u.words }; });
      }
      var b = findBook(bookId);
      return ((b && b.units) || []).concat(charlistUnits(bookId, isZh));
    }
    function note(text) { if (noteEl) noteEl.textContent = text; }

    function currentUnit() {
      var units = unitsOf(bookSel.value);
      var want = unitSel.value;
      for (var i = 0; i < units.length; i++) {
        if (String(units[i].no) === want) return units[i];
      }
      return units.length ? units[0] : null;
    }

    /* 语文模式的范围提示：「第一单元 · 识字（16 字）」 */
    function updateZhNote() {
      var u = currentUnit();
      if (!u) { note('这本教材还没有单元。'); return; }
      var n = charsOf(u).length;
      note(unitLabel(u) + '（' + n + ' 字）'
        + (n ? ' · 按课本写字表整理，和课本有出入以课本为准。' : ' · 这个单元还没有字。'));
    }

    function fillUnits(bookId) {
      var units = unitsOf(bookId);
      unitSel.textContent = '';
      units.forEach(function (u) {
        var o = document.createElement('option');
        o.value = String(u.no);
        o.textContent = bookId === CUSTOM_ID ? u.title
          : (isZh ? unitLabel(u) : ('Unit ' + u.no + '\u3000' + u.title));
        unitSel.appendChild(o);
      });
      if (!bookId) {
        if (delBtn) delBtn.hidden = true;
        note('这个年级 / 学期还没有教材数据，换一个年级或学期试试。');
        return;
      }
      if (delBtn) delBtn.hidden = !(bookId === CUSTOM_ID && units.length);
      if (bookId === CUSTOM_ID) {
        note(units.length
          ? '自己存的单元，只在这台设备上；换设备或清缓存会丢。'
          : '还没有自定义单元：先把单词填进词表，再点「存为单元」。剑桥、新概念这类都能这么存。');
      } else if (isZh) {
        updateZhNote();
      } else {
        var b = findBook(bookId);
        note(((b && b.note) || '') + '；词表按公开资料整理，和课本有出入以课本为准。');
      }
    }

    function fillGradeOptions(prefer) {
      var gs = gradesOf(CATALOG);
      if (!gs.length) gs = [1];
      gradeSel.textContent = '';
      gs.forEach(function (g) {
        var o = document.createElement('option');
        o.value = String(g);
        o.textContent = gradeName(g);
        gradeSel.appendChild(o);
      });
      var want = parseInt(prefer, 10);
      if (!(want >= 1 && want <= 6) || gs.indexOf(want) < 0) want = gs[0];
      gradeSel.value = String(want);
      /* 只有一档也显示出来（锁住），以后数据里加了别的年级会自动松开 */
      gradeSel.disabled = gs.length < 1;
      return want;
    }

    function fillTermOptions(prefer) {
      var ts = termsOf(CATALOG, currentGrade());
      if (!ts.length) ts = ['上'];
      termSel.textContent = '';
      ts.forEach(function (t) {
        var o = document.createElement('option');
        o.value = t;
        o.textContent = termName(t);
        termSel.appendChild(o);
      });
      var want = String(prefer == null ? '' : prefer);
      if (ts.indexOf(want) < 0) want = ts[0];
      termSel.value = want;
      termSel.disabled = ts.length < 1;
      return want;
    }

    function fillBooks(keepId) {
      var prev = keepId || bookSel.value;
      bookSel.textContent = '';
      /* 按 group 分组：学校教材 / 我的词表，避免混在一起选错 */
      var list = books();
      var groups = {}, order = [];
      list.forEach(function (b) {
        var g = (b.id === CUSTOM_ID) ? '我的词表' : (b.group || '教材');
        if (!groups[g]) { groups[g] = []; order.push(g); }
        groups[g].push(b);
      });
      order.forEach(function (g) {
        var wrap = document.createElement('optgroup');
        wrap.label = g;
        groups[g].forEach(function (b) {
          var o = document.createElement('option');
          o.value = b.id;
          o.textContent = b.name;
          wrap.appendChild(o);
        });
        bookSel.appendChild(wrap);
      });
      var found = false;
      for (var i = 0; i < list.length; i++) if (list[i].id === prev) found = true;
      var want = found ? prev : (list.length ? list[0].id : '');
      bookSel.value = want;
      if (bookSel.selectedIndex < 0 && bookSel.options.length) bookSel.selectedIndex = 0;
      fillUnits(bookSel.value);
    }

    function currentWords() {
      if (isZh) return charsOf(currentUnit());
      if (bookSel.value === CUSTOM_ID) {
        for (var i = 0; i < custom.length; i++) if (custom[i].id === unitSel.value) return custom[i].words.slice();
        return [];
      }
      var units = unitsOf(bookSel.value);
      for (var j = 0; j < units.length; j++) {
        if (String(units[j].no) === unitSel.value) {
          return units[j].words.map(function (it) { return (typeof it === 'string') ? it : it.w; });
        }
      }
      return [];
    }

    function setParams() {
      try {
        var u = new URLSearchParams(location.search);
        u.set('grade', String(currentGrade()));
        u.set('term', currentTerm());
        u.set('book', bookSel.value);
        u.set('unit', unitSel.value);
        history.replaceState(null, '', location.pathname + '?' + u.toString());
      } catch (e) { /* file:// 下改不了地址栏就算了 */ }
    }

    function lastSignature() {
      return currentGrade() + '|' + currentTerm() + '|' + bookSel.value + '|' + unitSel.value;
    }

    function apply(mode) {
      var list = currentWords();
      if (!list.length) { note(isZh ? '这个单元还没有字。' : '这个单元还没有词。'); return; }
      var cur = (opts.getWords ? opts.getWords() : '') || '';
      var text = (mode === 'add' && cur.trim())
        ? cur.replace(/\s+$/, '') + '\n' + list.join(SEP)
        : list.join(SEP);
      if (opts.setWords) opts.setWords(text);
      setParams();
      try { localStorage.setItem(LAST_KEY, lastSignature()); } catch (e) { }
    }

    /* url 里有 book/unit 时：抄写纸每次都铺（它没有自己的词表记忆）；
       单词卡 / 背单词有自己的词表记忆，只在换了单元时才铺，免得刷新把手改的词覆盖掉 */
    function autoApply() {
      if (!restoreFromURL()) return false;
      if (opts.policy !== 'always') {
        var last = '';
        try { last = localStorage.getItem(LAST_KEY) || ''; } catch (e) { }
        /* 旧版本只存 book|unit，也认，避免升级后第一次刷新把用户改过的词覆盖掉 */
        if (last === lastSignature()) return false;
        if (last === bookSel.value + '|' + unitSel.value) return false;
      }
      apply('replace');
      return true;
    }

    function restoreFromURL() {
      var p = null;
      try { p = new URLSearchParams(location.search); } catch (e) { return false; }
      var bid = p.get('book'), uno = p.get('unit');
      var pg = parseInt(p.get('grade'), 10);
      if (!(pg >= 1 && pg <= 6)) pg = null;
      var rawTerm = String(p.get('term') || '').charAt(0);
      var pt = (rawTerm === '上' || rawTerm === '下') ? rawTerm : null;
      var book = bid ? findBook(bid) : null;

      if (book) {
        /* 旧链接没有 grade/term：落到这本书自己的年级/学期 */
        if (pg == null) pg = normGrade(book);
        if (pt == null) pt = normTerm(book);
      }
      if (pg != null) {
        var gs = gradesOf(CATALOG);
        if (gs.indexOf(pg) >= 0) gradeSel.value = String(pg);
        else if (gs.length) gradeSel.value = String(gs[0]);
      }
      fillTermOptions(pt);

      if (!book) {
        /* 只有年级/学期、没有教材：下拉跟着切，但不自动铺词 */
        fillBooks();
        return false;
      }
      /* 链接里的年级/学期和书对不上时以书为准，保证这本书能被选中 */
      if (book.id !== CUSTOM_ID) {
        var bg = normGrade(book), bt = normTerm(book);
        if (bg !== currentGrade() || bt !== currentTerm()) {
          gradeSel.value = String(bg);
          fillTermOptions(bt);
        }
      }
      fillBooks(book.id);
      if (!uno) return false;
      var has = false;
      for (var i = 0; i < unitSel.options.length; i++) if (unitSel.options[i].value === uno) has = true;
      if (has) unitSel.value = uno;
      return true;
    }

    gradeSel.addEventListener('change', function () {
      fillTermOptions();
      fillBooks();
      setParams();
    });
    termSel.addEventListener('change', function () {
      fillBooks();
      setParams();
    });
    bookSel.addEventListener('change', function () { fillUnits(bookSel.value); setParams(); });
    unitSel.addEventListener('change', function () {
      if (delBtn) delBtn.hidden = !(bookSel.value === CUSTOM_ID && unitSel.value);
      if (isZh) updateZhNote();
      setParams();
    });
    if (fillBtn) fillBtn.onclick = function () { apply('replace'); };
    if (addBtn) addBtn.onclick = function () { apply('add'); };

    if (saveBtn) saveBtn.onclick = function () {
      var words = parse(opts.getWords ? opts.getWords() : '');
      if (!words.length) { alert('先把单词填进词表，再存。'); return; }
      var name = (prompt('给这个单元起个名字（例：Unit 2 补充）', '') || '').trim();
      if (!name) return;
      var id = 'c' + Date.now().toString(36);
      custom.push({ id: id, name: name.slice(0, 40), words: words });
      saveCustom();
      bookSel.value = CUSTOM_ID;
      fillUnits(CUSTOM_ID);
      unitSel.value = id;
      setParams();
    };

    if (delBtn) delBtn.onclick = function () {
      if (bookSel.value !== CUSTOM_ID) return;
      var id = unitSel.value, hit = null;
      for (var i = 0; i < custom.length; i++) if (custom[i].id === id) hit = custom[i];
      if (!hit || !confirm('删掉「' + hit.name + '」？')) return;
      custom = custom.filter(function (x) { return x.id !== hit.id; });
      saveCustom();
      fillUnits(CUSTOM_ID);
      if (custom.length) unitSel.value = custom[0].id;
      setParams();
    };

    fillGradeOptions();
    fillTermOptions();
    fillBooks();

    return {
      apply: apply,
      autoApply: autoApply,
      restoreFromURL: restoreFromURL,
      refresh: fillBooks,
      currentUnit: currentUnit,
      currentWords: currentWords,
      currentGrade: currentGrade,
      currentTerm: currentTerm,
      source: isZh ? 'zh' : 'en'
    };
  }

  global.TextbookUI = {
    mount: mount,
    CUSTOM_ID: CUSTOM_ID,
    gradeOf: normGrade,
    termOf: normTerm,
    filterBooks: filterBooks,
    gradesOf: gradesOf,
    termsOf: termsOf,
    gradeName: gradeName,
    termName: termName,
    info: function (w) { return INFO[String(w || '').toLowerCase()] || null; },
    isPhrase: function (s) { return !!PHRASES[String(s || '').toLowerCase()]; }
  };
})(window);
