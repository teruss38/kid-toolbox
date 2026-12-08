/* 口算练习 · 逻辑测试
   跑法：node tools/test/kousuan.test.js（也可以由 tools/test/run.js 依次加载）
   只测纯逻辑：题型范围（含链式连加连减）、100 题分页去重、同 seed 可复现、
   手输解析、错题本链式往返、重练卷补题。 */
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
    if (bad) return '第 ' + (i + 1) + ' 题 ' + K.exprText(q) + ' ' + q.ans + '：' + bad;
  }
  return '';
}
function only(type, seed, label, rule) {
  var bad = scan(type, seed, rule);
  check(!bad, label + (bad ? '（' + bad + '）' : ''));
}

function run() {
  eq(K.ORDER.length, 9, 'ORDER 是 9 种题型');
  var types = ['add10', 'chain10', 'add20', 'sub20', 'chain20',
    'mix100', 'chain100', 'muldiv', 'chainMD'];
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

  /* 连加连减 / 加减混合（链式题）：三个数、中间量与得数都在 0~max、答案正确 */
  function chainRule(max) {
    return function (q) {
      if (!K.isChain(q)) return '不是链式题（缺 op2/c）';
      if (q.op !== '+' && q.op !== '-') return '第一个运算符只能是 + 或 -';
      if (q.op2 !== '+' && q.op2 !== '-') return '第二个运算符只能是 + 或 -';
      if (!(q.a >= 1 && q.a <= max)) return '第一个数不在 1–' + max;
      if (!(q.b >= 1 && q.b <= max)) return '第二个数不在 1–' + max;
      if (!(q.c >= 1 && q.c <= max)) return '第三个数不在 1–' + max;
      var mid = q.op === '+' ? q.a + q.b : q.a - q.b;
      if (mid < 0 || mid > max) return '中间量出界：' + mid;
      if (q.ans !== (q.op2 === '+' ? mid + q.c : mid - q.c)) return '答案算错';
      if (q.ans < 0 || q.ans > max) return '得数出界';
      return '';
    };
  }
  only('chain10', SEED + 6, '10 以内连加连减 2000 题：中间量与得数都在 0~10', chainRule(10));
  only('chain20', SEED + 7, '20 以内连加连减 2000 题：中间量与得数都在 0~20', chainRule(20));

  /* 四种形态（连加 / 连减 / 先加后减 / 先减后加）都出得到 */
  var forms = {}, rndF = K.makeRnd(SEED + 8);
  for (var fi = 0; fi < N; fi++) {
    var fq = K.GEN.chain10(rndF);
    var fk = fq.op + fq.op2;
    forms[fk] = (forms[fk] || 0) + 1;
  }
  check(forms['++'] >= 100 && forms['--'] >= 100 && forms['+-'] >= 100 && forms['-+'] >= 100,
    '链式题四种形态都出得到：' + JSON.stringify(forms));

  /* 链式题 100 题：2 页 × 50，全局不重复（按完整算式去重）、题号连续 */
  var csheet = K.generateSheet(['chain10', 'chain20'], 100, SEED + 9);
  eq(csheet.pages.length, 2, '100 题链式 → 2 页');
  var cflat = [];
  for (var cp = 0; cp < csheet.pages.length; cp++) {
    for (var cj = 0; cj < csheet.pages[cp].length; cj++) cflat.push(csheet.pages[cp][cj]);
  }
  eq(cflat.length, 100, '链式两页一共 100 题');
  var cseen = {}, cdup = '', cnum = true;
  for (var ck = 0; ck < cflat.length; ck++) {
    var ckey = K.keyOf(cflat[ck]);
    if (Object.prototype.hasOwnProperty.call(cseen, ckey)) cdup = ckey;
    cseen[ckey] = 1;
    if (cflat[ck].n !== ck + 1) cnum = false;
  }
  eq(cdup, '', '100 道链式题不重复');
  check(cnum, '链式题号从 1 连到 100');
  var chainCount = 0;
  for (var cc = 0; cc < cflat.length; cc++) if (K.isChain(cflat[cc])) chainCount++;
  eq(chainCount, 100, '勾的两种都是链式，出的全是链式题');

  /* 100 以内连加连减（北师大二上/二下第一单元）：中间量与得数 0~100 */
  function chain100Rule(q) {
    if (!K.isChain(q)) return '不是链式题';
    if (q.op !== '+' && q.op !== '-') return '运算符只能是 + 或 -';
    if (q.op2 !== '+' && q.op2 !== '-') return '第二个运算符只能是 + 或 -';
    if (!(q.a >= 1 && q.a <= 100)) return '第一个数越界';
    if (!(q.b >= 1 && q.b <= 100)) return '第二个数越界';
    if (!(q.c >= 1 && q.c <= 100)) return '第三个数越界';
    var mid = q.op === '+' ? q.a + q.b : q.a - q.b;
    if (mid < 0 || mid > 100) return '中间量出界：' + mid;
    if (q.ans !== (q.op2 === '+' ? mid + q.c : mid - q.c)) return '答案算错';
    if (q.ans < 0 || q.ans > 100) return '得数出界';
    return '';
  }
  only('chain100', SEED + 12, '100 以内连加连减 2000 题：中间量与得数在 0~100', chain100Rule);

  /* 连乘连除：乘法因数 2~9、积 ≤ 100；除法每步整除、被除数 ≤ 100 */
  function chainMDRule(q) {
    if (!K.isChain(q)) return '不是链式题';
    if (q.op !== '×' && q.op !== '÷') return '运算符只能是 × 或 ÷';
    if (q.op2 !== '×' && q.op2 !== '÷') return '第二个运算符只能是 × 或 ÷';
    if (q.op === '×' && !(q.a >= 2 && q.a <= 9 && q.b >= 2 && q.b <= 9)) return '乘数不在 2~9';
    var mid;
    if (q.op === '×') mid = q.a * q.b;
    else {
      if (!(q.b >= 1) || q.a % q.b !== 0) return '第一步除不尽';
      mid = q.a / q.b;
    }
    if (q.op2 === '×' && !(q.c >= 2 && q.c <= 9)) return '乘数不在 2~9';
    var ans;
    if (q.op2 === '×') ans = mid * q.c;
    else {
      if (!(q.c >= 1) || mid % q.c !== 0) return '第二步除不尽';
      ans = mid / q.c;
    }
    if (mid < 1 || mid > 100) return '中间量出界：' + mid;
    if (ans < 1 || ans > 100) return '得数出界：' + ans;
    if (q.op === '×' && mid > 100) return '积超过 100';
    if (q.op === '÷' && q.a > 100) return '被除数超过 100';
    return '';
  }
  only('chainMD', SEED + 13, '连乘连除 2000 题：每步整除、积/被除数 ≤ 100', chainMDRule);

  /* 连乘连除四种形态（连乘 / 连除 / 先乘后除 / 先除后乘）都出得到 */
  var mforms = {}, rndM = K.makeRnd(SEED + 14);
  for (var mi = 0; mi < N; mi++) {
    var mq = K.GEN.chainMD(rndM);
    var mk = mq.op + mq.op2;
    mforms[mk] = (mforms[mk] || 0) + 1;
  }
  check(mforms['××'] >= 100 && mforms['÷÷'] >= 100 && mforms['×÷'] >= 100 && mforms['÷×'] >= 100,
    '连乘连除四种形态都出得到：' + JSON.stringify(mforms));

  /* 100 以内连加连减 + 连乘连除 100 题：2 页、不重复、题号连续 */
  var msheet = K.generateSheet(['chain100', 'chainMD'], 100, SEED + 15);
  eq(msheet.pages.length, 2, 'chain100+chainMD 100 题 → 2 页');
  var mflat = [];
  msheet.pages.forEach(function (pg) { pg.forEach(function (q) { mflat.push(q); }); });
  var mseen = {}, mdup = '', mnum = true;
  mflat.forEach(function (q, i) {
    var k = K.keyOf(q);
    if (Object.prototype.hasOwnProperty.call(mseen, k)) mdup = k;
    mseen[k] = 1;
    if (q.n !== i + 1) mnum = false;
  });
  eq(mdup, '', '100 道 chain100/chainMD 不重复');
  check(mnum, 'chain100/chainMD 题号从 1 连到 100');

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

  /* 教材单元映射：chain10 kind 与 add10 并列出卷（北师大一上 U4/总复习）；
     chain20 单独单元也通（暂无打标单元，映射先就位） */
  var up1 = K.unitPlan({ kinds: ['add10', 'sub10', 'mixed', 'chain10'] });
  check(up1.ok, 'U4 kinds 的 unitPlan 可用');
  check(up1.types.indexOf('add10') >= 0 && up1.types.indexOf('chain10') >= 0,
    'U4 kinds 两数+链式并出：' + up1.types.join(','));
  eq(up1.max, 10, 'U4 范围 10');
  eq(up1.count, 40, 'U4 题量 40');
  var up2 = K.unitPlan({ kinds: ['chain20'] });
  check(up2.ok && up2.types.join(',') === 'chain20', 'chain20 单独单元：' + up2.types.join(','));
  eq(up2.count, 40, 'chain20 单元题量 40');
  var up3 = K.unitPlan({ kinds: ['mix100', 'chain100'] });
  check(up3.ok && up3.types.indexOf('mix100') >= 0 && up3.types.indexOf('chain100') >= 0,
    '二上/二下第一单元 kinds 两数+chain100 并出：' + up3.types.join(','));
  check(K.unitKindText(['add10', 'sub10', 'mixed', 'chain10']).indexOf('10 以内连加连减') >= 0,
    '单元提示带连加连减：' + K.unitKindText(['add10', 'sub10', 'mixed', 'chain10']));

  /* 手输题目：链式题认 +、-，中间出负数报行号；×÷ 链式不支持 */
  var pmr = K.parseManual('2+3+4=\n9-2-3\n8-2+3\n5+3-4\n5-8+2\n2×3×4\n12-7\n8÷2=');
  eq(pmr.list.length, 7, '手输 8 行认出 7 题');
  eq(pmr.errs.length, 1, '手输 1 行报错（中间负数）');
  var pmq = pmr.list[0];
  check(K.isChain(pmq), '手输链式题带 op2/c');
  eq(pmq.a + pmq.op + pmq.b + pmq.op2 + pmq.c, '2+3+4', '手输链式题字段');
  eq(pmq.ans, 9, '手输链式题答案重算');
  eq(pmr.list[1].ans, 4, '手输 9-2-3 = 4');
  eq(pmr.list[2].ans, 9, '手输 8-2+3 = 9');
  eq(pmr.list[3].ans, 4, '手输 5+3-4 = 4');
  check(K.isChain(pmr.list[4]) && pmr.list[4].op === '×', '手输 2×3×4 认乘除链');
  eq(pmr.list[4].ans, 24, '手输 2×3×4 = 24');
  eq(pmr.list[5].ans, 5, '手输 12-7 = 5（两数题不受影响）');
  eq(pmr.list[6].ans, 4, '手输 8÷2 = 4（两数题不受影响）');

  /* 手输乘除链式：认同族连写、除不尽报行号；加减乘混写不认 */
  var pmr2 = K.parseManual('2×3×4=\n24÷2÷3\n24÷4×3\n3÷6×2\n2+3×4\n8÷2');
  eq(pmr2.list.length, 4, '手输 6 行认出 4 题（3 道乘除链 + 8÷2）');
  eq(pmr2.errs.length, 2, '手输乘除链 2 行报错（除不尽 / 混写不认）');
  eq(pmr2.list[0].ans, 24, '手输 2×3×4 = 24');
  check(K.isChain(pmr2.list[0]), '手输乘除链带 op2/c');
  eq(pmr2.list[1].ans, 4, '手输 24÷2÷3 = 4');
  eq(pmr2.list[2].ans, 18, '手输 24÷4×3 = 18');

  /* 错题本：链式条目原样往返；坏链式（op2 不是 +/-）整条丢掉 */
  var wlist = K.normalizeWrongs([
    { key: 'kou:2+3+4', type: 'kousuan', data: { a: 2, op: '+', b: 3, op2: '+', c: 4, ans: 9 } },
    { key: 'bad', type: 'kousuan', data: { a: 2, op: '+', b: 3, op2: '×', c: 4, ans: 9 } },
    { key: 'bad2', type: 'kousuan', data: { a: 9, op: '-', b: 2, op2: '-', c: 8, ans: -1 } },
    { key: 'kou:2+3', type: 'kousuan', data: { a: 2, op: '+', b: 3, ans: 5 } }
  ]);
  eq(wlist.length, 2, '错题本只留下好的两条');
  check(K.isChain(wlist[0]), '链式错题保留 op2/c');
  eq(wlist[0].ans, 9, '链式错题答案重算');
  check(!K.isChain(wlist[1]), '两数错题不受影响');

  /* 错题本乘除链往返；混族（加减+乘除）与除不尽的坏数据整条丢 */
  var wl2 = K.normalizeWrongs([
    { key: 'kou:2×3×4', type: 'kousuan', data: { a: 2, op: '×', b: 3, op2: '×', c: 4, ans: 24 } },
    { key: 'kou:24÷2÷3', type: 'kousuan', data: { a: 24, op: '÷', b: 2, op2: '÷', c: 3, ans: 4 } },
    { key: 'mix', type: 'kousuan', data: { a: 2, op: '+', b: 3, op2: '×', c: 4, ans: 14 } },
    { key: 'bad-div', type: 'kousuan', data: { a: 3, op: '÷', b: 6, op2: '×', c: 2, ans: 1 } }
  ]);
  eq(wl2.length, 2, '错题本乘除链只留两条好的');
  check(wl2[0].op === '×' && wl2[0].ans === 24, '乘链往返');
  check(wl2[1].op === '÷' && wl2[1].ans === 4, '除链往返');

  /* 题型归类：链式按量级归 chain10 / chain20，超出不归类 */
  eq(K.classifyQuestion({ a: 2, op: '+', b: 3, op2: '+', c: 4, ans: 9 }), 'chain10', '小链式归 chain10');
  eq(K.classifyQuestion({ a: 12, op: '+', b: 5, op2: '-', c: 3, ans: 14 }), 'chain20', '中间量 17 归 chain20');
  eq(K.classifyQuestion({ a: 24, op: '+', b: 18, op2: '+', c: 25, ans: 67 }), 'chain100', '100 以内链式归 chain100');
  eq(K.classifyQuestion({ a: 2, op: '×', b: 3, op2: '×', c: 4, ans: 24 }), 'chainMD', '乘链归 chainMD');
  eq(K.classifyQuestion({ a: 24, op: '÷', b: 2, op2: '÷', c: 3, ans: 4 }), 'chainMD', '除链归 chainMD');
  eq(K.classifyQuestion({ a: 2, op: '+', b: 3, op2: '×', c: 4, ans: 14 }), '', '混族链式不归类');
  eq(K.classifyQuestion({ a: 200, op: '+', b: 30, op2: '-', c: 20, ans: 210 }), '', '超 100 的链式不归类');

  /* 重练卷：链式错题排最前且字段不丢，补题跟着出链式 */
  var rs = K.buildRetrySheet([
    { key: 'k1', type: 'kousuan', data: { a: 2, op: '+', b: 3, op2: '+', c: 4, ans: 9 } }
  ], 20, SEED + 10, 10, 'a4');
  check(rs.ok, '重练卷生成成功');
  var rq0 = rs.pages[0][0];
  check(K.isChain(rq0), '重练卷第一题还是链式');
  eq(rq0.a + rq0.op + rq0.b + rq0.op2 + rq0.c, '2+3+4', '重练卷错题字段不丢');
  eq(rq0.ans, 9, '重练卷错题答案对');
  var allChain = rs.pages[0].every(function (q) { return K.isChain(q); });
  check(allChain, '补题跟着错题出链式（classify 认得 chain10）');

  /* 去重键与渲染文本：链式和两数题不会撞 */
  check(K.keyOf({ a: 2, op: '+', b: 3 }) !== K.keyOf({ a: 2, op: '+', b: 3, op2: '+', c: 4 }),
    '2+3 和 2+3+4 去重键不同');
  eq(K.exprText({ a: 2, op: '+', b: 3, op2: '+', c: 4, ans: 9 }), '2 + 3 + 4 =', '链式渲染文本');
  eq(K.exprBody({ a: 9, op: '-', b: 2, op2: '-', c: 3, ans: 4 }), '9 - 2 - 3', '链式无等号文本');
  eq(K.exprText({ a: 2, op: '+', b: 3, ans: 5 }), '2 + 3 =', '两数渲染文本不变');
  eq(K.maxCharsOf([{ a: 12, op: '+', b: 5, op2: '-', c: 3, ans: 14 }]), 11, '链式最长字符数把第二节算进去');
  eq(K.maxCharsOf([{ a: 12, op: '+', b: 3, ans: 15 }]), 10, '两数题字符数下限还是 10');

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
