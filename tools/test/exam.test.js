/* 测试卷（exam）· 逻辑测试
   跑法：node tools/test/exam.test.js（也可以由 tools/test/run.js 依次加载）
   只测纯逻辑：词表一致性（KIND_NAME / bank 白名单 / 数据打标）、全册全档位全单元
   出卷扫描（总分 100、题号连续、字段完好）、新算子与填空模板的 2000 题范围扫描、
   链式族/混合运算/分数乘除的算式复算、比大小各数族、一二年级旧行为回归。 */
'use strict';

var fs = require('fs');
var path = require('path');
var E = require('../../exam/app.js');

var SEED = 20261208;
var N = 2000;

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

/* ---------- 数据装载 ---------- */
function loadBook(file, varName) {
  var win = {};
  var src = fs.readFileSync(path.join(__dirname, '../../data/' + file), 'utf8');
  new Function('window', src)(win);
  return win[varName];
}
var MATH_BOOKS = loadBook('textbook-math.js', 'TEXTBOOKS_MATH');
var ZH_BOOKS = loadBook('textbook-zh.js', 'TEXTBOOKS_ZH');
var EN_BOOKS = loadBook('textbook.js', 'TEXTBOOKS');

/* 允许留空 kinds 的单元（纯实践 / 需图形表格支撑；下拉里禁选、期中期末自动跳过） */
var ALLOWED_EMPTY = {
  'math-2b': ['综合实践 · 参加趣味运动会', '数学好玩 · 有趣的推理', '综合实践 · 发现身体上的尺子'],
  'math-3a': ['第四单元 · 我们生活的空间（一）', '第八单元 · 调查与记录'],
  'math-3b': ['第五单元 · 动手做', '数学好玩 · 图书排序', '第七单元 · 数据的整理与表示', '综合实践 · 制订我的家庭旅行计划'],
  'math-4a': ['第四单元 · 我们生活的空间（二）', '第六单元 · 图形的奥秘', '第八单元 · 数据的表示和分析（一）'],
  'math-4b': ['综合实践 · 度量衡的故事', '第四单元 · 尺规作图', '数学好玩 · 怎样合理安排', '综合实践 · 探索二十四节气的由来'],
  'math-6a': ['第六单元 · 确定位置', '第八单元 · 观察物体（二）', '第九单元 · 数据的表示和分析（三）']
};

/* ---------- 小工具 ---------- */
function rnd(seed) { return E.makeRnd(seed); }
function numStr(s) { return /^-?\d+(\.\d+)?$/.test(String(s)); }
function decPlaces(s) {
  var m = /\.(\d+)$/.exec(String(s));
  return m ? m[1].length : 0;
}
/* 两数/三数算式复算（× ÷ 同优先级左结合，支持括号）；分数算式不走这里 */
function evalExpr(expr) {
  var s = String(expr).replace(/=/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!/^[0-9+\-*/()]+$/.test(s)) return NaN;
  try { return Function('return (' + s + ')')(); } catch (e) { return NaN; }
}
/* 三数链式（+ - × ÷ 混合）拆成 [a, op, b, op2, c] */
function parse3(expr) {
  var m = /^(-?\d+) ([+−\-×÷]) (-?\d+) ([+−\-×÷]) (-?\d+) =$/.exec(String(expr));
  if (!m) return null;
  return [parseInt(m[1], 10), m[2] === '−' ? '-' : m[2], parseInt(m[3], 10),
    m[4] === '−' ? '-' : m[4], parseInt(m[5], 10)];
}

