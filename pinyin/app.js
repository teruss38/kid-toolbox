/* 拼音卡 / 拼读练习 —— 纯原生 JS：无框架、无 npm、不联网，全部在本机浏览器里生成。
   写法保持 ES5（var / function / IIFE），双击 file:// 也能直接用。
   三种模式：
     card  拼音卡（声母 / 韵母 / 整体认读，剪开就能用）
     blend 拼读练习（b — a → ba，可带四声）
     tone  四声练习（bā bá bǎ bà 四线三格 + 例字） */
(function () {
  'use strict';

  /* ================================================================== *
   * 一、版面常量（与 style.css 里的 mm 尺寸一一对应，改一处要同步改另一处）
   * ================================================================== */
  var NS = 'http://www.w3.org/2000/svg';
  var MM = 96 / 25.4;                        /* 1mm ≈ 3.78 CSS px，预览缩放用 */
  var PAGE_W = 210;                          /* A4 宽 */
  var CONTENT_W = 186;                       /* 210 − 左右各 12mm */
  var BUDGET = 272;                          /* 正文高度预算：@page 内容区 273mm，留 1mm 余量 */
  var HEAD_H = 8;                            /* .sheet-head 高 */
  var HEAD_GAP = 3;                          /* .sheet-head 下间距 */
  var BODY_H = BUDGET - HEAD_H - HEAD_GAP;   /* 261mm */
  var CARD_W = 93;                           /* 186 / 2 列 */
  var CARD_COLS = 2;
  var CARD_PAD_X = 4;                        /* .kcard 左右内边距 */
  var CARD_PAD_Y = 3;                        /* .kcard 上下内边距 */
  var CARD_EX_H = 7;                         /* 例词行 + 上间距 */
  var BLEND_LEFT = 66;                       /* 拼读行左边算式宽 */
  var CELLS = 4;                             /* 每行几个四线三格 */
  var CELL_GAP = 3;                          /* 格与格之间 */
  var TONE_HEAD = 7;                         /* 四声表列头高 */
  var TONE_LABEL_W = 22;                     /* 四声表左边音节宽 */
  var TONE_GRID_H = 12;                      /* 四声表格子高 */
  var MAX_SYL = 48;                          /* 四声练习最多排多少个音节 */
  var PY_SVG = 'Andika, "Times New Roman", "Liberation Serif", "Songti SC", serif';

  /* ================================================================== *
   * 二、拼音数据：23 声母 / 24 韵母 / 16 整体认读音节 + 例词
   *    例词的拼音都核对过：声调符号落在正确的元音上，例字读音与拼音一致。
   * ================================================================== */
  var INITIALS = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j',
    'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w'];
  var FINALS = ['a', 'o', 'e', 'i', 'u', 'ü', 'ai', 'ei', 'ui', 'ao', 'ou', 'iu',
    'ie', 'üe', 'er', 'an', 'en', 'in', 'un', 'ün', 'ang', 'eng', 'ing', 'ong'];
  var WHOLE = ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi', 'wu', 'yu',
    'ye', 'yue', 'yuan', 'yin', 'yun', 'ying'];

  var COMMON_INIT = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x'];
  var SINGLE_FIN = ['a', 'o', 'e', 'i', 'u', 'ü'];
  var COMPOUND_FIN = ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er'];
  var NASAL_FIN = ['an', 'en', 'in', 'un', 'ün', 'ang', 'eng', 'ing', 'ong'];

  /* 普通话常用音节（399 个）。用来判断「声母 + 韵母」拼不拼得成一个音节，
     也用来校验四声练习里手输的音节。 */
  var SYLLABLES = [
    'a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing',
    'bo bu ca cai can cang cao ce cen ceng cha chai chan chang chao che chen',
    'cheng chi chong chou chu chuai chuan chuang chui chun chuo ci cong cou cu',
    'cuan cui cun cuo da dai dan dang dao de deng di dian diao die ding diu dong',
    'dou du duan dui dun duo e ei en eng er fa fan fang fei fen feng fo fou fu ga',
    'gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo',
    'ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun',
    'huo ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ka kai kan',
    'kang kao ke ken keng kong kou ku kua kuai kuan kuang kui kun kuo la lai lan',
    'lang lao le lei leng li lia lian liang liao lie lin ling liu long lou lu lü',
    'luan lüe lun luo ma mai man mang mao me mei men meng mi mian miao mie min',
    'ming miu mo mou mu na nai nan nang nao ne nei nen neng ni nian niang niao',
    'nie nin ning niu nong nu nü nuan nüe nuo o ou pa pai pan pang pao pei pen',
    'peng pi pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing',
    'qiong qiu qu quan que qun ran rang rao re ren reng ri rong rou ru ruan rui',
    'run ruo sa sai san sang sao se sen seng sha shai shan shang shao she shen',
    'sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su',
    'suan sui sun suo ta tai tan tang tao te teng ti tian tiao tie ting tong tou',
    'tu tuan tui tun tuo wa wai wan wang wei wen weng wo wu xi xia xian xiang',
    'xiao xie xin xing xiong xiu xu xuan xue xun ya yan yang yao ye yi yin ying',
    'yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zha zhai zhan',
    'zhang zhao zhe zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui',
    'zhun zhuo zi zong zou zu zuan zui zun zuo'
  ].join(' ');

  var SYL = {};
  var WHOLE_SET = {};
  (function () {
    var a = SYLLABLES.split(' '), i;
    for (i = 0; i < a.length; i++) if (a[i]) SYL[a[i]] = 1;
    for (i = 0; i < WHOLE.length; i++) WHOLE_SET[WHOLE[i]] = 1;
  })();

  /* 每张卡：大字 + 例词（汉字 + 带声调的拼音） */
  var CARDS = {
    sheng: [
      ['b', '爸', 'bà'], ['p', '跑', 'pǎo'], ['m', '妈', 'mā'], ['f', '飞', 'fēi'],
      ['d', '大', 'dà'], ['t', '兔', 'tù'], ['n', '牛', 'niú'], ['l', '绿', 'lǜ'],
      ['g', '哥', 'gē'], ['k', '口', 'kǒu'], ['h', '喝', 'hē'], ['j', '鸡', 'jī'],
      ['q', '七', 'qī'], ['x', '小', 'xiǎo'], ['zh', '猪', 'zhū'], ['ch', '车', 'chē'],
      ['sh', '手', 'shǒu'], ['r', '人', 'rén'], ['z', '走', 'zǒu'], ['c', '草', 'cǎo'],
      ['s', '三', 'sān'], ['y', '鸭', 'yā'], ['w', '我', 'wǒ']
    ],
    yun: [
      ['a', '阿', 'ā'], ['o', '婆', 'pó'], ['e', '鹅', 'é'], ['i', '笔', 'bǐ'],
      ['u', '书', 'shū'], ['ü', '女', 'nǚ'], ['ai', '爱', 'ài'], ['ei', '杯', 'bēi'],
      ['ui', '水', 'shuǐ'], ['ao', '猫', 'māo'], ['ou', '狗', 'gǒu'], ['iu', '六', 'liù'],
      ['ie', '姐', 'jiě'], ['üe', '雪', 'xuě'], ['er', '儿', 'ér'], ['an', '山', 'shān'],
      ['en', '门', 'mén'], ['in', '林', 'lín'], ['un', '春', 'chūn'], ['ün', '裙', 'qún'],
      ['ang', '糖', 'táng'], ['eng', '灯', 'dēng'], ['ing', '星', 'xīng'], ['ong', '红', 'hóng']
    ],
    zheng: [
      ['zhi', '知', 'zhī'], ['chi', '吃', 'chī'], ['shi', '十', 'shí'], ['ri', '日', 'rì'],
      ['zi', '字', 'zì'], ['ci', '词', 'cí'], ['si', '四', 'sì'], ['yi', '衣', 'yī'],
      ['wu', '五', 'wǔ'], ['yu', '鱼', 'yú'], ['ye', '叶', 'yè'], ['yue', '月', 'yuè'],
      ['yuan', '圆', 'yuán'], ['yin', '音', 'yīn'], ['yun', '云', 'yún'], ['ying', '鹰', 'yīng']
    ]
  };
  var CATS = ['sheng', 'yun', 'zheng'];

  /* 四声练习的例字：一声到四声。没有合适常用字的留空。 */
  var TONE_WORDS = {
    ba: ['八', '拔', '把', '爸'],
    ma: ['妈', '麻', '马', '骂'],
    yi: ['一', '姨', '椅', '意'],
    wu: ['屋', '无', '五', '雾'],
    yu: ['', '鱼', '雨', '玉'],
    ji: ['鸡', '急', '几', '记'],
    qi: ['七', '骑', '起', '气'],
    xi: ['西', '习', '洗', '细'],
    hu: ['呼', '湖', '虎', '户'],
    shu: ['书', '熟', '鼠', '树'],
    zhu: ['猪', '竹', '主', '住'],
    di: ['低', '敌', '底', '弟'],
    tu: ['突', '图', '土', '兔'],
    ke: ['科', '壳', '可', '课']
  };

  /* ================================================================== *
   * 三、标调 / 拼读（纯函数，node 里跑单测用）
   * ================================================================== */
  var TONE_SETS = {
    'a': 'āáǎà', 'o': 'ōóǒò', 'e': 'ēéěè',
    'i': 'īíǐì', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'
  };
  var TONE_DROP = {};                     /* ā → a，用来把带调音节还原成原形 */
  (function () {
    var k, s, i;
    for (k in TONE_SETS) {
      if (!has(TONE_SETS, k)) continue;
      s = TONE_SETS[k];
      for (i = 0; i < 4; i++) TONE_DROP[s.charAt(i)] = k;
    }
  })();

  function has(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }

  /* 标调规则：有 a 标 a；没 a 有 o / e 先标 o 再标 e；
     剩下的（iu、ui、ün、单个 i/u/ü）标最后一个元音。
     iu 标 u、ui 标 i 正好也是「最后一个元音」，不用另写分支。
     i 上标调用的是 ī í ǐ ì，本身就没有点。 */
  function toneIndex(base) {
    var i, j;
    for (j = 0; j < 3; j++) {                 /* a → o → e */
      i = base.indexOf('aoe'.charAt(j));
      if (i >= 0) return i;
    }
    for (i = base.length - 1; i >= 0; i--) {
      if ('iuü'.indexOf(base.charAt(i)) >= 0) return i;
    }
    return -1;
  }

  function stripTones(s) {
    var out = '', i, c;
    s = String(s == null ? '' : s);
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      out += has(TONE_DROP, c) ? TONE_DROP[c] : c;
    }
    return out;
  }

  /* base 不带声调，tone 取 1~4 */
  function toneOf(base, tone) {
    var i = toneIndex(base);
    if (i < 0) return base;
    var v = base.charAt(i), set = TONE_SETS[v];
    if (!set) return base;
    return base.slice(0, i) + set.charAt(tone - 1) + base.slice(i + 1);
  }

  function tones4(base) {
    return [toneOf(base, 1), toneOf(base, 2), toneOf(base, 3), toneOf(base, 4)];
  }

  /* j q x y 后面的 ü 要去掉两点写（jü→ju、xüe→xue、yü→yu） */
  function afterJQX(ini) {
    return ini === 'j' || ini === 'q' || ini === 'x' || ini === 'y';
  }

  /* 声母 + 韵母 → 音节。拼不成、或拼出来是整体认读音节（zhi chi shi ri zi ci si
     yi wu yu ye yue yuan yin yun ying）时返回 null。 */
  function joinSyllable(ini, fin) {
    if (fin === 'u' || fin === 'un') {       /* ju / jun 其实是 jü / jün，不是 j+u */
      if (afterJQX(ini)) return null;
    }
    var spelled = fin;
    if (fin.charAt(0) === 'ü' && afterJQX(ini)) spelled = 'u' + fin.slice(1);
    var sy = ini + spelled;
    if (!has(SYL, sy)) return null;
    if (has(WHOLE_SET, sy)) return null;
    return sy;
  }

  function parseSyllables(raw) {
    var text = String(raw == null ? '' : raw).toLowerCase();
    text = text.replace(/[,，、；;\/\|]+/g, ' ');
    var parts = text.split(/\s+/);
    var out = [], seen = {}, bad = 0, over = 0, i, base;
    for (i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      base = stripTones(parts[i]).replace(/v/g, 'ü').replace(/[^a-zü]/g, '');
      if (!base || !has(SYL, base)) { bad++; continue; }
      if (has(seen, base)) continue;
      seen[base] = 1;
      out.push(base);
    }
    if (out.length > MAX_SYL) {
      over = out.length - MAX_SYL;
      out = out.slice(0, MAX_SYL);
    }
    return { list: out, bad: bad, over: over };
  }

  function hzOf(base, tone) {
    var w = TONE_WORDS[base];
    return (w && w[tone - 1]) ? w[tone - 1] : '';
  }

  /* ================================================================== *
   * 四、DOM 小工具：只拼节点，用户输入一律走 textContent，不用 innerHTML
   * ================================================================== */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function svgTag(tag) { return document.createElementNS(NS, tag); }
  function num(v) { return String(Math.round(v * 1000) / 1000); }
  function clearNode(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function toggleClass(n, cls, on) {
    if (on) n.classList.add(cls); else n.classList.remove(cls);
  }

  /* 四线三格：四条横线（上、中、基、下），线宽按 mm 走，打印出来粗细恒定。
     样式照抄 sheet/index.html 里的 gridSVG：中间两条细、基线最粗。 */
  var GRID_LINES = [
    [0.32, '#93a5b7'],
    [0.26, '#b6c4d2'],
    [0.48, '#6f869e'],
    [0.26, '#a7b7c7']
  ];
  function fourLine(w, h) {
    var s = svgTag('svg');
    s.setAttribute('class', 'ln');
    s.setAttribute('viewBox', '0 0 ' + num(w) + ' ' + num(h));
    s.setAttribute('width', num(w) + 'mm');
    s.setAttribute('height', num(h) + 'mm');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    var i, line, y;
    for (i = 0; i < 4; i++) {
      y = h * i / 3;
      line = svgTag('line');
      line.setAttribute('x1', '0');
      line.setAttribute('y1', num(y));
      line.setAttribute('x2', num(w));
      line.setAttribute('y2', num(y));
      line.setAttribute('stroke', GRID_LINES[i][1]);
      line.setAttribute('stroke-width', String(GRID_LINES[i][0]));
      line.setAttribute('stroke-linecap', 'square');
      s.appendChild(line);
    }
    return s;
  }

  /* ================================================================== *
   * 五、状态（默认值都在这里；URL 里有的会覆盖）
   * ================================================================== */
  var cfg = {
    mode: 'card',
    /* 拼音卡 */
    cats: ['sheng', 'yun', 'zheng'],
    perCard: 8,
    showEx: 1,
    showGrid: 0,
    /* 拼读练习 */
    init: ['b', 'p', 'm', 'f', 'd', 't'],
    fin: ['a', 'o', 'e', 'i', 'u'],
    tone: 0,
    perBlend: 15,
    /* 四声练习 */
    sylText: 'ba ma yi wu yu',
    perTone: 6,
    showHz: 1,
    /* 两个练习纸共用 */
    blank: 0
  };

  var preview = null, statEl = null, statusEl = null, countEl = null, noteEl = null;
  var cardOpts = null, blendOpts = null, toneOpts = null;
  var sylInput = null, sylTimer = null;

  /* ================================================================== *
   * 六、URL：?mode=card|blend|tone&init=b,p,m&final=a,o&tone=1&per=15&blank=0
   * ================================================================== */
  function keepList(raw, allowed) {
    var parts = String(raw == null ? '' : raw).toLowerCase().split(','), out = [], i, v;
    for (i = 0; i < parts.length; i++) {
      v = parts[i].replace(/^\s+/, '').replace(/\s+$/, '');
      if (!v || allowed.indexOf(v) < 0 || out.indexOf(v) >= 0) continue;
      out.push(v);
    }
    out.sort(function (a, b) { return allowed.indexOf(a) - allowed.indexOf(b); });
    return out;
  }

  function readURL() {
    var q = null, v, per;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    if (!q) return;

    v = q.get('mode');
    if (v === 'card' || v === 'blend' || v === 'tone') cfg.mode = v;

    if (q.has('cat')) cfg.cats = keepList(q.get('cat'), CATS);
    if (q.has('ex')) cfg.showEx = q.get('ex') === '0' ? 0 : 1;
    if (q.has('grid')) cfg.showGrid = q.get('grid') === '1' ? 1 : 0;

    if (q.has('init')) cfg.init = keepList(q.get('init'), INITIALS);
    if (q.has('final')) cfg.fin = keepList(q.get('final'), FINALS);
    if (q.has('tone')) cfg.tone = q.get('tone') === '1' ? 1 : 0;
    if (q.has('blank')) cfg.blank = q.get('blank') === '1' ? 1 : 0;

    if (q.has('hz')) cfg.showHz = q.get('hz') === '0' ? 0 : 1;
    if (q.has('syl')) {
      cfg.sylText = String(q.get('syl') || '').replace(/[,，、；;\/\|]+/g, ' ');
    }

    per = parseInt(q.get('per'), 10);
    if (cfg.mode === 'card') {
      if (per === 4 || per === 6 || per === 8) cfg.perCard = per;
    } else if (cfg.mode === 'blend') {
      if (per === 10 || per === 15 || per === 20) cfg.perBlend = per;
    } else {
      if (per === 4 || per === 6 || per === 8) cfg.perTone = per;
    }
  }

  function writeURL() {
    var qs;
    if (cfg.mode === 'card') {
      qs = 'mode=card&cat=' + cfg.cats.join(',') +
        '&per=' + cfg.perCard +
        '&ex=' + (cfg.showEx ? 1 : 0) +
        '&grid=' + (cfg.showGrid ? 1 : 0);
    } else if (cfg.mode === 'blend') {
      qs = 'mode=blend&init=' + cfg.init.join(',') +
        '&final=' + cfg.fin.join(',') +
        '&tone=' + (cfg.tone ? 1 : 0) +
        '&per=' + cfg.perBlend +
        '&blank=' + (cfg.blank ? 1 : 0);
    } else {
      qs = 'mode=tone&syl=' +
        encodeURIComponent(parseSyllables(cfg.sylText).list.join(',')).replace(/%2C/g, ',') +
        '&per=' + cfg.perTone +
        '&hz=' + (cfg.showHz ? 1 : 0) +
        '&blank=' + (cfg.blank ? 1 : 0);
    }
    try {
      history.replaceState(null, '', location.pathname + '?' + qs);
    } catch (e) {
      /* file:// 下个别浏览器不让改地址栏，不影响出纸 */
    }
  }

  /* ================================================================== *
   * 七、版面计算
   * ================================================================== */
  /* Andika 的字母宽度（em），用来估最长卡面，避免 yuan / ying 冲出卡片 */
  var ADV = {
    a: 0.5615, b: 0.5640, c: 0.4980, d: 0.5811, e: 0.5347, f: 0.3662, g: 0.5493,
    h: 0.5737, i: 0.2759, j: 0.2905, k: 0.5054, l: 0.2759, m: 0.8228, n: 0.5786,
    o: 0.5566, p: 0.5713, q: 0.5518, r: 0.4346, s: 0.4712, t: 0.4077, u: 0.5786,
    'ü': 0.5786, v: 0.5225, w: 0.7568, x: 0.5298, y: 0.5176, z: 0.5078
  };
  function emWidth(text) {
    var w = 0, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      w += has(ADV, c) ? ADV[c] : 0.55;
    }
    return w;
  }

  function cardMetrics(items) {
    var rows = cfg.perCard / CARD_COLS;
    var h = BODY_H / rows;
    var exH = cfg.showEx ? CARD_EX_H : 0;
    var avail = h - CARD_PAD_Y * 2 - exH;

    /* 最长的卡面（yuan / ying 四个字母）不能超出卡片宽度 */
    var maxEw = 0, i, w;
    for (i = 0; i < items.length; i++) {
      w = emWidth(items[i].k);
      if (w > maxEw) maxEw = w;
    }
    if (maxEw <= 0) maxEw = 1;
    var widthCap = (CARD_W - CARD_PAD_X * 2 - 2) / (maxEw * 1.02);

    var font = Math.min(56, avail * (cfg.showEx ? 0.50 : 0.56), widthCap);   /* 大字字号（mm） */
    /* 四线三格里小写字母正好占中间一格：x 高 ≈ 0.52em，一格 = 3 格高的 1/3 */
    var gridH = font * 3 / 1.95;
    return { rows: rows, h: h, font: font, gridH: gridH };
  }

  function blendMetrics() {
    var n = cfg.perBlend;
    var rowH = BODY_H / n;
    var fs = n >= 20 ? 11 : (n >= 15 ? 12.5 : 14);
    var gh = Math.min(12, rowH - 2.2);
    var cw = (CONTENT_W - BLEND_LEFT - CELL_GAP * (CELLS - 1)) / CELLS;
    return { n: n, rowH: rowH, fs: fs, gh: gh, cw: cw };
  }

  function toneMetrics() {
    var n = cfg.perTone;
    var rowH = (BODY_H - TONE_HEAD) / n;
    var cw = (CONTENT_W - TONE_LABEL_W - CELL_GAP * (CELLS - 1)) / CELLS;
    var fs = n >= 8 ? 13 : 14;
    return { n: n, rowH: rowH, cw: cw, fs: fs };
  }

  /* ================================================================== *
   * 八、出纸：拼音卡
   * ================================================================== */
  function collectCards() {
    var out = [], i, j, cat, rows;
    for (i = 0; i < CATS.length; i++) {
      cat = CATS[i];
      if (cfg.cats.indexOf(cat) < 0) continue;
      rows = CARDS[cat];
      for (j = 0; j < rows.length; j++) {
        out.push({ cat: cat, k: rows[j][0], hz: rows[j][1], ex: rows[j][2] });
      }
    }
    return out;
  }

  function cardGrid(text, m) {
    var w = CARD_W - CARD_PAD_X * 2;
    var h = m.gridH;
    var s = svgTag('svg');
    s.setAttribute('class', 'kgrid');
    s.setAttribute('viewBox', '0 0 ' + num(w) + ' ' + num(h));
    s.setAttribute('width', num(w) + 'mm');
    s.setAttribute('height', num(h) + 'mm');
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', '拼音 ' + text);

    var i, line, y;
    for (i = 0; i < 4; i++) {
      y = h * i / 3;
      line = svgTag('line');
      line.setAttribute('x1', '0');
      line.setAttribute('y1', num(y));
      line.setAttribute('x2', num(w));
      line.setAttribute('y2', num(y));
      line.setAttribute('stroke', GRID_LINES[i][1]);
      line.setAttribute('stroke-width', String(GRID_LINES[i][0] * 1.15));
      line.setAttribute('stroke-linecap', 'square');
      s.appendChild(line);
    }

    /* 大字压在第三条线（基线）上：y = 2 * 一格 */
    var t = svgTag('text');
    t.setAttribute('x', num(w / 2));
    t.setAttribute('y', num(h * 2 / 3));
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-family', PY_SVG);
    t.setAttribute('font-size', num(m.font));
    t.setAttribute('fill', '#111111');
    t.textContent = text;
    s.appendChild(t);
    return s;
  }

  function buildCard(it, m) {
    var card = el('div', 'kcard');
    if (cfg.showGrid) {
      card.appendChild(cardGrid(it.k, m));
    } else {
      var big = el('div', 'kbig', it.k);
      big.setAttribute('lang', 'zh-Latn-pinyin');
      card.appendChild(big);
    }
    if (cfg.showEx) {
      var ex = el('div', 'kex');
      var hz = el('span', 'kex-hz', it.hz);
      hz.setAttribute('lang', 'zh-Hans');
      var py = el('span', 'kex-py', it.ex);
      py.setAttribute('lang', 'zh-Latn-pinyin');
      ex.appendChild(hz);
      ex.appendChild(py);
      card.appendChild(ex);
    }
    return card;
  }

  function addCuts(cards, usedRows, cardH, count) {
    if (count > 1) cards.appendChild(el('span', 'cut cut-v'));
    for (var k = 1; k < usedRows; k++) {
      var h = el('span', 'cut cut-h');
      h.style.top = num(k * cardH) + 'mm';
      cards.appendChild(h);
    }
  }

  function renderCards() {
    var items = collectCards();
    var per = cfg.perCard;
    var m = cardMetrics(items);
    var total = Math.ceil(items.length / per);

    if (!items.length) {
      showEmpty('还没有选分类', '左边至少勾选「声母 / 韵母 / 整体认读音节」里的一类。');
      setInfo('共 0 张 · 0 页', '先选一个分类再打印');
      setNote('');
      return;
    }

    for (var p = 0; p < total; p++) {
      var slice = items.slice(p * per, (p + 1) * per);
      var page = newPage();
      page.appendChild(sheetHead('拼音卡',
        '第 ' + (p + 1) + ' / ' + total + ' 页 · 每页 ' + per + ' 张'));

      var cards = el('div', 'cards');
      cards.style.setProperty('--cardh', num(m.h) + 'mm');
      cards.style.setProperty('--kfont', num(m.font) + 'mm');
      var used = Math.ceil(slice.length / CARD_COLS);
      cards.style.height = num(used * m.h) + 'mm';

      for (var i = 0; i < slice.length; i++) cards.appendChild(buildCard(slice[i], m));
      addCuts(cards, used, m.h, slice.length);
      page.appendChild(cards);
    }

    setInfo('共 ' + items.length + ' 张 · ' + total + ' 页',
      '每页 ' + per + ' 张（2 列 × ' + (per / CARD_COLS) + ' 行）· ' +
      (cfg.showGrid ? '带四线三格' : '无格线') + ' · A4 纵向');
    setNote('');
  }

  /* ================================================================== *
   * 九、出纸：拼读练习
   * ================================================================== */
  function blendRows() {
    var rows = [], bad = 0, i, j, ini, fin, sy;
    for (i = 0; i < cfg.init.length; i++) {
      ini = cfg.init[i];
      for (j = 0; j < cfg.fin.length; j++) {
        fin = cfg.fin[j];
        sy = joinSyllable(ini, fin);
        if (!sy) { bad++; continue; }
        rows.push({ ini: ini, fin: fin, syl: sy });
      }
    }
    return { rows: rows, bad: bad };
  }

  function blankSpan() {
    return el('span', 'bblank');
  }

  function cellsFor(m) {
    var box = el('div', 'bcells'), i, cell;
    for (i = 0; i < CELLS; i++) {
      cell = el('div', 'bcell');
      cell.appendChild(fourLine(m.cw, m.gh));
      box.appendChild(cell);
    }
    return box;
  }

  function blendRow(row, m) {
    var r = el('div', 'brow');
    r.style.height = num(m.rowH) + 'mm';

    var eq = el('div', 'beq');
    var line = el('div', 'beq-main');
    if (row) {
      line.appendChild(el('span', 'beq-a', row.ini));
      line.appendChild(el('span', 'beq-op', ' — '));
      line.appendChild(el('span', 'beq-a', row.fin));
      line.appendChild(el('span', 'beq-op', ' → '));
      if (cfg.blank) {
        line.appendChild(blankSpan());
      } else {
        var syl = el('span', 'beq-syl', row.syl);
        syl.setAttribute('lang', 'zh-Latn-pinyin');
        line.appendChild(syl);
      }
    }
    eq.appendChild(line);

    if (row && cfg.tone && !cfg.blank) {
      var t4 = tones4(row.syl);
      var tones = el('div', 'beq-tones');
      for (var i = 0; i < 4; i++) {
        var t = el('span', 'beq-tone', t4[i]);
        t.setAttribute('lang', 'zh-Latn-pinyin');
        tones.appendChild(t);
      }
      eq.appendChild(tones);
    }
    r.appendChild(eq);
    r.appendChild(cellsFor(m));
    return r;
  }

  function renderBlend() {
    var got = blendRows();
    var rows = got.rows;
    var per = cfg.perBlend;
    var total = Math.ceil(rows.length / per);
    var m = blendMetrics();

    if (!rows.length) {
      showEmpty('这组声母和韵母拼不成音节',
        '先只选单韵母 a o e i u ü 试试，或者点「常用」把声母收窄到 b p m f d t n l。');
      setInfo('共 0 行 · 0 页', '换一组声母 / 韵母再试');
      setNote(got.bad ? '已跳过 ' + got.bad + ' 组拼不成音节的组合。' : '');
      return;
    }

    for (var p = 0; p < total; p++) {
      var page = newPage();
      page.style.setProperty('--bcw', num(m.cw) + 'mm');
      page.style.setProperty('--bfs', m.fs + 'pt');
      page.appendChild(sheetHead('拼读练习',
        '第 ' + (p + 1) + ' / ' + total + ' 页 · 每页 ' + per + ' 行'));

      var box = el('div', 'brows');
      box.style.height = num(BODY_H) + 'mm';
      for (var k = 0; k < per; k++) {
        box.appendChild(blendRow(rows[p * per + k] || null, m));
      }
      page.appendChild(box);
    }

    setInfo('共 ' + rows.length + ' 行 · ' + total + ' 页',
      '每页 ' + per + ' 行 · ' + (cfg.tone ? '带声调' : '不带声调') +
      (cfg.blank ? ' · 挖空' : '') + ' · A4 纵向');
    setNote(got.bad ? '已跳过 ' + got.bad + ' 组拼不成音节的组合（不是每个声母和韵母都能拼）。' : '');
  }

  /* ================================================================== *
   * 十、出纸：四声练习
   * ================================================================== */
  function toneRow(base, m) {
    var r = el('div', 'trow');
    r.style.height = num(m.rowH) + 'mm';

    if (base) {
      var lab = el('div', 'tlab', base);
      lab.setAttribute('lang', 'zh-Latn-pinyin');
      r.appendChild(lab);
    } else {
      r.appendChild(el('div', 'tlab'));
    }

    var blocks = el('div', 'tblocks');
    var t4 = base ? tones4(base) : ['', '', '', ''];
    for (var i = 0; i < 4; i++) {
      var b = el('div', 'tblock');
      var py = el('div', 'tpy', (base && !cfg.blank) ? t4[i] : '');
      py.setAttribute('lang', 'zh-Latn-pinyin');
      b.appendChild(py);

      var g = el('div', 'tgrid');
      g.appendChild(fourLine(m.cw, TONE_GRID_H));
      b.appendChild(g);

      var hz = el('div', 'thz', '');
      if (base && !cfg.blank && cfg.showHz) hz.textContent = hzOf(base, i + 1);
      if (hz.textContent) hz.setAttribute('lang', 'zh-Hans');
      b.appendChild(hz);
      blocks.appendChild(b);
    }
    r.appendChild(blocks);
    return r;
  }

  function toneColHead() {
    var h = el('div', 'thead');
    h.appendChild(el('span', 'thlab', '音节'));
    var cols = el('div', 'thcols');
    var names = ['一声', '二声', '三声', '四声'];
    for (var i = 0; i < 4; i++) cols.appendChild(el('span', 'thcol', names[i]));
    h.appendChild(cols);
    return h;
  }

  function renderTone() {
    var parsed = parseSyllables(cfg.sylText);
    var list = parsed.list;
    var per = cfg.perTone;
    var total = Math.ceil(list.length / per);
    var m = toneMetrics();

    if (!list.length) {
      showEmpty('还没有能练的音节',
        '在上面填几个常用音节，比如 ba ma yi wu yu，用空格或逗号分开。');
      setInfo('共 0 行 · 0 页', '先填一个音节');
      setNote(parsed.bad ? '已忽略 ' + parsed.bad + ' 个不是常用音节的输入。' : '');
      return;
    }

    for (var p = 0; p < total; p++) {
      var page = newPage();
      page.style.setProperty('--tcw', num(m.cw) + 'mm');
      page.style.setProperty('--tfs', m.fs + 'pt');
      page.appendChild(sheetHead('四声练习',
        '第 ' + (p + 1) + ' / ' + total + ' 页 · 每页 ' + per + ' 个音节'));
      page.appendChild(toneColHead());

      var box = el('div', 'trows');
      box.style.height = num(BODY_H - TONE_HEAD) + 'mm';
      for (var k = 0; k < per; k++) {
        var base = list[p * per + k] || '';
        box.appendChild(toneRow(base, m));
      }
      page.appendChild(box);
    }

    setInfo('共 ' + list.length + ' 行 · ' + total + ' 页',
      '每页 ' + per + ' 个音节 · ' + (cfg.blank ? '挖空' : '带四声') +
      (cfg.showHz && !cfg.blank ? ' + 例字' : '') + ' · A4 纵向');
    var note = parsed.bad ? '已忽略 ' + parsed.bad + ' 个不是常用音节的输入。' : '';
    if (parsed.over) {
      note += (note ? ' ' : '') + '最多排 ' + MAX_SYL + ' 个，多出来的 ' + parsed.over + ' 个没排。';
    }
    setNote(note);
  }

  /* ================================================================== *
   * 十一、纸张 / 状态 / 空状态
   * ================================================================== */
  function newPage() {
    var slot = el('div', 'page-slot');
    var page = el('div', 'page');
    slot.appendChild(page);
    preview.appendChild(slot);
    return page;
  }

  function sheetHead(title, meta) {
    var h = el('div', 'sheet-head');
    h.appendChild(el('span', 'sh-title', title));
    h.appendChild(el('span', 'sh-meta', meta));
    return h;
  }

  function setInfo(statText, stageText) {
    if (statEl) statEl.textContent = statText;
    if (statusEl) statusEl.textContent = statText;
    if (countEl) countEl.textContent = stageText || '';
  }

  function setNote(text) {
    if (noteEl) noteEl.textContent = text || '';
  }

  function showEmpty(title, msg) {
    var box = el('div', 'empty no-print');
    box.appendChild(el('b', '', title));
    box.appendChild(el('p', '', msg));
    preview.appendChild(box);
  }

  function render() {
    clearNode(preview);
    if (cfg.mode === 'card') renderCards();
    else if (cfg.mode === 'blend') renderBlend();
    else renderTone();
    fit();
  }

  function fit() {
    var stage = $('.stage');
    if (!stage) return;
    var avail = stage.clientWidth - 24;
    var s = avail > 0 ? Math.min(1, avail / (PAGE_W * MM)) : 1;
    document.documentElement.style.setProperty('--fit', s.toFixed(4));
  }

  /* ================================================================== *
   * 十二、控件
   * ================================================================== */
  function setMode(mode) {
    if (mode !== 'card' && mode !== 'blend' && mode !== 'tone') return;
    if (cfg.mode === mode) return;
    cfg.mode = mode;
    onChange();
  }

  function setPer(value) {
    if (cfg.mode === 'card') {
      if (value !== 4 && value !== 6 && value !== 8) return;
      cfg.perCard = value;
    } else if (cfg.mode === 'blend') {
      if (value !== 10 && value !== 15 && value !== 20) return;
      cfg.perBlend = value;
    } else {
      if (value !== 4 && value !== 6 && value !== 8) return;
      cfg.perTone = value;
    }
    onChange();
  }

  function setPick(group, list) {
    if (group === 'init') cfg.init = list.slice();
    else cfg.fin = list.slice();
    onChange();
  }

  function togglePick(group, key) {
    var order = group === 'init' ? INITIALS : FINALS;
    var arr = group === 'init' ? cfg.init : cfg.fin;
    var i = arr.indexOf(key);
    if (i >= 0) arr.splice(i, 1);
    else arr.push(key);
    arr.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    onChange();
  }

  function readCats() {
    var ids = ['catSheng', 'catYun', 'catZheng'];
    var out = [], i, node;
    for (i = 0; i < 3; i++) {
      node = document.getElementById(ids[i]);
      if (node && node.checked) out.push(CATS[i]);
    }
    cfg.cats = out;
    onChange();
  }

  function setBool(key, value) {
    cfg[key] = value ? 1 : 0;
    onChange();
  }

  function onChange() {
    writeURL();
    syncUI();
    render();
  }

  function onSylInput() {
    cfg.sylText = sylInput.value;
    writeURL();
    if (sylTimer) clearTimeout(sylTimer);
    sylTimer = setTimeout(function () {
      syncUI();
      render();
    }, 180);
  }

  function buildChips(host, list, group, label) {
    var i, b;
    for (i = 0; i < list.length; i++) {
      b = el('button', 'chip', list[i]);
      b.type = 'button';
      b.setAttribute('data-k', list[i]);
      b.setAttribute('data-group', group);
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', label + ' ' + list[i]);
      host.appendChild(b);
    }
    host.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== host) {
        if (t.tagName === 'BUTTON' && t.getAttribute('data-k') != null) {
          togglePick(t.getAttribute('data-group'), t.getAttribute('data-k'));
          return;
        }
        t = t.parentNode;
      }
    });
  }

  function syncUI() {
    var i, b, on, btns;

    btns = $$('.modebar button[data-mode]');
    for (i = 0; i < btns.length; i++) {
      b = btns[i];
      on = b.getAttribute('data-mode') === cfg.mode;
      toggleClass(b, 'on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    document.getElementById('catSheng').checked = cfg.cats.indexOf('sheng') >= 0;
    document.getElementById('catYun').checked = cfg.cats.indexOf('yun') >= 0;
    document.getElementById('catZheng').checked = cfg.cats.indexOf('zheng') >= 0;

    syncPer('#cardOpts', cfg.perCard);
    syncPer('#blendOpts', cfg.perBlend);
    syncPer('#toneOpts', cfg.perTone);

    document.getElementById('showEx').checked = !!cfg.showEx;
    document.getElementById('showGrid').checked = !!cfg.showGrid;
    document.getElementById('toneOn').checked = !!cfg.tone;
    document.getElementById('blendBlank').checked = !!cfg.blank;
    document.getElementById('toneBlank').checked = !!cfg.blank;
    document.getElementById('hzOn').checked = !!cfg.showHz;

    syncChips('#initChips', cfg.init);
    syncChips('#finChips', cfg.fin);
    document.getElementById('initCnt').textContent = '（' + cfg.init.length + '）';
    document.getElementById('finCnt').textContent = '（' + cfg.fin.length + '）';

    cardOpts.hidden = cfg.mode !== 'card';
    blendOpts.hidden = cfg.mode !== 'blend';
    toneOpts.hidden = cfg.mode !== 'tone';

    if (sylInput.value !== cfg.sylText) sylInput.value = cfg.sylText;
  }

  function syncPer(host, value) {
    var btns = $$(host + ' [data-per]'), i, on;
    for (i = 0; i < btns.length; i++) {
      on = parseInt(btns[i].getAttribute('data-per'), 10) === value;
      toggleClass(btns[i], 'on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function syncChips(host, picked) {
    var btns = $$(host + ' button[data-k]'), i, on;
    for (i = 0; i < btns.length; i++) {
      on = picked.indexOf(btns[i].getAttribute('data-k')) >= 0;
      toggleClass(btns[i], 'on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function copyLink() {
    var btn = document.getElementById('copy');
    var old = '复制分享链接';
    var done = function () {
      btn.textContent = '✓ 已复制';
      setTimeout(function () { btn.textContent = old; }, 1500);
    };
    var fallback = function () { window.prompt('复制这个链接：', location.href); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(location.href).then(done, fallback);
        return;
      } catch (e) { /* 落到 prompt */ }
    }
    fallback();
  }

  function bind() {
    preview = document.getElementById('preview');
    statEl = document.getElementById('stat');
    statusEl = document.getElementById('status');
    countEl = document.getElementById('count');
    noteEl = document.getElementById('note');
    cardOpts = document.getElementById('cardOpts');
    blendOpts = document.getElementById('blendOpts');
    toneOpts = document.getElementById('toneOpts');
    sylInput = document.getElementById('syl');

    buildChips(document.getElementById('initChips'), INITIALS, 'init', '声母');
    buildChips(document.getElementById('finChips'), FINALS, 'fin', '韵母');

    $$('.modebar button[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
    });
    $$('#cardOpts [data-per], #blendOpts [data-per], #toneOpts [data-per]').forEach(function (b) {
      b.addEventListener('click', function () {
        setPer(parseInt(b.getAttribute('data-per'), 10));
      });
    });

    ['catSheng', 'catYun', 'catZheng'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', readCats);
    });
    document.getElementById('showEx').addEventListener('change', function () {
      setBool('showEx', this.checked);
    });
    document.getElementById('showGrid').addEventListener('change', function () {
      setBool('showGrid', this.checked);
    });
    document.getElementById('toneOn').addEventListener('change', function () {
      setBool('tone', this.checked);
    });
    document.getElementById('blendBlank').addEventListener('change', function () {
      setBool('blank', this.checked);
    });
    document.getElementById('toneBlank').addEventListener('change', function () {
      setBool('blank', this.checked);
    });
    document.getElementById('hzOn').addEventListener('change', function () {
      setBool('showHz', this.checked);
    });

    document.getElementById('initAll').addEventListener('click', function () {
      setPick('init', INITIALS);
    });
    document.getElementById('initCommon').addEventListener('click', function () {
      setPick('init', COMMON_INIT);
    });
    document.getElementById('initNone').addEventListener('click', function () {
      setPick('init', []);
    });
    document.getElementById('finAll').addEventListener('click', function () {
      setPick('fin', FINALS);
    });
    document.getElementById('finSingle').addEventListener('click', function () {
      setPick('fin', SINGLE_FIN);
    });
    document.getElementById('finCompound').addEventListener('click', function () {
      setPick('fin', COMPOUND_FIN);
    });
    document.getElementById('finNasal').addEventListener('click', function () {
      setPick('fin', NASAL_FIN);
    });
    document.getElementById('finNone').addEventListener('click', function () {
      setPick('fin', []);
    });

    sylInput.value = cfg.sylText;
    sylInput.addEventListener('input', onSylInput);
    document.getElementById('sylDemo').addEventListener('click', function () {
      sylInput.value = 'ba ma yi wu yu';
      cfg.sylText = sylInput.value;
      onChange();
    });
    document.getElementById('sylClear').addEventListener('click', function () {
      sylInput.value = '';
      cfg.sylText = '';
      onChange();
    });

    document.getElementById('print').addEventListener('click', function () { window.print(); });
    document.getElementById('copy').addEventListener('click', copyLink);
    window.addEventListener('resize', fit);
  }

  /* ================================================================== *
   * 十三、启动
   * ================================================================== */
  function boot() {
    readURL();
    writeURL();                 /* 进页面就把当前设置写进地址栏，复制链接即可分享 */
    bind();
    syncUI();
    render();
  }

  /* node 里跑单测（标调规则、例词、拼读组合）时只导出数据与纯函数，不碰 DOM */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) {
      module.exports = {
        INITIALS: INITIALS, FINALS: FINALS, WHOLE: WHOLE,
        SYLLABLES: SYLLABLES, SYL: SYL, WHOLE_SET: WHOLE_SET,
        CARDS: CARDS, TONE_WORDS: TONE_WORDS,
        COMMON_INIT: COMMON_INIT, SINGLE_FIN: SINGLE_FIN,
        COMPOUND_FIN: COMPOUND_FIN, NASAL_FIN: NASAL_FIN,
        toneIndex: toneIndex, toneOf: toneOf, tones4: tones4,
        stripTones: stripTones, joinSyllable: joinSyllable,
        parseSyllables: parseSyllables, hzOf: hzOf, afterJQX: afterJQX
      };
    }
    return;
  }

  boot();
})();
