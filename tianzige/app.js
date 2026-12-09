/* 田字格 / 米字格 字帖生成器 — 纯前端，无后端，不收集任何数据 */
(function () {
  'use strict';

  var STROKE_CDNS = [
    'https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0.1/',
    'https://unpkg.com/hanzi-writer-data@2.0.1/',
    'https://gcore.jsdelivr.net/npm/hanzi-writer-data@2.0.1/'
  ];
  var SVGNS = 'http://www.w3.org/2000/svg';
  var MM = 96 / 25.4;
  var PAPER = { A4: { w: 210, h: 297, css: 'A4' }, A5: { w: 148, h: 210, css: 'A5' } };
  var DEFAULT_CHARS = '一二三上口耳目手日火田禾六七八十';
  /* 四线格：总高 6mm，三等分，单格 space = 2mm。四条线在 0 / space / 2*space / 3*space，
     拼音基线（第 3 条线）在 y = 2*space。以下都用 mm，SVG viewBox 也直接用 mm。 */
  var ZPYH = 6;
  var ZPYSPACE = ZPYH / 3;
  /* 拼音墨色：正常（组词行）实红；描红格上方跟着描红字走淡红 */
  var PY_INK = '#c62828', PY_TRACE_INK = '#f2adad';
  /* 格子线墨色：田字格 / 米字格 / 四线格一律黑（#111）。红色只留给笔顺、范字和描红，
     格线变黑后红字更突出。线宽在 style.css 的 .zgrid 规则里按 mm 固定，打印清晰。 */
  var GRID_INK = '#111';
  /* 综合练习：每行格数范围与序号字符 */
  var ZCOLS_MIN = 4, ZCOLS_MAX = 12;
  var ZSEQ = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  /* Andika 的 x 高 / 字号；页面里用 canvas measureText('x') 实测一次（正常是 0.5） */
  var XRATIO = 0.5;
  var xRatioMeasured = false;

  var PRESETS = {
    /* 每字一行：范字 + 2 格描红 + 空格，一个字只练一行（省纸，当前默认） */
    one:  { autoPage: 1, label: '每字一行', perPage: 6, trace: 2, rows: 1, numbers: 0, pinyin: 1, strokes: 1, words: 1 },
    /* 描红练习：范字 + 3 格描红 × 2 行（刚起步、手还生的时候） */
    mo:   { autoPage: 1, label: '描红练习', perPage: 3, trace: 3, rows: 2, numbers: 0, pinyin: 1, strokes: 1, words: 1 },
    /* 笔顺分解：范字上标 ①②③，右侧笔顺条逐笔拆开 */
    bi:   { autoPage: 1, label: '笔顺分解', perPage: 3, trace: 0, rows: 2, numbers: 1, pinyin: 1, strokes: 1, words: 0 },
    /* 综合练习 v6：一字一块 = 信息条（含成语/释义）→ 笔顺逐笔分解（红，带冒号）
       → 笔顺描红 → 笔顺空白（笔画数格）→ 整字行（3 格描红，每格上方四线格 +
       淡红描红拼音；其余空白组合格补满）→ 最多 2 个组词；按块高自动分页（A4 约 2 字/页）。
       笔顺条 / 笔画标号默认关，勾上才出现。 */
    zonghe: { layout: 'zonghe', autoPage: 1, label: '综合练习', perPage: 2, cell: 12, trace: 0, rows: 1, numbers: 0, pinyin: 1, strokes: 0, words: 1, autoCell: 0, strokeTrace: 0, compact: 0 },
    /* 基础笔画：32 个笔画，每页 8 块（4 行 × 2 列），一块 = 序号 / 笔画名 / 例字
       → 描红例字里的那一笔（淡红）→ 2 个空田字格。版式固定：格子大小、每行格数、
       每页块数都不跟滑块走（按纸张反推格子大小），所以这里把 perPage 锁成 8。 */
    bihua: { layout: 'bihua', autoPage: 0, label: '基础笔画', perPage: 8, trace: 0, rows: 1, numbers: 0, pinyin: 1, strokes: 0, words: 0, autoCell: 0, strokeTrace: 0 },
    /* 课堂抄写（对韵歌格式）：每字一行 = 拼音四线格 + 3 格（首格描红、后两格空白抄写）
       + 右侧 (词)(词) 描红组词（不带拼音，跟课本抄写纸一致）。组词缺失只出字行。 */
    ketang: { layout: 'copy', autoPage: 1, label: '课堂抄写', perPage: 6, trace: 0, rows: 1, numbers: 0, pinyin: 1, strokes: 0, words: 1, autoCell: 0, strokeTrace: 0, compact: 0 }
  };

  /* 基础笔画：TEXTBOOKS_ZH 书级 strokes = [{name:'横', example:'一 十'}]；
     hanzi-writer-data 只有笔顺 path / medians、没有笔画名，所以用一张
     「笔画名|例字首字 → 第几笔」对照表。索引按例字的规范笔顺逐条核对过
     （例：火 = 点撇撇捺，捺在第 4 笔；虫 = 竖横折横竖提点，提在第 5 笔）；
     四、船的例字本身不含「横折折 / 横折弯」，取最接近的一笔（横折 / 横折钩），
     保证描红仍是单独一笔。表里没有的例字再按 LESSON 自带的笔画名找，最后退回第一笔。 */
  var BIHUA_PICK = {
    '横|一': 1, '竖|上': 1, '撇|手': 1, '点|火': 1, '捺|火': 4,
    '提|虫': 5, '横折|口': 2, '横撇|了': 1, '横钩|你': 4, '竖折|牙': 2,
    '竖弯|西': 5, '竖提|比': 2, '竖钩|可': 5, '撇折|去': 4, '撇点|女': 1,
    '弯钩|手': 4, '斜钩|我': 5, '卧钩|心': 2, '横折折|四': 2, '横折弯|船': 3,
    '横折提|话': 2, '横折钩|用': 2, '横斜钩|风': 2, '竖折折|鼎': 6, '竖折撇|专': 3,
    '竖弯钩|七': 2, '横折折折|凸': 4, '横折折撇|及': 2, '横折弯钩|九': 2,
    '横撇弯钩|那': 5, '竖折折钩|马': 2, '横折折折钩|奶': 4
  };

  var cfg = {
    chars: DEFAULT_CHARS, preset: 'one', layout: '', grid: 'tian', paper: 'A4', orient: 'portrait',
    perPage: 6, perRow: 10, cell: 15, gap: 1.6, trace: 2, rows: 1,
    numbers: 0, strokes: 1, pinyin: 1, words: 1, idioms: 1, autoPage: 1, autoCell: 0, strokeTrace: 0, compact: 0,
    reciteOn: 0, recite: '',
    pySize: 18,
    headText: '写字练习', footText: '描红 → 临写 → 自查：这一笔是不是压在横中线上？'
  };
  /* 综合练习会临时改格子大小 / 自动铺满 / 按笔顺拆；切回其它模板时还原，避免留副作用 */
  var beforeZonghe = null;
  function saveBeforeZonghe() {
    if (!beforeZonghe) beforeZonghe = { cell: cfg.cell, autoCell: cfg.autoCell, strokeTrace: cfg.strokeTrace };
  }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  };
  var svgTag = function (t) { return document.createElementNS(SVGNS, t); };

  /* ---------------- 配置 <-> URL ---------------- */
  var NUMK = ['perPage', 'perRow', 'cell', 'trace', 'rows', 'pySize'], BOOLK = ['numbers', 'strokes', 'pinyin', 'words', 'idioms', 'autoPage', 'autoCell', 'strokeTrace', 'reciteOn'];
  function readURL() {
    var q = new URLSearchParams(location.search);
    if (q.has('chars')) cfg.chars = q.get('chars');
    if (q.has('preset') && PRESETS[q.get('preset')]) {
      cfg.preset = q.get('preset');
      if (cfg.preset === 'zonghe') saveBeforeZonghe();
      Object.assign(cfg, PRESETS[cfg.preset]);
      cfg.layout = PRESETS[cfg.preset].layout || '';
    }
    if (q.has('grid')) cfg.grid = q.get('grid') === 'mi' ? 'mi' : 'tian';
    if (q.has('paper')) cfg.paper = PAPER[q.get('paper')] ? q.get('paper') : 'A4';
    if (q.has('orient')) cfg.orient = q.get('orient') === 'landscape' ? 'landscape' : 'portrait';
    if (q.has('gap')) cfg.gap = parseFloat(q.get('gap')) || cfg.gap;
    if (q.has('head')) cfg.headText = q.get('head');
    if (q.has('foot')) cfg.footText = q.get('foot');
    NUMK.forEach(function (k) {                      /* 注意：0 是合法值（描红 0 格），不能用 || */
      if (!q.has(k)) return;
      var v = parseInt(q.get(k), 10);
      if (!isNaN(v)) cfg[k] = Math.max(0, v);
    });
    BOOLK.forEach(function (k) { if (q.has(k)) cfg[k] = q.get(k) === '0' ? 0 : 1; });
    /* 综合练习的紧凑模式：只有显式 compact=1 才开，缺省保持原版式 */
    if (q.has('compact')) cfg.compact = q.get('compact') === '0' ? 0 : 1;
    /* v2 起拼音默认 18pt：老链接里存的 14/15/16 是被小字号惯出来的，统一抬到 18 */
    if (q.get('v') !== '2' && !(cfg.pySize >= 18)) cfg.pySize = 18;
  }
  function writeURL() {
    var q = new URLSearchParams();
    q.set('chars', cfg.chars); q.set('preset', cfg.preset); q.set('grid', cfg.grid);
    q.set('paper', cfg.paper); q.set('orient', cfg.orient); q.set('gap', cfg.gap);
    q.set('head', cfg.headText); q.set('foot', cfg.footText);
    NUMK.concat(BOOLK).forEach(function (k) { q.set(k, cfg[k]); });
    if (cfg.layout === 'zonghe' && cfg.compact) q.set('compact', '1');
    q.set('v', '2');
    /* 教材来源的 grade/term/book/unit 由页面上的教材面板写入：原样保留，
       别在拖滑块 / 首屏自动分页时被冲掉（分享链接才能带着面板状态） */
    try {
      var oldQ = new URLSearchParams(location.search);
      ['grade', 'term', 'book', 'unit'].forEach(function (k) {
        var v = oldQ.get(k);
        if (v != null) q.set(k, v);
      });
    } catch (e) { /* 读不了旧地址就算了 */ }
    try {
      history.replaceState(null, '', location.pathname + '?' + q.toString());
    } catch (e) {
      /* file:// 或特殊路径下浏览器会拒绝改地址栏，忽略即可，工具照常能用 */
    }
  }
  function paperInfo() {
    var p = PAPER[cfg.paper];
    var w = cfg.orient === 'landscape' ? p.h : p.w;
    var h = cfg.orient === 'landscape' ? p.w : p.h;
    return { w: w, h: h, cw: w - 24, ch: h - 22 };     // 页边 12mm / 11mm
  }

  /* ---------------- 汉字数据 ---------------- */
  var cache = {};
  var failAt = {};                  /* 下载失败的时间：过一会儿可以自动再试，失败不常驻 */
  var retryLeft = 2, retryTimer = 0;

  /* ---------------- 本地分包（常用字离线） ----------------
     strokes/ 下是 tools/build-strokes.py 预生成的分包（字频前 2000 字 + 教材在用字），
     按需 <script> 注入，file:// 双击打开也能用；CDN 只兜冷门字。 */
  var partPromises = {};
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('load fail ' + src)); };
      document.head.appendChild(s);
    });
  }
  function loadIndex() {
    if (!loadIndex.p) loadIndex.p = (window.HW_INDEX ? Promise.resolve() : loadScript('strokes/index.js'));
    return loadIndex.p;
  }
  function loadPart(pi) {
    var src = 'strokes/part-' + ('00' + pi).slice(-3) + '.js';
    if (!partPromises[src]) partPromises[src] = loadScript(src);
    return partPromises[src];
  }
  /* 返回 {s,m} 或 null（不在包内 / 分包加载失败），由调用方决定要不要走 CDN */
  function loadLocalStroke(ch) {
    return loadIndex().then(function () {
      var pi = (window.HW_INDEX || {})[ch];
      if (pi === undefined) return null;
      return loadPart(pi).then(function () {
        var d = window.HW_LOCAL && window.HW_LOCAL[ch];
        return d ? { s: d.s, m: d.m } : null;
      });
    }).catch(function () { return null; });
  }

  /* 自动换源下载：jsdelivr 主站在国内经常连不上，一个源失败就换下一个，不用用户管 */
  function fetchStrokeJSON(ch) {
    var i = 0;
    function next() {
      if (i >= STROKE_CDNS.length) return Promise.reject(new Error('all stroke sources failed'));
      var url = STROKE_CDNS[i++] + encodeURIComponent(ch) + '.json';
      return Promise.resolve().then(function () { return fetch(url); }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).catch(next);
    }
    return next();
  }

  function loadChar(ch) {
    if (cache[ch]) return Promise.resolve(cache[ch]);
    if (window.HANZI && window.HANZI[ch]) return Promise.resolve(cache[ch] = { s: window.HANZI[ch].s, m: window.HANZI[ch].m });
    var key = 'hz_' + ch, v = null;
    try { v = localStorage.getItem(key); } catch (e) { }
    if (v) { try { var d = JSON.parse(v); return Promise.resolve(cache[ch] = { s: d.s, m: d.m }); } catch (e) { } }
    if (failAt[ch] && Date.now() - failAt[ch] < 20000) return Promise.resolve({ s: null, m: [] });
    return loadLocalStroke(ch).then(function (d) {
      if (d) { delete failAt[ch]; return cache[ch] = d; }   /* 包里的就在本地，不占 localStorage */
      return fetchStrokeJSON(ch)
        .then(function (dd) {
          var o = { s: dd.strokes, m: dd.medians || [] };
          delete failAt[ch];
          try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) { }
          return cache[ch] = o;
        })
        .catch(function () {
          failAt[ch] = Date.now();         /* 不写进 cache，过 20 秒或网络恢复后还能再试 */
          return { s: null, m: [] };
        });
    });
  }

  /* ---------------- 基础笔画数据 ---------------- */
  /* 32 个笔画放在教材书级 strokes 里，按书取第一条有 strokes 的；
     数据缺失时返回空数组，页面给提示而不是报错。 */
  function bihuaList() {
    var books = window.TEXTBOOKS_ZH || [];
    for (var i = 0; i < books.length; i++) {
      if (books[i] && books[i].strokes && books[i].strokes.length) {
        /* 数据里「点」排在「捺」前；字帖要求基础四笔横/竖/撇/捺在前，
           这里只把这两条对调，其余 30 条保持数据原顺序。 */
        var list = books[i].strokes.slice(), n = -1, d = -1;
        list.forEach(function (it, j) {
          if (it && it.name === '捺') n = j;
          if (it && it.name === '点') d = j;
        });
        if (n > d && d >= 0 && n >= 0) { var t = list[d]; list[d] = list[n]; list[n] = t; }
        return list;
      }
    }
    return [];
  }
  function firstHanzi(s) {
    var m = String(s || '').match(/[\u4e00-\u9fa5]/);
    return m ? m[0] : '';
  }
  function bihuaChar(item) { return firstHanzi(item && item.example); }
  function bihuaIdx(name, ch, data) {
    var n = BIHUA_PICK[name + '|' + ch];
    if (n && data && data.s && n <= data.s.length) return n - 1;
    var names = (window.LESSON && window.LESSON[ch] && window.LESSON[ch].strokes) || null;
    if (names) {
      var i = names.indexOf(name);
      if (i >= 0 && data && data.s && i < data.s.length) return i;
    }
    return 0;                                  /* 取不到就描第一笔，仍然是单独一笔 */
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- 拼音表（267KB，按需加载） ---------------- */
  var pinyinLoading = null, pinyinTried = false;
  function needPinyin(chars) {
    if (window.PINYIN || pinyinTried) return false;
    return chars.some(function (c) {
      var info = window.LESSON && window.LESSON[c];
      return !(info && info.py);          /* 课本 16 字自带拼音，不触发加载 */
    });
  }
  function loadPinyin() {
    if (pinyinLoading) return pinyinLoading;
    pinyinLoading = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = '../data/pinyin.js';
      s.onload = s.onerror = function () { pinyinTried = true; resolve(); };
      document.head.appendChild(s);
    });
    return pinyinLoading;
  }

  /* ---------------- 组词 / 拼音信息 ---------------- */
  /* 组词数据优先级：LESSON（课本 16 字，人工整理）→ TEXTBOOKS_ZH（写字表 100 字）
     → HANZI（以后若带 words）。都没有就返回空，组词行不渲染，不硬造词。 */
  var TB_INDEX = null;
  function textbookInfo(ch) {
    if (!TB_INDEX) {
      TB_INDEX = {};
      var books = window.TEXTBOOKS_ZH || [];
      books.forEach(function (book) {
        (book.units || []).forEach(function (unit) {
          (unit.chars || []).forEach(function (x) {
            if (!x) return;
            var c = typeof x === 'string' ? x : x.c;
            if (!c) return;
            /* 同一字可能出现在多个单元：优先留带组词的那条 */
            if (!TB_INDEX[c] || (!TB_INDEX[c].words && x.words)) TB_INDEX[c] = x;
          });
        });
      });
    }
    return TB_INDEX[ch] || null;
  }
  function infoOf(ch) {
    var a = (window.LESSON && window.LESSON[ch]) || null;
    var b = textbookInfo(ch);
    var h = (window.HANZI && window.HANZI[ch]) || null;
    var words = (a && a.words && a.words.length) ? a.words
      : (b && b.words && b.words.length) ? b.words
        : (h && h.words && h.words.length) ? h.words : [];
    var idioms = (a && a.idioms && a.idioms.length) ? a.idioms
      : (b && b.idioms && b.idioms.length) ? b.idioms
        : (h && h.idioms && h.idioms.length) ? h.idioms : [];
    return {
      py: (a && a.py) || (b && b.py) || (h && h.py) || '',
      words: words,
      idioms: idioms
    };
  }
  function pyOf(ch) {
    var info = infoOf(ch);
    return info.py || (window.PINYIN && window.PINYIN[ch]) || '';
  }
  /* 释义：现在的数据源（LESSON / HANZI / TEXTBOOKS_ZH）都没有这个字段，
     这里只做「有就显示」的读取，取不到就返回空，绝不拼凑。 */
  function meaningOf(ch) {
    var a = (window.LESSON && window.LESSON[ch]) || null;
    var b = textbookInfo(ch);
    var h = (window.HANZI && window.HANZI[ch]) || null;
    var m = (a && (a.meaning || a.def || a.definition))
      || (b && (b.meaning || b.def || b.definition))
      || (h && (h.meaning || h.def || h.definition)) || '';
    return m ? String(m) : '';
  }
  /* 成语 / 释义：data/zh-detail.js（同事后加）里的 window.ZH_DETAIL[字] = { idiom:[...], def:'...' }。
     这个文件可能还不存在 / 还没加载完，所以一律用 window.ZH_DETAIL 兜底判断，
     取不到就返回空，不报错、不硬造。只在综合练习的信息条里用，其它模板不受影响。 */
  function zDetail(ch) {
    var d = window.ZH_DETAIL && window.ZH_DETAIL[ch];
    return (d && typeof d === 'object') ? d : null;
  }
  function zDetailIdioms(ch) {
    var d = zDetail(ch);
    if (!d) return [];
    var v = d.idiom || d.idioms || d.idiomList || [];
    if (typeof v === 'string') v = [v];
    if (!Array.isArray(v)) return [];
    return v.filter(function (x) { return typeof x === 'string' && x; }).map(String);
  }
  function zDetailDef(ch) {
    var d = zDetail(ch);
    if (!d) return '';
    var v = d.def || d.definition || d.meaning || '';
    return typeof v === 'string' ? v : '';
  }
  /* 部首：优先用数据里显式的 radical 字段；没有就查 TEXTBOOKS_ZH 的
     「常用偏旁名称表」（偏旁 + 名称 + 例字）——例字里出现这个字、或这个字
     本身就是偏旁时才算命中，查不到就不显示，不硬造。 */
  var RAD_INDEX = null;
  function radicalOf(ch) {
    var a = (window.LESSON && window.LESSON[ch]) || null;
    var b = textbookInfo(ch);
    var h = (window.HANZI && window.HANZI[ch]) || null;
    var direct = (a && a.radical) || (b && b.radical) || (h && h.radical) || '';
    if (direct) {
      if (typeof direct === 'string') return { label: direct };
      if (direct.name) return { label: String(direct.name) };
      if (direct.mark) return { label: String(direct.mark) };
    }
    if (!RAD_INDEX) {
      RAD_INDEX = {};
      (window.TEXTBOOKS_ZH || []).forEach(function (book) {
        (book.radicals || []).forEach(function (r) {
          if (!r) return;
          String(r.example || '').split(/[\s、,，]+/).forEach(function (c) {
            if (c && !RAD_INDEX[c]) RAD_INDEX[c] = r;
          });
          if (r.mark && !RAD_INDEX[r.mark]) RAD_INDEX[r.mark] = r;
        });
      });
    }
    var r = RAD_INDEX[ch];
    if (!r) return null;
    return { label: r.mark === ch ? ch : (r.name || r.mark || '') };
  }
  function seqLabel(i) {
    return i < ZSEQ.length ? ZSEQ.charAt(i) : String(i + 1);
  }
  /* 组词只取前 2 个两字词；实在没有两字词时退回 1 个单字词（那一个只描红） */
  function practiceWords(ch) {
    var words = infoOf(ch).words || [], two = [], one = [];
    words.forEach(function (w) {
      if (typeof w !== 'string') return;
      var s = w.replace(/\s+/g, '');
      if (s.length === 2) two.push(s);
      else if (s.length === 1) one.push(s);
    });
    return two.length ? two.slice(0, 2) : one.slice(0, 1);
  }
  /* 组词里出现、但不在当前生字表里的字，也要预取笔画数据（描红用） */
  function wordChars(chars) {
    var seen = {}, out = [];
    chars.forEach(function (ch) {
      practiceWords(ch).forEach(function (w) {
        for (var i = 0; i < w.length; i++) {
          var c = w.charAt(i);
          if (chars.indexOf(c) < 0 && !seen[c]) { seen[c] = 1; out.push(c); }
        }
      });
    });
    return out;
  }

  /* ---------------- 格子 / 字形 ---------------- */
  var POS = { '左上': '左上', '中上': '上方', '右上': '右上', '左中': '左侧', '中中': '中间', '右中': '右侧', '左下': '左下', '中下': '下方', '右下': '右下' };
  function posName(x, y) {
    return POS[(x < 341 ? '左' : x < 683 ? '中' : '右') + (y < 341 ? '上' : y < 683 ? '中' : '下')];
  }
  /* 田字格 / 米字格：外框 + 横竖中线（米字格再加两条对角线）全部黑色实线；
     空格（dash）只把外框画成虚线，用来和描红格区分。线宽 / 虚线节距见 style.css 的
     .zgrid 规则（vector-effect:non-scaling-stroke，按 mm 固定，不随格子缩放变细）。 */
  function grid(w, mi, dash) {
    w = w || 22;
    var g = svgTag('g');
    g.setAttribute('class', 'zgrid');
    var rect = svgTag('rect');
    rect.setAttribute('x', w / 2); rect.setAttribute('y', w / 2);
    rect.setAttribute('width', 1024 - w); rect.setAttribute('height', 1024 - w);
    rect.setAttribute('fill', 'none'); rect.setAttribute('stroke', GRID_INK); rect.setAttribute('stroke-width', w);
    if (dash) rect.setAttribute('class', 'zdash');   /* 空格：外框也画虚线，和描红格区分 */
    g.appendChild(rect);
    var lines = [[512, 0, 512, 1024], [0, 512, 1024, 512]];
    if (mi) lines.push([0, 0, 1024, 1024], [1024, 0, 0, 1024]);     // 米字格：加两条对角线
    lines.forEach(function (a) {
      var l = svgTag('line');
      l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', a[2]); l.setAttribute('y2', a[3]);
      l.setAttribute('stroke', GRID_INK); l.setAttribute('stroke-width', w * 0.7);
      g.appendChild(l);
    });
    return g;
  }
  function glyph(strokes, fill, upto) {
    var g = svgTag('g');
    g.setAttribute('transform', 'translate(0,900) scale(1,-1)');
    (upto ? strokes.slice(0, upto) : strokes).forEach(function (d, i) {
      var p = svgTag('path');
      p.setAttribute('d', d);
      p.setAttribute('fill', fill || (upto ? (i === upto - 1 ? '#c62828' : '#1c1c1c') : '#1c1c1c'));
      g.appendChild(p);
    });
    return g;
  }
  /* 笔顺分解累加格：画前 step 笔；**最后一笔红、之前的笔黑**（跟手抄习惯一致），
     不是全淡红——淡红是描红（glyphTrace）的事。 */
  function glyphStep(strokes, step) {
    var g = svgTag('g');
    g.setAttribute('transform', 'translate(0,900) scale(1,-1)');
    strokes.slice(0, step).forEach(function (d, i) {
      var p = svgTag('path');
      p.setAttribute('d', d);
      p.setAttribute('fill', i === step - 1 ? '#d0342c' : '#1c1c1c');
      g.appendChild(p);
    });
    return g;
  }
  /* 笔顺描红：第 step 格画前 step 笔，全部用描红淡红（能描），最后一格即整字 */
  function glyphTrace(strokes, step) {
    var g = svgTag('g');
    g.setAttribute('transform', 'translate(0,900) scale(1,-1)');
    strokes.slice(0, step).forEach(function (d) {
      var p = svgTag('path');
      p.setAttribute('d', d);
      p.setAttribute('fill', '#f2adad');
      g.appendChild(p);
    });
    return g;
  }
  /* 单笔：只画第 idx 笔；默认红色（笔顺分解），基础笔画的描红传淡红 */
  function glyphSingle(strokes, idx, fill) {
    var g = svgTag('g');
    g.setAttribute('transform', 'translate(0,900) scale(1,-1)');
    var p = svgTag('path');
    p.setAttribute('d', strokes[idx]);
    p.setAttribute('fill', fill || '#c62828');
    g.appendChild(p);
    return g;
  }
  /* 笔画标号：空心圆圈 + 浅色数字 —— 不填充，不遮住笔画本体 */
  function numberLayer(medians) {
    var g = svgTag('g');
    (medians || []).forEach(function (med, i) {
      if (!med || !med.length) return;
      var x = med[0][0], y = 900 - med[0][1];
      var c = svgTag('circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 98);
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', '#f0bdbd');
      c.setAttribute('stroke-width', '26');
      g.appendChild(c);
      var t = svgTag('text');
      t.setAttribute('x', x); t.setAttribute('y', y + 4);
      t.setAttribute('fill', '#d98b8b');
      t.setAttribute('stroke', '#ffffff');        // 白描边让数字压在笔画上也看得清（不是填充，不遮字）
      t.setAttribute('stroke-width', '22');
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('font-size', '132');
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
      t.setAttribute('font-family', '-apple-system,sans-serif'); t.setAttribute('font-weight', '600');
      t.textContent = i + 1;
      g.appendChild(t);
    });
    return g;
  }

  /* 笔顺行的笔画标号：右上角小数字（空心白描边，不挡笔画） */
  function numberBadge(n) {
    var t = svgTag('text');
    t.setAttribute('class', 'znumbadge');
    t.setAttribute('x', '952'); t.setAttribute('y', '152');
    t.setAttribute('fill', '#d98b8b');
    t.setAttribute('stroke', '#ffffff');
    t.setAttribute('stroke-width', '22');
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('font-size', '150');
    t.setAttribute('text-anchor', 'end');
    t.setAttribute('font-family', '-apple-system,sans-serif');
    t.setAttribute('font-weight', '600');
    t.textContent = String(n);
    return t;
  }

  function svgCell(data, mode, step, opts) {
    var s = svgTag('svg');
    s.setAttribute('viewBox', '0 0 1024 1024');
    s.setAttribute('class', 'cell');
    /* 综合练习的笔顺行只画红色笔画，不要田字格外框 / 十字线（opts.noGrid） */
    if (!(opts && opts.noGrid)) s.appendChild(grid(cfg.grid === 'mi' ? 18 : 22, cfg.grid === 'mi', opts && opts.dash));
    if (data && data.s) {
      if (mode === 'model') {
        s.appendChild(glyph(data.s, '#1c1c1c'));
        if (cfg.numbers) s.appendChild(numberLayer(data.m));
      } else if (mode === 'red') s.appendChild(glyph(data.s, '#c62828'));
      else if (mode === 'redstep') s.appendChild(glyph(data.s, null, step));
      else if (mode === 'trace') s.appendChild(glyph(data.s, '#f2adad'));
      else if (mode === 'tracestep') s.appendChild(glyphTrace(data.s, step));
      else if (mode === 'step') s.appendChild(glyphStep(data.s, step));
      else if (mode === 'single') s.appendChild(glyphSingle(data.s, step));
      else if (mode === 'singletrace') s.appendChild(glyphSingle(data.s, step, '#f2adad'));
    }
    if (opts && opts.number) s.appendChild(numberBadge(opts.number));
    return s;
  }
  /* ---------------- 单字块 ---------------- */
  function buildBlock(ch, allData, idx) {
    if (cfg.layout === 'zonghe') return buildZongheBlock(ch, allData, idx);
    if (cfg.layout === 'copy') return buildCopyBlock(ch, allData, idx);
    var data = allData[ch] || { s: null, m: [] };
    var info = (window.LESSON && window.LESSON[ch]) || null;
    var py = (info && info.py) || (window.PINYIN && window.PINYIN[ch]) || '';
    var names = (info && info.strokes) || null;
    var b = el('section', 'block');

    var head = el('div', 'bhead');
    var bi = el('div', 'binfo');
    var line1 = el('div');
    line1.appendChild(el('span', 'bchar', ch));
    if (cfg.pinyin && py) line1.appendChild(el('span', 'bpy', py));
    bi.appendChild(line1);

    var meta = el('div', 'bmeta');
    if (data.s) meta.appendChild(el('span', '', data.s.length + ' 画'));
    else meta.appendChild(el('span', 'warn', '（该字笔画数据没下载到，网络恢复后会自动重试）'));
    if (cfg.words && info && info.words && info.words.length) {
      meta.appendChild(el('span', '', ' · '));
      meta.appendChild(el('span', 'words', '组词：' + info.words.join('、')));
    }
    if (cfg.idioms && info && info.idioms && info.idioms.length) {
      meta.appendChild(el('span', '', ' · '));
      meta.appendChild(el('span', 'idioms', '成语：' + info.idioms.join('、')));
    }
    bi.appendChild(meta);
    head.appendChild(bi);

    if (cfg.strokes && data.s) {
      var strip = el('div', 'strip');
      data.s.forEach(function (_, i) {
        var item = el('div', 'sitem');
        var s = svgTag('svg');
        s.setAttribute('viewBox', '0 0 1024 1024');
        s.appendChild(grid(14, false));
        s.appendChild(glyph(data.s, null, i + 1));
        item.appendChild(s);
        var lb = el('div', 'lb');
        lb.appendChild(el('b', '', String(i + 1)));
        lb.appendChild(document.createTextNode(' ' + (names ? names[i] : '')));
        item.appendChild(lb);
        strip.appendChild(item);
      });
      head.appendChild(strip);
    }
    b.appendChild(head);

    var nStrokes = data.s ? data.s.length : 0;
    var stepMode = cfg.strokeTrace && nStrokes > 1;
    var traceN = stepMode ? Math.min(nStrokes, cfg.perRow) : Math.min(cfg.trace, cfg.perRow - 1);
    for (var r = 0; r < cfg.rows; r++) {
      var row = el('div', 'row');
      for (var c = 0; c < cfg.perRow; c++) {
        var mode = 'blank', step = 0;
        if (r === 0) {
          if (stepMode) { if (c < traceN) { mode = 'step'; step = c + 1; } }
          else if (c === 0) mode = 'model';
          else if (c <= traceN) mode = 'trace';
        }
        row.appendChild(svgCell(data, mode, step));   /* 第二行起一律空格，不再出现描红 */
      }
      b.appendChild(row);
    }

    return b;
  }

  /* ---------------- 综合练习块：v6 版式，一字一块 ---------------- */
  /* 块内从上到下（行）：
     ⓪ 标题行：序号 + 字 + 拼音
     ⓪b 信息条：部首/画数 + 组词 + 成语 + 释义（10pt 浅灰，有就显示；成语/释义读
        window.ZH_DETAIL，读不到就不显示）
     ⓪c 笔顺条（勾选「笔顺条」才出现）：每笔一个小图 + 笔画名，放在头部右侧，
        和「每字一行」的笔顺条一致
     ① 笔顺分解行：完整红字 + 冒号 + 逐笔累加（红），例如「女：ㄑ 女 女」；
        不要田字格外框 / 十字线，行内不足版心宽时后面留白，不补空格
     ② 笔顺描红行：笔画数格淡红逐笔累加，最后一格整字，能描；每格带田字格、不补格
     ③ 笔顺空白行：笔画数格空白田字格（孩子照着写每一笔）
     ④ 整字行：前 3 格描红，每格上方一条四线格 + 淡红描红拼音；其余格子是
        「上面空四线格 + 下面空田字格」的组合格，补满 n 格
     ⑤ 组词行：最多 2 个词，每词一行 = 红色拼音 + 描红 + 空白组合格补满 n 格
     整字行前 3 格的拼音用淡红（和描红字同色），四线格与组词行一致；笔顺行不显示拼音。
     n 由版心宽度算：floor((版心宽 + 间距) / (格宽 + 间距))，限制 4 ≤ n ≤ 12。
     勾选「笔画标号」时，笔顺行每格右上角标 1/2/3…。
     拼音开关关掉：整字行 / 组词行的四线格一起隐藏，田字格与描红保留。
     组词数据缺失：不出组词行。笔画数据缺失：笔顺三行不出，整字行用楷体淡红字兜底描红。
     紧凑模式（compact）：格宽固定 10mm、跳过 ③ 笔顺空白行、⑤ 只留第一个组词、
     块间距 4mm → 2mm；实测块高约 72.5mm，A4 一页 3 块。 */
  function buildZongheBlock(ch, allData, idx) {
    var data = allData[ch] || { s: null, m: [] };
    var py = pyOf(ch);
    var cell = zCellMM();
    var gap = zGapMM();
    var cols = zCols(cell);
    var hasStrokes = !!(data && data.s && data.s.length);
    var strokes = hasStrokes ? data.s.length : 0;
    var b = el('section', 'block zblock');
    b.setAttribute('data-char', ch);
    b.setAttribute('data-strokes', String(strokes));
    b.setAttribute('data-cols', String(cols));
    b.setAttribute('data-cell-mm', cell.toFixed(2));
    b.setAttribute('data-gap-mm', gap.toFixed(2));
    if (!cfg.pinyin) b.classList.add('nopy');      /* 拼音关闭：四线格在 DOM 里，由 CSS 隐藏 */
    if (isZCompact()) b.classList.add('zcompact');  /* 10mm 格 / 无笔顺空白行 / 1 个组词 */

    /* 块宽 = n 格整字行的宽度；笔顺行比它窄时左对齐、右侧留白（不补空格），
       笔画特别多时笔顺行格子自动缩小，保证不超出版心。 */
    var rowW = cols * cell + (cols - 1) * gap;
    b.style.width = rowW.toFixed(2) + 'mm';
    b.style.maxWidth = '100%';

    /* ⓪ 标题行 + 信息条（勾了笔顺条时，笔顺条放在头部右侧，和「每字一行」一致） */
    var withStrip = cfg.strokes && hasStrokes;
    var head = buildZHead(ch, py, idx, withStrip ? 0 : rowW);
    var info = buildZInfo(ch, data, withStrip ? 0 : rowW);
    if (withStrip) {
      var hw = el('div', 'zheadwrap');
      hw.style.width = rowW.toFixed(2) + 'mm';
      var hc = el('div', 'zheadcol');
      hc.appendChild(head);
      if (info) hc.appendChild(info);
      hw.appendChild(hc);
      hw.appendChild(buildZStrip(ch, data));
      b.appendChild(hw);
    } else {
      b.appendChild(head);
      if (info) b.appendChild(info);
    }

    /* ①②③ 笔顺分解 / 笔顺描红 / 笔顺空白（格数 = 笔画数）
       紧凑模式去掉笔顺空白行（描红行仍可多描一遍），省一行高度。 */
    if (hasStrokes) {
      b.appendChild(buildStrokeRow(data, strokes, rowW));
      b.appendChild(buildStrokeTraceRow(data, strokes, rowW));
      if (!isZCompact()) b.appendChild(buildStrokeBlankRow(strokes, rowW));
    }

    /* ④ 整字行：3 格描红 + 组合格补满 */
    b.appendChild(buildWholeRow(ch, data, cols));

    /* ⑤ 组词行：最多 2 个词，每词一行；紧凑模式只留第一个词 */
    appendWordRows(b, ch, allData, cols);

    return b;
  }

  /* ⓪ 标题行：序号 + 字 + 拼音 */
  function buildZHead(ch, py, idx, width) {
    var h = el('div', 'zhead');
    if (width) h.style.width = width.toFixed(2) + 'mm';
    h.appendChild(el('span', 'zidx', seqLabel(idx)));
    h.appendChild(el('span', 'zchar', ch));
    if (cfg.pinyin && py) h.appendChild(el('span', 'zheadpy', py));
    return h;
  }
  /* ⓪b 信息条：一行 10pt 浅灰小字，只有查得到的数据才显示 */
  function buildZInfo(ch, data, width) {
    var bits = [];
    var n = data && data.s ? data.s.length : 0;
    var a = (window.LESSON && window.LESSON[ch]) || null;
    if (!n && a && a.strokes && a.strokes.length) n = a.strokes.length;
    var rad = radicalOf(ch);
    if (rad && rad.label && n) bits.push('部首 ' + rad.label + ' · ' + n + ' 画');
    else if (n) bits.push(n + ' 画');
    var info = infoOf(ch);
    var words = (info.words || []).slice(0, 2);
    if (words.length) bits.push('组词：' + words.join('、'));
    /* 成语/释义优先读 window.ZH_DETAIL（可能还没加载 / 文件不存在），
       读不到再退回原有数据源；两者都没有就不显示这一项 */
    var idioms = zDetailIdioms(ch);
    if (!idioms.length) idioms = info.idioms || [];
    idioms = idioms.slice(0, 2);
    if (idioms.length) bits.push('成语：' + idioms.join('、'));
    var mean = zDetailDef(ch) || meaningOf(ch);
    if (mean) bits.push('释义：' + mean);
    if (!bits.length) return null;
    var d = el('div', 'zinfo');
    if (width) d.style.width = width.toFixed(2) + 'mm';
    d.setAttribute('data-role', 'info');
    bits.forEach(function (t, i) {
      if (i) d.appendChild(el('span', 'zsep', ' · '));
      d.appendChild(el('span', 'zit', t));
    });
    return d;
  }
  /* ⓪c 笔顺条：每笔一个小图 + 笔画名，和「每字一行」顶部那条一致 */
  function buildZStrip(ch, data) {
    var info = (window.LESSON && window.LESSON[ch]) || null;
    var names = (info && info.strokes) || null;
    var strip = el('div', 'strip zstrip');
    data.s.forEach(function (_, i) {
      var item = el('div', 'sitem');
      var s = svgTag('svg');
      s.setAttribute('viewBox', '0 0 1024 1024');
      s.appendChild(grid(14, false));
      s.appendChild(glyph(data.s, null, i + 1));
      item.appendChild(s);
      var lb = el('div', 'lb');
      lb.appendChild(el('b', '', String(i + 1)));
      if (names && names[i]) lb.appendChild(document.createTextNode(' ' + names[i]));
      item.appendChild(lb);
      strip.appendChild(item);
    });
    return strip;
  }
  /* 四线格拼音格工厂：zUnit 里给组词行用 */
  function zTianBlankCell(dash) {
    var c = el('div', 'zcell zblank');
    c.appendChild(svgCell(null, 'blank', 0, { dash: dash !== false }));
    return c;
  }
  function zTraceCell(ch, data) {
    var c = el('div', 'zcell ztracecell');
    if (data && data.s) c.appendChild(svgCell(data, 'trace'));
    else {
      c.appendChild(svgCell(null, 'blank', 0));
      c.appendChild(el('span', 'zchartrace', ch));
    }
    return c;
  }
  function zPracticeUnit() {
    return zUnit('', zTianBlankCell(true));
  }

  /* ① 笔顺分解行：1 个完整红字 + 冒号 + N 个逐笔累加格（红）。
     不要田字格外框 / 十字线；不足版心宽时右侧留白，不再补空田字格。
     勾选「笔画标号」时每格右上角标 1/2/3…；笔画特别多时整行格子自动缩小。 */
  function buildStrokeRow(data, strokes, rowW) {
    var row = zRow('stroke', 'zstrokerow', strokes + 1);
    row.setAttribute('aria-label', '笔顺分解');
    var cell = zFitCellMM(strokes + 2, rowW);       /* 范字 + 冒号 + 笔画数格 */
    if (cell < zCellMM()) row.style.setProperty('--zcell', cell.toFixed(2) + 'mm');

    var mc = el('div', 'zcell zsmodel');
    mc.appendChild(svgCell(data, 'red', 0, { noGrid: true }));
    row.appendChild(mc);

    row.appendChild(el('span', 'zcolon', '：'));

    for (var k = 1; k <= strokes; k++) {
      var sc = el('div', 'zcell zstep');
      sc.setAttribute('data-step', String(k));
      /* 每格都是「前 k 笔」累加：之前的笔黑、新一笔红；最后一格 k=总笔画 即整字 */
      sc.appendChild(svgCell(data, 'redstep', k, { noGrid: true, number: cfg.numbers ? k : 0 }));
      row.appendChild(sc);
    }
    return row;
  }
  /* ② 笔顺描红行：笔画数格，第 1 格第 1 笔、第 2 格前 2 笔……最后一格整字，
     全部是描红淡红（能描）；每格带田字格，不足版心宽时留白不补格。 */
  function buildStrokeTraceRow(data, strokes, rowW) {
    var row = zRow('stroketrace', 'zstroketracerow', strokes);
    row.setAttribute('aria-label', '笔顺描红');
    var cell = zFitCellMM(strokes, rowW);
    if (cell < zCellMM()) row.style.setProperty('--zcell', cell.toFixed(2) + 'mm');

    for (var k = 1; k <= strokes; k++) {
      var sc = el('div', 'zcell zstep ztracestep');
      sc.setAttribute('data-step', String(k));
      sc.appendChild(svgCell(data, 'tracestep', k));
      row.appendChild(sc);
    }
    return row;
  }
  /* ③ 笔顺空白行：笔画数格空白田字格（孩子照着写每一笔） */
  function buildStrokeBlankRow(strokes, rowW) {
    var row = zRow('strokeblank', 'zstrokeblankrow', strokes);
    row.setAttribute('aria-label', '笔顺空白');
    var cell = zFitCellMM(strokes, rowW);
    if (cell < zCellMM()) row.style.setProperty('--zcell', cell.toFixed(2) + 'mm');
    for (var k = 0; k < strokes; k++) row.appendChild(zTianBlankCell(true));
    return row;
  }
  /* ④ 整字行：前 3 格描红，每格上方补一条四线格 + 淡红描红拼音；其余是
     「空四线 + 空田字格」组合格，补满 n 格。 */
  function buildWholeRow(ch, data, cols) {
    var row = zRow('whole', 'zwholerow', cols);
    var py = pyOf(ch);
    row.setAttribute('data-py', py);
    for (var i = 0; i < cols; i++) {
      row.appendChild(i < 3
        ? zUnit(py, zTraceCell(ch, data), PY_TRACE_INK)
        : zPracticeUnit());
    }
    return row;
  }

  /* 课堂抄写（对韵歌格式）块：一行 = 拼音四线格 + 3 格（首格描红、后两格空白抄写）
     + 右侧 (词)(词) 描红组词（不带拼音）。组词数据缺失时只出字行，不硬造词。 */
  function buildCopyBlock(ch, allData, idx) {
    var data = allData[ch] || { s: null, m: [] };
    var py = pyOf(ch);
    var b = el('section', 'block');
    /* 笔画行：范字 + 逐笔累加（红），放在抄写行上方，先看笔顺再抄 */
    var nStroke = (data && data.s && data.s.length) || 0;
    if (nStroke) {
      var pw = paperInfo();
      var srow = buildStrokeRow(data, nStroke, pw.cw);
      /* 笔顺行是辅助行，格子收小（不超过 9mm），别跟抄写行一样大 */
      srow.style.setProperty('--zcell', Math.min(zCellMM(), 9).toFixed(2) + 'mm');
      b.appendChild(srow);
    }
    var row = zRow('copy', 'zcopyrow', 4);
    row.setAttribute('data-py', py);
    row.setAttribute('aria-label', ch + ' ' + py);
    var i;
    /* 最前面：全黑范字 + 黑拼音——描红淡红在灯光下容易看不清，给个实色参照 */
    var mc = el('div', 'zcell');
    if (data && data.s) mc.appendChild(svgCell(data, 'model'));
    else mc.appendChild(el('span', 'zcharink', ch));
    row.appendChild(zUnit(py, mc, '#1c1c1c'));
    /* 描红格：字淡红可描，拼音也淡红配套；只有最前范字格用黑拼音 */
    row.appendChild(zUnit(py, zTraceCell(ch, data), PY_TRACE_INK));
    row.appendChild(zUnit('', zTianBlankCell(true)));
    row.appendChild(zUnit('', zTianBlankCell(true)));
    /* 组词：滤掉笔画过多的字（一年级写不动，如「喝」12 画），滤空就不出组词段 */
    var words = cfg.words ? practiceWords(ch).slice(0, 2) : [];
    words = words.filter(function (w) {
      for (var k = 0; k < w.length; k++) {
        var d = allData[w.charAt(k)];
        if (d && d.s && d.s.length > 10) return false;
      }
      return true;
    });
    words.forEach(function (w) {
      var g = el('div', 'zcopyword');
      g.setAttribute('data-word', w);
      g.setAttribute('aria-label', w);
      g.appendChild(el('span', 'zparen', '（'));
      for (var k = 0; k < w.length; k++) g.appendChild(zTraceCell(w.charAt(k), allData[w.charAt(k)]));
      g.appendChild(el('span', 'zparen', '）'));
      /* 组词描红比主字描红再淡一档，避免一年级觉得太深 */
      var ps = g.querySelectorAll('path');
      for (var pi = 0; pi < ps.length; pi++) ps[pi].setAttribute('fill', '#f8d7d7');
      row.appendChild(g);
    });
    b.appendChild(row);
    return b;
  }

  function zRow(kind, cls, cells) {
    var r = el('div', 'zrow ' + cls);
    r.setAttribute('data-kind', kind);
    r.setAttribute('data-row', kind);
    if (cells) r.setAttribute('data-cells', String(cells));
    return r;
  }
  /* 四线格（SVG）：4 条线在 0 / space / 2*space / 3*space；拼音 <text> 的 y = 2*space，
     基线正好压在第三条线上。横坐标直接用 mm，getBBox() 量出来就是 mm。
     字号由 fitPinyin() 按 x 高（fs = space / xRatio）统一设置，长音节再横向缩。 */
  function pyGridSVG(w, py, pyColor) {
    var s = svgTag('svg');
    s.setAttribute('class', 'zpygrid');
    s.setAttribute('viewBox', '0 0 ' + w.toFixed(3) + ' ' + ZPYH);
    s.setAttribute('preserveAspectRatio', 'none');
    /* [y, 线宽, 颜色, 虚线]：四条线全黑；上下两条实线略粗，中间两条细虚线。
       这里 viewBox 直接用 mm（宽 = 格宽 mm、高 6mm），所以线宽 0.32 / 0.28 就是 mm。 */
    [[0, '.32', GRID_INK, ''],
      [ZPYSPACE, '.28', GRID_INK, '.8 .6'],
      [2 * ZPYSPACE, '.28', GRID_INK, '.8 .6'],
      [3 * ZPYSPACE, '.32', GRID_INK, '']].forEach(function (a) {
      var l = svgTag('line');
      l.setAttribute('x1', '0'); l.setAttribute('x2', w.toFixed(3));
      l.setAttribute('y1', a[0].toFixed(3)); l.setAttribute('y2', a[0].toFixed(3));
      l.setAttribute('stroke', a[2]);
      l.setAttribute('stroke-width', a[1]);
      if (a[3]) l.setAttribute('stroke-dasharray', a[3]);
      l.setAttribute('stroke-linecap', 'butt');
      s.appendChild(l);
    });
    if (py) {
      var t = svgTag('text');
      /* 描红格的拼音传淡红，和上面的描红字同色；组词行默认实红 */
      var ink = pyColor || PY_INK;
      t.setAttribute('class', pyColor ? 'zpytext zpytext-trace' : 'zpytext');
      t.setAttribute('x', (w / 2).toFixed(3));
      t.setAttribute('y', (2 * ZPYSPACE).toFixed(3));   /* 第三条线 = 基线 */
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', pyFontMM().toFixed(4));
      /* 拼音加粗：细笔画在打印/灯光下容易发虚 */
      t.setAttribute('font-weight', '700');
      t.setAttribute('fill', ink);
      /* 内联 style 优先于 .zpytext-trace 的 CSS fill，传自定义色才压得住 */
      t.style.fill = ink;
      t.setAttribute('lang', 'zh-Latn-pinyin');
      t.textContent = py;
      s.appendChild(t);
    }
    return s;
  }
  /* 一个「四线格 + 田字格」单位：上下同宽，拼音正对格子。
     拼音栏始终渲染，关闭拼音时由 .nopy 统一 display:none（田字格不受影响）。
     pyColor 可选：传淡红给描红格用，不传就是组词行的实红。 */
  function zUnit(py, cell, pyColor) {
    var u = el('div', 'zunit');
    var bar = el('div', 'zpybar');
    if (pyColor) bar.className += ' zpybar-trace';
    bar.appendChild(pyGridSVG(zCellMM(), py || '', pyColor));
    u.appendChild(bar);
    u.appendChild(cell);
    return u;
  }

  /* 组词行：最多 2 个词（紧凑模式只留第一个），每词一行，整行补满 n 格。
     每格 = 红色拼音 + 描红（词里每个字一格），剩下的格用「空四线 + 空田字」
     组合格补齐，右端与其它行对齐。组词数据缺失时整段不渲染；
     拼音关闭时只藏四线格，田字格照常显示。 */
  function appendWordRows(block, ch, allData, cols) {
    if (!cfg.words) return;
    var words = practiceWords(ch);
    if (isZCompact()) words = words.slice(0, 1);   /* 紧凑模式只练第一个词 */
    if (!words.length) return;
    words.forEach(function (w) {
      var pys = [], i;
      for (i = 0; i < w.length; i++) pys.push(pyOf(w.charAt(i)));
      var row = zRow('word', 'zwordrow', cols);
      row.setAttribute('data-word', w);
      row.setAttribute('data-py', pys.join(' '));   /* 整词拼音留档，便于核对/读屏 */
      row.setAttribute('aria-label', w + ' ' + pys.join(' '));

      /* 描红格：每格上方红色拼音；词里的字各占一格 */
      var used = 0;
      for (i = 0; i < w.length && used < cols; i++, used++) {
        row.appendChild(zUnit(pys[i], zTraceCell(w.charAt(i), allData[w.charAt(i)])));
      }
      /* 空白组合格：每格含空四线格 + 空田字格，补满到 n 格 */
      for (; used < cols; used++) row.appendChild(zPracticeUnit());
      block.appendChild(row);
    });
  }

  /* ---------------- 基础笔画块：一笔一块 ---------------- */
  /* 块内：标题行（01 横 + 例字：一 十）→ 一行 3 格：
     第 1 格描红（例字里对应的那一笔，淡红；取不到 path 时整字淡红兜底）+
     2 个空白田字格。位置 / 大小由 CSS 的 --bhcell / --bhblock 控制，一块约 30mm 高。 */
  function bhBlankCell() {
    var c = el('div', 'bhcell');
    c.appendChild(svgCell(null, 'blank', 0, { dash: true }));
    return c;
  }
  function buildBihuaBlock(item, idx, data) {
    var name = String((item && item.name) || '');
    var ex = String((item && item.example) || '');
    var ch = bihuaChar(item);
    var b = el('section', 'block bblock');
    b.setAttribute('data-bihua', name);
    b.setAttribute('data-char', ch);
    b.setAttribute('aria-label', pad2(idx + 1) + ' ' + name + '，例字 ' + ex);
    if (data && data.s) b.setAttribute('data-stroke', String(bihuaIdx(name, ch, data) + 1));

    var head = el('div', 'bhhead');
    var left = el('div', 'bhleft');
    left.appendChild(el('span', 'bhno', pad2(idx + 1)));
    left.appendChild(document.createTextNode(' '));
    left.appendChild(el('span', 'bhname', name));
    head.appendChild(left);

    var right = el('div', 'bhex');
    right.appendChild(el('span', 'bhexlb', '例字：' + ex));
    if (cfg.pinyin && bhCellMM() >= 20) {
      var py = ex.replace(/[^\u4e00-\u9fa5]/g, '').split('').map(function (c) { return pyOf(c); })
        .filter(function (x) { return !!x; }).join(' ');
      if (py) right.appendChild(el('span', 'bhpy', '· ' + py));
    }
    head.appendChild(right);
    b.appendChild(head);

    var row = el('div', 'bhrow');
    var tc = el('div', 'bhcell bhtrace');
    if (data && data.s && data.s.length) {
      tc.appendChild(svgCell(data, 'singletrace', bihuaIdx(name, ch, data)));
    } else {
      /* CDN 不可用：例字整体淡红描红 + 空格，仍然能描能写 */
      tc.appendChild(svgCell(null, 'blank', 0));
      tc.appendChild(el('span', 'zchartrace', ch || name));
      tc.className += ' bhfallback';
    }
    row.appendChild(tc);
    row.appendChild(bhBlankCell());
    row.appendChild(bhBlankCell());
    b.appendChild(row);
    return b;
  }
  /* 基础笔画每页固定 8 块（4 行 × 2 列）；32 个笔画 = 4 页。 */
  var BIHUA_PER_PAGE = 8;
  function paintBihua(items, allData) {
    applyVars();
    var preview = $('#preview');
    var blocks = items.map(function (it, i) {
      return buildBihuaBlock(it, i, allData[bihuaChar(it)] || { s: null, m: [] });
    });
    var total = Math.max(1, Math.ceil(blocks.length / BIHUA_PER_PAGE));
    preview.innerHTML = '';
    for (var pi = 0; pi < total; pi++) {
      var wrap = el('div', 'sheet-wrap');
      var sheet = el('div', 'sheet bhsheet');
      var t = el('div', 'sheettitle');
      t.appendChild(el('h1', '', cfg.headText || '写字练习'));
      t.appendChild(el('div', 'sub', '基础笔画 ' + items.length + ' 个 · '
        + (cfg.grid === 'mi' ? '米字格' : '田字格') + ' · ' + cfg.paper
        + (cfg.orient === 'landscape' ? ' 横向' : ' 纵向') + ' · 第 ' + (pi + 1) + ' / ' + total + ' 页'));
      sheet.appendChild(t);

      var grid = el('div', 'bihua-grid');
      blocks.slice(pi * BIHUA_PER_PAGE, (pi + 1) * BIHUA_PER_PAGE).forEach(function (b) { grid.appendChild(b); });
      sheet.appendChild(grid);
      if (cfg.footText) sheet.appendChild(el('div', 'sheetfoot', cfg.footText));
      wrap.appendChild(sheet);
      preview.appendChild(wrap);
    }
    $('#count').textContent = '共 ' + total + ' 页 · 每页 ' + BIHUA_PER_PAGE + ' 个笔画（共 '
      + blocks.length + ' 个笔画）';
    fitPinyin(preview);
    fit();
  }
  /* 基础笔画：只取教材书级 strokes，不用生字表；拼音只为标题里的例字服务。 */
  function renderBihua() {
    var items = bihuaList();
    if (!items.length) {
      $('#preview').innerHTML = '<p class="empty">没有找到基础笔画数据（data/textbook-zh.js 的 strokes）</p>';
      $('#count').textContent = '';
      return;
    }
    var chars = [], seen = {};
    items.forEach(function (it) {
      var c = bihuaChar(it);
      if (c && !seen[c]) { seen[c] = 1; chars.push(c); }
    });
    if (cfg.pinyin && bhCellMM() >= 20 && needPinyin(chars)) {
      $('#status').textContent = '正在准备拼音…';
      loadPinyin().then(renderBihua);
      return;
    }
    $('#status').textContent = '正在准备笔画…';
    Promise.all(chars.map(loadChar)).then(function (list) {
      var all = {};
      chars.forEach(function (c, i) { all[c] = list[i]; });
      paintBihua(items, all);
      var fail = chars.filter(function (c) { return !all[c] || !all[c].s; });
      if (!fail.length) {
        retryLeft = 2;
        $('#status').textContent = '已生成 ' + items.length + ' 个笔画';
      } else if (retryLeft > 0) {
        $('#status').textContent = '⚠ ' + fail.join('、') + ' 的笔画数据没下载到，正在自动换源重试…';
        scheduleStrokeRetry();
      } else {
        $('#status').textContent = '⚠ ' + fail.join('、') + ' 的笔画数据没下载到（已重试），例字改用整字描红';
      }
      syncLabels();
    });
  }

  /* ---------------- 分页 + 渲染 ---------------- */
  function cellMM(p) {
    p = p || paperInfo();
    if (cfg.layout === 'zonghe') return zCellMM();
    if (!cfg.autoCell) return cfg.cell;
    var n = Math.max(1, cfg.perRow);
    return Math.max(8, (p.cw - (n - 1) * cfg.gap) / n);
  }
  /* 综合练习的格子大小：始终听「格子大小」滑块，不受自动铺满影响；
     紧凑模式固定 10mm（勾掉后自动回到滑块值，不改用户设置） */
  var ZCOMPACT_CELL = 10;
  function isZCompact() { return cfg.layout === 'zonghe' && !!cfg.compact; }
  function zCellMM() {
    if (isZCompact()) return ZCOMPACT_CELL;
    var v = parseFloat(cfg.cell);
    if (!(v >= 8 && v <= 40)) v = 12;
    return v;
  }
  /* 综合练习的行内间距：跟着「格子间距」滑块走，和 CSS 的 --zgap 同源，
     这样 n 的计算公式与实际排版一致。 */
  function zGapMM() {
    var v = parseFloat(cfg.gap);
    if (!(v >= 0 && v <= 5)) v = 1.2;
    return v;
  }
  /* 综合练习每行格数：n = floor((版心宽 + 间距) / (格宽 + 间距))，限制 4 ≤ n ≤ 12。
     A4 竖向默认 12mm 格 → 12 格。 */
  function zCols(cell) {
    var c = cell || zCellMM();
    var g = zGapMM();
    var n = Math.floor((paperInfo().cw + 1e-6 + g) / (c + g));
    return Math.max(ZCOLS_MIN, Math.min(ZCOLS_MAX, n));
  }
  /* 某行有 m 格时，为不超目标宽度允许的最大格子（m 大于 n 时用）。
     limitMM 传块宽，笔顺行缩到与其它行同宽；不传则退回版心宽。 */
  function zFitCellMM(m, limitMM) {
    var base = zCellMM(), g = zGapMM();
    var limit = limitMM || paperInfo().cw;
    var fit = (limit - (m - 1) * g) / m;
    return Math.min(base, Math.max(5, fit));
  }
  /* 综合练习的格子再大也不能超过纸张：最少 4 格一排不超版心宽；一块
     （标题+信息条 / 笔顺 / 笔顺描红 / 笔顺空白 / 整字 / 2 组词）不超一页高，
     否则 A5 / 横向 + 大格子会溢出。
     实测块高 ≈ 6×格宽 + 60mm（固定行 + 行距 + 标题信息条 + 四线格栏），
     页眉 + 页脚 + 块间距约 38mm，所以上限 = (版心高 - 92mm) / 6。 */
  function zCellMax() {
    var p = paperInfo();
    var byW = (p.cw - (ZCOLS_MIN - 1) * zGapMM()) / ZCOLS_MIN;
    var byH = (p.ch - 92) / 6;               /* 版心高 - 页眉/页脚/块间距 - 块固定高 */
    return Math.max(8, Math.min(40, Math.floor(Math.min(byW, byH) * 10) / 10));
  }
  /* 基础笔画格子：2 列 × 4 行，格子由纸张反推；一块 = 格子 + 8mm 标题区，约 30mm。
     宽度：每列 (版心宽 - 列间距 6mm) / 2，里面 3 格 + 2×2mm 间距；
     高度：4 行 + 3×4mm 行距 + 标题/页脚预留，取两者较小的，再限 8~22mm。 */
  function bhCellMM() {
    var p = paperInfo();
    var colW = (p.cw - 6) / 2;
    var byW = (colW - 4) / 3;
    var gridH = Math.max(60, p.ch - 46);
    var byH = (gridH - 3 * 4) / 4 - 8;
    var v = Math.min(22, byW, byH);
    return Math.max(8, Math.floor(v * 2) / 2);
  }
  function pySize() {
    var v = parseInt(cfg.pySize, 10);
    if (!(v >= 14 && v <= 26)) v = 18;
    return v;
  }
  /* 用 canvas 实测一次 Andika 的 x 高比例：actualBoundingBoxAscent / fontSize。
     字号 fs = space / xRatio 时，小写字母主体正好占满中间一格。
     字体还没下载完时先量到的是后备字体，等 document.fonts.load 完成会再量一次并重画。 */
  function measureXRatio(force) {
    if (xRatioMeasured && !force) return XRATIO;
    var r = 0;
    try {
      var c = document.createElement('canvas');
      var ctx = c.getContext && c.getContext('2d');
      if (ctx) {
        ctx.font = '100px Andika, "PingFang SC", sans-serif';
        var m = ctx.measureText('x');
        if (m && m.actualBoundingBoxAscent) r = m.actualBoundingBoxAscent / 100;
      }
    } catch (e) { }
    if (r >= 0.35 && r <= 0.75) XRATIO = r;
    xRatioMeasured = true;
    return XRATIO;
  }
  function pyFontMM() { return ZPYSPACE / XRATIO; }
  function applyVars() {
    var p = paperInfo();
    var root = document.documentElement.style;
    root.setProperty('--py', pySize() + 'pt');
    root.setProperty('--cell', cellMM(p).toFixed(2) + 'mm');
    root.setProperty('--gap', cfg.gap + 'mm');
    root.setProperty('--strip', Math.max(7, Math.min(12, Math.round(cellMM(p) * 0.4))) + 'mm');
    /* 综合练习专用：格子 / 四线格高度 / 行距；四线格和格子同宽。
       拼音字号由四线格的单格高决定（fitPinyin 按实测 x 高比例算），不跟「拼音字号」
       滑块走，这样小写字母主体永远正好占中间一格。 */
    root.setProperty('--zcell', zCellMM().toFixed(2) + 'mm');
    root.setProperty('--zpyh', '6mm');
    root.setProperty('--zgap', zGapMM().toFixed(2) + 'mm');
    /* 基础笔画：3 格一行、2 列 × 4 行；块高 = 格子 + 8mm 标题区 */
    var bhc = bhCellMM();
    root.setProperty('--bhcell', bhc.toFixed(2) + 'mm');
    root.setProperty('--bhblock', (bhc + 8).toFixed(2) + 'mm');
    root.setProperty('--pw', p.w + 'mm');
    root.setProperty('--ph', p.h + 'mm');
    var st = $('#pagestyle') || (function () { var e = document.createElement('style'); e.id = 'pagestyle'; document.head.appendChild(e); return e; })();
    st.textContent = '@page{size:' + PAPER[cfg.paper].css + ' ' + cfg.orient + ';margin:11mm 12mm}';
  }
  function setDis(n, dis) {
    if (!n) return;
    n.disabled = !!dis;
    n.style.opacity = dis ? .45 : 1;
  }
  function syncLabels() {
    var z = cfg.layout === 'zonghe';
    var zc = isZCompact();
    var bh = cfg.layout === 'bihua';
    var cp = cfg.layout === 'copy';
    [['perPage', ''], ['perRow', ''], ['cell', 'mm'], ['gap', 'mm'], ['trace', ''], ['rows', ''], ['pySize', 'pt']].forEach(function (p) {
      var v = $('#' + p[0] + 'V'); if (v) v.textContent = cfg[p[0]] + p[1];
      var n = $('#' + p[0]);
      if (n && +n.value !== +cfg[p[0]]) n.value = cfg[p[0]];    // 自动调整后同步滑块位置
      if (n && p[0] === 'perPage') setDis(n, !!cfg.autoPage || bh);
      if (n && p[0] === 'trace') setDis(n, !!cfg.strokeTrace || z || bh || cp);
      if (n && p[0] === 'rows') setDis(n, z || bh || cp);
    });
    var tv = $('#traceV'); if (tv) tv.textContent = (z || bh) ? '固定' : (cfg.strokeTrace ? '按笔顺' : cfg.trace);   /* 放在循环之后，别被覆盖 */
    $$('.seg[data-grid]').forEach(function (x) { x.classList.toggle('on', x.dataset.grid === cfg.grid); });
    $$('.preset').forEach(function (x) { x.classList.toggle('on', x.dataset.preset === cfg.preset); });
    $$('input[type=checkbox]').forEach(function (n) { if (n.id in cfg) n.checked = !!cfg[n.id]; });
    var zcb = $('#zongheCompact'); if (zcb) zcb.checked = !!cfg.compact;
    var p = paperInfo();
    var maxRow = cfg.autoCell ? 16 : Math.max(1, Math.floor((p.cw + cfg.gap) / (cfg.cell + cfg.gap)));
    var bhN = bihuaList().length || 32;
    $('#hintRow').textContent = bh
      ? ('基础笔画：' + bhN + ' 个笔画，每页 ' + BIHUA_PER_PAGE + ' 块（4 行 × 2 列），共 '
        + Math.ceil(bhN / BIHUA_PER_PAGE) + ' 页；格子 ' + bhCellMM().toFixed(1) + 'mm（按纸张固定）')
      : z
        ? ('综合练习：一字一块（' + (zc ? '紧凑：10mm 格 + 笔顺描红 + 整字 + 1 个组词' : '信息条 + 笔顺 + 笔顺描红 + 笔顺空白 + 整字 + 组词') + '），每行 ' + zCols(zCellMM()) + ' 格（按版心补满），每页 ' + (cfg.autoPage ? '约 ' : '') + cfg.perPage + ' 块' + (cfg.autoPage ? '（按块高自动分页）' : ''))
        : cp
          ? '课堂抄写：笔顺分解（范字+逐笔）+ 黑范字 + 描红（黑拼音）+ 2 空格 + (词)(词) 描红组词；描红数 / 行数固定，可调格子大小、间距、组词、拼音。'
          : (cfg.autoCell
          ? '格子自动铺满：每格 ' + cellMM(p).toFixed(1) + 'mm（' + (cfg.perRow) + ' 格/行）'
          : (maxRow < 16 ? (cfg.paper + (cfg.orient === 'landscape' ? ' 横向' : ' 纵向') + ' 每行最多 ' + maxRow + ' 格') : ''));
    setDis($('#cell'), bh ? true : (z ? zc : !!cfg.autoCell));
    setDis($('#perRow'), z || bh || cp);
    setDis($('#autoCell'), z || bh || cp);
    setDis($('#autoPage'), bh);
    setDis($('#strokeTrace'), z || bh || cp);
    /* 基础笔画是固定版式：只留拼音、格型、纸张可用，其余显示开关对它没有意义 */
    setDis($('#numbers'), bh || cp);
    setDis($('#strokes'), bh || cp);
    setDis($('#words'), bh);
    setDis($('#idioms'), bh || cp);
    setDis($('#pySize'), bh);
    /* 「笔顺条」「笔画标号」在综合练习里同样可用，不再禁用 */
    var znote = $('#zongheNote'); if (znote) znote.hidden = !z;
    var zrow = $('#zongheCompactRow'); if (zrow) zrow.hidden = !z;
    var zcnote = $('#zongheCompactNote'); if (zcnote) zcnote.hidden = !(z && zc);
    var bnote = $('#bihuaNote'); if (bnote) bnote.hidden = !bh;
    var rg = $('#reciteGrp'); if (rg) rg.hidden = !cp;   /* 背诵区块只在课堂抄写有意义 */
    var th = $('#traceHint'); if (th) th.hidden = z || bh || cp;
    var cv = $('#cellV');
    if (cv) {
      if (bh) {
        cv.textContent = bhCellMM().toFixed(1) + 'mm（固定）';
        var bn = $('#cell'); if (bn) bn.value = bhCellMM();
      } else if (z && zc) {
        cv.textContent = zCellMM() + 'mm（紧凑）';
        var cn = $('#cell'); if (cn) cn.value = zCellMM();   /* 滑块位置也跟着显示 10mm */
      } else {
        cv.textContent = (!z && cfg.autoCell) ? ('自动 ' + cellMM(p).toFixed(1) + 'mm') : (cfg.cell + 'mm');
      }
    }
  }
  function paint(blocks) {
    applyVars();
    var preview = $('#preview');
    preview.innerHTML = '';
    var measure = el('div', 'sheet measure');
    blocks.forEach(function (b) { measure.appendChild(b); });
    preview.appendChild(measure);

    var heights = blocks.map(function (b) {
      return b.getBoundingClientRect().height + parseFloat(getComputedStyle(b).marginBottom || 0);
    });
    var p = paperInfo();
    /* 综合练习块高（拼音行 + 逐笔 + 描红 + 自写 + 组词行）比其它模板高，
       分页预算要按实际页眉/页脚留白算，否则 3 个字会溢出到第 2 页。
       其它模板保持原来的 10mm / 48px 预算，行为不变。 */
    var isZonghe = cfg.layout === 'zonghe';
    var budget = isZonghe
      ? (p.ch - (cfg.footText ? 11 : 2)) * MM     /* 留 11mm 页脚；没填页脚也留 2mm 余量 */
      : (p.ch - 10) * MM;                          /* 再留 10mm 给页脚 */
    var titleH = isZonghe ? 16 * MM : 48;          /* 综合练习的页眉约 15.5mm，按 16mm 算 */
    /* 纸张/格子变化后，「每页字数」自动收敛到放得下的最大值，而不是抛一堆警告 */
    var autoNote = '';
    if (heights.length) {
      var sample = heights.slice(0, Math.min(6, heights.length));
      var refH = Math.max.apply(null, sample) || 1;              // 用前几个字里最高的，避免低估
      var canFit = Math.max(1, Math.floor((budget - titleH) / refH));
      if (cfg.autoPage) {
        if (cfg.perPage !== canFit) { cfg.perPage = canFit; writeURL(); }
      } else if (cfg.perPage > canFit) {
        cfg.perPage = canFit; autoNote = '（已按纸张自动调到 ' + canFit + '）'; writeURL();
      }
    }
    var pages = [], cur = [], used = 0, forced = 0;
    blocks.forEach(function (b, i) {
      var h = heights[i];
      var lim = budget - (pages.length === 0 ? titleH : 0);
      var overH = cur.length && used + h > lim, overN = !cfg.autoPage && cur.length >= cfg.perPage;
      if (cur.length && (overH || overN)) {
        if (overH && !overN && !cfg.autoPage) forced++;
        pages.push({ items: cur, title: pages.length === 0 }); cur = []; used = 0;
      }
      cur.push(b); used += h;
    });
    if (cur.length) pages.push({ items: cur, title: pages.length === 0 });

    preview.innerHTML = '';
    var total = pages.length;
    pages.forEach(function (pg, pi) {
      var wrap = el('div', 'sheet-wrap');
      var sheet = el('div', 'sheet');
      if (true) {
        var t = el('div', 'sheettitle');
        t.appendChild(el('h1', '', cfg.headText || '写字练习'));
        t.appendChild(el('div', 'sub', '生字 ' + cfg.chars.replace(/[^一-龥]/g, '').length + ' 个 · '
          + (cfg.grid === 'mi' ? '米字格' : '田字格') + ' · ' + cfg.paper
          + (cfg.orient === 'landscape' ? ' 横向' : ' 纵向') + ' · 第 ' + (pi + 1) + ' / ' + total + ' 页'));
        sheet.appendChild(t);
      }
      pg.items.forEach(function (b) { sheet.appendChild(b); });
      if (cfg.footText) sheet.appendChild(el('div', 'sheetfoot', cfg.footText));
      wrap.appendChild(sheet);
      preview.appendChild(wrap);
    });
    var perPageTxt = cfg.perPage + ' 字';
    if (cfg.autoPage && pages.length) {
      var a1 = pages[0].items.length, a2 = pages.length > 1 ? pages[1].items.length : a1;
      perPageTxt = (a1 === a2 ? a1 : a1 + '~' + a2) + ' 字';
    }
    $('#count').textContent = '共 ' + total + ' 页 · 每页 ' + perPageTxt + (cfg.autoPage ? '（自动铺满）' : '') + autoNote
      + (forced ? '（有 ' + forced + ' 页高度不够，建议调小格子或减少行数）' : '');
    fitPinyin(preview);
    fit();
  }
  /* 四线格拼音：字号先按「x 高 = 单格高」定（fs = space / xRatio），
     再按 getBBox() 做横向/纵向收窄：
     - 横：长音节（shēng / zhuāng）左右各留 ≥0.8mm（这里留 0.9mm）；
     - 纵：ǖǘǚǜ 这类叠两个声调符号的字形在 15px 屏显下会顶出第一条线，
       按实际 bbox 收一点字号，保证 top ≥ 0 / bottom ≤ 3*space。 */
  function fitPinyin(scope) {
    if (!cfg.pinyin) return;
    var marginX = 0.9;                 /* 左右各 0.9mm，硬要求 ≥0.8mm */
    var marginTop = 0;                 /* 声调符号最多贴到第一条线，不越线 */
    $$('.zpygrid', scope).forEach(function (g) {
      var t = $('.zpytext', g);
      if (!t) return;
      var vb = g.viewBox && g.viewBox.baseVal;
      var w = (vb && vb.width) || zCellMM();
      var base = pyFontMM();
      var baseY = 2 * ZPYSPACE;
      var fs = base;
      t.style.textRendering = '';
      t.setAttribute('font-size', fs.toFixed(4));
      var bb = t.getBBox();
      /* ǖǘǚǜ 的声调符号叠得最高，15px 屏显的 hinting 会把它撑到第一条线外。
         这类字改用精确轮廓（字形还是 Andika），x 高不变，bbox 也不会越线。 */
      if (bb.y < marginTop) {
        t.style.textRendering = 'geometricPrecision';
        bb = t.getBBox();
      }
      for (var pass = 0; pass < 5; pass++) {
        if (!bb.width) return;
        var s = 1, half = bb.width / 2;
        var off = bb.x + half - w / 2;             /* bbox 中心相对格中心 */
        if (half - off > 0) s = Math.min(s, (w / 2 - marginX) / (half - off));
        if (half + off > 0) s = Math.min(s, (w / 2 - marginX) / (half + off));
        if (bb.y < marginTop) s = Math.min(s, (baseY - marginTop) / (baseY - bb.y));
        if (bb.y + bb.height > ZPYH) s = Math.min(s, (ZPYH - baseY) / (bb.y + bb.height - baseY));
        if (s >= 0.999) break;
        fs = fs * s;
        t.setAttribute('font-size', fs.toFixed(4));
        bb = t.getBBox();                          /* SVG 用户单位 = mm */
      }
    });
  }
  function fit() {
    var box = $('#preview');
    var s = Math.min(1, (box.clientWidth - 8) / (paperInfo().w * MM));
    document.documentElement.style.setProperty('--fit', s);
  }

  /* 背诵课文区块：标题 + 每行一句（楷体），印在课堂抄写最上方 */
  function buildReciteBlock(text) {
    var b = el('section', 'block reciteblock');
    b.appendChild(el('div', 'recitehead', '背诵课文'));
    text.split(/\n+/).forEach(function (ln) {
      ln = ln.replace(/\s+$/g, '');
      if (ln) b.appendChild(el('div', 'reciteline', ln));
    });
    return b;
  }

  function render() {
    if (cfg.layout === 'bihua') { renderBihua(); return; }
    var chars = [];
    cfg.chars.replace(/[^一-龥]/g, '').split('').forEach(function (c) { if (chars.indexOf(c) < 0) chars.push(c); });
    var p = paperInfo();
    /* 综合练习：大格子 + 小纸张时先把格子收进纸张，避免块宽/块高溢出 */
    if (cfg.layout === 'zonghe') {
      var zcap = zCellMax();
      if (cfg.cell > zcap) { cfg.cell = zcap; writeURL(); }
    }
    var maxRow = Math.max(3, Math.floor((p.cw + cfg.gap) / (cfg.cell + cfg.gap)));
    if (cfg.perRow > maxRow) cfg.perRow = maxRow;
    var n = $ ('#perRow'); if (n) { n.max = Math.min(16, Math.max(1, maxRow)); if (+n.value > maxRow) n.value = maxRow; }
    if (!chars.length) { $('#preview').innerHTML = '<p class="empty">请输入要练的生字</p>'; $('#count').textContent = ''; return; }
    /* 综合练习的组词行还要用到词里的其它字，一起预取笔画数据；
       拼音表也按这些字判断，避免「一 → 一个」这种组词拼音缺失 */
    var extra = ((cfg.layout === 'zonghe' || cfg.layout === 'copy') && cfg.words) ? wordChars(chars) : [];
    var needed = chars.concat(extra);
    /* 用到课本 16 字以外的字时才去拉拼音表，拉完再渲染一次 */
    if (needPinyin(needed)) {
      loadPinyin().then(function () { render(); });
    }
    $('#status').textContent = '正在准备字形…';
    Promise.all(needed.map(loadChar)).then(function (list) {
      var data = {};
      needed.forEach(function (c, i) { data[c] = list[i]; });
      var blocks = chars.map(function (c, i) { return buildBlock(c, data, i); });
      if (cfg.layout === 'copy' && cfg.reciteOn && cfg.recite && cfg.recite.replace(/\s+/g, '')) {
        blocks.unshift(buildReciteBlock(cfg.recite.trim()));
      }
      paint(blocks);
      var fail = chars.filter(function (c) { return !data[c].s; });
      if (!fail.length) {
        retryLeft = 2;
        $('#status').textContent = '已生成 ' + chars.length + ' 个字';
      } else if (retryLeft > 0) {
        $('#status').textContent = '⚠ ' + fail.join('、') + ' 的笔画数据没下载到，正在自动换源重试…';
        scheduleStrokeRetry();
      } else {
        $('#status').textContent = '⚠ ' + fail.join('、') + ' 的笔画数据没下载到（已自动重试过），网络恢复后会自动重试';
      }
      syncLabels();
    });
  }

  /* 下载失败后自动再试：最多两轮，网络恢复（online）时额外立刻重试 */
  function scheduleStrokeRetry() {
    if (retryTimer || retryLeft <= 0) return;
    retryTimer = setTimeout(function () {
      retryTimer = 0;
      retryLeft--;
      failAt = {};
      render();
    }, 6000);
  }

  window.addEventListener('online', function () {
    failAt = {};
    retryLeft = 2;
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = 0; }
    render();
  });

  /* ---------------- 控件 ---------------- */
  function applyPreset(id, rerender) {
    if (cfg.layout === 'zonghe' && id !== 'zonghe' && beforeZonghe) {
      Object.assign(cfg, beforeZonghe);
      beforeZonghe = null;
    } else if (id === 'zonghe' && cfg.layout !== 'zonghe') {
      saveBeforeZonghe();
    }
    cfg.preset = id;
    Object.assign(cfg, PRESETS[id]);
    cfg.layout = PRESETS[id].layout || '';
    if (rerender !== false) { onChange(); }
  }
  /* 综合练习 / 基础笔画里改格子/字号/拼音等，模板仍是原模板，别掉回「自定义」 */
  function markCustom() {
    if (cfg.layout !== 'zonghe' && cfg.layout !== 'bihua' && cfg.preset !== 'custom') cfg.preset = 'custom';
  }
  function bind() {
    [['perPage', 'perPage'], ['perRow', 'perRow'], ['cell', 'cell'], ['gap', 'gap'], ['trace', 'trace'], ['rows', 'rows']]
      .forEach(function (kv) {
        var n = $('#' + kv[1]);
        n.value = cfg[kv[0]];
        n.addEventListener('input', function () { cfg[kv[0]] = parseInt(n.value, 10); markCustom(); onChange(); });
      });
    BOOLK.forEach(function (k) {
      var n = $('#' + k); if (!n) return;
      n.checked = !!cfg[k];
      n.addEventListener('change', function () { cfg[k] = n.checked ? 1 : 0; markCustom(); onChange(); });
    });
    /* 紧凑模式：控件 id 是 zongheCompact，配置键是 compact（不在 BOOLK 的 id 约定里） */
    var zcb = $('#zongheCompact');
    if (zcb) {
      zcb.checked = !!cfg.compact;
      zcb.addEventListener('change', function () { cfg.compact = zcb.checked ? 1 : 0; onChange(); });
    }
    /* 拼音字号单独绑：只影响字号，不该把「模板」按钮变成自定义。
       拖的时候先把 CSS 变量改掉（立刻见效），再走 onChange 重排分页 */
    var pyN = $('#pySize');
    if (pyN) {
      pyN.value = pySize();
      var applyPySize = function () {
        cfg.pySize = parseInt(pyN.value, 10);
        document.documentElement.style.setProperty('--py', pySize() + 'pt');
        onChange();
      };
      pyN.addEventListener('input', applyPySize);
      pyN.addEventListener('change', applyPySize);
    }
    $$('.preset').forEach(function (b) { b.addEventListener('click', function () { applyPreset(b.dataset.preset); }); });
    $$('.seg[data-grid]').forEach(function (b) { b.addEventListener('click', function () { cfg.grid = b.dataset.grid; onChange(); }); });
    $('#paper').value = cfg.paper;
    $('#paper').addEventListener('change', function () { cfg.paper = this.value; onChange(); });
    $('#orient').value = cfg.orient;
    $('#orient').addEventListener('change', function () { cfg.orient = this.value; onChange(); });
    $('#chars').value = cfg.chars;
    $('#chars').addEventListener('input', function () { cfg.chars = $('#chars').value; onChange(); });
    $('#headText').value = cfg.headText;
    $('#headText').addEventListener('input', function () { cfg.headText = this.value; onChange(); });
    $('#footText').value = cfg.footText;
    $('#footText').addEventListener('input', function () { cfg.footText = this.value; onChange(); });
    $('#print').addEventListener('click', function () { window.print(); });
    /* 背诵课文（课堂抄写可选）：内置篇目下拉 + 自定义粘贴，存本机不上传 */
    var recOn = $('#reciteOn'), recPick = $('#recitePick'), recTxt = $('#reciteText'), recTimer = null;
    function saveRecite() {
      try { window.localStorage.setItem('tz-recite', cfg.recite); } catch (e) {}
    }
    if (recOn && recTxt) {
      try { cfg.recite = window.localStorage.getItem('tz-recite') || ''; } catch (e) { cfg.recite = ''; }
      recTxt.value = cfg.recite;
      if (recPick && window.RECITE) {
        window.RECITE.forEach(function (r) {
          var o = el('option', '', r.title + (r.by ? ' · ' + r.by : '') + (r.unit ? ' · ' + r.unit : ''));
          o.value = r.id;
          recPick.appendChild(o);
        });
        recPick.addEventListener('change', function () {
          var r = null;
          window.RECITE.forEach(function (x) { if (x.id === recPick.value) r = x; });
          if (!r) return;
          recTxt.value = r.title + (r.by ? ' · ' + r.by : '') + '\n' + r.lines.join('\n');
          cfg.recite = recTxt.value;
          saveRecite();
          render();
        });
      }
      recOn.addEventListener('change', function () {
        cfg.reciteOn = recOn.checked ? 1 : 0;
        render();
      });
      recTxt.addEventListener('input', function () {
        cfg.recite = recTxt.value;
        saveRecite();
        clearTimeout(recTimer);
        recTimer = setTimeout(render, 200);
      });
    }
    $('#copy').addEventListener('click', function () {
      var btn = this;
      (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject())
        .then(function () { btn.textContent = '✓ 已复制'; setTimeout(function () { btn.textContent = '复制分享链接'; }, 1500); })
        .catch(function () { prompt('复制这个链接：', location.href); });
    });
    window.addEventListener('resize', fit);
  }
  var timer = null;
  function onChange() { writeURL(); syncLabels(); clearTimeout(timer); timer = setTimeout(render, 160); }

  readURL();
  bind();
  syncLabels();
  measureXRatio();
  render();
  /* 字体就绪后重排一次：首屏可能在 Andika 下载完之前就用后备字体量了 bbox，
     重排保证 fitPinyin 用的是 Andika 的真实墨迹（x 高 / 行盒/ 声调高度）。 */
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('100px Andika'),
      document.fonts.load('100px AndikaGrid')
    ]).then(function () {
      measureXRatio(true);
      render();
    }).catch(function () { });
  }
})();