/* ---------- 词表与数据一致性 ---------- */
function testVocab() {
  var kn = E.KIND_NAME;
  var n = 0;
  for (var k in kn) if (Object.prototype.hasOwnProperty.call(kn, k)) n++;
  eq(n, 66, 'KIND_NAME 共 66 个题型');

  /* 数据里出现的 kinds 必须全在词表里 */
  var unknown = [];
  MATH_BOOKS.forEach(function (b) {
    (b.units || []).forEach(function (u) {
      (u.kinds || []).forEach(function (k) { if (!kn[k]) unknown.push(b.id + ':' + k); });
    });
  });
  eq(unknown.length, 0, '数据 kinds 全在 KIND_NAME 里（未知：' + unknown.slice(0, 3).join(',') + '）');

  /* FILL_LIBS / FILL_GENS 对齐 */
  var libBad = [];
  E.FILL_KINDS.forEach(function (k) {
    if (!E.FILL_LIBS[k]) { libBad.push(k + ' 无模板'); return; }
    E.FILL_LIBS[k].forEach(function (t) { if (!E.FILL_GENS[t]) libBad.push(k + '/' + t); });
  });
  eq(libBad.length, 0, 'FILL_LIBS 模板名全在 FILL_GENS 里（坏：' + libBad.join(',') + '）');

  /* 选择题库的 kind 必须在 shapes/classify/CHOOSE_KINDS 内 */
  var chooseBad = [];
  E.CHOOSE_BANK.forEach(function (q) {
    var okKind = q.kind === 'shapes' || q.kind === 'classify' || E.CHOOSE_KINDS.indexOf(q.kind) >= 0;
    if (!okKind) chooseBad.push(q.kind);
  });
  eq(chooseBad.length, 0, 'CHOOSE_BANK kind 合法');
  check(E.CHOOSE_BANK.length >= 50, 'CHOOSE_BANK 至少 50 题（实际 ' + E.CHOOSE_BANK.length + '）');

  /* bank 白名单与 KIND_NAME 同步 */
  var bank = require('../../bank/app.js');
  if (bank && bank.MATH_KINDS) {
    var setA = {}, setB = {}, x;
    for (x in kn) setA[x] = 1;
    bank.MATH_KINDS.forEach(function (k) { setB[k] = 1; });
    var diff = [];
    for (x in setA) if (!setB[x]) diff.push(x);
    for (x in setB) if (!setA[x]) diff.push(x);
    eq(diff.length, 0, 'bank MATH_KINDS 与 exam KIND_NAME 一致（差：' + diff.join(',') + '）');
  }

  /* 档位字段 */
  E.LEVELS.forEach(function (lv) {
    check(lv.wordCounts >= 2 && lv.wordPts >= 1, lv.id + ' 缺 wordCounts/wordPts');
    var b = E.mathBaseFor(lv, 'word');
    eq(b.count, lv.wordCounts, lv.id + ' word 基础题数');
  });
  var hasWord = E.MATH_SECTIONS.some(function (s) { return s.key === 'word'; });
  check(hasWord, 'MATH_SECTIONS 含解决问题大题');
}

/* ---------- 数据打标完整性 ---------- */
function testData() {
  MATH_BOOKS.forEach(function (b) {
    var allow = ALLOWED_EMPTY[b.id] || [];
    (b.units || []).forEach(function (u) {
      var has = (u.kinds || []).length > 0;
      if (!has) {
        check(allow.indexOf(u.name) >= 0,
          b.id + ' 单元未打标且不在留空名单：' + u.name);
      }
    });
    check(allow.every(function (nm) {
      return (b.units || []).some(function (u) { return u.name === nm; });
    }), b.id + ' 留空名单里的单元都存在');
  });
}

