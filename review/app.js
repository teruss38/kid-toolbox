/* 间隔复习卡 —— 艾宾浩斯五轮复习（语文 / 英文通用）。
   粘贴词表（一行一条：`cue 提示`，cue 含字母按英文、否则按中文），选起始日期，
   生成：复习计划表（1/2/4/7/15 天打勾格）+ 自测卡（上半面看 cue 回忆、下半面核对）+ 家长引导页（index.html 静态）。
   屏幕上有「今天复习」清单：到期未复习的条目，揭提示、打勾，进度存 localStorage。
   纯 ES5、无构建；node 里可 require 测纯逻辑（document 不存在时只导出逻辑）。 */
(function (root) {
  'use strict';

  /* ---------- 纯逻辑 ---------- */
  var OFFSETS = [0, 1, 2, 4, 7, 15];
  var OFFSET_LABELS = ['学习日', '+1 天', '+2 天', '+4 天', '+7 天', '+15 天'];
  var MAX_ITEMS = 60;

  /* 一行一条：cue 提示（空格 / 制表 / 逗号分隔）；cue 含字母 = 英文，否则中文；去重去空 */
  function parseList(text) {
    var items = [], seen = {};
    String(text == null ? '' : text).split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t) return;
      var parts = t.split(/[ \t,，]+/);
      var cue = parts[0];
      var hint = parts.slice(1).join(' ');
      if (!cue || seen[cue]) return;
      seen[cue] = 1;
      items.push({
        id: cue, cue: cue, hint: hint,
        lang: /[a-zA-Z]/.test(cue) ? 'en' : 'zh'
      });
    });
    return items.slice(0, MAX_ITEMS);
  }

  function addDays(startISO, n) {
    var d = new Date(startISO + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function dueDate(startISO, slot) { return addDays(startISO, OFFSETS[slot]); }

  /* 某天到期待复习的条目（每个条目只报最早未打勾的那一格） */
  function itemsDueOn(items, done, startISO, dateISO) {
    var out = [];
    items.forEach(function (it) {
      var d = done[it.id] || {};
      for (var k = 0; k < OFFSETS.length; k++) {
        if (!d[k] && dueDate(startISO, k) === dateISO) { out.push({ item: it, slot: k }); break; }
      }
    });
    return out;
  }

  /* 某条目完成格数（0~6） */
  function progressOf(it, done) {
    var d = done[it.id] || {}, n = 0;
    for (var k = 0; k < OFFSETS.length; k++) if (d[k]) n++;
    return n;
  }

  function stars(n) {
    var s = '';
    for (var i = 0; i < OFFSETS.length; i++) s += i < n ? '★' : '☆';
    return s;
  }

  /* 错题本来源（只读）：kt.mistakes.v1 里 type=hanzi 的描红错字 +
     words_wrong_v1 的背单词生词；口算错题不进复习队列（复习卡只管语文 / 英文） */
  function collectMistakes(mistakesRaw, wordsRaw) {
    var out = [];
    try {
      var arr = JSON.parse(mistakesRaw || '[]');
      if (Array.isArray(arr)) arr.forEach(function (e) {
        if (e && e.type === 'hanzi' && e.data && e.data.ch) {
          out.push({ cue: String(e.data.ch), lang: 'zh', src: '描红错字' });
        }
      });
    } catch (e) { /* 坏 JSON 当没有 */ }
    try {
      var ws = JSON.parse(wordsRaw || '[]');
      if (Array.isArray(ws)) ws.forEach(function (w) {
        var cue = String(w == null ? '' : w).trim();
        if (cue) out.push({ cue: cue, lang: 'en', src: '背单词生词' });
      });
    } catch (e2) { /* 同上 */ }
    var seen = {}, res = [];
    out.forEach(function (o) {
      if (seen[o.cue]) return;
      seen[o.cue] = 1;
      res.push(o);
    });
    return res;
  }

  /* ---------- 浏览器部分 ---------- */
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = {
        parseList: parseList, addDays: addDays, dueDate: dueDate,
        itemsDueOn: itemsDueOn, progressOf: progressOf, stars: stars,
        collectMistakes: collectMistakes,
        OFFSETS: OFFSETS, OFFSET_LABELS: OFFSET_LABELS, MAX_ITEMS: MAX_ITEMS
      };
    }
    return;
  }

  var STORE = 'kt.review.v1';
  var MISTAKES_KEY = 'kt.mistakes.v1';
  var WORDS_KEY = 'words_wrong_v1';
  var state = { lines: '', start: '', done: {} };
  var pendingWrong = [];

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function todayISO() {
    var d = new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          state.lines = o.lines || '';
          state.start = o.start || '';
          state.done = o.done || {};
        }
      }
    } catch (e) { /* 坏数据就当没有 */ }
    if (!state.start) state.start = todayISO();
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* 存不下就算了 */ }
  }

  /* ---------- 渲染 ---------- */
  function renderToday(items) {
    var box = $('#rvToday');
    while (box.firstChild) box.removeChild(box.firstChild);
    var due = itemsDueOn(items, state.done, state.start, todayISO());
    if (!items.length) {
      box.appendChild(el('p', 'hint', '先把词表粘进来，一行一条。'));
      return;
    }
    if (!due.length) {
      box.appendChild(el('p', 'hint',
        '今天（' + todayISO() + '）没有到期的复习——按卡片上的日期来，别提前也别跳。'));
      return;
    }
    box.appendChild(el('p', 'hint', '今天 ' + todayISO() + ' 到期 ' + due.length +
      ' 条：先自己回忆，再点「揭提示」核对；复习完点「已复习」。'));
    due.forEach(function (d) {
      var row = el('div', 'due-row');
      row.appendChild(el('span', 'due-cue', d.item.cue));
      row.appendChild(el('span', 'due-lang', d.item.lang === 'en' ? '英' : '中'));
      row.appendChild(el('span', 'due-slot', OFFSET_LABELS[d.slot]));
      var hintSp = el('span', 'due-hint', d.item.hint || '（自己补：组词 / 意思 / 口诀）');
      hintSp.style.visibility = 'hidden';
      row.appendChild(hintSp);
      var btnRe = el('button', 'btn', '揭提示');
      btnRe.addEventListener('click', function () {
        hintSp.style.visibility = hintSp.style.visibility === 'hidden' ? 'visible' : 'hidden';
      });
      row.appendChild(btnRe);
      var btnOk = el('button', 'btn primary', '已复习');
      btnOk.addEventListener('click', function () {
        if (!state.done[d.item.id]) state.done[d.item.id] = {};
        state.done[d.item.id][d.slot] = Date.now();
        save();
        render();
      });
      row.appendChild(btnOk);
      box.appendChild(row);
    });
  }

  function renderSheet(items) {
    var box = $('#rvSheet');
    while (box.firstChild) box.removeChild(box.firstChild);
    if (!items.length) return;
    var page = el('section', 'page');
    var head = el('div', 'p-head');
    head.appendChild(el('h1', '', '间隔复习计划表'));
    head.appendChild(el('div', 'p-meta',
      '起始日 ' + state.start + ' · 共 ' + items.length + ' 条 · 每轮复习几分钟就够'));
    var nameLine = el('div', 'p-name');
    nameLine.appendChild(el('span', '', '姓名：'));
    nameLine.appendChild(el('span', 'name-fill', ''));
    nameLine.appendChild(el('span', '', '起始日：'));
    nameLine.appendChild(el('span', 'name-fill2', state.start));
    head.appendChild(nameLine);
    page.appendChild(head);

    var table = el('table', 'plan');
    var thead = el('thead');
    var hr = el('tr');
    hr.appendChild(el('th', '', '复习内容'));
    OFFSET_LABELS.forEach(function (l) { hr.appendChild(el('th', '', l)); });
    hr.appendChild(el('th', '', '完成'));
    thead.appendChild(hr);
    table.appendChild(thead);
    var tb = el('tbody');
    items.forEach(function (it) {
      var tr = el('tr');
      var td = el('td', 'cell-cue');
      td.appendChild(el('span', '', it.cue));
      if (it.hint) td.appendChild(el('span', 'cell-hint', it.hint));
      tr.appendChild(td);
      OFFSETS.forEach(function (_, k) { tr.appendChild(el('td', 'cell-tick')); });
      var done = progressOf(it, state.done);
      tr.appendChild(el('td', 'cell-stars', stars(done)));
      tb.appendChild(tr);
    });
    table.appendChild(tb);
    page.appendChild(table);
    page.appendChild(el('p', 'p-foot',
      '用法：每到一格，孩子先回忆再核对，打勾或画星；画 × 的条目进第二天加复习。网页上的「今天复习」和这张表同步。'));
    box.appendChild(page);
  }

  function renderCards(items) {
    var box = $('#rvCards');
    while (box.firstChild) box.removeChild(box.firstChild);
    if (!items.length) return;
    var per = 4;
    for (var p = 0; p < items.length; p += per) {
      var page = el('section', 'page cards-page');
      var head = el('div', 'p-head');
      head.appendChild(el('h1', '', '自测卡'));
      head.appendChild(el('div', 'p-meta',
        '沿虚线剪开 · 先遮住下半面看上面回忆 · 或家长报意思、孩子写词'));
      page.appendChild(head);
      var grid = el('div', 'card-grid');
      items.slice(p, p + per).forEach(function (it) {
        var card = el('div', 'card');
        var top = el('div', 'card-top');
        top.appendChild(el('span', 'card-cue', it.cue));
        top.appendChild(el('span', 'card-lang', it.lang === 'en' ? '英文' : '汉字'));
        card.appendChild(top);
        var bot = el('div', 'card-bot');
        bot.appendChild(el('div', 'card-hint', it.hint || '（家长补充：组词 / 中文意思）'));
        bot.appendChild(el('div', 'card-ask',
          '讲给爸爸妈妈听：你是怎么记住它的？（故事 / 口诀 / 哪一块）'));
        bot.appendChild(el('div', 'card-rate', '自评：○ 掌握　○ 差不多　○ 忘了'));
        card.appendChild(bot);
        grid.appendChild(card);
      });
      page.appendChild(grid);
      box.appendChild(page);
    }
  }

  function render() {
    var items = parseList(state.lines);
    var zhN = 0, enN = 0;
    items.forEach(function (i) { if (i.lang === 'en') enN++; else zhN++; });
    $('#rvCount').textContent = items.length
      ? items.length + ' 条（中文 ' + zhN + ' / 英文 ' + enN +
        (items.length >= MAX_ITEMS ? '；已达上限 ' + MAX_ITEMS + ' 条' : '') + '）'
      : '（还没粘词表）';
    renderToday(items);
    renderSheet(items);
    renderCards(items);
    /* 连续天数：assets/review-streak.js 提供（只读自己的 done 时间戳） */
    var stEl = $('#rvStreak');
    if (stEl && root.ReviewStreak) {
      var s = root.ReviewStreak.streak(state.done);
      stEl.hidden = s.days <= 0;
      stEl.textContent = s.days
        ? '🔁 累计复习 ' + s.days + ' 天' +
          (s.cur > 0 ? ' · 连续 ' + s.cur + ' 天' : '（断过签，从今天重新连）') +
          ' · 最好 ' + s.best + ' 天'
        : '';
    }
  }

  /* ---------- 错题本同步（只读不清不改） ---------- */
  function wrongList() {
    var m = null, w = null;
    try { m = localStorage.getItem(MISTAKES_KEY); } catch (e) { /* 存不了当没有 */ }
    try { w = localStorage.getItem(WORDS_KEY); } catch (e2) { /* 同上 */ }
    return collectMistakes(m, w);
  }
  function renderWrong(msg) {
    var box = $('#rvWrong');
    while (box.firstChild) box.removeChild(box.firstChild);
    if (pendingWrong.length) {
      var zh = [], en = [];
      pendingWrong.forEach(function (o) { (o.lang === 'en' ? en : zh).push(o.cue); });
      var cut = function (a) { return (a.slice(0, 12).join('、') || '无') + (a.length > 12 ? ' 等' : ''); };
      box.appendChild(el('p', 'hint',
        '同步到 ' + pendingWrong.length + ' 条：错字 ' + zh.length + '（' + cut(zh) +
        '）· 生词 ' + en.length + '（' + cut(en) + '）'));
    }
    if (msg) box.appendChild(el('p', 'hint', msg));
    $('#rvImport').hidden = pendingWrong.length === 0;
  }
  function syncWrong() {
    var have = {};
    parseList(state.lines).forEach(function (it) { have[it.cue] = 1; });
    pendingWrong = wrongList().filter(function (o) { return !have[o.cue]; });
    renderWrong(pendingWrong.length ? '' : '错题本是空的，或错字 / 生词都已经在词表里了。');
  }
  function importWrong() {
    if (!pendingWrong.length) return;
    var add = pendingWrong.map(function (o) { return o.cue; });
    state.lines = (state.lines.trim() ? state.lines.replace(/\s+$/, '') + '\n' : '') + add.join('\n') + '\n';
    save();
    pendingWrong = [];
    $('#rvList').value = state.lines;
    render();
    renderWrong('已加进词表 ' + add.length + ' 条（重复的跳过了）。');
  }

  /* ---------- 听写模式：出声读、纸上写、自评对错 ---------- */
  var dv = { on: false, list: [], i: 0, wrong: [] };

  function dvNote(msg) { $('#dvNote').textContent = msg || ''; }
  function speak(it) {
    if (!it) return;
    try {
      if (typeof speechSynthesis === 'undefined' || !speechSynthesis.speak) {
        dvNote('这个浏览器不支持朗读：换 Chrome / Edge，或家长念；流程不受影响。');
        return;
      }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(it.cue);
      u.lang = it.lang === 'en' ? 'en-US' : 'zh-CN';
      u.rate = 0.85;
      speechSynthesis.speak(u);
      dvNote('');
    } catch (e) {
      dvNote('朗读失败：' + (e && e.message ? e.message : e) + '，请家长念。');
    }
  }
  function dvBtns(on) {
    $('#dvRepeat').hidden = !on;
    $('#dvShow').hidden = !on;
    $('#dvOk').hidden = !on;
    $('#dvNo').hidden = !on;
    $('#dvStop').hidden = !on;
  }
  /* 优先念今天到期的；没有到期就用全词表 */
  function dvPick() {
    var items = parseList(state.lines);
    var due = itemsDueOn(items, state.done, state.start, todayISO());
    var out = due.map(function (d) { return d.item; });
    return out.length ? out : items;
  }
  function dvRender(auto) {
    $('#dvProg').textContent = '第 ' + (dv.i + 1) + ' / ' + dv.list.length + ' 题';
    /* 屏幕上不显示题面——孩子看屏幕就作弊了 */
    $('#dvBox').textContent = '';
    if (auto) speak(dv.list[dv.i]);
  }
  function dvStart() {
    dv.list = dvPick();
    if (!dv.list.length) {
      dvNote('还没有可听写的条目：先粘词表，或从错题本同步。');
      return;
    }
    dv.on = true;
    dv.i = 0;
    dv.wrong = [];
    dvBtns(true);
    dvRender(true);
  }
  function dvGrade(ok) {
    if (!ok) dv.wrong.push(dv.list[dv.i].cue);
    dv.i++;
    if (dv.i >= dv.list.length) { dvFinish(); return; }
    dvRender(true);
  }
  function dvFinish() {
    dv.on = false;
    dvBtns(false);
    $('#dvProg').textContent = '听写完成';
    var box = $('#dvBox');
    while (box.firstChild) box.removeChild(box.firstChild);
    box.appendChild(el('p', 'hint',
      '共 ' + dv.list.length + ' 条，错 ' + dv.wrong.length +
      (dv.wrong.length ? '：' + dv.wrong.join('、') : '。全对，厉害！')));
    if (dv.wrong.length) {
      var b = el('button', 'btn', '错的送错题本');
      b.addEventListener('click', dvSendWrong);
      box.appendChild(b);
    }
    dvNote('');
  }
  /* 错字走 Mistakes.add（描红错字同源），错词追加进生词本；都去错题本能看到 */
  function dvSendWrong() {
    var zh = [], en = [];
    dv.wrong.forEach(function (cue) {
      if (/[a-zA-Z]/.test(cue)) en.push(cue); else zh.push(cue);
    });
    zh.forEach(function (ch) {
      if (root.Mistakes && root.Mistakes.add) root.Mistakes.add({ type: 'hanzi', ch: ch });
    });
    if (en.length) {
      try {
        var arr = JSON.parse(localStorage.getItem('words_wrong_v1') || '[]');
        if (!Array.isArray(arr)) arr = [];
        en.forEach(function (w) { if (arr.indexOf(w) < 0) arr.push(w); });
        localStorage.setItem('words_wrong_v1', JSON.stringify(arr));
      } catch (e) { /* 存不了就算了 */ }
    }
    dvNote('已送 ' + dv.wrong.length + ' 条错的：错字进错题本、生词进生词本。');
  }
  function dvStop() {
    dv.on = false;
    dvBtns(false);
    $('#dvProg').textContent = '';
    $('#dvBox').textContent = '';
    dvNote('');
    try { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); } catch (e) { /* 忽略 */ }
  }

  function bind() {
    var ta = $('#rvList');
    ta.value = state.lines;
    ta.addEventListener('input', function () {
      state.lines = ta.value;
      save();
      render();
    });
    var dt = $('#rvStart');
    dt.value = state.start;
    dt.addEventListener('change', function () {
      state.start = dt.value || todayISO();
      save();
      render();
    });
    $('#rvPrint').addEventListener('click', function () { window.print(); });
    $('#rvSync').addEventListener('click', syncWrong);
    $('#rvImport').addEventListener('click', importWrong);
    $('#dvStart').addEventListener('click', dvStart);
    $('#dvRepeat').addEventListener('click', function () { speak(dv.list[dv.i]); });
    $('#dvShow').addEventListener('click', function () {
      var it = dv.list[dv.i];
      $('#dvBox').textContent = it.cue + (it.hint ? '　' + it.hint : '');
    });
    $('#dvOk').addEventListener('click', function () { dvGrade(true); });
    $('#dvNo').addEventListener('click', function () { dvGrade(false); });
    $('#dvStop').addEventListener('click', dvStop);
  }

  function boot() {
    load();
    bind();
    render();
    /* 从错题本「去复习卡排期」过来带 import=1：同步并进词表，省一次点击 */
    if (/[?&]import=1/.test(location.search || '')) {
      syncWrong();
      if (pendingWrong.length) importWrong();
      else renderWrong('错题本是空的，或错字 / 生词都已经在词表里了。');
    }
    /* 从听写等页带 ?words= 过来（一行一个或逗号连）：预铺进词表，
       只加词表里还没有的，不覆盖已有的内容 */
    var wm = /[?&]words=([^&]*)/.exec(location.search || '');
    if (wm) {
      var added = 0;
      try {
        var haveW = {};
        parseList(state.lines).forEach(function (it) { haveW[it.cue] = 1; });
        var addW = [];
        decodeURIComponent(wm[1]).split(/[\n,，、;；]+/).forEach(function (x) {
          x = x.trim();
          if (x && !haveW[x]) { haveW[x] = 1; addW.push(x); }
        });
        if (addW.length) {
          state.lines = (state.lines.trim() ? state.lines.replace(/\s+$/, '') + '\n' : '') +
            addW.join('\n') + '\n';
          save();
          $('#rvList').value = state.lines;
          render();
          added = addW.length;
        }
      } catch (e) { /* 链接不合法就算了，不打断页面 */ }
      renderWrong(added ? '已从链接带进 ' + added + ' 个词，确认词表后排期。' : '链接里没有要新加的词。');
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : this);