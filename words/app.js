/* 英语单词卡 · 背 + 默写（纯前端，不收集数据） */
(function () {
  'use strict';
  var MM = 96 / 25.4, SVGNS = 'http://www.w3.org/2000/svg';
  var PAGE_H = 273 * MM;                    // A4 去掉上下页边
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

  var cfg = {
    words: '', mode: 'card', cols: 2, rows: 3,
    ipa: 1, pos: 1, syl: 1, zh: 1, en: 1, cn: 1,  // 卡片显示项
    hintZh: 1, hintIpa: 1, hintBlank: 1,        // 默写纸提示
    shuffle: 0, headText: '英语单词卡', footText: '',
    qdir: 'en2zh'                             // 出题方向：en2zh 看英文想中文 / zh2en 看中文想英文
  };
  var WK = 'words_wrong_v1';                  // 生词本（存本机浏览器）
  var BOOLK = ['ipa', 'pos', 'syl', 'zh', 'en', 'cn', 'hintZh', 'hintIpa', 'hintBlank', 'shuffle'];
  var NUMK = ['cols', 'rows'];

  /* 分享链接压缩：assets/share.js 提供 window.Share。
     脚本没加载、或者编解码出错时，一律退回原来的明文 words=，不能把页面弄崩。 */
  function shareCodec() {
    var s = window.Share;
    return (s && typeof s.encode === 'function' && typeof s.decode === 'function') ? s : null;
  }
  function shareEncode(text) {
    var s = shareCodec();
    if (!s) return null;
    try {
      var out = s.encode(text);
      return typeof out === 'string' ? out : null;
    } catch (e) { return null; }
  }
  function shareDecode(str) {
    var s = shareCodec();
    if (!s) return '';
    try {
      var out = s.decode(str);
      return typeof out === 'string' ? out : '';
    } catch (e) { return ''; }
  }

  function readURL() {
    var q = new URLSearchParams(location.search);
    /* 旧链接优先：?words= 是明文，直接读；新链接只有 ?w= 压缩串，解码后使用。 */
    if (q.has('words')) cfg.words = q.get('words');
    else if (q.has('w')) cfg.words = shareDecode(q.get('w'));
    if (q.has('mode')) cfg.mode = q.get('mode');
    if (q.has('qdir')) cfg.qdir = q.get('qdir');
    NUMK.forEach(function (k) { if (q.has(k)) { var v = parseInt(q.get(k), 10); if (!isNaN(v)) cfg[k] = v; } });
    BOOLK.forEach(function (k) { if (q.has(k)) cfg[k] = q.get(k) === '0' ? 0 : 1; });
    if (q.has('head')) cfg.headText = q.get('head');
    if (q.has('foot')) cfg.footText = q.get('foot');
  }
  function writeURL() {
    var q = new URLSearchParams();
    var packed = shareEncode(cfg.words);
    /* 空词表用 w= 也没问题；非空却压出空串说明编码出问题了，退回明文保住内容 */
    if (packed !== null && (packed !== '' || cfg.words === '')) q.set('w', packed);
    else q.set('words', cfg.words);            // 降级：share.js 没加载/编码出错时才写明文
    q.set('mode', cfg.mode); q.set('qdir', cfg.qdir);
    NUMK.concat(BOOLK).forEach(function (k) { q.set(k, cfg[k]); });
    q.set('head', cfg.headText); q.set('foot', cfg.footText);
    history.replaceState(null, '', location.pathname + '?' + q.toString());
  }

  /* ---------- 查词：内置示例词表 → 离线词典 → 联网补音标 ---------- */
  var netCache = {};
  function sylOf(w) {
    try { return (window.SYL_SYL && window.SYL_SYL.split(w)) || ''; } catch (e) { return ''; }
  }
  function lookup(w) {
    var k = w.toLowerCase();
    /* 教材词条优先：词典把 mum 释义成「菊花」，教材单元里的词要用课本释义 */
    var tb = (window.TextbookUI && window.TextbookUI.info) ? window.TextbookUI.info(k) : null;
    if (tb) {
      var te = (window.ENZH && window.ENZH[k]) || null;
      return Promise.resolve({
        w: w, ipa: tb.ipa || (te ? te[0] : ''), pos: tb.pos || (te && te[1]) || '',
        syl: tb.syl || sylOf(w), zh: tb.zh || (te ? te[2] : ''),
        en: tb.en || '', cn: tb.cn || '', src: 'textbook'
      });
    }
    if (window.UNIT1 && window.UNIT1[k]) {
      var u = window.UNIT1[k];
      return Promise.resolve({ w: w, ipa: u.ipa, pos: u.pos || '', syl: u.syl || sylOf(w), zh: u.zh, en: u.en, cn: u.cn, src: 'unit' });
    }
    var e = window.ENZH && window.ENZH[k];
    if (e) return Promise.resolve({ w: w, ipa: e[0], pos: e[1] || '', syl: sylOf(w), zh: e[2] || '', en: '', cn: '', src: 'dict' });
    if (netCache[k]) return Promise.resolve(netCache[k]);
    return fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(k))
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var p = (d[0].phonetics || []).filter(function (x) { return x.text; })[0];
        var o = { w: w, ipa: (p && p.text) || '', pos: '', syl: sylOf(w), zh: '', en: '', cn: '', src: 'net' };
        netCache[k] = o; return o;
      })
      .catch(function () { var o = { w: w, ipa: '', pos: '', syl: sylOf(w), zh: '', en: '', cn: '', src: 'none' }; netCache[k] = o; return o; });
  }
  function parseWords() {
    var out = [];
    cfg.words.split(/[\n,，、;；\t]+/).forEach(function (x) {
      x = x.trim().replace(/[^A-Za-z' \-]/g, '').trim();
      if (!x) return;
      /* pencil case 这种教材词组别拆开 */
      if (x.split(/\s+/).length === 2 && window.TextbookUI && window.TextbookUI.isPhrase(x)) {
        if (out.indexOf(x) < 0) out.push(x);
        return;
      }
      x.split(/\s+/).forEach(function (w) {
        if (w && out.indexOf(w) < 0) out.push(w);
      });
    });
    if (cfg.shuffle) for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  /* ---------- 生词本（本机 localStorage，不上传）---------- */
  function wrongList() { try { return JSON.parse(localStorage.getItem(WK) || '[]'); } catch (e) { return []; } }
  function setWrong(arr) { try { localStorage.setItem(WK, JSON.stringify(arr)); } catch (e) { } updateWrongUI(); }
  function addWrong(w) { var a = wrongList(); if (a.indexOf(w) < 0) { a.push(w); setWrong(a); } }
  function updateWrongUI() {
    var n = wrongList().length;
    var c = $('#wrongCount'); if (c) c.textContent = n ? ('生词本：' + n + ' 个') : '生词本：空';
  }

  /* ---------- 练习模式（抽认卡，答错自动进生词本）---------- */
  var quiz = { list: [], i: 0, right: 0, wrong: [], revealed: false };
  function startQuiz(items) {
    quiz = { list: items.slice(), i: 0, right: 0, wrong: [], revealed: false };
    drawQuiz();
  }
  function drawQuiz() {
    var stage = $('#preview'); stage.innerHTML = '';
    var box = el('div', 'quiz');
    if (!quiz.list.length) { box.appendChild(el('p', 'empty', '没有要练的词，先在上面填词表')); stage.appendChild(box); return; }

    if (quiz.i >= quiz.list.length) {                       // 一轮结束
      var done = el('div', 'qdone');
      done.appendChild(el('h2', '', '这一轮结束'));
      done.appendChild(el('p', 'qstat', '认识 ' + quiz.right + ' 个 · 生词 ' + quiz.wrong.length + ' 个'
        + (quiz.wrong.length ? '：' + quiz.wrong.join('、') : '')));
      if (quiz.wrong.length) {
        var b1 = el('button', 'btn primary', '只练这 ' + quiz.wrong.length + ' 个生词');
        b1.addEventListener('click', function () { startQuiz(quiz.wrong.map(function (w) { return { w: w }; })); });
        var b2 = el('button', 'btn', '把生词做成默写纸');
        b2.addEventListener('click', function () {
          cfg.words = quiz.wrong.join('\n'); cfg.mode = 'dictate';
          $('#words').value = cfg.words; syncLabels(); onChange();
        });
        done.appendChild(el('div', 'qbtns')).appendChild(b1);
        var bb = done.querySelector('.qbtns'); bb.appendChild(b2);
      }
      var b3 = el('button', 'btn', '再练一遍全部');
      b3.addEventListener('click', function () { startQuiz(quiz.list); });
      done.appendChild(el('div', 'qbtns')).appendChild(b3);
      box.appendChild(done);
      box.appendChild(el('p', 'qhint', '答错的词已经自动记进「生词本」了，下次可以一键只练它们。'));
      stage.appendChild(box); fit(); return;
    }

    var it = quiz.list[quiz.i];
    box.appendChild(el('div', 'qprog', '第 ' + (quiz.i + 1) + ' / ' + quiz.list.length + ' 个'
      + '　·　认识 ' + quiz.right + ' · 生词 ' + quiz.wrong.length));

    var en2zh = cfg.qdir === 'en2zh';
    var prompt = el('div', 'qprompt');
    if (en2zh) {
      prompt.appendChild(writingBlock(it.w, 21));         // 看英文：单词压在四线三格上
    } else {
      prompt.appendChild(el('div', 'qtext', it.zh || it.w));   // 看中文：只给中文
      prompt.appendChild(writingBlock('', 21));                // 下面留空的四线三格，让孩子写
    }
    box.appendChild(prompt);

    if (quiz.revealed) {
      var ans = el('div', 'qans on');
      if (!en2zh) ans.appendChild(writingBlock(it.w, 21));     // 中→英：答案给带线的单词
      var qi = el('div', 'wiparow');
      if (it.ipa) qi.appendChild(el('span', 'qipa', '/' + it.ipa.replace(/^\/|\/$/g, '') + '/'));
      qi.appendChild(spkBtn(it.w));                       // 喇叭跟着音标（中→英时不会提前泄题）
      ans.appendChild(qi);
      var l3 = el('div', 'qpos');
      if (it.pos) l3.appendChild(el('span', 'posTag', it.pos));
      if (it.zh) l3.appendChild(el('span', 'qzh', it.zh));
      if (l3.childNodes.length) ans.appendChild(l3);
      if (it.syl) ans.appendChild(el('div', 'qsyl', it.syl.replace(/·/g, ' · ')));
      if (it.en) ans.appendChild(el('div', 'qen', it.en));
      if (it.cn) ans.appendChild(el('div', 'qcn', it.cn));
      box.appendChild(ans);
    } else {
      box.appendChild(el('div', 'qmask', '想好了吗？点下面「看答案」'));
    }

    var btns = el('div', 'qbtns');
    if (!quiz.revealed) {
      var bs = el('button', 'btn primary', '看答案');
      bs.addEventListener('click', function () { quiz.revealed = true; drawQuiz(); });
      btns.appendChild(bs);
    }
    var bno = el('button', 'btn', '❌ 不会');
    bno.addEventListener('click', function () { quiz.wrong.push(it.w); addWrong(it.w); quiz.i++; quiz.revealed = false; drawQuiz(); });
    var byes = el('button', 'btn ok', '✅ 认识');
    byes.addEventListener('click', function () { quiz.right++; quiz.i++; quiz.revealed = false; drawQuiz(); });
    btns.appendChild(bno); btns.appendChild(byes);
    box.appendChild(btns);
    box.appendChild(el('p', 'qhint', '家长拿手机点就行；答错的自动进生词本。'));
    stage.appendChild(box); fit();
  }

  /* ---------- 朗读（屏幕用，不打印）---------- */
  var audioCache = {};
  function speak(w) {
    var k = w.toLowerCase();
    if (audioCache[k] === undefined && navigator.onLine !== false) {
      audioCache[k] = null;
      fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(k))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var a = d && (d[0].phonetics || []).filter(function (x) { return x.audio; })[0];
          if (a) audioCache[k] = a.audio;
        }).catch(function () { });
    }
    if (audioCache[k]) { try { new Audio(audioCache[k]).play(); return; } catch (e) { } }
    speakTTS(w);
  }
  function speakTTS(w) {
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(w);
      u.lang = 'en-US'; u.rate = 0.8;
      var v = (speechSynthesis.getVoices() || []).filter(function (x) { return /^en/i.test(x.lang); })[0];
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { }
  }
  function spkBtn(w) {
    var b = el('button', 'spk no-print', '🔊');
    b.title = '朗读 ' + w;
    b.addEventListener('click', function (e) { e.stopPropagation(); speak(w); });
    return b;
  }

  /* ---------- 四线三格 + 单词（英文书写参考线）---------- */
  var NS = 'http://www.w3.org/2000/svg';

  /* 逐字宽表：与 sheet/index.html 的 ADV / ADV_B 同源（Times New Roman 实测 em 宽）。
     四线格的 viewBox 宽固定 100，只按「字符数 × 0.5em」估宽会把 W/m 估窄、把词撑出格，
     所以这里按每个字母的实际宽度累加，再反算能放下的最大字号。 */
  var ADV = {a:.5615,b:.5640,c:.4980,d:.5811,e:.5347,f:.3662,g:.5493,h:.5737,i:.2759,j:.2905,
    k:.5054,l:.2759,m:.8228,n:.5786,o:.5566,p:.5713,q:.5518,r:.4346,s:.4712,t:.4077,u:.5786,
    v:.5225,w:.7568,x:.5298,y:.5176,z:.5078,"ˈ":.2148,"ˌ":.2148,"ː":.2173,"ə":.5264,"ʊ":.5908,
    "ɪ":.4102,"ŋ":.5786,"ɡ":.5493,"æ":.8521,"ɜ":.4590,"ɒ":.5713,"ð":.5664,"θ":.5664,"ʃ":.3540,
    "ʒ":.5005,"ʌ":.5225,"ɑ":.5615,"ɛ":.4736,"/":.4883," ":.2686,".":.3125,"·":.3315,"|":.3369,
    "~":.5444,"-":.4199,"+":.6,"→":1.0,
    A:.6812,B:.6274,C:.6616,D:.7007,E:.5664,F:.5615,G:.6934,H:.7202,I:.4761,J:.4712,K:.6396,
    L:.5273,M:.8765,N:.7324,O:.7129,P:.5835,Q:.7202,R:.6372,S:.5737,T:.6177,U:.7031,V:.6665,
    W:1.0156,X:.6470,Y:.6445,Z:.6006};
  var ADV_B = {a:.6133,b:.5933,c:.4990,d:.6177,e:.5420,f:.3906,g:.5786,h:.6030,i:.3125,j:.3271,
    k:.5557,l:.3125,m:.8594,n:.6079,o:.5664,p:.6030,q:.5908,r:.4858,s:.5054,t:.4321,u:.6079,
    v:.5391,w:.7666,x:.5786,y:.5371,z:.5176,"ˈ":.2295,"ˌ":.2295,"ː":.2271,"ə":.5298,"ʊ":.6045,
    "ɪ":.4590,"ŋ":.6079,"ɡ":.5493,"æ":.8682,"ɜ":.4688,"ɒ":.6133,"ð":.5679,"θ":.5762,"ʃ":.3857,
    "ʒ":.5322,"ʌ":.5391,"ɑ":.6133,"ɛ":.4785,"/":.5273," ":.2686,".":.3467,"·":.3662,"|":.3369,
    "~":.5444,"-":.4370,"+":.62,"→":1.05,
    A:.7251,B:.6763,C:.6763,D:.7251,E:.5918,F:.5859,G:.7188,H:.7397,I:.5103,J:.5029,K:.6982,
    L:.5518,M:.9058,N:.7544,O:.7324,P:.6226,Q:.7544,R:.6738,S:.6069,T:.6177,U:.7275,V:.7153,
    W:1.0425,X:.6665,Y:.6660,Z:.6104};
  function isCJK(c) { return /[⺀-鿿豈-﫿＀-￯]/.test(c); }
  function ew(s, bold) {
    var t = bold ? ADV_B : ADV, v = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      v += isCJK(c) ? 1.02 : (t[c] !== undefined ? t[c] : 0.55);
    }
    return v;
  }

  function writingBlock(word, fs) {
    /* 关键：线距由字号反推 —— 中间一格的净空 = 字体 x-height（Times ≈ 0.447 em），
       这样 a/c/e/m/n/o… 的头顶正好贴第 2 条线，底坐在第 3 条线（基线）上。 */
    var XR = 0.460;   // Times New Roman 实测 x-height/em（用 canvas 量的）
    fs = fs || 21;
    var W = 100;
    /* 宽度兜底：按实际字宽反算字号，两侧各留 6 单位，任何词都不出 viewBox */
    if (word) fs = Math.min(fs, (W - 12) / Math.max(0.6, ew(word)));
    var sp = fs * XR, top = sp * 0.75, H = top + 3 * sp + sp * 0.35;
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s.setAttribute('class', 'wlines');
    var st = [
      { w: 1.2, c: '#8ea4bc', dash: '' },          // ① 顶线：粗
      { w: 0.6, c: '#cbd6e2', dash: '' },          // ② x-height 线：细（字母头顶贴这条）
      { w: 0.7, c: '#e0a458', dash: '3.4 2.6' },   // ③ 基线：细 · 虚线 · 暖橙
      { w: 1.2, c: '#8ea4bc', dash: '' }           // ④ 底线：粗
    ];
    st.forEach(function (k, i) {
      var y = top + i * sp, l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', 3); l.setAttribute('x2', W - 3);
      l.setAttribute('y1', y); l.setAttribute('y2', y);
      l.setAttribute('stroke', k.c); l.setAttribute('stroke-width', k.w);
      if (k.dash) l.setAttribute('stroke-dasharray', k.dash);
      s.appendChild(l);
    });
    if (word) {
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', W / 2);
      t.setAttribute('y', top + 2 * sp);               // 基线压在第 3 条线上
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', fs.toFixed(2));
      t.setAttribute('font-family', '"Times New Roman",Times,Georgia,serif');
      t.setAttribute('fill', '#1c1c1c');
      t.textContent = word;
      s.appendChild(t);
    }
    return s;
  }
  var writingH = function (fs) { var sp = fs * 0.460; return (sp * 0.75 + 3 * sp + sp * 0.35) / 100; };  // 高度/宽度比

  /* ---------- 卡片配图：家长自己加，只存本机浏览器 ---------- */
  var IMGS = {};
  try { IMGS = JSON.parse(localStorage.getItem('kt.words.imgs') || '{}') || {}; } catch (e) { IMGS = {}; }
  function saveImgs() {
    try { localStorage.setItem('kt.words.imgs', JSON.stringify(IMGS)); return true; }
    catch (e) { return false; }   // 存储满了（隐私模式/超配额）
  }
  var imgInput = null, imgWord = '';
  function pickImg(w) {
    imgWord = w;
    if (!imgInput) {
      imgInput = document.createElement('input');
      imgInput.type = 'file';
      imgInput.accept = 'image/*';
      imgInput.style.display = 'none';
      imgInput.addEventListener('change', function () {
        var f = imgInput.files && imgInput.files[0];
        imgInput.value = '';
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          var im = new Image();
          im.onload = function () {
            /* 压到最长边 360px 的 jpeg：一张十几 KB，几百张词卡也塞得进 localStorage */
            var MAX = 360;
            var s = Math.min(1, MAX / Math.max(im.width, im.height));
            var cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(im.width * s));
            cv.height = Math.max(1, Math.round(im.height * s));
            var cx = cv.getContext('2d');
            cx.fillStyle = '#fff';
            cx.fillRect(0, 0, cv.width, cv.height);
            cx.drawImage(im, 0, 0, cv.width, cv.height);
            var url = '';
            try { url = cv.toDataURL('image/jpeg', 0.72); } catch (e) { url = fr.result; }
            IMGS[imgWord] = url;
            if (!saveImgs()) $('#status').textContent = '浏览器存储满了：这张图没存上，删几张旧图再试';
            render();
          };
          im.onerror = function () { $('#status').textContent = '这张图读不出来，换一张试试'; };
          im.src = fr.result;
        };
        fr.readAsDataURL(f);
      });
      document.body.appendChild(imgInput);
    }
    imgInput.click();
  }

  /* ---------- 三种输出 ---------- */
  function cardItem(it, fs) {
    var c = el('div', 'wcard');
    var img = IMGS[it.w];
    if (img) {
      var iw = el('div', 'wimg');
      var ii = document.createElement('img');
      ii.src = img;
      ii.alt = it.w;
      iw.appendChild(ii);
      c.appendChild(iw);
    }
    var ops = el('div', 'wops no-print');
    var bAdd = el('button', 'wimgbtn', img ? '🖼' : '📷');
    bAdd.type = 'button';
    bAdd.setAttribute('data-act', 'add');
    bAdd.setAttribute('data-w', it.w);
    bAdd.title = img ? '换这张词的图' : '给这张词加图';
    ops.appendChild(bAdd);
    if (img) {
      var bRm = el('button', 'wimgbtn', '🗑');
      bRm.type = 'button';
      bRm.setAttribute('data-act', 'rm');
      bRm.setAttribute('data-w', it.w);
      bRm.title = '删掉这张词的图';
      ops.appendChild(bRm);
    }
    c.appendChild(ops);
    c.appendChild(writingBlock(it.w, fs));             // ① 单词 + 四线三格（字号上限 24，长词自动缩）
    var ipaRow = el('div', 'wiparow');                 // ② 音标（喇叭就放它右边）
    if (cfg.ipa && it.ipa) ipaRow.appendChild(el('span', 'wipa', '/' + it.ipa.replace(/^\/|\/$/g, '') + '/'));
    ipaRow.appendChild(spkBtn(it.w));
    c.appendChild(ipaRow);
    var l3 = el('div', 'wpos');
    if (cfg.pos && it.pos) l3.appendChild(el('span', 'posTag', it.pos));
    if (cfg.zh && it.zh) l3.appendChild(el('span', 'wzh', it.zh));
    if (l3.childNodes.length) c.appendChild(l3);
    if (cfg.syl && typeof it.syl === 'string' && it.syl) c.appendChild(el('div', 'wsylBig', it.syl.replace(/·/g, ' · ')));  // ④ 音节（只认字符串，防脏数据）
    if (cfg.en && it.en) c.appendChild(el('div', 'wen', it.en));  // ⑤ 例句
    if (cfg.cn && it.cn) c.appendChild(el('div', 'wcn', it.cn));
    if (it.src === 'net') c.appendChild(el('div', 'wtip', '音标来自联网'));
    if (it.src === 'none') c.appendChild(el('div', 'wtip', '词典未收录'));
    return c;
  }
  function dictItem(it, i) {
    var b = el('div', 'ditem');
    var head = el('div', 'dhead');
    head.appendChild(el('span', 'dno', String(i + 1)));
    if (cfg.hintZh && it.zh) head.appendChild(el('span', 'dzh', it.zh));
    if (cfg.hintIpa && it.ipa) head.appendChild(el('span', 'dipa', '/' + it.ipa.replace(/^\/|\/$/g, '') + '/'));
    head.appendChild(spkBtn(it.w));
    b.appendChild(head);
    if (it.en) {
      var s = el('div', 'dsen');
      if (cfg.hintBlank && it.en.toLowerCase().indexOf(it.w.toLowerCase()) >= 0) {
        var re = new RegExp('(' + it.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i');
        it.en.split(re).forEach(function (p) {
          if (re.test(p) && p.toLowerCase() === it.w.toLowerCase()) s.appendChild(el('u', 'blank', '　　　　'));
          else s.appendChild(document.createTextNode(p));
        });
        if (it.cn) s.appendChild(el('span', 'dcn', '（' + it.cn + '）'));
      } else {
        s.appendChild(document.createTextNode(it.en));
        if (it.cn) s.appendChild(el('span', 'dcn', '（' + it.cn + '）'));
      }
      b.appendChild(s);
    }
    b.appendChild(writingBlock('', 12));   // 默写纸：格子按一页 6 个词定高
    return b;
  }
  function listRow(it, i) {
    var t = el('tr');
    t.appendChild(el('td', 'c', String(i + 1)));
    t.appendChild(el('td', 'zh', it.zh || ''));
    t.appendChild(el('td', 'en', it.w));
    t.appendChild(el('td', 'ipa', it.ipa ? '/' + it.ipa.replace(/^\/|\/$/g, '') + '/' : ''));
    t.appendChild(el('td', 'sp', ''));
    return t;
  }

  function render() {
    var words = parseWords();
    var stage = $('#preview');
    if (!words.length) { stage.innerHTML = '<p class="empty">请在上面填词表</p>'; $('#count').textContent = ''; return; }
    $('#status').textContent = '正在查词…';
    Promise.all(words.map(lookup)).then(function (items) {
      if (cfg.mode === 'quiz') { $('#status').textContent = items.length + ' 个词'; $('#count').textContent = '练习模式（不打印）'; startQuiz(items); return; }
      var pages = [], sheet = null, addSheet = function () {
        sheet = el('div', 'sheet');
        var t = el('div', 'sheettitle');
        t.appendChild(el('h1', '', cfg.headText || '英语单词卡'));
        t.appendChild(el('div', 'sub', '共 ' + items.length + ' 词 · 第 ' + (pages.length + 1) + ' 页 · '
          + ({ card: '单词卡', dictate: '默写纸', list: '听写表' })[cfg.mode]));
        sheet.appendChild(t); pages.push(sheet);
      };
      if (cfg.mode === 'card') {
        /* 字号上限 24；writingBlock 会按单词实际字形宽度再缩，长词/宽字母不会出格 */
        var fsUni = 24;

        /* 用自动高度先量一遍，拿到卡片真实内容高度（不再靠猜） */
        var probe = el('div', 'wgrid probe');
        probe.style.gridTemplateColumns = 'repeat(' + cfg.cols + ',1fr)';
        items.forEach(function (it) { probe.appendChild(cardItem(it, fsUni)); });
        document.body.appendChild(probe);
        var contentH = 0;
        Array.prototype.forEach.call(probe.children, function (c) {
          contentH = Math.max(contentH, c.getBoundingClientRect().height);
        });
        document.body.removeChild(probe);

        var gapPx = 3 * MM, availPx = (275 - 26 - 8) * MM;      // 页面可用高度
        var rowsFit = Math.max(1, Math.floor((availPx + gapPx) / (contentH + gapPx)));
        var rowNote = '';
        if (cfg.rows > rowsFit) {
          cfg.rows = rowsFit; rowNote = '（行数已按卡片实际高度自动收到 ' + rowsFit + ' 行）';
          var rs = $('#rows'); if (rs) { rs.value = rowsFit; }
        }
        /* 卡片高度：不低于内容高度；行数少时均分整页，卡片更舒展 */
        var cardH = Math.max(contentH, (availPx - (cfg.rows - 1) * gapPx) / cfg.rows);
        var perPage = cfg.cols * cfg.rows;
        for (var i = 0; i < items.length; i++) {
          if (i % perPage === 0) addSheet();
          var grid = sheet.querySelector('.wgrid');
          if (!grid) {
            grid = el('div', 'wgrid');
            grid.style.gridTemplateColumns = 'repeat(' + cfg.cols + ',1fr)';
            grid.style.gap = '3mm';
            grid.style.setProperty('--cardh', cardH.toFixed(1) + 'px');
            sheet.appendChild(grid);
          }
          grid.appendChild(cardItem(items[i], fsUni));
        }
        if (rowNote) setTimeout(function () { }, 0);
        $('#rowNote') && ($('#rowNote').textContent = rowNote);
      } else if (cfg.mode === 'dictate') {
        var perD = 6;
        items.forEach(function (it, i) {
          if (i % perD === 0) addSheet();
          sheet.appendChild(dictItem(it, i));
        });
      } else {
        var perL = 16;
        items.forEach(function (it, i) {
          if (i % perL === 0) {
            addSheet();
            var tb = el('table', 'wtable');
            var thead = el('thead'); var tr = el('tr');
            ['#', '中文（家长念）', 'English（答案）', '音标', '孩子写'].forEach(function (h) { tr.appendChild(el('th', '', h)); });
            thead.appendChild(tr); tb.appendChild(thead);
            tb.appendChild(el('tbody')); sheet.appendChild(tb);
            sheet._tb = tb.querySelector('tbody');
          }
          sheet._tb.appendChild(listRow(it, i));
        });
      }
      var wrap = stage;
      wrap.innerHTML = '';
      pages.forEach(function (p) { var w = el('div', 'sheet-wrap'); w.appendChild(p); wrap.appendChild(w); });
      if (cfg.footText) pages.forEach(function (p) { p.appendChild(el('div', 'sheetfoot', cfg.footText)); });
      $('#count').textContent = '共 ' + pages.length + ' 页 · ' + items.length + ' 个词' + (typeof rowNote !== 'undefined' ? rowNote : '');
      var miss = items.filter(function (x) { return x.src === 'none' || x.src === 'net'; }).length;
      $('#status').textContent = miss ? ('已生成 ' + items.length + ' 个词（' + miss + ' 个不在离线词典，已联网补/待补）') : ('已生成 ' + items.length + ' 个词');
      fit();
    });
  }
  function fit() {
    var s = Math.min(1, ($('#preview').clientWidth - 8) / (210 * MM));
    document.documentElement.style.setProperty('--fit', s);
  }

  /* ---------- 控件 ---------- */
  function syncLabels() {
    NUMK.forEach(function (k) { var v = $('#' + k + 'V'); if (v) v.textContent = cfg[k]; });
    $$('.seg[data-mode]').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === cfg.mode); });
    updateWrongUI();
    $$('input[type=checkbox]').forEach(function (n) { if (n.id in cfg) n.checked = !!cfg[n.id]; });
    document.body.dataset.mode = cfg.mode;
  }
  function bind() {
    /* 卡片加图/删图：文档级委托（卡片每次 render 重建，绑不到单个按钮上） */
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.wimgbtn') : null;
      if (!b) return;
      var w = b.getAttribute('data-w');
      if (!w) return;
      if (b.getAttribute('data-act') === 'rm') { delete IMGS[w]; saveImgs(); render(); }
      else pickImg(w);
    });
    var ta = $('#words');
    ta.value = cfg.words;
    ta.addEventListener('input', function () { cfg.words = this.value; onChange(); });
    $$('.seg[data-mode]').forEach(function (b) { b.addEventListener('click', function () { cfg.mode = b.dataset.mode; onChange(); }); });
    NUMK.forEach(function (k) { var n = $('#' + k); n.value = cfg[k]; n.addEventListener('input', function () { cfg[k] = parseInt(this.value, 10); onChange(); }); });
    BOOLK.forEach(function (k) { var n = $('#' + k); if (!n) return; n.checked = !!cfg[k]; n.addEventListener('change', function () { cfg[k] = this.checked ? 1 : 0; onChange(); }); });
    $('#headText').value = cfg.headText;
    $('#headText').addEventListener('input', function () { cfg.headText = this.value; onChange(); });
    $('#footText').value = cfg.footText;
    $('#footText').addEventListener('input', function () { cfg.footText = this.value; onChange(); });
    $('#demo').addEventListener('click', function () { cfg.words = DEMO; $('#words').value = DEMO; onChange(); });
    $('#shuffleNow').addEventListener('click', function () { var w = parseWords(); cfg.shuffle = 0;
      /* 以前这里还有一句 $('#shuffle').checked = false;——页面根本没有 #shuffle，
         点「打乱顺序」会先抛 TypeError，后面的洗牌代码永远跑不到。 */
      for (var i = w.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = w[i]; w[i] = w[j]; w[j] = t; }
      cfg.words = w.join('\n'); $('#words').value = cfg.words; onChange(); });
    var qd = $('#qdir');
    qd.value = cfg.qdir;
    qd.addEventListener('change', function () { cfg.qdir = this.value; onChange(); });
    $('#wrongPractice').addEventListener('click', function () {
      var a = wrongList(); if (!a.length) return alert('生词本还是空的：先用「练习」模式过一遍，答错的词会自动进来。');
      cfg.words = a.join('\n'); cfg.mode = 'quiz'; $('#words').value = cfg.words; syncLabels(); onChange();
    });
    $('#wrongCopy').addEventListener('click', function () {
      var a = wrongList(); if (!a.length) return alert('生词本是空的');
      (navigator.clipboard ? navigator.clipboard.writeText(a.join('\n')) : Promise.reject())
        .then(function () { alert('已复制 ' + a.length + ' 个生词'); }).catch(function () { prompt('生词本：', a.join('\n')); });
    });
    $('#wrongClear').addEventListener('click', function () {
      if (confirm('清空生词本？')) setWrong([]);
    });
    $('#print').addEventListener('click', function () { window.print(); });
    var panel = $('.panel'), bd = $('#backdrop');
    function closePanel() { panel.classList.remove('open'); bd.classList.remove('on'); }
    $('#togglePanel').addEventListener('click', function () {
      panel.classList.toggle('open'); bd.classList.toggle('on');
    });
    bd.addEventListener('click', closePanel);
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
    $('#copy').addEventListener('click', function () { var b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject())
        .then(function () { b.textContent = '✓ 已复制'; setTimeout(function () { b.textContent = '复制分享链接'; }, 1500); })
        .catch(function () { prompt('复制这个链接：', location.href); }); });
    window.addEventListener('resize', fit);
  }
  var DEMO = (window.UNIT1 ? Object.keys(window.UNIT1) : ['family', 'mother', 'father']).join('\n');
  var t = null;
  function onChange() {
    try { localStorage.setItem('words_last', cfg.words); } catch (e) { }
    writeURL(); syncLabels(); clearTimeout(t); t = setTimeout(render, 150);
  }

  readURL();
  if (!cfg.words) { try { cfg.words = localStorage.getItem('words_last') || ''; } catch (e) { } }
  if (!cfg.words) cfg.words = DEMO;
  bind(); syncLabels(); render();

  /* 给「教材词表」控件用：读 / 写词表（写会走 onChange，自动重排、存本机、同步地址） */
  window.WORDS_TOOL = {
    get: function () { return $('#words').value; },
    set: function (text) { $('#words').value = text; cfg.words = text; onChange(); },
    /* 卡片配图（脚本/测试用）：加图、删图、查有没有 */
    imgSet: function (w, url) { IMGS[w] = url; saveImgs(); render(); },
    imgRm: function (w) { delete IMGS[w]; saveImgs(); render(); },
    imgHas: function (w) { return !!IMGS[w]; }
  };
})();
