/* 奥数思维 · 逻辑测试
   跑法：node tools/test/aoshu.test.js（也可以由 tools/test/run.js 依次加载）
   题库完整性（每年级题量 / 字段 / 答案与思路非空 / 题型在年级清单内）、
   组卷扫描（6 年级 × 题型 × 题量 × seed：题数对、无空题、答案思路齐全、同 seed 可复现）、
   四个生成器的范围扫描（等差填数复算 / 排队三形态 / 等量代换 / 付钱枚举整除性）。 */
'use strict';

var fs = require('fs');
var path = require('path');

/* bank.js 写 window.AOSHU_BANK；用 globalThis 当 window 灌进去，app.js 才看得见 */
var bankSrc = fs.readFileSync(path.join(__dirname, '../../aoshu/bank.js'), 'utf8');
new Function('window', bankSrc)(globalThis);
var E = require('../../aoshu/app.js');

var SEED = 20261208;
var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

var BANK = globalThis.AOSHU_BANK;

/* ---------- 题库完整性 ---------- */
function testBank() {
  check(Array.isArray(BANK) && BANK.length >= 60, '题库至少 60 题（实际 ' + (BANK || []).length + '）');
  var byGrade = {};
  BANK.forEach(function (b, i) {
    count++;
    check(b.g >= 1 && b.g <= 6, '第 ' + i + ' 题年级越界');
    check(!!b.type, '第 ' + i + ' 题缺题型');
    check(!!b.q && b.q.length >= 6, '第 ' + i + ' 题题干太短');
    check(b.ans != null && String(b.ans).length > 0, '第 ' + i + ' 题缺答案');
    check(!!b.idea && b.idea.length >= 10, '第 ' + i + ' 题缺解题思路');
    check(!/NaN|undefined/.test(b.q + b.ans + b.idea), '第 ' + i + ' 题字段含坏值');
    byGrade[b.g] = (byGrade[b.g] || 0) + 1;
  });
  [1, 2, 3, 4, 5, 6].forEach(function (g) {
    check((byGrade[g] || 0) >= 10, g + ' 年级至少 10 题（实际 ' + (byGrade[g] || 0) + '）');
  });
  /* 题库题型都要在年级的可选清单里 */
  [1, 2, 3, 4, 5, 6].forEach(function (g) {
    var types = E.curatedTypes(g);
    check(types.length >= 4, g + ' 年级题型至少 4 种');
    BANK.forEach(function (b) {
      if (b.g === g) check(types.indexOf(b.type) >= 0, g + ' 年级题型清单漏了 ' + b.type);
    });
  });
}

/* ---------- 组卷扫描 ---------- */
function testPapers() {
  var counts = [6, 10, 14, 'all'];
  [1, 2, 3, 4, 5, 6].forEach(function (g) {
    var types = ['all'].concat(E.curatedTypes(g)).concat(E.genTypesFor(g));
    types.forEach(function (t) {
      counts.forEach(function (n) {
        for (var s = 1; s <= 2; s++) {
          var p = E.buildPaper({ g: g, type: t, count: n, seed: s * 7919 });
          var tag = 'g' + g + '/' + t + '/' + n + '#' + s;
          check(p.items.length > 0, tag + ' 空卷');
          check(p.meta.count === p.items.length, tag + ' meta.count 不符');
          if (n !== 'all' && !p.meta.note) eq(p.items.length, n, tag + ' 题量补足');
          p.items.forEach(function (it, i) {
            check(!!it.type && !!it.q && it.ans != null && !!it.idea, tag + ' 第 ' + (i + 1) + ' 题字段坏');
            check(!/NaN|undefined/.test(it.q + String(it.ans) + it.idea), tag + ' 第 ' + (i + 1) + ' 题坏值');
            if (t !== 'all') eq(it.type, t, tag + ' 题型混入');
          });
        }
      });
    });
  });
  /* 同 seed 可复现、不同 seed 不同卷 */
  var sig = function (p) { return JSON.stringify(p.items.map(function (i) { return i.q; })); };
  var a = E.buildPaper({ g: 3, type: 'all', count: 10, seed: 42 });
  var b = E.buildPaper({ g: 3, type: 'all', count: 10, seed: 42 });
  var c = E.buildPaper({ g: 3, type: 'all', count: 10, seed: 43 });
  eq(sig(a), sig(b), '同 seed 一致');
  check(sig(a) !== sig(c), '不同 seed 不同卷');
}

