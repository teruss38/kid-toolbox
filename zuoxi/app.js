/* 放学后作息表 · 零依赖 ES5
 * 家长填：年级 / 放学时间 / 回家路上 / 就寝 / 兴趣班 / 作业户外晚饭 / 周末开关；
 * 系统按规则排建议作息（到家点心 → 作业 → 户外 → 晚饭 → 阅读洗漱，兴趣班占位，
 * 放不下的块往后找空档，剩下的格子留「自由安排」）；
 * 格子能手改（localStorage 存覆盖），打印工作日一张、周末一张。
 * 排表逻辑是纯函数，node 里也能直接测。 */
(function () {
  'use strict';

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function toMin(hm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hm || ''));
    if (!m) return null;
    return (+m[1]) * 60 + (+m[2]);
  }
  function fmtMin(m) {
    var h = Math.floor(m / 60), x = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (x < 10 ? '0' : '') + x;
  }
  function floor30(m) { return Math.floor(m / 30) * 30; }
  function ceil30(m) { return Math.ceil(m / 30) * 30; }

  var DAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  var CFG_KEY = 'kt.zuoxi.cfg', OVR_KEY = 'kt.zuoxi.ovr';

  function defaultCfg() {
    return {
      grade: 1, dismiss: '16:30', travel: 30, bed: '21:00',
      dinner: '18:30', hw: 'auto', outdoor: 40,
      wkOn: 1, wkStart: '09:00',
      classes: []
    };
  }
  function loadCfg() {
    var c = defaultCfg();
    try {
      var raw = window.localStorage.getItem(CFG_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        for (var k in c) if (o && o[k] !== undefined) c[k] = o[k];
      }
    } catch (e) { /* 存坏了就当第一次用 */ }
    return c;
  }
  function saveCfg() {
    try { window.localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* 忽略 */ }
  }
  function loadOvr() {
    try { return JSON.parse(window.localStorage.getItem(OVR_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveOvr() {
    try { window.localStorage.setItem(OVR_KEY, JSON.stringify(ovr)); } catch (e) { /* 忽略 */ }
  }

  var cfg = loadCfg();
  var ovr = loadOvr();
  var bedTouched = false;

  /* 作业时长：auto 按年级（一/二 30、三/四 40、五/六 50） */
  function hwMin() {
    if (cfg.hw !== 'auto') return parseInt(cfg.hw, 10);
    return cfg.grade <= 2 ? 30 : (cfg.grade <= 4 ? 40 : 50);
  }
  function bedDefault(g) { return g <= 2 ? '21:00' : '21:30'; }

  /* ------------------------------------------------------------------ *
   * 排表：一天 = 一串对齐到 30 分钟格子的区间 {s,e,label,cls}
   * 固定块（兴趣班 / 晚饭 / 阅读洗漱 / 午饭）先占位，
   * 作业、户外按优先级往空档里塞，剩下的空档留「自由安排」。
   * ------------------------------------------------------------------ */
  function gapsOf(fixed, from, to) {
    var out = [], t = from;
    var sorted = fixed.slice().sort(function (a, b) { return a.s - b.s; });
    for (var i = 0; i < sorted.length; i++) {
      var f = sorted[i];
      if (f.s > t) out.push({ s: t, e: Math.min(f.s, to) });
      t = Math.max(t, f.e);
    }
    if (t < to) out.push({ s: t, e: to });
    return out.filter(function (g) { return g.e - g.s >= 30; });
  }
  function fitBlocks(fixed, from, to, blocks) {
    /* blocks: [{need, label, cls}] 按优先级依次塞；塞不进就跳过 */
    var out = fixed.slice();
    var gaps = gapsOf(out, from, to);
    for (var b = 0; b < blocks.length; b++) {
      var hit = null;
      for (var i = 0; i < gaps.length && !hit; i++) {
        if (gaps[i].e - gaps[i].s >= blocks[b].need) {
          hit = { g: gaps[i], gi: i };
        }
      }
      if (!hit) continue;
      var iv = { s: hit.g.s, e: hit.g.s + blocks[b].need, label: blocks[b].label, cls: blocks[b].cls };
      out.push(iv);
      /* 空档被切断：重算 */
      gaps = gapsOf(out, from, to);
    }
    /* 剩下的大空档填「自由安排」 */
    gaps = gapsOf(out, from, to);
    for (var j = 0; j < gaps.length; j++) {
      out.push({ s: gaps[j].s, e: gaps[j].e, label: '自由 · 自己安排', cls: 'free' });
    }
    return out.sort(function (a, b) { return a.s - b.s; });
  }
  function classIvs(day, cls) {
    var out = [];
    (cfg.classes || []).forEach(function (c) {
      if (c.days.indexOf(day) < 0) return;
      var s = toMin(c.start), e = toMin(c.end);
      if (s == null || e == null || e <= s) return;
      out.push({ s: floor30(s), e: ceil30(e), label: c.name || '兴趣班', cls: 'cls' });
    });
    return out;
  }
  function weekdayIvs(day) {
    var dis = toMin(cfg.dismiss), bed = floor30(toMin(cfg.bed));
    var dn = floor30(toMin(cfg.dinner));
    var home = floor30(toMin(cfg.dismiss) + cfg.travel);
    var fixed = [{ s: dis, e: home, label: '放学后 · 在路上', cls: 'free' }];
    fixed.push({ s: home, e: home + 30, label: '到家 · 点心休息', cls: 'free' });
    fixed = fixed.concat(classIvs(day));
    fixed.push({ s: dn, e: dn + 60, label: '晚饭', cls: 'meal' });
    fixed.push({ s: bed - 30, e: bed, label: '阅读 · 洗漱', cls: 'read' });
    var ivs = fitBlocks(fixed, home, bed, [
      { need: hwMin(), label: '写作业', cls: 'hw' },
      { need: cfg.outdoor, label: '户外活动', cls: '' }
    ]);
    return ivs;
  }
  function weekendIvs(day) {
    var start = floor30(toMin(cfg.wkStart) || 9 * 60);
    var bed = floor30(toMin(cfg.bed));
    var dn = floor30(toMin(cfg.dinner));
    var fixed = [{ s: start, e: start + 30, label: '起床 · 收拾', cls: 'free' }];
    fixed.push({ s: floor30(12 * 60), e: floor30(12 * 60) + 60, label: '午饭', cls: 'meal' });
    fixed = fixed.concat(classIvs(day));
    fixed.push({ s: dn, e: dn + 60, label: '晚饭', cls: 'meal' });
    fixed.push({ s: bed - 30, e: bed, label: '阅读 · 洗漱', cls: 'read' });
    return fitBlocks(fixed, start, bed, [
      { need: hwMin(), label: '写作业', cls: 'hw' },
      { need: cfg.outdoor, label: '户外活动', cls: '' }
    ]);
  }
  /* 某天的区间表（纯函数导出，node 可测） */
  function dayIvs(day) {
    return day >= 5 ? weekendIvs(day) : weekdayIvs(day);
  }

  /* ------------------------------------------------------------------ *
   * 渲染：工作日一张表、周末一张表；格子 contenteditable 手改
   * ------------------------------------------------------------------ */
  function slotList(from, to) {
    var out = [];
    for (var t = from; t < to; t += 30) out.push(t);
    return out;
  }
  function cellAt(ivs, t) {
    for (var i = 0; i < ivs.length; i++) {
      if (ivs[i].s <= t && t < ivs[i].e) return ivs[i];
    }
    return null;
  }
  function buildSheet(kind, days, from, bed, ivsByDay, title, meta) {
    var wrap = el('div', 'zsheet');
    wrap.appendChild(el('h2', '', title));
    var m = el('div', 'zmeta');
    meta.forEach(function (t) { m.appendChild(el('span', '', t)); });
    wrap.appendChild(m);
    var tb = el('table', 'zt');
    var thead = el('thead');
    var hr = el('tr');
    hr.appendChild(el('th', '', '时间'));
    days.forEach(function (d) { hr.appendChild(el('th', '', DAY_NAMES[d])); });
    thead.appendChild(hr);
    tb.appendChild(thead);
    var tbody = el('tbody');
    slotList(from, bed).forEach(function (t) {
      var tr = el('tr');
      tr.appendChild(el('td', 'tm', fmtMin(t) + '-' + fmtMin(t + 30)));
      days.forEach(function (d) {
        var iv = cellAt(ivsByDay[d], t);
        var td = el('td', 'act' + (iv ? ' ' + iv.cls : '') + (iv ? '' : ' free'));
        var key = kind + d + ':' + t;
        var text = ovr[key] != null ? ovr[key] : (iv ? iv.label : '');
        td.textContent = text;
        td.setAttribute('contenteditable', 'true');
        td.setAttribute('data-k', key);
        td.setAttribute('aria-label', DAY_NAMES[d] + ' ' + fmtMin(t));
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tb.appendChild(tbody);
    wrap.appendChild(tb);
    var lg = el('div', 'zlegend');
    [['hw', '作业'], ['cls', '兴趣班'], ['meal', '吃饭'], ['read', '阅读洗漱'], ['', '自由/户外']].forEach(function (p) {
      var s = el('span');
      var i = el('i');
      if (p[0]) i.style.background = p[0] === 'hw' ? '#fdf6e3' : p[0] === 'cls' ? '#e8f0fe' : p[0] === 'meal' ? '#fdeaea' : '#eaf7ec';
      s.appendChild(i);
      s.appendChild(document.createTextNode(p[1]));
      lg.appendChild(s);
    });
    wrap.appendChild(lg);
    return wrap;
  }
  function render() {
    var host = $('#sheets');
    while (host.firstChild) host.removeChild(host.firstChild);
    var bed = floor30(toMin(cfg.bed) || 21 * 60);
    var dis = floor30(toMin(cfg.dismiss) || 16 * 60 + 30);
    var wstart = floor30(toMin(cfg.wkStart) || 9 * 60);
    var wkDays = [5, 6];
    var ivs = {};
    for (var d = 0; d < 7; d++) ivs[d] = dayIvs(d);

    host.appendChild(buildSheet('d', [0, 1, 2, 3, 4], dis, bed, ivs,
      '放学后作息表（周一 ~ 周五）',
      ['' + cfg.grade + ' 年级', '放学 ' + cfg.dismiss, '就寝 ' + fmtMin(bed),
       '作业 ' + hwMin() + ' 分钟', '兴趣班 ' + (cfg.classes || []).length + ' 个']));
    if (cfg.wkOn) {
      host.appendChild(buildSheet('w', wkDays, wstart, bed, ivs,
        '放学后作息表（周六 · 周日）',
        ['' + cfg.grade + ' 年级', '早上 ' + cfg.wkStart + ' 开始', '就寝 ' + fmtMin(bed)]));
    }
    bindCells(host);
    var st = $('#status');
    if (st) st.textContent = '建议作息 · 格子可手改';
  }
  function bindCells(host) {
    Array.prototype.forEach.call(host.querySelectorAll('td[contenteditable]'), function (td) {
      td.addEventListener('blur', function () {
        var k = td.getAttribute('data-k');
        var txt = td.textContent.replace(/\s+/g, ' ').trim();
        if (txt) ovr[k] = txt; else delete ovr[k];
        saveOvr();
      });
      td.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); td.blur(); }
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 侧栏控件
   * ------------------------------------------------------------------ */
  function readCfg() {
    cfg.grade = parseInt($('#grade').value, 10) || 1;
    cfg.dismiss = $('#dismiss').value || '16:30';
    cfg.travel = parseInt($('#travel').value, 10) || 30;
    cfg.bed = $('#bed').value || '21:00';
    cfg.dinner = $('#dinner').value || '18:30';
    cfg.hw = $('#hw').value;
    cfg.outdoor = parseInt($('#outdoor').value, 10) || 40;
    cfg.wkOn = $('#wkOn').checked ? 1 : 0;
    cfg.wkStart = $('#wkStart').value || '09:00';
    cfg.classes = [];
    Array.prototype.forEach.call(document.querySelectorAll('#clsRows .clsrow'), function (row) {
      var days = [];
      Array.prototype.forEach.call(row.querySelectorAll('.cdays input:checked'), function (cb) {
        days.push(parseInt(cb.value, 10));
      });
      var name = row.querySelector('.cname').value.trim();
      var s = row.querySelector('.cs').value, e = row.querySelector('.ce').value;
      if (!days.length || !s || !e) return;      /* 没勾星期或没填时间的班不排 */
      cfg.classes.push({ name: name || '兴趣班', days: days, start: s, end: e });
    });
  }
  function syncHints() {
    var bh = $('#bedHint');
    if (bh) bh.textContent = cfg.grade <= 2
      ? '一、二年级建议 21:00 前睡（睡足 10 小时）。'
      : '三到六年级建议 21:30 前睡（睡足 10 小时）。';
    var hh = $('#hwHint');
    if (hh) hh.textContent = '按年级自动：一/二年级 30 分钟，三/四年级 40 分钟，五/六年级 50 分钟。';
    var wr = $('#wkStartRow');
    if (wr) wr.style.opacity = cfg.wkOn ? '1' : '0.45';
  }
  function addClassRow(c) {
    c = c || { name: '', days: [], start: '17:30', end: '18:30' };
    var row = el('div', 'clsrow');
    var name = el('input', 'cname');
    name.type = 'text';
    name.value = c.name;
    name.placeholder = '班名，如钢琴';
    name.setAttribute('aria-label', '兴趣班名字');
    row.appendChild(name);
    var days = el('span', 'cdays');
    for (var d = 0; d < 7; d++) {
      var lb = el('label');
      var cb = el('input');
      cb.type = 'checkbox';
      cb.value = String(d);
      cb.checked = c.days.indexOf(d) >= 0;
      lb.appendChild(cb);
      lb.appendChild(document.createTextNode(DAY_NAMES[d].charAt(1)));
      days.appendChild(lb);
    }
    row.appendChild(days);
    var cs = el('input'); cs.type = 'time'; cs.value = c.start; cs.className = 'cs';
    cs.setAttribute('aria-label', '开始时间');
    var ce = el('input'); ce.type = 'time'; ce.value = c.end; ce.className = 'ce';
    ce.setAttribute('aria-label', '结束时间');
    row.appendChild(cs); row.appendChild(ce);
    var del = el('button', 'cdel', '删');
    del.type = 'button';
    del.setAttribute('aria-label', '删除这个班');
    del.addEventListener('click', function () {
      row.parentNode.removeChild(row);
      onChange();
    });
    row.appendChild(del);
    /* 行内控件各自绑 change（后加的行也要能改） */
    name.addEventListener('change', onChange);
    Array.prototype.forEach.call(days.querySelectorAll('input'), function (cb) {
      cb.addEventListener('change', onChange);
    });
    cs.addEventListener('change', onChange);
    ce.addEventListener('change', onChange);
    $('#clsRows').appendChild(row);
  }
  function onChange() {
    readCfg();
    saveCfg();
    syncHints();
    render();
  }
  function bind() {
    ['#grade', '#dismiss', '#travel', '#bed', '#dinner', '#hw', '#outdoor', '#wkStart'].forEach(function (s) {
      var n = $(s);
      if (n) n.addEventListener('change', function () {
        if (s === '#grade' && !bedTouched) {
          cfg.bed = bedDefault(parseInt(n.value, 10));
          $('#bed').value = cfg.bed;
        }
        onChange();
      });
    });
    $('#bed').addEventListener('input', function () { bedTouched = true; });
    $('#wkOn').addEventListener('change', onChange);
    $('#clsAdd').addEventListener('click', function () {
      addClassRow();
      onChange();
    });
    $('#clearOv').addEventListener('click', function () {
      ovr = {};
      saveOvr();
      render();
    });
    $('#print').addEventListener('click', function () { window.print(); });
  }
  function fillControls() {
    $('#grade').value = String(cfg.grade);
    $('#dismiss').value = cfg.dismiss;
    $('#travel').value = String(cfg.travel);
    $('#bed').value = cfg.bed;
    $('#dinner').value = cfg.dinner;
    $('#hw').value = cfg.hw;
    $('#outdoor').value = String(cfg.outdoor);
    $('#wkOn').checked = !!cfg.wkOn;
    $('#wkStart').value = cfg.wkStart;
    (cfg.classes || []).forEach(function (c) { addClassRow(c); });
    if (!(cfg.classes || []).length) addClassRow(null);   /* 空着一行给家长起手 */
  }

  /* node 里能直接测排表纯函数 */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { toMin: toMin, fmtMin: fmtMin, hwMin: hwMin, dayIvs: dayIvs,
      setCfg: function (c) { cfg = c; } };
    return;
  }

  fillControls();
  bedTouched = cfg.bed !== bedDefault(cfg.grade);
  syncHints();
  bind();
  render();
})();