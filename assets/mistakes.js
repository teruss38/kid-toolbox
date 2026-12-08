/* 错题本（本地，跨工具共用）
   ---------------------------------------------------------------
   各工具答错时调 Mistakes.add()，错题本页面读 Mistakes.list()。

   口算：Mistakes.add({ type:'kousuan', a:9, op:'+', b:5, ans:14 })
   口算链式题（连加连减/加减混合）多带一节：
     Mistakes.add({ type:'kousuan', a:2, op:'+', b:3, op2:'+', c:4, ans:9 })
   汉字：Mistakes.add({ type:'hanzi', ch:'水' })

   存储：localStorage['kt.mistakes.v1'] = [{ key, type, ts, data }]
   同一个 key 只留最新一条，按时间倒序，最多 200 条。
   单词的错词仍然存在 words 那边的 words_wrong_v1（生词本），这里不重复记。
*/
(function (global) {
  'use strict';

  var KEY = 'kt.mistakes.v1';
  var MAX = 200;

  function load() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* 隐私模式存不了就算 */ }
  }
  function keyOf(e) {
    if (e.type === 'kousuan') {
      /* 链式题把第二节也拼进键里：2+3+4 和 2+3 是两道题，各留一条 */
      var k = 'kou:' + e.a + e.op + e.b;
      if (e.c != null && e.op2) k += e.op2 + e.c;
      return k;
    }
    if (e.type === 'hanzi') return 'han:' + e.ch;
    return 'x:' + Math.random().toString(36).slice(2);
  }
  function payloadOf(e) {
    if (e.type === 'kousuan') {
      var p = { a: e.a, op: e.op, b: e.b, ans: e.ans };
      if (e.c != null && e.op2) { p.op2 = e.op2; p.c = e.c; }
      return p;
    }
    if (e.type === 'hanzi') return { ch: e.ch };
    return e.data || {};
  }

  function add(entry) {
    if (!entry || !entry.type) return;
    var key = keyOf(entry);
    var list = load().filter(function (x) { return x.key !== key; });
    list.unshift({ key: key, type: entry.type, ts: Date.now(), data: payloadOf(entry) });
    if (list.length > MAX) list = list.slice(0, MAX);
    save(list);
  }

  function list(type) {
    var all = load();
    return type ? all.filter(function (x) { return x.type === type; }) : all;
  }

  function count(type) {
    return list(type).length;
  }

  function remove(key) {
    save(load().filter(function (x) { return x.key !== key; }));
  }

  function clear(type) {
    if (!type) { save([]); return; }
    save(load().filter(function (x) { return x.type !== type; }));
  }

  /* ---------- 口算错题技能归类（错题本「弱项扫描」用） ----------
     借鉴知识图谱的「先修 / 标签」思路：错一道题不说"再做十道"，
     而是归到技能点上给补法。纯函数，node 里可直接单测。 */
  var SKILL_TIPS = {
    '加进位': '先练 3 分钟「哪一位满十向前进 1」的口算，再回到进位题。',
    '加不进位': '练竖式对齐：数位对齐、进位写清楚，再练一遍。',
    '减退位': '先练「借 1 当 10」的口算，让孩子说出从哪一位借的。',
    '减不退位': '检查对齐和退位标记，再练一遍。',
    '乘法口诀': '口诀还没自动化：每天 5 分钟口诀卡，边翻边念。',
    '多位数乘': '先把口诀部分的积练熟，再练逐位相乘、进位写出来。',
    '除法有余': '复习「余数必须比除数小」和试商口诀。',
    '除法无余': '先练试商口算：除数乘几最接近而不超。',
    '连算': '先练两步口算（第一步的结果说出来），再看整题。'
  };

  /* 竖式加法有没有进位：任一列满十就算（最后一列的进位丢掉也算进过） */
  function hasCarry(a, b) {
    var carry = 0, any = false;
    a = Math.abs(a); b = Math.abs(b);
    while (a > 0 || b > 0) {
      var s = (a % 10) + (b % 10) + carry;
      if (s >= 10) { carry = 1; any = true; } else { carry = 0; }
      a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return any;
  }
  /* 竖式减法（a ≥ b）有没有退位：任一列不够减就算 */
  function hasBorrow(a, b) {
    var borrow = 0, any = false;
    a = Math.abs(a); b = Math.abs(b);
    while (a > 0) {
      var d = (a % 10) - borrow - (b % 10);
      if (d < 0) { borrow = 1; any = true; } else { borrow = 0; }
      a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return any;
  }

  /* 一条错题记录 → 技能点名；认不出来返回空串 */
  function skillOf(entry) {
    var d = entry && entry.data;
    if (!d) return '';
    if (d.op2 != null || d.c != null) return '连算';
    var a = Number(d.a), b = Number(d.b);
    var op = String(d.op == null ? '' : d.op);
    if (!isFinite(a) || !isFinite(b)) return '';
    if (op === '+') return hasCarry(a, b) ? '加进位' : '加不进位';
    if (op === '-') return hasBorrow(a, b) ? '减退位' : '减不退位';
    if (op === '×') return (a < 10 && b < 10) ? '乘法口诀' : '多位数乘';
    if (op === '÷') return (b > 0 && a % b !== 0) ? '除法有余' : '除法无余';
    return '';
  }

  /* 错题列表 → 按技能点聚合，按错得多的排前面，带补法 */
  function skillSummary(entries) {
    var counts = {};
    (Array.isArray(entries) ? entries : []).forEach(function (e) {
      var s = skillOf(e);
      if (s) counts[s] = (counts[s] || 0) + 1;
    });
    var out = [];
    Object.keys(counts).forEach(function (s) {
      out.push({ skill: s, n: counts[s], tip: SKILL_TIPS[s] || '' });
    });
    out.sort(function (x, y) { return y.n - x.n; });
    return out;
  }

  global.Mistakes = {
    KEY: KEY,
    add: add,
    list: list,
    count: count,
    remove: remove,
    clear: clear,
    skillOf: skillOf,
    skillSummary: skillSummary,
    SKILL_TIPS: SKILL_TIPS
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* node 里跑测试用 */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = (typeof window !== 'undefined' ? window : globalThis).Mistakes;
}
