/* 口算练习 · 逻辑测试
   跑法：node tools/test/kousuan.test.js（也可以由 tools/test/run.js 依次加载）
   只测纯逻辑：题型范围、100 题分页去重、同 seed 可复现。 */
'use strict';

var K = require('../../kousuan/app.js');

var SEED = 20261203;
var N = 2000;

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

/* 用固定 seed 连出 N 道题，返回第一处违规的说明；全合格返回 '' */
function scan(type, seed, rule) {
  var gen = K.GEN[type];
  if (typeof gen !== 'function') return 'GEN.' + type + ' 不存在';
  var rnd = K.makeRnd(seed);
  for (var i = 0; i < N; i++) {
    var q = gen(rnd);
    var bad = rule(q, i);
    if (bad) return '第 ' + (i + 1) + ' 题 ' + q.a + ' ' + q.op + ' ' + q.b + ' = ' + q.ans + '：' + bad;
  }
  return '';
}
function only(type, seed, label, rule) {
  var bad = scan(type, seed, rule);
  check(!bad, label + (bad ? '（' + bad + '）' : ''));
}

function run() {
  eq(K.ORDER.length, 5, 'ORDER 是 5 种题型');
  var types = ['add10', 'add20', 'sub20', 'mix100', 'muldiv'];
  for (var i = 0; i < types.length; i++) {
    check(typeof K.GEN[types[i]] === 'function', 'GEN.' + types[i] + ' 是函数');
    check(typeof K.TYPE_NAME[types[i]] === 'string', 'TYPE_NAME.' + types[i] + ' 有中文名');
  }

  /* 10 以内加减：和 ≤ 10、被减数 ≤ 10、减法不出负数 */
  only('add10', SEED + 1, '10 以内 2000 题：和 ≤ 10、减法非负、答案正确', function (q) {
    if (q.op !== '+' && q.op !== '-') return '运算符只能是 + 或 -';
    if (!(q.a >= 1 && q.a <= 10)) return '第一个数不在 1–10';
    if (!(q.b >= 1 && q.b <= 10)) return '第二个数不在 1–10';
    if (q.op === '+' && q.a + q.b > 10) return '和超过 10';
    if (q.op === '-' && q.a - q.b < 0) return '减法出现负数';
    if (q.ans !== (q.op === '+' ? q.a + q.b : q.a - q.b)) return '答案算错';
    return '';
  });

  /* 20 以内加法：和 ≤ 20 */
  only('add20', SEED + 2, '20 以内加法 2000 题：和 ≤ 20、答案正确', function (q) {
    if (q.op !== '+') return '应该是加法';
    if (!(q.a >= 1 && q.b >= 1)) return '两个加数都应该 ≥ 1';
    if (q.a + q.b > 20) return '和超过 20';
    if (q.ans !== q.a + q.b) return '答案算错';
    return '';
  });

  /* 20 以内减法：差 ≥ 0 */
  only('sub20', SEED + 3, '20 以内减法 2000 题：差 ≥ 0、答案正确', function (q) {
    if (q.op !== '-') return '应该是减法';
    if (!(q.a >= 1 && q.a <= 20)) return '被减数不在 1–20';
    if (!(q.b >= 1 && q.b <= 20)) return '减数不在 1–20';
    if (q.a - q.b < 0) return '差是负数';
    if (q.ans !== q.a - q.b) return '答案算错';
    return '';
  });

  /* 100 以内加减：和 ≤ 100、差 ≥ 0 */
  only('mix100', SEED + 4, '100 以内 2000 题：和 ≤ 100、差 ≥ 0、答案正确', function (q) {
    if (q.op !== '+' && q.op !== '-') return '运算符只能是 + 或 -';
    if (!(q.a >= 1 && q.b >= 1)) return '两个数都应该 ≥ 1';
    if (q.op === '+' && q.a + q.b > 100) return '和超过 100';
    if (q.op === '-' && q.a - q.b < 0) return '减法出现负数';
    if (q.ans !== (q.op === '+' ? q.a + q.b : q.a - q.b)) return '答案算错';
    return '';
  });

  /* 表内乘除：乘法 1–9、除法整除 */
  only('muldiv', SEED + 5, '表内乘除 2000 题：乘法 1–9、除法整除', function (q) {
    if (q.op === '×') {
      if (!(q.a >= 1 && q.a <= 9) || !(q.b >= 1 && q.b <= 9)) return '乘数不在 1–9';
      if (q.ans !== q.a * q.b) return '答案算错';
      return '';
    }
    if (q.op !== '÷') return '运算符只能是 × 或 ÷';
    if (!(q.b >= 2 && q.b <= 9)) return '除数不在 2–9';
    if (!(q.ans >= 1 && q.ans <= 9)) return '商不在 1–9';
    if (q.a !== q.ans * q.b) return '不能整除';
    if (q.a > 81) return '被除数超过 81';
    return '';
  });

  /* 100 题只勾「10 以内」：2 页 × 50 题，100 个算式不重复 */
  var sheet = K.generateSheet(['add10'], 100, SEED);
  eq(sheet.pages.length, 2, '100 题只勾 10 以内 → 2 页');
  eq(sheet.pages[0].length, 50, '第 1 页 50 题');
  eq(sheet.pages[1].length, 50, '第 2 页 50 题');

  var flat = [];
  for (var p = 0; p < sheet.pages.length; p++) {
    for (var j = 0; j < sheet.pages[p].length; j++) flat.push(sheet.pages[p][j]);
  }
  eq(flat.length, 100, '两页一共 100 题');

  var seen = {};
  var dup = '';
  var numbering = true;
  for (var k = 0; k < flat.length; k++) {
    var key = flat[k].a + flat[k].op + flat[k].b;
    if (Object.prototype.hasOwnProperty.call(seen, key)) dup = key;
    seen[key] = 1;
    if (flat[k].n !== k + 1) numbering = false;
  }
  eq(dup, '', '100 个算式不重复');
  check(numbering, '题号从 1 连到 100');

  /* 同 seed 两次生成完全一致 */
  var once = JSON.stringify(K.generateSheet(['add20', 'muldiv'], 60, SEED));
  var twice = JSON.stringify(K.generateSheet(['add20', 'muldiv'], 60, SEED));
  eq(once, twice, '同 seed 两次生成完全一致');

  console.log('PASS ' + count + ' 项');
  return count;
}

module.exports = { run: run };

if (require.main === module) {
  try {
    run();
  } catch (e) {
    console.error('FAIL ' + (e && e.message ? e.message : e));
    process.exit(1);
  }
}
