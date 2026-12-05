/* 自然拼读 · 字母音 / 词族 / 拼读练习 / 本单元拼读
   ---------------------------------------------------------------
   纯原生 JS（ES5：var / function / IIFE），无框架、无网络、file:// 可用。
   四个模式：
     letters  26 个字母音 + 例词，点卡片用浏览器自带 TTS 朗读
     families 选一个词族，看「c + at = cat」，点词发音、连读整族
     practice 10 题一轮：听音选词 / 看词选中文，即时对错 + 最后得分
     unit     按年级 / 学期 / 教材 / 单元筛词，把单音节词拆成 onset + rime
              练拼读；多音节和不规则词标灰，只展示「整词认读」

   动态文字一律走 textContent；界面里没有 innerHTML 拼用户内容。 */
(function () {
  'use strict';

  /* ================================================================== *
   * 一、数据（data/phonics.js 先加载；node 里直接 require 同一个文件）
   * ================================================================== */
  var DATA = (typeof window !== 'undefined' && window.PHONICS) ? window.PHONICS : null;
  if (!DATA && typeof require === 'function') {
    try { DATA = require('../data/phonics.js'); } catch (e) { DATA = null; }
  }
  if (!DATA) DATA = { letters: [], families: [] };

  var TEXTBOOKS = (typeof window !== 'undefined' && window.TEXTBOOKS) ? window.TEXTBOOKS : [];
  if (!Array.isArray(TEXTBOOKS)) TEXTBOOKS = [];

  var LETTERS = DATA.letters || [];
  var FAMILIES = DATA.families || [];
  var ALL_WORDS = [];
  var LETTER_BY_CHAR = {};

  (function () {
    var i, j, fam, item;
    for (i = 0; i < LETTERS.length; i++) LETTER_BY_CHAR[LETTERS[i].l] = LETTERS[i];
    for (i = 0; i < FAMILIES.length; i++) {
      fam = FAMILIES[i];
      for (j = 0; j < fam.words.length; j++) {
        item = fam.words[j];
        ALL_WORDS.push({ w: item.w, zh: item.zh, fam: fam.key });
      }
    }
  })();

  /* ================================================================== *
   * 二、纯函数：拼读拆分 / 随机 / 出题（node 里跑逻辑测试）
   * ================================================================== */
  function splitWord(w, key) {
    var rime = String(key == null ? '' : key).replace(/^-/, '');
    w = String(w == null ? '' : w);
    if (!rime || w.length <= rime.length) return null;
    if (w.slice(w.length - rime.length) !== rime) return null;
    return { onset: w.slice(0, w.length - rime.length), rime: rime, word: w };
  }

  /* ---------------- 教材词分类 ----------------
     只给「单音节、能拆 onset + rime」的词出拼读条；多音节词（mother、
     family、hello）一律 other，先整词认读。y 在词里按元音算（say / thirsty），
     避免把 ay 当成「辅音收尾」，也避免 thirsty 被 th 拉进双字母音。 */
  var VOWEL_CHARS = 'aeiouy';

  function isVowelChar(ch) { return VOWEL_CHARS.indexOf(ch) >= 0; }

  function lowerWord(raw) {
    return String(raw == null ? '' : raw).trim().toLowerCase();
  }

  /* 数元音组：连续元音算一组；词尾不发音的 e 先去掉再数。
     cake → 1、mother → 2、family → 3、hello → 2。
     she / he 这种 e 本身就是唯一元音的词不删，免得数成 0 组。 */
  function vowelGroups(w) {
    var s = String(w || ''), end = s.length, i, n = 0, prev = false, v, hasVowel = false;
    if (end > 2 && s.charAt(end - 1) === 'e' && !isVowelChar(s.charAt(end - 2))) {
      for (i = 0; i < end - 1; i++) {
        if (isVowelChar(s.charAt(i))) { hasVowel = true; break; }
      }
      if (hasVowel) end--;
    }
    for (i = 0; i < end; i++) {
      v = isVowelChar(s.charAt(i));
      if (v && !prev) n++;
      prev = v;
    }
    return n;
  }

  function hasDigraph(w) {
    var list = ['sh', 'ch', 'th', 'ph', 'wh', 'ck', 'ng'], i, from, at;
    for (i = 0; i < list.length; i++) {
      from = 0;
      while ((at = w.indexOf(list[i], from)) >= 0) {
        /* school 的 sch 里 ch 读 /k/，不算双字母音 */
        if (!(list[i] === 'ch' && at > 0 && w.charAt(at - 1) === 's')) return true;
        from = at + 1;
      }
    }
    return false;
  }

  /* VCe：词尾 e 不发音，前面是「单个元音 + 单个辅音」，且这个元音前面
     还有辅音（one 不算）、也不是元音连读（please 不算）。 */
  function isMagicE(w) {
    if (w.length < 4 || w.charAt(w.length - 1) !== 'e') return false;
    var v = w.charAt(w.length - 3);
    var c = w.charAt(w.length - 2);
    if (!isVowelChar(v) || v === 'y') return false;
    if (isVowelChar(c)) return false;
    if (isVowelChar(w.charAt(w.length - 4))) return false;
    return vowelGroups(w) === 1;
  }

  /* 短元音闭音节：单个元音字母 + 1~2 个辅音收尾。
     3 个字母是标准 CVC（dog / cat）；4 个字母的 bird / hand / cold / desk
     也按这一类练（单音节、能拆 onset + rime）。y/w 收尾不算
     （say / draw 是元音组合，不按 CVC 拆）。 */
  function isCvc(w) {
    if (vowelGroups(w) !== 1) return false;
    var m = /^([^aeiouy]+)([aeiou])([^aeiouy]{1,2})$/.exec(w);
    if (!m) return false;
    if (m[3].charAt(0) === 'w' || m[3].charAt(0) === 'y') return false;
    return true;
  }

  function classifyWord(raw) {
    var w = lowerWord(raw);
    if (!w || !/^[a-z]+$/.test(w)) return 'other';
    if (isMagicE(w)) return 'magice';
    if (vowelGroups(w) === 1 && hasDigraph(w)) return 'digraph';
    if (isCvc(w)) return 'cvc';
    return 'other';
  }

  function splitOnsetRime(raw) {
    var w = lowerWord(raw), i;
    for (i = 0; i < w.length; i++) {
      if (isVowelChar(w.charAt(i))) break;
    }
    if (i <= 0 || i >= w.length) return null;
    return { onset: w.slice(0, i), rime: w.slice(i), word: w };
  }

  /* 教材词 → 统一结构；以后出题、拼读条、统计都用它 */
  function unitItem(word) {
    var w = String(word && word.w != null ? word.w : '').trim();
    var cat = classifyWord(w);
    var sp = splitOnsetRime(w);
    return {
      w: w,
      zw: w.toLowerCase(),
      zh: String(word && word.zh != null ? word.zh : ''),
      ipa: String(word && word.ipa != null ? word.ipa : ''),
      cat: cat,
      onset: sp ? sp.onset : '',
      rime: sp ? sp.rime : ''
    };
  }

  /* 把一个单元的词分成 cvc / digraph / magice / other，spellable 是前三类 */
  function unitGroups(unit) {
    var groups = { cvc: [], digraph: [], magice: [], other: [], spellable: [] };
    var words = (unit && unit.words) ? unit.words : [];
    var seen = {}, i, it, key;
    for (i = 0; i < words.length; i++) {
      it = unitItem(words[i]);
      if (!it.w) continue;
      groups[it.cat].push(it);
      if (it.cat === 'other') continue;
      key = it.zw + '|' + it.zh;
      if (seen[key]) continue;
      seen[key] = 1;
      groups.spellable.push(it);
    }
    return groups;
  }

  /* 全站教材里的可拼读词：单元词太少时给选项凑数，仍然不碰 other 词 */
  var GLOBAL_SPELLABLE = [];
  (function () {
    var seen = {}, i, j, k, book, groups, it;
    for (i = 0; i < TEXTBOOKS.length; i++) {
      book = TEXTBOOKS[i];
      if (!book || !book.units) continue;
      for (j = 0; j < book.units.length; j++) {
        groups = unitGroups(book.units[j]).spellable;
        for (k = 0; k < groups.length; k++) {
          it = groups[k];
          if (seen[it.zw]) continue;
          seen[it.zw] = 1;
          GLOBAL_SPELLABLE.push(it);
        }
      }
    }
  })();

  /* 全站教材里的整词认读词：某单元 other 词不足 3 个时补选项。
     CVC / 双字母音 / 魔法 e 的词永远不会进来。 */
  var GLOBAL_OTHER = [];
  (function () {
    var seen = {}, i, j, k, book, list, it;
    for (i = 0; i < TEXTBOOKS.length; i++) {
      book = TEXTBOOKS[i];
      if (!book || !book.units) continue;
      for (j = 0; j < book.units.length; j++) {
        list = unitGroups(book.units[j]).other;
        for (k = 0; k < list.length; k++) {
          it = list[k];
          if (seen[it.zw]) continue;
          seen[it.zw] = 1;
          GLOBAL_OTHER.push(it);
        }
      }
    }
  })();

  function shuffle(list, rnd) {
    var a = list.slice();
    var rand = typeof rnd === 'function' ? rnd : Math.random;
    var i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(rand() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function optionValue(item, field) {
    return field === 'w' ? item.w : item.zh;
  }

  /* 生成包含正确项、互不重复的 count 个选项。
     preferSameFam：先挑同词族的词（听音选词时更像"只换声母"）。 */
  function buildOptions(correct, field, count, rnd, preferSameFam) {
    var rand = typeof rnd === 'function' ? rnd : Math.random;
    var seen = {}, candidates = [], i, v;
    seen[optionValue(correct, field)] = 1;

    if (preferSameFam) {
      for (i = 0; i < ALL_WORDS.length; i++) {
        if (ALL_WORDS[i].fam !== correct.fam) continue;
        v = optionValue(ALL_WORDS[i], field);
        if (seen[v]) continue;
        seen[v] = 1;
        candidates.push(ALL_WORDS[i]);
      }
    }
    for (i = 0; i < ALL_WORDS.length; i++) {
      v = optionValue(ALL_WORDS[i], field);
      if (seen[v]) continue;
      seen[v] = 1;
      candidates.push(ALL_WORDS[i]);
    }

    candidates = shuffle(candidates, rand);
    var out = [correct];
    for (i = 0; i < candidates.length && out.length < count; i++) out.push(candidates[i]);
    return shuffle(out, rand);
  }

  function answerIndex(q) {
    var field = q.type === 'listen' ? 'w' : 'zh';
    var v = optionValue(q.item, field);
    var i;
    for (i = 0; i < q.options.length; i++) {
      if (optionValue(q.options[i], field) === v) return i;
    }
    return -1;
  }

  /* allowListen 为 false（浏览器没有语音）时只出「看词选中文」。
     一轮里听音题和中文题各占一半，顺序打乱。 */
  function makeRound(n, rnd, allowListen) {
    var rand = typeof rnd === 'function' ? rnd : Math.random;
    var pool = shuffle(ALL_WORDS, rand);
    var types = [], i, q, field;
    var listenCount = allowListen === false ? 0 : Math.floor(n / 2);
    for (i = 0; i < listenCount; i++) types.push('listen');
    for (i = listenCount; i < n; i++) types.push('meaning');
    types = shuffle(types, rand);
    if (pool.length < n) n = pool.length;

    var out = [];
    for (i = 0; i < n; i++) {
      q = { id: i, type: types[i], item: pool[i] };
      field = q.type === 'listen' ? 'w' : 'zh';
      q.options = buildOptions(q.item, field, 3, rand, true);
      out.push(q);
    }
    return out;
  }

  /* 先在同单元的可拼读词里找干扰项，不够再用全站可拼读词补齐；
     other 词永远不进选项。 */
  function buildOptionsFromPools(correct, field, count, rnd, firstPool, secondPool) {
    var rand = typeof rnd === 'function' ? rnd : Math.random;
    var seen = {}, out = [correct], i, v, list, p;
    var passes = [firstPool || [], secondPool || []];
    seen[optionValue(correct, field)] = 1;
    for (p = 0; p < passes.length && out.length < count; p++) {
      list = shuffle(passes[p], rand);
      for (i = 0; i < list.length && out.length < count; i++) {
        v = optionValue(list[i], field);
        if (seen[v]) continue;
        seen[v] = 1;
        out.push(list[i]);
      }
    }
    return shuffle(out, rand);
  }

  /* 本单元练习：只从 cvc / digraph / magice 出题，固定 n 题（词少就轮着来），
     题型和「拼读练习」一致（听音选词 + 看词选中文）。 */
  function makeUnitRound(unit, n, rnd, allowListen) {
    var rand = typeof rnd === 'function' ? rnd : Math.random;
    var spell = unitGroups(unit).spellable;
    var total = parseInt(n, 10);
    if (!(total > 0)) total = 10;
    if (!spell.length) return [];

    var order = shuffle(spell, rand);
    var types = [], i, listenCount, q, item, field;
    listenCount = allowListen === false ? 0 : Math.floor(total / 2);
    for (i = 0; i < listenCount; i++) types.push('listen');
    for (i = listenCount; i < total; i++) types.push('meaning');
    types = shuffle(types, rand);

    var out = [];
    for (i = 0; i < total; i++) {
      item = order[i % order.length];
      q = { id: i, type: types[i], item: item };
      field = q.type === 'listen' ? 'w' : 'zh';
      q.options = buildOptionsFromPools(item, field, 3, rand, spell, GLOBAL_SPELLABLE);
      out.push(q);
    }
    return out;
  }

  /* 本单元「整词认读」：只从 other 词出题，不拆拼读。
     题量固定 n（词不够就轮换）；题型一半听音选词、一半看词选中文，
     没有语音时全部看词选中文。选项优先用同单元 other 词，不足 3 个
     再用全站 other 词补齐，CVC / 双字母音 / 魔法 e 的词不进选项。 */
  function makeSightRound(unit, n, rnd, allowListen) {
    var rand = typeof rnd === 'function' ? rnd : Math.random;
    var pool = unitGroups(unit).other;
    var total = parseInt(n, 10);
    if (!(total > 0)) total = 10;
    if (!pool.length) return [];

    var order = shuffle(pool, rand);
    var types = [], i, listenCount, q, item, field;
    listenCount = allowListen === false ? 0 : Math.floor(total / 2);
    for (i = 0; i < listenCount; i++) types.push('listen');
    for (i = listenCount; i < total; i++) types.push('meaning');
    types = shuffle(types, rand);

    var out = [];
    for (i = 0; i < total; i++) {
      item = order[i % order.length];
      q = { id: i, type: types[i], item: item };
      field = q.type === 'listen' ? 'w' : 'zh';
      q.options = buildOptionsFromPools(item, field, 3, rand, pool, GLOBAL_OTHER);
      out.push(q);
    }
    return out;
  }

  /* ---------------- 年级 / 学期 / 教材 ----------------
     老数据没有 grade/term 时按 1 / 上 处理；没有书时返回空数组，
     由界面给出「换一个年级或学期」的提示，不报错。 */
  var GRADE_NAMES = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
  var TERM_NAMES = { '上': '上册', '下': '下册' };

  function gradeOf(book) {
    var g = parseInt(book && book.grade, 10);
    return (g >= 1 && g <= 6) ? g : 1;
  }

  function termOf(book) {
    return String((book && book.term) || '').charAt(0) === '下' ? '下' : '上';
  }

  function gradeName(g) { return GRADE_NAMES[g] || (g + ' 年级'); }
  function termName(t) { return TERM_NAMES[t] || (t + '册'); }

  function filterBooks(list, grade, term) {
    var g = parseInt(grade, 10), t, out = [], i, b;
    if (!(g >= 1 && g <= 6)) g = 1;
    t = String(term == null ? '' : term).charAt(0) === '下' ? '下' : '上';
    list = list || [];
    for (i = 0; i < list.length; i++) {
      b = list[i];
      if (!b || b.bank) continue;
      if (gradeOf(b) === g && termOf(b) === t) out.push(b);
    }
    return out;
  }

  /* URL 查询串：?tab=unit&grade=1&term=上&book=hj-sz-1a&unit=5
     term 只有「上 / 下」，直接写中文，和分享出去的链接长得一样。 */
  function urlQuery(tab, grade, term, bookId, unitNo) {
    var q = 'tab=' + encodeURIComponent(tab || 'letters');
    if (grade) {
      q += '&grade=' + encodeURIComponent(String(grade));
      q += '&term=' + (term === '下' ? '下' : '上');
      if (bookId) q += '&book=' + encodeURIComponent(bookId);
      if (unitNo) q += '&unit=' + encodeURIComponent(String(unitNo));
    }
    return q;
  }

  /* ================================================================== *
   * 三、TTS：浏览器自带 speechSynthesis（en-US），没有就只给文字提示
   * ================================================================== */
  var synth = (typeof window !== 'undefined') ? window.speechSynthesis : null;
  var Utter = (typeof window !== 'undefined') ? window.SpeechSynthesisUtterance : null;
  var voiceCache = [];
  var seqToken = 0;
  var seqTimer = null;

  function ttsSupported() {
    return !!(synth && typeof Utter === 'function');
  }

  function loadVoices() {
    if (!ttsSupported()) return [];
    try {
      var v = synth.getVoices() || [];
      if (v.length) voiceCache = v;
    } catch (e) { /* 有的浏览器第一次拿不到，等 voiceschanged */ }
    return voiceCache;
  }

  function pickVoice() {
    var list = loadVoices(), i, v, lang, exact = null, same = null;
    for (i = 0; i < list.length; i++) {
      v = list[i];
      lang = String(v.lang || '').replace(/_/g, '-').toLowerCase();
      if (!exact && lang === 'en-us') exact = v;
      if (!same && lang.split('-')[0] === 'en') same = v;
    }
    return exact || same || null;
  }

  function bindVoices() {
    if (!ttsSupported()) return;
    try {
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', function () { loadVoices(); refreshTTSNote(); });
      } else {
        synth.onvoiceschanged = function () { loadVoices(); refreshTTSNote(); };
      }
    } catch (e) { /* 不影响使用 */ }
    loadVoices();
  }

  function speakText(text, done) {
    if (!ttsSupported()) { if (done) done(false); return; }
    var called = false;
    function fin(ok) {
      if (called) return;
      called = true;
      if (done) done(ok);
    }
    try {
      synth.cancel();
      var u = new Utter(String(text));
      u.lang = 'en-US';
      var v = pickVoice();
      if (v) u.voice = v;
      u.rate = 0.85;
      u.pitch = 1;
      u.volume = 1;
      u.onend = function () { fin(true); };
      u.onerror = function () { fin(false); };
      synth.speak(u);
      /* 个别浏览器不触发 onend，留一个兜底，免得连读卡住 */
      setTimeout(function () { fin(true); }, Math.max(2600, String(text).length * 380));
    } catch (e) { fin(false); }
  }

  function stopReading() {
    seqToken++;
    if (seqTimer) { clearTimeout(seqTimer); seqTimer = null; }
    if (ttsSupported()) {
      try { synth.cancel(); } catch (e) { /* ignore */ }
    }
  }

  function speakOne(text) {
    stopReading();
    speakText(text);
  }

  function speakSeq(texts) {
    stopReading();
    if (!ttsSupported() || !texts.length) return;
    var token = seqToken;
    var i = 0;
    function next() {
      if (token !== seqToken) return;
      if (i >= texts.length) return;
      var text = texts[i++];
      speakText(text, function () {
        if (token !== seqToken) return;
        seqTimer = setTimeout(next, 260);
      });
    }
    next();
  }

  /* ================================================================== *
   * 四、DOM 小工具
   * ================================================================== */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function clearNode(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function closest(node, sel) {
    while (node && node.nodeType === 1) {
      var fn = node.matches || node.msMatchesSelector || node.webkitMatchesSelector;
      if (fn && fn.call(node, sel)) return node;
      node = node.parentNode;
    }
    return null;
  }
  function setHidden(node, hidden) {
    if (!node) return;
    if (hidden) node.setAttribute('hidden', 'hidden');
    else node.removeAttribute('hidden');
  }

  /* ================================================================== *
   * 五、状态
   * ================================================================== */
  var mode = 'letters';
  var letterList = LETTERS.slice();
  var letterOrder = 'az';
  var familyIndex = 0;
  var familyWordIndex = 0;
  var P = {
    items: [],
    idx: 0,
    correct: 0,
    answered: false,
    mistakes: [],
    finished: false,
    unit: null,
    drill: ''            /* '' 普通拼读 / 'sight' 整词认读 */
  };

  /* 本单元拼读：当前选中的年级 / 学期 / 教材 / 单元 */
  var U = {
    grade: 1,
    term: '上',
    bookId: '',
    unitNo: 0
  };
  var suppressURL = true;
  var startDrill = '';   /* ?drill=sight 时刷新直接回到整词认读 */

  /* ================================================================== *
   * 六、顶部状态 / 语音提示
   * ================================================================== */
  function practiceLabel() {
    if (P.drill === 'sight') return '整词认读 · ';
    if (P.unit) return '本单元 · ';
    return '';
  }

  function updateStatus() {
    var status = $('status');
    if (!status) return;
    if (mode === 'letters') {
      status.textContent = LETTERS.length + ' 个字母音 · 点卡片听发音';
    } else if (mode === 'families') {
      var fam = FAMILIES[familyIndex];
      status.textContent = fam ? (fam.key + ' · ' + fam.words.length + ' 个词 · 共 ' + FAMILIES.length + ' 族')
        : '词族';
    } else if (mode === 'unit') {
      var book = currentBook(), unit = currentUnit();
      if (!TEXTBOOKS.length) {
        status.textContent = '教材数据没加载 · 见页面提示';
      } else if (!book) {
        status.textContent = '这个年级 / 学期没有教材数据';
      } else if (!unit) {
        status.textContent = '这本教材没有单元数据';
      } else {
        var g = unitGroups(unit);
        status.textContent = '第 ' + unit.no + ' 单元 · 可拼读 ' + g.spellable.length +
          ' 个 · 整词认读 ' + g.other.length + ' 个';
      }
    } else if (P.finished) {
      status.textContent = practiceLabel() + '本轮结束 · 答对 ' + P.correct + ' / ' + P.items.length;
    } else if (P.items.length) {
      status.textContent = practiceLabel() + '第 ' + (P.idx + 1) + ' / ' + P.items.length +
        ' 题 · 答对 ' + P.correct;
    } else {
      status.textContent = '10 题一轮 · 听音选词 / 看词选中文';
    }
  }

  function refreshTTSNote() {
    var note = $('ttsNote');
    var intro = $('practiceIntroText');
    if (!note) return;
    if (!ttsSupported()) {
      note.textContent = '这个浏览器不支持语音（speechSynthesis）：卡片、词表和练习还能用，发音请家长带着读。';
      if (intro) intro.textContent = '10 题一轮。这个浏览器没有语音，本轮只出「看词选中文」；答完给分数，错词记下来。';
      return;
    }
    note.textContent = voiceCache.length ? '点卡片或「读一遍」听发音（en-US）。' : '语音准备中：第一次点可能没声音，再点一次。';
    if (intro) intro.textContent = '10 题一轮，听音选词和看词选中文混着出。答完给分数，错词会自动记下来。';
  }

  function syncTTSButtons() {
    var ok = ttsSupported();
    var nodes = document.querySelectorAll('[data-tts]'), i;
    for (i = 0; i < nodes.length; i++) nodes[i].disabled = !ok;
    var stop = $('readStop');
    if (stop) stop.disabled = !ok;
  }

  /* ================================================================== *
   * 七、字母音
   * ================================================================== */
  function renderLetters() {
    var host = $('letterGrid');
    if (!host) return;
    clearNode(host);
    var i, item, card, top, ex;
    for (i = 0; i < letterList.length; i++) {
      item = letterList[i];
      card = el('button', 'letter-card');
      card.type = 'button';
      card.setAttribute('data-letter', item.l);
      card.setAttribute('aria-label', '字母 ' + item.l + '，发音 ' + item.sound +
        '，例词 ' + item.ex + '，' + item.zh);

      top = el('span', 'lc-top');
      top.appendChild(el('span', 'lc-up', item.l.toUpperCase()));
      top.appendChild(el('span', 'lc-low', item.l));
      card.appendChild(top);

      card.appendChild(el('span', 'lc-sound', item.sound));

      ex = el('span', 'lc-ex');
      ex.appendChild(el('span', 'lc-word', item.ex));
      ex.appendChild(el('span', 'lc-zh', item.zh));
      card.appendChild(ex);

      host.appendChild(card);
    }
    var count = $('letterCount');
    if (count) count.textContent = letterList.length + ' 个字母';
  }

  function speakLetter(letter) {
    var item = LETTER_BY_CHAR[letter];
    if (!item) return;
    if (!ttsSupported()) {
      var status = $('status');
      if (status) status.textContent = '这个浏览器没有语音：音标 ' + item.sound + '，跟家长读 ' + item.ex + '（' + item.zh + '）';
      return;
    }
    speakOne(item.l + ', ' + item.ex);
  }

  function setLetterOrder(order) {
    letterOrder = order === 'shuffle' ? 'shuffle' : 'az';
    letterList = letterOrder === 'shuffle' ? shuffle(LETTERS) : LETTERS.slice();
    var btns = document.querySelectorAll('#letterOrder [data-order]'), i, on;
    for (i = 0; i < btns.length; i++) {
      on = btns[i].getAttribute('data-order') === letterOrder;
      if (on) btns[i].className = 'on'; else btns[i].className = '';
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    renderLetters();
  }

  function letterTexts() {
    var out = [], i;
    for (i = 0; i < letterList.length; i++) out.push(letterList[i].l + ', ' + letterList[i].ex);
    return out;
  }

  /* ================================================================== *
   * 八、词族
   * ================================================================== */
  function renderFamilyChips() {
    var host = $('familyChips');
    if (!host) return;
    clearNode(host);
    var i, b;
    for (i = 0; i < FAMILIES.length; i++) {
      b = el('button', 'family-chip', FAMILIES[i].key);
      b.type = 'button';
      b.setAttribute('data-i', String(i));
      b.setAttribute('aria-pressed', 'false');
      host.appendChild(b);
    }
  }

  function syncFamilyChips() {
    var btns = document.querySelectorAll('#familyChips [data-i]'), i, on;
    for (i = 0; i < btns.length; i++) {
      on = parseInt(btns[i].getAttribute('data-i'), 10) === familyIndex;
      if (on) btns[i].className = 'family-chip on';
      else btns[i].className = 'family-chip';
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function currentFamily() {
    return FAMILIES[familyIndex] || null;
  }

  function currentFamilyWord() {
    var fam = currentFamily();
    if (!fam) return null;
    if (familyWordIndex >= fam.words.length) familyWordIndex = 0;
    return fam.words[familyWordIndex];
  }

  function renderFamily() {
    var fam = currentFamily();
    if (!fam) return;
    var title = $('familyTitle');
    if (title) title.textContent = '词族 ' + fam.key + '（' + fam.words.length + ' 个词）';

    var item = currentFamilyWord();
    var bar = $('blendBar');
    if (bar && item) {
      clearNode(bar);
      var sp = splitWord(item.w, fam.key);
      var btn = el('button', 'blend');
      btn.type = 'button';
      btn.setAttribute('data-w', item.w);
      btn.setAttribute('aria-label',
        sp ? ('拼读：' + sp.onset + ' 加 ' + sp.rime + ' 等于 ' + item.w + '，点击朗读')
          : ('单词 ' + item.w + '，点击朗读'));
      if (sp) {
        btn.appendChild(el('span', 'blend-part', sp.onset));
        btn.appendChild(el('span', 'blend-op', '+'));
        btn.appendChild(el('span', 'blend-part', sp.rime));
        btn.appendChild(el('span', 'blend-op', '='));
      }
      btn.appendChild(el('span', 'blend-word', item.w));
      btn.appendChild(el('span', 'blend-zh', item.zh));
      bar.appendChild(btn);
    }

    var host = $('familyWords');
    if (host) {
      clearNode(host);
      var i, w, wb;
      for (i = 0; i < fam.words.length; i++) {
        w = fam.words[i];
        wb = el('button', 'word-card');
        wb.type = 'button';
        wb.setAttribute('data-i', String(i));
        wb.appendChild(el('span', 'wc-word', w.w));
        wb.appendChild(el('span', 'wc-zh', w.zh));
        if (i === familyWordIndex) wb.className += ' on';
        host.appendChild(wb);
      }
    }
    syncFamilyChips();
    updateStatus();
  }

  function selectFamily(i) {
    if (i < 0 || i >= FAMILIES.length) return;
    familyIndex = i;
    familyWordIndex = 0;
    renderFamily();
    var fam = currentFamily();
    if (fam && ttsSupported()) speakOne(fam.words[0].w);
  }

  function selectFamilyWord(i) {
    var fam = currentFamily();
    if (!fam || i < 0 || i >= fam.words.length) return;
    familyWordIndex = i;
    renderFamily();
    if (ttsSupported()) speakOne(fam.words[i].w);
  }

  function readFamily() {
    var fam = currentFamily();
    if (!fam) return;
    var texts = [], i;
    for (i = 0; i < fam.words.length; i++) texts.push(fam.words[i].w);
    speakSeq(texts);
  }

  /* ================================================================== *
   * 九、本单元拼读（按教材单元挑词）
   * ================================================================== */
  var CAT_META = {
    cvc: { label: 'CVC 拼读', hint: '单音节 · 辅音收尾' },
    digraph: { label: '双字母音', hint: 'sh / ch / th / ph / wh / ck / ng' },
    magice: { label: '魔法 e', hint: '词尾 e 不发音' },
    other: { label: '整词认读', hint: '先记住整个词，不拆；可练整词认读' }
  };
  var CAT_ORDER = ['cvc', 'digraph', 'magice', 'other'];

  function findBookById(id) {
    var i;
    for (i = 0; i < TEXTBOOKS.length; i++) {
      if (TEXTBOOKS[i] && TEXTBOOKS[i].id === id) return TEXTBOOKS[i];
    }
    return null;
  }

  function booksInScope() { return filterBooks(TEXTBOOKS, U.grade, U.term); }

  function currentBook() {
    var books = booksInScope(), i;
    for (i = 0; i < books.length; i++) {
      if (books[i].id === U.bookId) return books[i];
    }
    return books.length ? books[0] : null;
  }

  function currentUnit() {
    var book = currentBook(), units = (book && book.units) ? book.units : [], i;
    for (i = 0; i < units.length; i++) {
      if (units[i] && units[i].no === U.unitNo) return units[i];
    }
    return units.length ? units[0] : null;
  }

  function fillSelectOptions(sel, items, value) {
    var i, o;
    if (!sel) return;
    clearNode(sel);
    for (i = 0; i < items.length; i++) {
      o = document.createElement('option');
      o.value = String(items[i].value);
      o.textContent = items[i].text;
      sel.appendChild(o);
    }
    if (value != null) sel.value = String(value);
  }

  function fillGradeOptions() {
    var items = [], i;
    for (i = 1; i <= 6; i++) items.push({ value: i, text: gradeName(i) });
    fillSelectOptions($('phGrade'), items, U.grade);
  }

  function fillTermOptions() {
    fillSelectOptions($('phTerm'), [
      { value: '上', text: termName('上') },
      { value: '下', text: termName('下') }
    ], U.term);
  }

  /* 按 group 分组（学校教材 / 我的词表），避免混在一起选错；
     这个年级 / 学期一本书都没有时，下拉置空并禁用。 */
  function fillBookOptions() {
    var sel = $('phBook'), books = booksInScope(), i, o, holder = null, lastGroup = null, found = false;
    if (!sel) return;
    clearNode(sel);
    if (!books.length) {
      U.bookId = '';
      U.unitNo = 0;
      o = document.createElement('option');
      o.value = '';
      o.textContent = '（这个年级 / 学期没有教材）';
      sel.appendChild(o);
      sel.disabled = true;
      return;
    }
    for (i = 0; i < books.length; i++) {
      var group = books[i].group || books[i].publisher || '教材';
      if (group !== lastGroup) {
        holder = document.createElement('optgroup');
        holder.label = group;
        sel.appendChild(holder);
        lastGroup = group;
      }
      o = document.createElement('option');
      o.value = books[i].id;
      o.textContent = books[i].name || books[i].id;
      holder.appendChild(o);
      if (books[i].id === U.bookId) found = true;
    }
    if (!found) U.bookId = books[0].id;
    sel.disabled = false;
    sel.value = U.bookId;
  }

  function fillUnitOptions() {
    var sel = $('phUnit'), book = currentBook(), units = (book && book.units) ? book.units : [];
    var items = [], i, found = false, o;
    if (!sel) return;
    clearNode(sel);
    if (!units.length) {
      U.unitNo = 0;
      o = document.createElement('option');
      o.value = '';
      o.textContent = '（没有单元）';
      sel.appendChild(o);
      sel.disabled = true;
      return;
    }
    for (i = 0; i < units.length; i++) {
      items.push({
        value: units[i].no,
        text: '第 ' + units[i].no + ' 单元 · ' + (units[i].title || units[i].cn || '')
      });
      if (units[i].no === U.unitNo) found = true;
    }
    if (!found) U.unitNo = units[0].no;
    fillSelectOptions(sel, items, U.unitNo);
    sel.disabled = false;
  }

  function addStat(host, cls, n, label) {
    var s = el('span', 'ph-stat' + (cls ? ' ' + cls : ''));
    s.appendChild(el('b', '', String(n)));
    s.appendChild(document.createTextNode(' ' + label));
    host.appendChild(s);
  }

  function renderUnitStats(groups) {
    var host = $('phStats');
    if (!host) return;
    clearNode(host);
    addStat(host, 'all', groups.spellable.length, '可拼读');
    addStat(host, 'cvc', groups.cvc.length, 'CVC');
    addStat(host, 'digraph', groups.digraph.length, '双字母音');
    addStat(host, 'magice', groups.magice.length, '魔法 e');
    addStat(host, 'other', groups.other.length, '整词认读');
  }

  function buildBlendCard(it) {
    var card = el('div', 'ph-card ' + it.cat);
    var btn = el('button', 'ph-blend');
    var say;
    btn.type = 'button';
    btn.setAttribute('data-w', it.w);
    if (it.onset && it.rime) {
      btn.setAttribute('aria-label', '拼读 ' + it.onset + ' 加 ' + it.rime + ' 等于 ' +
        it.w + '（' + it.zh + '），点击朗读');
      btn.appendChild(el('span', 'ph-part', it.onset));
      btn.appendChild(el('span', 'ph-op', '+'));
      btn.appendChild(el('span', 'ph-part', it.rime));
      btn.appendChild(el('span', 'ph-op', '='));
      btn.appendChild(el('span', 'ph-word', it.w));
    } else {
      btn.setAttribute('aria-label', '朗读单词 ' + it.w + '（' + it.zh + '）');
      btn.appendChild(el('span', 'ph-word', it.w));
    }
    say = el('span', 'ph-say', '🔊');
    say.setAttribute('aria-hidden', 'true');
    btn.appendChild(say);
    card.appendChild(btn);
    card.appendChild(el('span', 'ph-zh', it.zh));
    if (it.ipa) card.appendChild(el('span', 'ph-ipa', '/' + it.ipa + '/'));
    return card;
  }

  /* other 词只展示、不拆拼读；小「认读」标记说明它能进整词认读练习 */
  function buildOtherCard(it) {
    var card = el('div', 'ph-card other');
    card.setAttribute('data-sight', '1');
    card.appendChild(el('span', 'ph-word', it.w));
    card.appendChild(el('span', 'ph-zh', it.zh));
    if (it.ipa) card.appendChild(el('span', 'ph-ipa', '/' + it.ipa + '/'));
    card.appendChild(el('span', 'ph-tag sight', '认读'));
    return card;
  }

  function renderUnitWords(groups) {
    var host = $('phWords');
    if (!host) return;
    clearNode(host);
    var i, j, cat, list, box, grid, title;
    for (i = 0; i < CAT_ORDER.length; i++) {
      cat = CAT_ORDER[i];
      list = groups[cat];
      if (!list.length) continue;
      box = el('div', 'ph-group ' + cat);
      title = el('h3', 'ph-group-title');
      title.appendChild(el('span', 'ph-group-name', CAT_META[cat].label));
      title.appendChild(el('span', 'ph-group-count', list.length + ' 个'));
      title.appendChild(el('span', 'ph-group-hint', CAT_META[cat].hint));
      box.appendChild(title);
      grid = el('div', 'ph-grid');
      for (j = 0; j < list.length; j++) {
        grid.appendChild(cat === 'other' ? buildOtherCard(list[j]) : buildBlendCard(list[j]));
      }
      box.appendChild(grid);
      host.appendChild(box);
    }
    if (!host.firstChild) {
      host.appendChild(el('p', 'hint', '这个单元还没有词。换一个单元，或检查 data/textbook.js。'));
    }
  }

  function renderUnit(flash) {
    var note = $('phNote'), start = $('phStart');
    var sight = $('phSight'), sightHint = $('phSightHint');
    var book = currentBook(), unit = currentUnit();
    var groups = { cvc: [], digraph: [], magice: [], other: [], spellable: [] };
    var spell;

    if (note) note.textContent = '';
    if (start) start.disabled = true;
    if (sight) {
      sight.disabled = true;
      sight.textContent = '练整词认读（0）';
    }
    if (sightHint) sightHint.textContent = '';
    renderUnitStats(groups);
    renderUnitWords(groups);

    if (!TEXTBOOKS.length) {
      if (note) note.textContent = '教材数据没加载出来：请确认 data/textbook.js 和页面在同一目录结构里。';
      updateStatus();
      return;
    }
    if (!book) {
      if (note) note.textContent = '这个年级 / 学期还没有教材数据，换一个年级或学期试试。';
      updateStatus();
      return;
    }
    if (!unit) {
      if (note) note.textContent = '这本教材还没有单元数据。';
      updateStatus();
      return;
    }

    groups = unitGroups(unit);
    spell = groups.spellable.length;
    renderUnitStats(groups);
    renderUnitWords(groups);
    if (start) start.disabled = spell === 0;
    if (sight) {
      sight.textContent = '练整词认读（' + groups.other.length + '）';
      sight.disabled = groups.other.length < 3;
    }
    if (sightHint) {
      sightHint.textContent = groups.other.length < 3
        ? '这个单元没有整词认读的词，先练拼读或换单元'
        : '';
    }
    if (note) {
      note.textContent = '第 ' + unit.no + ' 单元 · ' + (unit.title || '') +
        (unit.cn ? '（' + unit.cn + '）' : '') +
        ' 共 ' + ((unit.words && unit.words.length) || 0) + ' 个词：可拼读 ' + spell +
        ' 个、整词认读 ' + groups.other.length + ' 个。' +
        (spell ? '' : ' 这个单元没有可拼读的词，先整词认读；换一个单元试试。') +
        (flash ? ' 已刷新。' : '');
    }
    updateStatus();
  }

  function startUnitPractice() {
    var unit = currentUnit();
    if (unit) startPracticeFor(unit);
  }

  function readUnit() {
    var unit = currentUnit();
    if (!unit) return;
    var spell = unitGroups(unit).spellable, texts = [], i;
    for (i = 0; i < spell.length; i++) texts.push(spell[i].w);
    if (texts.length) {
      speakSeq(texts);
    } else {
      var status = $('status');
      if (status) status.textContent = '这个单元没有可拼读的词，先整词认读。';
    }
  }

  /* ---------------- URL ----------------
     ?tab=unit&grade=1&term=上&book=hj-sz-1a&unit=5
     刷新 / 分享都能还原；file:// 下 history 不让学生改地址就安静跳过。 */
  function queryValue(name) {
    var s = (typeof location !== 'undefined' && location.search) ? location.search : '';
    var parts, i, eq, k, v;
    s = s.replace(/^\?/, '');
    if (!s) return '';
    parts = s.split('&');
    for (i = 0; i < parts.length; i++) {
      eq = parts[i].indexOf('=');
      if (eq < 0) continue;
      k = parts[i].slice(0, eq);
      if (k !== name) continue;
      v = parts[i].slice(eq + 1);
      try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { /* 保留原样 */ }
      return v;
    }
    return '';
  }

  function readURLState() {
    var tab = queryValue('tab');
    var grade = parseInt(queryValue('grade'), 10);
    var term = queryValue('term');
    var bookId = queryValue('book');
    var unitNo = parseInt(queryValue('unit'), 10);
    var book;

    startDrill = queryValue('drill') === 'sight' ? 'sight' : '';
    if (grade >= 1 && grade <= 6) U.grade = grade;
    if (term) U.term = term.charAt(0) === '下' ? '下' : '上';
    if (bookId) {
      book = findBookById(bookId);
      if (book) {
        U.grade = gradeOf(book);
        U.term = termOf(book);
        U.bookId = book.id;
      }
    }
    if (unitNo > 0) U.unitNo = unitNo;
    return (tab === 'letters' || tab === 'families' || tab === 'practice' || tab === 'unit') ? tab : '';
  }

  function writeURL() {
    if (suppressURL) return;
    if (typeof location === 'undefined' || typeof history === 'undefined' ||
      typeof history.replaceState !== 'function') return;
    var q = TEXTBOOKS.length ? urlQuery(mode, U.grade, U.term, U.bookId, U.unitNo) : ('tab=' + mode);
    /* 整词认读练习期间带上 drill=sight，刷新能直接回到这一轮 */
    if (P.drill === 'sight') q += '&drill=sight';
    try {
      history.replaceState(null, '', '?' + q + (location.hash || ''));
    } catch (e) { /* 个别 file:// 环境不允许改地址，不影响使用 */ }
  }

  function bindUnitControls() {
    var grade = $('phGrade'), term = $('phTerm'), book = $('phBook'), unit = $('phUnit');
    var refresh = $('phRefresh'), start = $('phStart');

    if (grade) grade.addEventListener('change', function () {
      var g = parseInt(grade.value, 10);
      U.grade = (g >= 1 && g <= 6) ? g : 1;
      U.bookId = '';
      U.unitNo = 0;
      fillBookOptions();
      fillUnitOptions();
      renderUnit(false);
      writeURL();
    });

    if (term) term.addEventListener('change', function () {
      U.term = term.value.charAt(0) === '下' ? '下' : '上';
      U.bookId = '';
      U.unitNo = 0;
      fillBookOptions();
      fillUnitOptions();
      renderUnit(false);
      writeURL();
    });

    if (book) book.addEventListener('change', function () {
      U.bookId = book.value;
      U.unitNo = 0;
      fillUnitOptions();
      renderUnit(false);
      writeURL();
    });

    if (unit) unit.addEventListener('change', function () {
      var n = parseInt(unit.value, 10);
      U.unitNo = (n > 0) ? n : 0;
      renderUnit(false);
      writeURL();
    });

    if (refresh) refresh.addEventListener('click', function () {
      renderUnit(true);
      writeURL();
    });

    if (start) start.addEventListener('click', startUnitPractice);
    var sight = $('phSight');
    if (sight) sight.addEventListener('click', startSightPractice);
  }

  function initUnit() {
    fillGradeOptions();
    fillTermOptions();
    fillBookOptions();
    fillUnitOptions();
    renderUnit(false);
  }

  /* ================================================================== *
   * 十、拼读练习 / 整词认读练习
   * ================================================================== */
  function beginRound(items, unit, drill) {
    P.unit = unit || null;
    P.drill = drill || '';
    P.items = items;
    P.idx = 0;
    P.correct = 0;
    P.answered = false;
    P.mistakes = [];
    P.finished = false;
    setHidden($('practiceIntro'), true);
    setHidden($('practiceResult'), true);
    setHidden($('practiceGame'), false);
    setMode('practice');
    renderQuestion();
  }

  function startPracticeFor(unit) {
    var items = unit ? makeUnitRound(unit, 10, Math.random, ttsSupported())
      : makeRound(10, Math.random, ttsSupported());
    if (!items.length) return false;
    beginRound(items, unit || null, '');
    return true;
  }

  /* 整词认读：other 词不足 3 个时按钮是禁用的，这里再兜一次 */
  function startSightPracticeFor(unit) {
    if (!unit || unitGroups(unit).other.length < 3) return false;
    var items = makeSightRound(unit, 10, Math.random, ttsSupported());
    if (!items.length) return false;
    beginRound(items, unit, 'sight');
    return true;
  }

  function startSightPractice() { startSightPracticeFor(currentUnit()); }

  function startPractice() { startPracticeFor(null); }

  function restartPractice() {
    if (P.drill === 'sight') startSightPracticeFor(P.unit);
    else startPracticeFor(P.unit);
  }

  /* 整词认读成绩页的「练拼读」：回到本单元拼读题 */
  function spellFromSight() {
    var unit = P.unit || currentUnit();
    if (!unit || !unitGroups(unit).spellable.length) return;
    startPracticeFor(unit);
  }

  /* 整词认读成绩页的「返回」：回本单元面板，清掉这一轮 */
  function backFromSight() {
    P.drill = '';
    P.unit = null;
    P.items = [];
    P.idx = 0;
    P.correct = 0;
    P.answered = false;
    P.mistakes = [];
    P.finished = false;
    setHidden($('practiceGame'), true);
    setHidden($('practiceResult'), true);
    setHidden($('practiceIntro'), false);
    setMode('unit');
  }

  function renderQuestion() {
    var q = P.items[P.idx];
    if (!q) return;
    P.answered = false;

    var prog = $('pProgress');
    if (prog) prog.textContent = '第 ' + (P.idx + 1) + ' / ' + P.items.length + ' 题';
    var score = $('pScore');
    if (score) score.textContent = '答对 ' + P.correct;

    var prompt = $('qPrompt');
    var word = $('qWord');
    var speakBtn = $('qSpeak');
    var feedback = $('qFeedback');
    var next = $('nextQ');
    if (feedback) { feedback.textContent = ''; feedback.className = 'q-feedback'; }
    if (next) setHidden(next, true);

    if (q.type === 'listen') {
      if (prompt) prompt.textContent = '听一听，选出正确的拼写';
      if (word) { setHidden(word, true); word.textContent = ''; }
      if (speakBtn) {
        setHidden(speakBtn, !ttsSupported());
        if (ttsSupported()) speakOne(q.item.w);
      }
    } else {
      if (prompt) prompt.textContent = '看单词，选出正确的中文';
      if (word) { word.textContent = q.item.w; setHidden(word, false); }
      if (speakBtn) setHidden(speakBtn, true);
    }

    var host = $('qOptions');
    if (host) {
      clearNode(host);
      var i, b, txt;
      for (i = 0; i < q.options.length; i++) {
        txt = q.type === 'listen' ? q.options[i].w : q.options[i].zh;
        b = el('button', 'option', txt);
        b.type = 'button';
        b.setAttribute('data-i', String(i));
        host.appendChild(b);
      }
    }
    updateStatus();
  }

  function recordMistake(item) {
    var i;
    for (i = 0; i < P.mistakes.length; i++) {
      if (P.mistakes[i].w === item.w) return;
    }
    P.mistakes.push({ w: item.w, zh: item.zh });

    if (typeof window === 'undefined' || !window.Mistakes || typeof window.Mistakes.add !== 'function') return;
    try {
      var list = (typeof window.Mistakes.list === 'function') ? window.Mistakes.list('word') : [];
      for (i = 0; i < list.length; i++) {
        if (list[i] && list[i].data && list[i].data.w === item.w) return;
      }
      window.Mistakes.add({ type: 'word', data: { w: item.w, zh: item.zh } });
    } catch (e) { /* 隐私模式存不了就算了 */ }
  }

  function chooseOption(idx) {
    if (P.answered) return;
    var q = P.items[P.idx];
    if (!q) return;
    P.answered = true;

    var right = answerIndex(q);
    var btns = document.querySelectorAll('#qOptions [data-i]'), i, b;
    for (i = 0; i < btns.length; i++) {
      b = btns[i];
      b.disabled = true;
      if (i === right) b.className = 'option right';
      else if (i === idx) b.className = 'option wrong';
    }

    var feedback = $('qFeedback');
    var answer = q.item.w + ' = ' + q.item.zh;
    if (idx === right) {
      P.correct++;
      if (feedback) {
        feedback.textContent = '✓ 对！' + answer;
        feedback.className = 'q-feedback ok';
      }
    } else {
      recordMistake(q.item);
      if (feedback) {
        feedback.textContent = '✗ 正确答案是 ' + answer;
        feedback.className = 'q-feedback no';
      }
      /* 整词认读答错：把正确词再读一遍，帮孩子把字形和声音对上 */
      if (P.drill === 'sight' && ttsSupported()) speakOne(q.item.w);
    }

    var score = $('pScore');
    if (score) score.textContent = '答对 ' + P.correct;

    var next = $('nextQ');
    if (next) {
      next.textContent = (P.idx === P.items.length - 1) ? '看成绩 →' : '下一题 →';
      setHidden(next, false);
      if (typeof next.focus === 'function') next.focus();
    }
    updateStatus();
  }

  function nextQuestion() {
    if (!P.answered) return;
    if (P.idx >= P.items.length - 1) {
      showResult();
      return;
    }
    P.idx++;
    renderQuestion();
  }

  function showResult() {
    if (P.finished) return;          /* 连点「看成绩」只结算一次，成绩也只记一条 */
    P.finished = true;
    setHidden($('practiceGame'), true);
    setHidden($('practiceResult'), false);

    var title = $('resultTitle');
    if (title) {
      if (P.drill === 'sight') {
        title.textContent = '整词认读 · ' + P.correct + '/' + P.items.length;
      } else {
        title.textContent = (P.unit ? '第 ' + P.unit.no + ' 单元 · ' : '') +
          '你答对了 ' + P.correct + ' / ' + P.items.length + ' 题';
      }
    }
    var stars = $('resultStars');
    if (stars) {
      stars.textContent = P.correct >= 9 ? '⭐⭐⭐ 太棒了！'
        : (P.correct >= 7 ? '⭐⭐ 很不错！' : '⭐ 再练一轮吧');
    }

    /* 成绩页出口：普通练习保留「再来一轮 / 练全部词」；
       整词认读换成「再来一轮 / 练拼读 / 返回」 */
    var sightSpell = $('sightSpell'), sightBack = $('sightBack'), allBtn = $('startAllPractice');
    if (P.drill === 'sight') {
      setHidden(allBtn, true);
      setHidden(sightSpell, false);
      setHidden(sightBack, false);
      if (sightSpell) sightSpell.disabled = !(P.unit && unitGroups(P.unit).spellable.length);
    } else {
      setHidden(sightSpell, true);
      setHidden(sightBack, true);
      setHidden(allBtn, false);
    }

    var host = $('resultWrong');
    if (host) {
      clearNode(host);
      if (!P.mistakes.length) {
        host.appendChild(el('p', 'result-perfect', '全对，一个也没错！'));
      } else {
        host.appendChild(el('h3', '', '要再看一眼的词'));
        var wrap = el('div', 'wrong-list');
        var i, b;
        for (i = 0; i < P.mistakes.length; i++) {
          b = el('button', 'word-card', P.mistakes[i].w + '  ' + P.mistakes[i].zh);
          b.type = 'button';
          b.setAttribute('data-w', P.mistakes[i].w);
          b.setAttribute('aria-label', '朗读 ' + P.mistakes[i].w + '，' + P.mistakes[i].zh);
          wrap.appendChild(b);
        }
        host.appendChild(wrap);
      }
    }

    var note = $('resultNote');
    if (note) {
      var tips = [];
      if (P.drill === 'sight') {
        tips.push('这次只练了' + (P.unit ? '第 ' + P.unit.no + ' 单元的' : '') + '整词认读词，不拆拼读。');
      } else if (P.unit) {
        tips.push('这次只练了第 ' + P.unit.no + ' 单元的可拼读词。');
      }
      if (P.mistakes.length && typeof window !== 'undefined' && window.Mistakes) {
        tips.push('错词已记进本机的错题记录（Mistakes，type: word）。点词可以再听一遍。');
      } else if (P.mistakes.length) {
        tips.push('错词只记在本页（错题本脚本没有加载），刷新就没了。');
      }
      note.textContent = tips.join(' ');
    }

    /* 10 题一轮的成绩记一条，学习周报里汇总；没加载 stats.js 就安静跳过 */
    if (window.Stats && typeof window.Stats.log === 'function') {
      try {
        window.Stats.log({ tool: 'phonics', subject: 'en', total: P.items.length, ok: P.correct });
      } catch (e) { /* 本地存储不可用不影响练习 */ }
    }
    updateStatus();
  }

  /* ================================================================== *
   * 十一、打印词族表（可选功能，A4 一页，纯文字）
   * ================================================================== */
  function buildPrintSheet() {
    var host = $('printSheet');
    if (!host) return;
    clearNode(host);
    host.appendChild(el('h2', 'print-title', '自然拼读 · 常见词族表'));
    host.appendChild(el('p', 'print-sub', '先看词族，再拼：c + at = cat。共 ' +
      FAMILIES.length + ' 个词族、' + ALL_WORDS.length + ' 个词。'));

    var grid = el('div', 'print-grid');
    var i, j, fam, box, words;
    for (i = 0; i < FAMILIES.length; i++) {
      fam = FAMILIES[i];
      box = el('div', 'print-fam');
      box.appendChild(el('b', 'print-key', fam.key));
      var list = [];
      for (j = 0; j < fam.words.length; j++) {
        list.push(fam.words[j].w + ' ' + fam.words[j].zh);
      }
      box.appendChild(el('span', 'print-words', list.join(' · ')));
      grid.appendChild(box);
    }
    host.appendChild(grid);
    host.appendChild(el('p', 'print-foot', '读法：先读声母，再读韵脚，连起来。'));
  }

  /* ================================================================== *
   * 十二、模式切换 / 读一读
   * ================================================================== */
  function setMode(next) {
    if (next !== 'letters' && next !== 'families' && next !== 'practice' && next !== 'unit') return;
    /* 从整词认读练习点到别的 tab：收掉这一轮，下次进「拼读练习」是干净的 */
    if (next !== 'practice' && P.drill === 'sight') {
      P.drill = '';
      P.unit = null;
      P.items = [];
      P.idx = 0;
      P.correct = 0;
      P.answered = false;
      P.mistakes = [];
      P.finished = false;
      setHidden($('practiceGame'), true);
      setHidden($('practiceResult'), true);
      setHidden($('practiceIntro'), false);
    }
    mode = next;
    setHidden($('modeLetters'), mode !== 'letters');
    setHidden($('modeFamilies'), mode !== 'families');
    setHidden($('modePractice'), mode !== 'practice');
    setHidden($('modeUnit'), mode !== 'unit');

    var btns = document.querySelectorAll('.modebar [data-mode]'), i, on;
    for (i = 0; i < btns.length; i++) {
      on = btns[i].getAttribute('data-mode') === mode;
      if (on) btns[i].className = 'on'; else btns[i].className = '';
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    stopReading();
    if (mode === 'families') renderFamily();
    if (mode === 'unit') renderUnit(false);
    updateStatus();
    writeURL();
  }

  function readAllCurrent() {
    if (mode === 'letters') {
      speakSeq(letterTexts());
    } else if (mode === 'families') {
      readFamily();
    } else if (mode === 'unit') {
      readUnit();
    } else if (P.items.length && P.idx < P.items.length && !P.finished) {
      speakOne(P.items[P.idx].item.w);
    }
  }

  /* ================================================================== *
   * 十三、绑定
   * ================================================================== */
  function bind() {
    var modeBtns = document.querySelectorAll('.modebar [data-mode]'), i;
    for (i = 0; i < modeBtns.length; i++) {
      (function (b) {
        b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
      })(modeBtns[i]);
    }

    var orderBtns = document.querySelectorAll('#letterOrder [data-order]');
    for (i = 0; i < orderBtns.length; i++) {
      (function (b) {
        b.addEventListener('click', function () { setLetterOrder(b.getAttribute('data-order')); });
      })(orderBtns[i]);
    }

    var letterGrid = $('letterGrid');
    if (letterGrid) {
      letterGrid.addEventListener('click', function (e) {
        var card = closest(e.target, '[data-letter]');
        if (card) speakLetter(card.getAttribute('data-letter'));
      });
    }

    var chips = $('familyChips');
    if (chips) {
      chips.addEventListener('click', function (e) {
        var b = closest(e.target, '[data-i]');
        if (b) selectFamily(parseInt(b.getAttribute('data-i'), 10));
      });
    }

    var words = $('familyWords');
    if (words) {
      words.addEventListener('click', function (e) {
        var b = closest(e.target, '[data-i]');
        if (b) selectFamilyWord(parseInt(b.getAttribute('data-i'), 10));
      });
    }

    var bar = $('blendBar');
    if (bar) {
      bar.addEventListener('click', function (e) {
        var b = closest(e.target, '[data-w]');
        if (b && ttsSupported()) speakOne(b.getAttribute('data-w'));
      });
    }

    var readFam = $('readFamily');
    if (readFam) readFam.addEventListener('click', readFamily);

    var printBtn = $('printFamilies');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        buildPrintSheet();
        window.print();
      });
    }

    var start = $('startPractice');
    if (start) start.addEventListener('click', startPractice);
    var restart = $('restartPractice');
    if (restart) restart.addEventListener('click', restartPractice);
    var startAll = $('startAllPractice');
    if (startAll) startAll.addEventListener('click', startPractice);
    var sightSpell = $('sightSpell');
    if (sightSpell) sightSpell.addEventListener('click', spellFromSight);
    var sightBack = $('sightBack');
    if (sightBack) sightBack.addEventListener('click', backFromSight);

    var phWords = $('phWords');
    if (phWords) {
      phWords.addEventListener('click', function (e) {
        var b = closest(e.target, '[data-w]');
        if (!b) return;
        var w = b.getAttribute('data-w');
        if (ttsSupported()) {
          speakOne(w);
        } else {
          var st = $('status');
          if (st) st.textContent = '这个浏览器没有语音：跟家长读 ' + w;
        }
      });
    }

    bindUnitControls();

    var opts = $('qOptions');
    if (opts) {
      opts.addEventListener('click', function (e) {
        var b = closest(e.target, '[data-i]');
        if (b) chooseOption(parseInt(b.getAttribute('data-i'), 10));
      });
    }

    var next = $('nextQ');
    if (next) next.addEventListener('click', nextQuestion);

    var qSpeak = $('qSpeak');
    if (qSpeak) {
      qSpeak.addEventListener('click', function () {
        var q = P.items[P.idx];
        if (q && ttsSupported()) speakOne(q.item.w);
      });
    }

    var resultWrong = $('resultWrong');
    if (resultWrong) {
      resultWrong.addEventListener('click', function (e) {
        var b = closest(e.target, '[data-w]');
        if (b && ttsSupported()) speakOne(b.getAttribute('data-w'));
      });
    }

    var readAll = $('readAll');
    if (readAll) readAll.addEventListener('click', readAllCurrent);
    var readStop = $('readStop');
    if (readStop) readStop.addEventListener('click', stopReading);

    bindVoices();
    refreshTTSNote();
    syncTTSButtons();
  }

  /* ================================================================== *
   * 十四、启动
   * ================================================================== */
  function boot() {
    if (!LETTERS.length || !FAMILIES.length) {
      var status = $('status');
      if (status) status.textContent = '数据没加载出来：请确认 data/phonics.js 和页面在同一目录结构里。';
      return;
    }

    var startTab = readURLState();
    fillGradeOptions();
    fillTermOptions();
    fillBookOptions();
    fillUnitOptions();

    renderLetters();
    renderFamilyChips();
    buildPrintSheet();
    bind();
    setLetterOrder('az');
    renderFamily();
    renderUnit(false);
    /* ?drill=sight：刷新直接回到整词认读；词不够就退回单元面板看提示 */
    if (startDrill === 'sight') {
      suppressURL = false;
      if (startSightPracticeFor(currentUnit())) return;
      setMode('unit');
      updateStatus();
      return;
    }
    setMode(startTab || 'letters');
    suppressURL = false;
    updateStatus();
  }

  /* node 里跑数据 / 逻辑测试：只导出纯函数和数据，不碰 DOM */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) {
      module.exports = {
        LETTERS: LETTERS,
        FAMILIES: FAMILIES,
        ALL_WORDS: ALL_WORDS,
        TEXTBOOKS: TEXTBOOKS,
        GLOBAL_SPELLABLE: GLOBAL_SPELLABLE,
        GLOBAL_OTHER: GLOBAL_OTHER,
        splitWord: splitWord,
        splitOnsetRime: splitOnsetRime,
        classifyWord: classifyWord,
        vowelGroups: vowelGroups,
        unitItem: unitItem,
        unitGroups: unitGroups,
        shuffle: shuffle,
        buildOptions: buildOptions,
        answerIndex: answerIndex,
        makeRound: makeRound,
        makeUnitRound: makeUnitRound,
        makeSightRound: makeSightRound,
        filterBooks: filterBooks,
        gradeOf: gradeOf,
        termOf: termOf,
        urlQuery: urlQuery
      };
    }
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