/* ---------- 全册全单元全档位出卷扫描 ---------- */
function scanPaper(book, examType, unitIndex, seed, levelId) {
  var paper = E.buildMathPaper(book, {
    examType: examType, unitIndex: unitIndex, level: levelId, seed: seed, answers: 1
  });
  var tag = book.id + '/' + examType + (examType === 'unit' ? 'U' + (unitIndex + 1) : '') + '/' + levelId + '#' + seed;
  check(paper.sections.length > 0, tag + ' 空卷');
  eq(paper.score, 100, tag + ' 总分');
  var nos = '一二三四五六七八九十'.slice(0, paper.sections.length);
  paper.sections.forEach(function (sec, i) {
    eq(sec.no, nos.charAt(i), tag + ' 题号连续');
    check(sec.items.length > 0, tag + ' ' + sec.key + ' 空大题');
    sec.items.forEach(function (it) {
      check(it.n != null, tag + ' ' + sec.key + ' 缺题号');
      var s = JSON.stringify(it);
      check(s.indexOf('NaN') < 0 && s.indexOf('undefined') < 0, tag + ' ' + sec.key + ' 字段坏：' + s.slice(0, 90));
      if (sec.key === 'calc' || sec.key === 'chain') {
        check(!!it.expr && !/NaN|undefined/.test(it.expr), tag + ' ' + sec.key + ' expr 坏');
        check(it.ans !== undefined && it.ans !== null, tag + ' ' + sec.key + ' 缺 ans');
      }
      if (sec.key === 'fill') {
        check(!!it.text && /（　　）/.test(it.text), tag + ' fill 题干坏：' + it.text);
      }
      if (sec.key === 'word') {
        check(!!it.text && /（　　）/.test(it.text), tag + ' word 题干坏');
        check(!!it.ansText && /\d/.test(it.ansText), tag + ' word 缺算式答案');
        check(typeof it.ans === 'number', tag + ' word ans 非数');
      }
      if (sec.key === 'cmp') {
        check(it.ans === '>' || it.ans === '<' || it.ans === '=', tag + ' cmp ans 坏');
        var av = parseFloat(it.a), bv = parseFloat(it.b);
        var want = av > bv ? '>' : (av < bv ? '<' : '=');
        eq(it.ans, want, tag + ' cmp 比较错');
      }
      if (sec.key === 'choose') {
        eq(it.opts.length, 3, tag + ' choose 选项数');
        var okN = it.opts.filter(function (o) { return o.ok; }).length;
        eq(okN, 1, tag + ' choose 正确项数');
        it.opts.forEach(function (o) {
          if (o.ok) {
            eq(it.ansLetter, o.letter, tag + ' choose 答案字母');
            eq(it.ansText, o.text, tag + ' choose 答案文本');
          }
        });
      }
    });
  });
  return paper;
}

function testFullScan() {
  var levels = ['easy', 'standard', 'hard'];
  var nPapers = 0;
  MATH_BOOKS.forEach(function (b) {
    (b.units || []).forEach(function (u, i) {
      if (!(u.kinds || []).length) return;   /* 留空单元出空卷是预期，不扫 */
      levels.forEach(function (lv) {
        for (var s = 1; s <= 3; s++) { scanPaper(b, 'unit', i, s * 7919, lv); nPapers++; }
      });
    });
    levels.forEach(function (lv) {
      for (var s = 1; s <= 3; s++) {
        scanPaper(b, 'mid', 0, s * 104729, lv); nPapers++;
        scanPaper(b, 'final', 0, s * 15485863, lv); nPapers++;
      }
    });
  });
  check(nPapers >= 700, '扫描卷数太少：' + nPapers);

  /* 同 seed 可复现、不同 seed 不同卷 */
  var b5 = null;
  MATH_BOOKS.forEach(function (b) { if (b.id === 'math-5a') b5 = b; });
  var sig = function (p) {
    return JSON.stringify(p.sections.map(function (s) {
      return s.items.map(function (i) { return i.expr || i.text || i.q || (i.a + ':' + i.b); });
    }));
  };
  var p1 = E.buildMathPaper(b5, { level: 'standard', examType: 'final', seed: 123 });
  var p2 = E.buildMathPaper(b5, { level: 'standard', examType: 'final', seed: 123 });
  var p3 = E.buildMathPaper(b5, { level: 'standard', examType: 'final', seed: 124 });
  eq(sig(p1), sig(p2), '同 seed 卷面一致');
  check(sig(p1) !== sig(p3), '不同 seed 卷面不同');
}

