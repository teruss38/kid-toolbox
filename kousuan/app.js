/* 口算练习 —— 纯原生 JS：无框架、无网络请求，题目全部在浏览器里生成。
   全部用 var / function / IIFE（ES5 写法），双击 file:// 也能直接用。 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 常量
   * ------------------------------------------------------------------ */
  var MM = 96 / 25.4;                  /* 1mm ≈ 3.78 CSS px */
  /* 纸张：纸宽、纸高、版心宽、题面可用高度（mm）。
     B5 比 A4 窄 34mm，同样 4 列会挤，所以 B5 的版式少一列。 */
  var PAPERS = {
    a4: { id: 'a4', name: 'A4', w: 210, h: 297, grid: 186, budget: 246 },
    b5: { id: 'b5', name: 'B5', w: 176, h: 250, grid: 152, budget: 200 }
  };
  var PAPER_MM = PAPERS.a4.w;          /* 兼容旧代码：默认纸宽 */
  var GRID_MM = PAPERS.a4.grid;        /* 兼容旧代码：默认版心宽 */
  var PAGE_BUDGET = PAPERS.a4.budget;  /* 兼容旧代码：默认题面可用高度 */
  var COPY_N = 20;                     /* 一页 2 份时，每份固定 20 题 */
  var ANS_COLS = 6;                    /* 答案页每行几个 */
  var ORDER = ['add10', 'chain10', 'add20', 'sub20', 'chain20',
    'mix100', 'chain100', 'muldiv', 'chainMD'];
  var TYPE_NAME = {
    add10: '10 以内加减',
    chain10: '10 以内连加连减',
    add20: '20 以内加法',
    sub20: '20 以内减法',
    chain20: '20 以内连加连减',
    mix100: '100 以内加减',
    chain100: '100 以内连加连减',
    muldiv: '表内乘除',
    chainMD: '连乘连除'
  };
  var COUNTS = [20, 40, 60, 100];

  /* 错题重练：错题本为空时的中文提示（URL 带 wrong=1 但没题可练） */
  var EMPTY_WRONG_MSG = '错题本里还没有口算错题，先正常练一次吧。';
  /* 错题本里存下来的运算符；不在这里的条目直接跳过，坏数据不会把卷子弄乱 */
  var OPS = { '+': 1, '-': 1, '×': 1, '÷': 1 };

  /* 默认设置：手动模式一直用这一套（和加教材单元面板之前完全一样） */
  var DEFAULT_SETTINGS = { types: ['add10'], count: 40, max: 10 };

  /* ------------------------------------------------------------------ *
   * 数学教材单元 → 口算设置
   * kinds 词表见 data/textbook-math.js。10 以内就用 add10，5 以内把数值
   * 压到 5（不新增题型，旧链接/旧测试不变）。连加连减 chain10/chain20/chain100
   * 已接教材：一上第四单元/总复习打 chain10、二上/二下第一单元打 chain100
   * （课时「乘车」「谁的得分高」等，多源互核）；chain20 与 chainMD 暂无打标
   * 单元（一、二教材没有连乘连除课，北师大连除在三下整数除法单元，超出口算
   * 练习范围），手动勾选可用。
   * ------------------------------------------------------------------ */
  var KIND_MAP = {
    count:   { max: 10, note: '数数' },
    order:   { max: 10, note: '数数' },
    compare: { max: 10, note: '比大小' },
    add5:    { max: 5,  note: '5 以内加减' },
    sub5:    { max: 5,  note: '5 以内加减' },
    add10:   { max: 10, note: '10 以内加减' },
    sub10:   { max: 10, note: '10 以内加减' },
    mixed:   { max: 10, note: '加减混合' },
    chain10: { max: 10, note: '10 以内连加连减', types: ['chain10'] },
    add20:   { max: 0,  note: '20 以内加法', types: ['add20'] },
    sub20:   { max: 0,  note: '20 以内退位减', types: ['sub20'] },
    chain20: { max: 0,  note: '20 以内连加连减', types: ['chain20'] },
    mix100:  { max: 0,  note: '100 以内加减', types: ['mix100'] },
    chain100: { max: 0, note: '100 以内连加连减', types: ['chain100'] },
    muldiv:  { max: 0,  note: '表内乘除', types: ['muldiv'] },
    chainMD: { max: 0,  note: '连乘连除', types: ['chainMD'] }
  };
  var KIND_SKIP = { classify: '分类', shapes: '立体图形' };
  var NOTE_ORDER = ['比大小', '数数', '5 以内加减', '10 以内加减', '10 以内连加连减',
    '加减混合', '20 以内加法', '20 以内退位减', '20 以内连加连减',
    '100 以内加减', '100 以内连加连减', '表内乘除', '连乘连除', '分类', '立体图形'];

  /* 数学教材数据：data/textbook-math.js 没加载时安静降级成手动模式 */
  var MATH_BOOKS = [];
  if (typeof window !== 'undefined' && window && Array.isArray(window.TEXTBOOKS_MATH)) {
    MATH_BOOKS = window.TEXTBOOKS_MATH.slice();
  }
  function mathBooks() { return MATH_BOOKS.slice(); }

  function mapKind(kind) {
    var m = KIND_MAP[kind];
    if (!m) return null;
    return { kind: kind, types: m.types || ['add10'], max: m.max, note: m.note };
  }
  function noteRank(n) {
    var i = NOTE_ORDER.indexOf(n);
    return i < 0 ? NOTE_ORDER.length : i;
  }
  /* 单元的 kinds → 范围提示里的中文，如「比大小、数数」 */
  function unitKindText(kinds) {
    var seen = {}, notes = [];
    (kinds || []).forEach(function (k) {
      var n = KIND_MAP[k] ? KIND_MAP[k].note : (KIND_SKIP[k] || String(k));
      if (!seen[n]) { seen[n] = 1; notes.push(n); }
    });
    notes.sort(function (a, b) { return noteRank(a) - noteRank(b); });
    return notes.join('、');
  }
  /* 单元的 kinds → 出一页口算的设置（并集：有 10 以内就按 10，只有 5 才按 5；
     add20/sub20/mix100/muldiv 各自带生成器，与 add10 并列出卷） */
  function unitPlan(unit) {
    var kinds = (unit && Array.isArray(unit.kinds)) ? unit.kinds : [];
    var mapped = [], skipped = [], max = 0, types = [], notes = [];
    kinds.forEach(function (k) {
      if (KIND_MAP[k]) {
        mapped.push(k);
        if (KIND_MAP[k].max > max) max = KIND_MAP[k].max;
        (KIND_MAP[k].types || ['add10']).forEach(function (t) {
          if (types.indexOf(t) < 0) types.push(t);
        });
        if (notes.indexOf(KIND_MAP[k].note) < 0) notes.push(KIND_MAP[k].note);
      } else if (skipped.indexOf(k) < 0) {
        skipped.push(k);
      }
    });
    if (!mapped.length) {
      return { ok: false, kinds: kinds, mapped: mapped, skipped: skipped,
        types: [], max: 0, count: 0, notes: [] };
    }
    /* 5 以内一共只有 25 道不同算式，题量降到 20，保证同一页不重复 */
    if (max && max !== 5) max = 10;
    notes.sort(function (a, b) { return noteRank(a) - noteRank(b); });
    return {
      ok: true, kinds: kinds, mapped: mapped, skipped: skipped,
      types: types, max: max, count: max === 5 ? 20 : 40, notes: notes
    };
  }
  function planText(plan) {
    if (!plan || !plan.ok) return '';
    if (plan.notes && plan.notes.length) return plan.notes.join('、');
    return plan.max === 5 ? '5 以内加减' : '10 以内加减';
  }

  /* ------------------------------------------------------------------ *
   * DOM 小工具：只用 textContent / createTextNode，不拼 innerHTML
   * ------------------------------------------------------------------ */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  /* ------------------------------------------------------------------ *
   * 随机数：种子固定，同一套题可以复现；种子本身来自 Math.random
   * ------------------------------------------------------------------ */
  function makeRnd(seed) {
    var s = (seed >>> 0) || 0x9e3779b9;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function ri(rnd, lo, hi) { return lo + Math.floor(rnd() * (hi - lo + 1)); }

  /* ------------------------------------------------------------------ *
   * 七种题型：10 以内 → 连加连减 → 20 以内 → 100 以内 → 乘除
   * ------------------------------------------------------------------ */

  /* 10 以内加减：和 ≤ 10、被减数 ≤ 10、差 ≥ 0；max=5 时同样规则压到 5 以内。
     加法和减法合在一种里：10 以内存量正好 100 个（45 个加法 + 55 个减法），
     100 题也能保证一页 50 题不重复；拆成两种的话单种只有 45/55 个，题量大就会撞。 */
  function gen10(rnd, max) {
    max = (max === 5) ? 5 : 10;
    if (rnd() < 0.5) {
      var a = ri(rnd, 1, max - 1);
      var b = ri(rnd, 1, max - a);
      return { a: a, op: '+', b: b, ans: a + b };
    }
    var x = ri(rnd, 1, max);
    var y = ri(rnd, 1, x);
    return { a: x, op: '-', b: y, ans: x - y };
  }

  /* 20 以内加法：和一定 ≤ 20。一半是进位加法（两个一位数，和 11–18） */
  function genAdd20(rnd) {
    if (rnd() < 0.5) {
      var a = ri(rnd, 2, 9);
      var lo = Math.max(11 - a, 2);
      var hi = Math.min(9, 20 - a);
      var b = ri(rnd, lo, hi);
      return { a: a, op: '+', b: b, ans: a + b };
    }
    var x = ri(rnd, 1, 19);
    var y = ri(rnd, 1, 20 - x);
    return { a: x, op: '+', b: y, ans: x + y };
  }

  /* 20 以内减法：差 ≥ 0。一半是退位减法（十几减几，个位不够减） */
  function genSub20(rnd) {
    if (rnd() < 0.5) {
      var a = ri(rnd, 11, 18);
      var b = ri(rnd, a % 10 + 1, 9);
      return { a: a, op: '-', b: b, ans: a - b };
    }
    var x = ri(rnd, 2, 20);
    var y = ri(rnd, 1, x);
    return { a: x, op: '-', b: y, ans: x - y };
  }

  /* 100 以内加法：一定进位（个位相加 ≥ 10），和 ≤ 100 */
  function mixAddCarry(rnd) {
    var tens = ri(rnd, 1, 8);
    var u = ri(rnd, 0, 8);
    var a = tens * 10 + u;
    var b1 = u === 0 ? ri(rnd, 1, 9) : ri(rnd, 10 - u, 9);
    var tmax = Math.floor((100 - a - b1) / 10);
    if (tmax < 0) tmax = 0;
    var b = ri(rnd, 0, tmax) * 10 + b1;
    return { a: a, op: '+', b: b, ans: a + b };
  }
  /* 100 以内加法：普通两位数加法，和 ≤ 100 */
  function mixAddFree(rnd) {
    var a = ri(rnd, 5, 90);
    var b = ri(rnd, 2, 100 - a);
    return { a: a, op: '+', b: b, ans: a + b };
  }
  /* 100 以内减法：一定退位（个位不够减），差 ≥ 0 */
  function mixSubBorrow(rnd) {
    var tens = ri(rnd, 1, 9);
    var u = ri(rnd, 0, 8);
    var a = tens * 10 + u;
    var b1 = u === 0 ? ri(rnd, 1, 9) : ri(rnd, u + 1, 9);
    var tmax = Math.floor((a - b1) / 10);
    if (tmax < 0) tmax = 0;
    var b = ri(rnd, 0, tmax) * 10 + b1;
    return { a: a, op: '-', b: b, ans: a - b };
  }
  /* 100 以内减法：普通减法，差 ≥ 0 */
  function mixSubFree(rnd) {
    var a = ri(rnd, 12, 100);
    var b = ri(rnd, 2, Math.min(a, 99));
    return { a: a, op: '-', b: b, ans: a - b };
  }
  function genMix100(rnd) {
    var r = rnd();
    if (r < 0.35) return mixAddCarry(rnd);
    if (r < 0.5) return mixAddFree(rnd);
    if (r < 0.85) return mixSubBorrow(rnd);
    return mixSubFree(rnd);
  }

  /* 表内乘除：1–9 的乘法口诀；除法一律整除，被除数 ≤ 81 */
  function genMulDiv(rnd) {
    if (rnd() < 0.5) {
      var a = ri(rnd, 1, 9);
      var b = ri(rnd, 1, 9);
      return { a: a, op: '×', b: b, ans: a * b };
    }
    var q = ri(rnd, 1, 9);
    var d = ri(rnd, 2, 9);
    return { a: q * d, op: '÷', b: d, ans: q };
  }

  /* 连加连减 / 加减混合：三个数的链式算式，四种形态各占 1/4——
     连加 a+b+c、连减 a-b-c、先加后减 a+b-c、先减后加 a-b+c。
     中间量和结果都落在 0~max、不出负数、每个数 ≥ 1（结果可以为 0）。
     区间都是构造时收好的，生成即合法、不用重试；max=10 / 20 各一套。 */
  function genChain(rnd, max) {
    var f = ri(rnd, 0, 3), a, b, c;
    if (f === 0) {                       /* 连加：a+b+c ≤ max */
      a = ri(rnd, 1, max - 2);
      b = ri(rnd, 1, max - a - 1);
      c = ri(rnd, 1, max - a - b);
      return { a: a, op: '+', b: b, op2: '+', c: c, ans: a + b + c };
    }
    if (f === 1) {                       /* 连减：a-b-c ≥ 0 */
      a = ri(rnd, 2, max);
      b = ri(rnd, 1, a - 1);
      c = ri(rnd, 1, a - b);
      return { a: a, op: '-', b: b, op2: '-', c: c, ans: a - b - c };
    }
    if (f === 2) {                       /* 先加后减：a+b ≤ max、a+b-c ≥ 0 */
      a = ri(rnd, 1, max - 1);
      b = ri(rnd, 1, max - a);
      c = ri(rnd, 1, a + b);
      return { a: a, op: '+', b: b, op2: '-', c: c, ans: a + b - c };
    }
    /* 先减后加：a-b ≥ 1、a-b+c ≤ max */
    a = ri(rnd, 2, max);
    b = ri(rnd, 1, a - 1);
    c = ri(rnd, 1, max - a + b);
    return { a: a, op: '-', b: b, op2: '+', c: c, ans: a - b + c };
  }
  function genChain10(rnd) { return genChain(rnd, 10); }
  function genChain20(rnd) { return genChain(rnd, 20); }

  /* 100 以内连加连减 / 加减混合：三数链式四形态各 1/4，中间量与结果全落
     0~100、不出负数；首数偏两位数（学校例题 24+18+25、90-25-30 这个样子）。
     区间构造时收好，生成即合法。 */
  function genChain100(rnd) {
    var f = ri(rnd, 0, 3), a, b, c;
    if (f === 0) {                       /* 连加：a+b+c ≤ 100 */
      a = ri(rnd, 10, 50);
      b = ri(rnd, 1, 99 - a);
      c = ri(rnd, 1, 100 - a - b);
      return { a: a, op: '+', b: b, op2: '+', c: c, ans: a + b + c };
    }
    if (f === 1) {                       /* 连减：a-b-c ≥ 0 */
      a = ri(rnd, 30, 100);
      b = ri(rnd, 1, a - 1);
      c = ri(rnd, 1, a - b);
      return { a: a, op: '-', b: b, op2: '-', c: c, ans: a - b - c };
    }
    if (f === 2) {                       /* 先加后减：a+b ≤ 100、a+b-c ≥ 0 */
      a = ri(rnd, 10, 80);
      b = ri(rnd, 1, 100 - a);
      c = ri(rnd, 1, a + b);
      return { a: a, op: '+', b: b, op2: '-', c: c, ans: a + b - c };
    }
    /* 先减后加：a-b ≥ 1、a-b+c ≤ 100 */
    a = ri(rnd, 20, 100);
    b = ri(rnd, 1, a - 1);
    c = ri(rnd, 1, 100 - a + b);
    return { a: a, op: '-', b: b, op2: '+', c: c, ans: a - b + c };
  }

  /* 连乘连除 / 乘除混合：三数链式四形态各 1/4——
     连乘 a×b×c（因数 2~9、积 ≤ 100）、连除 a÷b÷c（每步整除、被除数 ≤ 100）、
     先乘后除 a×b÷c（c 整除 a×b）、先除后乘 a÷b×c（a=b×m 整除）；
     中间量与结果都是整数、≥ 1（连乘积 ≤ 100）。 */
  function genChainMD(rnd) {
    var f = ri(rnd, 0, 3), a, b, c;
    if (f === 0) {                       /* 连乘：a×b×c ≤ 100 */
      a = ri(rnd, 2, 9);
      b = ri(rnd, 2, Math.min(9, Math.floor(50 / a)));
      c = ri(rnd, 2, Math.min(9, Math.floor(100 / (a * b))));
      return { a: a, op: '×', b: b, op2: '×', c: c, ans: a * b * c };
    }
    if (f === 1) {                       /* 连除：a÷b÷c，每步整除 */
      b = ri(rnd, 2, 9);
      c = ri(rnd, 2, Math.min(9, Math.floor(50 / b)));
      var d = ri(rnd, 1, Math.min(9, Math.floor(100 / (b * c))));
      return { a: b * c * d, op: '÷', b: b, op2: '÷', c: c, ans: d };
    }
    if (f === 2) {                       /* 先乘后除：a×b÷c，c 整除 a×b */
      c = ri(rnd, 2, 9);
      var q = ri(rnd, 1, 9);             /* 商 a×b÷c = q，a×b = c×q ≤ 81 */
      var prod = c * q;
      var pair = null, x;
      for (x = 2; x <= 9 && !pair; x++) {
        if (prod % x === 0 && prod / x >= 2 && prod / x <= 9) pair = [x, prod / x];
      }
      if (!pair) return genChainMD(rnd); /* c×q 是素数之类凑不出因数对：重抽 */
      return { a: pair[0], op: '×', b: pair[1], op2: '÷', c: c, ans: q };
    }
    /* 先除后乘：a÷b×c，a = b×m 整除，m×c ≤ 100 */
    c = ri(rnd, 2, 9);
    var m = ri(rnd, 2, Math.min(9, Math.floor(100 / c)));
    b = ri(rnd, 2, 9);
    a = b * m;
    return { a: a, op: '÷', b: b, op2: '×', c: c, ans: m * c };
  }

  var GEN = {
    add10: gen10,
    chain10: genChain10,
    add20: genAdd20, sub20: genSub20, chain20: genChain20,
    mix100: genMix100, chain100: genChain100,
    muldiv: genMulDiv, chainMD: genChainMD
  };
  /* 链式题（连加/连减/加减混合）多一节：{a, op, b, op2, c, ans}；两数题没有 op2/c。
     渲染、去重、错题本、手输、补题全都走这三个小工具，口径只有一份。 */
  function isChain(q) { return !!(q && q.c != null && q.op2); }
  function exprBody(q) {
    return isChain(q)
      ? q.a + ' ' + q.op + ' ' + q.b + ' ' + q.op2 + ' ' + q.c
      : q.a + ' ' + q.op + ' ' + q.b;
  }
  function exprText(q) { return exprBody(q) + ' ='; }
  /* 去重键：链式题把第二节也拼进去（两节算式恰好 2 个运算符，
     两数算式只有 1 个，字符串长度都对不上，不会撞） */
  function keyOf(q) {
    return isChain(q) ? q.a + q.op + q.b + q.op2 + q.c : q.a + q.op + q.b;
  }
  /* 题目对象搬运：把 a/op/b/ans（链式再带上 op2/c）复制到新对象并编号。
     手输拆份、补题、错题重练、屏幕练习都经这里，链式字段不会再丢。 */
  function cloneQ(q, n) {
    var o = { a: q.a, op: q.op, b: q.b, ans: q.ans, n: n };
    if (isChain(q)) { o.op2 = q.op2; o.c = q.c; }
    return o;
  }
  /* 一页里最长算式的字符数（估字号用；链式题比两数题长一节） */
  function maxCharsOf(items) {
    var maxCh = 10;
    (items || []).forEach(function (q) {
      var len = String(q.a).length + 1 + String(q.b).length + 3;
      if (isChain(q)) len += 1 + String(q.op2).length + 1 + String(q.c).length;
      maxCh = Math.max(maxCh, len);
    });
    return maxCh;
  }

  /* ------------------------------------------------------------------ *
   * 手输题目：家长自己出口算题
   * 一行一题；= 后面写不写答案都行（答案一律重算，防抄错印错）；
   * 运算符认 + - × ÷ 和 * x X / : ；减法不出负数、除法必须除得尽，
   * 三个数的链式题（2+3+4、9-2-3、8-2+3）只认 + 和 -、中间不出负数；
   * 认不出的行跳过并在侧栏报行号。纯函数，不碰 DOM。
   * ------------------------------------------------------------------ */
  var OP_ALIAS = {
    '+': '+', '-': '-', '×': '×', '÷': '÷',
    '*': '×', 'x': '×', 'X': '×', '/': '÷', ':': '÷'
  };
  function parseManual(text) {
    var lines = String(text || '').split(/\r?\n/);
    var list = [], errs = [];
    for (var i = 0; i < lines.length; i++) {
      var raw = String(lines[i]).trim();
      var s = raw.replace(/\s+/g, '');
      if (!s) continue;
      s = s.replace(/[=＝].*$/, '');          /* 砍掉 "=…" 答案部分 */
      if (!s) { errs.push((i + 1) + '（只有等号）'); continue; }
      /* 链式题（连加/连减/加减混合）：三个数、只认 + 和 -，从左往右算，
         中间出负数或得数为负都报行号跳过（和两数题一个规矩） */
      var mc = /^(\d+)([+\-])(\d+)([+\-])(\d+)$/.exec(s);
      if (mc) {
        var ca = parseInt(mc[1], 10), cb = parseInt(mc[3], 10), cc = parseInt(mc[5], 10);
        var cop = mc[2], cop2 = mc[4];
        var mid = cop === '+' ? ca + cb : ca - cb;
        if (mid < 0) { errs.push((i + 1) + '（' + raw + ' 中间出负数）'); continue; }
        var cans = cop2 === '+' ? mid + cc : mid - cc;
        if (cans < 0) { errs.push((i + 1) + '（' + raw + ' 出负数）'); continue; }
        list.push({ a: ca, op: cop, b: cb, op2: cop2, c: cc, ans: cans, n: 0 });
        continue;
      }
      /* 乘除链式（连乘/连除/乘除混合）：三个数、只认 × 和 ÷，从左往右算，
         除不尽报行号跳过；加减乘混写（2+3×4）不属于口算链式，认不出报行号 */
      var mm = /^(\d+)([×÷*xX:/])(\d+)([×÷*xX:/])(\d+)$/.exec(s);
      if (mm) {
        var ma = parseInt(mm[1], 10), mb = parseInt(mm[3], 10), mcc = parseInt(mm[5], 10);
        var mop = OP_ALIAS[mm[2]], mop2 = OP_ALIAS[mm[4]];
        var mmid;
        if (mop === '×') mmid = ma * mb;
        else {
          if (mb === 0 || ma % mb !== 0) { errs.push((i + 1) + '（' + raw + ' 除不尽）'); continue; }
          mmid = ma / mb;
        }
        var mans;
        if (mop2 === '×') mans = mmid * mcc;
        else {
          if (mcc === 0 || mmid % mcc !== 0) { errs.push((i + 1) + '（' + raw + ' 除不尽）'); continue; }
          mans = mmid / mcc;
        }
        list.push({ a: ma, op: mop, b: mb, op2: mop2, c: mcc, ans: mans, n: 0 });
        continue;
      }
      var m = /^(\d+)([+\-*\/xX:÷×])(\d+)$/.exec(s);
      if (!m) { errs.push((i + 1) + '「' + raw + '」'); continue; }
      var a = parseInt(m[1], 10), b = parseInt(m[3], 10);
      var op = OP_ALIAS[m[2]], ans;
      if (op === '+') ans = a + b;
      else if (op === '-') {
        if (b > a) { errs.push((i + 1) + '（' + raw + ' 出负数）'); continue; }
        ans = a - b;
      } else if (op === '×') ans = a * b;
      else {
        if (b === 0 || a % b !== 0) { errs.push((i + 1) + '（' + raw + ' 除不尽）'); continue; }
        ans = a / b;
      }
      list.push({ a: a, op: op, b: b, ans: ans, n: 0 });
    }
    return { list: list, errs: errs };
  }
  /* 手输题存本机（localStorage），不进分享链接——题是家长自己出的，没必要外发 */
  function saveManual(text) {
    try { window.localStorage.setItem('kt.kousuan.manual', String(text)); } catch (e) { /* 隐私模式等，忽略 */ }
  }
  function loadManual() {
    try { return window.localStorage.getItem('kt.kousuan.manual') || ''; } catch (e) { return ''; }
  }
  /* 随机补题/补份：按当前勾的题型生成 n 题（每页 2 份时用，凑满一份 20 题） */
  function genCopy(rnd, cfg, n) {
    n = n || COPY_N;
    var types = (cfg.types && cfg.types.length) ? cfg.types : ['add20'];
    var sheet = generateSheet(types, n, (rnd() * 1e9) >>> 0, cfg.max, cfg.paper);
    return flatten(sheet.pages).slice(0, n).map(function (q, i) {
      return cloneQ(q, i + 1);
    });
  }
  /* 手输 + 每页 2 份：手输题按 20 题一份拆；
     最后一份不足 20 用随机题补齐；份数单数再补一份随机的凑双——
     20 题 = 第一份家长的、第二份随机的；40 题 = 拆成各 20 题两份 */
  function buildManualTwoUp(list, cfg) {
    var groups = [];
    for (var i = 0; i < list.length; i += COPY_N) groups.push(list.slice(i, i + COPY_N));
    if (!groups.length) groups.push([]);
    if (groups.length % 2) groups.push(null);
    var rnd = makeRnd(((cfg.seed ^ 0x5eed1357) >>> 0) || 1);
    var copies = groups.map(function (g) {
      if (!g) return genCopy(rnd, cfg);
      if (g.length < COPY_N) return g.concat(genCopy(rnd, cfg, COPY_N - g.length));
      return g.slice(0, COPY_N);
    });
    var pages = [];
    for (var p = 0; p < copies.length; p += 2) pages.push(copies.slice(p, p + 2));
    return { pages: pages, layout: copyLayout(), twoUp: true, copies: copies };
  }
  /* 手输题按题量铺页：版式复用 layoutFor（列数/每页题量），题号顺序编 */
  function buildManualSheet(list, paper) {
    var L = layoutFor(list.length, paper);
    var pages = [];
    for (var i = 0; i < list.length; i += L.perPage) {
      var chunk = list.slice(i, i + L.perPage).map(function (q, k) {
        return cloneQ(q, i + k + 1);
      });
      pages.push(chunk);
    }
    if (!pages.length) pages = [[]];
    return { pages: pages, layout: L };
  }

  /* ------------------------------------------------------------------ *
   * 版面：按题量 + 纸张决定每页几列、几题一页
   * ------------------------------------------------------------------ */
  function layoutFor(count, paper) {
    var b5 = paper === 'b5';
    if (count <= 20) return { cols: b5 ? 3 : 2, perPage: 20 };   /* B5 三列，A4 两列 */
    if (count <= 40) return { cols: b5 ? 3 : 4, perPage: 40 };   /* 10 行 × 4 / 3 列 */
    /* B5 一页放 60 题会挤到 9pt，改成分两页、每页 40 题，字号保持 12pt 以上 */
    if (count <= 60) return b5 ? { cols: 3, perPage: 40 } : { cols: 4, perPage: 60 };
    return { cols: b5 ? 3 : 4, perPage: b5 ? 40 : 50 };          /* 100 题：A4 2 页，B5 3 页 */
  }
  function rowsOf(L, n) { return Math.ceil(n / L.cols); }
  function rowHeightOf(L, n, budget) {
    var b = budget || PAGE_BUDGET;
    var rows = rowsOf(L, n);
    var h = Math.min(26, b / rows);
    return Math.max(7.5, Math.floor(h * 2) / 2);        /* 取到 0.5mm，宁可留白也别顶满 */
  }
  function fontPtOf(L, rowh, gridMM, chars) {
    var grid = gridMM || GRID_MM;
    var colW = (grid - (L.cols - 1) * 3) / L.cols;       /* 一列多宽（列间距 3mm） */
    var exprW = colW - 2 - 5.5 - 1 - 1 - 6;              /* 减内边距、题号、两处间隙、最短横线 */
    var ch = chars || 10;                                /* 按最长算式字符数估（手输题可能更长） */
    var byCol = exprW * 0.94 / (ch * 0.6) * 2.8346;      /* 留 6% 余量 */
    var byRow = rowh * 0.34 * 2.8346;
    var pt = Math.min(byCol, byRow, 18);
    return Math.max(9, Math.floor(pt * 2) / 2);
  }

  /* ------------------------------------------------------------------ *
   * 出题：全局尽量不重复；万一题库用尽，也保证同一页内不重复
   * ------------------------------------------------------------------ */
  function drawUnique(type, rnd, global, pageUsed, max) {
    for (var k = 0; k < 300; k++) {
      var q = GEN[type](rnd, max);
      var key = keyOf(q);
      if (!global[key] && !pageUsed[key]) return { q: q, key: key };
    }
    return null;
  }
  function drawAny(types, rnd, global, pageUsed, max) {
    for (var i = 0; i < types.length; i++) {
      var got = drawUnique(types[i], rnd, global, pageUsed, max);
      if (got) return got;
    }
    return null;
  }
  function generateSheet(types, count, seed, max, paper) {
    var list = [];
    for (var t = 0; t < types.length; t++) if (GEN[types[t]]) list.push(types[t]);
    if (!list.length) list = ['add20'];
    var limit = (max === 5) ? 5 : 10;      /* 只有 add10 用得到；其它生成器忽略第二个参数 */

    var L = layoutFor(count, paper);
    var rnd = makeRnd(seed);
    var pageCount = Math.max(1, Math.ceil(count / L.perPage));
    var global = {};
    var pages = [];

    for (var p = 0; p < pageCount; p++) {
      var n = Math.min(L.perPage, count - p * L.perPage);
      var pageUsed = {};
      var items = [];
      for (var i = 0; i < n; i++) {
        var want = list[(p * L.perPage + i) % list.length];
        var got = drawUnique(want, rnd, global, pageUsed, limit);
        if (!got) got = drawAny(list, rnd, global, pageUsed, limit);
        if (!got) {                                    /* 全局题目池用完了：允许跨页重复 */
          global = {};
          got = drawUnique(want, rnd, global, pageUsed, limit);
        }
        if (!got) {                                    /* 兜底：直接出一题，绝不空着 */
          var q = GEN[want](rnd, limit);
          got = { q: q, key: keyOf(q) };
        }
        global[got.key] = 1;
        pageUsed[got.key] = 1;
        got.q.n = p * L.perPage + i + 1;
        items.push(got.q);
      }
      pages.push(items);
    }
    return { pages: pages, layout: L };
  }

  /* ------------------------------------------------------------------ *
   * 错题重练：把错题本里的口算题排在前面，再补足题量
   * 纯函数，node 里也能直接测；不碰 DOM / localStorage。
   * ------------------------------------------------------------------ */

  /* 错题本的一条记录 → 标准题目；兼容 { key,type,data:{a,op,b[,op2,c]} } 和
     {a,op,b[,op2,c]} 两种形状（带 op2/c 的是链式题）。
     答案一律按算式重算，错题本里存坏了也不会印出错答案。 */
  function unwrapWrong(entry) {
    if (!entry || typeof entry !== 'object') return null;
    if (entry.data && typeof entry.data === 'object') entry = entry.data;
    var a = Number(entry.a);
    var b = Number(entry.b);
    var op = String(entry.op == null ? '' : entry.op);
    if (!isFinite(a) || !isFinite(b) || !OPS[op]) return null;
    if (a !== Math.floor(a) || b !== Math.floor(b)) return null;
    /* 链式题：多一节 op2 c，三数必须同一族（全加减或全乘除），从左往右重算；
       中间或结果出界/出负数/除不尽都当坏数据整条丢掉。加减族收口 100（口算
       链式都在 100 以内），乘除族收口 999（打印字号按最长算式自适应）。 */
    if (entry.c != null || entry.op2 != null) {
      var op2 = String(entry.op2 == null ? '' : entry.op2);
      var c = Number(entry.c);
      if (!isFinite(c) || c !== Math.floor(c)) return null;
      var asFam = (op === '+' || op === '-') && (op2 === '+' || op2 === '-');
      var mdFam = (op === '×' || op === '÷') && (op2 === '×' || op2 === '÷');
      if (asFam) {
        if (c < 0 || c > 100) return null;
        if (!(a >= 1 && a <= 100) || !(b >= 1 && b <= 100)) return null;
        var mid = op === '+' ? a + b : a - b;
        if (mid < 0 || mid > 100) return null;
        var ans2 = op2 === '+' ? mid + c : mid - c;
        if (ans2 < 0 || ans2 > 100) return null;
        return { a: a, op: op, b: b, op2: op2, c: c, ans: ans2 };
      }
      if (mdFam) {
        if (c < 0 || c > 999) return null;
        var mid2;
        if (op === '×') mid2 = a * b;
        else {
          if (!(b >= 1) || a % b !== 0) return null;
          mid2 = a / b;
        }
        if (mid2 < 0 || mid2 > 999) return null;
        var ans3;
        if (op2 === '×') ans3 = mid2 * c;
        else {
          if (!(c >= 1) || mid2 % c !== 0) return null;
          ans3 = mid2 / c;
        }
        if (ans3 < 0 || ans3 > 999) return null;
        return { a: a, op: op, b: b, op2: op2, c: c, ans: ans3 };
      }
      return null;
    }
    /* 范围按工具能出的题收口：坏数据 / 旧数据里的怪题直接跳过，
       免得三位数算式把 4 列的打印版心撑破 */
    if (op === '+') {
      if (a < 1 || b < 1 || a > 100 || b > 100 || a + b > 100) return null;
      return { a: a, op: op, b: b, ans: a + b };
    }
    if (op === '-') {
      if (a < 1 || b < 1 || a > 100 || b > 100) return null;
      if (a - b < 0) return null;                   /* 减法出负数说明数据坏了 */
      return { a: a, op: op, b: b, ans: a - b };
    }
    if (op === '×') {
      if (a < 1 || b < 1 || a > 9 || b > 9) return null;
      return { a: a, op: op, b: b, ans: a * b };
    }
    /* ÷：表内除法，除数 2–9、商 1–9、必须除得尽 */
    if (b < 2 || b > 9 || !(a > 0) || a > 81 || a % b !== 0) return null;
    var q = a / b;
    if (q < 1 || q > 9) return null;
    return { a: a, op: op, b: b, ans: q };
  }

  /* 去重（同一算式只留一条，先出现的顺序不变）并过滤坏数据 */
  function normalizeWrongs(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    var seen = {};
    raw.forEach(function (entry) {
      var q = unwrapWrong(entry);
      if (!q) return;
      var key = keyOf(q);
      if (Object.prototype.hasOwnProperty.call(seen, key)) return;
      seen[key] = 1;
      out.push(q);
    });
    return out;
  }

  /* 一道题属于哪种题型：只用来决定「补题」用哪个生成器，范围与错题一致 */
  function classifyQuestion(q) {
    if (!q) return '';
    /* 链式题按量级归到对应链式题型；超出的（手输存进来的）不归类。
       op 不在认识的范围时 mid 是 NaN，比较全为 false，自然落到 ''，安全。 */
    if (isChain(q)) {
      if (q.op === '×' || q.op === '÷') {
        if (q.op2 !== '×' && q.op2 !== '÷') return '';
        var mmd = q.op === '×' ? q.a * q.b : q.a / q.b;
        var mxmd = Math.max(q.a, q.b, q.c, mmd, q.ans);
        return mxmd <= 100 ? 'chainMD' : '';
      }
      if (q.op !== '+' && q.op !== '-') return '';
      if (q.op2 !== '+' && q.op2 !== '-') return '';
      var mid = q.op === '+' ? q.a + q.b : q.a - q.b;
      var mx = Math.max(q.a, q.b, q.c, mid, q.ans);
      if (mx <= 10) return 'chain10';
      if (mx <= 20) return 'chain20';
      if (mx <= 100) return 'chain100';
      return '';
    }
    if (q.op === '×' || q.op === '÷') return 'muldiv';
    if (q.op === '+') {
      if (q.a <= 10 && q.b <= 10 && q.a + q.b <= 10) return 'add10';
      if (q.a + q.b <= 20) return 'add20';
      return 'mix100';
    }
    if (q.op === '-') {
      if (q.a <= 10 && q.b <= 10) return 'add10';
      if (q.a <= 20 && q.b <= 20) return 'sub20';
      return 'mix100';
    }
    return '';
  }

  function retryMessage(n) { return '错题重练 · 其中 ' + n + ' 道来自错题本'; }

  /* 返回 { ok, msg, pages, layout, used, count, types, total }：
     - 错题 0 道：ok=false，pages=[]，msg 是给用户看的中文提示；
     - 有错题：前 used 道是错题原题（先取错题本里靠前的），再从同题型随机补到 count。
     打印直接用 pages / layout，和 generateSheet 返回的形状一致。 */
  function buildRetrySheet(raw, count, seed, max, paper) {
    var list = normalizeWrongs(raw);
    var target = parseInt(count, 10);
    if (!(target > 0)) target = 40;
    if (target > 100) target = 100;                 /* 界面最多 100 题 */
    var L = layoutFor(target, paper);
    var result = {
      ok: false, msg: EMPTY_WRONG_MSG, pages: [], layout: L,
      used: 0, count: target, types: [], total: 0
    };
    if (!list.length) return result;

    var used = Math.min(list.length, target);
    var picked = list.slice(0, used);
    var types = [];
    picked.forEach(function (q) {
      var t = classifyQuestion(q);
      if (t && types.indexOf(t) < 0) types.push(t);
    });
    if (!types.length) types = ['add20'];

    var limit = (max === 5) ? 5 : 10;
    var rnd = makeRnd(seed);
    var pageCount = Math.max(1, Math.ceil(target / L.perPage));
    var global = {};
    var idx = 0;
    /* 先把所有错题原题登记进全局去重表：补题绝不会补出一道错题原题 */
    picked.forEach(function (q) { global[keyOf(q)] = 1; });

    var pages = [];
    for (var p = 0; p < pageCount; p++) {
      var n = Math.min(L.perPage, target - p * L.perPage);
      var pageUsed = {};
      var items = [];
      for (var i = 0; i < n; i++) {
        var q = null;
        if (idx < picked.length) {                  /* 错题按原顺序排在最前面 */
          var w = picked[idx++];
          q = cloneQ(w, 0);
        } else {
          var want = types[(p * L.perPage + i) % types.length];
          var got = drawUnique(want, rnd, global, pageUsed, limit);
          if (!got) got = drawAny(types, rnd, global, pageUsed, limit);
          if (!got) {                               /* 同题型池用尽：允许跨页重复 */
            global = {};
            got = drawUnique(want, rnd, global, pageUsed, limit);
          }
          if (!got) {                               /* 兜底：直接出一题，绝不空着 */
            var gen = GEN[want] || GEN[types[0]];
            var fresh = gen(rnd, limit);
            got = { q: fresh, key: keyOf(fresh) };
          }
          q = got.q;
        }
        var key = keyOf(q);
        global[key] = 1;
        pageUsed[key] = 1;
        q.n = p * L.perPage + i + 1;
        items.push(q);
      }
      pages.push(items);
    }

    result.ok = true;
    result.msg = retryMessage(used);
    result.pages = pages;
    result.types = types;
    result.used = used;
    result.total = target;
    return result;
  }

  /* ------------------------------------------------------------------ *
   * node 里跑压力测试时只导出生成器，不碰 DOM
   * ------------------------------------------------------------------ */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) {
      module.exports = {
        GEN: GEN,
        TYPE_NAME: TYPE_NAME,
        ORDER: ORDER,
        generateSheet: generateSheet,
        layoutFor: layoutFor,
        rowHeightOf: rowHeightOf,
        fontPtOf: fontPtOf,
        makeRnd: makeRnd,
        DEFAULT_SETTINGS: DEFAULT_SETTINGS,
        EMPTY_WRONG_MSG: EMPTY_WRONG_MSG,
        normalizeWrongs: normalizeWrongs,
        classifyQuestion: classifyQuestion,
        retryMessage: retryMessage,
        buildRetrySheet: buildRetrySheet,
        parseManual: parseManual,
        isChain: isChain,
        exprText: exprText,
        exprBody: exprBody,
        keyOf: keyOf,
        maxCharsOf: maxCharsOf,
        KIND_MAP: KIND_MAP,
        KIND_SKIP: KIND_SKIP,
        mapKind: mapKind,
        unitKindText: unitKindText,
        unitPlan: unitPlan,
        planText: planText,
        mathBooks: mathBooks
      };
    }
    return;
  }

  /* ------------------------------------------------------------------ *
   * 状态
   * ------------------------------------------------------------------ */
  /* 默认给最浅的一档：一年级先练 10 以内，熟练了再往上勾 */
  var cfg = { types: DEFAULT_SETTINGS.types.slice(), count: DEFAULT_SETTINGS.count,
    answers: 0, seed: 0, max: DEFAULT_SETTINGS.max, grade: 1, term: '上', wrong: 0,
    paper: 'a4', copy: 1, manualOn: 0 };
  var sheetData = null;
  /* 手输题目：manualList 是解析后的标准题（{a,op,b,ans}），空 = 自动出题模式 */
  var manualList = [];
  /* 错题重练的最近一次计算结果：null=普通模式；ok=false 表示错题本是空的 */
  var retryState = null;
  /* 教材单元面板：appliedUnit 是「已套用」的签名，customFlag 表示手动改过选项 */
  var mathPanel = null;
  var appliedUnit = '';
  var customFlag = false;

  var prac = {
    list: [], idx: 0, right: 0, answered: 0, wrongs: [],
    started: false, done: false, locked: false, noStore: false,
    t0: 0, elapsed: 0, timer: null, advTimer: null, round: 0
  };

  function newSeed() { return (Math.floor(Math.random() * 999999) + 1) >>> 0; }
  /* 当前纸张；B5 的宽度、版心、题面高度都单独算 */
  function paperInfo() { return PAPERS[cfg.paper] || PAPERS.a4; }
  /* 真正印在纸上的题量：手输模式按手输题数；2 份时固定 2 × 20，和「题量」选择解耦 */
  function sheetCount() {
    if (cfg.manualOn && manualList.length) return manualList.length;
    return cfg.copy === 2 ? COPY_N * 2 : cfg.count;
  }
  /* 一份（半页）的版式：A4 4 列 / B5 3 列，每份 20 题 */
  function copyLayout() { return { cols: cfg.paper === 'b5' ? 3 : 4, perPage: COPY_N }; }
  function printedPages() {
    /* 手输 2 份：份数 = 拆份数（不足补随机、单数凑双），一页放两份 */
    if (cfg.manualOn && manualList.length && cfg.copy === 2) {
      var groups = Math.max(1, Math.ceil(manualList.length / COPY_N));
      if (groups % 2) groups += 1;
      return groups / 2;
    }
    if (cfg.copy === 2) return 1;
    return Math.max(1, Math.ceil(sheetCount() / layoutFor(sheetCount(), cfg.paper).perPage));
  }

  /* ------------------------------------------------------------------ *
   * URL：?types=add20,sub20&count=40&answers=1&seed=123
   * ------------------------------------------------------------------ */
  function readURL() {
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    if (!q) return;

    if (q.has('types')) {
      var raw = String(q.get('types') || '').split(',');
      var picked = [];
      ORDER.forEach(function (t) { if (raw.indexOf(t) >= 0) picked.push(t); });
      if (picked.length) cfg.types = picked;
    }
    if (q.has('count')) {
      var c = parseInt(q.get('count'), 10);
      if (COUNTS.indexOf(c) >= 0) cfg.count = c;
    }
    if (q.has('answers')) cfg.answers = q.get('answers') === '1' ? 1 : 0;
    /* 纸张 / 每页份数：默认 A4、1 份；旧链接没有这两个参数时一个字都不变 */
    if (q.has('paper')) {
      var pp = String(q.get('paper') || '').toLowerCase();
      if (pp === 'b5' || pp === 'a4') cfg.paper = pp;
    }
    if (q.has('copy')) {
      var cp = parseInt(q.get('copy'), 10);
      if (cp === 1 || cp === 2) cfg.copy = cp;
    }
    /* 错题重练：从错题本里读口算错题，排成一张重练卷 */
    if (q.has('wrong')) cfg.wrong = q.get('wrong') === '1' ? 1 : 0;
    if (q.has('seed')) {
      var s = parseInt(q.get('seed'), 10);
      if (!isNaN(s) && s > 0) cfg.seed = s >>> 0;
    }
    /* 5 以内是教材单元带出来的范围；默认 10 以内不写进链接，旧链接一个字都不变 */
    if (q.has('max')) {
      var m = parseInt(q.get('max'), 10);
      if (m === 5) cfg.max = 5;
    }
    /* 年级 / 学期：旧链接没有就按 1 / 上 */
    if (q.has('grade')) {
      var g = parseInt(q.get('grade'), 10);
      if (g >= 1 && g <= 6) cfg.grade = g;
    }
    if (q.has('term')) {
      var t = String(q.get('term') || '').charAt(0);
      if (t === '上' || t === '下') cfg.term = t;
    }
  }
  function writeURL() {
    /* 手写查询串：逗号不转义，链接就是 ?types=add20,sub20&count=40&answers=1&seed=123 */
    var qs = 'types=' + cfg.types.join(',') +
      '&count=' + cfg.count +
      '&answers=' + (cfg.answers ? 1 : 0) +
      '&seed=' + cfg.seed +
      '&paper=' + cfg.paper +
      '&copy=' + cfg.copy +
      (cfg.max === 5 ? '&max=5' : '') +
      '&grade=' + cfg.grade +
      '&term=' + encodeURIComponent(cfg.term) +
      (cfg.wrong ? '&wrong=1' : '');
    try {
      history.replaceState(null, '', location.pathname + '?' + qs);
    } catch (e) {
      /* file:// 下个别浏览器不让改地址栏，忽略即可，工具照常能用 */
    }
  }

  /* ------------------------------------------------------------------ *
   * 打印稿
   * ------------------------------------------------------------------ */
  function sheetTypes() {
    if (sheetData && sheetData.types && sheetData.types.length) return sheetData.types;
    return cfg.types;
  }
  function typeText() {
    if (cfg.manualOn && manualList.length) return '家长手输题目';
    var types = sheetTypes();
    /* 教材单元把 5 以内的题也挂在「10 以内加减」这个题型下，纸上印实际范围 */
    if (cfg.max === 5 && types.length === 1 && types[0] === 'add10') return '5 以内加减';
    return types.map(function (t) { return TYPE_NAME[t]; }).join(' + ');
  }
  function flatten(pages) {
    var out = [];
    pages.forEach(function (items) { items.forEach(function (q) { out.push(q); }); });
    return out;
  }
  /* 统一姓名栏：姓名 / 日期 / 得分，一行放标题右侧；下划线长度见 style.css */
  function pageHead(title) {
    var h = el('div', 'ph');
    h.appendChild(el('div', 'ph-title', title));
    var meta = el('div', 'ph-meta');
    ['姓名', '日期', '得分'].forEach(function (t) {
      var s = el('span');
      s.appendChild(document.createTextNode(t));
      s.appendChild(el('i'));
      meta.appendChild(s);
    });
    h.appendChild(meta);
    return h;
  }
  function questionGrid(items, cols, renumber) {
    var grid = el('div', 'qgrid');
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0,1fr))';
    items.forEach(function (q, i) {
      var row = el('div', 'q');
      row.appendChild(el('span', 'qn', (renumber ? i + 1 : q.n) + '.'));
      row.appendChild(el('span', 'qe', exprText(q)));
      row.appendChild(el('span', 'qb'));
      grid.appendChild(row);
    });
    return grid;
  }
  function pageFoot(p, total) {
    var f = el('div', 'pfoot');
    f.appendChild(el('span', '', typeText() + ' · 共 ' + sheetCount() + ' 题'));
    f.appendChild(el('span', '', '第 ' + p + ' / ' + total + ' 页'));
    return f;
  }
  function buildSheetPage(items, pi, total) {
    var info = paperInfo();
    var L = sheetData.layout;
    var rowh = rowHeightOf(L, items.length, info.budget);
    var wrap = el('div', 'sheet-wrap');
    var sheet = el('article', 'sheet');
    sheet.style.setProperty('--rowh', rowh + 'mm');
    sheet.style.setProperty('--qfs', fontPtOf(L, rowh, info.grid, maxCharsOf(items)) + 'pt');
    sheet.appendChild(pageHead('口算练习'));
    sheet.appendChild(questionGrid(items, L.cols, false));
    sheet.appendChild(pageFoot(pi + 1, total));
    wrap.appendChild(sheet);
    return wrap;
  }
  /* 2 份：一张纸上下各一份独立练习，中间留剪裁虚线 */
  function cutLine() {
    var cut = el('div', 'cut');
    cut.setAttribute('aria-hidden', 'true');
    cut.appendChild(el('span', 'cut-txt', '✂ 沿虚线剪开'));
    return cut;
  }
  function buildTwoUpPage(items) {
    var info = paperInfo();
    var L = copyLayout();
    /* 整页扣掉上下页边 24mm 和中间 5mm 裁切带，两份平分后各留 14mm 页眉 */
    var half = (info.h - 24 - 5) / 2;
    var rowh = rowHeightOf(L, COPY_N, half - 14);
    var wrap = el('div', 'sheet-wrap');
    var sheet = el('article', 'sheet two-up');
    sheet.style.setProperty('--rowh', rowh + 'mm');
    sheet.style.setProperty('--qfs', fontPtOf(L, rowh, info.grid, maxCharsOf(items)) + 'pt');
    for (var g = 0; g < 2; g++) {
      var copy = el('div', 'copy');
      copy.appendChild(pageHead('口算练习'));
      copy.appendChild(questionGrid(items.slice(g * COPY_N, (g + 1) * COPY_N), L.cols, true));
      sheet.appendChild(copy);
      if (g === 0) sheet.appendChild(cutLine());
    }
    wrap.appendChild(sheet);
    return wrap;
  }
  function answerGrid(items) {
    var grid = el('div', 'ansgrid');
    grid.style.gridTemplateColumns = 'repeat(' + ANS_COLS + ', minmax(0,1fr))';
    items.forEach(function (q, i) {
      var item = el('div', 'aitem');
      item.appendChild(el('span', 'an', (i + 1) + '.'));
      item.appendChild(el('span', 'av', String(q.ans)));
      grid.appendChild(item);
    });
    return grid;
  }
  function buildAnswerPage() {
    var wrap = el('div', 'sheet-wrap');
    var sheet = el('article', 'sheet');
    var h = el('div', 'ph');
    h.appendChild(el('div', 'ph-title', '答案'));
    sheet.appendChild(h);

    /* 2 份/手输多份：按份分组出答案；份边界跟卷面一致（手输 2 份的 copies 边界） */
    var groups;
    if (sheetData.copies) groups = sheetData.copies;
    else if (cfg.copy === 2) {
      var all2 = flatten(sheetData.pages);
      groups = [all2.slice(0, COPY_N), all2.slice(COPY_N, 2 * COPY_N)];
    } else {
      groups = [flatten(sheetData.pages)];
    }
    groups.forEach(function (items, g) {
      if (groups.length > 1) sheet.appendChild(el('div', 'ans-title', '第 ' + (g + 1) + ' 份'));
      sheet.appendChild(answerGrid(items));
    });

    var f = el('div', 'pfoot');
    f.appendChild(el('span', '', typeText() + ' · 答案'));
    f.appendChild(el('span', '', '共 ' + sheetCount() + ' 题'));
    sheet.appendChild(f);
    wrap.appendChild(sheet);
    return wrap;
  }
  function statusLine() {
    var info = paperInfo();
    return info.name + ' · ' + cfg.copy + ' 份 · 共 ' + sheetCount() + ' 题 · ' +
      printedPages() + ' 页';
  }
  function updateStatus() {
    var pages = printedPages();
    var label = statusLine();
    var note = $('#paperNote');
    if (note) note.textContent = '预览即打印效果 · ' + paperInfo().name + ' 纵向 · ' + cfg.copy + ' 份';
    if (cfg.manualOn && manualList.length) {
      var padNote = '';
      if (cfg.copy === 2) {
        var groups2 = Math.max(1, Math.ceil(manualList.length / COPY_N));
        if (groups2 % 2) groups2 += 1;
        var printed = groups2 * COPY_N;
        if (printed > manualList.length) padNote = '（随机补 ' + (printed - manualList.length) + ' 题）';
      }
      $('#status').textContent = '手输 ' + manualList.length + ' 题' +
        (cfg.copy === 2 ? ' · 每页 2 份' : '') + (cfg.answers ? ' · 附答案' : '');
      $('#sheetInfo').textContent = '家长手输题目' +
        (cfg.copy === 2 ? ' · 每页 2 份 · 共 ' + pages + ' 页' : ' · 共 ' + manualList.length + ' 题 · ' + pages + ' 页') +
        padNote + (cfg.answers ? '（另 1 页答案）' : '');
      return;
    }
    if (!retryState) {
      $('#status').textContent = label + (cfg.answers ? ' · 附答案' : '');
      $('#sheetInfo').textContent = typeText() + ' · 共 ' + sheetCount() + ' 题 · ' +
        pages + ' 页' + (cfg.answers ? '（另 1 页答案）' : '');
      return;
    }
    if (retryState.ok) {
      $('#status').textContent = retryState.msg + ' · ' + label;
      $('#sheetInfo').textContent = retryState.msg + ' · ' + typeText() + ' · ' +
        sheetCount() + ' 题 · ' + pages + ' 页' + (cfg.answers ? '（另 1 页答案）' : '');
    } else {
      /* 错题本是空的：提示一句，卷子按普通模式出 */
      $('#status').textContent = retryState.msg;
      $('#sheetInfo').textContent = '普通模式 · ' + typeText() + ' · 共 ' + sheetCount() + ' 题 · ' +
        pages + ' 页' + (cfg.answers ? '（另 1 页答案）' : '');
    }
  }
  /* 从错题本读口算错题；没有 window.Mistakes（旧页面 / 关掉本地存储）就安全降级成空 */
  function readWrongBook() {
    if (typeof window === 'undefined' || !window.Mistakes ||
        typeof window.Mistakes.list !== 'function') return [];
    try { return normalizeWrongs(window.Mistakes.list('kousuan')); } catch (e) { return []; }
  }
  /* 侧栏的「错题重练」提示：只在 ?wrong=1 时出现 */
  function updateWrongNote() {
    var grp = $('#wrongGrp');
    var note = $('#wrongNote');
    if (!grp || !note) return;
    if (!cfg.wrong) {
      grp.hidden = true;
      note.textContent = '';
      return;
    }
    grp.hidden = false;
    if (retryState && retryState.ok) {
      note.textContent = retryState.msg + '；前 ' + retryState.used +
        ' 道是错题原题，后面补足题量。';
    } else if (retryState) {
      note.textContent = retryState.msg;
    } else {
      note.textContent = '';
    }
  }
  function render() {
    if (cfg.manualOn && manualList.length) {
      /* 手输模式：家长自己出的题直接铺页，不走生成器/错题本；
         每页 2 份时拆份 + 随机补齐 */
      retryState = null;
      sheetData = cfg.copy === 2
        ? buildManualTwoUp(manualList, cfg)
        : buildManualSheet(manualList, cfg.paper);
    } else {
      retryState = cfg.wrong ? buildRetrySheet(readWrongBook(), sheetCount(), cfg.seed, cfg.max, cfg.paper) : null;
      if (retryState && retryState.ok) sheetData = retryState;
      else sheetData = generateSheet(cfg.types, sheetCount(), cfg.seed, cfg.max, cfg.paper);
    }
    var host = $('#sheets');
    while (host.firstChild) host.removeChild(host.firstChild);
    if (sheetData.twoUp) {
      /* 手输 2 份：每两份一页（裁切带平分）；落单的一份按整页单份排 */
      sheetData.pages.forEach(function (pair, pi) {
        if (pair.length === 2) host.appendChild(buildTwoUpPage(pair[0].concat(pair[1])));
        else host.appendChild(buildSheetPage(pair[0], pi, sheetData.pages.length));
      });
    } else if (cfg.copy === 2) {
      host.appendChild(buildTwoUpPage(flatten(sheetData.pages)));
    } else {
      var total = sheetData.pages.length;
      sheetData.pages.forEach(function (items, pi) {
        host.appendChild(buildSheetPage(items, pi, total));
      });
    }
    if (cfg.answers) host.appendChild(buildAnswerPage());
    updateStatus();
    updateWrongNote();
    fit();
  }
  function fit() {
    var pane = $('#paneSheet');
    if (!pane || pane.hidden) return;
    var w = pane.clientWidth;
    if (!w) return;
    var s = Math.min(1, (w - 24) / (paperInfo().w * MM));
    document.documentElement.style.setProperty('--fit', String(Math.round(s * 1000) / 1000));
  }

  /* ------------------------------------------------------------------ *
   * 屏幕练习
   * ------------------------------------------------------------------ */
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var s = Math.floor(sec);
    var m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function stopTimer() {
    if (prac.timer) { clearInterval(prac.timer); prac.timer = null; }
  }
  function startTimer() {
    stopTimer();
    prac.t0 = Date.now();
    prac.timer = setInterval(function () {
      $('#pTime').textContent = fmtTime((Date.now() - prac.t0) / 1000);
    }, 500);
  }
  function setFeedback(text, kind) {
    var n = $('#pFb');
    n.textContent = text;
    n.className = 'prac-fb' + (kind ? ' ' + kind : '');
  }
  function updateRate() {
    var node = $('#pRate');
    if (!prac.answered) { node.textContent = '—'; return; }
    node.textContent = prac.right + '/' + prac.answered + ' · ' +
      Math.round(prac.right / prac.answered * 100) + '%';
  }
  function showQuestion() {
    var q = prac.list[prac.idx];
    $('#pExpr').textContent = exprText(q);
    $('#pIdx').textContent = String(prac.idx + 1);
    $('#pAns').value = '';
    setFeedback('', '');
    updateRate();
    try { $('#pAns').focus(); } catch (e) { }
  }
  /* 重练模式：屏幕练习也做这张重练卷（错题在前，补题在后）。
     现算而不是复用 retryState：改题量 / 换一套后马上点练习也不会拿到旧题。 */
  function retryPracticeList() {
    if (!cfg.wrong) return null;
    var plan = buildRetrySheet(readWrongBook(), sheetCount(), cfg.seed, cfg.max, cfg.paper);
    if (!plan.ok) return null;
    var out = [];
    flatten(plan.pages).forEach(function (q, i) {
      out.push(cloneQ(q, i + 1));
    });
    return out;
  }
  function beginRound(list, noStore, round) {
    stopTimer();
    clearTimeout(prac.advTimer);
    prac.round = (round == null) ? prac.round + 1 : round;
    prac.list = list;
    prac.idx = 0;
    prac.right = 0;
    prac.answered = 0;
    prac.wrongs = [];
    prac.started = true;
    prac.done = false;
    prac.locked = false;
    prac.noStore = !!noStore;
    $('#pReport').hidden = true;
    $('#pMain').hidden = false;
    $('#pAns').disabled = false;
    $('#pTotal').textContent = String(prac.list.length);
    $('#pTime').textContent = '00:00';
    showQuestion();
    startTimer();
  }
  function startPractice() {
    var round = prac.round + 1;
    var list = retryPracticeList();
    /* 手输模式：屏幕练习也练家长自己出的题 */
    if (!list && cfg.manualOn && manualList.length) {
      list = manualList.map(function (q, i) {
        return cloneQ(q, i + 1);
      });
    }
    if (!list) {
      var seed = (cfg.seed + 7777 + round * 131) >>> 0;
      list = flatten(generateSheet(cfg.types, sheetCount(), seed, cfg.max, cfg.paper).pages);
    }
    beginRound(list, false, round);
  }
  /* 「只练这次的错题」：只把本轮的错题再排一遍，不补题、不写回错题本 */
  function startWrongsOnly() {
    if (!prac.wrongs.length) return;
    var list = [];
    prac.wrongs.forEach(function (w, i) {
      list.push(cloneQ(w, i + 1));
    });
    beginRound(list, true);
  }
  function resetPractice() {
    stopTimer();
    clearTimeout(prac.advTimer);
    prac.started = false;
    prac.done = false;
    prac.locked = false;
    prac.noStore = false;
    prac.idx = 0;
    prac.right = 0;
    prac.answered = 0;
    prac.wrongs = [];
    prac.round = 0;
    $('#pReport').hidden = true;
    $('#pMain').hidden = false;
    $('#pAns').disabled = false;
    $('#pAns').value = '';
    $('#pTime').textContent = '00:00';
    $('#pRate').textContent = '—';
    setFeedback('', '');
    if (!$('#panePractice').hidden) startPractice();
  }
  function buildWrongs() {
    var box = $('#pWrong');
    while (box.firstChild) box.removeChild(box.firstChild);
    if (!prac.wrongs.length) {
      box.appendChild(el('p', 'allright', '全对，这一组可以过了。'));
      return;
    }
    box.appendChild(el('p', 'wrong-head', '错题 ' + prac.wrongs.length + ' 道：'));
    prac.wrongs.forEach(function (w) {
      var line = el('div', 'wrong-line');
      line.appendChild(el('span', 'wn', '第 ' + w.n + ' 题'));
      line.appendChild(el('span', 'we', w.text + ' ='));
      line.appendChild(el('span', 'wa', String(w.ans)));
      line.appendChild(el('span', 'wm', '（你写 ' + w.mine + '）'));
      box.appendChild(line);
    });
  }
  function finishPractice() {
    if (prac.done) return;
    prac.done = true;
    prac.locked = true;
    prac.elapsed = Math.max(0, (Date.now() - prac.t0) / 1000);
    stopTimer();
    var total = prac.list.length;
    var acc = total ? Math.round(prac.right / total * 100) : 0;
    $('#pTime').textContent = fmtTime(prac.elapsed);
    $('#pRate').textContent = prac.right + '/' + total + ' · ' + acc + '%';
    $('#pAns').disabled = true;
    $('#pMain').hidden = true;
    $('#pReport').hidden = false;
    $('#pScore').textContent = '做对 ' + prac.right + ' / ' + total + ' 题 · 正确率 ' +
      acc + '% · 用时 ' + fmtTime(prac.elapsed);
    buildWrongs();
    /* 这一轮的成绩记一条，学习周报里汇总；没加载 stats.js 就安静跳过 */
    if (window.Stats && typeof window.Stats.log === 'function') {
      try {
        window.Stats.log({ tool: 'kousuan', subject: 'math', total: total, ok: prac.right });
      } catch (e) { /* 本地存储不可用不影响练习 */ }
    }
    var retryBtn = $('#pRetry');
    if (retryBtn) retryBtn.hidden = prac.wrongs.length === 0;
    try { $('#pAgain').focus(); } catch (e) { }
  }
  function advance() {
    clearTimeout(prac.advTimer);
    if (!prac.started || prac.done) return;
    if (prac.idx >= prac.list.length - 1) { finishPractice(); return; }
    prac.idx++;
    prac.locked = false;
    showQuestion();
  }
  function submit() {
    if (!prac.started || prac.done) return;
    if (prac.locked) { advance(); return; }
    var box = $('#pAns');
    var raw = String(box.value).replace(/[^\d]/g, '');
    if (!raw) {
      setFeedback('先写一个答案，再按回车', '');
      try { box.focus(); } catch (e) { }
      return;
    }
    var mine = parseInt(raw, 10);
    var q = prac.list[prac.idx];
    prac.answered++;
    if (mine === q.ans) {
      prac.right++;
      setFeedback('✓ 对了', 'ok');
    } else {
      var wrong = {
        n: q.n, a: q.a, op: q.op, b: q.b, ans: q.ans, mine: mine,
        text: exprBody(q)
      };
      if (isChain(q)) { wrong.op2 = q.op2; wrong.c = q.c; }
      prac.wrongs.push(wrong);
      /* 重练这一轮的错题时不再写回错题本，免得练一次多一层 */
      if (!prac.noStore && window.Mistakes) {
        var m = { type: 'kousuan', a: q.a, op: q.op, b: q.b, ans: q.ans };
        if (isChain(q)) { m.op2 = q.op2; m.c = q.c; }
        window.Mistakes.add(m);
      }
      setFeedback('✗ 应该是 ' + q.ans, 'no');
    }
    prac.locked = true;
    updateRate();
    clearTimeout(prac.advTimer);
    prac.advTimer = setTimeout(advance, mine === q.ans ? 550 : 950);
  }

  /* ------------------------------------------------------------------ *
   * 控件
   * ------------------------------------------------------------------ */
  function setTab(which) {
    var isPrac = which === 'practice';
    $('#paneSheet').hidden = isPrac;
    $('#panePractice').hidden = !isPrac;
    $('#tabSheet').className = isPrac ? 'tab' : 'tab on';
    $('#tabPractice').className = isPrac ? 'tab on' : 'tab';
    $('#tabSheet').setAttribute('aria-pressed', isPrac ? 'false' : 'true');
    $('#tabPractice').setAttribute('aria-pressed', isPrac ? 'true' : 'false');
    if (isPrac) {
      if (!prac.started) startPractice();
      else if (!prac.done) { try { $('#pAns').focus(); } catch (e) { } }
    } else {
      fit();
    }
  }
  /* 教材单元把 5 以内的题挂在「10 以内加减」下：勾选项文字跟着实际范围走，
     手动混进别的题型时 normalizeMax 会回到 10，这里再恢复成「10 以内加减」。 */
  function syncRangeLabel() {
    var lab = $('#typeAdd10Label');
    if (!lab) return;
    lab.textContent = (cfg.max === 5 && cfg.types.length === 1 && cfg.types[0] === 'add10')
      ? '5 以内加减' : '10 以内加减';
  }
  function syncControls() {
    /* 手输模式下题型/题量/份数都不生效，控件置灰，免得家长改了以为没反应 */
    var manualOn = !!(cfg.manualOn && manualList.length);
    $$('input[data-type]').forEach(function (n) {
      n.checked = cfg.types.indexOf(n.getAttribute('data-type')) >= 0;
      /* 手输模式下题型不作用于手输题，但每页 2 份的随机补份/补题吃它，保持可勾 */
      n.disabled = false;
    });
    $$('input[name="count"]').forEach(function (n) {
      n.checked = parseInt(n.value, 10) === cfg.count;
      n.disabled = manualOn || cfg.copy === 2;   /* 2 份时题量按份数固定，控件置灰 */
    });
    var paperSel = $('#paper');
    if (paperSel) paperSel.value = cfg.paper;
    var copySel = $('#sheetCopy');
    if (copySel) {
      copySel.value = String(cfg.copy);
      /* 手输 + 2 份：拆份 + 随机补齐（20 题=家长+随机；40 题=拆两份），放开可选 */
    }
    var countGrp = $('#countGrp');
    if (countGrp) countGrp.className = 'grp' + (cfg.copy === 2 || manualOn ? ' is-off' : '');
    var typesGrp = $('#hTypes').closest ? $('#hTypes').closest('.grp') : null;
    if (typesGrp) typesGrp.className = 'grp' + (manualOn ? ' is-off' : '');
    var copyHint = $('#copyHint');
    if (copyHint) {
      copyHint.textContent = cfg.copy === 2
        ? '2 份：上下各一份独立练习，每份固定 20 题（共 40 题），中间虚线裁开；题量选择暂不生效。'
        : '1 份：整页一张练习，题量按下表选。';
    }
    $('#withAnswers').checked = !!cfg.answers;
    syncRangeLabel();
  }
  function updateHints() {
    var info = paperInfo();
    var n = sheetCount();
    var L = layoutFor(n, cfg.paper);
    var pages = printedPages();
    var txt;
    if (cfg.manualOn && manualList.length) {
      txt = cfg.copy === 2
        ? info.name + ' · 每页 2 份，每份 20 题 · ' + pages + ' 页'
        : info.name + ' · 手输 ' + n + ' 题 · 每行 ' + L.cols + ' 题 · ' + pages + ' 页';
      if (cfg.answers) txt += '，另加 1 页答案';
      $('#layoutHint').textContent = txt;
      return;
    }
    if (cfg.copy === 2) {
      txt = info.name + ' · 每份 ' + L.cols + ' 列 × ' + COPY_N + ' 题，共 ' + n + ' 题 · 1 页';
    } else {
      txt = info.name + ' · 每行 ' + L.cols + ' 题，共 ' + pages + ' 页';
    }
    if (cfg.answers) txt += '，另加 1 页答案';
    if (cfg.max === 5) txt += '；5 以内只有 25 道算式，题量超过 20 会有重复';
    $('#layoutHint').textContent = txt;
  }
  function onTypes() {
    var picked = [];
    $$('input[data-type]').forEach(function (n) {
      if (n.checked) picked.push(n.getAttribute('data-type'));
    });
    if (!picked.length) {                       /* 至少留一种题型 */
      this.checked = true;
      $('#status').textContent = '至少留一种题型';
      return;
    }
    cfg.types = ORDER.filter(function (t) { return picked.indexOf(t) >= 0; });
    if (mathPanel) mathPanel.markCustom();
    onChange();
  }
  function copyLink() {
    var btn = $('#copy');
    var fallback = function () { window.prompt('复制这个链接：', location.href); };
    var done = function () {
      btn.textContent = '✓ 已复制';
      setTimeout(function () { btn.textContent = '复制分享链接'; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(done, fallback);
    } else {
      fallback();
    }
  }
  function bind() {
    $$('input[data-type]').forEach(function (n) {
      n.addEventListener('change', onTypes);
    });
    $$('input[name="count"]').forEach(function (n) {
      n.addEventListener('change', function () {
        var v = parseInt(this.value, 10);
        if (v === cfg.count) return;
        cfg.count = v;
        if (mathPanel) mathPanel.markCustom();
        onChange();
      });
    });
    $('#withAnswers').addEventListener('change', function () {
      cfg.answers = this.checked ? 1 : 0;
      if (mathPanel) mathPanel.markCustom();
      onChange();
    });
    $('#paper').addEventListener('change', function () {
      cfg.paper = this.value === 'b5' ? 'b5' : 'a4';
      onChange();
    });
    $('#sheetCopy').addEventListener('change', function () {
      cfg.copy = this.value === '2' ? 2 : 1;
      syncControls();
      if (mathPanel) mathPanel.markCustom();
      onChange();
    });
    $('#regen').addEventListener('click', function () {
      cfg.seed = newSeed();
      onChange();
    });
    /* 手输题目：解析侧栏文本框，认出的题立刻出卷；认不出的行报行号跳过 */
    $('#manualUse').addEventListener('click', function () {
      var txt = $('#manualTxt').value;
      var r = parseManual(txt);
      if (!r.list.length) {
        $('#manualNote').textContent = '一道题都没认出来：一行一题，如 3+5= 、12-7、6×7、8÷2=、2+3+4、24÷2÷3';
        return;
      }
      manualList = r.list;
      cfg.manualOn = 1;
      saveManual(txt);
      $('#manualOff').hidden = false;
      $('#manualNote').textContent = '已按手输 ' + r.list.length + ' 题出卷' +
        (r.errs.length ? '；跳过看不懂的第 ' + r.errs.join('、') + ' 行' : '') +
        '。手输题只存本机浏览器，不进分享链接。';
      syncControls();
      onChange();
    });
    $('#manualOff').addEventListener('click', function () {
      cfg.manualOn = 0;
      $('#manualOff').hidden = true;
      $('#manualNote').textContent = '已回到自动出题。';
      syncControls();
      onChange();
    });
    $('#print').addEventListener('click', function () { window.print(); });
    $('#copy').addEventListener('click', copyLink);
    $('#tabSheet').addEventListener('click', function () { setTab('sheet'); });
    $('#tabPractice').addEventListener('click', function () { setTab('practice'); });
    $('#pGo').addEventListener('click', submit);
    $('#pAgain').addEventListener('click', startPractice);
    var retryBtn = $('#pRetry');
    if (retryBtn) retryBtn.addEventListener('click', startWrongsOnly);
    $('#pAns').addEventListener('input', function () {
      this.value = String(this.value).replace(/[^\d]/g, '').slice(0, 3);
    });
    $('#pAns').addEventListener('keydown', function (e) {
      var key = e.key || (e.keyCode === 13 ? 'Enter' : '');
      if (key === 'Enter') {
        e.preventDefault();
        submit();
      }
    });
    window.addEventListener('resize', fit);
  }
  var timer = null;
  function normalizeMax() {
    /* 5 以内只对「单独勾 10 以内加减」有意义；手动混进别的题型就回手动范围 */
    if (cfg.max !== 5) return;
    if (!(cfg.types.length === 1 && cfg.types[0] === 'add10')) cfg.max = 10;
  }
  function currentSettingText() {
    var t;
    if (cfg.max === 5 && cfg.types.length === 1 && cfg.types[0] === 'add10') {
      t = '5 以内加减';
    } else {
      t = cfg.types.map(function (x) { return TYPE_NAME[x]; }).join(' + ');
    }
    return t + ' · ' + cfg.count + ' 题';
  }
  /* 换纸：body 上挂 paper-a4 / paper-b5 控制版面尺寸；
     @page 的 size 只能靠 JS 换（同一个 class 选择器改不了 @page）。 */
  function applyPaper() {
    var b5 = cfg.paper === 'b5';
    document.body.className = b5 ? 'paper-b5' : 'paper-a4';
    var st = $('#paperPageStyle');
    if (st) {
      /* 纸型用显式毫米、跟 --paper-w/--paper-h 对齐：CSS 关键字 B5 会被浏览器
         解析成 JIS B5（182×257mm），比版心的 ISO B5（176×250mm）大，打印机
         会判「版面比纸大」而 misfeed / 卡纸。A4 同理写死 210×297 避免歧义。 */
      st.textContent = '@page{size:' + (b5 ? '176mm 250mm' : '210mm 297mm') + ' portrait;margin:12mm}';
    }
  }
  function onChange() {
    normalizeMax();
    applyPaper();
    syncRangeLabel();
    writeURL();
    updateHints();
    resetPractice();
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  }

  /* ------------------------------------------------------------------ *
   * 按教材单元出题
   * 复用语文工具的视觉语言（.tbrow / .rowbtn / .hint），但不套 word-list
   * 的 TextbookUI.mount：这里要改的是范围/题型/题量，不是往输入框填词。
   * ------------------------------------------------------------------ */
  function initMathPanel() {
    var grp = $('#tbGrp');
    if (!grp) return null;
    var bookSel = $('#tbBook');
    var unitSel = $('#tbUnit');
    var gradeSel = $('#tbGrade');
    var termSel = $('#tbTerm');
    var fillBtn = $('#tbFill');
    var noteEl = $('#tbNote');
    var warnEl = $('#tbWarn');
    var stateEl = $('#tbState');
    var catalog = mathBooks();

    function note(t) { if (noteEl) noteEl.textContent = t || ''; }
    function warn(t) { if (warnEl) { warnEl.textContent = t || ''; warnEl.hidden = !t; } }
    function state(t) { if (stateEl) stateEl.textContent = t || ''; }

    /* 数据没加载：面板留着说明原因，手动题型完全不受影响 */
    if (!catalog.length) {
      if (bookSel) { bookSel.innerHTML = ''; bookSel.disabled = true; }
      if (unitSel) { unitSel.innerHTML = ''; unitSel.disabled = true; }
      if (gradeSel) { gradeSel.innerHTML = ''; gradeSel.disabled = true; }
      if (termSel) { termSel.innerHTML = ''; termSel.disabled = true; }
      if (fillBtn) fillBtn.disabled = true;
      note('数学教材数据没加载（data/textbook-math.js），下面的手动题型照常可用。');
      warn('');
      state('');
      return null;
    }

    var book = null;
    var units = [];

    /* ---------------- 年级 / 学期 ----------------
       数学教材也按 grade/term 过滤；老数据缺字段按 1 / 上。 */
    var GRADE_NAMES = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
    var TERMS = ['上', '下'];
    var TERM_NAMES = { '上': '上册', '下': '下册' };

    function gradeOf(b) {
      var g = parseInt(b && b.grade, 10);
      return (g >= 1 && g <= 6) ? g : 1;
    }
    function termOf(b) {
      return String((b && b.term) || '').charAt(0) === '下' ? '下' : '上';
    }
    function gradeName(g) { return GRADE_NAMES[g] || (g + ' 年级'); }
    function termName(t) { return TERM_NAMES[t] || (t + '册'); }
    function scopedCatalog() {
      return catalog.filter(function (b) {
        return gradeOf(b) === cfg.grade && termOf(b) === cfg.term;
      });
    }
    function fillGrades() {
      var seen = {}, gs = [];
      catalog.forEach(function (b) {
        var g = gradeOf(b);
        if (!seen[g]) { seen[g] = 1; gs.push(g); }
      });
      gs.sort(function (a, b) { return a - b; });
      if (!gs.length) gs = [1];
      gradeSel.textContent = '';
      gs.forEach(function (g) {
        var o = document.createElement('option');
        o.value = String(g);
        o.textContent = gradeName(g);
        gradeSel.appendChild(o);
      });
      if (gs.indexOf(cfg.grade) < 0) cfg.grade = gs[0];
      gradeSel.value = String(cfg.grade);
      gradeSel.disabled = gs.length < 1;   /* 只有一档也显示，以后加书自动松开 */
    }
    function fillTerms() {
      var seen = {}, ts = [];
      catalog.forEach(function (b) {
        if (gradeOf(b) !== cfg.grade) return;
        var t = termOf(b);
        if (!seen[t]) { seen[t] = 1; ts.push(t); }
      });
      ts.sort(function (a, b) { return TERMS.indexOf(a) - TERMS.indexOf(b); });
      if (!ts.length) ts = ['上'];
      termSel.textContent = '';
      ts.forEach(function (t) {
        var o = document.createElement('option');
        o.value = t;
        o.textContent = termName(t);
        termSel.appendChild(o);
      });
      if (ts.indexOf(cfg.term) < 0) cfg.term = ts[0];
      termSel.value = cfg.term;
      termSel.disabled = ts.length < 1;
    }

    function findBook(id) {
      for (var i = 0; i < catalog.length; i++) if (catalog[i].id === id) return catalog[i];
      return null;
    }
    function unitIndex() {
      var n = parseInt(unitSel.value, 10);
      return isNaN(n) ? 0 : n;
    }
    function currentUnit() {
      return units[unitIndex()] || units[0] || null;
    }
    function signature() {
      var u = currentUnit();
      return (book ? book.id : '') + '|' + unitIndex() + '|' +
        ((u && u.kinds) ? u.kinds.join(',') : '');
    }
    function unitLabel(u, i) {
      return (u && u.name) ? String(u.name) : ('第 ' + (i + 1) + ' 单元');
    }
    /* 下拉里不重复写「第一单元」：Unit 1　生活中的数 */
    function unitShort(u, i) {
      var name = unitLabel(u, i);
      var shortName = name.replace(/^第[一二三四五六七八九十百零\d]+单元\s*[·・:：\-—]?\s*/, '');
      return shortName || name;
    }
    function fillUnits() {
      units = (book && book.units) ? book.units : [];
      unitSel.innerHTML = '';
      units.forEach(function (u, i) {
        var o = document.createElement('option');
        o.value = String(i);
        o.textContent = 'Unit ' + (i + 1) + '\u3000' + unitShort(u, i);
        unitSel.appendChild(o);
      });
      if (units.length) unitSel.value = '0';
      refresh();
    }
    function fillBooks(keepId) {
      var prev = keepId || bookSel.value;
      var list = scopedCatalog();
      bookSel.textContent = '';
      list.forEach(function (b) {
        var o = document.createElement('option');
        o.value = b.id;
        o.textContent = b.name || b.id;
        bookSel.appendChild(o);
      });
      var want = null;
      for (var i = 0; i < list.length; i++) if (list[i].id === prev) want = list[i];
      book = want || list[0] || null;
      if (book) bookSel.value = book.id;
      fillUnits();
    }
    /* 这个年级+学期册里有没有能出口算的单元（kinds 命中 KIND_MAP）：
       一个都没有 = 整册超出口算练习范围（如三年级起），面板出提示不出卷 */
    function scopeUnits() {
      return units.filter(function (x) {
        return (x.kinds || []).some(function (k) { return !!KIND_MAP[k]; });
      });
    }
    function refresh() {
      var u = currentUnit();
      if (!u) {
        note(book ? '这本教材还没有单元。' : '这个年级 / 学期还没有数学教材数据，换一个试试。');
        warn('');
        state('');
        fillBtn.disabled = true;
        return;
      }
      var scope = scopeUnits();
      if (!scope.length) {
        note(unitLabel(u, unitIndex()));
        warn('该年级不需口算练习：这一册没有口算能出的题型（口算主要是一、二年级的日常练习）。');
        state('');
        fillBtn.disabled = true;
        return;
      }
      var plan = unitPlan(u);
      var kt = unitKindText(u.kinds);
      note(unitLabel(u, unitIndex()) + (kt ? '（' + kt + '）' : ''));
      if (!plan.ok) {
        var nos = [];
        scope.forEach(function (x) { nos.push(units.indexOf(x) + 1); });
        warn('这一单元不出口算题；本册能出的是第 ' + nos.join('、') + ' 单元。');
        state('');
        fillBtn.disabled = true;
        return;
      }
      warn('');
      fillBtn.disabled = false;
      var skip = plan.skipped.map(function (k) { return KIND_SKIP[k] || String(k); });
      var extra = skip.length ? '（' + skip.join('、') + '跳过）' : '';
      if (appliedUnit === signature()) {
        state('已设置：' + planText(plan) + ' · ' + cfg.count + ' 题' + extra);
      } else if (customFlag) {
        state('自定义：' + currentSettingText() + '；点「按单元出题」可重新套用。');
      } else {
        state('将设置：' + planText(plan) + ' · ' + plan.count + ' 题' + extra);
      }
    }
    function apply() {
      var u = currentUnit();
      var plan = unitPlan(u);
      if (!plan.ok) return;
      cfg.types = plan.types.slice();
      cfg.max = plan.max;
      cfg.count = plan.count;
      cfg.seed = newSeed();
      appliedUnit = signature();
      customFlag = false;
      clearTimeout(timer);             /* 取消手动改动留下的防抖重绘，避免画两遍 */
      syncControls();
      updateHints();
      writeURL();
      resetPractice();
      render();                       /* 立即重绘，不走 120ms 防抖 */
      refresh();
    }

    gradeSel.addEventListener('change', function () {
      cfg.grade = parseInt(gradeSel.value, 10) || 1;
      fillTerms();
      appliedUnit = '';
      customFlag = false;
      fillBooks();
      writeURL();
    });
    termSel.addEventListener('change', function () {
      cfg.term = termSel.value === '下' ? '下' : '上';
      appliedUnit = '';
      customFlag = false;
      fillBooks();
      writeURL();
    });
    bookSel.addEventListener('change', function () {
      book = findBook(bookSel.value);
      appliedUnit = '';
      customFlag = false;
      fillUnits();
    });
    unitSel.addEventListener('change', function () {
      appliedUnit = '';
      customFlag = false;
      refresh();
    });
    fillBtn.addEventListener('click', apply);

    fillGrades();
    fillTerms();
    fillBooks();
    return {
      refresh: refresh,
      markCustom: function () {
        appliedUnit = '';
        customFlag = true;
        refresh();
      }
    };
  }

  /* ------------------------------------------------------------------ *
   * 启动
   * ------------------------------------------------------------------ */
  readURL();
  normalizeMax();
  if (cfg.max === 5) customFlag = true;   /* 分享链接里带 max=5 时按自定义显示 */
  if (!cfg.seed) cfg.seed = newSeed();
  /* 手输题上次存过的话自动恢复：文本框填回、直接按手输出卷 */
  (function () {
    var saved = loadManual();
    if (!saved) return;
    var ta = $('#manualTxt');
    if (ta) ta.value = saved;
    var r = parseManual(saved);
    if (r.list.length) {
      manualList = r.list;
      cfg.manualOn = 1;
      var off = $('#manualOff');
      if (off) off.hidden = false;
    }
  })();
  mathPanel = initMathPanel();
  bind();
  applyPaper();
  syncControls();
  writeURL();
  updateHints();
  render();
})();
