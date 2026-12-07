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
      dinner: '18:30', hw: 'auto', hwCustom: 30, outdoor: 40,
      wkOn: 1, wkStart: '09:00',
      noonOn: 0, noonDismiss: '11:30', napMin: 0, schoolBack: '13:30',
      slot: 30, wide7: 0,
      classes: [], school: []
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
  /* 每天没塞进去的机构作业（渲染时读，报给家长） */
  var missByDay = {};

  /* 作业时长：auto 按年级（一/二 30、三/四 40、五/六 50）；custom 家长任意填 */
  function hwMin() {
    if (cfg.hw !== 'auto') return cfg.hwCustom || 30;
    return cfg.grade <= 2 ? 30 : (cfg.grade <= 4 ? 40 : 50);
  }
  /* 学校作业分学科：排了学科就按学科排（按填写顺序），没排就一整块 */
  function schoolBlocks() {
    var out = [];
    (cfg.school || []).forEach(function (s) {
      if (!s.name || !s.min) return;
      out.push({ need: s.min, label: s.name, cls: 'hw' });
    });
    if (!out.length) out = [{ need: hwMin(), label: '学校作业', cls: 'hw' }];
    return out;
  }
  function bedDefault(g) { return g <= 2 ? '21:00' : '21:30'; }

  /* ------------------------------------------------------------------ *
   * 排表：一天 = 一串对齐到 30 分钟格子的区间 {s,e,label,cls}
   * 固定块（兴趣班 / 晚饭 / 阅读洗漱 / 午饭）先占位，
   * 作业、户外按优先级往空档里塞，剩下的空档留「自由安排」。
   * ------------------------------------------------------------------ */
  function gapsOf(fixed, from, to, minLen) {
    if (minLen == null) minLen = 30;      /* 自由填格用 30 门槛；塞块用实际分钟 */
    var out = [], t = from;
    var sorted = fixed.slice().sort(function (a, b) { return a.s - b.s; });
    for (var i = 0; i < sorted.length; i++) {
      var f = sorted[i];
      if (f.s > t) out.push({ s: t, e: Math.min(f.s, to) });
      t = Math.max(t, f.e);
    }
    if (t < to) out.push({ s: t, e: to });
    return out.filter(function (g) { return g.e - g.s >= minLen; });
  }
  /* 机构布置的周作业（英孚 app 练习、阅读作业之类）：挂在下课后，按天塞空档 */
  function instIvs(day) {
    var out = [];
    (cfg.classes || []).forEach(function (c) {
      (c.home || []).forEach(function (h) {
        if (h.days.indexOf(day) < 0) return;
        if (!h.task) return;
        out.push({ need: h.min || 20, label: h.task, cls: 'inst' });
      });
    });
    return out;
  }
  function fitBlocks(fixed, from, to, blocks, miss) {
    /* blocks: [{need, label, cls}] 按优先级依次塞；塞不进就跳过并进 miss 报行 */
    var out = fixed.slice();
    var gaps = gapsOf(out, from, to, 5);
    for (var b = 0; b < blocks.length; b++) {
      var hit = null;
      for (var i = 0; i < gaps.length && !hit; i++) {
        if (gaps[i].e - gaps[i].s >= blocks[b].need) {
          hit = { g: gaps[i], gi: i };
        }
      }
      if (!hit) { if (miss) miss.push(blocks[b].label); continue; }
      var iv = { s: hit.g.s, e: hit.g.s + blocks[b].need, label: blocks[b].label, cls: blocks[b].cls };
      out.push(iv);
      /* 学科/机构作业之间歇 10 分钟：塞一个「休息」块占住空档 */
      if (blocks[b].cls === 'hw' || blocks[b].cls === 'inst') {
        out.push({ s: iv.e, e: iv.e + 10, label: '休息', cls: 'rest' });
      }
      /* 空档被切断：重算 */
      gaps = gapsOf(out, from, to, 5);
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
    var noon = !!cfg.noonOn;
    var noonStart = noon ? (floor30(toMin(cfg.noonDismiss) || 11 * 60 + 30)) : dis;
    var home = floor30((noon ? noonStart : dis) + cfg.travel);
    var fixed = [];
    var fixedPre = null;
    /* 七天横版里工作日上午不能空着：补一块「学校 · 午饭」 */
    if (cfg.wide7) fixedPre = [{ s: floor30(8 * 60), e: noon ? noonStart : dis, label: '学校 · 午饭', cls: 'schul' }];
    /* 中午放学回家吃饭：午饭 → 午休或自由 → 回校上课，然后接下午放学那套 */
    if (noon) {
      if (home > noonStart) fixed.push({ s: noonStart, e: home, label: '中午放学 · 在路上', cls: 'free' });
      fixed.push({ s: home, e: home + 40, label: '午饭', cls: 'meal' });
      var napEnd = home + 40;
      if (cfg.napMin > 0) {
        fixed.push({ s: napEnd, e: napEnd + cfg.napMin, label: '午休', cls: 'read' });
        napEnd += cfg.napMin;
      }
      var back = floor30(toMin(cfg.schoolBack) || 13 * 60 + 30);
      if (back > napEnd) fixed.push({ s: napEnd, e: back, label: '自由 · 自己安排', cls: 'free' });
      fixed.push({ s: back, e: dis, label: '在校上课', cls: 'schul' });
    }
    if (fixedPre) fixed = fixedPre.concat(fixed);
    var homeA = floor30(dis + cfg.travel);
    if (homeA > dis) fixed.push({ s: dis, e: homeA, label: '放学后 · 在路上', cls: 'free' });
    fixed.push({ s: homeA, e: homeA + 30, label: '到家 · 点心休息', cls: 'free' });
    var civs = classIvs(day);
    fixed = fixed.concat(civs);
    /* 晚饭跟着班走：上课日把晚饭推到最后一次课结束之后，不和班叠在一起 */
    var cEnd = 0;
    civs.forEach(function (iv) { cEnd = Math.max(cEnd, iv.e); });
    dn = Math.max(dn, cEnd);
    fixed.push({ s: dn, e: dn + 60, label: '晚饭', cls: 'meal' });
    fixed.push({ s: bed - 30, e: bed, label: '阅读 · 洗漱', cls: 'read' });
    var miss = [];
    var ivs = fitBlocks(fixed, noon ? noonStart : home, bed, schoolBlocks().concat(instIvs(day), [
      { need: cfg.outdoor, label: '户外活动', cls: '' }
    ]), miss);
    missByDay[day] = miss;
    return ivs;
  }
  function weekendIvs(day) {
    var start = floor30(toMin(cfg.wkStart) || 9 * 60);
    var bed = floor30(toMin(cfg.bed));
    var dn = floor30(toMin(cfg.dinner));
    var fixed = [{ s: start, e: start + 30, label: '起床 · 收拾', cls: 'free' }];
    fixed.push({ s: floor30(12 * 60), e: floor30(12 * 60) + 60, label: '午饭', cls: 'meal' });
    var civs = classIvs(day);
    fixed = fixed.concat(civs);
    var cEnd = 0;
    civs.forEach(function (iv) { cEnd = Math.max(cEnd, iv.e); });
    dn = Math.max(dn, cEnd);
    fixed.push({ s: dn, e: dn + 60, label: '晚饭', cls: 'meal' });
    fixed.push({ s: bed - 30, e: bed, label: '阅读 · 洗漱', cls: 'read' });
    var miss = [];
    var ivs = fitBlocks(fixed, start, bed, schoolBlocks().concat(instIvs(day), [
      { need: cfg.outdoor, label: '户外活动', cls: '' }
    ]), miss);
    missByDay[day] = miss;
    return ivs;
  }
  /* 某天的区间表（纯函数导出，node 可测） */
  function dayIvs(day) {
    return day >= 5 ? weekendIvs(day) : weekdayIvs(day);
  }

  /* ------------------------------------------------------------------ *
   * 渲染：工作日一张表、周末一张表；格子 contenteditable 手改
   * ------------------------------------------------------------------ */
  function slotList(from, to, step) {
    var out = [];
    for (var t = from; t < to; t += step) out.push(t);
    return out;
  }

  function buildSheet(kind, days, from, bed, ivsByDay, title, meta, step, extraCls) {
    var wrap = el('div', 'zsheet' + (extraCls ? ' ' + extraCls : ''));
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
    slotList(from, bed, step).forEach(function (t) {
      var tr = el('tr');
      /* 左列时间格也能手改（家长想写 17:30-17:50 班会之类） */
      var tkey = 't' + kind + ':' + t;
      var ttd = el('td', 'tm', ovr[tkey] != null ? ovr[tkey] : fmtMin(t) + '-' + fmtMin(t + step));
      ttd.setAttribute('contenteditable', 'true');
      ttd.setAttribute('data-k', tkey);
      ttd.setAttribute('aria-label', '时间段，可手改');
      tr.appendChild(ttd);
      days.forEach(function (d) {
        /* 一格可能压着好几个小块（20 分钟的作业塞在 30 分钟格里）：
           全列出来用「·」连，不然晚于格起点开始的小块会看不见 */
        var ivs0 = ivsByDay[d];
        var cover = [];
        for (var k = 0; k < ivs0.length; k++) {
          if (ivs0[k].s < t + step && ivs0[k].e > t) cover.push(ivs0[k]);
        }
        var iv = cover.length ? cover[0] : null;
        var td = el('td', 'act' + (iv ? ' ' + iv.cls : '') + (iv ? '' : ' free'));
        var key = kind + d + ':' + t;
        var text = ovr[key] != null ? ovr[key] :
          cover.map(function (c) { return c.label; }).join(' · ');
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
    [['hw', '学校作业'], ['inst', '机构作业'], ['cls', '兴趣班'], ['schul', '在校上课'], ['meal', '吃饭'], ['read', '阅读/午休'], ['', '自由/户外']].forEach(function (p) {
      var s = el('span');
      var i = el('i');
      if (p[0]) i.style.background = p[0] === 'hw' ? '#fdf6e3' : p[0] === 'inst' ? '#f3e8fe' :
        p[0] === 'cls' ? '#e8f0fe' : p[0] === 'schul' ? '#eef1f4' : p[0] === 'meal' ? '#fdeaea' : '#eaf7ec';
      s.appendChild(i);
      s.appendChild(document.createTextNode(p[1]));
      lg.appendChild(s);
    });
    wrap.appendChild(lg);
    return wrap;
  }
  /* 纸上屏幕：210mm 宽按容器缩放（--fit），打印时还原原尺寸 */
  function fit() {
    var stage = $('#sheets');
    var w = stage.clientWidth;
    if (!w) return;
    /* 窄屏不缩放（CSS 里改成横向滑动的可读宽表），宽屏才按容器缩；
       每张表按自己的宽度算（横版 297mm 比竖版 210mm 宽） */
    var narrow = !!(window.matchMedia && window.matchMedia('(max-width:900px)').matches);
    Array.prototype.forEach.call(document.querySelectorAll('.sheet-wrap'), function (wr) {
      var sh = wr.firstChild;
      if (!sh) return;
      var s = narrow ? 1 : Math.min(1, (w - 8) / (sh.offsetWidth || 794));
      wr.style.setProperty('--fit', String(Math.round(s * 1000) / 1000));
      /* 宽度按每张表自己的纸宽（竖 210mm / 横 297mm）；窄屏交回 CSS 横滑 */
      wr.style.width = narrow ? '' : Math.ceil(sh.offsetWidth * s) + 'px';
      wr.style.height = narrow ? '' : Math.ceil(sh.offsetHeight * s) + 'px';
    });
  }
  function render() {
    var host = $('#sheets');
    while (host.firstChild) host.removeChild(host.firstChild);
    var bed = floor30(toMin(cfg.bed) || 21 * 60);
    var dis = floor30(toMin(cfg.dismiss) || 16 * 60 + 30);
    var wstart = floor30(toMin(cfg.wkStart) || 9 * 60);
    var dstart = cfg.noonOn ? (floor30(toMin(cfg.noonDismiss) || 11 * 60 + 30)) : dis;
    var wkDays = [5, 6];
    var ivs = {};
    for (var d = 0; d < 7; d++) ivs[d] = dayIvs(d);

    function put(sheetEl) {
      var wrap = el('div', 'sheet-wrap' +
        (/\ball7\b/.test(sheetEl.className) ? ' wrap-all7' : ''));
      wrap.appendChild(sheetEl);
      host.appendChild(wrap);
    }
    var step = cfg.slot || 30;
    var metaW = ['' + cfg.grade + ' 年级',
      cfg.noonOn ? ('中午放学 ' + cfg.noonDismiss) : ('放学 ' + cfg.dismiss),
      '就寝 ' + fmtMin(bed),
      '作业 ' + hwMin() + ' 分钟', '兴趣班 ' + (cfg.classes || []).length + ' 个'];
    put(buildSheet('d', [0, 1, 2, 3, 4], dstart, bed, ivs,
      '放学后作息表（周一 ~ 周五）', metaW, step));
    if (cfg.wkOn) {
      put(buildSheet('w', wkDays, wstart, bed, ivs,
        '放学后作息表（周六 · 周日）',
        ['' + cfg.grade + ' 年级', '早上 ' + cfg.wkStart + ' 开始', '就寝 ' + fmtMin(bed)], step));
    }
    /* 七天一张横版：屏幕上藏着，打印勾了「七天横版」才露出来 */
    put(buildSheet('a', [0, 1, 2, 3, 4, 5, 6], cfg.wide7 ? floor30(8 * 60) : Math.min(dstart, wstart), bed, ivs,
      '放学后作息表（周一 ~ 周日）', metaW, step, 'all7'));
    document.body.classList.toggle('print7', !!cfg.wide7);
    var pg = $('#pagesize');
    if (pg) pg.textContent = cfg.wide7
      ? '@page{size:A4 landscape;margin:10mm}'
      : '@page{size:A4 portrait;margin:12mm}';
    bindCells(host);
    fit();
    var misses = [];
    for (var d2 = 0; d2 < 7; d2++) {
      (missByDay[d2] || []).forEach(function (lb) { misses.push(DAY_NAMES[d2] + '·' + lb); });
    }
    var st = $('#status');
    if (st) st.textContent = '建议作息 · 格子可手改' +
      (misses.length ? ' · 没塞进：' + misses.join('、') + '（调时间或手改）' : '');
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
    cfg.hw = $('#hwAuto').checked ? 'auto' : 'custom';
    cfg.hwCustom = parseInt($('#hwMin').value, 10) || 30;
    cfg.outdoor = parseInt($('#outdoor').value, 10) || 40;
    cfg.wkOn = $('#wkOn').checked ? 1 : 0;
    cfg.wkStart = $('#wkStart').value || '09:00';
    cfg.noonOn = $('#noonOn').checked ? 1 : 0;
    cfg.noonDismiss = $('#noonDismiss').value || '11:30';
    cfg.napMin = parseInt($('#napMin').value, 10) || 0;
    cfg.schoolBack = $('#schoolBack').value || '13:30';
    cfg.slot = parseInt($('#slotMin').value, 10) || 30;
    cfg.wide7 = $('#paperDir').value === 'land' ? 1 : 0;
    cfg.classes = [];
    Array.prototype.forEach.call(document.querySelectorAll('#clsRows .clsrow'), function (row) {
      var days = [];
      Array.prototype.forEach.call(row.querySelectorAll('.cdays input:checked'), function (cb) {
        days.push(parseInt(cb.value, 10));
      });
      var name = row.querySelector('.cname').value.trim();
      var s = row.querySelector('.cs').value, e = row.querySelector('.ce').value;
      /* 机构布置的周作业：任务 + 星期几 + 分钟 */
      var home = [];
      Array.prototype.forEach.call(row.querySelectorAll('.hrow'), function (hr) {
        var task = hr.querySelector('.htask').value.trim();
        var hd = [];
        Array.prototype.forEach.call(hr.querySelectorAll('.hdays input:checked'), function (cb) {
          hd.push(parseInt(cb.value, 10));
        });
        var min = Math.min(120, Math.max(5, parseInt(hr.querySelector('.hmin').value, 10) || 20));
        if (!task || !hd.length) return;
        home.push({ task: task, days: hd, min: min });
      });
      if (!days.length || !s || !e) {
        /* 班没勾星期也留着作业（有的机构只布置作业不上课） */
        if (home.length) cfg.classes.push({ name: name || '兴趣班', days: [], start: '', end: '', home: home });
        return;
      }
      cfg.classes.push({ name: name || '兴趣班', days: days, start: s, end: e, home: home });
    });
    /* 学校作业分学科 */
    cfg.school = [];
    Array.prototype.forEach.call(document.querySelectorAll('#schoolRows .srow'), function (row) {
      var name = row.querySelector('.sname').value.trim();
      var min = parseInt(row.querySelector('.smin').value, 10) || 0;
      if (!name || !min) return;
      cfg.school.push({ name: name, min: min });
    });
  }
  function syncHints() {
    var bh = $('#bedHint');
    if (bh) bh.textContent = cfg.grade <= 2
      ? '一、二年级建议 21:00 前睡（睡足 10 小时）。'
      : '三到六年级建议 21:30 前睡（睡足 10 小时）。';
    var hh = $('#hwHint');
    if (hh) hh.textContent = cfg.hw === 'auto'
      ? '现在按年级自动：一/二年级 30 分钟，三/四年级 40 分钟，五/六年级 50 分钟；想自定义取消勾上面的勾。'
      : '现在自定义：' + hwMin() + ' 分钟 / 天（没排学科时一整天学校作业就这么长）。';
    var hm = $('#hwMin');
    if (hm) hm.disabled = cfg.hw === 'auto';
    ['#noonDismiss', '#napMin', '#schoolBack'].forEach(function (s) {
      var n = $(s);
      if (n) n.disabled = !cfg.noonOn;
    });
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
    /* 机构周作业子行：任务 + 星期几 + 分钟（英孚 app 练习、阅读作业之类） */
    var chom = el('div', 'chom');
    (c.home || []).forEach(function (h) { addHomRow(chom, h); });
    var addH = el('button', 'btn chadd', '＋ 机构作业');
    addH.type = 'button';
    addH.addEventListener('click', function () {
      addHomRow(chom, null);
    });
    chom.appendChild(addH);
    row.appendChild(chom);
    /* 行内控件各自绑 change（后加的行也要能改） */
    name.addEventListener('change', onChange);
    Array.prototype.forEach.call(days.querySelectorAll('input'), function (cb) {
      cb.addEventListener('change', onChange);
    });
    cs.addEventListener('change', onChange);
    ce.addEventListener('change', onChange);
    $('#clsRows').appendChild(row);
  }
  function addSchoolRow(s) {
    s = s || { name: '', min: 20 };
    var row = el('div', 'srow');
    var name = el('input', 'sname');
    name.type = 'text';
    name.value = s.name;
    name.placeholder = '学科，如语文 / 数学 / 英语';
    name.setAttribute('aria-label', '学科名字');
    row.appendChild(name);
    var min = el('input', 'smin');
    min.type = 'number';
    min.min = '5'; min.max = '120'; min.step = '5';
    min.value = String(s.min || 20);
    min.setAttribute('aria-label', '学科作业分钟数');
    row.appendChild(min);
    var del = el('button', 'cdel', '删');
    del.type = 'button';
    del.setAttribute('aria-label', '删除这个学科');
    del.addEventListener('click', function () {
      row.parentNode.removeChild(row);
      onChange();
    });
    row.appendChild(del);
    name.addEventListener('change', onChange);
    min.addEventListener('change', onChange);
    $('#schoolRows').appendChild(row);
  }
  function addHomRow(chom, h) {
    h = h || { task: '', days: [], min: 20 };
    var hr = el('div', 'hrow');
    var task = el('input', 'htask');
    task.type = 'text';
    task.value = h.task;
    task.placeholder = '任务，如 app 练习 / 阅读打卡';
    task.setAttribute('aria-label', '机构作业任务');
    hr.appendChild(task);
    var hd = el('span', 'hdays');
    for (var d = 0; d < 7; d++) {
      var lb = el('label');
      var cb = el('input');
      cb.type = 'checkbox';
      cb.value = String(d);
      cb.checked = h.days.indexOf(d) >= 0;
      lb.appendChild(cb);
      lb.appendChild(document.createTextNode(DAY_NAMES[d].charAt(1)));
      hd.appendChild(lb);
    }
    hr.appendChild(hd);
    var sel = el('input', 'hmin');
    sel.type = 'number';
    sel.min = '5'; sel.max = '120'; sel.step = '5';
    sel.value = String(h.min || 20);
    sel.setAttribute('aria-label', '机构作业分钟数');
    hr.appendChild(sel);
    var del = el('button', 'cdel', '删');
    del.type = 'button';
    del.setAttribute('aria-label', '删除这条机构作业');
    del.addEventListener('click', function () {
      hr.parentNode.removeChild(hr);
      onChange();
    });
    hr.appendChild(del);
    task.addEventListener('change', onChange);
    Array.prototype.forEach.call(hd.querySelectorAll('input'), function (cb) {
      cb.addEventListener('change', onChange);
    });
    sel.addEventListener('change', onChange);
    chom.insertBefore(hr, chom.lastChild);   /* 插在「＋ 机构作业」按钮前 */
  }
  function onChange() {
    readCfg();
    saveCfg();
    syncHints();
    render();
  }
  function bind() {
    ['#grade', '#dismiss', '#travel', '#bed', '#dinner', '#hwAuto', '#hwMin', '#outdoor', '#wkStart',
     '#noonOn', '#noonDismiss', '#napMin', '#schoolBack', '#slotMin', '#paperDir'].forEach(function (s) {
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
    $('#schoolAdd').addEventListener('click', function () {
      addSchoolRow();
      onChange();
    });
    $('#clearOv').addEventListener('click', function () {
      ovr = {};
      saveOvr();
      render();
    });
    $('#print').addEventListener('click', function () { window.print(); });
    window.addEventListener('resize', fit);
  }
  function fillControls() {
    $('#grade').value = String(cfg.grade);
    $('#dismiss').value = cfg.dismiss;
    $('#travel').value = String(cfg.travel);
    $('#bed').value = cfg.bed;
    $('#dinner').value = cfg.dinner;
    $('#hwAuto').checked = cfg.hw === 'auto';
    $('#hwMin').value = String(cfg.hwCustom || 30);
    $('#hwMin').disabled = cfg.hw === 'auto';
    $('#outdoor').value = String(cfg.outdoor);
    $('#wkOn').checked = !!cfg.wkOn;
    $('#wkStart').value = cfg.wkStart;
    $('#noonOn').checked = !!cfg.noonOn;
    $('#noonDismiss').value = cfg.noonDismiss;
    $('#napMin').value = String(cfg.napMin || 0);
    $('#schoolBack').value = cfg.schoolBack;
    $('#slotMin').value = String(cfg.slot || 30);
    $('#paperDir').value = cfg.wide7 ? 'land' : 'port';
    (cfg.classes || []).forEach(function (c) { addClassRow(c); });
    if (!(cfg.classes || []).length) addClassRow(null);   /* 空着一行给家长起手 */
    (cfg.school || []).forEach(function (s) { addSchoolRow(s); });
    if (!(cfg.school || []).length) addSchoolRow(null);  /* 空着一行给家长起手 */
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