/* ---------- 新算子范围扫描 ---------- */
function testCalcOps() {
  function scan(op, rule) {
    var r = rnd(SEED);
    for (var i = 0; i < N; i++) {
      var q = E.genCalc(op, r);
      var bad = rule(q);
      if (bad) throw new Error(op + ' 第 ' + (i + 1) + ' 题 ' + JSON.stringify(q) + '：' + bad);
    }
    count++;
  }

  scan('mix10000', function (q) {
    if (q.op === '+') {
      if (q.a < 1000 || q.b < 1000 || q.a + q.b > 10000) return '加法越界';
    } else {
      if (q.a < 2000 || q.b < 1000 || q.ans < 1000) return '减法越界';
    }
    if (q.ans !== q.a + (q.op === '+' ? q.b : -q.b)) return '得数错';
  });
  scan('muldivTen', function (q) {
    if (q.a % 10 !== 0) return '不是整十整百';
    if (q.op === '×') {
      if (q.b < 2 || q.b > 9 || q.ans !== q.a * q.b) return '乘法错';
    } else {
      if (q.a % q.b !== 0 || q.ans * q.b !== q.a) return '除法不整除';
    }
  });
  scan('mulDigit', function (q) {
    if (q.b < 2 || q.b > 9) return '乘出界';
    if (q.a < 12 || q.a > 999) return '被乘数出界';
    if (q.ans !== q.a * q.b || q.ans > 8991) return '积错';
  });
  scan('divDigit', function (q) {
    if (q.b < 2 || q.b > 9) return '除出界';
    if (q.a % q.b !== 0) return '不整除';
    if (q.expr) {                       /* 连除：a ÷ b ÷ c，每步整除 */
      var m = /^(\d+) ÷ (\d+) ÷ (\d+) =$/.exec(q.expr);
      if (!m) return '连除算式坏';
      var bb = parseInt(m[2], 10), cc = parseInt(m[3], 10);
      if (q.a !== bb * cc * q.ans) return '连除等式错';
      if (q.a > 999) return '被除数出界';
    } else {
      if (q.ans * q.b !== q.a) return '商错';
      if (q.a > 999 || q.ans < 1) return '被除数/商出界';
    }
  });
  scan('mulBig', function (q) {
    if (q.a < 102 || q.a > 999 || q.b < 11 || q.b > 99) return '因数出界';
    if (q.ans !== q.a * q.b) return '积错';
  });
  scan('divBig', function (q) {
    if (q.b < 11 || q.b > 99) return '除数出界';
    var m = /^(\d+)……(\d+)$/.exec(String(q.ans));
    if (m) {
      var rr = parseInt(m[2], 10);
      if (rr < 1 || rr >= q.b) return '余数出界';
      if (parseInt(m[1], 10) * q.b + rr !== q.a) return '带余除法错';
    } else if (q.ans * q.b !== q.a) {
      return '整除商错';
    }
  });
  scan('divRem', function (q) {
    var m = /^(\d+)……(\d+)$/.exec(String(q.ans));
    if (!m) return '答案格式';
    var qq = parseInt(m[1], 10), rr = parseInt(m[2], 10);
    if (q.a > 99 || q.b < 2 || q.b > 9) return '出界';
    if (rr < 1 || rr >= q.b) return '余数不小于除数';
    if (qq * q.b + rr !== q.a) return '等式错';
  });
  scan('decCalc', function (q) {
    [q.a, q.b, q.ans].forEach(function (v) {
      if (!numStr(v) || decPlaces(v) > 2) throw new Error('小数格式 ' + v);
    });
    var sc = 100;
    var ia = Math.round(parseFloat(q.a) * sc), ib = Math.round(parseFloat(q.b) * sc);
    var ians = Math.round(parseFloat(q.ans) * sc);
    if (q.op === '+') {
      if (ia + ib !== ians || ians > 100 * sc) return '加法错/越界';
    } else {
      if (ia <= ib) return '减法被减数不够';
      if (ia - ib !== ians) return '减法错';
    }
  });
  scan('decMul', function (q) {
    var ia = Math.round(parseFloat(q.a) * 100), ib = Math.round(parseFloat(q.b) * 100);
    var ians = Math.round(parseFloat(q.ans) * 100);
    if (ia * ib !== ians * 100) return '积错';
    if (ians > 100 * 100) return '积越界';
    if (decPlaces(q.ans) > 2) return '小数位错';
  });
}

