/* 练习成绩（本地，跨工具共用）
   ---------------------------------------------------------------
   各工具练完一轮调 Stats.log()，学习周报读 Stats.summary() / topWrong()。

     Stats.log({ tool:'kousuan', subject:'math', total:40, ok:37 })
     Stats.log({ tool:'phonics', subject:'en', total:10, ok:8 })

   存储：localStorage['kt.stats.v1'] = [{ tool, subject, total, ok, ts, day, n }]
   - 同一天 + 同一工具 + 同一科目合并成一条，累加 total / ok / n（n = 练了几轮），省空间
   - 按时间倒序，最多 500 条
   - 全部本地，不联网；localStorage 不可用时安静降级（读返回空，写忽略）

   日期口径：全部按浏览器本地日历日，day 形如 2026-12-04。
   range/summary 按自然日筛选，周一 00:00 到周日 23:59 都算这一周。
*/
(function (global) {
  'use strict';

  var KEY = 'kt.stats.v1';
  var MAX = 500;
  var MISTAKES_KEY = 'kt.mistakes.v1';

  /* 周报表格的固定顺序：口算 / 自然拼读 / 听写 / 单词 */
  var TOOL_ORDER = { kousuan: 0, phonics: 1, dictation: 2, words: 3 };

  /* ---------------- 小工具 ---------------- */
  function store() {
    try { return global.localStorage || null; } catch (e) { return null; }
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function isoDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function dayOf(ts) {
    var d = new Date(Number(ts) || 0);
    return isoDate(d);
  }
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), da = parseInt(m[3], 10);
    var d = new Date(y, mo - 1, da, 0, 0, 0, 0);
    if (d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== da) return null;
    return d;
  }
  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 0, 0, 0, 0);
  }
  function safeInt(v, def) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) return def;
    return Math.floor(n);
  }
  function rateOf(ok, total) {
    return total > 0 ? Math.round(ok * 100 / total) : 0;
  }
  function byToolOrder(a, b) {
    var oa = TOOL_ORDER[a.tool];
    var ob = TOOL_ORDER[b.tool];
    if (oa == null) oa = 99;
    if (ob == null) ob = 99;
    if (oa !== ob) return oa - ob;
    if (a.subject === b.subject) return 0;
    return a.subject < b.subject ? -1 : 1;
  }

  /* ---------------- 读写 ---------------- */
  function loadRaw() {
    var s = store();
    if (!s) return [];
    var raw;
    try { raw = s.getItem(KEY); } catch (e) { return []; }
    if (!raw) return [];
    var arr;
    try { arr = JSON.parse(raw); } catch (e) { return []; }
    return Array.isArray(arr) ? arr : [];
  }

  /* 坏数据一律丢掉：工具 / 科目空、题量不是正数、ok 越界都修或不收 */
  function clean(entry) {
    if (!entry || typeof entry !== 'object') return null;
    var tool = String(entry.tool == null ? '' : entry.tool).replace(/\s+/g, '');
    var subject = String(entry.subject == null ? '' : entry.subject).replace(/\s+/g, '');
    if (!tool || !subject) return null;

    var total = safeInt(entry.total, 0);
    var ok = safeInt(entry.ok, 0);
    if (total <= 0) return null;
    if (ok > total) ok = total;

    var ts = Number(entry.ts);
    if (!isFinite(ts) || ts <= 0) ts = Date.now();
    var day = String(entry.day == null ? '' : entry.day);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) day = dayOf(ts);

    var n = safeInt(entry.n, 1);
    if (n < 1) n = 1;

    return { tool: tool, subject: subject, total: total, ok: ok, ts: ts, day: day, n: n };
  }

  function load() {
    var out = [];
    var arr = loadRaw();
    for (var i = 0; i < arr.length; i++) {
      var e = clean(arr[i]);
      if (e) out.push(e);
    }
    if (out.length > MAX) out = out.slice(0, MAX);
    return out;
  }

  function save(list) {
    var s = store();
    if (!s) return false;
    try {
      s.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;                 /* 隐私模式 / 配额满：不影响练习本身 */
    }
  }

  /* ---------------- 记录 ---------------- */
  /* 同一天 + 同工具 + 同科目合并；返回 true 表示存下了（或至少尝试了） */
  function log(entry) {
    var e = clean(entry);
    if (!e) return false;

    var list = load();
    var found = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].day === e.day && list[i].tool === e.tool && list[i].subject === e.subject) {
        found = i;
        break;
      }
    }

    if (found >= 0) {
      var old = list[found];
      e.total += old.total;
      e.ok += old.ok;
      e.n += old.n;
      if (e.ok > e.total) e.ok = e.total;
      list.splice(found, 1);
    }
    list.unshift(e);

    /* 新的在前，超出上限丢最旧的 */
    if (list.length > MAX) list = list.slice(0, MAX);
    save(list);
    return true;
  }

  /* 全部记录（已清洗，存储顺序：新的在前） */
  function list() {
    return load();
  }

  /* 把 from / to 统一成自然日：支持 'YYYY-MM-DD' / Date / 时间戳 */
  function dayBound(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      return parseISO(v) ? v : null;
    }
    var ts = (v instanceof Date) ? v.getTime() : Number(v);
    return isFinite(ts) ? dayOf(ts) : null;
  }

  function filterEntries(from, to) {
    var fromDay = dayBound(from);
    var toDay = dayBound(to);
    if (fromDay && toDay && fromDay > toDay) return [];
    var all = load();
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (fromDay && e.day < fromDay) continue;
      if (toDay && e.day > toDay) continue;
      out.push(e);
    }
    return out;
  }

  /* 指定日期段内的原始记录（周报算练习次数 / 连续天数用） */
  function records(from, to) {
    return filterEntries(from, to);
  }

  function emptySummary() {
    return { byTool: [], totalQ: 0, totalOk: 0, rate: 0 };
  }

  /* 汇总：byTool 按 工具 + 科目 分组，days = 有记录的自然日数 */
  function summary(from, to) {
    var listIn = filterEntries(from, to);
    if (!listIn.length) return emptySummary();

    var groups = {};
    var order = [];
    var totalQ = 0, totalOk = 0;

    for (var i = 0; i < listIn.length; i++) {
      var e = listIn[i];
      var key = e.tool + '\u0000' + e.subject;
      var g = groups[key];
      if (!g) {
        g = groups[key] = {
          tool: e.tool, subject: e.subject, total: 0, ok: 0, days: {}, dayCount: 0
        };
        order.push(key);
      }
      g.total += e.total;
      g.ok += e.ok;
      if (!Object.prototype.hasOwnProperty.call(g.days, e.day)) {
        g.days[e.day] = 1;
        g.dayCount++;
      }
      totalQ += e.total;
      totalOk += e.ok;
    }

    var byTool = [];
    for (var j = 0; j < order.length; j++) {
      var x = groups[order[j]];
      if (!x.total) continue;
      byTool.push({
        tool: x.tool,
        subject: x.subject,
        total: x.total,
        ok: x.ok,
        rate: rateOf(x.ok, x.total),
        days: x.dayCount
      });
    }
    byTool.sort(byToolOrder);

    return {
      byTool: byTool,
      totalQ: totalQ,
      totalOk: totalOk,
      rate: rateOf(totalOk, totalQ)
    };
  }

  /* 最近 days 天（含今天）的汇总；days 不合法时返回空结构 */
  function range(days) {
    var n = parseInt(days, 10);
    if (!(n > 0)) return emptySummary();
    if (n > 3660) n = 3660;
    var today = new Date();
    var from = addDays(today, -(n - 1));
    return summary(isoDate(from), isoDate(today));
  }

  /* ---------------- 错题 Top N ---------------- */
  function loadMistakes() {
    var s = store();
    if (!s) return [];
    var raw;
    try { raw = s.getItem(MISTAKES_KEY); } catch (e) { return []; }
    if (!raw) return [];
    var arr;
    try { arr = JSON.parse(raw); } catch (e) { return []; }
    return Array.isArray(arr) ? arr : [];
  }

  /* 错题条目的显示标签：口算 9+5、汉字 水、单词 cat */
  function wrongLabel(entry) {
    if (!entry || typeof entry !== 'object') return '';
    var d = (entry.data && typeof entry.data === 'object') ? entry.data : {};
    var type = String(entry.type == null ? '' : entry.type);
    if (type === 'kousuan') {
      if (d.a == null || d.b == null || d.op == null) return '';
      return String(d.a) + String(d.op) + String(d.b);
    }
    if (type === 'hanzi') {
      return String(d.ch == null ? '' : d.ch).replace(/\s+/g, '');
    }
    if (type === 'word') {
      return String(d.w == null ? (d.word == null ? '' : d.word) : d.w)
        .replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    }
    var fallback = d.ch != null ? d.ch : (d.w != null ? d.w : (d.word != null ? d.word : d.label));
    return String(fallback == null ? '' : fallback).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  function timeBound(v, endOfDay) {
    if (v == null || v === '') return null;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      var d = parseISO(v);
      if (!d) return null;
      if (!endOfDay) return d.getTime();
      return addDays(d, 1).getTime() - 1;       /* 当天最后一毫秒 */
    }
    var ts = (v instanceof Date) ? v.getTime() : Number(v);
    return isFinite(ts) ? ts : null;
  }

  /* 按出现次数排序；同次数时新的在前，再按标签排序（结果稳定） */
  function topWrong(from, to, limit) {
    var n = parseInt(limit, 10);
    if (!(n > 0)) n = 10;
    if (n > 100) n = 100;

    var fromTs = timeBound(from, false);
    var toTs = timeBound(to, true);
    if (fromTs != null && toTs != null && fromTs > toTs) return [];

    var entries = loadMistakes();
    var groups = {};
    var order = [];

    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e || typeof e !== 'object') continue;
      var ts = Number(e.ts);
      if (!isFinite(ts)) continue;
      if (fromTs != null && ts < fromTs) continue;
      if (toTs != null && ts > toTs) continue;

      var label = wrongLabel(e);
      if (!label) continue;
      var type = String(e.type == null ? '' : e.type);
      var key = type + '\u0000' + label;
      var g = groups[key];
      if (!g) {
        g = groups[key] = { label: label, count: 0, type: type, last: ts };
        order.push(key);
      }
      g.count++;
      if (ts > g.last) g.last = ts;
    }

    var out = [];
    for (var j = 0; j < order.length; j++) {
      var x = groups[order[j]];
      out.push({ label: x.label, count: x.count, type: x.type, last: x.last });
    }
    out.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      if (b.last !== a.last) return b.last - a.last;
      if (a.label === b.label) return 0;
      return a.label < b.label ? -1 : 1;
    });
    if (out.length > n) out = out.slice(0, n);

    /* 对外只给约定的三个字段 */
    return out.map(function (x) {
      return { label: x.label, count: x.count, type: x.type };
    });
  }

  /* ---------------- 导出 ---------------- */
  var api = {
    KEY: KEY,
    MAX: MAX,
    log: log,
    list: list,
    records: records,
    summary: summary,
    range: range,
    topWrong: topWrong
  };

  global.Stats = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