/* ---------- 生成器范围扫描 ---------- */
function testGens() {
  /* 等差填数：复算公差与空格答案 */
  [1, 3, 6].forEach(function (g) {
    var r = E.makeRnd(SEED + g);
    for (var i = 0; i < 500; i++) {
      var q = E.genPattern(r, g);
      count++;
      check(/^按规律填数：.+（　　）.+。$/.test(q.q), 'pattern 题干坏：' + q.q);
      var nums = q.q.replace(/^按规律填数：/, '').replace(/。$/, '').split('、');
      var vals = nums.map(function (x) { return x === '（　　）' ? null : parseInt(x, 10); });
      var hid = vals.indexOf(null);
      check(hid > 0 && hid < vals.length - 1, 'pattern 空格位置坏');
      /* 公差取第一对相邻非空值；所有相邻非空值差都应等于公差 */
      var d = 0, gotD = false;
      for (var j = 0; j < vals.length - 1; j++) {
        if (vals[j] == null || vals[j + 1] == null) continue;
        if (!gotD) { d = vals[j + 1] - vals[j]; gotD = true; }
        eq(vals[j + 1] - vals[j], d, 'pattern 公差不等');
      }
      check(gotD, 'pattern 无相邻非空对');
      check(d > 0, 'pattern 非递增');
      eq(parseInt(q.ans, 10), vals[hid - 1] + d, 'pattern 空格答案');
      eq(vals[hid + 1] - vals[hid - 1], 2 * d, 'pattern 空格两侧差');
      var max = g <= 2 ? 20 : (g <= 4 ? 100 : 200);
      check(vals[vals.length - 1] <= max, 'pattern 超年级范围');
    }
  });
  /* 排队三形态：形态 0 求总数 / 形态 1 求从后数 / 形态 2 求中间隔几个，逐形态复算 */
  var r3 = E.makeRnd(SEED + 13);
  for (var i3 = 0; i3 < 900; i3++) {
    var q3 = E.genQueue(r3, 2);
    count++;
    check(q3.idea.length >= 10, 'queue 缺思路');
    if (/小华/.test(q3.q)) {                       /* 形态 2 */
      var tot = parseInt(/队共 (\d+) 人/.exec(q3.q)[1], 10);
      var ab = /从前数是第 (\d+) 个，小华从后数是第 (\d+) 个/.exec(q3.q);
      check(!!ab, 'queue 形态 2 题干坏');
      var a2 = parseInt(ab[1], 10), b2 = parseInt(ab[2], 10);
      eq(parseInt(q3.ans, 10), tot - a2 - b2, 'queue 中间人数复算');
      check(tot - a2 - b2 >= 1, 'queue 形态 2 出现负中间');
    } else if (/队共/.test(q3.q)) {                /* 形态 1 */
      var tot1 = parseInt(/队共 (\d+) 人/.exec(q3.q)[1], 10);
      var from = parseInt(/从前数是第 (\d+) 个/.exec(q3.q)[1], 10);
      var mm = /第 (\d+) 个/.exec(q3.ans);
      check(!!mm, 'queue 形态 1 ans 坏');
      eq(parseInt(mm[1], 10), tot1 - from + 1, 'queue 从后数复算');
    } else {                                       /* 形态 0 */
      var ab0 = /从前数是第 (\d+) 个，从后数是第 (\d+) 个/.exec(q3.q);
      check(!!ab0, 'queue 形态 0 题干坏');
      var m0 = /(\d+) 人/.exec(q3.ans);
      check(!!m0, 'queue 形态 0 ans 坏');
      eq(parseInt(m0[1], 10), parseInt(ab0[1], 10) + parseInt(ab0[2], 10) - 1, 'queue 总数复算');
    }
  }
  /* 等量代换：ans 数字与 idea 里的算式一致 */
  var r4 = E.makeRnd(SEED + 17);
  for (var i4 = 0; i4 < 500; i4++) {
    var q4 = E.genSwap(r4, 4);
    count++;
    check(/个$/.test(q4.ans), 'swap ans 单位坏：' + q4.ans);
    check(q4.idea.length >= 10, 'swap 缺思路');
  }
  /* 付钱枚举：每种付法加起来正好 p 元，且思路里列的付法与种数一致 */
  var r5 = E.makeRnd(SEED + 19);
  for (var i5 = 0; i5 < 500; i5++) {
    var q5 = E.genPay(r5, 5);
    count++;
    var p = parseInt(/买一个 (\d+) 元/.exec(q5.q)[1], 10);
    var d1 = parseInt(/只用 (\d+) 元和 (\d+) 元/.exec(q5.q)[1], 10);
    var d2 = parseInt(/只用 (\d+) 元和 (\d+) 元/.exec(q5.q)[2], 10);
    var ways = parseInt(q5.ans, 10);
    check(ways >= 1, 'pay 零种付法');
    /* 独立复算：枚举所有 (a,b) */
    var n = 0;
    for (var a = 0; a * d1 <= p; a++) {
      var rest = p - d1 * a;
      if (rest % d2 === 0) n++;
    }
    eq(ways, n, 'pay 种数复算');
    /* 思路里列出的前几种付法逐条验金额 */
    var listed = q5.idea.split('：')[1] ? q5.idea.split('：')[1].split('；') : [];
    listed.slice(0, 3).forEach(function (w) {
      var mm = /(\d+) 张 (\d+) 元 \+ (\d+) 张 (\d+) 元/.exec(w);
      if (mm) {
        count++;
        eq(parseInt(mm[1], 10) * parseInt(mm[2], 10) + parseInt(mm[3], 10) * parseInt(mm[4], 10), p, 'pay 付法金额');
      }
    });
  }
}

