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

  global.Mistakes = {
    KEY: KEY,
    add: add,
    list: list,
    count: count,
    remove: remove,
    clear: clear
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* node 里跑测试用 */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = (typeof window !== 'undefined' ? window : globalThis).Mistakes;
}
