/* 学习周报 —— 纯原生 JS：读本机练习记录，汇总成一周报告，可 A4 打印。
   全部用 var / function / IIFE（ES5 写法），无框架、无网络，file:// 也能用。

   数据来源（只读）：
   - assets/stats.js 的 window.Stats：练习题量 / 正确数（kt.stats.v1）
   - 同一文件里的 Stats.topWrong()：本机错题（kt.mistakes.v1）
   - 读读写写工具的本地存储（只读不写回）：
     kt.readwrite.sessions 练习会话 [{ date, bookId, unitNo, total, miss, ts }]
     kt.readwrite.miss     错词     [{ w, py, bookId, unitNo, date }]

   动态文字一律走 textContent，不拼 innerHTML。 */
(function (global) {
  'use strict';

  /* 分工具表的固定顺序；有数据才显示 */
  var TOOLS = [
    { key: 'kousuan', name: '口算', subject: 'math' },
    { key: 'mathfun', name: '趣味数学', subject: 'math' },
    { key: 'phonics', name: '自然拼读', subject: 'en' },
    { key: 'pinyin', name: '拼音', subject: 'zh' },
    { key: 'dictation', name: '听写', subject: 'zh' },
    { key: 'words', name: '单词', subject: 'en' }
  ];

  var TYPE_NAME = { kousuan: '口算', hanzi: '汉字', word: '单词', readwrite: '读读写写' };

  /* 读读写写（readwrite 工具）的存储契约；本页只读，绝不写回 */
  var RW_SESS_KEY = 'kt.readwrite.sessions';
  var RW_MISS_KEY = 'kt.readwrite.miss';
  var WEEK_TITLE = ['本周', '上周'];
  /* 口算 / 趣味数学 / 自然拼读 / 拼音 / 单词（背单词闯关）会自动记成绩；听写等有记录才提「没练」，
     免得每周都提醒不会产生记录的入口。 */
  var TRACKED = { kousuan: 1, mathfun: 1, phonics: 1, pinyin: 1, words: 1 };

  /* ---------------- 日期（本地日历日，避免时区 / 夏令时坑） ---------------- */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function isoDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), da = parseInt(m[3], 10);
    var d = new Date(y, mo - 1, da, 12, 0, 0, 0);
    if (d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== da) return null;
    return d;
  }
  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0);
  }
  function mondayOf(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0);
    return addDays(x, -((x.getDay() + 6) % 7));       /* 周一为一周第一天 */
  }
  /* offset: 0 = 本周，1 = 上周 */
  function weekRange(offset, now) {
    var base = now ? new Date(now.getTime()) : new Date();
    var start = addDays(mondayOf(base), -7 * (offset || 0));
    var end = addDays(start, 6);
    return { from: isoDate(start), to: isoDate(end), start: start, end: end };
  }
  function rangeText(from, to) {
    return from + ' ~ ' + to + ' · 周一至周日';
  }
  function rateOf(ok, total) {
    return total > 0 ? Math.round(ok * 100 / total) : 0;
  }

  /* ---------------- DOM 小工具 ---------------- */
  function byId(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }
  function setText(id, text) {
    var n = byId(id);
    if (n) n.textContent = text;
  }
  function setShown(id, shown) {
    var n = byId(id);
    if (n) n.hidden = !shown;
  }

  /* ---------------- 计算（node 测试也能直接用） ---------------- */
  /* 读 localStorage 里的 JSON 数组；不可用 / 坏了都当空数组，不报错 */
  function lsReadArray(key) {
    var s;
    try { s = global.localStorage || null; } catch (e) { s = null; }
    if (!s) return [];
    var raw;
    try { raw = s.getItem(key); } catch (e) { return []; }
    if (!raw) return [];
    var arr;
    try { arr = JSON.parse(raw); } catch (e) { return []; }
    return Array.isArray(arr) ? arr : [];
  }

  function safeNum(v) {
    var n = Number(v);
    return (isFinite(n) && n > 0) ? Math.floor(n) : 0;
  }

  function emptySummary() {
    return { byTool: [], totalQ: 0, totalOk: 0, rate: 0 };
  }

  /* 一段时间内有练习的自然日 → 最长连续天数（和打卡表的「连续」口径一致） */
  function longestStreak(records, from, to) {
    if (!records || !records.length) return 0;
    var seen = {};
    var i;
    for (i = 0; i < records.length; i++) {
      if (records[i] && records[i].day) seen[records[i].day] = 1;
    }
    var cur = 0, best = 0;
    var d = parseISO(from);
    var end = parseISO(to);
    if (!d || !end) return 0;
    while (d.getTime() <= end.getTime()) {
      var iso = isoDate(d);
      if (seen[iso]) {
        cur++;
        if (cur > best) best = cur;
      } else {
        cur = 0;
      }
      d = addDays(d, 1);
    }
    return best;
  }

  /* 按工具汇总 records；没有记录的工具不出现 */
  function toolRows(records) {
    var rows = [];
    var i, j;
    for (i = 0; i < TOOLS.length; i++) {
      var def = TOOLS[i];
      var total = 0, ok = 0, days = {};
      var found = false;
      for (j = 0; j < records.length; j++) {
        var r = records[j];
        if (!r || r.tool !== def.key) continue;
        found = true;
        total += r.total;
        ok += r.ok;
        if (r.day) days[r.day] = 1;
      }
      if (!found || !total) continue;
      rows.push({
        key: def.key,
        name: def.name,
        total: total,
        ok: ok,
        rate: rateOf(ok, total),
        days: Object.keys(days).length
      });
    }
    return rows;
  }

  function sessionsOf(records) {
    var n = 0;
    for (var i = 0; i < records.length; i++) {
      var x = records[i] && records[i].n;
      n += (typeof x === 'number' && x > 0) ? x : 1;
    }
    return n;
  }

  /* 读读写写一周汇总（from / to 是 'YYYY-MM-DD'，ISO 字符串可直接比大小）：
     练习次数 = 会话条数；覆盖词数 = sum(total)；错词数 = sum(miss)；
     连续练习天数 = 有会话的自然日里的最长连续段（和打卡表口径一致）；
     错词 Top 5 = 周内按词分组计天（错词条目按 w+date 去重，所以 count = 错了几天），
     次数多的在前、同次数先出现的在前。 */
  function rwStats(from, to) {
    var out = { sessions: 0, words: 0, miss: 0, days: 0, streak: 0, wrongs: [] };
    var sess = lsReadArray(RW_SESS_KEY);
    var miss = lsReadArray(RW_MISS_KEY);
    var days = {};
    var i, e;

    for (i = 0; i < sess.length; i++) {
      e = sess[i];
      if (!e || typeof e !== 'object') continue;
      var d = String(e.date == null ? '' : e.date);
      if (!parseISO(d) || d < from || d > to) continue;
      out.sessions++;
      out.words += safeNum(e.total);
      out.miss += safeNum(e.miss);
      days[d] = 1;
    }
    out.days = Object.keys(days).length;

    var dayRecs = [];
    var k;
    for (k in days) {
      if (Object.prototype.hasOwnProperty.call(days, k)) dayRecs.push({ day: k });
    }
    out.streak = longestStreak(dayRecs, from, to);

    var groups = {}, order = [], idx = 0;
    for (i = 0; i < miss.length; i++) {
      e = miss[i];
      if (!e || typeof e !== 'object') continue;
      var md = String(e.date == null ? '' : e.date);
      if (!parseISO(md) || md < from || md > to) continue;
      var w = String(e.w == null ? '' : e.w).replace(/\s+/g, '');
      if (!w) continue;
      var py = String(e.py == null ? '' : e.py).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
      var g = groups[w];
      if (!g) {
        g = groups[w] = { w: w, py: py, count: 0, idx: idx++ };
        order.push(w);
      } else if (!g.py) {
        g.py = py;
      }
      g.count++;
    }
    order.sort(function (a, b) {
      if (groups[b].count !== groups[a].count) return groups[b].count - groups[a].count;
      return groups[a].idx - groups[b].idx;
    });
    for (i = 0; i < order.length && i < 5; i++) {
      var x = groups[order[i]];
      out.wrongs.push({ label: x.w, py: x.py, count: x.count, type: 'readwrite' });
    }
    return out;
  }

  /* 本周建议：返回 [{ text, link? }]，渲染时再拼 DOM */
  function buildAdvice(model) {
    var out = [];
    if (!model || !model.records || !model.records.length) return out;

    var rate = model.summary.rate;
    if (rate < 80) {
      out.push({ text: '本周正确率 ' + rate + '%，还没到 80%：每天多练 10 分钟，先把做错的题重做一遍。' });
    } else if (rate < 90) {
      out.push({ text: '本周正确率 ' + rate + '%，不错；再稳一点就能上 90% 了。' });
    } else {
      out.push({ text: '本周正确率 ' + rate + '%，很稳，保持每天练一点。' });
    }

    var done = {};
    var i;
    for (i = 0; i < model.tools.length; i++) done[model.tools[i].key] = 1;
    var missing = [];
    for (i = 0; i < TOOLS.length; i++) {
      var key = TOOLS[i].key;
      if (done[key]) continue;
      if (TRACKED[key] || (model.ever && model.ever[key])) missing.push(TOOLS[i].name);
    }
    if (missing.length) {
      out.push({ text: '这周还没练' + missing.join('、') + '，有空补一组。' });
    }

    var allWrongs = model.wrongAll || model.wrongs || [];
    if (!allWrongs.length) {
      out.push({ text: '这一周没有错题，继续保持。' });
    } else {
      var link = { href: '../cuoti/', text: '打开错题本' };
      if (model.wrongTotal >= 3) {
        out.push({ text: '错题一共出现 ' + model.wrongTotal + ' 次，有点多，去错题本重练一遍：', link: link });
      } else if (model.wrongTotal > 0) {
        out.push({ text: '有 ' + model.wrongTotal + ' 次错题，练完顺手看一遍：', link: link });
      } else {
        /* 只有读读写写错词、没有错题本记录 */
        out.push({ text: '读读写写错了 ' + ((model.rw && model.rw.miss) || 0) + ' 个词，照着上面的错词列表多写几遍。' });
      }
    }
    return out;
  }

  /* 读数据 + 算成一份可渲染的模型 */
  function compute(offset, now) {
    var range = weekRange(offset, now);
    var S = global.Stats;
    var records = (S && typeof S.records === 'function') ? S.records(range.from, range.to) : [];
    var summary = (S && typeof S.summary === 'function')
      ? S.summary(range.from, range.to) : emptySummary();
    var wrongs = (S && typeof S.topWrong === 'function')
      ? S.topWrong(range.from, range.to, 10) : [];

    /* 以前练过、这周没练的工具也提醒一句；从没记录过的入口不唠叨 */
    var allRecords = (S && typeof S.records === 'function') ? S.records() : records;
    var ever = {};
    for (var j = 0; j < allRecords.length; j++) {
      if (allRecords[j] && allRecords[j].tool) ever[allRecords[j].tool] = 1;
    }

    var wrongTotal = 0;
    for (var i = 0; i < wrongs.length; i++) wrongTotal += wrongs[i].count;

    /* 读读写写单独走自己的存储契约，不进 Stats */
    var rw = rwStats(range.from, range.to);

    var model = {
      offset: offset || 0,
      label: WEEK_TITLE[offset ? 1 : 0],
      from: range.from,
      to: range.to,
      today: isoDate(now ? new Date(now.getTime()) : new Date()),
      records: records,
      summary: summary,
      sessions: sessionsOf(records),
      streak: longestStreak(records, range.from, range.to),
      tools: toolRows(records),
      wrongs: wrongs,
      wrongTotal: wrongTotal,
      ever: ever,
      rw: rw,
      /* 错题 Top 10 后面追加读读写写错词（最多 5 个） */
      wrongAll: wrongs.concat(rw.wrongs)
    };
    model.advice = buildAdvice(model);
    model.empty = records.length === 0 && !rw.sessions && !rw.wrongs.length;
    return model;
  }

  /* ---------------- 渲染 ---------------- */
  function setWeekButtons(offset) {
    var cur = byId('weekCur');
    var prev = byId('weekPrev');
    if (cur) {
      cur.className = offset ? '' : 'on';
      cur.setAttribute('aria-pressed', offset ? 'false' : 'true');
    }
    if (prev) {
      prev.className = offset ? 'on' : '';
      prev.setAttribute('aria-pressed', offset ? 'true' : 'false');
    }
  }

  function renderCards(model) {
    setText('statSessions', String(model.sessions));
    setText('statQuestions', String(model.summary.totalQ));
    setText('statRate', model.summary.totalQ ? model.summary.rate + '%' : '—');
    setText('statStreak', String(model.streak));
  }

  function renderTable(model) {
    var body = byId('toolRows');
    if (!body) return;
    clearNode(body);
    if (!model.tools.length) {
      setShown('toolEmpty', true);
      return;
    }
    setShown('toolEmpty', false);
    for (var i = 0; i < model.tools.length; i++) {
      var t = model.tools[i];
      var tr = el('tr');
      var th = el('th', '', t.name);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', 'num', String(t.total)));
      tr.appendChild(el('td', 'num', t.rate + '%'));
      tr.appendChild(el('td', 'num', t.days + ' 天'));
      body.appendChild(tr);
    }
  }

  function renderRw(model) {
    var body = byId('rwRows');
    if (!body) return;
    clearNode(body);
    var rw = model.rw || { sessions: 0, words: 0, miss: 0, streak: 0 };
    if (!rw.sessions) {
      setShown('rwEmpty', true);
      return;
    }
    setShown('rwEmpty', false);
    var tr = el('tr');
    tr.appendChild(el('td', 'num', String(rw.sessions)));
    tr.appendChild(el('td', 'num', String(rw.words)));
    tr.appendChild(el('td', 'num', String(rw.miss)));
    tr.appendChild(el('td', 'num', rw.streak + ' 天'));
    body.appendChild(tr);
  }

  function renderWrongs(model) {
    var list = byId('wrongList');
    if (!list) return;
    clearNode(list);
    var all = model.wrongAll || model.wrongs || [];
    if (!all.length) {
      setShown('wrongList', false);
      setShown('wrongEmpty', true);
      return;
    }
    setShown('wrongList', true);
    setShown('wrongEmpty', false);
    for (var i = 0; i < all.length; i++) {
      var w = all[i];
      var li = el('li', 'wrong-item');
      /* 读读写写错词带拼音：秋 qiū */
      li.appendChild(el('span', 'wrong-label', w.py ? w.label + ' ' + w.py : w.label));
      li.appendChild(el('span', 'wrong-count', w.count + ' 次'));
      li.appendChild(el('span', 'wrong-type', TYPE_NAME[w.type] || w.type));
      list.appendChild(li);
    }
  }

  function renderAdvice(model) {
    var box = byId('advice');
    if (!box) return;
    clearNode(box);
    for (var i = 0; i < model.advice.length; i++) {
      var line = model.advice[i];
      var p = el('p', 'advice-line');
      p.appendChild(document.createTextNode(line.text));
      if (line.link) {
        var a = el('a', 'advice-link', line.link.text);
        a.setAttribute('href', line.link.href);
        p.appendChild(a);
      }
      box.appendChild(p);
    }
  }

  function render() {
    var offset = state.offset;
    var model = compute(offset, state.now);
    state.model = model;

    setText('weekTitle', model.label);
    setText('rangeLabel', rangeText(model.from, model.to));
    setWeekButtons(offset);
    setText('print', offset ? '打印上周报告' : '打印本周报告');
    setText('printFootDate', model.today);

    if (model.empty) {
      setShown('reportBody', false);
      setShown('emptyState', true);
      setText('emptyTitle', model.label + '还没有练习记录');
      setText('emptyText', '先去练一组口算或自然拼读，回来这里就能看到这一周的进步。');
      setText('status', model.label + ' · 还没有练习记录');
      return;
    }

    setShown('reportBody', true);
    setShown('emptyState', false);
    renderCards(model);
    renderTable(model);
    renderRw(model);
    renderWrongs(model);
    renderAdvice(model);
    setText('status', model.label + ' · ' + model.sessions + ' 次练习 · ' +
      model.summary.totalQ + ' 题 · ' + model.summary.rate + '%');
  }

  /* ---------------- 交互 ---------------- */
  var state = { offset: 0, now: null, model: null, bound: false };

  function selectWeek(offset) {
    if (state.offset === offset) return;
    state.offset = offset;
    state.now = new Date();          /* 切换时按当前时间重新算这一周 */
    render();
  }

  function bind() {
    if (state.bound) return;
    state.bound = true;

    var cur = byId('weekCur');
    if (cur) cur.addEventListener('click', function () { selectWeek(0); });
    var prev = byId('weekPrev');
    if (prev) prev.addEventListener('click', function () { selectWeek(1); });

    var print = byId('print');
    if (print) {
      print.addEventListener('click', function () {
        if (typeof global.print === 'function') global.print();
      });
    }

    if (global.addEventListener) {
      /* 从口算 / 拼读返回（bfcache）时重新读一遍，刚练的马上算进周报 */
      global.addEventListener('pageshow', function (e) {
        if (e && e.persisted) {
          state.now = new Date();
          render();
        }
      });
    }
  }

  function init() {
    bind();
    state.now = new Date();
    render();
  }

  /* node 测试用：不碰 DOM 的部分也导出 */
  var api = {
    TOOLS: TOOLS,
    TYPE_NAME: TYPE_NAME,
    isoDate: isoDate,
    parseISO: parseISO,
    mondayOf: mondayOf,
    weekRange: weekRange,
    rangeText: rangeText,
    longestStreak: longestStreak,
    toolRows: toolRows,
    sessionsOf: sessionsOf,
    rwStats: rwStats,
    buildAdvice: buildAdvice,
    compute: compute,
    render: render,
    init: init
  };
  if (typeof module !== 'undefined' && module && module.exports) module.exports = api;

  if (typeof document !== 'undefined' && document && typeof document.getElementById === 'function') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
