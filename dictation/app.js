/* 家长听写模式 —— 电脑报词，孩子在本子上写
 * =====================================================================
 * 文件分两半：
 *   ① 状态机（createEngine）：念几遍、间隔计时、3-2-1、暂停、跳过、重听、
 *      没语音时降级成「家长念」。只依赖注入进来的 speak / 计时器，不碰 DOM，
 *      所以能在 node 里用假计时器跑单测。
 *   ② 页面：读词表、挑语音、渲染舞台。
 * 纯原生 ES5，无框架、无网络请求，file:// 双击也能用。
 */
(function (global) {
  'use strict';

  var TICK = 200;        /* 间隔倒计时多久刷一次（毫秒） */
  var GAP = 500;         /* 同一个词念两遍之间停多久 */
  var COUNT_FROM = 3;    /* 开场 3-2-1 倒计时 */

  function shuffle(list, rnd) {
    var a = list.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* =====================================================================
     ① 状态机
     deps: { speak(text, opts, done), cancel(), now(), setTimeout(),
             clearTimeout(), random(), onUpdate(snap), onVoiceError(err) }
     done(err)：err 为真表示这句没念出来（浏览器拦截 / 没有语音），
                状态机会自动切到「家长念」模式接着走。
     ===================================================================== */
  function createEngine(deps) {
    deps = deps || {};
    var now = deps.now || function () { return Date.now(); };
    var setT = deps.setTimeout || function (fn, ms) { return setTimeout(fn, ms); };
    var clrT = deps.clearTimeout || function (id) { clearTimeout(id); };
    var rnd = deps.random || Math.random;

    var E = {
      state: 'idle',          /* idle | count | speak | wait | pause | done */
      mode: 'tts',            /* tts | parent（家长念） */
      words: [],
      i: 0,
      opts: { interval: 6, repeat: 2, rate: 1, lang: 'en-GB' },
      reps: 0,                /* 当前词已经念了几遍 */
      countLeft: 0,
      deadline: 0,
      remainMs: 0,
      pausedFrom: 'idle',
      startedAt: 0,
      pausedAt: 0,
      pausedTotal: 0,
      elapsedFinal: 0,
      tTimer: null,
      tFallback: null,
      tGap: null,
      token: 0                /* 每次开口都 +1，过期的 onend 直接丢掉 */
    };

    function clearTimers() {
      if (E.tTimer) { clrT(E.tTimer); E.tTimer = null; }
      if (E.tFallback) { clrT(E.tFallback); E.tFallback = null; }
      if (E.tGap) { clrT(E.tGap); E.tGap = null; }
    }
    function stopVoice() {
      E.token++;
      if (deps.cancel) { try { deps.cancel(); } catch (e) { /* 没声音就算了 */ } }
    }
    function elapsedMs() {
      if (E.state === 'idle') return 0;
      if (E.state === 'done') return E.elapsedFinal;
      var paused = E.pausedTotal + (E.state === 'pause' ? (now() - E.pausedAt) : 0);
      return Math.max(0, now() - E.startedAt - paused);
    }
    function snapshot() {
      var remain = 0;
      if (E.state === 'wait') remain = Math.max(0, (E.deadline - now()) / 1000);
      else if (E.state === 'pause') remain = Math.max(0, E.remainMs / 1000);
      return {
        state: E.state,
        mode: E.mode,
        index: E.i,
        total: E.words.length,
        word: E.words[E.i] == null ? '' : E.words[E.i],
        countLeft: E.countLeft,
        remain: remain,
        interval: E.opts.interval,
        elapsed: elapsedMs() / 1000,
        reps: E.reps,
        repeat: E.opts.repeat,
        lang: E.opts.lang
      };
    }
    function emit() {
      if (deps.onUpdate) deps.onUpdate(snapshot());
    }

    /* 一句大约念多久：onend 不靠谱时用它兜底，别让流程卡死 */
    function estimateMs(word) {
      var n = String(word == null ? '' : word).length;
      return Math.min(20000, Math.max(2200, 900 + n * 320));
    }

    /* ---- 3-2-1 ---- */
    function tickCount() {
      E.tTimer = setT(function () {
        E.tTimer = null;
        if (E.state !== 'count') return;
        E.countLeft--;
        if (E.countLeft <= 0) {
          E.countLeft = 0;
          beginWord();
          return;
        }
        emit();
        tickCount();
      }, 1000);
    }

    /* ---- 念当前词 ---- */
    function beginWord() {
      clearTimers();
      if (E.i >= E.words.length) { finish(); return; }
      E.reps = 0;
      if (E.mode === 'parent') { startWait(); return; }
      speakRep();
    }

    function speakRep() {
      var word = E.words[E.i];
      var my = ++E.token;
      E.state = 'speak';
      emit();

      var called = false;
      function fin(err) {
        if (called) return;
        called = true;
        if (my !== E.token) return;                 /* 已经被跳过 / 暂停了 */
        if (E.tFallback) { clrT(E.tFallback); E.tFallback = null; }
        if (err) { voiceFailed(err); return; }
        E.reps++;
        if (E.reps < E.opts.repeat) {
          E.tGap = setT(function () {
            E.tGap = null;
            if (E.state === 'speak' && my === E.token) speakRep();
          }, GAP);
        } else {
          startWait();
        }
      }

      E.tFallback = setT(function () { E.tFallback = null; fin(null); }, estimateMs(word));
      if (!deps.speak) { fin(new Error('no-speak')); return; }
      try {
        deps.speak(word, { lang: E.opts.lang, rate: E.opts.rate }, fin);
      } catch (e) {
        fin(e || new Error('speak'));
      }
    }

    /* ---- 等孩子写 ---- */
    function startWait() {
      clearTimers();
      if (E.i >= E.words.length) { finish(); return; }
      E.state = 'wait';
      E.remainMs = E.opts.interval * 1000;
      E.deadline = now() + E.remainMs;
      emit();
      tickWait();
    }

    function tickWait() {
      var left = E.deadline - now();
      if (left <= 0) { next(); return; }
      E.tTimer = setT(function () {
        E.tTimer = null;
        if (E.state !== 'wait') return;
        if (E.deadline - now() <= 0) { next(); return; }
        emit();
        tickWait();
      }, Math.min(TICK, left));
    }

    function next() {
      clearTimers();
      stopVoice();
      E.i++;
      E.reps = 0;
      if (E.i >= E.words.length) { finish(); return; }
      beginWord();
    }

    function finish() {
      clearTimers();
      stopVoice();
      var extra = (E.state === 'pause') ? (now() - E.pausedAt) : 0;
      E.elapsedFinal = Math.max(0, now() - E.startedAt - E.pausedTotal - extra);
      E.state = 'done';
      emit();
    }

    /* 语音没了：切「家长念」，当前词重新给一整段间隔 */
    function voiceFailed(err) {
      clearTimers();
      stopVoice();
      if (E.mode !== 'parent') {
        E.mode = 'parent';
        if (deps.onVoiceError) {
          try { deps.onVoiceError(err || new Error('tts')); } catch (e) { }
        }
      }
      if (E.state === 'idle' || E.state === 'done') { emit(); return; }
      E.reps = 0;
      startWait();
    }

    /* ---- 对外 ---- */
    function start(words, opts) {
      opts = opts || {};
      var list = (words || []).slice();
      if (!list.length) return false;

      var iv = Number(opts.interval);
      var rep = Number(opts.repeat);
      var rate = Number(opts.rate);

      E.words = opts.shuffle ? shuffle(list, rnd) : list;
      E.opts.interval = (isFinite(iv) && iv > 0) ? iv : 6;
      E.opts.repeat = (rep === 1) ? 1 : 2;
      E.opts.rate = isFinite(rate) && rate > 0 ? rate : 1;
      E.opts.lang = opts.lang || 'en-GB';
      E.mode = opts.mode === 'parent' ? 'parent' : 'tts';
      E.i = 0;
      E.reps = 0;
      E.countLeft = COUNT_FROM;
      E.startedAt = now();
      E.pausedAt = 0;
      E.pausedTotal = 0;
      E.elapsedFinal = 0;
      E.pausedFrom = 'idle';
      E.state = 'count';
      stopVoice();
      clearTimers();
      emit();
      tickCount();
      return true;
    }

    function pause() {
      if (E.state === 'idle' || E.state === 'done' || E.state === 'pause') return;
      if (E.state === 'wait') E.remainMs = Math.max(0, E.deadline - now());
      E.pausedFrom = E.state;
      E.pausedAt = now();
      E.state = 'pause';
      clearTimers();
      stopVoice();
      emit();
    }

    function resume() {
      if (E.state !== 'pause') return;
      E.pausedTotal += now() - E.pausedAt;
      var from = E.pausedFrom;
      if (from === 'wait') {
        E.state = 'wait';
        E.deadline = now() + E.remainMs;
        emit();
        tickWait();
      } else if (from === 'count') {
        E.state = 'count';
        emit();
        tickCount();
      } else {
        E.reps = 0;
        if (E.mode === 'parent') startWait();
        else speakRep();
      }
    }

    function replay() {
      if (E.state !== 'speak' && E.state !== 'wait') return;
      clearTimers();
      stopVoice();
      E.reps = 0;
      if (E.mode === 'parent') { startWait(); return; }
      speakRep();
    }

    function skip() {
      if (E.state !== 'speak' && E.state !== 'wait') return;
      next();
    }

    function stop() {
      if (E.state === 'idle' || E.state === 'done') return;
      finish();
    }

    return {
      start: start,
      pause: pause,
      resume: resume,
      toggle: function () { if (E.state === 'pause') resume(); else pause(); },
      replay: replay,
      skip: skip,
      stop: stop,
      snapshot: snapshot,
      queue: function () { return E.words.slice(); },
      state: function () { return E.state; },
      mode: function () { return E.mode; }
    };
  }

  /* =====================================================================
     ② 页面
     ===================================================================== */
  function boot() {
    var $ = function (sel) { return document.querySelector(sel); };
    var wordsEl = $('#words');
    if (!wordsEl) return;                 /* 不是这页（或 DOM 不完整）就安静退出 */

    var el = {
      status: $('#status'),
      print: $('#printSheet'),
      review: $('#toReview'),
      langEn: $('#langEn'),
      langZh: $('#langZh'),
      tbBlock: $('#tbBlock'),
      tbBlockZh: $('#tbBlockZh'),
      words: wordsEl,
      wcount: $('#wcount'),
      interval: $('#interval'),
      rep1: $('#rep1'),
      rep2: $('#rep2'),
      rate: $('#rate'),
      shuffle: $('#shuffle'),
      show: $('#show'),
      start: $('#start'),
      panelIdle: $('#panelIdle'),
      panelRun: $('#panelRun'),
      panelDone: $('#panelDone'),
      idx: $('#idx'),
      total: $('#total'),
      ring: $('#ring'),
      big: $('#big'),
      what: $('#what'),
      left: $('#left'),
      leftSec: $('#leftSec'),
      wordLine: $('#wordLine'),
      notice: $('#notice'),
      replay: $('#replay'),
      skip: $('#skip'),
      pause: $('#pause'),
      stop: $('#stop'),
      doneTime: $('#doneTime'),
      doneCount: $('#doneCount'),
      doneList: $('#doneList'),
      again: $('#again'),
      edit: $('#edit')
    };

    var KEY = 'kt.dictation.words.v1';        /* 词表：按语言各存一份 */
    var S = { lang: 'en', interval: 6, repeat: 2, rate: 1, shuffle: false, show: false };

    var locked = false;
    var lastStatus = null;
    var lastWhat = null;
    var lastRing = null;
    var parentWhy = '';
    var voiceCache = [];

    /* ---------- 小工具 ---------- */
    function fmtTime(sec) {
      var s = Math.max(0, Math.round(sec || 0));
      var m = Math.floor(s / 60);
      s = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
    function setText(node, text) {
      if (node && node.textContent !== text) node.textContent = text;
    }
    function setStatus(text) {
      if (lastStatus === text) return;
      lastStatus = text;
      if (el.status) el.status.textContent = text;
    }
    function toInt(v, d) {
      var n = parseInt(v, 10);
      return isFinite(n) ? n : d;
    }

    /* ---------- 词表记忆（按语言分开） ---------- */
    function wordKey(lang) { return KEY + '.' + lang; }
    function loadWords(lang) {
      try {
        var t = global.localStorage.getItem(wordKey(lang));
        if (t != null) return t;
      } catch (e) { /* 隐私模式 / file:// 存不了就当没有 */ }
      return defaultWords(lang);
    }
    function saveWords() {
      try { global.localStorage.setItem(wordKey(S.lang), el.words.value); } catch (e) { }
    }
    function defaultWords(lang) {
      if (lang !== 'en') return '';
      var book = global.TEXTBOOKS && global.TEXTBOOKS[0];
      var unit = book && book.units && book.units[0];
      if (!unit || !unit.words) return '';
      return unit.words.map(function (it) {
        return typeof it === 'string' ? it : it.w;
      }).join('\n');
    }

    /* 一行一个：换行 / 逗号 / 顿号 / 分号 / Tab 都认；重复的去掉 */
    function parseWords(text) {
      var out = [], seen = {}, parts, i, w, k;
      parts = String(text || '').split(/[\n\r,，、;；\t]+/);
      for (i = 0; i < parts.length; i++) {
        w = parts[i].replace(/^\s+|\s+$/g, '').replace(/\s+/g, ' ');
        if (!w) continue;
        k = w.toLowerCase();
        if (seen[k]) continue;
        seen[k] = 1;
        out.push(w);
      }
      return out;
    }

    /* ---------- 设置 ↔ 界面 ---------- */
    function applyLangUI() {
      var en = S.lang === 'en';
      el.langEn.className = 'segbtn' + (en ? ' on' : '');
      el.langZh.className = 'segbtn' + (en ? '' : ' on');
      el.langEn.setAttribute('aria-pressed', en ? 'true' : 'false');
      el.langZh.setAttribute('aria-pressed', en ? 'false' : 'true');
      if (el.tbBlock) el.tbBlock.hidden = !en;
      if (el.tbBlockZh) el.tbBlockZh.hidden = en;
      el.words.setAttribute('placeholder', en
        ? '一行一个词，例如：\ngrandma\ndad\nmum'
        : '一行一个词，例如：\n春天\n花朵\n小鸟');
    }

    function applyControls() {
      el.interval.value = String(S.interval);
      el.rate.value = String(S.rate);
      el.shuffle.value = S.shuffle ? '1' : '0';
      el.show.checked = !!S.show;
      el.rep1.className = 'segbtn' + (S.repeat === 1 ? ' on' : '');
      el.rep2.className = 'segbtn' + (S.repeat === 2 ? ' on' : '');
      el.rep1.setAttribute('aria-pressed', S.repeat === 1 ? 'true' : 'false');
      el.rep2.setAttribute('aria-pressed', S.repeat === 2 ? 'true' : 'false');
    }

    function readURL() {
      var q;
      try { q = new global.URLSearchParams(global.location.search); } catch (e) { return; }
      if (!q) return;
      var lang = q.get('lang');
      if (lang === 'en' || lang === 'zh') S.lang = lang;
      var iv = toInt(q.get('interval'), 0);
      if (iv === 4 || iv === 6 || iv === 8 || iv === 10 || iv === 15) S.interval = iv;
      var rep = toInt(q.get('repeat'), 0);
      if (rep === 1 || rep === 2) S.repeat = rep;
      var rate = parseFloat(q.get('rate'));
      if (rate === 0.8 || rate === 1 || rate === 1.2) S.rate = rate;
      S.shuffle = q.get('shuffle') === '1';
      S.show = q.get('show') === '1';
    }

    function writeURL() {
      try {
        var q = new global.URLSearchParams();
        q.set('lang', S.lang);
        q.set('interval', String(S.interval));
        q.set('repeat', String(S.repeat));
        q.set('rate', String(S.rate));
        q.set('shuffle', S.shuffle ? '1' : '0');
        q.set('show', S.show ? '1' : '0');
        global.history.replaceState(null, '', global.location.pathname + '?' + q.toString());
      } catch (e) { /* file:// 下有些浏览器不让改地址栏，忽略 */ }
    }

    function refreshCount() {
      var ws = parseWords(el.words.value);
      if (!ws.length) {
        setText(el.wcount, '还没有词：一行一个贴进来，或者用上面的「教材词表」。');
      } else {
        setText(el.wcount, '共 ' + ws.length + ' 个词'
          + (ws.length > 40 ? '（有点多，一次 10～20 个就够）' : '')
          + ' · 重复的行会自动去掉');
      }
      if (!locked) idleStatus(ws.length);
    }

    function idleStatus(n) {
      if (!n) { setStatus('还没有词'); return; }
      setStatus(n + ' 个词 · 间隔 ' + S.interval + ' 秒 · 每个念 ' + S.repeat + ' 遍');
    }

    /* ---------- 设置动了 ---------- */
    function onSettingChange() {
      writeURL();
      refreshCount();
    }

    function setLang(lang) {
      if (locked || lang === S.lang) return;
      saveWords();
      S.lang = lang;
      el.words.value = loadWords(lang);
      applyLangUI();
      refreshCount();
      writeURL();
    }

    /* ---------- 语音 ---------- */
    function ttsSupported() {
      return !!(global.speechSynthesis && typeof global.SpeechSynthesisUtterance === 'function');
    }
    function allVoices() {
      if (!ttsSupported()) return [];
      try {
        var v = global.speechSynthesis.getVoices() || [];
        if (v.length) voiceCache = v;
      } catch (e) { }
      return voiceCache;
    }
    function bindVoices() {
      if (!ttsSupported()) return;
      try {
        if (typeof global.speechSynthesis.addEventListener === 'function') {
          global.speechSynthesis.addEventListener('voiceschanged', function () { allVoices(); });
        } else {
          global.speechSynthesis.onvoiceschanged = function () { allVoices(); };
        }
      } catch (e) { }
      allVoices();
    }
    /* en-GB / zh-CN 优先，没有就同语系兜底（比如 en-US、zh-TW） */
    function pickVoice(code) {
      var list = allVoices(), i, lang, exact = null, same = null;
      if (!list.length) return null;
      var want = String(code || '').toLowerCase();
      var base = want.split('-')[0];
      for (i = 0; i < list.length; i++) {
        lang = String(list[i].lang || '').replace(/_/g, '-').toLowerCase();
        if (!exact && lang === want) exact = list[i];
        if (!same && lang.split('-')[0] === base) same = list[i];
      }
      return exact || same || null;
    }
    function hasVoice(code) {
      if (!allVoices().length) return true;   /* 还没加载出来：先试，念不出来再降级 */
      return !!pickVoice(code);
    }
    function speak(text, opts, done) {
      var called = false;
      function fin(err) {
        if (called) return;
        called = true;
        if (done) done(err || null);
      }
      if (!ttsSupported()) { fin(new Error('no-tts')); return; }
      try {
        var u = new global.SpeechSynthesisUtterance(String(text));
        u.lang = opts.lang || 'en-GB';
        var v = pickVoice(u.lang);
        if (v) u.voice = v;
        u.rate = opts.rate || 1;
        u.pitch = 1;
        u.volume = 1;
        u.onend = function () { fin(null); };
        u.onerror = function (e) { fin((e && e.error) || new Error('tts-error')); };
        if (global.speechSynthesis.speaking || global.speechSynthesis.pending) {
          global.speechSynthesis.cancel();
        }
        global.speechSynthesis.speak(u);
      } catch (e) { fin(e); }
    }
    function cancelSpeech() {
      if (!ttsSupported()) return;
      try { global.speechSynthesis.cancel(); } catch (e) { }
    }

    function parentText() {
      var tail = '已经自动切过来了：舞台大字显示当前词，家长照着念，电脑只管计时和进度。';
      if (parentWhy === 'no-voice') {
        return '这个浏览器没有语音（没装英语 / 普通话发音），可以切到「家长念」模式——' + tail;
      }
      if (parentWhy === 'error') {
        return '这个浏览器没有语音，可以切到「家长念」模式——刚才那句没念出来（可能被浏览器拦了），' + tail;
      }
      return '这个浏览器没有语音，可以切到「家长念」模式——' + tail;
    }

    /* ---------- 状态机 ---------- */
    var engine = createEngine({
      speak: speak,
      cancel: cancelSpeech,
      onUpdate: render,
      onVoiceError: function () {
        parentWhy = 'error';
      }
    });

    /* ---------- 渲染 ---------- */
    function setBig(text, kind) {
      setText(el.big, text);
      var want = 'big ' + kind;
      if (el.big.className !== want) el.big.className = want;
    }
    function setWhat(text) {
      if (lastWhat === text) return;
      lastWhat = text;
      setText(el.what, text);
    }
    function setLeft(on, sec) {
      el.left.hidden = !on;
      if (on) setText(el.leftSec, String(sec));
    }
    function setWordLine(on, word) {
      el.wordLine.hidden = !on;
      if (on) setText(el.wordLine, word);
    }
    function setRing(pct) {
      var p = Math.round(pct * 10) / 10;
      if (lastRing === p) return;
      lastRing = p;
      if (el.ring && el.ring.style && el.ring.style.setProperty) {
        el.ring.style.setProperty('--p', String(p));
      }
    }
    function setPauseBtn(paused) {
      setText(el.pause, paused ? '▶ 继续' : '⏸ 暂停');
      el.pause.setAttribute('aria-label', paused ? '继续听写' : '暂停听写');
    }
    function setLocked(on) {
      locked = on;
      var nodes = document.querySelectorAll('.panel select, .panel textarea, .panel button');
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].id === 'show') continue;
        nodes[i].disabled = on;
      }
      el.start.disabled = on;
      setText(el.start, on ? '听写进行中…' : '开始听写');
      el.start.setAttribute('aria-label', on
        ? '听写进行中，要停止请点下面的「结束」'
        : '开始听写，先倒计时 3 秒');
    }

    function zhOf(word) {
      if (S.lang !== 'en') return '';
      /* 只用教材词条里写好的中文，不加载大词典 */
      var info = global.TextbookUI && global.TextbookUI.info
        ? global.TextbookUI.info(word) : null;
      return info && info.zh ? String(info.zh) : '';
    }

    function renderDone(snap) {
      setText(el.doneTime, fmtTime(snap.elapsed));
      setText(el.doneCount, String(snap.total));
      el.doneList.innerHTML = '';
      var q = engine.queue();
      for (var i = 0; i < q.length; i++) {
        var li = document.createElement('li');
        var w = document.createElement('span');
        w.className = 'ck-w';
        w.textContent = q[i];
        li.appendChild(w);
        var zh = zhOf(q[i]);
        if (zh) {
          var z = document.createElement('span');
          z.className = 'ck-zh';
          z.textContent = zh;
          li.appendChild(z);
        }
        el.doneList.appendChild(li);
      }
    }

    function render(snap) {
      if (!snap) snap = engine.snapshot();
      var st = snap.state;
      var running = (st === 'count' || st === 'speak' || st === 'wait' || st === 'pause');

      el.panelIdle.hidden = !(st === 'idle');
      el.panelRun.hidden = !running;
      el.panelDone.hidden = st !== 'done';

      if (st === 'done') {
        if (locked) setLocked(false);
        renderDone(snap);
        setStatus('听写完了 · 用时 ' + fmtTime(snap.elapsed));
        return;
      }
      if (!running) {
        idleStatus(parseWords(el.words.value).length);
        return;
      }

      var n = Math.min(snap.index + 1, snap.total);
      setText(el.idx, String(n));
      setText(el.total, String(snap.total));

      var isParent = snap.mode === 'parent';
      var word = snap.word || '';
      var pct = 100;
      var sec = Math.ceil(snap.remain);

      if (st === 'count') {
        setBig(String(snap.countLeft), 'num');
        setWhat('准备好，马上开始');
        setLeft(false, 0);
        setWordLine(false, '');
        setPauseBtn(false);
      } else if (st === 'speak') {
        setBig('正在念…', 'talk');
        setWhat('正在念…');
        setLeft(false, 0);
        setWordLine(!!S.show, word);
        setPauseBtn(false);
      } else if (st === 'wait') {
        if (isParent) {
          setBig(word, 'word');
          setWhat('家长照着念，孩子在本子上写');
          setLeft(true, sec);
          setWordLine(false, '');
        } else {
          setBig(String(sec), 'num');
          setWhat('写好了就等着，时间到自动下一个');
          setLeft(false, 0);
          setWordLine(!!S.show, word);
        }
        setPauseBtn(false);
        pct = snap.interval > 0 ? Math.max(0, Math.min(100, snap.remain / snap.interval * 100)) : 0;
      } else { /* pause */
        var shown = snap.countLeft > 0 ? snap.countLeft : sec;
        if (isParent) {
          setBig(word, 'word');
          setWordLine(false, '');
        } else {
          setBig(String(shown), 'num');
          setWordLine(!!S.show, word);
        }
        setWhat('已暂停，点「继续」接着走');
        setLeft(isParent && snap.countLeft === 0, sec);
        setPauseBtn(true);
        pct = snap.interval > 0 ? Math.max(0, Math.min(100, snap.remain / snap.interval * 100)) : 100;
      }

      setRing(pct);

      var canJump = (st === 'speak' || st === 'wait');
      el.replay.disabled = !canJump;
      el.skip.disabled = !canJump;

      el.notice.hidden = !isParent;
      if (isParent) setText(el.notice, parentText());
      else setText(el.notice, '');

      setStatus('第 ' + n + ' / ' + snap.total + ' 个');
    }

    /* ---------- 开始 / 结束 ---------- */
    function startRun(queue) {
      var words = (queue && queue.length) ? queue.slice() : parseWords(el.words.value);
      if (!words.length) {
        setStatus('词表是空的');
        try { el.words.focus(); } catch (e) { }
        return;
      }
      saveWords();

      var code = S.lang === 'en' ? 'en-GB' : 'zh-CN';
      var mode = 'tts';
      parentWhy = '';
      if (!ttsSupported()) { mode = 'parent'; parentWhy = 'no-api'; }
      else if (!hasVoice(code)) { mode = 'parent'; parentWhy = 'no-voice'; }

      setLocked(true);
      var ok = engine.start(words, {
        interval: S.interval,
        repeat: S.repeat,
        rate: S.rate,
        lang: code,
        shuffle: S.shuffle,
        mode: mode
      });
      if (!ok) { setLocked(false); return; }

      try {
        if (global.innerWidth && global.innerWidth < 900 &&
            el.panelRun.scrollIntoView) {
          el.panelRun.scrollIntoView();
        }
      } catch (e) { }
    }

    /* ---------- 绑定 ---------- */
    el.langEn.addEventListener('click', function () { setLang('en'); });
    el.langZh.addEventListener('click', function () { setLang('zh'); });

    el.words.addEventListener('input', function () {
      saveWords();
      refreshCount();
    });

    el.interval.addEventListener('change', function () {
      S.interval = toInt(el.interval.value, 6);
      onSettingChange();
    });
    el.rate.addEventListener('change', function () {
      var v = parseFloat(el.rate.value);
      S.rate = (v === 0.8 || v === 1 || v === 1.2) ? v : 1;
      onSettingChange();
    });
    el.shuffle.addEventListener('change', function () {
      S.shuffle = el.shuffle.value === '1';
      onSettingChange();
    });
    el.show.addEventListener('change', function () {
      S.show = !!el.show.checked;
      writeURL();
      render(engine.snapshot());
    });
    el.rep1.addEventListener('click', function () {
      if (locked) return;
      S.repeat = 1;
      applyControls();
      onSettingChange();
    });
    el.rep2.addEventListener('click', function () {
      if (locked) return;
      S.repeat = 2;
      applyControls();
      onSettingChange();
    });

    el.start.addEventListener('click', function () { startRun(); });
    el.replay.addEventListener('click', function () { engine.replay(); });
    el.skip.addEventListener('click', function () { engine.skip(); });
    el.pause.addEventListener('click', function () { engine.toggle(); });
    el.stop.addEventListener('click', function () { engine.stop(); });
    el.again.addEventListener('click', function () { startRun(engine.queue()); });
    el.edit.addEventListener('click', function () {
      try { el.words.focus(); } catch (e) { }
      try { if (el.words.scrollIntoView) el.words.scrollIntoView(); } catch (e) { }
    });

    el.print.setAttribute('aria-label', '把当前词表带到抄写默写纸去打印');
    el.print.addEventListener('click', function () {
      var ws = parseWords(el.words.value);
      var url = '../sheet/?words=' + encodeURIComponent(ws.join('\n'));
      if (!ws.length) url = '../sheet/';
      try { global.location.href = url; } catch (e) { }
    });

    el.review.setAttribute('aria-label', '把当前词表送到复习卡排期');
    el.review.addEventListener('click', function () {
      var ws = parseWords(el.words.value);
      var url = '../review/?words=' + encodeURIComponent(ws.join('\n'));
      if (!ws.length) url = '../review/';
      try { global.location.href = url; } catch (e) { }
    });

    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target || {};
      var tag = String(t.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' ||
          tag === 'button' || tag === 'a' || t.isContentEditable) return;
      if (!locked) return;               /* 只在听写进行中管键盘 */
      var k = e.key || '';
      if (k === ' ' || k === 'Spacebar' || k === 'Space') {
        e.preventDefault();
        engine.skip();
      } else if (k === 'r' || k === 'R') {
        e.preventDefault();
        engine.replay();
      } else if (k === 'p' || k === 'P') {
        e.preventDefault();
        engine.toggle();
      }
    });

    /* ---------- 教材词表（英语模式继续用 TextbookUI，只在英语模式露出来） ---------- */
    if (global.TextbookUI && typeof global.TextbookUI.mount === 'function') {
      global.TextbookUI.mount({
        getWords: function () { return el.words.value; },
        setWords: function (text) {
          el.words.value = text;
          saveWords();
          refreshCount();
        }
      });
    }

    /* ---------- 教材来源（语文模式）：年级 → 学期 → 册 → 单元，一键带入词表 ----------
       数据来自 data/textbook-zh.js（window.TEXTBOOKS_ZH，14 册、1–9 年级）。
       词表一行一个（parseWords 不拆空格），所以带入的一律用换行连：
       小学册带入写字表的字（一行一个字，电脑用普通话念）；
       初中册没有写字表、只有「读读写写」，带入词语（一行一个词）。
       手动粘贴流程不变，这里只是多一条可选的取字通道；纯 ES5、不引外部库。 */
    (function () {
      var BOOKS = global.TEXTBOOKS_ZH;
      var GRADE_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
      var TERM_ORD = { '上': 0, '下': 1 };
      var gradeSel = $('#tbGradeZh'), termSel = $('#tbTermZh'), bookSel = $('#tbBookZh'),
          unitSel = $('#tbUnitZh'), noteEl = $('#tbNoteZh'),
          fillBtn = $('#tbFillZh'), addBtn = $('#tbAddZh');
      if (!gradeSel || !termSel || !bookSel || !unitSel || !fillBtn) return;

      function note(t) { if (noteEl) noteEl.textContent = t; }
      if (!BOOKS || !BOOKS.length) {
        note('语文教材数据没加载（data/textbook-zh.js），可以先把词语直接贴进词表。');
        gradeSel.disabled = termSel.disabled = bookSel.disabled = unitSel.disabled = true;
        fillBtn.disabled = true;
        if (addBtn) addBtn.disabled = true;
        return;
      }

      function gradeOf(b) { var g = parseInt(b && b.grade, 10); return (g >= 1 && g <= 9) ? g : 1; }
      function termOf(b) { return String((b && b.term) || '').charAt(0) === '下' ? '下' : '上'; }
      function gradeName(g) { return (GRADE_CN[g] || String(g)) + '年级'; }
      function grades() {
        var seen = {}, out = [];
        BOOKS.forEach(function (b) { var g = gradeOf(b); if (!seen[g]) { seen[g] = 1; out.push(g); } });
        out.sort(function (a, b) { return a - b; });
        return out;
      }
      function termsOf(g) {
        var seen = {}, out = [];
        BOOKS.forEach(function (b) {
          if (gradeOf(b) !== g) return;
          var t = termOf(b);
          if (!seen[t]) { seen[t] = 1; out.push(t); }
        });
        out.sort(function (a, b) { return (TERM_ORD[a] || 0) - (TERM_ORD[b] || 0); });
        return out;
      }
      function findBook(id) {
        for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].id === id) return BOOKS[i];
        return null;
      }
      function fillSel(sel, items, want) {
        sel.textContent = '';
        items.forEach(function (it) {
          var o = document.createElement('option');
          o.value = it.value; o.textContent = it.label;
          sel.appendChild(o);
        });
        var ok = false, i;
        for (i = 0; i < sel.options.length; i++) if (sel.options[i].value === String(want)) ok = true;
        sel.value = ok ? String(want) : (sel.options.length ? sel.options[0].value : '');
        if (sel.selectedIndex < 0 && sel.options.length) sel.selectedIndex = 0;
        return sel.value;
      }

      /* 单元内容：写字表 chars 优先；初中册只有读读写写 rw，就取词语 */
      function charsOf(u) {
        var out = [];
        ((u && u.chars) || []).forEach(function (it) {
          var c = (typeof it === 'string') ? it : (it && it.c);
          if (c) out.push(String(c));
        });
        return out;
      }
      function rwWordsOf(u) {
        var out = [];
        ((u && u.rw) || []).forEach(function (lesson) {
          ((lesson && lesson.words) || []).forEach(function (it) {
            var w = (typeof it === 'string') ? it : (it && it.w);
            if (w) out.push(String(w));
          });
        });
        return out;
      }

      function curBook() { return findBook(bookSel.value); }
      /* 词语表（data/zh-words-g1a.js）：合成一个「词语表·全册」单元挂在册子
         单元后面，带入后一行一个词；没铺词语表的册子不受影响。 */
      function wordsUnitOf(b) {
        var W = global.ZH_WORDS_G1A;
        if (!W || !b || W.book !== b.id || !Array.isArray(W.lessons)) return null;
        var out = [], seen = {};
        W.lessons.forEach(function (L) {
          String((L && L.words) || '').split(/\s+/).forEach(function (w) {
            w = w.trim();
            if (w && !seen[w]) { seen[w] = 1; out.push(w); }
          });
        });
        if (!out.length) return null;
        return { no: '__words', name: '词语表·全册', words: out };
      }
      function unitsOf(b) {
        var units = ((b && b.units) || []).slice();
        var wu = wordsUnitOf(b);
        if (wu) units.push(wu);
        return units;
      }
      function curUnit() {
        var b = curBook();
        var units = unitsOf(b);
        for (var i = 0; i < units.length; i++) if (String(units[i].no) === unitSel.value) return units[i];
        return units.length ? units[0] : null;
      }
      function unitLabel(u) { return (u && u.name) ? String(u.name) : ('第 ' + u.no + ' 单元'); }

      function unitNote() {
        var u = curUnit();
        if (!u) { note('这本教材还没有单元。'); return; }
        if (u.words && u.words.length) {
          note(u.name + '（' + u.words.length + ' 词）· 按学校练习册整理，带入后一行一个词。');
          return;
        }
        var cs = charsOf(u);
        if (cs.length) {
          note(unitLabel(u) + '（' + cs.length + ' 字）· 按课本写字表整理，带入后一行一个字。');
          return;
        }
        var ws = rwWordsOf(u);
        if (ws.length) { note(unitLabel(u) + ' · 读读写写词语（' + ws.length + ' 个）· 带入后一行一个词。'); return; }
        note(unitLabel(u) + ' · 这个单元还没有字和词。');
      }

      function refreshTerms(prefer) {
        var ts = termsOf(parseInt(gradeSel.value, 10) || 1);
        if (!ts.length) ts = ['上'];
        fillSel(termSel, ts.map(function (t) { return { value: t, label: t === '上' ? '上册' : '下册' }; }),
          prefer == null ? ts[0] : prefer);
      }
      function refreshBooks(preferId) {
        var g = parseInt(gradeSel.value, 10) || 1;
        var t = termSel.value;
        var list = BOOKS.filter(function (b) { return gradeOf(b) === g && termOf(b) === t; });
        fillSel(bookSel, list.map(function (b) { return { value: b.id, label: b.name }; }), preferId);
        refreshUnits();
      }
      function refreshUnits(preferNo) {
        var b = curBook();
        var units = unitsOf(b);
        fillSel(unitSel, units.map(function (u) {
          return { value: String(u.no), label: unitLabel(u) };
        }), preferNo);
        unitNote();
      }

      /* 带入（覆盖，词表已有内容先问一次）/ 追加（接在后面，不问） */
      function apply(mode) {
        var u = curUnit();
        if (!u) { note('请先选择单元。'); return; }
        var cs = charsOf(u), list = cs, kind = 'chars';
        if (!list.length && u.words && u.words.length) { list = u.words; kind = 'words'; }
        if (!list.length) { list = rwWordsOf(u); kind = 'rw'; }
        if (!list.length) { note('这个单元还没有字和词，可以直接把词语贴进词表。'); return; }
        var text = list.join('\n');
        var cur = el.words.value || '';
        var tail = cur.replace(/\s+$/, '');
        var kindCn = kind === 'rw' ? '读读写写词语' : (kind === 'words' ? '词语' : '生字');
        if (mode === 'add') {
          el.words.value = tail ? tail + '\n' + text : text;
        } else {
          if (cur.replace(/\s+/g, '') &&
              !global.confirm('词表里已经有内容，要用教材「' + unitLabel(u) + '」的' +
                kindCn + '覆盖吗？')) return;
          el.words.value = text;
        }
        saveWords();
        refreshCount();
        var n = list.length;
        note(mode === 'add'
          ? '已追加「' + unitLabel(u) + '」的 ' + n + ' 个' + kindCn + '。'
          : '已带入「' + unitLabel(u) + '」' + n + ' 个' + kindCn +
            (kind === 'chars' ? '（一行一个字）。' : '（一行一个词）。'));
      }

      gradeSel.addEventListener('change', function () { refreshTerms(); refreshBooks(); });
      termSel.addEventListener('change', function () { refreshBooks(); });
      bookSel.addEventListener('change', function () { refreshUnits(); });
      unitSel.addEventListener('change', function () { unitNote(); });
      fillBtn.addEventListener('click', function () { apply('replace'); });
      if (addBtn) addBtn.addEventListener('click', function () { apply('add'); });

      /* 初始化：停在默认档（第一年级 / 上册 / 第一册 / 第一单元），不自动铺词 */
      var gs = grades();
      fillSel(gradeSel, gs.map(function (g) { return { value: String(g), label: gradeName(g) }; }), gs[0]);
      refreshTerms();
      refreshBooks();
    })();

    /* ---------- 启动 ---------- */
    readURL();
    applyControls();
    applyLangUI();
    el.words.value = loadWords(S.lang);
    writeURL();
    bindVoices();
    refreshCount();
    render(engine.snapshot());
  }

  global.DICTATION = { createEngine: createEngine, TICK: TICK, GAP: GAP };

  if (typeof document !== 'undefined' && document && typeof document.querySelector === 'function') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : this);