/* ---------- 填空模板扫描 ---------- */
function testFillGens() {
  E.FILL_KINDS.forEach(function (k) {
    var r = rnd(SEED + k.length);
    for (var i = 0; i < N; i++) {
      var names = E.FILL_LIBS[k];
      var t = names[i % names.length];
      var q = E.FILL_GENS[t](r);
      count++;
      if (!q || !q.text || !/（　　）/.test(q.text)) throw new Error(k + '/' + t + ' 题干坏：' + JSON.stringify(q));
      if (/NaN|undefined/.test(q.text) || q.ans === undefined || q.ans === null) {
        throw new Error(k + '/' + t + ' 答案坏：' + JSON.stringify(q));
      }
      if (String(q.text).length > 46) throw new Error(k + '/' + t + ' 题干过长：' + q.text);
    }
    /* 组卷路径：8 题全部 plain */
    var items = E.makeFillItems(function () { var m = {}; m[k] = 1; return m; }(), 8, rnd(SEED));
    eq(items.length, 8, k + ' 组卷题数');
    items.forEach(function (it) {
      check(it.plain === 1, k + ' 组卷项缺 plain');
      check(/（　　）/.test(it.text), k + ' 组卷题干坏');
    });
  });
}

/* ---------- 链式族 / 混合运算 / 分数乘除 ---------- */
function testChainFams() {
  [10, 20, 100].forEach(function (max) {
    var r = rnd(SEED + max);
    for (var i = 0; i < N; i++) {
      var q = E.genChainMax(r, max);
      count++;
      var p = parse3(q.expr);
      if (!p) throw new Error('chain' + max + ' 算式坏：' + q.expr);
      var mid1 = p[1] === '+' ? p[0] + p[2] : p[0] - p[2];
      var mid2 = p[3] === '+' ? mid1 + p[4] : mid1 - p[4];
      if (mid1 < 0 || mid2 < 0 || mid2 > max) throw new Error('chain' + max + ' 出界：' + q.expr + '=' + q.ans);
      if (mid2 !== q.ans) throw new Error('chain' + max + ' 得数错：' + q.expr);
    }
  });

  var r2 = rnd(SEED + 7);
  for (var i = 0; i < N; i++) {
    var q = E.genChainMD(r2);
    count++;
    var p = parse3(q.expr);
    if (!p) throw new Error('chainMD 算式坏：' + q.expr);
    var v = evalExpr(q.expr);
    if (v !== q.ans || v < 1 || v > 100) throw new Error('chainMD 错：' + q.expr + ' 应=' + q.ans + ' 实=' + v);
    /* 每步整除：按算式顺序逐步算 */
    var nums = [p[0], p[2], p[4]], ops = [p[1], p[3]];
    var cur = nums[0];
    for (var j = 0; j < 2; j++) {
      if (ops[j] === '×') cur = cur * nums[j + 1];
      else {
        if (cur % nums[j + 1] !== 0) throw new Error('chainMD 不整除：' + q.expr);
        cur = cur / nums[j + 1];
      }
    }
    if (cur !== q.ans) throw new Error('chainMD 逐步≠答案：' + q.expr);
  }

  var r3 = rnd(SEED + 13);
  for (var i2 = 0; i2 < N; i2++) {
    var q2 = E.genMixOp(r3);
    count++;
    var v2 = evalExpr(q2.expr);
    if (!isFinite(v2) || v2 < 0 || v2 !== q2.ans) throw new Error('mixOp 错：' + q2.expr + ' 应=' + q2.ans + ' 实=' + v2);
  }

  var r4 = rnd(SEED + 29);
  for (var i3 = 0; i3 < N; i3++) {
    var q3 = E.genFracCalc(r4);
    count++;
    var m = /^(\d+)\/(\d+) ([×÷]) (\d+)\/(\d+) =$/.exec(q3.expr);
    if (m) {
      var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
      var c = parseInt(m[4], 10), d = parseInt(m[5], 10);
      if (a >= b || c >= d) throw new Error('fracCalc 非真分数：' + q3.expr);
      var num, den;
      if (m[3] === '×') { num = a * c; den = b * d; }
      else { num = a * d; den = b * c; }
      var g = E.fmtFrac(num, den);
      if (g !== q3.ans) throw new Error('fracCalc 答案错：' + q3.expr + ' 应=' + g + ' 实=' + q3.ans);
      var fm = /^(\d+)\/(\d+)$/.exec(q3.ans);
      if (fm) {
        var fn = parseInt(fm[1], 10), fd = parseInt(fm[2], 10);
        var gg = function (x, y) { while (y) { var t = x % y; x = y; y = t; } return x; };
        if (gg(fn, fd) !== 1) throw new Error('fracCalc 未约分：' + q3.ans);
      }
    } else {
      var m2 = /^(\d+)\/(\d+) ÷ (\d+) =$/.exec(q3.expr);
      if (!m2) throw new Error('fracCalc 算式坏：' + q3.expr);
      var a2 = parseInt(m2[1], 10), b2 = parseInt(m2[2], 10), n2 = parseInt(m2[3], 10);
      if (a2 >= b2 || n2 < 2) throw new Error('fracCalc 出界：' + q3.expr);
      if (E.fmtFrac(a2, b2 * n2) !== q3.ans) throw new Error('fracCalc 除整数错：' + q3.expr);
    }
  }
}