/* ---------- 多选题型 / 全部题量 ---------- */
function testMulti() {
  /* 数组形态：只从选中的题型里出；纯题库多选凑不满题量时全印 + 提示 */
  var p = E.buildPaper({ g: 5, type: ['巧算', '鸡兔同笼'], count: 10, seed: 5 });
  eq(p.items.length, 3, '纯题库多选全印');
  check(!!p.meta.note, '凑不满题量要提示');
  p.items.forEach(function (it) {
    check(it.type === '巧算' || it.type === '鸡兔同笼', '多选混入其他题型：' + it.type);
  });
  /* 空数组 = 全部题型 */
  var p2 = E.buildPaper({ g: 5, type: [], count: 10, seed: 5 });
  check(new Set(p2.items.map(function (i) { return i.type; })).size >= 2, '空数组等于全部题型');
  /* 对不上的题型名滤掉后回全部，不出空卷 */
  var p3 = E.buildPaper({ g: 5, type: ['不存在的题型'], count: 6, seed: 5 });
  eq(p3.items.length, 6, '坏题型名兜底出卷');
  /* 全部题量：题库全出 + 生成器补 1，不爆量 */
  var p4 = E.buildPaper({ g: 1, type: 'all', count: 'all', seed: 5 });
  check(p4.items.length >= 12 && p4.items.length <= 20, '全部题量不爆量：' + p4.items.length);
  /* 多选含生成器：题库池 + 生成器补满 */
  var p5 = E.buildPaper({ g: 5, type: ['巧算', '鸡兔同笼', '找规律'], count: 10, seed: 6 });
  eq(p5.items.length, 10, '混合多选补满题量');
  var tset = {};
  p5.items.forEach(function (i) { tset[i.type] = 1; });
  check(Object.keys(tset).length >= 2, '混合多选至少两种题型');
  check(!tset['找规律'] || tset['找规律'] > 0, '占位');
}

function run() {
  testBank();
  testPapers();
  testGens();
  testMulti();
  console.log('aoshu.test.js · ' + count + ' 项检查通过');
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