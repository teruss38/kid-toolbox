/* 专注力打卡表 —— 4 周 × 7 天，纯前端、无依赖，打卡记录只存本机 localStorage */
(function () {
  'use strict';

  var STORE_KEY = 'kt.daka.v1';
  var DAY_COUNT = 28;
  var WEEK_COUNT = 4;
  var WEEKDAY = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  var SYMBOL = ['', '✓', '★'];
  var STATE_TEXT = ['未打卡', '✓', '★'];
  var MODE_FILLED = 'filled';
  var MODE_BLANK = 'blank';

  var ITEM_DEFS = [
    { id: 'zuozi', name: '坐姿', on: true },
    { id: 'zhanzi', name: '站姿', on: true },
    { id: 'lianzi', name: '练字', on: true },
    { id: 'yuedu', name: '阅读', on: false },
    { id: 'zaoshui', name: '早睡', on: false },
    { id: 'zhengli', name: '整理书包', on: false }
  ];

  var state = {
    start: '',
    enabled: {},
    names: {},
    mark: {},
    mode: MODE_FILLED
  };
  var restored = false;

  /* ---------------- 小工具 ---------------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function hasKeys(o) {
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) return true;
    return false;
  }
  function setStatus(text) {
    var n = $('status');
    if (n) n.textContent = text;
  }

  /* ---------------- 日期：全部按本地日历日算，用中午避开夏令时 ---------------- */
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), da = parseInt(m[3], 10);
    var d = new Date(y, mo - 1, da, 12, 0, 0, 0);
    if (d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== da) return null;
    return d;
  }
  function isoDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function addDays(d, n) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0);
    x.setDate(x.getDate() + n);
    return x;
  }
  function buildDays(startISO, count) {
    var s = parseISO(startISO);
    if (!s) return [];
    var n = count || DAY_COUNT, out = [], i;
    for (i = 0; i < n; i++) out.push(isoDate(addDays(s, i)));
    return out;
  }
  function buildWeeks(startISO) {
    var days = buildDays(startISO, DAY_COUNT), weeks = [], i;
    for (i = 0; i < WEEK_COUNT; i++) weeks.push(days.slice(i * 7, i * 7 + 7));
    return weeks;
  }
  function weekdayIndex(iso) {
    var d = parseISO(iso);
    return d ? (d.getDay() + 6) % 7 : 0;
  }
  function weekdayOf(iso) { return WEEKDAY[weekdayIndex(iso)]; }
  function weekdayLabels(startISO) {
    var s = parseISO(startISO), first = s ? (s.getDay() + 6) % 7 : 0, out = [], i;
    for (i = 0; i < 7; i++) out.push(WEEKDAY[(first + i) % 7]);
    return out;
  }
  function fmtMD(iso) {
    var d = parseISO(iso);
    return d ? (d.getMonth() + 1) + '/' + d.getDate() : '';
  }
  function fmtRange(a, b) { return fmtMD(a) + '–' + fmtMD(b); }
  function daysBetween(aISO, bISO) {
    var a = parseISO(aISO), b = parseISO(bISO);
    if (!a || !b) return 0;
    var ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((ub - ua) / 86400000);
  }
  function mondayISO(d) { return isoDate(addDays(d, -((d.getDay() + 6) % 7))); }

  /* ---------------- 项目 / 状态 ---------------- */
  function defOf(id) {
    for (var i = 0; i < ITEM_DEFS.length; i++) if (ITEM_DEFS[i].id === id) return ITEM_DEFS[i];
    return null;
  }
  function defaultItems() {
    state.enabled = {};
    ITEM_DEFS.forEach(function (d) { state.enabled[d.id] = !!d.on; });
  }
  function enabledIds() {
    var out = [];
    ITEM_DEFS.forEach(function (d) { if (state.enabled[d.id]) out.push(d.id); });
    return out;
  }
  function displayName(id) {
    var n = state.names[id];
    if (n && n.replace(/\s/g, '')) return n;
    var d = defOf(id);
    return d ? d.name : id;
  }
  function stateOf(id, iso) {
    var m = state.mark[id];
    return m && m[iso] ? m[iso] : 0;
  }
  function setMark(id, iso, v) {
    var m = state.mark[id];
    if (v === 1 || v === 2) {
      if (!m) m = state.mark[id] = {};
      m[iso] = v;
    } else if (m) {
      delete m[iso];
      if (!hasKeys(m)) delete state.mark[id];
    }
  }
  function cycleMark(id, iso) {
    var v = stateOf(id, iso);
    v = v === 0 ? 1 : v === 1 ? 2 : 0;
    setMark(id, iso, v);
    return v;
  }

  /* ---------------- 本周（统计口径） ---------------- */
  function currentWeek() {
    var d = daysBetween(state.start, isoDate(new Date()));
    if (d < 0 || d >= DAY_COUNT) return { idx: 0, inRange: false };
    return { idx: Math.floor(d / 7), inRange: true };
  }
  function weekText(week) { return week.inRange ? '本周' : '第 ' + (week.idx + 1) + ' 周'; }
  function weekDates(idx) {
    var weeks = buildWeeks(state.start);
    return weeks[idx] || weeks[0] || [];
  }

  function itemStats(id, weekIdx) {
    var days = buildDays(state.start, DAY_COUNT);
    var weekDays = weekDates(weekIdx);
    var weekDone = 0, stars = 0, best = 0, cur = 0, total = 0, i, v;
    for (i = 0; i < weekDays.length; i++) {
      v = stateOf(id, weekDays[i]);
      if (v) weekDone++;
    }
    for (i = 0; i < days.length; i++) {
      v = stateOf(id, days[i]);
      if (v) {
        total++;
        cur++;
        if (cur > best) best = cur;
      } else {
        cur = 0;
      }
      if (v === 2) stars++;
    }
    return {
      weekDone: weekDone,
      weekRate: weekDays.length ? Math.round(weekDone * 100 / weekDays.length) : 0,
      streak: best,
      stars: stars,
      total: total
    };
  }

  function weekLabelParts(week) {
    var days = weekDates(week.idx);
    return weekText(week) + '（' + fmtRange(days[0], days[days.length - 1]) + '）';
  }

  /* ---------------- 本机存储 ---------------- */
  function save() {
    var data = { start: state.start, items: [], mark: state.mark };
    enabledIds().forEach(function (id) {
      data.items.push({ id: id, name: displayName(id) });
    });
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { }
  }

  function restore() {
    var raw = null;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) { return false; }
    if (!raw) return false;
    var data = null;
    try { data = JSON.parse(raw); } catch (e) { return false; }
    if (!data || typeof data !== 'object') return false;

    var s = parseISO(data.start);
    if (s) state.start = isoDate(s);

    var seen = {};
    var items = data.items;
    if (items && items.length) {
      state.enabled = {};
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || !defOf(it.id) || seen[it.id]) continue;
        seen[it.id] = true;
        state.enabled[it.id] = true;
        if (typeof it.name === 'string' && it.name.replace(/\s/g, '')) {
          state.names[it.id] = it.name.trim().slice(0, 8);
        }
      }
    }
    if (!enabledIds().length) defaultItems();

    if (data.mark && typeof data.mark === 'object') {
      Object.keys(data.mark).forEach(function (id) {
        if (!defOf(id)) return;
        var src = data.mark[id];
        if (!src || typeof src !== 'object') return;
        var dst = {};
        Object.keys(src).forEach(function (iso) {
          if (!parseISO(iso)) return;
          if (src[iso] === 1 || src[iso] === 2) dst[iso] = src[iso];
        });
        if (hasKeys(dst)) state.mark[id] = dst;
      });
    }
    return true;
  }

  /* ---------------- URL 参数：只分享开始日期和项目 ---------------- */
  function queryParams() {
    var out = {};
    var s = (typeof location !== 'undefined' ? location.search : '').replace(/^\?/, '');
    if (!s) return out;
    s.split('&').forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf('=');
      var k = i < 0 ? pair : pair.slice(0, i);
      var v = i < 0 ? '' : pair.slice(i + 1);
      try {
        k = decodeURIComponent(k.replace(/\+/g, ' '));
        v = decodeURIComponent(v.replace(/\+/g, ' '));
      } catch (e) { }
      out[k] = v;
    });
    return out;
  }
  function applyQuery() {
    var q = queryParams();
    var d = parseISO(q.start);
    if (d) state.start = isoDate(d);
    if (q.items != null) {
      var seen = {}, valid = [];
      q.items.split(',').forEach(function (raw) {
        var id = raw.replace(/\s/g, '');
        if (defOf(id) && !seen[id]) { seen[id] = true; valid.push(id); }
      });
      if (valid.length) {
        ITEM_DEFS.forEach(function (def) { state.enabled[def.id] = false; });
        valid.forEach(function (id) { state.enabled[id] = true; });
      }
    }
  }
  function shareURL() {
    var base = location.href.split('#')[0].split('?')[0];
    return base + '?start=' + state.start + '&items=' + enabledIds().join(',');
  }
  function writeURL() {
    var q = '?start=' + state.start + '&items=' + enabledIds().join(',');
    try { history.replaceState(null, '', location.pathname + q + (location.hash || '')); } catch (e) { }
  }

  /* ---------------- 页面：一个项目一张 A4 ---------------- */
  function cellLabel(id, iso, rowIdx, v, blank) {
    var base = '第 ' + (rowIdx + 1) + ' 周 ' + weekdayOf(iso) + ' ' + displayName(id) + ' 打卡';
    if (blank) return base + '，空白表预览，点按切换为已填状态';
    return base + '，当前' + (v ? STATE_TEXT[v] : '未打卡');
  }

  function paintCell(btn, id, iso) {
    var v = stateOf(id, iso);
    var rowIdx = (parseInt(btn.getAttribute('data-week'), 10) || 1) - 1;
    var blank = state.mode === MODE_BLANK;
    var mk = btn.querySelector('.mk');
    if (mk) mk.textContent = blank ? '' : SYMBOL[v];
    btn.className = 'cell' + (!blank && v ? ' s' + v : '');
    btn.setAttribute('aria-label', cellLabel(id, iso, rowIdx, v, blank));
  }

  function buildCell(id, iso, weekIdx) {
    var btn = el('button', 'cell');
    btn.type = 'button';
    btn.setAttribute('data-item', id);
    btn.setAttribute('data-date', iso);
    btn.setAttribute('data-week', String(weekIdx + 1));
    var d = el('span', 'd', fmtMD(iso));
    d.setAttribute('aria-hidden', 'true');
    var mk = el('span', 'mk');
    mk.setAttribute('aria-hidden', 'true');
    btn.appendChild(d);
    btn.appendChild(mk);
    paintCell(btn, id, iso);
    return btn;
  }

  function statLine(id) {
    var week = currentWeek();
    var s = itemStats(id, week.idx);
    if (state.mode === MODE_BLANK) {
      return weekLabelParts(week) + ' __/7 · 连续 __ 天 · ★ __';
    }
    return weekLabelParts(week) + ' ' + s.weekDone + '/7（' + s.weekRate + '%）· 连续 ' + s.streak + ' 天 · ★ ' + s.stars;
  }

  function buildLegend() {
    var box = el('div', 'legend');
    box.appendChild(el('span', '', '空 = 还没做到'));
    var ok = el('span');
    ok.appendChild(el('b', 'ok', '✓'));
    ok.appendChild(document.createTextNode(' 当天做到'));
    box.appendChild(ok);
    var st = el('span');
    st.appendChild(el('b', 'st', '★'));
    st.appendChild(document.createTextNode(' 坚持一周（家长给）'));
    box.appendChild(st);
    box.appendChild(el('span', '', '✓ 和 ★ 都算完成 · 连续 = 表内最长的一串'));
    return box;
  }

  function buildNotes() {
    var box = el('div', 'notes');
    box.appendChild(el('p', 'nt', '这周想说的话 / 家长签名'));
    var lines = el('div', 'nlines');
    for (var i = 0; i < 3; i++) lines.appendChild(el('i'));
    box.appendChild(lines);
    return box;
  }

  function buildGoal() {
    var g = el('div', 'goal');
    g.appendChild(el('span', 'glabel', '本周目标'));
    g.appendChild(el('span', 'blank'));
    g.appendChild(el('span', 'glabel', '奖励'));
    g.appendChild(el('span', 'blank'));
    return g;
  }

  function buildPage(id, pageIdx, total) {
    var weeks = buildWeeks(state.start);
    var labels = weekdayLabels(state.start);
    var page = el('article', 'page');
    page.setAttribute('data-page-item', id);

    var head = el('div', 'page-head');
    var left = el('div');
    left.appendChild(el('h2', 'p-title', displayName(id)));
    left.appendChild(el('p', 'p-sub', '4 周 · ' + fmtRange(weeks[0][0], weeks[3][6])));
    var stat = el('div', 'pstat', statLine(id));
    head.appendChild(left);
    head.appendChild(stat);
    page.appendChild(head);

    var wrap = el('div', 'tablewrap');
    var table = el('table', 'daka');
    table.setAttribute('aria-label', displayName(id) + ' 4 周打卡表');
    table.appendChild(el('caption', 'sr-only',
      displayName(id) + '：4 周打卡表，每一行是一周，每一列是星期几，格子里是日期。'));

    var thead = el('thead');
    var trh = el('tr');
    var th0 = el('th', 'wk', '周次');
    th0.setAttribute('scope', 'col');
    trh.appendChild(th0);
    labels.forEach(function (label) {
      var th = el('th', '', label);
      th.setAttribute('scope', 'col');
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    table.appendChild(thead);

    var tbody = el('tbody');
    weeks.forEach(function (week, wi) {
      var row = el('tr');
      var rh = el('th', 'wkrow');
      rh.setAttribute('scope', 'row');
      rh.appendChild(el('span', 'wkname', '第 ' + (wi + 1) + ' 周'));
      var wr = el('span', 'wkrange', fmtRange(week[0], week[6]));
      /* 日期串宽度随周次浮动（11/30–12/6 最宽），15mm 列里 7pt 会压出框线；
         收到 6.6pt（与打印样式同档）保证墨迹留在格内。 */
      wr.style.fontSize = '6.6pt';
      rh.appendChild(wr);
      row.appendChild(rh);
      week.forEach(function (iso) {
        var td = el('td');
        td.appendChild(buildCell(id, iso, wi));
        row.appendChild(td);
      });
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    page.appendChild(wrap);

    page.appendChild(buildLegend());
    page.appendChild(buildNotes());
    page.appendChild(buildGoal());

    var foot = el('div', 'page-foot');
    foot.appendChild(el('span', '', '专注力打卡表'));
    foot.appendChild(el('span', '', '第 ' + (pageIdx + 1) + ' / ' + total + ' 页'));
    page.appendChild(foot);
    return page;
  }

  function renderSummary() {
    var ids = enabledIds();
    var main = $('sumMain');
    var box = $('sumItems');
    var bar = $('sumBar');
    if (!main || !box) return;
    clear(main);
    clear(box);
    if (!ids.length) {
      main.textContent = '还没有勾选项目。';
      if (bar) bar.style.width = '0%';
      return;
    }

    var week = currentWeek();
    var done = 0, stars = 0, best = 0;
    var rows = [];
    ids.forEach(function (id) {
      var s = itemStats(id, week.idx);
      done += s.weekDone;
      stars += s.stars;
      if (s.streak > best) best = s.streak;
      rows.push({ id: id, s: s });
    });
    var need = ids.length * 7;
    var rate = need ? Math.round(done * 100 / need) : 0;

    main.appendChild(document.createTextNode(weekLabelParts(week) + ' · '));
    main.appendChild(el('b', '', done + '/' + need));
    main.appendChild(document.createTextNode(' 完成 ' + rate + '% · '));
    main.appendChild(el('b', '', '★ ' + stars));
    main.appendChild(document.createTextNode(' · 连续 ' + best + ' 天'));

    if (bar) bar.style.width = rate + '%';

    rows.forEach(function (x) {
      var chip = el('span', 'sum-chip');
      chip.appendChild(el('b', '', displayName(x.id)));
      chip.appendChild(document.createTextNode(' ' + x.s.weekDone + '/7 · ★ ' + x.s.stars));
      box.appendChild(chip);
    });
  }

  function renderPages() {
    var preview = $('preview');
    if (!preview) return;
    clear(preview);
    var ids = enabledIds();
    if (!ids.length) {
      preview.appendChild(el('p', 'empty', '至少勾选一个项目，才会生成打卡表。'));
    } else {
      ids.forEach(function (id, i) { preview.appendChild(buildPage(id, i, ids.length)); });
    }
    renderSummary();
    var count = $('pageCount');
    if (count) count.textContent = '共 ' + ids.length + ' 页 · 预览 = 打印';
    var note = $('stageNote');
    if (note) {
      note.textContent = state.mode === MODE_BLANK
        ? '空白表预览：点格子会自动切回已填状态。'
        : '点格子即保存；一张表一个项目。';
    }
  }

  function refreshStats() {
    renderSummary();
    var pages = $('preview').querySelectorAll('.page');
    Array.prototype.forEach.call(pages, function (page) {
      var id = page.getAttribute('data-page-item');
      var node = page.querySelector('.pstat');
      if (id && node) node.textContent = statLine(id);
    });
  }

  function findCell(id, iso) {
    var cells = $('preview').querySelectorAll('button.cell');
    for (var i = 0; i < cells.length; i++) {
      if (cells[i].getAttribute('data-item') === id && cells[i].getAttribute('data-date') === iso) return cells[i];
    }
    return null;
  }

  /* ---------------- 面板 ---------------- */
  function buildItems() {
    var box = $('items');
    if (!box) return;
    clear(box);
    ITEM_DEFS.forEach(function (def) {
      var row = el('div', 'item');
      row.setAttribute('data-item', def.id);

      var label = el('label', 'pick');
      var cb = el('input');
      cb.type = 'checkbox';
      cb.id = 'chk_' + def.id;
      cb.checked = !!state.enabled[def.id];
      var nm = el('span', 'nm', displayName(def.id));
      label.appendChild(cb);
      label.appendChild(nm);

      var input = el('input', 'rename');
      input.type = 'text';
      input.setAttribute('maxlength', '8');
      input.value = displayName(def.id);
      input.setAttribute('data-id', def.id);
      input.setAttribute('aria-label', displayName(def.id) + ' 的名称，最多 8 个字');

      row.appendChild(label);
      row.appendChild(input);
      box.appendChild(row);

      cb.addEventListener('change', function () {
        if (this.checked) {
          state.enabled[def.id] = true;
        } else {
          if (enabledIds().length <= 1) {
            this.checked = true;
            setStatus('至少留一个项目');
            return;
          }
          state.enabled[def.id] = false;
        }
        save();
        writeURL();
        renderPages();
        setStatus('已保存 · ' + enabledIds().length + ' 页');
      });

      input.addEventListener('input', function () {
        var v = this.value.slice(0, 8);
        if (this.value !== v) this.value = v;
        state.names[def.id] = v;
        nm.textContent = displayName(def.id);
        this.setAttribute('aria-label', displayName(def.id) + ' 的名称，最多 8 个字');
        save();
        renderPages();
      });

      input.addEventListener('blur', function () {
        var v = this.value.replace(/\s+/g, ' ').trim().slice(0, 8);
        if (!v) v = def.name;
        this.value = v;
        state.names[def.id] = v;
        nm.textContent = displayName(def.id);
        this.setAttribute('aria-label', displayName(def.id) + ' 的名称，最多 8 个字');
        save();
        renderPages();
      });
    });
  }

  function syncPanel() {
    var date = $('startDate');
    if (date) date.value = state.start;
    var filled = $('printFilled');
    var blank = $('printBlank');
    if (filled) filled.checked = state.mode === MODE_FILLED;
    if (blank) blank.checked = state.mode === MODE_BLANK;
    ITEM_DEFS.forEach(function (def) {
      var cb = $('chk_' + def.id);
      if (cb) cb.checked = !!state.enabled[def.id];
      var input = document.querySelector('#items .rename[data-id="' + def.id + '"]');
      if (input) input.value = displayName(def.id);
    });
  }

  /* ---------------- 交互 ---------------- */
  function setMode(mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    var filled = $('printFilled');
    var blank = $('printBlank');
    if (filled) filled.checked = mode === MODE_FILLED;
    if (blank) blank.checked = mode === MODE_BLANK;
    renderPages();
    setStatus(mode === MODE_BLANK ? '空白表预览 · 共 ' + enabledIds().length + ' 页'
      : '已填状态预览 · 共 ' + enabledIds().length + ' 页');
  }

  function resetWeek() {
    var week = currentWeek();
    var days = weekDates(week.idx);
    var hasAny = false, i;
    Object.keys(state.mark).forEach(function (id) {
      for (i = 0; i < days.length; i++) {
        if (state.mark[id] && state.mark[id][days[i]]) hasAny = true;
      }
    });
    if (!hasAny) {
      setStatus(weekText(week) + '还没有打卡记录');
      return;
    }
    var sure = window.confirm('清空' + weekText(week) + '（' + fmtRange(days[0], days[6]) + '）所有项目的打卡记录？');
    if (!sure) { setStatus('没有清空'); return; }
    Object.keys(state.mark).forEach(function (id) {
      for (var j = 0; j < days.length; j++) {
        if (state.mark[id]) delete state.mark[id][days[j]];
      }
      if (state.mark[id] && !hasKeys(state.mark[id])) delete state.mark[id];
    });
    save();
    renderPages();
    setStatus('已清空' + weekText(week));
  }

  function copyLink() {
    var url = shareURL();
    var btn = this;
    function fallback() { window.prompt('复制这个链接：', url); }
    function done() {
      btn.textContent = '✓ 已复制';
      setStatus('分享链接已复制（不含打卡记录）');
      setTimeout(function () { btn.textContent = '复制分享链接'; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else {
      fallback();
    }
  }

  function onPreviewClick(ev) {
    var node = ev.target;
    while (node && node !== this && node.tagName !== 'BUTTON') node = node.parentNode;
    if (!node || node.tagName !== 'BUTTON' || !node.getAttribute('data-item')) return;
    var id = node.getAttribute('data-item');
    var iso = node.getAttribute('data-date');
    if (!id || !iso) return;

    var wasBlank = state.mode === MODE_BLANK;
    if (wasBlank) {
      state.mode = MODE_FILLED;
      var filled = $('printFilled');
      if (filled) filled.checked = true;
      renderPages();
      var again = findCell(id, iso);
      if (again) again.focus();
      setStatus('已切回已填状态 · ' + enabledIds().length + ' 页');
      return;
    }
    cycleMark(id, iso);
    save();
    paintCell(node, id, iso);
    refreshStats();
    setStatus('已保存 · ' + enabledIds().length + ' 页');
  }

  function bind() {
    var status = $('status');
    if (status) {
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
    }

    var date = $('startDate');
    if (date) {
      date.addEventListener('change', function () {
        var d = parseISO(this.value);
        if (!d) {
          this.value = state.start;
          setStatus('日期格式不对，已还原');
          return;
        }
        state.start = isoDate(d);
        save();
        writeURL();
        renderPages();
        setStatus('开始日期已改 · ' + enabledIds().length + ' 页');
      });
    }

    var reset = $('reset');
    if (reset) reset.addEventListener('click', resetWeek);
    var print = $('print');
    if (print) print.addEventListener('click', function () { window.print(); });
    var filled = $('printFilled');
    if (filled) filled.addEventListener('change', function () { if (this.checked) setMode(MODE_FILLED); });
    var blank = $('printBlank');
    if (blank) blank.addEventListener('change', function () { if (this.checked) setMode(MODE_BLANK); });
    var copy = $('copy');
    if (copy) copy.addEventListener('click', copyLink);
    var preview = $('preview');
    if (preview) preview.addEventListener('click', onPreviewClick);
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    state.start = mondayISO(new Date());
    ITEM_DEFS.forEach(function (def) { state.names[def.id] = def.name; });
    defaultItems();

    restored = restore();
    applyQuery();
    if (!enabledIds().length) defaultItems();
    if (!parseISO(state.start)) state.start = mondayISO(new Date());

    bind();
    buildItems();
    syncPanel();
    renderPages();
    save();
    writeURL();
    setStatus((restored ? '已恢复本机记录' : '自动保存在本机') + ' · ' + enabledIds().length + ' 页');
  }

  /* 给 node 日期测试留一个纯函数出口；浏览器里也能用控制台查。 */
  if (typeof window !== 'undefined') {
    window.DAKA = {
      buildDays: buildDays,
      buildWeeks: buildWeeks,
      weekdayLabels: weekdayLabels,
      parseISO: parseISO,
      isoDate: isoDate,
      addDays: addDays,
      daysBetween: daysBetween,
      mondayISO: mondayISO,
      weekIndex: function (startISO, dayISO) {
        var d = daysBetween(startISO, dayISO);
        return d >= 0 && d < DAY_COUNT ? Math.floor(d / 7) : 0;
      }
    };
  }

  if (typeof document !== 'undefined') init();
})();