/* ---------- 比大小各数族 ---------- */
function testCmpFams() {
  function fam(kinds, rule) {
    var r = rnd(SEED + 101);
    var items = E.makeCmpItems(kinds, 40, r);
    eq(items.length, 40, 'cmp 题数');
    items.forEach(function (it) {
      count++;
      var bad = rule(it);
      if (bad) throw new Error('cmp[' + Object.keys(kinds)[0] + '] ' + it.a + ':' + it.b + ' ' + bad);
      /* 数值比较（分数按 n/d 折算）——曾经出过字符串字典序的 bug */
      function val(x) {
        var m = /^(\d+)\/(\d+)$/.exec(String(x));
        if (m) return parseInt(m[1], 10) / parseInt(m[2], 10);
        return parseFloat(x);
      }
      var av = val(it.a), bv = val(it.b);
      var want = av > bv ? '>' : (av < bv ? '<' : '=');
      eq(it.ans, want, 'cmp 比较 ' + it.a + ':' + it.b);
    });
  }
  var tenRe = /^(\d+(\.\d+)?)$/;
  fam({ compare: 1 }, function (it) {
    if (!tenRe.test(it.a) || !tenRe.test(it.b)) return '格式';
    if (parseFloat(it.a) > 10 || parseFloat(it.b) > 10) return '超 10';
  });
  fam({ num100: 1 }, function (it) {
    if (parseFloat(it.a) > 99 || parseFloat(it.b) > 99 || parseFloat(it.a) < 1) return '超 99';
  });
  fam({ num10000: 1 }, function (it) {
    if (parseFloat(it.a) > 9999 || parseFloat(it.a) < 10) return '超万以内';
  });
  fam({ numBig: 1 }, function (it) {
    if (parseFloat(it.a) > 99999999 || parseFloat(it.a) < 10000) return '超亿以内';
  });
  fam({ decSense: 1 }, function (it) {
    if (!/^\d+(\.\d{1,2})?$/.test(it.a) || !/^\d+(\.\d{1,2})?$/.test(it.b)) return '小数格式';
    if (parseFloat(it.a) > 100 || parseFloat(it.b) > 100) return '超 100';
  });
  fam({ frac: 1 }, function (it) {
    var m1 = /^(\d+)\/(\d+)$/.exec(it.a), m2 = /^(\d+)\/(\d+)$/.exec(it.b);
    if (!m1 || !m2) return '分数格式';
    if (m1[2] !== m2[2]) return '分母不同';
  });
}

