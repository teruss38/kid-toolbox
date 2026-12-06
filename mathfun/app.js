/* 趣味数学 · 一次一题的互动练习（一年级 · 北师大版思路）
   ------------------------------------------------------------------
   纯原生 ES5：无框架、无网络、file:// 可用。动态文字一律 textContent /
   DOM 创建；只有我们自己生成的 SVG 图形字符串才走 innerHTML。

   复用：
   - ../exam/figures.js   window.EXAM_FIGURES（物件图标 SVG）
   - ../data/pinyin.js    window.PINYIN（汉字 → 拼音，ruby 注音）
   - ../assets/stats.js   window.Stats.log()（学习周报成绩）

   错题存 localStorage['kt.mathfun.wrong']，去重、带时间；
   「错题再练」里答对 → 标记已掌握（从待练移除）。
   错题本页（cuoti/）会合并展示这份存储，并可带 ?mode=wrong 跳回来再练。

   设置（都存 localStorage，顶栏 / 首页可改）：
   - kt.mathfun.diff    难度 easy | mid（默认） | hard
   - kt.mathfun.sound   音效 '1'（默认）| '0'；Web Audio 现场合成，无音频文件
   - kt.mathfun.pinyin  拼音 '1'（默认）| '0'
   - kt.mathfun.autosay 自动读题 '0'（默认）| '1'；speechSynthesis 读题

   题型（全部程序生成，不存题库文件）：
   add20 加法 / sub20 减法 / compare 比大小
   count 数一数 / pattern 找规律 / shape 认图形
   mix 加减混合 / fill 填未知数 / word 应用题
   出题范围随难度变：简单 ≤10、中等 ≤20、困难 50 / 100。
*/
(function (global) {
  'use strict';

  /* ================= 小工具 ================= */

  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[rnd(0, arr.length - 1)]; }
  function shuffle(arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = rnd(0, i);
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function say(text) {
    var n = $('#liveRegion');
    if (n) n.textContent = text;
  }

  /* ================= 设置（全部存 localStorage，file:// 也能记住） =================
     kt.mathfun.diff    难度：easy | mid（默认） | hard
     kt.mathfun.sound   音效：'1' 开（默认） | '0' 关
     kt.mathfun.pinyin  拼音：'1' 开（默认） | '0' 关
     kt.mathfun.autosay 自动读题：'1' 开 | '0' 关（默认，避免吵） */
  var K_DIFF = 'kt.mathfun.diff';
  var K_SOUND = 'kt.mathfun.sound';
  var K_PINYIN = 'kt.mathfun.pinyin';
  var K_AUTOSAY = 'kt.mathfun.autosay';

  var DIFF = 'mid';
  var SOUND_ON = true;
  var AUTO_SPEAK = false;

  function lsGet(k, def) {
    try {
      var v = localStorage.getItem(k);
      return v == null ? def : v;
    } catch (e) { return def; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) { /* 存不了就算了 */ }
  }
  function loadSettings() {
    var d = lsGet(K_DIFF, 'mid');
    DIFF = (d === 'easy' || d === 'hard') ? d : 'mid';
    SOUND_ON = lsGet(K_SOUND, '1') !== '0';
    PY_ON = lsGet(K_PINYIN, '1') !== '0';
    AUTO_SPEAK = lsGet(K_AUTOSAY, '0') === '1';
  }

  /* ================= 音效（Web Audio 现场合成，不用音频文件） =================
     浏览器自动播放策略：AudioContext 在首次用户交互（点选项 / 点开关）时
     才创建 / resume。所有调用都包 try/catch，没有 Web Audio 就安静跳过。 */
  var AC = null;

  function audioCtx() {
    if (AC) return AC;
    var Ctor = global.AudioContext || global.webkitAudioContext;
    if (!Ctor) return null;
    try { AC = new Ctor(); } catch (e) { AC = null; }
    return AC;
  }
  function resumeAudio() {
    var ac = audioCtx();
    if (ac && ac.state === 'suspended' && ac.resume) {
      try {
        var p = ac.resume();
        /* 没有用户手势时 resume 会被拒：接住，别让控制台报未处理错误 */
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (e) { /* 忽略 */ }
    }
    return ac;
  }
  function tone(ac, freq, t0, dur, type, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  function playSeq(notes, type, vol, step) {
    if (!SOUND_ON) return;
    var ac = resumeAudio();
    if (!ac) return;
    try {
      var t = ac.currentTime + 0.01, i;
      for (i = 0; i < notes.length; i++) {
        tone(ac, notes[i], t + i * step, step * 1.9, type, vol);
      }
    } catch (e) { /* 声音失败不影响练习 */ }
  }
  /* 答对：明亮的上行琶音（C5-E5-G5-C6，三角波，短促悦耳） */
  function sndRight() {
    playSeq([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.15, 0.09);
  }
  /* 答错：柔和低频「咚」（正弦波轻轻滑低，音量小，不吓人） */
  function sndWrong() {
    if (!SOUND_ON) return;
    var ac = resumeAudio();
    if (!ac) return;
    try {
      var t = ac.currentTime + 0.01;
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(233, t);
      o.frequency.exponentialRampToValueAtTime(155, t + 0.28);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.11, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + 0.5);
    } catch (e) { /* 忽略 */ }
  }
  /* 完成一轮：简短的欢呼式上行音阶（do re mi fa sol la do） */
  function sndFinish() {
    playSeq([261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 523.25], 'triangle', 0.13, 0.085);
  }
  /* 打开音效时轻轻叮一声，告诉家长有声音了 */
  function sndBlip() {
    playSeq([880], 'sine', 0.1, 0.12);
  }

  /* ================= 语音读题（speechSynthesis，本地 API） =================
     数学算式不直接读符号串，出题时单独生成一句口语化的 say 文本；
     旧错题记录没有 say 时按 stem 兜底转换。没有中文语音就静默降级。 */
  var ttsVoice = null;

  function ttsOK() {
    try {
      return ('speechSynthesis' in global) &&
             (typeof global.SpeechSynthesisUtterance === 'function');
    } catch (e) { return false; }
  }
  function pickVoice() {
    try {
      var vs = global.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) {
        if (/^zh([-_]|$)/i.test(vs[i].lang || '') || /Chinese/i.test(vs[i].name || '')) return vs[i];
      }
    } catch (e) { /* 忽略 */ }
    return null;
  }
  function hush() {
    try { if (ttsOK()) global.speechSynthesis.cancel(); } catch (e) { /* 忽略 */ }
  }
  function speak(text) {
    if (!text || !ttsOK()) return false;
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      if (!ttsVoice) ttsVoice = pickVoice();
      if (ttsVoice) u.voice = ttsVoice;
      u.rate = 0.95;
      u.pitch = 1.05;
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  /* 没有 say 字段的旧题：把符号串转成能读的中文 */
  function stemToSay(stem) {
    var s = String(stem == null ? '' : stem);
    s = s.replace(/\s*\+\s*/g, ' 加 ');
    s = s.replace(/\s*-\s*/g, ' 减 ');
    s = s.replace(/○/g, ' 和 ');
    s = s.replace(/\s*=\s*\?\s*$/, ' 等于几');
    s = s.replace(/[?？]/g, '？');
    return s;
  }
  function currentSay() {
    var q = S.queue[S.i];
    if (!q) return '';
    return q.say || stemToSay(q.stem);
  }

  /* ===== 中文注音（ruby）：照 exam/app.js 的 appendZh 模式 =====
     拼音可开关（存 localStorage）：appendZh 把「容器 → 最新文本」记进
     zhReg，切换开关时 applyPinyin() 按当前 PY_ON 重新填一遍所有容器。 */
  var PY_ON = true;          /* init() 里从 localStorage 读 */
  var zhReg = [];

  function pyOf(ch) {
    var P = global.PINYIN;
    if (!P) return '';
    var v = P[ch];
    return Array.isArray(v) ? (v[0] || '') : (v || '');
  }
  function fillZh(parent, text) {
    clearNode(parent);
    String(text == null ? '' : text).split('').forEach(function (ch) {
      if (!PY_ON || !/[\u4e00-\u9fa5]/.test(ch)) { parent.appendChild(document.createTextNode(ch)); return; }
      var py = pyOf(ch);
      if (!py) { parent.appendChild(document.createTextNode(ch)); return; }
      var r = document.createElement('ruby');
      r.appendChild(document.createTextNode(ch));
      var rt = document.createElement('rt');
      rt.textContent = py;
      r.appendChild(rt);
      parent.appendChild(r);
    });
    return parent;
  }
  function appendZh(parent, text) {
    text = String(text == null ? '' : text);
    var found = false, i;
    for (i = 0; i < zhReg.length; i++) {
      if (zhReg[i].p === parent) { zhReg[i].t = text; found = true; break; }
    }
    if (!found) zhReg.push({ p: parent, t: text });
    return fillZh(parent, text);
  }
  function applyPinyin() {
    var keep = [], i;
    for (i = 0; i < zhReg.length; i++) {
      if (document.body && document.body.contains(zhReg[i].p)) {
        fillZh(zhReg[i].p, zhReg[i].t);
        keep.push(zhReg[i]);
      }
    }
    zhReg = keep;
  }
  function zhSpan(cls, text) {
    var sp = document.createElement('span');
    if (cls) sp.className = cls;
    return appendZh(sp, text);
  }

  /* ================= 几何图形（mathfun 自己的简单 SVG） =================
     线条风格跟 figures.js 一致：8×8 方框、单色 #111 描边、线宽 0.45。
     深色模式由 style.css 把 stroke / fill 换成浅色。 */
  var GEO = {
    circle:   { name: '圆形',   d: '<circle cx="4" cy="4" r="3.1"/>' },
    triangle: { name: '三角形', d: '<path d="M4 .9 7.1 6.9H.9Z"/>' },
    square:   { name: '正方形', d: '<path d="M1.1 1.1H6.9V6.9H1.1Z"/>' },
    rect:     { name: '长方形', d: '<path d="M.7 2.3H7.3V5.7H.7Z"/>' }
  };
  var GEO_ORDER = ['circle', 'triangle', 'square', 'rect'];
  var SHAPE_TIP = {
    circle: '圆形弯弯的，没有角。',
    triangle: '三角形有 3 条边、3 个角。',
    square: '正方形有 4 条一样长的边。',
    rect: '长方形有 4 条边，相对的两条边一样长。'
  };

  function geoSVG(kind, cls) {
    var g = GEO[kind] || GEO.circle;
    return '<svg class="geo' + (cls ? ' ' + cls : '') + '" viewBox="0 0 8 8" role="img" ' +
      'aria-label="' + g.name + '"><g fill="none" stroke="#111" stroke-width=".45" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + g.d + '</g></svg>';
  }

  /* 物件图标（复用 EXAM_FIGURES）。figures.js 画的是 mm 尺寸，
     屏幕上由 CSS 统一控制显示大小。 */
  function F() { return global.EXAM_FIGURES; }
  function iconFig(name, count) {
    var fig = F();
    if (!fig) return '';
    return fig.figure(name, [count], { size: 8, gap: 2, rowGap: 1 });
  }
  function iconFigRow(name) {
    return iconFig(name, 1);
  }

  /* ================= 题型定义 ================= */

  var TYPES = {
    add20:   { name: '20 以内加法', emoji: '➕' },
    sub20:   { name: '20 以内减法', emoji: '➖' },
    compare: { name: '比大小',     emoji: '⚖️' },
    count:   { name: '数一数',     emoji: '🔢' },
    pattern: { name: '找规律',     emoji: '🧩' },
    shape:   { name: '认图形',     emoji: '🔷' },
    mix:     { name: '加减混合',   emoji: '🎲' },
    fill:    { name: '填未知数',   emoji: '🔍' },
    word:    { name: '应用题',     emoji: '📖' }
  };
  var TYPE_ORDER = ['add20', 'sub20', 'compare', 'count', 'pattern', 'shape',
    'mix', 'fill', 'word'];

  function typeName(t) {
    if (t === 'add20') {
      if (DIFF === 'easy') return '10 以内加法';
      if (DIFF === 'hard') return '50 / 100 以内加法';
    }
    if (t === 'sub20') {
      if (DIFF === 'easy') return '10 以内减法';
      if (DIFF === 'hard') return '50 / 100 以内减法';
    }
    if (t === 'mix') {
      if (DIFF === 'easy') return '10 以内加减混合';
      if (DIFF === 'hard') return '50 / 100 以内加减混合';
    }
    if (t === 'fill') {
      if (DIFF === 'easy') return '10 以内填未知数';
      if (DIFF === 'hard') return '50 / 100 填未知数';
    }
    return (TYPES[t] && TYPES[t].name) || '数学';
  }

  /* 难度参数：简单 ≤10、中等 ≤20（保持原状）、困难 50/100 */
  function diffP() {
    if (DIFF === 'easy') {
      return {
        figProb: 0.25,              /* 图形区少出现 */
        countMin: 3, countMax: 8, countOptMax: 10,
        patPeriod: 2, patExtraMax: 2,
        shapeTotalMin: 5, shapeTotalMax: 6, shapeCountMax: 3, shapeOptMax: 7,
        cmpRightMax: 10, cmpOffsets: [-2, -1, 0, 0, 1, 2]   /* 差距小 */
      };
    }
    if (DIFF === 'hard') {
      return {
        figProb: 0.5,               /* 只有总数 ≤20 时才配图（画 100 个图标没意义） */
        countMin: 8, countMax: 20, countOptMax: 25,
        patPeriod: 3, patExtraMax: 4,
        shapeTotalMin: 9, shapeTotalMax: 12, shapeCountMax: 5, shapeOptMax: 12,
        cmpRightMax: 99, cmpOffsets: [-8, -6, -4, -2, -1, 1, 2, 4, 6, 8]  /* 差距大 */
      };
    }
    return {
      figProb: 0.5,
      countMin: 4, countMax: 12, countOptMax: 15,
      patPeriod: 0, patExtraMax: 2,          /* 0 = 随机 2 或 3 */
      shapeTotalMin: 7, shapeTotalMax: 9, shapeCountMax: 4, shapeOptMax: 9,
      cmpRightMax: 20, cmpOffsets: [-3, -2, -1, 0, 0, 1, 2, 3]
    };
  }

  /* 选项：{ t:'text'|'icon'|'shape', v:... }；answer 是正确选项的下标。
     lo 可选：困难模式让干扰项落在答案附近（更像样地难）。 */
  function numOptions(ans, n, max, lo) {
    var seen = {}, out = [ans], guard = 0, v;
    lo = lo || 1;
    seen[ans] = 1;
    while (out.length < n && guard < 300) {
      guard++;
      v = rnd(lo, max);
      if (!seen[v]) { seen[v] = 1; out.push(v); }
    }
    out = shuffle(out);
    return {
      options: out.map(function (x) { return { t: 'text', v: String(x) }; }),
      answer: out.indexOf(ans)
    };
  }

  /* 选项挨着答案附近出（干扰项不跑太远，对小孩更友好） */
  function nearOptions(ans, maxVal) {
    var lo = Math.max(1, ans - 5);
    var hi = Math.min(maxVal, ans + 5);
    if (hi - lo < 3) { hi = Math.min(maxVal, lo + 3); lo = Math.max(1, hi - 3); }
    return numOptions(ans, 4, hi, lo);
  }

  function optText(opt) {
    if (!opt) return '';
    if (opt.t === 'icon') return (F() && F().NAMES[opt.v]) || '图';
    if (opt.t === 'shape') return (GEO[opt.v] && GEO[opt.v].name) || '图形';
    return String(opt.v);
  }

  /* ---------- 加法讲解：按难度给合适的思路 ---------- */
  function addExplain(a, b, sum) {
    if (sum <= 10) return '从 ' + a + ' 接着往后数 ' + b + ' 个，数到 ' + sum + '。';
    if (a <= 10 && sum <= 20) {
      var need = 10 - a, rest = b - need;
      return '凑十法：先算 ' + a + ' + ' + need + ' = 10，再算 10 + ' + rest + ' = ' + sum + '。';
    }
    if (b >= 10) {
      var bT = Math.floor(b / 10) * 10, bU = b - bT;
      if (bU === 0) return '先算 ' + a + ' + ' + bT + ' = ' + sum + '，整十数相加很轻松。';
      return '把 ' + b + ' 分成 ' + bT + ' 和 ' + bU + '：先算 ' + a + ' + ' + bT + ' = ' +
        (a + bT) + '，再算 ' + (a + bT) + ' + ' + bU + ' = ' + sum + '。';
    }
    return '从 ' + a + ' 接着往后数 ' + b + ' 个，数到 ' + sum + '。';
  }

  /* ---------- 1. 加法（简单 ≤10 / 中等 ≤20 / 困难 50、100） ---------- */
  function genAdd20() {
    var p = diffP(), a, b, sum, optMax, optLo;
    if (DIFF === 'easy') {
      a = rnd(1, 9);
      b = rnd(1, 10 - a);
      optMax = 10; optLo = 1;
    } else if (DIFF === 'hard') {
      var max = Math.random() < 0.5 ? 50 : 100;
      a = rnd(1, max - 1);
      b = rnd(1, max - a);
      sum = a + b;
      optLo = Math.max(1, sum - 12);
      optMax = Math.min(100, sum + 12);
    } else {
      a = rnd(1, 10);
      b = rnd(1, 20 - a);
      optMax = 20; optLo = 1;
    }
    sum = a + b;
    var q = {
      type: 'add20',
      stem: a + ' + ' + b + ' = ?',
      fig: null,
      options: [], answer: 0,
      explain: addExplain(a, b, sum),
      say: a + ' 加 ' + b + ' 等于几？'
    };
    var no = numOptions(sum, 4, optMax, optLo);
    q.options = no.options; q.answer = no.answer;
    /* 困难时总数可能到 100，画几十个图标没意义：只对 20 以内的题配图 */
    if (Math.random() < p.figProb && sum <= 20) {
      q.fig = { kind: 'add', icon: pick(['apple', 'star', 'fish', 'flower']), a: a, b: b };
    }
    q.key = q.type + '|' + q.stem + '|' + optText(q.options[q.answer]);
    return q;
  }

  /* ---------- 2. 减法（简单 ≤10 / 中等 ≤20 / 困难 50、100） ---------- */
  function genSub20() {
    var p = diffP(), total, sub, optMax = 20, optLo = 1;
    if (DIFF === 'easy') {
      total = rnd(2, 10);
      sub = rnd(1, total - 1);
      optMax = 10;
    } else if (DIFF === 'hard') {
      var max = Math.random() < 0.5 ? 50 : 100;
      total = rnd(11, max);
      sub = rnd(2, Math.min(20, total - 1));
      optLo = Math.max(1, (total - sub) - 12);
      optMax = Math.min(100, (total - sub) + 12);
    } else {
      total = rnd(11, 18);
      sub = rnd(2, 9);
      if (sub >= total) sub = total - 1;
    }
    var rest = total - sub;
    var q = {
      type: 'sub20',
      stem: total + ' - ' + sub + ' = ?',
      fig: null,
      options: [], answer: 0,
      explain: '想加法算减法：因为 ' + sub + ' + ' + rest + ' = ' + total +
        '，所以 ' + total + ' - ' + sub + ' = ' + rest + '。',
      say: total + ' 减 ' + sub + ' 等于几？'
    };
    var no = numOptions(rest, 4, optMax, optLo);
    q.options = no.options; q.answer = no.answer;
    if (Math.random() < p.figProb && total <= 20) {
      q.fig = { kind: 'sub', icon: pick(['apple', 'ball', 'fish', 'flower']), total: total, cross: sub };
    }
    q.key = q.type + '|' + q.stem + '|' + optText(q.options[q.answer]);
    return q;
  }

  /* ---------- 3. compare：比大小（简单差距小 / 困难差距大） ---------- */
  function genCompare() {
    var p = diffP();
    var isAdd = Math.random() < 0.5;
    var leftText, leftSay, value;
    if (isAdd) {
      var a, b;
      if (DIFF === 'easy') { a = rnd(1, 5); b = rnd(1, 5); }
      else if (DIFF === 'hard') { a = rnd(2, 30); b = rnd(2, 50 - a); }
      else { a = rnd(1, 9); b = rnd(1, 9); if (a + b > 20) b = 20 - a; }
      leftText = a + ' + ' + b;
      leftSay = a + ' 加 ' + b;
      value = a + b;
    } else {
      var t, s;
      if (DIFF === 'easy') { t = rnd(2, 10); s = rnd(1, t - 1); }
      else if (DIFF === 'hard') { t = rnd(11, 50); s = rnd(1, t - 1); }
      else { t = rnd(6, 18); s = rnd(1, t - 1); }
      leftText = t + ' - ' + s;
      leftSay = t + ' 减 ' + s;
      value = t - s;
    }
    /* 0 出现两次：约 1/4 的题填 ＝（简单/中等）；困难差距大，不给 0 */
    var right = value + pick(p.cmpOffsets);
    if (right < 1) right = value + 1;
    if (right > p.cmpRightMax) right = value - 1;
    var sign = value > right ? '＞' : (value < right ? '＜' : '＝');
    var word = value > right ? '大' : (value < right ? '小' : '一样大');
    var q = {
      type: 'compare',
      stem: leftText + ' ○ ' + right + '，○ 里填什么？',
      fig: null,
      options: shuffle(['＞', '＜', '＝']).map(function (x) { return { t: 'text', v: x }; }),
      answer: 0,
      explain: '先算左边：' + leftText + ' = ' + value + '；' + value + ' 和 ' + right +
        ' 比，' + value + ' ' + word + '，所以填 ' + sign + '。',
      say: leftSay + ' 和 ' + right + ' 比，圆圈里填什么？'
    };
    for (var i = 0; i < q.options.length; i++) {
      if (q.options[i].v === sign) { q.answer = i; break; }
    }
    q.key = q.type + '|' + q.stem + '|' + sign;
    return q;
  }

  /* ---------- 4. count：数一数（简单 3~8 / 中等 4~12 / 困难 8~20） ---------- */
  var MEASURE = { apple: '个', ball: '个', star: '颗', pencil: '支', block: '块', fish: '条', flower: '朵' };

  function genCount() {
    var p = diffP();
    var fig = F();
    var icons = fig ? fig.ICONS : ['apple'];
    var icon = pick(icons);
    var n = rnd(p.countMin, p.countMax);
    var name = (fig && fig.NAMES[icon]) || '图';
    var m = MEASURE[icon] || '个';
    var q = {
      type: 'count',
      stem: '有几' + m + name + '？',
      fig: { kind: 'count', icon: icon, n: n },
      options: [], answer: 0,
      explain: '跟着图一个一个数，数到几就是有几个。一共有 ' + n + ' ' + m + name + '。',
      say: '数一数，有几' + m + name + '？'
    };
    var no = numOptions(n, 4, p.countOptMax);
    q.options = no.options; q.answer = no.answer;
    q.key = q.type + '|' + q.stem + '|' + n;
    return q;
  }

  /* ---------- 5. pattern：找规律 ----------
     简单：周期 2；中等：周期 2 或 3（原状）；困难：周期 3、序列更长，
     三个一组里可以自带重复（如「两个圆一个三角」这种嵌套感）。 */
  function genPattern() {
    var p = diffP();
    var fig = F();
    var icons = fig ? fig.ICONS : ['apple', 'ball'];
    var period = p.patPeriod || (Math.random() < 0.5 ? 2 : 3);
    var pool = shuffle(icons).slice(0, period);
    var showLen = period + rnd(1, p.patExtraMax);
    var seq = [], i;
    for (i = 0; i < showLen; i++) seq.push(pool[i % period]);
    var nextIcon = pool[showLen % period];
    var names = pool.map(function (k) { return (fig && fig.NAMES[k]) || k; });

    /* 4 个图标选项：正确 + 3 个别的（互不相同） */
    var others = shuffle(icons.filter(function (k) { return pool.indexOf(k) < 0; }));
    var optIcons = shuffle([nextIcon].concat(others.slice(0, 3)));
    var q = {
      type: 'pattern',
      stem: '找规律，下一个是什么？',
      fig: { kind: 'pattern', icons: seq },
      options: optIcons.map(function (k) { return { t: 'icon', v: k }; }),
      answer: 0,
      explain: '规律是「' + names.join('、') + '」一组一组重复，所以下一个是「' +
        ((fig && fig.NAMES[nextIcon]) || nextIcon) + '」。',
      say: '找规律，下一个是什么？'
    };
    for (i = 0; i < q.options.length; i++) {
      if (q.options[i].v === nextIcon) { q.answer = i; break; }
    }
    q.key = q.type + '|' + seq.join(',') + '|' + nextIcon;
    return q;
  }

  /* ---------- 6. shape：认图形（认一认 / 数一数 两种） ---------- */
  function genShape() {
    var p = diffP();
    var q;
    if (Math.random() < 0.5) {
      /* 认一认：下面哪个是 X？ */
      var target = pick(GEO_ORDER);
      var opts = shuffle(GEO_ORDER).map(function (k) { return { t: 'shape', v: k }; });
      q = {
        type: 'shape',
        stem: '下面哪个是' + GEO[target].name + '？',
        fig: null,
        options: opts, answer: 0,
        explain: SHAPE_TIP[target],
        say: '下面哪个是' + GEO[target].name + '？'
      };
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].v === target) { q.answer = i; break; }
      }
      q.key = q.type + '|identify|' + target;
    } else {
      /* 数图形：有几个 X？（困难：图更多、目标更多） */
      var target2 = pick(GEO_ORDER);
      var total = rnd(p.shapeTotalMin, p.shapeTotalMax);
      var count = rnd(2, p.shapeCountMax);
      var items = [], k;
      for (k = 0; k < count; k++) items.push(target2);
      var othersKinds = GEO_ORDER.filter(function (x) { return x !== target2; });
      for (k = count; k < total; k++) items.push(pick(othersKinds));
      items = shuffle(items);
      q = {
        type: 'shape',
        stem: '有几个' + GEO[target2].name + '？',
        fig: { kind: 'shapes', items: items },
        options: [], answer: 0,
        explain: '跟着图一个一个数，「' + GEO[target2].name + '」有 ' + count + ' 个。',
        say: '数一数，有几个' + GEO[target2].name + '？'
      };
      var no = numOptions(count, 4, p.shapeOptMax);
      q.options = no.options; q.answer = no.answer;
      q.key = q.type + '|count|' + target2 + '|' + count + '|' + total;
    }
    return q;
  }

  /* ---------- 7. mix：加减混合（两步，结果为正） ----------
     简单：结果和中间值 ≤10；中等 ≤20；困难 50 / 100。
     图形区只在简单 / 中等画（画第一步帮助理解），困难不画。 */
  function genMix() {
    var p = diffP(), addFirst = Math.random() < 0.5;
    var a, b, c, m, r, maxLim;
    if (DIFF === 'easy') {
      maxLim = 10;
      if (addFirst) { a = rnd(2, 9); b = rnd(1, 10 - a); m = a + b; c = rnd(1, m - 1); }
      else { a = rnd(2, 10); b = rnd(1, a - 1); m = a - b; c = rnd(1, 10 - m); }
      r = addFirst ? m - c : m + c;
    } else if (DIFF === 'hard') {
      maxLim = Math.random() < 0.5 ? 50 : 100;
      if (addFirst) { a = rnd(1, maxLim - 1); b = rnd(1, maxLim - a); m = a + b; c = rnd(1, m - 1); }
      else { a = rnd(2, maxLim); b = rnd(1, a - 1); m = a - b; c = rnd(1, maxLim - m); }
      r = addFirst ? m - c : m + c;
    } else {
      maxLim = 20;
      if (addFirst) { a = rnd(2, 14); b = rnd(1, 20 - a); m = a + b; c = rnd(1, m - 1); }
      else { a = rnd(3, 20); b = rnd(1, a - 1); m = a - b; c = rnd(1, 20 - m); }
      r = addFirst ? m - c : m + c;
    }
    var stem = a + (addFirst ? ' + ' : ' - ') + b + (addFirst ? ' - ' : ' + ') + c + ' = ?';
    var q = {
      type: 'mix',
      stem: stem,
      fig: null,
      options: [], answer: 0,
      explain: addFirst
        ? '先算 ' + a + ' + ' + b + ' = ' + m + '，再算 ' + m + ' - ' + c + ' = ' + r + '。'
        : '先算 ' + a + ' - ' + b + ' = ' + m + '，再算 ' + m + ' + ' + c + ' = ' + r + '。',
      say: a + (addFirst ? ' 加 ' : ' 减 ') + b + (addFirst ? ' 减 ' : ' 加 ') + c + ' 等于几？'
    };
    var no = nearOptions(r, maxLim);
    q.options = no.options; q.answer = no.answer;
    if (DIFF !== 'hard' && Math.random() < p.figProb) {
      if (addFirst) q.fig = { kind: 'add', icon: pick(['apple', 'star', 'fish', 'flower']), a: a, b: b };
      else q.fig = { kind: 'sub', icon: pick(['apple', 'ball', 'fish', 'flower']), total: a, cross: b };
    }
    q.key = q.type + '|' + stem + '|' + optText(q.options[q.answer]);
    return q;
  }

  /* ---------- 8. fill：填未知数（a + □ = s / □ - b = r / a - □ = r） ----------
     简单：和 / 差 ≤10；中等 ≤20；困难 50 / 100。 */
  function genFill() {
    var variant = rnd(0, 2);   /* 0：a + □ = s   1：□ - b = r   2：a - □ = r */
    var maxLim;
    if (DIFF === 'easy') maxLim = 10;
    else if (DIFF === 'hard') maxLim = Math.random() < 0.5 ? 50 : 100;
    else maxLim = 20;
    var ans, stem, say, explain, x, y;
    if (variant === 0) {
      /* a + □ = s → □ = s - a */
      var s = DIFF === 'easy' ? rnd(3, 10) : DIFF === 'hard' ? rnd(11, maxLim) : rnd(11, 20);
      x = rnd(1, s - 1);
      ans = s - x;
      stem = x + ' + □ = ' + s + '，□ = ?';
      say = x + ' 加几等于 ' + s + '？';
      explain = '想：' + x + ' + ' + ans + ' = ' + s + '，所以 □ = ' + ans + '。';
    } else if (variant === 1) {
      /* □ - b = r → □ = r + b */
      var b = DIFF === 'hard' ? rnd(2, 20) : rnd(1, DIFF === 'easy' ? 8 : 9);
      var t = rnd(b + 1, maxLim);
      ans = t;
      y = t - b;
      stem = '□ - ' + b + ' = ' + y + '，□ = ?';
      say = '几减 ' + b + ' 等于 ' + y + '？';
      explain = '想：' + y + ' + ' + b + ' = ' + ans + '，所以 □ = ' + ans + '。';
    } else {
      /* a - □ = r → □ = a - r */
      var a = DIFF === 'easy' ? rnd(2, 10) : DIFF === 'hard' ? rnd(11, maxLim) : rnd(11, 20);
      ans = DIFF === 'easy' ? rnd(1, a - 1) : rnd(2, Math.min(20, a - 1));
      y = a - ans;
      stem = a + ' - □ = ' + y + '，□ = ?';
      say = a + ' 减几等于 ' + y + '？';
      explain = '想：' + a + ' - ' + ans + ' = ' + y + '，所以 □ = ' + ans + '。';
    }
    var q = {
      type: 'fill',
      stem: stem,
      fig: null,
      options: [], answer: 0,
      explain: explain,
      say: say
    };
    var no = nearOptions(ans, maxLim);
    q.options = no.options; q.answer = no.answer;
    q.key = q.type + '|' + stem + '|' + optText(q.options[q.answer]);
    return q;
  }

  /* ---------- 9. word：应用题（生活情境 + 图标帮助理解） ----------
     情境题库 8 组 × 加 / 减 两种 = 16 条模板，数字随机生成。
     图形区：数量 ≤20 时用 iconFig 画出来（画 100 个图标没意义）。 */
  var WORD_SCENES = [
    { icon: 'apple', noun: '苹果', m: '个',
      add: '小明有 {a} 个苹果，妈妈又给他 {b} 个，现在一共有几个苹果？',
      sub: '盘子里有 {a} 个苹果，小明吃了 {b} 个，还剩几个苹果？' },
    { icon: 'fish', noun: '鱼', m: '条',
      add: '鱼缸里有 {a} 条鱼，爸爸又买来 {b} 条，现在一共有几条鱼？',
      sub: '鱼缸里有 {a} 条鱼，送给邻居 {b} 条，还剩几条鱼？' },
    { icon: 'flower', noun: '花', m: '朵',
      add: '花坛里开了 {a} 朵花，又开了 {b} 朵，现在一共有几朵花？',
      sub: '花坛里原来有 {a} 朵花，谢了 {b} 朵，还剩几朵花？' },
    { icon: 'star', noun: '星星', m: '颗',
      add: '天上有 {a} 颗星星，又亮起了 {b} 颗，现在一共有几颗星星？',
      sub: '天上有 {a} 颗星星，云遮住了 {b} 颗，还看得见几颗？' },
    { icon: 'ball', noun: '皮球', m: '个',
      add: '小红有 {a} 个皮球，妈妈又给她 {b} 个，现在一共有几个皮球？',
      sub: '小红有 {a} 个皮球，借给小刚 {b} 个，还剩几个皮球？' },
    { icon: 'pencil', noun: '铅笔', m: '支',
      add: '笔袋里有 {a} 支铅笔，又买来 {b} 支，现在一共有几支铅笔？',
      sub: '笔袋里有 {a} 支铅笔，用掉了 {b} 支，还剩几支铅笔？' },
    { icon: 'block', noun: '积木', m: '块',
      add: '小华有 {a} 块积木，爸爸又给他 {b} 块，现在一共有几块积木？',
      sub: '小华有 {a} 块积木，搭房子用了 {b} 块，还剩几块积木？' },
    { icon: 'apple', noun: '苹果', m: '个',
      add: '果盘里有 {a} 个苹果，妈妈又洗了 {b} 个放进去，现在一共有几个苹果？',
      sub: '篮子里有 {a} 个苹果，爸爸拿走了 {b} 个，还剩几个苹果？' }
  ];

  function fillTpl(tpl, a, b) {
    return tpl.replace(/\{a\}/g, String(a)).replace(/\{b\}/g, String(b));
  }

  function genWord() {
    var scene = pick(WORD_SCENES);
    var addCase = Math.random() < 0.5;
    var a, b, r, maxLim;
    if (DIFF === 'easy') {
      maxLim = 10;
      if (addCase) { a = rnd(2, 9); b = rnd(1, 10 - a); }
      else { a = rnd(2, 10); b = rnd(1, a - 1); }
    } else if (DIFF === 'hard') {
      maxLim = Math.random() < 0.5 ? 50 : 100;
      if (addCase) { a = rnd(1, maxLim - 1); b = rnd(1, maxLim - a); }
      else { a = rnd(11, maxLim); b = rnd(2, Math.min(20, a - 1)); }
    } else {
      maxLim = 20;
      if (addCase) { a = rnd(2, 10); b = rnd(1, 20 - a); }
      else { a = rnd(11, 18); b = rnd(2, 9); if (b >= a) b = a - 1; }
    }
    r = addCase ? a + b : a - b;
    var stem = fillTpl(addCase ? scene.add : scene.sub, a, b);
    var q = {
      type: 'word',
      stem: stem,
      fig: null,
      options: [], answer: 0,
      explain: addCase
        ? '原来有 ' + a + ' ' + scene.m + scene.noun + '，又拿来 ' + b + ' ' + scene.m +
          '，合起来 ' + a + ' + ' + b + ' = ' + r + ' ' + scene.m + '。'
        : '原来有 ' + a + ' ' + scene.m + scene.noun + '，去掉 ' + b + ' ' + scene.m +
          '，' + a + ' - ' + b + ' = ' + r + '，还剩 ' + r + ' ' + scene.m + '。',
      say: stem   /* 题干本身就是口语，直接读 */
    };
    var no = nearOptions(r, maxLim);
    q.options = no.options; q.answer = no.answer;
    if (a <= 20) {
      q.fig = addCase
        ? { kind: 'add', icon: scene.icon, a: a, b: b }
        : { kind: 'sub', icon: scene.icon, total: a, cross: b };
    }
    q.key = q.type + '|' + stem + '|' + optText(q.options[q.answer]);
    return q;
  }

  var GEN = {
    add20: genAdd20, sub20: genSub20, compare: genCompare,
    count: genCount, pattern: genPattern, shape: genShape,
    mix: genMix, fill: genFill, word: genWord
  };

  function genQuestion(type) {
    return GEN[type] ? GEN[type]() : genAdd20();
  }

  /* ================= 错题本（mathfun 自己的） ================= */

  var WK = 'kt.mathfun.wrong';

  function wLoad() {
    try {
      var a = JSON.parse(localStorage.getItem(WK) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function wSave(list) {
    try { localStorage.setItem(WK, JSON.stringify(list)); } catch (e) { /* 存不了就算了 */ }
  }
  function wAdd(q) {
    var list = wLoad().filter(function (x) { return x && x.key !== q.key; });
    /* ans / tname 是给错题本页（cuoti）展示用的：它不加载图标库，
       这里直接把正确答案文本和题型名算好存进去。 */
    list.unshift({
      key: q.key, q: q, ts: Date.now(), mastered: false,
      ans: optText(q.options[q.answer]),
      tname: typeName(q.type)
    });
    if (list.length > 100) list = list.slice(0, 100);
    wSave(list);
  }
  function wMaster(key) {
    var list = wLoad(), changed = false, i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && list[i].key === key) { list[i].mastered = true; changed = true; }
    }
    if (changed) wSave(list);
  }
  function wPending() {
    return wLoad().filter(function (x) { return x && x.q && !x.mastered; });
  }

  /* ================= 反馈动画（纯 CSS + JS） ================= */

  function firework() {
    var layer = $('#fxLayer');
    if (!layer) return;
    var colors = ['#f6a821', '#2f6df6', '#1f9d55', '#e0534b', '#8b5cf6', '#f472b6'];
    var burst, i, p, ang, dist;
    for (burst = 0; burst < 2; burst++) {
      for (i = 0; i < 14; i++) {
        p = document.createElement('i');
        p.className = 'fw';
        ang = Math.random() * Math.PI * 2;
        dist = 60 + Math.random() * 130;
        p.style.setProperty('--tx', Math.round(Math.cos(ang) * dist) + 'px');
        p.style.setProperty('--ty', Math.round(Math.sin(ang) * dist) + 'px');
        p.style.background = colors[(i + burst * 3) % colors.length];
        p.style.animationDelay = (burst * 0.18 + Math.random() * 0.06).toFixed(2) + 's';
        layer.appendChild(p);
        removeLater(p, 1800);
      }
    }
    var star = el('span', 'fx-star', '⭐');
    layer.appendChild(star);
    removeLater(star, 1600);
  }

  function leaves() {
    var layer = $('#fxLayer');
    if (!layer) return;
    var emojis = ['🍃', '🍂', '🍃', '🍁'];
    for (var i = 0; i < 6; i++) {
      var l = el('span', 'leaf', emojis[i % emojis.length]);
      l.style.left = (6 + Math.random() * 86) + '%';
      l.style.animationDuration = (2.4 + Math.random() * 1.3).toFixed(2) + 's';
      l.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
      layer.appendChild(l);
      removeLater(l, 4600);
    }
  }

  function removeLater(node, ms) {
    setTimeout(function () {
      if (node && node.parentNode) node.parentNode.removeChild(node);
    }, ms);
  }

  var PRAISE = [
    '答对啦，继续保持！',
    '真棒！',
    '太厉害啦！',
    '好准呀！',
    '真不错，再来！',
    '哇，算得又快又好！'
  ];
  var SOFT = [
    '我们再想一想。',
    '没关系，一起看一看。',
    '别急，我们再想想。'
  ];

  /* ================= 状态 & 流程 ================= */

  var S = {
    mode: null,          /* 'daily' | 'spec' | 'wrong' */
    types: [],           /* 专项选中的题型 */
    queue: [],
    i: 0,
    ok: 0,
    wrongRound: [],      /* 本轮答错的题对象 */
    locked: false,
    startTs: 0
  };

  function showScreen(name) {
    $('#homeScreen').hidden = name !== 'home';
    $('#quizScreen').hidden = name !== 'quiz';
    $('#resultScreen').hidden = name !== 'result';
    $('#exitBtn').hidden = name !== 'quiz';
    $('#progressLabel').hidden = name !== 'quiz';
    $('#screenTitle').textContent =
      name === 'home' ? '趣味数学' :
      name === 'result' ? '练习完成' :
      (S.mode === 'wrong' ? '错题再练' : typeName((S.queue[S.i] && S.queue[S.i].type) || 'add20'));
  }

  function goHome() {
    hush();
    S.mode = null; S.queue = []; S.i = 0;
    updateWrongSub();
    showScreen('home');
  }

  function updateWrongSub() {
    var n = wPending().length;
    var sub = $('#wrongSub');
    var btn = $('#wrongBtn');
    if (n > 0) {
      sub.textContent = '有 ' + n + ' 题等着重练';
      btn.disabled = false;
    } else {
      sub.textContent = '还没有错题，先练一轮吧';
      btn.disabled = true;
    }
  }

  /* 组一轮题 */
  function startRound(mode, types) {
    var queue = [], i, t;
    if (mode === 'wrong') {
      var pending = wPending();
      if (!pending.length) return;
      queue = shuffle(pending.map(function (x) { return x.q; })).slice(0, 10);
    } else if (mode === 'spec' && types && types.length) {
      for (i = 0; i < 10; i++) {
        t = types[i % types.length];
        queue.push(genQuestion(t));
      }
      queue = shuffle(queue);
    } else {
      for (i = 0; i < 10; i++) {
        queue.push(genQuestion(pick(TYPE_ORDER)));
      }
    }
    S.mode = mode;
    S.types = types || [];
    S.queue = queue;
    S.i = 0;
    S.ok = 0;
    S.wrongRound = [];
    S.startTs = Date.now();
    showScreen('quiz');
    renderQ();
  }

  /* ---------- 图形区 ---------- */

  function svgFrag(str) {
    var span = el('span', 'fig-part');
    span.innerHTML = str;   /* 只放我们自己生成的 SVG 字符串 */
    return span;
  }

  function renderFig(q) {
    var area = $('#figArea');
    clearNode(area);
    var f = q.fig;
    if (!f) { area.hidden = true; return; }
    area.hidden = false;

    if (f.kind === 'add') {
      area.appendChild(svgFrag(iconFig(f.icon, f.a)));
      area.appendChild(el('span', 'fig-op', '+'));
      area.appendChild(svgFrag(iconFig(f.icon, f.b)));
    } else if (f.kind === 'sub') {
      /* 画总数，划掉减数（figures.js 的 cross） */
      var fig = F();
      var svg = fig ? fig.figure(f.icon, [{ count: f.total, cross: f.cross }], { size: 8, gap: 2 }) : '';
      area.appendChild(svgFrag(svg));
    } else if (f.kind === 'count') {
      area.appendChild(svgFrag(iconFig(f.icon, f.n)));
    } else if (f.kind === 'pattern') {
      var row = el('div', 'fig-row');
      for (var i = 0; i < f.icons.length; i++) {
        row.appendChild(svgFrag(iconFigRow(f.icons[i])));
      }
      row.appendChild(el('span', 'fig-qmark', '?'));
      area.appendChild(row);
    } else if (f.kind === 'shapes') {
      var box = el('div', 'fig-row');
      for (var j = 0; j < f.items.length; j++) {
        box.appendChild(svgFrag(geoSVG(f.items[j])));
      }
      area.appendChild(box);
    }
  }

  /* ---------- 题目渲染 ---------- */

  function renderQ() {
    var q = S.queue[S.i];
    if (!q) { finish(); return; }
    S.locked = false;

    $('#progressLabel').textContent =
      (S.mode === 'wrong' ? '错题再练' : typeName(q.type)) + ' · ' + (S.i + 1) + ' / ' + S.queue.length;
    $('#screenTitle').textContent = S.mode === 'wrong' ? '错题再练' : typeName(q.type);

    renderFig(q);

    var stem = $('#stem');
    clearNode(stem);
    appendZh(stem, q.stem);

    var box = $('#opts');
    clearNode(box);
    box.className = 'opts n' + Math.min(q.options.length, 4);
    q.options.forEach(function (opt, idx) {
      var b = el('button', 'opt');
      b.type = 'button';
      if (opt.t === 'text') {
        b.textContent = opt.v;
      } else if (opt.t === 'icon') {
        b.innerHTML = iconFigRow(opt.v);   /* 自己生成的 SVG */
        b.setAttribute('aria-label', optText(opt));
      } else if (opt.t === 'shape') {
        b.innerHTML = geoSVG(opt.v);
        b.setAttribute('aria-label', optText(opt));
      }
      b.addEventListener('click', function () { answer(idx); });
      box.appendChild(b);
    });

    $('#feedback').hidden = true;
    $('#nextBtn').hidden = true;
    showScreen('quiz');

    /* 自动读题（默认关）：新题出现稍等片刻再读，别吓着孩子 */
    var chk = $('#autoSayChk');
    if (chk) chk.checked = AUTO_SPEAK;
    if (AUTO_SPEAK) {
      var qRef = q;
      setTimeout(function () {
        if (S.queue[S.i] === qRef) speak(qRef.say || stemToSay(qRef.stem));
      }, 400);
    }
  }

  /* ---------- 判对错 ---------- */

  function answer(idx) {
    if (S.locked) return;
    S.locked = true;
    var q = S.queue[S.i];
    var correct = idx === q.answer;
    var btns = $('#opts').children;
    var i;

    for (i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      if (i === q.answer) btns[i].classList.add('right');
      if (i === idx && !correct) btns[i].classList.add('wrongp');
    }

    var fb = $('#feedback');
    var fbMain = $('#fbMain');
    var fbExplain = $('#fbExplain');
    fb.hidden = false;
    fb.className = 'feedback ' + (correct ? 'good' : 'soft');

    clearNode(fbMain);
    clearNode(fbExplain);
    fbExplain.hidden = true;

    if (correct) {
      S.ok++;
      appendZh(fbMain, pick(PRAISE));
      firework();
      sndRight();
      say('答对了');
      if (S.mode === 'wrong') wMaster(q.key);
    } else {
      appendZh(fbMain, pick(SOFT) + '正确答案是 ' + optText(q.options[q.answer]) + '。');
      fbExplain.hidden = false;
      appendZh(fbExplain, q.explain);
      leaves();
      sndWrong();
      say('再想一想，正确答案是 ' + optText(q.options[q.answer]));
      wAdd(q);
      S.wrongRound.push(q);
    }

    var next = $('#nextBtn');
    next.hidden = false;
    next.textContent = (S.i + 1 >= S.queue.length) ? '完成练习' : '下一题';
    next.focus();
  }

  /* ---------- 结果页 ---------- */

  function fmtTime(sec) {
    if (sec >= 60) {
      var m = Math.floor(sec / 60), s = sec % 60;
      return m + ' 分 ' + s + ' 秒';
    }
    return sec + ' 秒';
  }

  function finish() {
    var total = S.queue.length;
    var ok = S.ok;
    var sec = Math.max(0, Math.round((Date.now() - S.startTs) / 1000));

    if (global.Stats && typeof global.Stats.log === 'function') {
      global.Stats.log({ tool: 'mathfun', subject: 'math', total: total, ok: ok });
    }

    $('#resultScore').textContent = '答对 ' + ok + ' / ' + total;
    $('#resultTime').textContent = '用时 ' + fmtTime(sec);
    var rate = total ? ok / total : 0;
    $('#resultEmoji').textContent = rate === 1 ? '🏆' : (rate >= 0.6 ? '🎉' : '💪');
    var note = rate === 1 ? '全对！太厉害啦！'
      : rate >= 0.6 ? '很不错！错的那几题，再来一轮就会了。'
      : '没关系，错的不怕，我们练着练着就熟了。';
    $('#resultNote').textContent = note;

    /* 本轮错题列表 */
    var list = $('#rwList');
    clearNode(list);
    var wrongShown = $('#resultWrong');
    var btn = $('#showWrongBtn');
    wrongShown.hidden = true;
    if (S.wrongRound.length) {
      btn.hidden = false;
      btn.textContent = '看看错题（' + S.wrongRound.length + '）';
      S.wrongRound.forEach(function (q) {
        var li = el('li', 'rw-item');
        var p1 = el('p', 'rw-q');
        appendZh(p1, q.stem);
        li.appendChild(p1);
        var p2 = el('p', 'rw-a');
        appendZh(p2, '正确答案：' + optText(q.options[q.answer]));
        li.appendChild(p2);
        var p3 = el('p', 'rw-e');
        appendZh(p3, q.explain);
        li.appendChild(p3);
        list.appendChild(li);
      });
    } else {
      btn.hidden = true;
    }

    showScreen('result');
    sndFinish();
    say('练习完成，答对 ' + ok + ' 题，共 ' + total + ' 题');
  }

  /* ================= 首页交互 ================= */

  function buildSpecGrid() {
    var grid = $('#specGrid');
    clearNode(grid);
    TYPE_ORDER.forEach(function (t) {
      var b = el('button', 'spec-btn');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.type = t;
      b.appendChild(el('span', 'spec-emoji', TYPES[t].emoji));
      b.appendChild(zhSpan('spec-name', typeName(t)));
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', on ? 'false' : 'true');
        b.classList.toggle('on', !on);
        updateSpecStart();
      });
      grid.appendChild(b);
    });
  }

  function selectedTypes() {
    var out = [];
    var btns = $('#specGrid').children;
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute('aria-pressed') === 'true') out.push(btns[i].dataset.type);
    }
    return out;
  }

  function updateSpecStart() {
    $('#specStart').disabled = selectedTypes().length === 0;
  }

  /* ---------- 难度 / 开关 UI ---------- */
  var DIFF_HINT = {
    easy: '简单：10 以内加减，图少、规律短，适合刚起步。',
    mid: '中等：20 以内加减，图和规律都适中。',
    hard: '困难：加减到 50 / 100，数字大、规律长，挑战一下！'
  };

  function updateDiffUI() {
    var btns = document.querySelectorAll('.diff-btn'), i;
    for (i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-diff') === DIFF;
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      btns[i].classList.toggle('on', on);
    }
    var hint = $('#diffHint');
    if (hint) hint.textContent = DIFF_HINT[DIFF] || '';
  }

  function setDiff(d) {
    if (d !== 'easy' && d !== 'hard') d = 'mid';
    if (d === DIFF) return;
    DIFF = d;
    lsSet(K_DIFF, d);
    updateDiffUI();
    buildSpecGrid();     /* 题型名随难度变（如「20 以内加法」→「10 以内加法」） */
    updateSpecStart();
    say('难度已换成' + (d === 'easy' ? '简单' : (d === 'hard' ? '困难' : '中等')));
  }

  function updateSoundBtn() {
    var b = $('#soundBtn');
    if (!b) return;
    b.textContent = SOUND_ON ? '🔊' : '🔇';
    b.setAttribute('aria-pressed', SOUND_ON ? 'true' : 'false');
    b.setAttribute('title', SOUND_ON ? '音效：开（点一下静音）' : '音效：关（点一下打开）');
  }

  function updatePyBtn() {
    var b = $('#pyBtn');
    if (!b) return;
    b.setAttribute('aria-pressed', PY_ON ? 'true' : 'false');
    b.setAttribute('title', PY_ON ? '拼音：开（点一下隐藏）' : '拼音：关（点一下显示）');
  }

  function bindHome() {
    $('#dailyBtn').addEventListener('click', function () {
      startRound('daily');
    });

    $('#specBtn').addEventListener('click', function () {
      var panel = $('#specPanel');
      var show = panel.hidden;
      panel.hidden = !show;
      $('#specBtn').setAttribute('aria-expanded', show ? 'true' : 'false');
      if (show) updateSpecStart();
    });

    $('#specStart').addEventListener('click', function () {
      var types = selectedTypes();
      if (types.length) startRound('spec', types);
    });

    $('#wrongBtn').addEventListener('click', function () {
      startRound('wrong');
    });

    $('#exitBtn').addEventListener('click', function () {
      if (global.confirm) {
        if (!global.confirm('退出现在的练习吗？这一轮的进度不会保存。')) return;
      }
      goHome();
    });

    $('#nextBtn').addEventListener('click', function () {
      S.i++;
      if (S.i >= S.queue.length) finish();
      else renderQ();
    });

    $('#showWrongBtn').addEventListener('click', function () {
      var w = $('#resultWrong');
      w.hidden = !w.hidden;
    });

    $('#againBtn').addEventListener('click', function () {
      if (S.mode === 'spec') startRound('spec', S.types);
      else if (S.mode === 'wrong') startRound('wrong');
      else startRound('daily');
    });

    $('#homeBtn').addEventListener('click', goHome);

    /* 难度三档 */
    var diffBtns = document.querySelectorAll('.diff-btn');
    for (var di = 0; di < diffBtns.length; di++) {
      diffBtns[di].addEventListener('click', function () {
        setDiff(this.getAttribute('data-diff'));
      });
    }

    /* 顶栏：音效 / 拼音开关 */
    $('#soundBtn').addEventListener('click', function () {
      SOUND_ON = !SOUND_ON;
      lsSet(K_SOUND, SOUND_ON ? '1' : '0');
      updateSoundBtn();
      if (SOUND_ON) { resumeAudio(); sndBlip(); }   /* 打开时轻轻叮一声 */
    });
    $('#pyBtn').addEventListener('click', function () {
      PY_ON = !PY_ON;
      lsSet(K_PINYIN, PY_ON ? '1' : '0');
      updatePyBtn();
      applyPinyin();
    });

    /* 读题按钮 + 自动读题开关 */
    $('#speakBtn').addEventListener('click', function () {
      speak(currentSay());
    });
    $('#autoSayChk').addEventListener('change', function () {
      AUTO_SPEAK = this.checked;
      lsSet(K_AUTOSAY, AUTO_SPEAK ? '1' : '0');
      if (!AUTO_SPEAK) hush();
    });
  }

  /* ================= 启动 ================= */

  /* 支持 ?mode=wrong 直接进错题再练（错题本页 cuoti 的链接会带这个参数） */
  function startWrongFromUrl() {
    var search = (global.location && global.location.search) || '';
    if (/[?&]mode=wrong(&|#|$)/.test(search) && wPending().length) {
      startRound('wrong');
      return true;
    }
    return false;
  }

  function init() {
    loadSettings();
    buildSpecGrid();
    bindHome();
    updateWrongSub();
    updateDiffUI();
    updateSoundBtn();
    updatePyBtn();
    /* 语音列表是异步加载的，到了再挑中文语音 */
    try {
      if ('speechSynthesis' in global && global.speechSynthesis.addEventListener) {
        global.speechSynthesis.addEventListener('voiceschanged', function () {
          ttsVoice = pickVoice();
        });
      }
    } catch (e) { /* 忽略 */ }
    if (!startWrongFromUrl()) showScreen('home');
  }

  if (typeof document !== 'undefined' && document) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  /* node 测试用：不碰 DOM 的部分也导出 */
  var api = {
    TYPES: TYPES,
    TYPE_ORDER: TYPE_ORDER,
    GEO: GEO,
    GEO_ORDER: GEO_ORDER,
    genQuestion: genQuestion,
    optText: optText,
    /* 本地验证（CDP 脚本）读当前题的正确答案下标；不暴露任何用户数据 */
    correctIndex: function () {
      var q = S.queue[S.i];
      return q ? q.answer : -1;
    },
    /* 本地验证（CDP 脚本）：当前轮题面 / 当前难度 / 某题的朗读文本 */
    stems: function () {
      var out = [], i;
      for (i = 0; i < S.queue.length; i++) out.push(S.queue[i] && S.queue[i].stem);
      return out;
    },
    getDiff: function () { return DIFF; },
    /* 本地批量测试（node / CDP）用：直接设难度，不写 localStorage、不动 UI */
    setDiff: function (d) {
      if (d === 'easy' || d === 'mid' || d === 'hard') DIFF = d;
    },
    speakText: function (q) { return q ? (q.say || stemToSay(q.stem)) : ''; }
  };
  if (typeof module !== 'undefined' && module && module.exports) module.exports = api;
  global.__mathfun = api;

})(typeof window !== 'undefined' ? window : globalThis);