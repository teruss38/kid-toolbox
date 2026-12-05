/* 课程表 / 作息表 —— 纯原生 JS：无框架、无网络请求，双击 file:// 也能用。
   全部用 var / function / IIFE（ES5 写法）。用户输入一律进 textContent 或 input.value。 */
(function () {
  'use strict';

  var STORE_KEY = 'kt.kebiao.v1';
  var MAX_ROWS = 20;
  var DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  /* 版式常量：与 style.css 的打印尺寸一一对应（单位 mm）。
     课程表：A4 横版可打印区约 277×190；页眉 16 + 上间隙 3 + 表格 160 + 下间隙 4 + 页脚 6 = 189。
     表格 160 里含表头 8、午休 6，剩下 146 分给 6/7/8 节课。 */
  var KB_LAYOUT = {
    printableHeight: 190,
    pageHead: 16,
    tableTop: 3,
    table: 160,
    tableBottom: 4,
    pageFoot: 6,
    tableHead: 8,
    lunch: 6
  };

  /* 作息表：A4 竖版可打印区约 190×277，表格最多 246 高，留 2mm 安全余量。 */
  var ZX_LAYOUT = {
    printableHeight: 277,
    pageHead: 16,
    tableTop: 3,
    tableMax: 246,
    tableBottom: 4,
    pageFoot: 6,
    tableHead: 8,
    maxRow: 28
  };

  var DEFAULT_ROWS = [
    { time: '06:50', item: '起床', note: '' },
    { time: '07:20', item: '早饭', note: '' },
    { time: '07:45', item: '上学', note: '' },
    { time: '16:30', item: '放学', note: '' },
    { time: '17:00', item: '作业', note: '' },
    { time: '18:30', item: '阅读', note: '' },
    { time: '20:30', item: '洗漱', note: '' },
    { time: '21:00', item: '睡觉', note: '' }
  ];

  function round3(n) { return Math.round(n * 1000) / 1000; }

  function kbLayout(periods) {
    var p = parseInt(periods, 10);
    if (p !== 6 && p !== 7 && p !== 8) p = 8;
    var lesson = (KB_LAYOUT.table - KB_LAYOUT.tableHead - KB_LAYOUT.lunch) / p;
    var table = KB_LAYOUT.tableHead + KB_LAYOUT.lunch + lesson * p;
    var total = KB_LAYOUT.pageHead + KB_LAYOUT.tableTop + table + KB_LAYOUT.tableBottom + KB_LAYOUT.pageFoot;
    return {
      periods: p,
      lesson: round3(lesson),
      table: round3(table),
      total: round3(total),
      spare: round3(KB_LAYOUT.printableHeight - total)
    };
  }

  function zxLayout(count) {
    var n = parseInt(count, 10);
    if (isNaN(n) || n < 0) n = 0;
    if (n > MAX_ROWS) n = MAX_ROWS;
    var row = n ? Math.min(ZX_LAYOUT.maxRow, (ZX_LAYOUT.tableMax - ZX_LAYOUT.tableHead) / n) : 0;
    var table = ZX_LAYOUT.tableHead + row * n;
    var total = ZX_LAYOUT.pageHead + ZX_LAYOUT.tableTop + table + ZX_LAYOUT.tableBottom + ZX_LAYOUT.pageFoot;
    return {
      rows: n,
      row: round3(row),
      table: round3(table),
      total: round3(total),
      spare: round3(ZX_LAYOUT.printableHeight - total)
    };
  }

  /* node 校验时可以 require 这个文件拿到和页面完全相同的版式函数。 */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) {
      module.exports = {
        kbLayout: kbLayout,
        zxLayout: zxLayout,
        KB_LAYOUT: KB_LAYOUT,
        ZX_LAYOUT: ZX_LAYOUT,
        MAX_ROWS: MAX_ROWS
      };
    }
    return;
  }

  /* ---------------- 小工具 ---------------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }
  function hasClass(node, cls) {
    return (' ' + node.className + ' ').indexOf(' ' + cls + ' ') >= 0;
  }
  function addClass(node, cls) {
    if (!hasClass(node, cls)) node.className += (node.className ? ' ' : '') + cls;
  }
  function removeClass(node, cls) {
    var out = (' ' + node.className + ' ').replace(' ' + cls + ' ', ' ');
    node.className = out.replace(/^\s+|\s+$/g, '');
  }
  function cleanLine(v, max) {
    var s = (v == null ? '' : String(v));
    s = s.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (max && s.length > max) s = s.slice(0, max);
    return s;
  }
  function setStatus(text) {
    if (dom.status) dom.status.textContent = text;
  }

  /* ---------------- 状态 ---------------- */
  var SUBJECTS = ['语文', '数学', '英语', '体育', '美术', '音乐', '科学', '道法', '劳动', '班会', '自习'];
  var META_FIELDS = [
    { key: 'school', label: '学校', id: 'metaSchool', max: 16 },
    { key: 'cls', label: '班级', id: 'metaClass', max: 12 },
    { key: 'name', label: '姓名', id: 'metaName', max: 10 },
    { key: 'term', label: '学期', id: 'metaTerm', max: 20 }
  ];
  var META_BY_KEY = {};
  META_FIELDS.forEach(function (f) { META_BY_KEY[f.key] = f; });

  function blankCells() {
    var cells = [], d, p, row;
    for (d = 0; d < 7; d++) {
      row = [];
      for (p = 0; p < 8; p++) row.push('');
      cells.push(row);
    }
    return cells;
  }
  function defaultRows() {
    return DEFAULT_ROWS.map(function (r) {
      return { time: r.time, item: r.item, note: r.note };
    });
  }

  var state = {
    mode: 'kb',
    meta: { school: '', cls: '', name: '', term: '' },
    kb: { periods: 8, weekend: false, cells: blankCells() },
    zx: { rows: defaultRows() }
  };

  var dom = {};
  var pickerCtx = null;
  var statusTimer = null;
  var fitTimer = null;
  var storageOK = true;

  /* ---------------- URL：?mode=kb|zx ---------------- */
  function readModeFromURL() {
    var raw = (typeof location !== 'undefined' && location.search) ? location.search : '';
    raw = raw.replace(/^\?/, '');
    var parts = raw ? raw.split('&') : [], i, pair, key, val;
    for (i = 0; i < parts.length; i++) {
      pair = parts[i];
      if (!pair) continue;
      var at = pair.indexOf('=');
      key = at < 0 ? pair : pair.slice(0, at);
      val = at < 0 ? '' : pair.slice(at + 1);
      try {
        key = decodeURIComponent(key.replace(/\+/g, ' '));
        val = decodeURIComponent(val.replace(/\+/g, ' '));
      } catch (e) { /* 坏参数就按默认 kb */ }
      if (key === 'mode' && (val === 'kb' || val === 'zx')) return val;
    }
    return 'kb';
  }

  function writeModeURL() {
    if (typeof location === 'undefined') return;
    var base = location.href.split('#')[0].split('?')[0];
    var url = base + '?mode=' + state.mode + (location.hash || '');
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', url);
      }
    } catch (e) { /* file:// 下个别浏览器不让改地址栏，工具照常能用 */ }
  }

  /* ---------------- localStorage ---------------- */
  function snapshot() {
    return {
      v: 1,
      meta: {
        school: state.meta.school,
        cls: state.meta.cls,
        name: state.meta.name,
        term: state.meta.term
      },
      kb: {
        periods: state.kb.periods,
        weekend: state.kb.weekend,
        cells: state.kb.cells
      },
      zx: { rows: state.zx.rows }
    };
  }

  function scheduleSaveStatus() {
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
      statusTimer = null;
      setStatus(storageOK ? '已自动保存' : '本地保存不可用，数据只在当前页面');
    }, 450);
  }

  function save(quiet) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(snapshot()));
      storageOK = true;
    } catch (e) {
      storageOK = false;
    }
    if (!quiet) scheduleSaveStatus();
  }

  function restore() {
    var raw = null;
    try {
      raw = window.localStorage.getItem(STORE_KEY);
    } catch (e) {
      storageOK = false;
      return false;
    }
    if (!raw) return false;

    var data = null;
    try { data = JSON.parse(raw); } catch (e) { return false; }
    if (!data || typeof data !== 'object') return false;

    var i, d, p;
    if (data.meta && typeof data.meta === 'object') {
      for (i = 0; i < META_FIELDS.length; i++) {
        var f = META_FIELDS[i];
        state.meta[f.key] = cleanLine(data.meta[f.key], f.max);
      }
    }

    if (data.kb && typeof data.kb === 'object') {
      var per = parseInt(data.kb.periods, 10);
      if (per === 6 || per === 7 || per === 8) state.kb.periods = per;
      state.kb.weekend = data.kb.weekend === true;
      if (Array.isArray(data.kb.cells)) {
        for (d = 0; d < 7; d++) {
          var srcRow = data.kb.cells[d];
          if (!Array.isArray(srcRow)) continue;
          for (p = 0; p < 8; p++) {
            if (typeof srcRow[p] === 'string') {
              state.kb.cells[d][p] = cleanLine(srcRow[p], 8);
            }
          }
        }
      }
    }

    if (data.zx && Array.isArray(data.zx.rows)) {
      var rows = [];
      for (i = 0; i < data.zx.rows.length && rows.length < MAX_ROWS; i++) {
        var src = data.zx.rows[i] || {};
        rows.push({
          time: cleanLine(src.time, 5),
          item: cleanLine(src.item, 16),
          note: cleanLine(src.note, 30)
        });
      }
      state.zx.rows = rows;
    }
    return true;
  }

  /* ---------------- 页面抬头 ---------------- */
  function setMetaNode(node, value) {
    node.textContent = value || '\u00a0';
    if (value) removeClass(node, 'is-empty');
    else addClass(node, 'is-empty');
  }

  function buildMetaItem(fieldKey) {
    var f = META_BY_KEY[fieldKey];
    var item = el('span', 'meta-item');
    item.appendChild(el('span', 'meta-label', f.label + '：'));
    var val = el('span', 'meta-val m-' + f.key);
    setMetaNode(val, state.meta[f.key]);
    item.appendChild(val);
    return item;
  }

  function buildPageHead(title) {
    var head = el('header', 'page-head');
    var top = el('div', 'ph-top');
    top.appendChild(el('h2', 'p-title', title));

    var term = el('p', 'p-term');
    term.appendChild(el('span', 'meta-label', '学期：'));
    var termVal = el('span', 'meta-val m-term');
    setMetaNode(termVal, state.meta.term);
    term.appendChild(termVal);
    top.appendChild(term);
    head.appendChild(top);

    var meta = el('p', 'p-meta');
    meta.appendChild(buildMetaItem('school'));
    meta.appendChild(buildMetaItem('cls'));
    meta.appendChild(buildMetaItem('name'));
    head.appendChild(meta);
    return head;
  }

  function refreshPageMeta() {
    if (!dom.preview) return;
    META_FIELDS.forEach(function (f) {
      var nodes = dom.preview.querySelectorAll('.meta-val.m-' + f.key);
      for (var i = 0; i < nodes.length; i++) setMetaNode(nodes[i], state.meta[f.key]);
    });
  }

  function buildPageFoot(title) {
    var foot = el('footer', 'page-foot');
    foot.appendChild(el('span', 'page-num', title + ' · 第 1 页 / 共 1 页'));
    return foot;
  }

  function buildPage(kind, title) {
    var page = el('article', 'page ' + kind);
    page.setAttribute('aria-label', title + '打印预览');
    page.appendChild(buildPageHead(title));
    return page;
  }

  /* ---------------- 课程表预览 ---------------- */
  function cellAriaText(day, period, val) {
    return DAYS[day] + ' 第 ' + (period + 1) + ' 节，' +
      (val ? '科目：' + val : '空') + '，点按选择科目';
  }

  function buildKbCell(day, period) {
    var val = state.kb.cells[day][period] || '';
    var btn = el('button', 'kb-cell' + (val ? ' filled' : ''));
    btn.type = 'button';
    btn.setAttribute('data-day', String(day));
    btn.setAttribute('data-period', String(period));
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');

    var lab = el('span', 'sr-only', cellAriaText(day, period, val));
    var sub = el('span', 'kb-sub', val);
    sub.setAttribute('aria-hidden', 'true');
    btn.appendChild(lab);
    btn.appendChild(sub);
    return btn;
  }

  function updateKbCell(btn, day, period, val) {
    var lab = btn.querySelector('.sr-only');
    var sub = btn.querySelector('.kb-sub');
    if (lab) lab.textContent = cellAriaText(day, period, val);
    if (sub) sub.textContent = val;
    if (val) addClass(btn, 'filled');
    else removeClass(btn, 'filled');
  }

  function buildLunchRow(dayCount) {
    var tr = el('tr', 'lunch');
    var th = el('th', 'lunch-cell', '午休');
    th.setAttribute('scope', 'rowgroup');
    th.setAttribute('colspan', String(dayCount + 1));
    tr.appendChild(th);
    return tr;
  }

  function renderKbPage() {
    if (!dom.preview) return;
    clearNode(dom.preview);

    var periodCount = state.kb.periods;
    var dayCount = state.kb.weekend ? 7 : 5;
    var layout = kbLayout(periodCount);
    var page = buildPage('land', '课程表');

    var wrap = el('div', 'tablewrap kb-wrap');
    var table = el('table', 'paper-table kb-table');
    table.appendChild(el('caption', 'sr-only',
      '课程表：' + (dayCount === 7 ? '周一到周日' : '周一到周五') +
      '，每天 ' + periodCount + ' 节课，上午四节、午休、下午 ' + (periodCount - 4) + ' 节。'));

    var thead = el('thead');
    var headRow = el('tr');
    var corner = el('th', 'period-col', '节次');
    corner.setAttribute('scope', 'col');
    headRow.appendChild(corner);
    for (var d = 0; d < dayCount; d++) {
      var th = el('th', '', DAYS[d]);
      th.setAttribute('scope', 'col');
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = el('tbody');
    for (var p = 0; p < periodCount; p++) {
      if (p === 4) tbody.appendChild(buildLunchRow(dayCount));

      var tr = el('tr', 'lesson-row');
      tr.style.height = layout.lesson.toFixed(3) + 'mm';

      var rowHead = el('th', 'period-head');
      rowHead.setAttribute('scope', 'row');
      rowHead.appendChild(el('span', 'period-no', '第 ' + (p + 1) + ' 节'));
      if (p === 0) rowHead.appendChild(el('span', 'period-half', '上午'));
      if (p === 4) rowHead.appendChild(el('span', 'period-half', '下午'));
      tr.appendChild(rowHead);

      for (var day = 0; day < dayCount; day++) {
        var td = el('td', 'kb-td');
        td.appendChild(buildKbCell(day, p));
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    wrap.appendChild(table);
    page.appendChild(wrap);
    page.appendChild(buildPageFoot('课程表'));
    dom.preview.appendChild(page);

    updateStageNote();
    fitPreview();
  }

  /* ---------------- 作息表预览 ---------------- */
  function renderZxPage() {
    if (!dom.preview) return;
    clearNode(dom.preview);

    var layout = zxLayout(state.zx.rows.length);
    var page = buildPage('port', '作息表');

    var wrap = el('div', 'tablewrap zx-wrap');
    var table = el('table', 'paper-table zx-table');
    table.appendChild(el('caption', 'sr-only',
      '作息表：共 ' + state.zx.rows.length + ' 行，列出时间、事项、备注和完成打钩格。'));

    var cg = el('colgroup');
    cg.appendChild(el('col', 'col-time'));
    cg.appendChild(el('col', 'col-item'));
    cg.appendChild(el('col', 'col-note'));
    cg.appendChild(el('col', 'col-done'));
    table.appendChild(cg);

    var thead = el('thead');
    var headRow = el('tr');
    var heads = [
      ['时间', 'c-time'],
      ['事项', 'c-item'],
      ['备注', 'c-note'],
      ['完成', 'c-done']
    ];
    heads.forEach(function (h) {
      var th = el('th', h[1], h[0]);
      th.setAttribute('scope', 'col');
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = el('tbody');
    state.zx.rows.forEach(function (row, idx) {
      var tr = el('tr');
      tr.setAttribute('data-row', String(idx));
      if (layout.row > 0) tr.style.height = layout.row.toFixed(3) + 'mm';

      var th = el('th', 'c-time', row.time || '');
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', 'c-item', row.item || ''));
      tr.appendChild(el('td', 'c-note', row.note || ''));

      var done = el('td', 'c-done');
      var tick = el('span', 'tick', '☐');
      tick.setAttribute('aria-hidden', 'true');
      done.appendChild(tick);
      tr.appendChild(done);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    page.appendChild(wrap);
    page.appendChild(buildPageFoot('作息表'));
    dom.preview.appendChild(page);

    updateStageNote();
    fitPreview();
  }

  function renderPreview() {
    if (state.mode === 'kb') renderKbPage();
    else renderZxPage();
  }

  function updateZxPreviewRow(idx) {
    if (!dom.preview) return;
    var row = state.zx.rows[idx];
    if (!row) return;
    var tr = dom.preview.querySelector('.zx-table tbody tr[data-row="' + idx + '"]');
    if (!tr) return;
    var time = tr.querySelector('th.c-time');
    var item = tr.querySelector('td.c-item');
    var note = tr.querySelector('td.c-note');
    if (time) time.textContent = row.time || '';
    if (item) item.textContent = row.item || '';
    if (note) note.textContent = row.note || '';
  }

  /* ---------------- 作息表编辑器 ---------------- */
  function fieldLabel(field) {
    if (field === 'time') return '时间';
    if (field === 'item') return '事项';
    return '备注，选填';
  }

  function fieldMax(field) {
    if (field === 'time') return 5;
    if (field === 'item') return 16;
    return 30;
  }

  function makeZxInput(idx, field, value, placeholder, extraClass) {
    var input = el('input', 'zx-in' + (extraClass ? ' ' + extraClass : ''));
    input.type = 'text';
    input.value = value || '';
    input.setAttribute('maxlength', String(fieldMax(field)));
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('data-row', String(idx));
    input.setAttribute('data-field', field);
    input.setAttribute('aria-label', '第 ' + (idx + 1) + ' 行' + fieldLabel(field));
    input.setAttribute('placeholder', placeholder);
    return input;
  }

  function makeZxAction(idx, act, visible, aria, disabled) {
    var btn = el('button', 'zx-act' + (act === 'del' ? ' zx-del' : ''), visible);
    btn.type = 'button';
    btn.setAttribute('data-row', String(idx));
    btn.setAttribute('data-act', act);
    btn.setAttribute('aria-label', aria);
    btn.disabled = !!disabled;
    return btn;
  }

  function renderZxEditor() {
    if (!dom.zxRows) return;
    clearNode(dom.zxRows);

    var rows = state.zx.rows;
    rows.forEach(function (row, idx) {
      var card = el('div', 'zx-edit');
      card.setAttribute('data-row', String(idx));

      var top = el('div', 'zx-edit-top');
      top.appendChild(makeZxInput(idx, 'time', row.time, '06:50', 'zx-time'));
      top.appendChild(makeZxInput(idx, 'item', row.item, '事项，如：起床'));
      card.appendChild(top);

      var bottom = el('div', 'zx-edit-bottom');
      bottom.appendChild(makeZxInput(idx, 'note', row.note, '备注（选填）'));

      var acts = el('div', 'zx-acts');
      acts.appendChild(makeZxAction(idx, 'up', '↑', '上移第 ' + (idx + 1) + ' 行', idx === 0));
      acts.appendChild(makeZxAction(idx, 'down', '↓', '下移第 ' + (idx + 1) + ' 行', idx === rows.length - 1));
      acts.appendChild(makeZxAction(idx, 'del', '删', '删除第 ' + (idx + 1) + ' 行', false));
      bottom.appendChild(acts);
      card.appendChild(bottom);
      dom.zxRows.appendChild(card);
    });

    if (!rows.length) {
      dom.zxRows.appendChild(el('p', 'zx-empty', '还没有行，点下面「+ 加一行」。'));
    }
    if (dom.zxCount) dom.zxCount.textContent = rows.length + ' / ' + MAX_ROWS + ' 行';
    if (dom.zxAdd) dom.zxAdd.disabled = rows.length >= MAX_ROWS;
  }

  function focusSoon(selector, fallback) {
    setTimeout(function () {
      var target = null;
      if (selector && dom.zxRows) target = dom.zxRows.querySelector(selector);
      if (target && target.focus) target.focus();
      else if (fallback && fallback.focus) fallback.focus();
    }, 0);
  }

  function moveZxRow(idx, delta) {
    var j = idx + delta;
    if (idx < 0 || j < 0 || j >= state.zx.rows.length) return;
    var tmp = state.zx.rows[idx];
    state.zx.rows[idx] = state.zx.rows[j];
    state.zx.rows[j] = tmp;
    save(true);
    renderZxEditor();
    renderZxPage();
    setStatus(delta < 0 ? '已上移一行' : '已下移一行');
    focusSoon('.zx-edit[data-row="' + j + '"] button[data-act="' + (delta < 0 ? 'up' : 'down') + '"]', dom.zxAdd);
  }

  function deleteZxRow(idx) {
    if (idx < 0 || idx >= state.zx.rows.length) return;
    state.zx.rows.splice(idx, 1);
    save(true);
    renderZxEditor();
    renderZxPage();
    setStatus('已删除一行');
    if (state.zx.rows.length) {
      var next = Math.min(idx, state.zx.rows.length - 1);
      focusSoon('.zx-edit[data-row="' + next + '"] input[data-field="time"]', dom.zxAdd);
    } else {
      dom.zxAdd.focus();
    }
  }

  function addZxRow() {
    if (state.zx.rows.length >= MAX_ROWS) {
      setStatus('最多 20 行');
      return;
    }
    state.zx.rows.push({ time: '', item: '', note: '' });
    save(true);
    renderZxEditor();
    renderZxPage();
    setStatus('已加一行');
    var idx = state.zx.rows.length - 1;
    focusSoon('.zx-edit[data-row="' + idx + '"] input[data-field="time"]', dom.zxAdd);
  }

  /* ---------------- 科目选择器 ---------------- */
  function markCurrentPreset(val) {
    if (!dom.pickerPresets) return;
    var btns = dom.pickerPresets.querySelectorAll('.subject-btn');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute('data-subject') === val) addClass(btns[i], 'current');
      else removeClass(btns[i], 'current');
    }
  }

  function openPicker(btn) {
    var day = parseInt(btn.getAttribute('data-day'), 10);
    var period = parseInt(btn.getAttribute('data-period'), 10);
    if (isNaN(day) || isNaN(period) || day < 0 || day > 6 || period < 0 || period > 7) return;

    var val = state.kb.cells[day][period] || '';
    pickerCtx = { day: day, period: period, button: btn };
    btn.setAttribute('aria-expanded', 'true');

    dom.pickerWhere.textContent = DAYS[day] + ' 第 ' + (period + 1) + ' 节 · 当前：' + (val || '空');
    dom.pickerCustom.value = SUBJECTS.indexOf(val) >= 0 ? '' : val;
    markCurrentPreset(val);
    dom.picker.hidden = false;
    addClass(document.body, 'modal-open');
    dom.pickerCustom.focus();
    if (dom.pickerCustom.select) dom.pickerCustom.select();
  }

  function closePicker(restoreFocus) {
    if (!dom.picker || dom.picker.hidden) return;
    dom.picker.hidden = true;
    removeClass(document.body, 'modal-open');
    var btn = pickerCtx ? pickerCtx.button : null;
    if (pickerCtx) pickerCtx.button.setAttribute('aria-expanded', 'false');
    pickerCtx = null;
    if (restoreFocus && btn && document.documentElement.contains(btn)) {
      try { btn.focus(); } catch (e) { /* 忽略 */ }
    }
  }

  function applyPickerValue(raw) {
    if (!pickerCtx) return;
    var ctx = pickerCtx;
    var val = cleanLine(raw, 8);
    state.kb.cells[ctx.day][ctx.period] = val;
    updateKbCell(ctx.button, ctx.day, ctx.period, val);
    save(true);
    closePicker(true);
    if (!storageOK) setStatus('已修改，但本地保存不可用');
    else setStatus(val ? '已填：' + val : '已清空一格');
  }

  function onPickerKeydown(ev) {
    var key = ev.key || '';
    var code = ev.keyCode || 0;
    if (key === 'Escape' || code === 27) {
      ev.preventDefault();
      closePicker(true);
      return;
    }
    if (key === 'Tab' || code === 9) {
      var nodes = dom.picker.querySelectorAll('button, input');
      var list = [];
      for (var i = 0; i < nodes.length; i++) {
        if (!nodes[i].disabled) list.push(nodes[i]);
      }
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  }

  /* ---------------- 模式 / 尺寸 / 提示 ---------------- */
  function updatePageRule() {
    if (!dom.pageRule) return;
    var orientation = state.mode === 'kb' ? 'landscape' : 'portrait';
    dom.pageRule.textContent = '@page{size:A4 ' + orientation + ';margin:10mm}';
  }

  function updateStageNote() {
    if (!dom.previewTitle || !dom.previewNote) return;
    if (state.mode === 'kb') {
      dom.previewTitle.textContent = '课程表预览';
      dom.previewNote.textContent = '打印预览即打印效果 · A4 横向 · 共 1 页 · 每天 ' + state.kb.periods + ' 节';
    } else {
      dom.previewTitle.textContent = '作息表预览';
      dom.previewNote.textContent = '打印预览即打印效果 · A4 纵向 · 共 1 页 · ' + state.zx.rows.length + ' 行';
    }
  }

  function fitPreview() {
    if (!dom.preview) return;
    var page = dom.preview.querySelector('.page');
    if (!page) return;

    dom.preview.style.width = '';
    dom.preview.style.height = '';
    page.style.transform = '';

    if (window.innerWidth <= 900) return;

    var stage = document.querySelector('.stage');
    if (!stage) return;
    var cs = window.getComputedStyle(stage);
    var padL = parseFloat(cs.paddingLeft) || 0;
    var padR = parseFloat(cs.paddingRight) || 0;
    var avail = stage.clientWidth - padL - padR;
    var natW = page.offsetWidth;
    if (!natW || avail <= 0) return;
    if (natW > avail) {
      var scale = avail / natW;
      page.style.transformOrigin = 'top left';
      page.style.transform = 'scale(' + scale.toFixed(5) + ')';
      dom.preview.style.width = (natW * scale).toFixed(2) + 'px';
      dom.preview.style.height = (page.offsetHeight * scale).toFixed(2) + 'px';
    }
  }

  function setMode(mode, silent) {
    if (mode !== 'kb' && mode !== 'zx') mode = 'kb';
    if (pickerCtx) closePicker(false);
    state.mode = mode;

    if (dom.modeKb) {
      if (mode === 'kb') addClass(dom.modeKb, 'on');
      else removeClass(dom.modeKb, 'on');
      dom.modeKb.setAttribute('aria-pressed', mode === 'kb' ? 'true' : 'false');
    }
    if (dom.modeZx) {
      if (mode === 'zx') addClass(dom.modeZx, 'on');
      else removeClass(dom.modeZx, 'on');
      dom.modeZx.setAttribute('aria-pressed', mode === 'zx' ? 'true' : 'false');
    }

    if (dom.panelKb) dom.panelKb.hidden = mode !== 'kb';
    if (dom.panelZx) dom.panelZx.hidden = mode !== 'zx';
    if (dom.modeHint) {
      dom.modeHint.textContent = mode === 'kb'
        ? '点右边表格里的格子选科目；抬头可以空着，打印时会留下手写线。'
        : '在左边逐行填时间和事项，用 ↑↓ 调顺序，最多 20 行。';
    }

    updatePageRule();
    renderPreview();
    writeModeURL();
    if (!silent) setStatus(mode === 'kb' ? '已切到课程表' : '已切到作息表');
  }

  function resetCurrent() {
    if (pickerCtx) closePicker(false);
    if (state.mode === 'kb') {
      if (!window.confirm('清空课程表里的所有科目格？抬头、节数和周末设置会保留。')) {
        setStatus('没有清空');
        return;
      }
      for (var d = 0; d < 7; d++) {
        for (var p = 0; p < 8; p++) state.kb.cells[d][p] = '';
      }
      save(true);
      renderKbPage();
      setStatus(storageOK ? '已清空课程表格子' : '已清空，但本地保存不可用');
    } else {
      if (!window.confirm('清空作息表的所有行？抬头会保留。')) {
        setStatus('没有清空');
        return;
      }
      state.zx.rows = [];
      save(true);
      renderZxEditor();
      renderZxPage();
      setStatus(storageOK ? '已清空作息表' : '已清空，但本地保存不可用');
    }
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindMeta() {
    META_FIELDS.forEach(function (f) {
      var input = $(f.id);
      if (!input) return;

      input.addEventListener('input', function () {
        var v = input.value;
        if (v.length > f.max) {
          v = v.slice(0, f.max);
          input.value = v;
        }
        state.meta[f.key] = v;
        save();
        refreshPageMeta();
      });

      input.addEventListener('blur', function () {
        var v = cleanLine(input.value, f.max);
        if (v !== input.value) {
          input.value = v;
          state.meta[f.key] = v;
          save();
          refreshPageMeta();
        }
      });
    });
  }

  function bindZxEditor() {
    if (!dom.zxRows) return;

    dom.zxRows.addEventListener('input', function (ev) {
      var t = ev.target;
      if (!t || t.tagName !== 'INPUT') return;
      var idx = parseInt(t.getAttribute('data-row'), 10);
      var field = t.getAttribute('data-field');
      if (isNaN(idx) || !state.zx.rows[idx] || !field) return;
      if (field !== 'time' && field !== 'item' && field !== 'note') return;

      var max = fieldMax(field);
      var v = t.value;
      if (v.length > max) {
        v = v.slice(0, max);
        t.value = v;
      }
      state.zx.rows[idx][field] = v;
      save();
      updateZxPreviewRow(idx);
    });

    dom.zxRows.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== dom.zxRows && t.tagName !== 'BUTTON') t = t.parentNode;
      if (!t || t === dom.zxRows || t.tagName !== 'BUTTON') return;
      var act = t.getAttribute('data-act');
      var idx = parseInt(t.getAttribute('data-row'), 10);
      if (!act || isNaN(idx)) return;
      if (act === 'up') moveZxRow(idx, -1);
      else if (act === 'down') moveZxRow(idx, 1);
      else if (act === 'del') deleteZxRow(idx);
    });

    if (dom.zxAdd) dom.zxAdd.addEventListener('click', addZxRow);
  }

  function bind() {
    if (dom.modeKb) dom.modeKb.addEventListener('click', function () { setMode('kb'); });
    if (dom.modeZx) dom.modeZx.addEventListener('click', function () { setMode('zx'); });
    if (dom.reset) dom.reset.addEventListener('click', resetCurrent);

    if (dom.print) {
      dom.print.addEventListener('click', function () {
        closePicker(false);
        updatePageRule();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        window.print();
      });
    }

    if (dom.periodSelect) {
      dom.periodSelect.addEventListener('change', function () {
        var p = parseInt(dom.periodSelect.value, 10);
        if (p !== 6 && p !== 7 && p !== 8) p = 8;
        state.kb.periods = p;
        dom.periodSelect.value = String(p);
        save(true);
        renderKbPage();
        setStatus('每天 ' + p + ' 节');
      });
    }

    if (dom.weekend) {
      dom.weekend.addEventListener('change', function () {
        state.kb.weekend = !!dom.weekend.checked;
        save(true);
        renderKbPage();
        setStatus(state.kb.weekend ? '已显示周六 / 周日' : '只显示周一到周五');
      });
    }

    if (dom.preview) dom.preview.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== dom.preview) {
        if (t.tagName === 'BUTTON' && hasClass(t, 'kb-cell')) {
          openPicker(t);
          return;
        }
        t = t.parentNode;
      }
    });

    if (dom.picker) {
      dom.picker.addEventListener('click', function (ev) {
        if (ev.target === dom.picker) closePicker(true);
      });
      dom.picker.addEventListener('keydown', onPickerKeydown);
    }
    if (dom.pickerPresets) {
      dom.pickerPresets.addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== dom.pickerPresets && t.tagName !== 'BUTTON') t = t.parentNode;
        if (!t || t === dom.pickerPresets || t.tagName !== 'BUTTON') return;
        var subject = t.getAttribute('data-subject');
        if (subject) applyPickerValue(subject);
      });
    }
    if (dom.pickerApply) {
      dom.pickerApply.addEventListener('click', function () {
        applyPickerValue(dom.pickerCustom.value);
      });
    }
    if (dom.pickerClear) {
      dom.pickerClear.addEventListener('click', function () {
        applyPickerValue('');
      });
    }
    if (dom.pickerClose) {
      dom.pickerClose.addEventListener('click', function () { closePicker(true); });
    }
    if (dom.pickerCustom) {
      dom.pickerCustom.addEventListener('keydown', function (ev) {
        var key = ev.key || '';
        if (key === 'Enter' || ev.keyCode === 13) {
          ev.preventDefault();
          applyPickerValue(dom.pickerCustom.value);
        }
      });
    }

    window.addEventListener('resize', function () {
      if (fitTimer) clearTimeout(fitTimer);
      fitTimer = setTimeout(function () {
        fitTimer = null;
        fitPreview();
      }, 120);
    });

    window.addEventListener('beforeprint', function () {
      if (pickerCtx) closePicker(false);
      updatePageRule();
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    var ids = [
      'status', 'reset', 'print',
      'modeKb', 'modeZx', 'modeHint',
      'panelKb', 'panelZx', 'periodSelect', 'weekend',
      'zxRows', 'zxAdd', 'zxCount',
      'metaSchool', 'metaClass', 'metaName', 'metaTerm',
      'previewTitle', 'previewNote', 'preview',
      'pageRule', 'picker', 'pickerWhere', 'pickerPresets',
      'pickerCustom', 'pickerApply', 'pickerClear', 'pickerClose'
    ];
    ids.forEach(function (id) { dom[id] = $(id); });

    if (dom.status) {
      dom.status.setAttribute('role', 'status');
      dom.status.setAttribute('aria-live', 'polite');
    }

    if (dom.pickerPresets) {
      SUBJECTS.forEach(function (name) {
        var b = el('button', 'subject-btn', name);
        b.type = 'button';
        b.setAttribute('data-subject', name);
        dom.pickerPresets.appendChild(b);
      });
    }

    var restored = restore();
    META_FIELDS.forEach(function (f) {
      var input = $(f.id);
      if (input) {
        input.value = state.meta[f.key] || '';
        input.setAttribute('maxlength', String(f.max));
      }
    });
    if (dom.periodSelect) dom.periodSelect.value = String(state.kb.periods);
    if (dom.weekend) dom.weekend.checked = !!state.kb.weekend;

    renderZxEditor();
    bindMeta();
    bindZxEditor();
    bind();

    setMode(readModeFromURL(), true);
    save(true);

    if (!storageOK) setStatus('本地保存不可用，数据只在当前页面');
    else if (restored) setStatus('已恢复本机记录 · 自动保存');
    else setStatus('自动保存在本机');

    window.KEBIAO = {
      kbLayout: kbLayout,
      zxLayout: zxLayout,
      getState: function () { return snapshot(); }
    };
  }

  init();
})();
