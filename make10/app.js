/* 凑十法演示 · 逻辑与交互
   纯原生 ES5：无框架、无网络、file:// 直接打开也能用。
   题目范围：第一个数 6–9，第二个数 3–9，和必须大于 10 且不超过 18。
   纯函数在文件上半部分，node 里可直接 require 做逻辑测试；下半部分才碰 DOM。 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 常量与纯函数
   * ------------------------------------------------------------------ */
  var A_MIN = 6, A_MAX = 9;      /* 第一个加数 */
  var B_MIN = 3, B_MAX = 9;      /* 第二个加数 */
  var SUM_MIN = 11, SUM_MAX = 18;
  var TAKE_MAX_TRIES = 40;

  function isValid(a, b) {
    if (typeof a !== 'number' || typeof b !== 'number') return false;
    if (a % 1 !== 0 || b % 1 !== 0) return false;
    if (a < A_MIN || a > A_MAX || b < B_MIN || b > B_MAX) return false;
    var sum = a + b;
    return sum >= SUM_MIN && sum <= SUM_MAX;
  }

  /* 凑十拆分：从 b 里拿出 take 个补满 10，b 剩下 left 个 */
  function split(a, b) {
    if (!isValid(a, b)) return null;
    var take = 10 - a;
    var left = b - take;
    return { a: a, b: b, take: take, left: left, sum: a + b };
  }

  function keyOf(q) {
    return q.a + '+' + q.b;
  }

  /* 所有合法题目：25 种组合，随机就从这里挑，不会越界 */
  var PAIRS = (function () {
    var out = [];
    for (var a = A_MIN; a <= A_MAX; a++) {
      for (var b = B_MIN; b <= B_MAX; b++) {
        if (isValid(a, b)) out.push({ a: a, b: b });
      }
    }
    return out;
  })();

  function randomQuestion(rnd) {
    var r = typeof rnd === 'function' ? rnd() : Math.random();
    var i = Math.floor(r * PAIRS.length);
    if (i < 0) i = 0;
    if (i >= PAIRS.length) i = PAIRS.length - 1;
    return { a: PAIRS[i].a, b: PAIRS[i].b };
  }

  /* 换一题时避开刚做过的那道 */
  function pickQuestion(avoidKey, rnd) {
    var q = randomQuestion(rnd);
    for (var i = 0; i < TAKE_MAX_TRIES && avoidKey && keyOf(q) === avoidKey; i++) {
      q = randomQuestion(rnd);
    }
    return q;
  }

  /* 练习模式：一次生成 n 道互不重复的题 */
  function makeSet(n, rnd) {
    var r = typeof rnd === 'function' ? rnd : Math.random;
    var pool = PAIRS.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      if (j > i) j = i;      /* 防御式：自定义 rnd 返回 1 时也不越界 */
      if (j < 0) j = 0;
      var t = pool[i];
      pool[i] = pool[j];
      pool[j] = t;
    }
    var out = [];
    var limit = Math.min(n, pool.length);
    for (var k = 0; k < limit; k++) out.push({ a: pool[k].a, b: pool[k].b });
    return out;
  }

  var API = {
    A_MIN: A_MIN, A_MAX: A_MAX,
    B_MIN: B_MIN, B_MAX: B_MAX,
    SUM_MIN: SUM_MIN, SUM_MAX: SUM_MAX,
    isValid: isValid,
    split: split,
    keyOf: keyOf,
    randomQuestion: randomQuestion,
    pickQuestion: pickQuestion,
    makeSet: makeSet
  };

  /* node 里只导出纯函数，不碰 DOM */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) module.exports = API;
    return;
  }

  /* ------------------------------------------------------------------ *
   * DOM
   * ------------------------------------------------------------------ */
  var el = {};
  var state = { q: null, step: 0, animating: false, timers: [] };
  var prac = { list: [], idx: 0, score: 0, answered: false };
  var reduceMotion = false;

  try {
    reduceMotion = !!(window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) { reduceMotion = false; }

  function $(id) { return document.getElementById(id); }

  function cacheEls() {
    var ids = [
      'pA', 'pB', 'pQ', 'newBtn', 'startBtn',
      'groupA', 'groupB', 'tenBadge', 'countA', 'countB', 'dotsA', 'dotsB',
      'eq', 'diagramNote', 'figState',
      'stepList', 'st1t', 'st1b', 'st2t', 'st2b', 'st3t', 'st3b',
      'prevStep', 'nextStep', 'stepNow',
      'pracIdx', 'pracScore', 'pracQ', 'ansLeft', 'ansSum',
      'pracHint', 'hintBtn', 'checkBtn', 'nextBtn', 'pracFb',
      'pracMain', 'pracDone', 'pracDoneScore', 'pracDoneNote', 'againBtn'
    ];
    for (var i = 0; i < ids.length; i++) el[ids[i]] = $(ids[i]);
  }

  function clearTimers() {
    for (var i = 0; i < state.timers.length; i++) window.clearTimeout(state.timers[i]);
    state.timers = [];
  }

  /* ---------- 圆点图 ---------- */
  function fillDots(container, total, filled) {
    container.innerHTML = '';
    var frag = document.createDocumentFragment();
    for (var i = 0; i < total; i++) {
      var d = document.createElement('span');
      d.className = 'dot ' + (i < filled ? 'filled' : 'empty');
      frag.appendChild(d);
    }
    container.appendChild(frag);
  }

  function buildDots() {
    var q = state.q;
    fillDots(el.dotsA, 10, q.a);   /* 第一组固定画 10 个格：满十看得见 */
    fillDots(el.dotsB, q.b, q.b);
  }

  function syncControls() {
    el.startBtn.disabled = state.animating;
    el.newBtn.disabled = state.animating;
    el.prevStep.disabled = state.animating || state.step === 0;
    el.nextStep.disabled = state.animating || state.step === 2;
  }

  function applyStep(step) {
    if (!state.q) return;
    if (step < 0) step = 0;
    if (step > 2) step = 2;
    state.step = step;

    var q = state.q;
    var sp = split(q.a, q.b);
    var i;

    /* 第一组：原来的 a 个 + 空位；第二步补上搬来的 take 个 */
    var aDots = el.dotsA.children;
    for (i = 0; i < aDots.length; i++) {
      var d = aDots[i];
      d.className = 'dot';
      d.style.animationDelay = '';
      if (i < q.a) {
        d.className += ' filled';
      } else {
        d.className += ' empty';
        if (step < 2) {
          d.className += ' need';
        } else {
          d.className += ' filled moved';
          d.style.animationDelay = ((i - q.a) * 70) + 'ms';
        }
      }
    }

    /* 第二组：第一步标出要拿走的 take 个，第二步变成空心（已经搬走） */
    var bDots = el.dotsB.children;
    for (i = 0; i < bDots.length; i++) {
      var bd = bDots[i];
      bd.className = 'dot filled';
      if (i < sp.take) {
        if (step === 1) bd.className += ' picked';
        else if (step >= 2) bd.className += ' gone';
      }
    }

    el.groupA.className = 'group' + (step === 2 ? ' ten' : '');
    el.tenBadge.hidden = step !== 2;
    el.countA.textContent = String(step === 2 ? 10 : q.a);
    el.countB.textContent = String(step === 2 ? sp.left : q.b);

    var eqText, noteText, figText;
    if (step === 0) {
      eqText = q.a + ' + ' + q.b + ' = ?';
      noteText = q.a + ' 再添 ' + sp.take + ' 个就满 10。想想从第二组的 ' + q.b + ' 个里拿几个过来？';
      figText = '第一组 ' + q.a + ' 个，还差 ' + sp.take + ' 个满十；第二组 ' + q.b + ' 个。';
    } else if (step === 1) {
      eqText = q.a + ' + ' + q.b + ' = ' + q.a + ' + ' + sp.take + ' + ' + sp.left + ' = ?';
      noteText = '从第二组的 ' + q.b + ' 个里拿出 ' + sp.take + ' 个，正好把第一组补成 10。';
      figText = '从第二组拿出 ' + sp.take + ' 个，第一组快要满十了。';
    } else {
      eqText = q.a + ' + ' + q.b + ' = ' + q.a + ' + ' + sp.take + ' + ' + sp.left + ' = ' + sp.sum;
      noteText = '第一组满 10 个，第二组剩 ' + sp.left + ' 个：10 + ' + sp.left + ' = ' + sp.sum + '。';
      figText = '第一组 10 个，第二组剩 ' + sp.left + ' 个，10 加 ' + sp.left + ' 等于 ' + sp.sum + '。';
    }
    el.eq.textContent = eqText;
    el.eq.className = 'eq' + (step === 2 ? ' solved' : '');
    el.diagramNote.textContent = noteText;
    el.figState.textContent = figText;

    el.pQ.textContent = step === 2 ? String(sp.sum) : '?';
    el.pQ.className = 'qmark' + (step === 2 ? ' solved' : '');

    var items = el.stepList.children;
    for (i = 0; i < items.length; i++) {
      var on = i === step;
      items[i].className = 'step' + (on ? ' on' : '');
      if (on) items[i].setAttribute('aria-current', 'step');
      else items[i].removeAttribute('aria-current');
    }
    el.stepNow.textContent = '第 ' + (step + 1) + ' / 3 步';
    syncControls();
  }

  function fillStepText() {
    var q = state.q;
    var sp = split(q.a, q.b);
    el.st1t.textContent = '先看 ' + q.a + ' 差几个到 10';
    el.st1b.textContent = q.a + ' 再添 ' + sp.take + ' 个就满 10（10 − ' + q.a + ' = ' + sp.take + '）。';

    el.st2t.textContent = '从 ' + q.b + ' 里拿出 ' + sp.take + ' 个';
    el.st2b.textContent = q.b + ' 分成 ' + sp.take + ' 和 ' + sp.left + '：' +
      sp.take + ' 个去补十，' + sp.left + ' 个留下。';

    el.st3t.textContent = '十加几，就是十几';
    el.st3b.textContent = '10 + ' + sp.left + ' = ' + sp.sum + '，所以 ' +
      q.a + ' + ' + q.b + ' = ' + sp.sum + '。';
  }

  function setQuestion(q) {
    clearTimers();
    state.animating = false;
    state.q = q;
    state.step = 0;
    el.pA.textContent = String(q.a);
    el.pB.textContent = String(q.b);
    buildDots();
    fillStepText();
    applyStep(0);
  }

  function newQuestion() {
    var avoid = state.q ? keyOf(state.q) : '';
    setQuestion(pickQuestion(avoid));
  }

  function playShow() {
    if (state.animating) return;
    clearTimers();
    state.animating = true;
    applyStep(0);

    if (reduceMotion) {
      applyStep(2);
      state.animating = false;
      syncControls();
      return;
    }

    state.timers.push(window.setTimeout(function () {
      if (!state.q) return;
      applyStep(1);
    }, 600));

    state.timers.push(window.setTimeout(function () {
      if (!state.q) return;
      applyStep(2);
      state.animating = false;
      syncControls();
    }, 1900));
  }

  /* ---------- 练习模式 ---------- */
  function showFeedback(text, kind) {
    el.pracFb.textContent = text;
    el.pracFb.className = 'fb' + (kind ? ' ' + kind : '');
  }

  function renderPrac() {
    var q = prac.list[prac.idx];
    var sp = split(q.a, q.b);
    prac.answered = false;

    el.pracIdx.textContent = '第 ' + (prac.idx + 1) + ' / ' + prac.list.length + ' 题';
    el.pracScore.textContent = '答对 ' + prac.score + ' 题';
    el.pracQ.textContent = q.a + ' + ' + q.b + ' = ?';

    el.ansLeft.value = '';
    el.ansSum.value = '';
    el.ansLeft.disabled = false;
    el.ansSum.disabled = false;
    el.ansLeft.setAttribute('aria-invalid', 'false');
    el.ansSum.setAttribute('aria-invalid', 'false');

    el.pracHint.hidden = true;
    el.pracHint.textContent = '';
    el.hintBtn.setAttribute('aria-expanded', 'false');

    el.checkBtn.hidden = false;
    el.nextBtn.hidden = true;
    el.nextBtn.textContent = prac.idx === prac.list.length - 1 ? '看结果' : '下一题';
    showFeedback('', '');
    el.pracFb.className = 'fb';
  }

  function newPracSet(focusInput) {
    prac.list = makeSet(5, Math.random);
    prac.idx = 0;
    prac.score = 0;
    prac.answered = false;
    el.pracDone.hidden = true;
    el.pracMain.hidden = false;
    renderPrac();
    if (focusInput) el.ansLeft.focus();
  }

  function showHint() {
    if (prac.answered || !prac.list.length) return;
    var q = prac.list[prac.idx];
    var sp = split(q.a, q.b);
    el.pracHint.textContent = '先想：' + q.a + ' 差 ' + sp.take + ' 个到 10；从 ' +
      q.b + ' 里拿 ' + sp.take + ' 个，还剩 ' + sp.left + ' 个。';
    el.pracHint.hidden = false;
    el.hintBtn.setAttribute('aria-expanded', 'true');
  }

  function toggleHint() {
    if (!el.pracHint.hidden) {
      el.pracHint.hidden = true;
      el.hintBtn.setAttribute('aria-expanded', 'false');
    } else {
      showHint();
    }
  }

  function checkPrac() {
    if (prac.answered || !prac.list.length) return;
    var q = prac.list[prac.idx];
    var sp = split(q.a, q.b);
    var rawLeft = el.ansLeft.value.replace(/\s+/g, '');
    var rawSum = el.ansSum.value.replace(/\s+/g, '');

    if (!/^\d{1,2}$/.test(rawLeft) || !/^\d{1,2}$/.test(rawSum)) {
      el.ansLeft.setAttribute('aria-invalid', rawLeft ? 'false' : 'true');
      el.ansSum.setAttribute('aria-invalid', rawSum ? 'false' : 'true');
      showFeedback('两个空都要填数字哦。', 'warn');
      if (!rawLeft) el.ansLeft.focus();
      else el.ansSum.focus();
      return;
    }

    el.ansLeft.setAttribute('aria-invalid', 'false');
    el.ansSum.setAttribute('aria-invalid', 'false');
    var nLeft = parseInt(rawLeft, 10);
    var nSum = parseInt(rawSum, 10);

    if (nLeft === sp.left && nSum === sp.sum) {
      prac.answered = true;
      prac.score++;
      el.pracScore.textContent = '答对 ' + prac.score + ' 题';
      showFeedback('答对了！10 + ' + sp.left + ' = ' + sp.sum + '，所以 ' +
        q.a + ' + ' + q.b + ' = ' + sp.sum + '。', 'ok');
      el.ansLeft.disabled = true;
      el.ansSum.disabled = true;
      el.checkBtn.hidden = true;
      el.nextBtn.hidden = false;
      el.nextBtn.focus();
      return;
    }

    if (nLeft === sp.left) {
      el.ansSum.setAttribute('aria-invalid', 'true');
      showFeedback('第一个空对了！再算 10 + ' + sp.left + ' 是多少。', 'warn');
      el.ansSum.focus();
    } else if (nSum === sp.sum) {
      el.ansLeft.setAttribute('aria-invalid', 'true');
      showFeedback('第二个空对了。再想想：' + q.b + ' 拿走 ' + sp.take + ' 个，还剩几个？', 'warn');
      el.ansLeft.focus();
    } else {
      el.ansLeft.setAttribute('aria-invalid', 'true');
      el.ansSum.setAttribute('aria-invalid', 'true');
      showFeedback('再想想：' + q.a + ' 差 ' + sp.take + ' 个到 10，先拿 ' + sp.take + ' 个过来。', 'warn');
      el.ansLeft.focus();
    }
  }

  function nextPrac() {
    if (!prac.answered) return;
    if (prac.idx < prac.list.length - 1) {
      prac.idx++;
      renderPrac();
      return;
    }

    el.pracMain.hidden = true;
    el.pracDone.hidden = false;
    el.pracDoneScore.textContent = prac.list.length + ' 题答对 ' + prac.score + ' 题';
    el.pracDoneNote.textContent = prac.score === prac.list.length
      ? '全对！凑十法你已经会啦。'
      : '再试一组，记住先想「差几个到 10」。';
    el.againBtn.focus();
  }

  function digitsOnly(e) {
    var v = e.target.value;
    var clean = v.replace(/[^0-9]/g, '');
    if (clean !== v) e.target.value = clean;
    if (e.target.getAttribute('aria-invalid') === 'true') {
      e.target.setAttribute('aria-invalid', 'false');
    }
  }

  function bindEnter(input) {
    input.addEventListener('keydown', function (e) {
      var key = e.key || '';
      if (key === 'Enter' || e.keyCode === 13) {
        e.preventDefault();
        checkPrac();
      }
    });
  }

  function bind() {
    el.newBtn.addEventListener('click', newQuestion);
    el.startBtn.addEventListener('click', playShow);
    el.prevStep.addEventListener('click', function () {
      if (!state.animating) applyStep(state.step - 1);
    });
    el.nextStep.addEventListener('click', function () {
      if (!state.animating) applyStep(state.step + 1);
    });

    el.hintBtn.addEventListener('click', toggleHint);
    el.checkBtn.addEventListener('click', checkPrac);
    el.nextBtn.addEventListener('click', nextPrac);
    el.againBtn.addEventListener('click', function () { newPracSet(true); });

    el.ansLeft.addEventListener('input', digitsOnly);
    el.ansSum.addEventListener('input', digitsOnly);
    bindEnter(el.ansLeft);
    bindEnter(el.ansSum);
  }

  function init() {
    cacheEls();
    bind();
    /* 第一次进来先用课本上的 8 + 5 举例，点「换一题」再随机 */
    setQuestion({ a: 8, b: 5 });
    newPracSet(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