/* ---------- 解决问题 ---------- */
function testWord() {
  var r = rnd(SEED + 202);
  var items = E.makeWordItems(6, r);
  eq(items.length, 6, 'word 题数');
  items.forEach(function (it) {
    count++;
    check(/（　　）/.test(it.text), 'word 题干缺空');
    check(typeof it.ans === 'number' && it.ans >= 1, 'word ans 坏');
    check(!!it.ansText && /\d/.test(it.ansText), 'word 缺算式');
    check(String(it.text).length <= 56, 'word 题干过长：' + it.text);
  });
  /* 题量超过模板数时允许重复模板、但不同数不同答案 */
  var items2 = E.makeWordItems(12, rnd(SEED + 203));
  eq(items2.length, 12, 'word 大题量');
}

/* ---------- 旧行为回归（一、二年级卷面结构） ---------- */
function testRegression() {
  function book(id) {
    var f = null;
    MATH_BOOKS.forEach(function (b) { if (b.id === id) f = b; });
    return f;
  }
  function keysOf(bookId, unitIdx) {
    var p = E.buildMathPaper(book(bookId), {
      level: 'standard', examType: 'unit', unitIndex: unitIdx, seed: 5
    });
    return p.sections.map(function (s) { return s.key; }).join(',');
  }
  /* 一上 U4（add10/sub10/mixed/chain10）：口算 + 看图列式 + 算一算，与旧版一致 */
  eq(keysOf('math-tb-1a', 3), 'calc,eq,chain', '一上 U4 大题结构');
  /* 一上 U2（add5/sub5）：纯加减仍带看图列式 */
  eq(keysOf('math-tb-1a', 1), 'calc,eq', '一上 U2 大题结构');
  /* 一下 U1（add20）：纯加减带看图列式 */
  eq(keysOf('math-1b', 0), 'calc,eq', '一下 U1 大题结构');
  /* 一下 U5（mix100）：100 以内加减不再带 10 以内看图列式（本次修正） */
  eq(keysOf('math-1b', 4), 'calc', '一下 U5 大题结构');
  /* 二上 U1（mix100+chain100）：口算 + 算一算（chain100 现在真的出题了） */
  eq(keysOf('math-2a', 0), 'calc,chain', '二上 U1 大题结构');
  /* 二上 U4（muldiv）：表内乘除不再带看图列式（本次修正） */
  eq(keysOf('math-2a', 3), 'calc', '二上 U4 大题结构');
  /* 新结构 */
  eq(keysOf('math-1b', 3), 'cmp,fill', '一下 U4 数的认识');
  eq(keysOf('math-3a', 0), 'chain', '三上 U1 混合运算');
  eq(keysOf('math-4a', 6), 'word', '四上 U7 解决问题');
  eq(keysOf('math-5a', 6), 'fill,choose', '五上 U7 倍数与因数');
  eq(keysOf('math-6a', 0), 'chain', '六上 U1 分数除法');
  eq(keysOf('math-4b', 7), 'cmp,fill', '四下 U8 分数的认识');

  /* 语文 / 英语冒烟（本次不动，回归确认） */
  var zh1 = null;
  ZH_BOOKS.forEach(function (b) { if (b.id === 'zh-tb-1a') zh1 = b; });
  var zp = E.buildZhPaper(zh1, { level: 'standard', examType: 'final', seed: 7 });
  eq(zp.score, 100, '语文一上期末总分');
  check(zp.sections.length >= 3, '语文一上期末大题数');
  var en1 = null;
  EN_BOOKS.forEach(function (b) { if (b.id === 'hj-sz-1a') en1 = b; });
  var ep = E.buildPaper(en1, { level: 'standard', examType: 'final', seed: 7 });
  eq(ep.score, 100, '英语一上期末总分');
  eq(ep.sections.length, 5, '英语一上期末五大题');
}

/* ---------- 先修知识点表（data/prereq.js） ---------- */
function testPrereq() {
  var P = loadBook('prereq.js', 'PREREQ');
  check(P && typeof P === 'object', 'PREREQ 表加载');
  var keys = Object.keys(P);
  check(keys.length >= 40, '先修表覆盖 ' + keys.length + ' 个知识点');
  keys.forEach(function (k) {
    /* 键必须是 exam 数学的 kind，否则答案页永远显示不出来 */
    check(!!E.KIND_NAME[k], '先修键在 KIND_NAME 里：' + k);
    var pre = P[k];
    check(Array.isArray(pre) && pre.length > 0, k + ' 先修非空');
    pre.forEach(function (s) {
      check(typeof s === 'string' && s.length > 1 && s.length < 30, k + ' 先修文案长度：' + s);
    });
  });
  /* 先修文案不该互相指向自己 */
  keys.forEach(function (k) {
    P[k].forEach(function (s) {
      check(s !== (E.KIND_NAME[k] || ''), k + ' 先修不等于自己');
    });
  });
}

/* 高中数学填空：生成器产出的题面 / 答案完好（接图谱 hs- 节点的先修链） */
function testHsFill() {
  var seed = 20261209;
  var rnd = function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  var kinds = { hsSet: 1, hsIneq: 1, hsVec: 1, hsSeq: 1, hsDeriv: 1, hsCpx: 1 };
  var items = E.makeFillItems(kinds, 60, rnd);
  check(items.length === 60, 'hs 填空出 60 题');
  var seenKinds = {};
  items.forEach(function (it, i) {
    check(typeof it.text === 'string' && it.text.indexOf('（　　）') >= 0, '第' + (i + 1) + '题题面含空');
    check(it.ans !== undefined && it.ans !== null &&
      String(it.ans) !== 'NaN' && String(it.ans) !== 'undefined',
      '第' + (i + 1) + '题答案完好：' + it.ans);
    seenKinds[it.kind] = 1;
  });
  ['hsSet', 'hsIneq', 'hsVec', 'hsSeq', 'hsDeriv', 'hsCpx'].forEach(function (k) {
    (E.FILL_LIBS[k] || []).forEach(function (t) {
      check(seenKinds[t], 'hs kind ' + k + ' 的模板有出题：' + t);
    });
  });
}

/* 物理 / 化学填空：生成器产出题面 / 答案完好（接图谱 phy-/chem- 节点） */
function testPhyChemFill() {
  var seed = 20261210;
  var rnd = function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  var kinds = { phyCalc: 1, phyConcept: 1, chemCalc: 1, chemConcept: 1 };
  var items = E.makeFillItems(kinds, 48, rnd);
  check(items.length === 48, 'phy/chem 填空出 48 题');
  var seen = {};
  items.forEach(function (it, i) {
    check(typeof it.text === 'string' && it.text.indexOf('（　　）') >= 0, '第' + (i + 1) + '题题面含空');
    check(it.ans !== undefined && String(it.ans) !== 'NaN' && String(it.ans) !== 'undefined',
      '第' + (i + 1) + '题答案完好：' + it.ans);
    seen[it.kind] = 1;
  });
  check(seen.phyDen && seen.phyOhm && seen.phyPow, '物理计算三个模板都出过题');
  check(seen.chemMass && seen.chemPct, '化学计算两个模板都出过题');
  check(seen.phyConc && seen.chemConc, '概念题库有出题');
}

function run() {
  testVocab();
  testData();
  testFullScan();
  testCalcOps();
  testFillGens();
  testHsFill();
  testPhyChemFill();
  testChainFams();
  testCmpFams();
  testWord();
  testPrereq();
  testRegression();
  console.log('exam.test.js · ' + count + ' 项检查通过');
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