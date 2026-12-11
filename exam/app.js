/* 测试卷 —— 英语 / 语文 / 数学 / 道法 / 科学，纯原生 JS：无框架、无网络请求，按本机教材数据出题。
   全部 var / function / IIFE（ES5 写法），双击 file:// 也能直接用。

   三科共用一套「五大题 + 档位 + 排版」框架：
     英语  read / mask / sort / pair / dict          （原有题型，行为不改）
     语文  zhread / zhsound / zhwordpy(优先) / zhword(回退) / zhradical / zhplus / zhlink
           初中册（无写字表）读读写写卷：zhrwpy / zhrwsound / zhrwfill
     数学  calc / cmp / fill / pic / eq / choose / chain （按单元 kinds 决定哪些大题出现）

   node 里只导出出题和排版逻辑（不碰 DOM），方便跑逻辑测试。
   纸面尺寸：A4 210×297mm，四边各 14mm → 正文区 182×269mm。
*/
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 纸面常量（mm）
   * ------------------------------------------------------------------ */
  var PAGE_W = 182;                 /* 210 - 左右各 14mm */
  var PAGE_H = 269;                 /* 297 - 上下各 14mm */
  var HEAD_H = 24;                  /* 卷头：标题 + 副标题 + 学校/班级/姓名/得分 */
  var FOOT_H = 8;                   /* 页脚 */
  var PAGE_BUDGET = PAGE_H - FOOT_H;/* 正文（含卷头）可用高度 */
  var SEC_HEAD_H = 11.8;            /* 大题标题（9.2mm 行高 + 1.2mm 间距） */
  var SEC_GAP = 3;                  /* 大题之间的空隙 */
  var ANS_HEAD_H = 18;              /* 答案页页眉 */
  var ANS_SEC_HEAD_H = 7;           /* 答案页大题标题 */
  var ANS_ROW_H = 6.5;              /* 答案行高 */
  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var CN_NO = '一二三四五六七八九十';

  /* ------------------------------------------------------------------ *
   * 学科
   * ------------------------------------------------------------------ */
  var SUBJECT_META = {
    en: {
      name: '英语', title: '英语测试卷', dataKey: 'TEXTBOOKS',
      empty: '这个范围还没有可用的词条，先在教材数据里补上再出卷。'
    },
    zh: {
      name: '语文', title: '语文测试卷', dataKey: 'TEXTBOOKS_ZH',
      empty: '这个范围还没有会写字，先在教材数据里补上再出卷。'
    },
    math: {
      name: '数学', title: '数学测试卷', dataKey: 'TEXTBOOKS_MATH',
      empty: '这个范围还没有可出的题型，先检查教材单元的 kinds。'
    },
    mor: {
      name: '道法', title: '道法测试卷', dataKey: 'TEXTBOOKS_MOR',
      empty: '这个范围还没有题库，先在 data/quiz-mor.js 里补上题目再出卷。'
    },
    sci: {
      name: '科学', title: '科学测试卷', dataKey: 'TEXTBOOKS_SCI',
      empty: '这个范围还没有题库，先在 data/quiz-sci.js 里补上题目再出卷。'
    }
  };
  var SUBJECT_ORDER = ['en', 'zh', 'math', 'mor', 'sci'];

  /* 自定义题库：bank/ 页面写在本机 localStorage；考试卷只读。
     任何解析失败都当作「没有题库」，静默回退正式教材。 */
  var BANK_KEY = 'kt.bank.v1';
  var BANK_BOOK_PREFIX = 'bank:';

  /* ------------------------------------------------------------------ *
   * 英语：固定 5 个大题
   * ------------------------------------------------------------------ */
  var SECTIONS = [
    { key: 'read', no: '一', title: '看中文写英文', cols: 2, rowH: 11, ansCols: 4 },
    { key: 'mask', no: '二', title: '补全单词', cols: 2, rowH: 11.5, ansCols: 4 },
    { key: 'sort', no: '三', title: '字母排序', cols: 2, rowH: 12, ansCols: 4 },
    { key: 'pair', no: '四', title: '英汉配对', cols: 1, rowH: 11, ansCols: 2 },
    { key: 'dict', no: '五', title: '听写清单', cols: 2, rowH: 12, ansCols: 4 }
  ];

  /* 看图版：前三题不变，第四、五大题换成看图选单词 / 看图补句子。
     只有本单元「有图标的词」够 6 个（且图标互不重复）时才用这一套；
     否则仍用上面的英汉配对 + 听写。 */
  var SCENE_SECTIONS = SECTIONS.slice(0, 3).concat([
    { key: 'scenePick', no: '四', title: '看图选单词', cols: 2, rowH: 20, ansCols: 2 },
    { key: 'sceneFill', no: '五', title: '看图补句子', cols: 1, rowH: 20, ansCols: 1 }
  ]);
  var SCENE_MIN = 6;          /* 至少 6 个互不重复的图标才出看图题 */
  var SCENE_ICON_MM = 15;     /* 看图题图标边长（题行 16mm，图标 15mm 留 1mm 余量） */
  var SCENE_BLANK = '______'; /* 看图补句子的空 */

  /* 语文：固定 6 个大题（原来的「听写」由「写偏旁」「加一笔变新字」替代）。
     写偏旁 / 加一笔的题量受数据量限制，buildZhPaper 里用 planPoints 重新配分。 */
  var ZH_SECTIONS = [
    { key: 'zhread', no: '一', title: '看拼音写汉字', cols: 2, rowH: 11, ansCols: 5 },
    { key: 'zhsound', no: '二', title: '选正确读音', cols: 1, rowH: 10.5, ansCols: 2 },
    { key: 'zhword', no: '三', title: '组词', cols: 2, rowH: 11.5, ansCols: 2 },
    { key: 'zhradical', no: '四', title: '写偏旁', cols: 2, rowH: 12.5, ansCols: 3 },
    { key: 'zhplus', no: '五', title: '加一笔变新字', cols: 1, rowH: 12.5, ansCols: 2 },
    { key: 'zhlink', no: '六', title: '连线', cols: 1, rowH: 10.5, ansCols: 2 }
  ];
  /* 题量提示用（第三大题实际可能回退成「组词」） */
  var ZH_HINT_TITLES = ['看拼音写汉字', '选正确读音', '看拼音写词语', '写偏旁', '加一笔变新字', '连线'];

  /* 语文卷的拓展两大题（单元题库 data/quiz-zh.js）：key 复用 fill / choose
     的渲染与答案页文案，标题另起以免和数学大题混 */
  var ZH_EXT_FILL_DEF = { key: 'fill', title: '拓展填空', cols: 1, rowH: 12.5, ansCols: 2 };
  var ZH_EXT_CHOOSE_DEF = { key: 'choose', title: '拓展选择', cols: 1, rowH: 17.5, ansCols: 2 };

  /* 第三大题优先出「看拼音写词语」：本单元组词里够 6 个两字词就顶替「组词」，
     不够就回退原来的组词题，保证任何单元都有卷可出、总分仍是 100。
     题量 / 分值沿用档位（标准档 6×3=18）；两种题的行高、列数、答案列数一致。 */
  var ZH_WORD_KEY = 'zhwordpy';
  var ZH_WORD_TITLE = '看拼音写词语';
  var ZH_WORD_MIN = 6;

  /* 初中语文（7~9 年级）教材没有「写字表」，词语在 units[].rw「读读写写」里：
     rw = [{ lesson: '第1课 …', words: [{ w: '朗润', py: 'lǎng rùn' }] }]。
     选卷范围的 chars 池为空、但有 rw 词条时，buildZhPaper 改走 buildZhRwPaper
     （读读写写卷）：全部题型只由 rw 的 w/py 派生，不编造数据之外的词。
     题量 / 分值沿用档位 zhCounts / zhPts，按词条数封顶后交给 planPoints 配分。 */
  var RW_SECTIONS = [
    { key: 'zhrwpy', no: '一', title: '看拼音写词语', cols: 2, rowH: 11, ansCols: 4 },
    { key: 'zhrwsound', no: '二', title: '选正确读音', cols: 1, rowH: 10.5, ansCols: 2 },
    { key: 'zhrwfill', no: '三', title: '补全词语', cols: 2, rowH: 11.5, ansCols: 3 }
  ];
  var RW_MIN_WORDS = 2;   /* 词条少于这个数连两个大题都填不满，按空卷处理 */

  /* 数学：按单元 kinds 决定哪些大题出现；跳过的题号按出现顺序重排。
     pic / eq 是看图题：pic 顶替「填一填」的位置（数一数、比多少、看图列式），
     eq 用于纯加减单元（2 道加法 + 2 道减法）。两者都是固定题量，
     剩余分值由 planPoints 分给口算等其它大题。 */
  var MATH_SECTIONS = [
    { key: 'calc', no: '一', title: '口算', cols: 2, rowH: 11, ansCols: 5 },
    { key: 'cmp', no: '二', title: '比大小', cols: 2, rowH: 11, ansCols: 4 },
    { key: 'fill', no: '三', title: '填一填', cols: 2, rowH: 12.5, ansCols: 3 },
    { key: 'pic', no: '三', title: '看图做题', cols: 2, rowH: 25.7, ansCols: 3 },
    { key: 'eq', no: '三', title: '看图列式', cols: 2, rowH: 25.7, ansCols: 2 },
    /* 17mm：题干带拼音行 ~35px + 选项带拼音行 ~24px + 间隙，13mm 会把选项行挤扁裁掉上半 */
    { key: 'choose', no: '四', title: '选一选', cols: 1, rowH: 17.5, ansCols: 2 },
    { key: 'chain', no: '五', title: '算一算', cols: 2, rowH: 11, ansCols: 5 },
    /* 解决问题（wordprob）：题干可换行、行高放大；题量/分值按档位 wordCounts/wordPts */
    { key: 'word', no: '六', title: '解决问题', cols: 1, rowH: 18, ansCols: 2 }
  ];

  var KIND_NAME = {
    count: '数数', compare: '比大小', order: '第几 / 顺序',
    add5: '5 以内加法', sub5: '5 以内减法',
    add10: '10 以内加法', sub10: '10 以内减法',
    add20: '20 以内加法', sub20: '20 以内退位减',
    mix100: '100 以内加减', mix10000: '万以内加减',
    muldiv: '表内乘除', muldivTen: '整十整百数乘除一位数',
    mulDigit: '两三位数乘一位数', divDigit: '一位数除法',
    mulBig: '三位数乘两位数', divBig: '两位数除法',
    divRem: '有余数的除法',
    decSense: '小数的认识', decCalc: '小数加减法', decMul: '小数乘法',
    frac: '分数的认识', fracCalc: '分数乘除法',
    chain10: '10 以内连加连减', chain20: '20 以内连加连减',
    chain100: '100 以内连加连减', chainMD: '连乘连除',
    mixed: '加减综合', mixOp: '四则混合运算',
    shapes: '立体图形', shapes2d: '平面图形', classify: '分类',
    motion: '平移·对称·旋转', angle: '角的认识', line: '线与角',
    triangle: '三角形', perim: '周长', area: '面积', polyArea: '多边形的面积',
    circle: '圆', ratio: '比的认识', percent: '百分数',
    num100: '100 以内数的认识', num10000: '万以内数的认识', numBig: '更大的数',
    measure: '长度测量与换算', mass: '质量单位与换算',
    mulMean: '乘法意义', pattern: '找规律', average: '平均数',
    letters: '用字母表示数与运算律', subst: '等量代换', coord: '数对与位置',
    factors: '倍数与因数', chance: '可能性',
    wordprob: '解决问题（数量关系）',
    hsSet: '集合的运算', hsIneq: '不等式', hsVec: '平面向量',
    hsSeq: '数列', hsDeriv: '导数', hsCpx: '复数',
    phyCalc: '物理计算', phyConcept: '物理概念',
    chemCalc: '化学计算', chemConcept: '化学概念'
  };
  /* 进「填一填」的新 kinds（每个 kind 对应一组填空模板，见 FILL_LIBS） */
  var FILL_KINDS = [
    'num100', 'num10000', 'numBig', 'measure', 'mass', 'mulMean', 'angle',
    'pattern', 'decSense', 'perim', 'area', 'polyArea', 'frac', 'average',
    'triangle', 'subst', 'letters', 'coord', 'factors', 'circle', 'ratio',
    'percent', 'hsSet', 'hsIneq', 'hsVec', 'hsSeq', 'hsDeriv', 'hsCpx',
    'phyCalc', 'phyConcept', 'chemCalc', 'chemConcept'
  ];
  /* 进「选一选」的新 kinds（题库在 CHOOSE_BANK 里按 kind 过滤） */
  var CHOOSE_KINDS = ['shapes2d', 'motion', 'line', 'triangle', 'factors', 'chance'];

  /* 看图题：图标名与 figures.js 对齐；题干里的名字带拼音（走 appendZh） */
  var PIC_ICONS = ['apple', 'ball', 'star', 'pencil', 'block', 'fish', 'flower'];
  /* 减法要打叉，实心星星上画黑叉看不清，所以减法不用 star */
  var PIC_SUB_ICONS = ['apple', 'ball', 'pencil', 'block', 'fish', 'flower'];
  var PIC_ICON_CN = {
    apple: '苹果', ball: '球', star: '星星', pencil: '铅笔',
    block: '方块', fish: '鱼', flower: '花'
  };
  var PIC_COUNT = 6;               /* 看图做题固定 6 题（三小类各 2 题） */
  var PIC_PTS = 3;                 /* 每题 3 分 → 18 分 */
  var EQ_COUNT = 4;                /* 纯加减单元：看图列式固定 4 题 */
  var EQ_PTS = 4;                  /* 每题 4 分 → 16 分，其余并入口算 */
  var FIG_MAX_W = 79.5;            /* 半栏正文宽约 80mm，留 0.5mm 余量 */
  var FIG_SIZE = 8;                /* 与 figures.js 默认值一致 */
  var FIG_ROW_GAP = 1;
  var FIG_PAD = 0.6;
  var FIG_TEXT_H = 6.5;            /* 题干行 */
  var FIG_TEXT_GAP = 1;            /* 图与题干之间 */

  /* 一题图占多高：图（n 行图标）+ 题干行。作为排版上界，
     图标因 maxW 缩小时只会更矮，不会撑破。 */
  function figItemHeight(rowCount) {
    var k = rowCount || 1;
    return round1(FIG_PAD * 2 + k * FIG_SIZE + (k - 1) * FIG_ROW_GAP +
      FIG_TEXT_GAP + FIG_TEXT_H);
  }

  /* 三档：题量不同，但总分都是 100（简单档单题分值更高）。
     counts / pts / rowH = 无图标时（配对 + 听写）五个大题；
     sceneCounts / scenePts / sceneRowH = 有图标时（看图选单词 + 看图补句子）。
     两套都保证 100 分；标准档有图标时 6×2 + 3×2 = 18，接上前面 82 分。 */
  var LEVELS = [
    { id: 'easy', name: '简单', counts: [8, 6, 4, 4, 4], pts: [5, 4, 4, 3, 2],
      rowH: [10, 10.5, 11, 10, 11],
      sceneCounts: [8, 6, 4, 4, 2], scenePts: [5, 4, 4, 3, 4],
      sceneRowH: [10, 10.5, 11, 16, 16],
      zhCounts: [8, 5, 4, 4, 2, 2], zhPts: [5, 4, 4, 3, 3, 3],
      wordCounts: 4, wordPts: 5,
      quizCounts: [4, 6, 4], quizPts: [6, 4, 6],
      zhDesc: '目标 25 题，单题分值高，适合第一次做整卷',
      desc: '26 题，单题分值高，适合第一次做整卷' },
    { id: 'standard', name: '标准', counts: [10, 8, 6, 6, 6], pts: [4, 3, 3, 2, 1],
      rowH: [10, 10.5, 11, 10, 11],
      sceneCounts: [10, 8, 6, 6, 3], scenePts: [4, 3, 3, 2, 2],
      sceneRowH: [10, 10.5, 11, 16, 16],
      zhCounts: [10, 6, 6, 6, 3, 3], zhPts: [4, 3, 3, 2, 2, 2],
      wordCounts: 5, wordPts: 6,
      quizCounts: [6, 8, 4], quizPts: [6, 4, 8],
      zhDesc: '目标 34 题，六种题型各就各位',
      desc: '36 题，五种题型各就各位' },
    { id: 'hard', name: '加强', counts: [12, 10, 8, 8, 8], pts: [4, 2, 2, 1, 1],
      rowH: [8.2, 8.5, 9, 8, 10],
      sceneCounts: [12, 10, 8, 6, 5], scenePts: [4, 2, 2, 1, 2],
      sceneRowH: [8.2, 8.5, 9, 16, 16],
      zhCounts: [12, 8, 8, 8, 3, 3], zhPts: [4, 2, 2, 1, 2, 2],
      wordCounts: 6, wordPts: 5,
      quizCounts: [8, 10, 6], quizPts: [5, 3, 5],
      zhDesc: '目标 42 题，题量更大，单题分值低',
      desc: '46 题，题量更大，单题分值低' }
  ];
  var LEVEL_MAP = {};
  LEVELS.forEach(function (lv) { LEVEL_MAP[lv.id] = lv; });

  var EXAM_NAME = { unit: '单元测试', mid: '期中测试', final: '期末测试' };

  /* ------------------------------------------------------------------ *
   * 小工具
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

  function shuffleInPlace(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function shuffled(a, rnd) { return shuffleInPlace(a.slice(), rnd); }

  function round1(n) { return Math.round(n * 10) / 10; }

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function ri(rnd, lo, hi) {
    if (hi < lo) { var t = lo; lo = hi; hi = t; }
    return lo + Math.floor(rnd() * (hi - lo + 1));
  }

  function normSeed(raw) {
    var seed = parseInt(raw, 10);
    if (isNaN(seed) || seed <= 0) seed = 1;
    return seed >>> 0;
  }

  function isPinyinUnit(u) {
    return !!(u && u.pinyin && (!u.chars || !u.chars.length));
  }
  function unitHasChars(u) { return !!(u && u.chars && u.chars.length >= 6); }
  /* 初中册单元：没有 chars，但有非空的「读读写写」词条 */
  function unitHasRw(u) {
    var rw = (u && u.rw) || [];
    for (var i = 0; i < rw.length; i++) {
      if (((rw[i] && rw[i].words) || []).length) return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------ *
   * 英语词条：字符串 / 对象都收；缺中文时用 cn、en 兜底，都没有就跳过
   * ------------------------------------------------------------------ */
  function normalizeWord(it) {
    var w = (typeof it === 'string') ? it : (it && it.w);
    if (!w) return null;
    w = String(w).replace(/\s+/g, ' ').trim();
    if (!w) return null;
    var zh = '';
    if (it && typeof it === 'object') zh = it.zh || it.cn || it.en || '';
    zh = String(zh).replace(/\s+/g, ' ').trim();
    if (!zh) return null;
    return { w: w, key: w.toLowerCase(), zh: zh };
  }

  function buildPool(picked) {
    var out = [], seen = {};
    (picked || []).forEach(function (p) {
      var words = (p.unit && p.unit.words) || [];
      words.forEach(function (raw) {
        var o = normalizeWord(raw);
        if (!o || seen[o.key]) return;
        seen[o.key] = 1;
        out.push(o);
      });
    });
    return out;
  }

  /* ------------------------------------------------------------------ *
   * 英语看图题：scene-icons.js 提供图标。
   * 只有「图标互不重复、且至少 6 个」的单元才切换第四、五大题；
   * 否则保留英汉配对 + 听写（旧卷子行为不变）。
   * ------------------------------------------------------------------ */
  function sceneAPI() {
    var root = (typeof window !== 'undefined') ? window :
      (typeof globalThis !== 'undefined' ? globalThis : null);
    if (root && root.EXAM_SCENE) return root.EXAM_SCENE;
    if (global && global.EXAM_SCENE) return global.EXAM_SCENE;
    return null;
  }

  function sceneIconOf(word) {
    var S = sceneAPI();
    if (!S) return '';
    if (typeof S.iconName === 'function') return S.iconName(word) || '';
    var k = String(word == null ? '' : word).replace(/\s+/g, ' ').trim().toLowerCase();
    return (S.SCENE_MAP && S.SCENE_MAP[k]) || '';
  }

  /* 每个图标只留一个代表词，避免「妈妈 / mum」这类同义词
     在选项里出现两张一模一样的图。 */
  function sceneUniqueWords(pool) {
    var seen = {}, out = [];
    (pool || []).forEach(function (w) {
      var icon = sceneIconOf(w.w);
      if (!icon || seen[icon]) return;
      seen[icon] = 1;
      out.push(w);
    });
    return out;
  }

  function sceneIconCount(pool) {
    return sceneUniqueWords(pool).length;
  }

  function sceneEnabled(pool) {
    return sceneIconCount(pool) >= SCENE_MIN;
  }

  /* 看图补句子的模板：按图标语义挑，答案就是词表里的原词。
     单数人物 This is my ___. / 动物 This is a ___. / 文具 This is my ___.
     水果、橡皮用 an；太阳 I can see the ___.；复数用 These are my ___.
     或 I like ___.，保证句子读得通。 */
  function sceneIconGroup(icon) {
    if (icon === 'family' || icon === 'parents' || icon === 'father' ||
      icon === 'mother' || icon === 'brother' || icon === 'sister' ||
      icon === 'grandma' || icon === 'grandpa') return 'people';
    if (icon === 'dog' || icon === 'cat' || icon === 'bird' || icon === 'fish' ||
      icon === 'rabbit' || icon === 'hamster' || icon === 'tortoise') return 'animal';
    if (icon === 'apple' || icon === 'banana') return 'food';
    if (icon === 'sun') return 'nature';
    return 'thing';
  }

  function sceneIsPlural(word) {
    var k = String(word == null ? '' : word).replace(/\s+/g, ' ').trim().toLowerCase();
    if (!/s$/.test(k) || k === 'fish') return false;
    return !!sceneIconOf(k); /* SCENE_MAP 里以 s 结尾的已知词都是复数 */
  }

  function sceneSentenceTemplate(word) {
    var icon = sceneIconOf(word);
    var group = sceneIconGroup(icon);
    if (sceneIsPlural(word)) {
      if (group === 'people') {
        if (icon === 'family') return 'These are ' + SCENE_BLANK + '.';
        return 'These are my ' + SCENE_BLANK + '.';
      }
      return 'I like ' + SCENE_BLANK + '.';
    }
    if (group === 'people') return 'This is my ' + SCENE_BLANK + '.';
    if (group === 'nature') return 'I can see the ' + SCENE_BLANK + '.';
    if (icon === 'apple' || icon === 'eraser') return 'This is an ' + SCENE_BLANK + '.';
    if (group === 'animal' || group === 'food') return 'This is a ' + SCENE_BLANK + '.';
    return 'This is my ' + SCENE_BLANK + '.';
  }

  function sceneSentence(word) {
    var tpl = sceneSentenceTemplate(word);
    return { text: tpl, answer: tpl.replace(SCENE_BLANK, String(word)) };
  }

  function buildScenePick(sec, words, sceneWords, rnd) {
    sec.items = words.map(function (w, i) {
      var icon = sceneIconOf(w.w);
      var wrong = [];
      var candidates = shuffled(sceneWords.filter(function (x) {
        return x.key !== w.key && sceneIconOf(x.w) !== icon;
      }), rnd);
      for (var k = 0; k < candidates.length && wrong.length < 2; k++) {
        wrong.push(candidates[k]);
      }
      var opts = [{ text: w.w, ok: true }];
      wrong.forEach(function (x) { opts.push({ text: x.w, ok: false }); });
      shuffleInPlace(opts, rnd);

      var ansLetter = 'A', ansText = w.w;
      opts.forEach(function (o, j) {
        o.letter = LETTERS.charAt(j);
        if (o.ok) { ansLetter = o.letter; ansText = o.text; }
      });
      return {
        n: i + 1, w: w.w, key: w.key, zh: w.zh,
        opts: opts, ansLetter: ansLetter, ansText: ansText, ansWord: w.w
      };
    });
  }

  function buildSceneFill(sec, words) {
    sec.items = words.map(function (w, i) {
      var s = sceneSentence(w.w);
      return {
        n: i + 1, w: w.w, key: w.key, zh: w.zh,
        sentence: s.text, ansText: s.answer, ansWord: w.w
      };
    });
  }

  /* ------------------------------------------------------------------ *
   * 单元范围（通用）：单元测试 1 个；期中前一半（向上取整）；期末全部
   * ------------------------------------------------------------------ */
  function allUnits(book) {
    var raw = (book && book.units) || [];
    return raw.map(function (u, i) {
      return { unit: u || {}, no: (u && u.no != null ? u.no : i + 1), idx: i };
    });
  }
  function pickUnits(book, examType, unitIndex) {
    var list = allUnits(book);
    if (!list.length) return [];
    if (examType === 'unit') {
      var k = parseInt(unitIndex, 10);
      if (isNaN(k) || k < 0) k = 0;
      if (k >= list.length) k = list.length - 1;
      return [list[k]];
    }
    if (examType === 'mid') {
      return list.slice(0, Math.max(1, Math.ceil(list.length / 2)));
    }
    return list.slice();
  }

  function firstNo(picked) { return picked.length ? picked[0].no : ''; }
  function lastNo(picked) { return picked.length ? picked[picked.length - 1].no : ''; }

  function rangeLabel(picked, examType) {
    if (!picked.length) return '没有可用单元';
    var first = picked[0];
    var last = picked[picked.length - 1];
    if (first.unit && first.unit.bank) {
      var firstName = first.unit.name || '自定义单元';
      if (examType === 'unit') return firstName;
      if (examType === 'mid') {
        return firstName + ' ～ ' + (last.unit.name || '自定义单元') +
          '（前 ' + picked.length + ' 个单元）';
      }
      return '全部 ' + picked.length + ' 个单元';
    }
    if (examType === 'unit') {
      var u = picked[0];
      return 'Unit ' + u.no + (u.unit && u.unit.title ? ' · ' + u.unit.title : '');
    }
    if (examType === 'mid') {
      return 'Unit ' + firstNo(picked) + '–' + lastNo(picked) + '（前 ' + picked.length + ' 个单元）';
    }
    return '全册 ' + picked.length + ' 个单元';
  }
  function rangeShort(picked, examType) {
    if (!picked.length) return '—';
    if (picked[0].unit && picked[0].unit.bank) {
      var shortBankName = function (p) {
        var n = String((p.unit && p.unit.name) || '自定义单元');
        return n.length > 12 ? n.slice(0, 12) + '…' : n;
      };
      if (examType === 'unit') return shortBankName(picked[0]);
      if (examType === 'mid') {
        return shortBankName(picked[0]) + '–' + shortBankName(picked[picked.length - 1]);
      }
      return '全册';
    }
    if (examType === 'unit') return 'Unit ' + firstNo(picked);
    if (examType === 'mid') return 'Unit ' + firstNo(picked) + '–' + lastNo(picked);
    return '全册';
  }

  /* ------------------------------------------------------------------ *
   * 抽词：同卷尽量不重复；一个单元词不够时，先在本单元里绕圈，
   *       不跨单元（单元测试必须只出该单元的词）。
   * ------------------------------------------------------------------ */
  function drawWords(pool, rnd, count, used) {
    var picked = [], local = {};
    if (!pool.length || count <= 0) return picked;

    function take(list) {
      for (var i = 0; i < list.length && picked.length < count; i++) {
        var w = list[i];
        if (local[w.key]) continue;
        local[w.key] = 1;
        used[w.key] = 1;
        picked.push(w);
      }
    }

    /* 第一轮：全卷没用过的词 */
    take(shuffled(pool.filter(function (w) { return !used[w.key]; }), rnd));
    /* 第二轮：本大题还没用过的词（词池跨过大题时） */
    if (picked.length < count) {
      take(shuffled(pool.filter(function (w) { return !local[w.key]; }), rnd));
    }
    /* 第三轮：词真的不够（比如 Unit 2 只有 4 个词），允许同一大题重复，
       每轮重置 local，保证不会死循环 */
    var guard = 0;
    while (picked.length < count && guard < 80) {
      guard++;
      var before = picked.length;
      take(shuffled(pool, rnd));
      if (picked.length === before) local = {};
    }
    return picked;
  }

  /* ------------------------------------------------------------------ *
   * 英语补全：按词形确定性地挖 1–2 个字母，空格、连字符原样保留
   * ------------------------------------------------------------------ */
  function isVowel(ch) { return /[aeiou]/i.test(ch); }

  function maskWord(w) {
    w = String(w || '');
    var idx = [], i;
    for (i = 0; i < w.length; i++) {
      if (/[A-Za-z]/.test(w.charAt(i))) idx.push(i);
    }
    if (!idx.length) return w;

    var want = idx.length >= 5 ? 2 : 1;
    var inner = idx.slice(1, idx.length - 1);
    if (!inner.length) inner = idx.slice();

    var h = hashStr(w.toLowerCase());
    var vowels = [], others = [];
    inner.forEach(function (k) {
      if (isVowel(w.charAt(k))) vowels.push(k); else others.push(k);
    });
    function order(a) {
      var b = a.slice();
      for (var j = b.length - 1; j > 0; j--) {
        var k = (h + j * 31) % (j + 1);
        var t = b[j]; b[j] = b[k]; b[k] = t;
      }
      return b;
    }

    /* 优先挖元音，元音不够再挖辅音；挖的位置本身也与词绑定 */
    var queue = order(vowels).concat(order(others));
    var take = Math.min(want, queue.length);
    var out = w.split('');
    for (i = 0; i < take; i++) out[queue[i]] = '_';
    return out.join('');
  }

  /* ------------------------------------------------------------------ *
   * 英语字母排序：字母打乱，空格保留成空位（显示为 ␣），连字符/撇号原位保留
   * ------------------------------------------------------------------ */
  function splitSlots(w) {
    var slots = [], letters = [];
    for (var i = 0; i < w.length; i++) {
      var ch = w.charAt(i);
      if (/[A-Za-z]/.test(ch)) {
        slots.push({ type: 'L', ch: ch });
        letters.push(ch);
      } else {
        slots.push({ type: 'S', ch: ch });
      }
    }
    return { slots: slots, letters: letters };
  }

  function scramble(w, rnd) {
    var parts = splitSlots(String(w || ''));
    var order = parts.letters.slice();

    if (order.length > 1) {
      var distinct = false;
      for (var i = 1; i < order.length; i++) {
        if (order[i] !== order[0]) { distinct = true; break; }
      }
      /* 打乱后如果和原词一模一样，再打乱；同一个 seed 结果稳定 */
      if (distinct) {
        for (var attempt = 0; attempt < 10; attempt++) {
          shuffleInPlace(order, rnd);
          if (order.join('') !== parts.letters.join('')) break;
        }
        /* 兜底：极端情况下仍和原词同序，就交换前两个不同的字母 */
        if (order.join('') === parts.letters.join('')) {
          for (var k = 0; k < order.length - 1; k++) {
            if (order[k] !== order[k + 1]) {
              var t = order[k]; order[k] = order[k + 1]; order[k + 1] = t;
              break;
            }
          }
        }
      }
    }

    var out = [], li = 0;
    parts.slots.forEach(function (s) {
      if (s.type === 'L') out.push(order[li++]);
      else if (s.ch === ' ') out.push('␣');
      else out.push(s.ch);
    });
    return { letters: order.slice(), display: out.join(', ') };
  }

  /* ------------------------------------------------------------------ *
   * 英语配对：左列英文、右列中文（A、B、C…）；答案页记下每题的字母
   * ------------------------------------------------------------------ */
  function sameOrder(items, right) {
    if (items.length !== right.length) return false;
    for (var i = 0; i < items.length; i++) {
      if (items[i].zh !== right[i].zh) return false;
    }
    return true;
  }
  function allSameZh(right) {
    for (var i = 1; i < right.length; i++) {
      if (right[i].zh !== right[0].zh) return false;
    }
    return true;
  }

  function buildPair(sec, rnd) {
    var right = sec.items.map(function (it) {
      return { w: it.w, zh: it.zh, letter: '' };
    });
    shuffleInPlace(right, rnd);

    var tries = 0;
    while (tries < 6 && right.length > 1 && !allSameZh(right) && sameOrder(sec.items, right)) {
      shuffleInPlace(right, rnd);
      tries++;
    }
    right.forEach(function (r, i) { r.letter = LETTERS.charAt(i); });
    sec.right = right;

    var used = {};
    sec.items.forEach(function (it) {
      for (var j = 0; j < right.length; j++) {
        if (!used[j] && right[j].zh === it.zh) {
          it.letter = right[j].letter;
          used[j] = 1;
          break;
        }
      }
      if (!it.letter) it.letter = right.length ? right[0].letter : 'A';
    });
  }

  /* ------------------------------------------------------------------ *
   * 英语出卷
   * ------------------------------------------------------------------ */
  function buildItems(sec, words, rnd) {
    sec.items = words.map(function (w, i) {
      var it = { n: i + 1, w: w.w, key: w.key, zh: w.zh };
      if (sec.key === 'mask') it.mask = maskWord(w.w);
      if (sec.key === 'sort') {
        var sc = scramble(w.w, rnd);
        it.letters = sc.letters;
        it.display = sc.display;
      }
      return it;
    });
    if (sec.key === 'pair') buildPair(sec, rnd);
  }

  function buildPaper(book, opts) {
    opts = opts || {};
    var level = LEVEL_MAP[opts.level] || LEVEL_MAP.standard;
    var examType = (opts.examType === 'mid' || opts.examType === 'final') ? opts.examType : 'unit';
    var picked = pickUnits(book, examType, opts.unitIndex);
    var pool = buildPool(picked);

    var seed = normSeed(opts.seed);
    var rnd = makeRnd(seed);
    var used = {};

    /* 图标够 6 个（互不重复）→ 第四、五大题换成看图题 */
    var iconCount = sceneIconCount(pool);
    var useScene = iconCount >= SCENE_MIN;
    var sceneWords = useScene ? sceneUniqueWords(pool) : [];
    var defs = useScene ? SCENE_SECTIONS : SECTIONS;

    var secs = defs.map(function (def, i) {
      var count = useScene ? level.sceneCounts[i] : level.counts[i];
      var pts = useScene ? level.scenePts[i] : level.pts[i];
      var rowH = useScene ? level.sceneRowH[i] : level.rowH[i];
      return {
        key: def.key, no: def.no, title: def.title,
        cols: def.cols, rowH: rowH || def.rowH, ansCols: def.ansCols,
        count: count, pts: pts, total: count * pts,
        items: [], right: null
      };
    });

    secs.forEach(function (sec) {
      if (sec.key === 'scenePick') {
        buildScenePick(sec, drawWords(sceneWords, rnd, sec.count, used), sceneWords, rnd);
      } else if (sec.key === 'sceneFill') {
        buildSceneFill(sec, drawWords(sceneWords, rnd, sec.count, used));
      } else {
        buildItems(sec, drawWords(pool, rnd, sec.count, used), rnd);
      }
    });

    var totalQ = 0, score = 0;
    secs.forEach(function (sec) { totalQ += sec.items.length; score += sec.total; });

    return {
      meta: {
        subject: 'en',
        examType: examType,
        examName: EXAM_NAME[examType],
        levelId: level.id,
        levelName: level.name,
        seed: seed,
        withAnswers: !!opts.answers,
        bookId: (book && book.id) || '',
        bookName: (book && book.name) || '教材',
        unitCount: picked.length,
        wordCount: pool.length,
        scene: useScene,
        sceneIconCount: iconCount,
        rangeLabel: rangeLabel(picked, examType),
        rangeShort: rangeShort(picked, examType),
        score: score,
        totalQ: totalQ
      },
      sections: secs,
      pages: layoutPages(secs),
      answer: { height: answerHeight(secs), pages: 1 },
      totalQ: totalQ,
      score: score
    };
  }

  /* ================================================================== *
   * 语文
   * ================================================================== */

  function writableUnits(book) {
    return allUnits(book).filter(function (p) { return unitHasChars(p.unit); });
  }
  /* 初中册：有「读读写写」词条的单元（整册都没有写字表时用） */
  function rwUnits(book) {
    return allUnits(book).filter(function (p) { return unitHasRw(p.unit); });
  }

  /* 语文选单元：期中＝有写字单元的前一半；期末＝全部有写字单元；
     单元测试如果点到拼音单元，退到第一个有写字的单元（拼音单元不能出卷）。
     初中册整册没有写字单元时，退到「读读写写」单元（rw 分支出卷）。
     小学册一定有写字单元，走不到 rw 回退，行为不变。 */
  function pickZhUnits(book, examType, unitIndex) {
    var list = allUnits(book);
    if (!list.length) return [];
    if (examType === 'unit') {
      var k = parseInt(unitIndex, 10);
      if (isNaN(k) || k < 0) k = 0;
      if (k >= list.length) k = list.length - 1;
      if (unitHasChars(list[k].unit)) return [list[k]];
      var w = writableUnits(book);
      if (w.length) return [w[0]];
      if (unitHasRw(list[k].unit)) return [list[k]];
      var rwl = rwUnits(book);
      return rwl.length ? [rwl[0]] : [];
    }
    var wlist = writableUnits(book);
    if (!wlist.length) {
      var rlist = rwUnits(book);
      if (!rlist.length) return [];
      if (examType === 'mid') {
        return rlist.slice(0, Math.max(1, Math.ceil(rlist.length / 2)));
      }
      return rlist;
    }
    if (examType === 'mid') {
      return wlist.slice(0, Math.max(1, Math.ceil(wlist.length / 2)));
    }
    return wlist;
  }

  function zhPool(picked) {
    var out = [], seen = {};
    (picked || []).forEach(function (p) {
      var chars = (p.unit && p.unit.chars) || [];
      chars.forEach(function (raw) {
        if (!raw || !raw.c) return;
        var c = String(raw.c).trim();
        var py = String(raw.py || '').trim();
        if (!c || !py || seen[c]) return;
        seen[c] = 1;
        var words = [];
        (raw.words || []).forEach(function (w) {
          w = String(w || '').trim();
          if (w) words.push(w);
        });
        out.push({ c: c, py: py, words: words, note: raw.note || '' });
      });
    });
    return out;
  }

  /* 语文「看拼音写词语」：本单元 chars[].words 里的两字词，去重后按字拼拼音。
     字的拼音先查单元里的 py，缺的用 window.PINYIN 兜底（node 里是 globalThis.PINYIN），
     两字都查不到的词直接跳过。 */
  function zhPinyinTable() {
    if (typeof window !== 'undefined' && window && window.PINYIN) return window.PINYIN;
    if (typeof globalThis !== 'undefined' && globalThis && globalThis.PINYIN) return globalThis.PINYIN;
    if (global && global.PINYIN) return global.PINYIN;
    return null;
  }

  /* 偏旁表 / 加一笔题库：index.html 里用 <script> 引入；node 测试里直接挂 globalThis。
     文件没加载或格式不对时一律当「没有数据」，对应大题自动跳过。 */
  function zhRadicalTable() {
    if (typeof window !== 'undefined' && window && window.ZH_RADICAL) return window.ZH_RADICAL;
    if (typeof globalThis !== 'undefined' && globalThis && globalThis.ZH_RADICAL) return globalThis.ZH_RADICAL;
    if (global && global.ZH_RADICAL) return global.ZH_RADICAL;
    return null;
  }

  function zhPlusBank() {
    var bank = null;
    if (typeof window !== 'undefined' && window && window.ZH_PLUS_STROKE) bank = window.ZH_PLUS_STROKE;
    else if (typeof globalThis !== 'undefined' && globalThis && globalThis.ZH_PLUS_STROKE) {
      bank = globalThis.ZH_PLUS_STROKE;
    } else if (global && global.ZH_PLUS_STROKE) bank = global.ZH_PLUS_STROKE;
    if (!Array.isArray(bank)) return [];
    return bank.filter(function (e) {
      return !!(e && e.from && e.add && e.to && e.word);
    });
  }

  function zhUnitPyMap(picked) {
    var map = {};
    (picked || []).forEach(function (p) {
      var chars = (p.unit && p.unit.chars) || [];
      chars.forEach(function (raw) {
        if (!raw || !raw.c) return;
        var c = String(raw.c).trim();
        var py = String(raw.py || '').trim();
        if (c && py && !map[c]) map[c] = py;
      });
    });
    return map;
  }

  function zhCharPinyin(ch, unitMap, table) {
    if (unitMap && unitMap[ch]) return unitMap[ch];
    if (!table || !table[ch]) return '';
    var v = table[ch];
    return Array.isArray(v) ? (v[0] || '') : v;
  }

  /* 返回 [{ w: '天空', py: 'tiān kōng' }]，按出现顺序去重。
     两字都必须是汉字；拼音缺一个就整词跳过。 */
  function zhWordBank(picked) {
    var unitMap = zhUnitPyMap(picked);
    var table = zhPinyinTable();
    var out = [], seen = {};
    (picked || []).forEach(function (p) {
      var chars = (p.unit && p.unit.chars) || [];
      chars.forEach(function (raw) {
        var words = (raw && raw.words) || [];
        words.forEach(function (rawWord) {
          var w = String(rawWord == null ? '' : rawWord).replace(/\s+/g, '');
          if (!/^[\u4e00-\u9fa5]{2}$/.test(w) || seen[w]) return;
          var py1 = zhCharPinyin(w.charAt(0), unitMap, table);
          var py2 = zhCharPinyin(w.charAt(1), unitMap, table);
          if (!py1 || !py2) return;
          seen[w] = 1;
          out.push({ w: w, py: py1 + ' ' + py2 });
        });
      });
    });
    return out;
  }

  /* 词不够就返回 null，让 buildZhPaper 回退「组词」。
     要求至少 ZH_WORD_MIN 个（6 个），加强档题量 8 时也要求够 8 个，
     避免为了凑题重复出词或改小分值。 */
  function buildZhWordPyItems(picked, rnd, count) {
    var bank = zhWordBank(picked);
    var need = Math.max(ZH_WORD_MIN, count || 0);
    if (bank.length < need) return null;
    return shuffled(bank, rnd).slice(0, count).map(function (it, i) {
      return { n: i + 1, w: it.w, py: it.py };
    });
  }

  /* 写偏旁候选：只保留偏旁表里有的字，带上 mark / name。 */
  function zhRadicalCandidates(pool) {
    var table = zhRadicalTable();
    if (!table) return [];
    var out = [], seen = {};
    (pool || []).forEach(function (ch) {
      if (!ch || !ch.c || seen[ch.c]) return;
      var r = table[ch.c];
      if (!r) return;
      var mark = String(r.mark || '').trim();
      var name = String(r.name || '').trim();
      if (!mark || !name) return;
      seen[ch.c] = 1;
      out.push({ c: ch.c, py: ch.py || '', mark: mark, name: name });
    });
    return out;
  }

  /* 写偏旁抽字：优先没用过的字；题量已在 planPoints 里封顶，不会重复。 */
  function drawRadicalChars(candidates, rnd, count, used) {
    var pool = [], seen = {};
    (candidates || []).forEach(function (r) {
      if (!r || seen[r.c]) return;
      seen[r.c] = 1;
      if (!used || !used[r.c]) pool.push(r);
    });
    var picked = shuffled(pool, rnd).slice(0, count);
    if (picked.length < count) {
      var left = [];
      (candidates || []).forEach(function (r) {
        if (!r || picked.indexOf(r) >= 0) return;
        left.push(r);
      });
      picked = picked.concat(shuffled(left, rnd).slice(0, count - picked.length));
    }
    picked.forEach(function (r) { if (used) used[r.c] = 1; });
    return picked;
  }

  /* 加一笔抽题：本单元写字优先，再用题库里其它字补；
     同一张卷不重复 from，也不重复 to。 */
  function drawPlusItems(bank, pool, rnd, count) {
    var inPool = [], rest = [], poolSet = {};
    (pool || []).forEach(function (ch) { if (ch && ch.c) poolSet[ch.c] = 1; });
    (bank || []).forEach(function (e) {
      if (!e) return;
      (poolSet[e.from] ? inPool : rest).push(e);
    });

    var picked = [], fromSeen = {}, toSeen = {};
    function take(list) {
      for (var i = 0; i < list.length && picked.length < count; i++) {
        var e = list[i];
        if (fromSeen[e.from] || toSeen[e.to]) continue;
        fromSeen[e.from] = 1;
        toSeen[e.to] = 1;
        picked.push(e);
      }
    }
    take(shuffled(inPool, rnd));
    if (picked.length < count) take(shuffled(rest, rnd));
    /* 题库极小时兜底：只保证 to 不重复 */
    if (picked.length < count) {
      var more = shuffled(bank, rnd);
      for (var i = 0; i < more.length && picked.length < count; i++) {
        if (toSeen[more[i].to]) continue;
        toSeen[more[i].to] = 1;
        picked.push(more[i]);
      }
    }
    return picked.slice(0, count);
  }

  /* 抽字：和英语抽词同一套「先不重复、再循环」策略 */
  function drawChars(pool, rnd, count, used) {
    var picked = [], local = {};
    if (!pool.length || count <= 0) return picked;

    function take(list) {
      for (var i = 0; i < list.length && picked.length < count; i++) {
        var w = list[i];
        if (local[w.c]) continue;
        local[w.c] = 1;
        used[w.c] = 1;
        picked.push(w);
      }
    }

    take(shuffled(pool.filter(function (w) { return !used[w.c]; }), rnd));
    if (picked.length < count) {
      take(shuffled(pool.filter(function (w) { return !local[w.c]; }), rnd));
    }
    var guard = 0;
    while (picked.length < count && guard < 80) {
      guard++;
      var before = picked.length;
      take(shuffled(pool, rnd));
      if (picked.length === before) local = {};
    }
    return picked;
  }

  /* 连线专用：同一组里拼音必须唯一，否则孩子分不清该连哪个 */
  function drawCharsUniquePy(pool, rnd, count, used) {
    var picked = [], local = {}, pySeen = {};

    function take(list, requireUniquePy) {
      for (var i = 0; i < list.length && picked.length < count; i++) {
        var w = list[i];
        if (local[w.c]) continue;
        if (requireUniquePy && pySeen[w.py]) continue;
        local[w.c] = 1;
        pySeen[w.py] = 1;
        used[w.c] = 1;
        picked.push(w);
      }
    }

    take(shuffled(pool.filter(function (w) { return !used[w.c]; }), rnd), true);
    if (picked.length < count) {
      take(shuffled(pool.filter(function (w) { return !local[w.c]; }), rnd), true);
    }
    var guard = 0;
    while (picked.length < count && guard < 40) {
      guard++;
      var before = picked.length;
      take(shuffled(pool, rnd), false);
      if (picked.length === before) local = {};
    }
    return picked;
  }

  /* 选读音的干扰项：从其它字的拼音里取，彼此不重复，也不等于正确读音 */
  function pickDistractors(correct, pool, allPool, rnd) {
    var seen = {}, out = [];
    seen[correct] = 1;
    var sources = [shuffled(pool, rnd), shuffled(allPool, rnd)];
    for (var s = 0; s < sources.length && out.length < 2; s++) {
      var list = sources[s];
      for (var i = 0; i < list.length && out.length < 2; i++) {
        var py = list[i].py;
        if (!py || seen[py]) continue;
        seen[py] = 1;
        out.push(py);
      }
    }
    /* 数据里拼音足够多；真遇到只有一个字的极端数据时，用声调变体兜底，
       保证每题仍有三个不同的选项 */
    if (out.length < 2) {
      var syl = String(correct).replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g, 'a');
      var fills = [syl + 'ā', syl + 'á', syl + 'ǎ', syl + 'à'];
      for (var k = 0; k < fills.length && out.length < 2; k++) {
        if (!seen[fills[k]]) { seen[fills[k]] = 1; out.push(fills[k]); }
      }
    }
    return out;
  }

  function buildZhSoundItems(chars, pool, allPool, rnd) {
    return chars.map(function (ch, i) {
      var ds = pickDistractors(ch.py, pool, allPool, rnd);
      var opts = [{ py: ch.py, ok: true }, { py: ds[0] || ('m' + i), ok: false }, { py: ds[1] || ('b' + i), ok: false }];
      shuffleInPlace(opts, rnd);
      var correctOpt = null;
      opts.forEach(function (o, j) {
        o.letter = LETTERS.charAt(j);
        if (o.ok) correctOpt = o;
      });
      return {
        n: i + 1, c: ch.c, py: ch.py, opts: opts,
        ansLetter: correctOpt ? correctOpt.letter : 'A'
      };
    });
  }

  function buildZhLink(sec, chars, rnd) {
    var items = chars.map(function (ch, i) {
      return { n: i + 1, c: ch.c, py: ch.py, letter: '' };
    });
    var right = items.map(function (it) {
      return { c: it.c, py: it.py, letter: '' };
    });
    shuffleInPlace(right, rnd);

    var tries = 0;
    while (tries < 6 && right.length > 1 && samePyOrder(items, right)) {
      shuffleInPlace(right, rnd);
      tries++;
    }
    right.forEach(function (r, i) { r.letter = LETTERS.charAt(i); });

    var used = {};
    items.forEach(function (it) {
      for (var j = 0; j < right.length; j++) {
        if (!used[j] && right[j].py === it.py) {
          it.letter = right[j].letter;
          used[j] = 1;
          break;
        }
      }
      if (!it.letter) it.letter = right.length ? right[0].letter : 'A';
    });
    sec.items = items;
    sec.right = right;
  }

  function samePyOrder(items, right) {
    if (items.length !== right.length) return false;
    for (var i = 0; i < items.length; i++) {
      if (items[i].py !== right[i].py) return false;
    }
    return true;
  }

  function zhRangeLabel(picked, examType) {
    if (!picked.length) return '没有可出卷的写字单元';
    var first = picked[0].unit.name || ('第 ' + (picked[0].idx + 1) + ' 单元');
    var last = picked[picked.length - 1].unit.name || ('第 ' + (picked[picked.length - 1].idx + 1) + ' 单元');
    if (examType === 'unit') return first;
    if (examType === 'mid') return first + ' ～ ' + last + '（前 ' + picked.length + ' 个写字单元）';
    return '全册 ' + picked.length + ' 个写字单元';
  }
  function zhRangeShort(picked, examType) {
    if (!picked.length) return '—';
    function shortName(p) {
      var n = p.unit.name || ('第 ' + (p.idx + 1) + ' 单元');
      return String(n).split(' · ')[0];
    }
    if (examType === 'unit') return shortName(picked[0]);
    if (examType === 'mid') return shortName(picked[0]) + '–' + shortName(picked[picked.length - 1]);
    return '全册';
  }

  function buildZhPaper(book, opts) {
    opts = opts || {};
    var level = LEVEL_MAP[opts.level] || LEVEL_MAP.standard;
    var examType = (opts.examType === 'mid' || opts.examType === 'final') ? opts.examType : 'unit';
    var picked = pickZhUnits(book, examType, opts.unitIndex);
    var pool = zhPool(picked);
    var allPool = zhPool(writableUnits(book));
    var seed = normSeed(opts.seed);

    if (!pool.length) {
      /* 初中册（7~9 年级）没有「写字表」，只有 units[].rw「读读写写」词条：
         chars 池为空但 rw 词条够数时走「读读写写卷」分支；
         小学册 chars 池非空（或 rw 也没有）时行为不变。 */
      var rwSeedPool = zhRwPool(picked);
      if (rwSeedPool.length >= RW_MIN_WORDS) {
        return buildZhRwPaper(book, opts, level, examType, picked, rwSeedPool, seed);
      }
      return emptyPaper('zh', book, examType, level, seed, picked, opts);
    }

    var rnd = makeRnd(seed);
    var used = {};

    var zhCounts = level.zhCounts || [10, 6, 6, 6, 3, 3];
    var zhPts = level.zhPts || [4, 3, 3, 2, 2, 2];
    var radCandidates = zhRadicalCandidates(pool);
    var plusBank = zhPlusBank();

    /* 新题型先按数据量封顶：
         写偏旁 = min(档位题量, 本单元有偏旁数据的字数)；
         加一笔 = min(档位题量, 题库条数)。
       只封题数上限，单题分值仍交给 planPoints 调；一个字都没有就不出这一大题，
       题号顺延。 */
    var active = [];
    ZH_SECTIONS.forEach(function (def, i) {
      var baseCount = zhCounts[i] || 1;
      var basePts = zhPts[i] || 1;
      var a = { key: def.key, def: def, baseCount: baseCount, basePts: basePts };
      if (def.key === 'zhradical') {
        if (!radCandidates.length) return;
        a.maxCount = Math.min(baseCount, radCandidates.length);
      } else if (def.key === 'zhplus') {
        if (!plusBank.length) return;
        a.maxCount = Math.min(baseCount, plusBank.length);
      }
      active.push(a);
    });

    /* 拓展大题（单元题库 data/quiz-zh.js）：填一填 / 选一选复用 fill / choose
       的渲染与配分；单元没铺题库 = 不出这两大题，语文卷行为与之前完全一致。
       题量以题库存量为上限（maxCount），分值仍交给 planPoints 调。 */
    var zqPools = quizPools('zh', book, picked);
    if (zqPools.fill.length) {
      active.push({
        key: 'fill', def: ZH_EXT_FILL_DEF,
        baseCount: 4, basePts: 5, maxCount: zqPools.fill.length
      });
    }
    if (zqPools.choose.length) {
      active.push({
        key: 'choose', def: ZH_EXT_CHOOSE_DEF,
        baseCount: 4, basePts: 6, maxCount: zqPools.choose.length
      });
    }

    var plan = planPoints(active, level);
    var secs = active.map(function (a, j) {
      var p = plan[j];
      var def = a.def;
      return {
        key: def.key, no: CN_NO.charAt(j), title: def.title,
        cols: def.cols, rowH: def.rowH, ansCols: def.ansCols,
        count: p.count, pts: p.pts, total: p.total,
        items: [], right: null
      };
    });

    function zhSec(key) {
      for (var i = 0; i < secs.length; i++) {
        if (secs[i].key === key) return secs[i];
      }
      return null;
    }

    /* 一、看拼音写汉字 */
    var readSec = zhSec('zhread');
    var readChars = drawChars(pool, rnd, readSec.count, used);
    readSec.items = readChars.map(function (ch, i) {
      return { n: i + 1, c: ch.c, py: ch.py };
    });

    /* 二、选正确读音 */
    var soundSec = zhSec('zhsound');
    var soundChars = drawChars(pool, rnd, soundSec.count, used);
    soundSec.items = buildZhSoundItems(soundChars, pool, allPool, rnd);

    /* 三、看拼音写词语；本单元两字词不足就回退「组词」 */
    var wordSec = zhSec('zhword');
    var wordPyItems = buildZhWordPyItems(picked, rnd, wordSec.count);
    if (wordPyItems) {
      wordSec.key = ZH_WORD_KEY;
      wordSec.title = ZH_WORD_TITLE;
      wordSec.items = wordPyItems;
    } else {
      var wordChars = drawChars(pool, rnd, wordSec.count, used);
      wordSec.items = wordChars.map(function (ch, i) {
        var words = ch.words.slice(0, 2);
        if (!words.length) words = [ch.c];
        return { n: i + 1, c: ch.c, words: words };
      });
    }

    /* 四、写偏旁：题量已在 planPoints 里封顶，不会重复出同一个字 */
    var radSec = zhSec('zhradical');
    if (radSec) {
      var radChars = drawRadicalChars(radCandidates, rnd, radSec.count, used);
      radSec.items = radChars.map(function (r, i) {
        return { n: i + 1, c: r.c, mark: r.mark, name: r.name };
      });
    }

    /* 五、加一笔变新字：本单元的字优先，不够用题库里其它字补 */
    var plusSec = zhSec('zhplus');
    if (plusSec) {
      var plusItems = drawPlusItems(plusBank, pool, rnd, plusSec.count);
      plusSec.items = plusItems.map(function (e, i) {
        return { n: i + 1, from: e.from, add: e.add, to: e.to, word: e.word };
      });
    }

    /* 六、连线 */
    var linkSec = zhSec('zhlink');
    if (linkSec) {
      var linkChars = drawCharsUniquePy(pool, rnd, linkSec.count, used);
      buildZhLink(linkSec, linkChars, rnd);
    }

    /* 七、八、拓展大题：单元题库（data/quiz-zh.js）的填一填 / 选一选，
       复用 fill / choose 的渲染与答案页；没铺题库时上面 active 里就没有这两项 */
    var extFillSec = zhSec('fill');
    if (extFillSec) extFillSec.items = makeQuizFillItems(zqPools.fill, extFillSec.count, rnd);
    var extChooseSec = zhSec('choose');
    if (extChooseSec) extChooseSec.items = makeQuizChooseItems(zqPools.choose, extChooseSec.count, rnd);

    var totalQ = 0, score = 0;
    secs.forEach(function (sec) { totalQ += sec.items.length; score += sec.total; });

    return {
      meta: {
        subject: 'zh',
        examType: examType,
        examName: EXAM_NAME[examType],
        levelId: level.id,
        levelName: level.name,
        seed: seed,
        withAnswers: !!opts.answers,
        bookId: (book && book.id) || '',
        bookName: (book && book.name) || '教材',
        unitCount: picked.length,
        charCount: pool.length,
        radicalCount: radCandidates.length,
        plusCount: plusBank.length,
        extCount: zqPools.fill.length + zqPools.choose.length,
        rangeLabel: zhRangeLabel(picked, examType),
        rangeShort: zhRangeShort(picked, examType),
        score: score,
        totalQ: totalQ
      },
      sections: secs,
      pages: layoutPages(secs),
      answer: { height: answerHeight(secs), pages: 1 },
      totalQ: totalQ,
      score: score
    };
  }

  /* ================================================================== *
   * 语文 · 读读写写卷（初中册：units[].rw，无 chars）
   * ================================================================== */

  /* 「读读写写」词库：[{ w, py, lesson }]，按出现顺序去重。
     w 必须是纯汉字、py 非空，否则整条跳过（宁缺毋错，不编造词）。 */
  function zhRwPool(picked) {
    var out = [], seen = {};
    (picked || []).forEach(function (p) {
      var rw = (p.unit && p.unit.rw) || [];
      rw.forEach(function (L) {
        var words = (L && L.words) || [];
        var lesson = String((L && L.lesson) || '').trim();
        words.forEach(function (raw) {
          if (!raw) return;
          var w = String(raw.w == null ? '' : raw.w).replace(/\s+/g, '');
          var py = String(raw.py == null ? '' : raw.py).trim();
          if (!w || !/^[\u4e00-\u9fa5]+$/.test(w) || !py || seen[w]) return;
          seen[w] = 1;
          out.push({ w: w, py: py, lesson: lesson });
        });
      });
    });
    return out;
  }

  /* 词库覆盖了几课（侧栏「本次覆盖」提示用） */
  function zhRwLessonCount(pool) {
    var seen = {}, n = 0;
    (pool || []).forEach(function (it) {
      var key = it && it.lesson ? it.lesson : '';
      if (!key || seen[key]) return;
      seen[key] = 1;
      n++;
    });
    return n;
  }

  /* 补全词语候选：字数和音节数一一对应（挖掉一个字才能给出它的拼音提示） */
  function zhRwFillable(it) {
    if (!it || !it.w) return false;
    var chars = it.w.split('');
    if (chars.length < 2) return false;
    var syls = String(it.py || '').split(/\s+/).filter(Boolean);
    return syls.length === chars.length;
  }

  /* 拼音声调表：基本元音 → 四声。读读写写卷的干扰项合成用。 */
  var RW_TONE_FORMS = {
    a: ['ā', 'á', 'ǎ', 'à'],
    e: ['ē', 'é', 'ě', 'è'],
    i: ['ī', 'í', 'ǐ', 'ì'],
    o: ['ō', 'ó', 'ǒ', 'ò'],
    u: ['ū', 'ú', 'ǔ', 'ù'],
    'ü': ['ǖ', 'ǘ', 'ǚ', 'ǜ']
  };
  var RW_VOWELS = 'aeiouü';
  var RW_TONE_MAP = {};   /* 带调元音字符 → { base, tone }；tone=-1 表示轻声 */
  (function () {
    Object.keys(RW_TONE_FORMS).forEach(function (base) {
      RW_TONE_FORMS[base].forEach(function (ch, tone) {
        RW_TONE_MAP[ch] = { base: base, tone: tone };
      });
    });
    RW_TONE_MAP['ü'] = { base: 'ü', tone: -1 };
    RW_TONE_MAP['v'] = { base: 'ü', tone: -1 };
  })();

  /* 改一个音节：mode 'tone'＝换声调，'vowel'＝同调换韵母（主要元音）。
     轻声音节（没标调）给第一个没标的元音硬加一个声调，造出「误读」。
     合成失败返回 null。 */
  function rwSylMutate(syl, mode, rnd) {
    var chars = String(syl).split('');
    var i, t;
    if (mode === 'tone' || mode === 'vowel') {
      for (i = 0; i < chars.length; i++) {
        t = RW_TONE_MAP[chars[i]];
        if (!t || t.tone < 0) continue;
        var alts = [], k;
        if (mode === 'tone') {
          for (k = 0; k < 4; k++) if (k !== t.tone) alts.push(RW_TONE_FORMS[t.base][k]);
        } else {
          var bases = ['a', 'e', 'i', 'o', 'u', 'ü'];
          for (k = 0; k < bases.length; k++) {
            if (bases[k] !== t.base) alts.push(RW_TONE_FORMS[bases[k]][t.tone]);
          }
        }
        if (!alts.length) continue;
        var rep = alts[Math.floor(rnd() * alts.length) % alts.length];
        var out = chars.slice();
        out[i] = rep;
        return out.join('');
      }
    }
    for (i = 0; i < chars.length; i++) {
      var base2 = chars[i] === 'v' ? 'ü' : chars[i];
      if (RW_VOWELS.indexOf(base2) < 0 || !RW_TONE_FORMS[base2]) continue;
      var forms = RW_TONE_FORMS[base2];
      var rep2 = forms[Math.floor(rnd() * forms.length) % forms.length];
      var out2 = chars.slice();
      out2[i] = rep2;
      return out2.join('');
    }
    return null;
  }

  /* 「选正确读音」的干扰项——quiz 机制：由正确拼音改声调 / 换韵母合成
     两个「误读」（不是数据里的真实读音），保证每题三个互不相同的选项、
     且都不等于正确读音；音节实在没得改时，退回用本词库其它词的
     真实拼音兜底（仍是数据派生，不编造词）。 */
  function zhRwSoundDistractors(py, bank, rnd) {
    var syls = String(py || '').split(/\s+/).filter(Boolean);
    var seen = {};
    seen[py] = 1;
    var out = [];
    function push(v) {
      if (v && v !== py && !seen[v]) { seen[v] = 1; out.push(v); return true; }
      return false;
    }
    var tonedIdx = [], plainIdx = [];
    syls.forEach(function (s, i) {
      var hasToned = false, hasPlain = false;
      s.split('').forEach(function (ch) {
        var t = RW_TONE_MAP[ch];
        if (t && t.tone >= 0) hasToned = true;
        else if (RW_VOWELS.indexOf(ch === 'v' ? 'ü' : ch) >= 0) hasPlain = true;
      });
      if (hasToned) tonedIdx.push(i);
      else if (hasPlain) plainIdx.push(i);
    });
    var modes = ['tone', 'vowel', 'tone', 'vowel'];
    var mi = 0, li, k;
    var lists = [shuffled(tonedIdx, rnd), shuffled(plainIdx, rnd)];
    for (li = 0; li < lists.length && out.length < 2; li++) {
      var idxList = lists[li];
      for (k = 0; k < idxList.length && out.length < 2; k++) {
        var si = idxList[k];
        var mutated = rwSylMutate(syls[si], modes[mi % modes.length], rnd);
        mi++;
        if (!mutated || mutated === syls[si]) continue;
        var ns = syls.slice();
        ns[si] = mutated;
        push(ns.join(' '));
      }
    }
    if (out.length < 2) {
      var others = shuffled((bank || []).map(function (it) { return it && it.py; }), rnd);
      for (k = 0; k < others.length && out.length < 2; k++) push(others[k]);
    }
    return out;
  }

  function buildZhRwSoundItem(it, n, bank, rnd) {
    var ds = zhRwSoundDistractors(it.py, bank, rnd);
    var opts = [{ py: it.py, ok: true }];
    if (ds[0]) opts.push({ py: ds[0], ok: false });
    if (ds[1]) opts.push({ py: ds[1], ok: false });
    shuffleInPlace(opts, rnd);
    var correctOpt = null;
    opts.forEach(function (o, j) {
      o.letter = LETTERS.charAt(j);
      if (o.ok) correctOpt = o;
    });
    return {
      n: n, w: it.w, py: it.py, opts: opts,
      ansLetter: correctOpt ? correctOpt.letter : 'A'
    };
  }

  /* 补全词语：随机挖掉一个字（□ 占位），给出该字拼音提示，孩子填回 */
  function buildZhRwFillItem(it, n, rnd) {
    var chars = it.w.split('');
    var syls = String(it.py || '').split(/\s+/).filter(Boolean);
    var idx = Math.floor(rnd() * chars.length);
    if (idx >= chars.length) idx = chars.length - 1;
    var disp = chars.map(function (c, i) { return i === idx ? '□' : c; }).join('');
    return {
      n: n, w: it.w, py: it.py, display: disp,
      hintPy: syls[idx] || '', miss: chars[idx]
    };
  }

  /* 读读写写抽词：优先没用过的词（跨大题不重复）；词不够时允许复用，
     同一题内不重复出现同一个词。和 drawChars 同一套「先不重复、再循环」策略。 */
  function drawRwWords(bank, rnd, count, used) {
    var picked = [], local = {};
    function take(list) {
      for (var i = 0; i < list.length && picked.length < count; i++) {
        var it = list[i];
        if (!it || local[it.w]) continue;
        local[it.w] = 1;
        picked.push(it);
      }
    }
    if (!bank.length || count <= 0) return picked;
    take(shuffled(bank.filter(function (it) { return it && !used[it.w]; }), rnd));
    take(shuffled(bank, rnd));
    var guard = 0;
    while (picked.length < count && guard < 40) {
      guard++;
      var before = picked.length;
      take(shuffled(bank, rnd));
      if (picked.length === before) {
        /* 词太少：循环补齐（极端数据兜底，正常单元碰不到） */
        var src = shuffled(bank, rnd);
        for (var i = 0; i < src.length && picked.length < count; i++) picked.push(src[i]);
      }
    }
    picked.forEach(function (it) { if (it) used[it.w] = 1; });
    return picked.slice(0, count);
  }

  function zhRwRangeLabel(picked, examType) {
    if (!picked.length) return '没有可出卷的读读写写单元';
    function nm(p) { return p.unit.name || ('第 ' + (p.idx + 1) + ' 单元'); }
    var first = nm(picked[0]);
    var last = nm(picked[picked.length - 1]);
    if (examType === 'unit') return first + '（读读写写）';
    if (examType === 'mid') {
      return first + ' ～ ' + last + '（前 ' + picked.length + ' 个单元 · 读读写写）';
    }
    return '全册 ' + picked.length + ' 个单元（读读写写）';
  }

  /* 读读写写卷：三大题全部由 rw 的 w/py 派生——
     一、看拼音写词语（给 py 写 w）；
     二、选正确读音（给 w，三选一选对 py，干扰项是改声调/换韵母合成的 quiz 机制）；
     三、补全词语（挖一字 + 该字 py 提示填回；没有可挖的词就跳过，题号顺延）。
     题量按档位 zhCounts 封顶词条数，分值交给 planPoints 配平到 100。 */
  function buildZhRwPaper(book, opts, level, examType, picked, rwPool, seed) {
    var rnd = makeRnd(seed);
    var used = {};
    var zhCounts = level.zhCounts || [10, 6, 6, 6, 3, 3];
    var zhPts = level.zhPts || [4, 3, 3, 2, 2, 2];
    var fillBank = rwPool.filter(zhRwFillable);

    var active = [];
    RW_SECTIONS.forEach(function (def, i) {
      var baseCount = zhCounts[i] || 1;
      var a = { key: def.key, def: def, baseCount: baseCount, basePts: zhPts[i] || 1 };
      if (def.key === 'zhrwfill') {
        if (!fillBank.length) return;   /* 没有可挖填的词就不出这一大题 */
        a.maxCount = Math.min(baseCount, fillBank.length);
      } else {
        a.maxCount = Math.min(baseCount, rwPool.length);
      }
      active.push(a);
    });

    var plan = planPoints(active, level);
    var secs = active.map(function (a, j) {
      var p = plan[j];
      var def = a.def;
      return {
        key: def.key, no: CN_NO.charAt(j), title: def.title,
        cols: def.cols, rowH: def.rowH, ansCols: def.ansCols,
        count: p.count, pts: p.pts, total: p.total,
        items: [], right: null
      };
    });

    function rwSec(key) {
      for (var i = 0; i < secs.length; i++) {
        if (secs[i].key === key) return secs[i];
      }
      return null;
    }

    /* 一、看拼音写词语 */
    var pySec = rwSec('zhrwpy');
    if (pySec) {
      pySec.items = drawRwWords(rwPool, rnd, pySec.count, used).map(function (it, i) {
        return { n: i + 1, w: it.w, py: it.py };
      });
    }

    /* 二、选正确读音 */
    var sndSec = rwSec('zhrwsound');
    if (sndSec) {
      sndSec.items = drawRwWords(rwPool, rnd, sndSec.count, used).map(function (it, i) {
        return buildZhRwSoundItem(it, i + 1, rwPool, rnd);
      });
    }

    /* 三、补全词语 */
    var fillSec = rwSec('zhrwfill');
    if (fillSec) {
      fillSec.items = drawRwWords(fillBank, rnd, fillSec.count, used).map(function (it, i) {
        return buildZhRwFillItem(it, i + 1, rnd);
      });
    }

    var totalQ = 0, score = 0;
    secs.forEach(function (sec) { totalQ += sec.items.length; score += sec.total; });

    return {
      meta: {
        subject: 'zh',
        examType: examType,
        examName: EXAM_NAME[examType],
        levelId: level.id,
        levelName: level.name,
        seed: seed,
        withAnswers: !!opts.answers,
        bookId: (book && book.id) || '',
        bookName: (book && book.name) || '教材',
        unitCount: picked.length,
        charCount: 0,
        rwCount: rwPool.length,
        lessonCount: zhRwLessonCount(rwPool),
        radicalCount: 0,
        plusCount: 0,
        rangeLabel: zhRwRangeLabel(picked, examType),
        rangeShort: zhRangeShort(picked, examType),
        score: score,
        totalQ: totalQ
      },
      sections: secs,
      pages: layoutPages(secs),
      answer: { height: answerHeight(secs), pages: 1 },
      totalQ: totalQ,
      score: score
    };
  }

  /* ================================================================== *
   * 数学
   * ================================================================== */

  function pickMathUnits(book, examType, unitIndex) {
    var list = allUnits(book);
    if (!list.length) return [];
    if (examType === 'unit') {
      var k = parseInt(unitIndex, 10);
      if (isNaN(k) || k < 0) k = 0;
      if (k >= list.length) k = list.length - 1;
      return [list[k]];
    }
    if (examType === 'mid') return list.slice(0, Math.min(3, list.length));
    return list.slice();
  }

  function kindsOf(picked) {
    var m = {};
    (picked || []).forEach(function (p) {
      ((p.unit && p.unit.kinds) || []).forEach(function (k) { m[k] = 1; });
    });
    return m;
  }

  function isCalcKind(kinds) {
    return !!(kinds.add5 || kinds.sub5 || kinds.add10 || kinds.sub10 || kinds.mixed ||
      kinds.add20 || kinds.sub20 || kinds.mix100 || kinds.muldiv ||
      kinds.mix10000 || kinds.muldivTen || kinds.mulDigit || kinds.divDigit ||
      kinds.mulBig || kinds.divBig || kinds.divRem || kinds.decCalc || kinds.decMul);
  }
  /* 只有「一年级族的纯加减」才配看图列式：图里的图标是 1~10 的实物，
     乘除 / 100 以内 / 万以内单元出这种图是超纲（之前 muldiv 单元会带上，已修）。 */
  function isAddSubKind(kinds) {
    return !!(kinds.add5 || kinds.sub5 || kinds.add10 || kinds.sub10 ||
      kinds.add20 || kinds.sub20);
  }
  function hasPictureKind(kinds) {
    return !!(kinds.count || kinds.compare);
  }
  function anyKind(kinds, list) {
    for (var i = 0; i < list.length; i++) if (kinds[list[i]]) return true;
    return false;
  }
  /* 只有「数数 / 比多少」单元才补「填一填」：看图题固定 6×3=18，
     若除了比大小没有别的大题能吸收剩下的 82 分，就补一档填一填。
     期中、期末还有口算 / 选一选等大题，不需要补。 */
  function needFillSupplement(kinds) {
    return hasPictureKind(kinds) &&
      !isCalcKind(kinds) && !(kinds.shapes || kinds.classify);
  }

  function mathActive(key, kinds) {
    if (key === 'calc') return isCalcKind(kinds);
    /* 比大小：10 以内（compare）之外，数的认识 / 小数 / 分数也出比较题 */
    if (key === 'cmp') {
      return !!(kinds.compare || kinds.num100 || kinds.num10000 ||
        kinds.numBig || kinds.decSense || kinds.frac);
    }
    if (key === 'fill') {
      return (!hasPictureKind(kinds) && !!(kinds.count || kinds.order)) ||
        needFillSupplement(kinds) || anyKind(kinds, FILL_KINDS);
    }
    if (key === 'pic') return hasPictureKind(kinds);
    if (key === 'eq') return isAddSubKind(kinds) && !hasPictureKind(kinds);
    if (key === 'choose') {
      return !!(kinds.shapes || kinds.classify) || anyKind(kinds, CHOOSE_KINDS);
    }
    /* 算一算：连加连减族（10/20/100、连乘连除）+ 四则混合运算 + 分数乘除 */
    if (key === 'chain') {
      return !!(kinds.mixed || kinds.chain10 || kinds.chain20 || kinds.chain100 ||
        kinds.chainMD || kinds.mixOp || kinds.fracCalc);
    }
    if (key === 'word') return !!kinds.wordprob;
    return false;
  }

  /* 每个大题在档位里的基础题数与分值（fill / pic / eq 共用第三大题的槽位） */
  function mathSlot(key) {
    if (key === 'calc') return 0;
    if (key === 'cmp') return 1;
    if (key === 'fill' || key === 'pic' || key === 'eq') return 2;
    if (key === 'choose') return 3;
    if (key === 'word') return 5;
    return 4; /* chain */
  }
  function mathBaseFor(level, key) {
    /* 解决问题用单独的档位字段（counts/pts 是英语五大题的，不能动） */
    if (key === 'word') {
      return { count: level.wordCounts || 5, pts: level.wordPts || 6 };
    }
    var i = mathSlot(key);
    return { count: level.counts[i], pts: level.pts[i] };
  }

  /* 出卷和侧栏提示共用：按 kinds 列出本次真正会出的大题 */
  function mathActiveList(level, kinds) {
    var out = [];
    MATH_SECTIONS.forEach(function (def) {
      if (!mathActive(def.key, kinds)) return;
      var b = mathBaseFor(level, def.key);
      var item = {
        key: def.key, def: def,
        baseCount: b.count, basePts: b.pts
      };
      if (def.key === 'pic') item.fixed = { count: PIC_COUNT, pts: PIC_PTS };
      if (def.key === 'eq') item.fixed = { count: EQ_COUNT, pts: EQ_PTS };
      out.push(item);
    });
    return out;
  }

  /* 分值分配（支持固定题量的看图题）：
     - 固定大题（看图做题 6×3=18 / 看图列式 4×4=16）先占住分值；
     - 剩下的大题按「基础分值占比」算理想总分；
     - 再用 DP 找一组「题数 × 每题分值」，把剩余总分正好补到 100；
     - 代价同时考虑「大题总分接近理想占比」「题数别离档位太远」「单题分差别太夸张」。
     这样即使只剩 1–2 个可调大题，也不会出现 99 / 101 分，或 6 题除不尽的怪分值。 */
  function planPoints(active, level) {
    var n = active.length, i, j;
    var fixedTotal = 0, freeIdx = [];
    for (i = 0; i < n; i++) {
      var a = active[i];
      if (a && a.fixed && a.fixed.count) {
        fixedTotal += a.fixed.count * a.fixed.pts;
      } else {
        freeIdx.push(i);
      }
    }
    var targetTotal = 100 - fixedTotal;
    if (targetTotal < 0) return fallbackPlan(active);

    var out = new Array(n);
    for (i = 0; i < n; i++) {
      if (active[i] && active[i].fixed && active[i].fixed.count) {
        out[i] = {
          count: active[i].fixed.count,
          pts: active[i].fixed.pts,
          total: active[i].fixed.count * active[i].fixed.pts
        };
      }
    }
    if (!freeIdx.length) {
      return fixedTotal === 100 ? out : fallbackPlan(active);
    }

    var W = 0;
    for (i = 0; i < freeIdx.length; i++) {
      W += active[freeIdx[i]].baseCount * active[freeIdx[i]].basePts;
    }
    if (!W) return fallbackPlan(active);

    var targets = [];
    for (i = 0; i < freeIdx.length; i++) {
      var w = active[freeIdx[i]].baseCount * active[freeIdx[i]].basePts;
      targets.push(targetTotal * w / W);
    }

    var cands = [];
    for (i = 0; i < freeIdx.length; i++) {
      var b = active[freeIdx[i]].baseCount;
      var tp = targets[i] / b;
      var nlo = Math.max(2, b - 6);
      var nhi = Math.min(16, b + 6);
      /* maxCount：语文新题型的数据上限（偏旁只收到 N 个字 / 加一笔只有 M 组）。
         只封题数上限，单题分值仍可调；没有这个字段的科目行为完全不变。 */
      var cap = active[freeIdx[i]].maxCount;
      if (cap != null) {
        if (cap < 1) { cands.push([]); continue; }
        nhi = Math.min(nhi, cap);
        nlo = Math.min(nlo, cap);
      }
      var list = [];
      for (var nn = nlo; nn <= nhi; nn++) {
        for (var pp = 1; pp <= 10; pp++) {
          var total = nn * pp;
          if (total > targetTotal) continue;
          var cost = Math.abs(total - targets[i]) +
            0.6 * Math.abs(nn - b) +
            0.2 * Math.abs(pp - tp);
          list.push({ n: nn, p: pp, total: total, cost: cost });
        }
      }
      list.sort(function (a2, b2) {
        if (a2.cost !== b2.cost) return a2.cost - b2.cost;
        if (a2.n !== b2.n) return a2.n - b2.n;
        return a2.p - b2.p;
      });
      cands.push(list);
    }

    var INF = 1e9;
    var dp = [];
    for (i = 0; i <= targetTotal; i++) dp.push(INF);
    dp[0] = 0;
    var choices = [];

    for (i = 0; i < freeIdx.length; i++) {
      var ndp = [], pick = [];
      for (j = 0; j <= targetTotal; j++) { ndp.push(INF); pick.push(null); }
      var cl = cands[i];
      for (var s = 0; s <= targetTotal; s++) {
        if (dp[s] >= INF) continue;
        for (j = 0; j < cl.length; j++) {
          var c = cl[j];
          var ns = s + c.total;
          if (ns > targetTotal) continue;
          var nc = dp[s] + c.cost;
          if (nc < ndp[ns] - 1e-9) { ndp[ns] = nc; pick[ns] = c; }
        }
      }
      choices.push(pick);
      dp = ndp;
    }

    if (dp[targetTotal] >= INF) return fallbackPlan(active);

    var rem = targetTotal;
    for (i = freeIdx.length - 1; i >= 0; i--) {
      var ch = choices[i][rem];
      if (!ch) return fallbackPlan(active);
      out[freeIdx[i]] = { count: ch.n, pts: ch.p, total: ch.total };
      rem -= ch.total;
    }
    return out;
  }

  /* 在 freeIdx 上找一组「题数 2–16、单题 1–10 分」，让总分正好等于 rem */
  function exactFreePlan(freeIdx, rem, out) {
    if (rem < 0) return false;
    var i, j;
    var INF = 1e9;
    var dp = [];
    for (i = 0; i <= rem; i++) dp.push(INF);
    dp[0] = 0;
    var choices = [];
    for (i = 0; i < freeIdx.length; i++) {
      var ndp = [], pick = [];
      for (j = 0; j <= rem; j++) { ndp.push(INF); pick.push(null); }
      for (var s = 0; s <= rem; s++) {
        if (dp[s] >= INF) continue;
        for (var nn = 2; nn <= 16; nn++) {
          for (var pp = 1; pp <= 10; pp++) {
            var total = nn * pp;
            if (s + total > rem) continue;
            if (dp[s] + 1 < ndp[s + total]) {
              ndp[s + total] = dp[s] + 1;
              pick[s + total] = { n: nn, p: pp, total: total };
            }
          }
        }
      }
      choices.push(pick);
      dp = ndp;
    }
    if (dp[rem] >= INF) return false;
    var r = rem;
    for (i = freeIdx.length - 1; i >= 0; i--) {
      var ch = choices[i][r];
      if (!ch) return false;
      out[freeIdx[i]] = { count: ch.n, pts: ch.p, total: ch.total };
      r -= ch.total;
    }
    return r === 0;
  }

  /* 兜底：先保住固定大题，再把剩余分值均分；均分不整除时用小 DP 找精确组合。
     极少数自定义 kinds（例如只有 count）会让「固定 18 分 + 82 分」除不尽。
     这时把固定大题的单题分值在 1–10 里微调（优先离原分值最近），保证总分仍是 100。 */
  function fallbackPlan(active) {
    var n = active.length, i;
    var fixedIdx = -1, fixedCount = 0, fixedOrig = 0, otherFixedTotal = 0;
    var freeIdx = [];
    var out = new Array(n);

    for (i = 0; i < n; i++) {
      var a = active[i];
      if (a && a.fixed && a.fixed.count) {
        var total = a.fixed.count * a.fixed.pts;
        out[i] = { count: a.fixed.count, pts: a.fixed.pts, total: total };
        if (fixedIdx < 0) {
          fixedIdx = i;
          fixedCount = a.fixed.count;
          fixedOrig = a.fixed.pts;
        } else {
          otherFixedTotal += total;
        }
      } else {
        freeIdx.push(i);
      }
    }

    var fixedTotal = otherFixedTotal +
      (fixedIdx >= 0 ? fixedCount * fixedOrig : 0);
    var rem = 100 - fixedTotal;
    if (!freeIdx.length) return out;

    if (rem >= 0 && exactFreePlan(freeIdx, rem, out)) return out;

    /* 固定大题的分值微调：只改单题分值，题数保持不变 */
    if (fixedIdx >= 0) {
      var candidates = [];
      for (var p = 1; p <= 10; p++) {
        if (p !== fixedOrig) candidates.push(p);
      }
      candidates.sort(function (a2, b2) {
        var d = Math.abs(a2 - fixedOrig) - Math.abs(b2 - fixedOrig);
        return d !== 0 ? d : (a2 - b2);
      });
      for (i = 0; i < candidates.length; i++) {
        var ft = fixedCount * candidates[i];
        var rr = 100 - otherFixedTotal - ft;
        if (rr < 0) continue;
        var trial = out.slice();
        trial[fixedIdx] = { count: fixedCount, pts: candidates[i], total: ft };
        if (exactFreePlan(freeIdx, rr, trial)) return trial;
      }
    }

    /* 最后兜底：均分；只会在极端数据上用到，保证不死循环 */
    var base = Math.floor(Math.max(0, rem) / (10 * freeIdx.length));
    if (base < 1) base = 1;
    for (i = 0; i < freeIdx.length; i++) {
      out[freeIdx[i]] = { count: 10, pts: base, total: 10 * base };
    }
    return out;
  }

  /* 10^-dec 单位的整数转小数字符串，尾零裁掉（1000@dec=2 → "10"、105@dec=2 → "1.05"）。
     小数题一律用整数缩放生成再转字符串，避开 0.1+0.2 式浮点误差。 */
  function fmtDec(x, dec) {
    var s = String(x);
    while (s.length <= dec) s = '0' + s;
    var int = s.slice(0, s.length - dec);
    var frac = s.slice(s.length - dec).replace(/0+$/, '');
    return frac ? int + '.' + frac : int;
  }

  function gcd2(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }
  /* 分数转最简字符串：分母为 1 出整数，否则 n/d（6a 分数乘除的答案） */
  function fmtFrac(n, d) {
    var g = gcd2(n, d);
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return d === 1 ? String(n) : n + '/' + d;
  }

  function genCalc(op, rnd) {
    var a, b;
    if (op === 'add5') {
      a = ri(rnd, 0, 5);
      b = ri(rnd, 0, 5 - a);
      return { a: a, op: '+', b: b, ans: a + b };
    }
    if (op === 'sub5') {
      a = ri(rnd, 1, 5);
      b = ri(rnd, 0, a);
      return { a: a, op: '-', b: b, ans: a - b };
    }
    if (op === 'add10') {
      a = ri(rnd, 1, 9);
      b = ri(rnd, 1, 10 - a);
      return { a: a, op: '+', b: b, ans: a + b };
    }
    if (op === 'sub10') {
      a = ri(rnd, 2, 10);
      b = ri(rnd, 1, a);
      return { a: a, op: '-', b: b, ans: a - b };
    }
    /* 20 以内加法（含进位）：和不超过 20 */
    if (op === 'add20') {
      a = ri(rnd, 1, 19);
      b = ri(rnd, 1, 20 - a);
      return { a: a, op: '+', b: b, ans: a + b };
    }
    /* 20 以内退位减：十几减一位数且个位不够减（真退位） */
    if (op === 'sub20') {
      a = ri(rnd, 11, 20);
      b = ri(rnd, (a % 10) + 1, 9);
      return { a: a, op: '-', b: b, ans: a - b };
    }
    /* 100 以内加减：两位数加/减一位数或两位数，结果不超过 100 */
    if (op === 'mix100') {
      if (rnd() < 0.5) {
        a = ri(rnd, 10, 99);
        b = ri(rnd, 1, 100 - a);
        return { a: a, op: '+', b: b, ans: a + b };
      }
      a = ri(rnd, 11, 100);
      b = ri(rnd, 1, a - 1);
      return { a: a, op: '-', b: b, ans: a - b };
    }
    /* 表内乘除：乘法 1~9；除法是乘法的逆（积除以乘数） */
    if (op === 'muldiv') {
      if (rnd() < 0.5) {
        a = ri(rnd, 1, 9);
        b = ri(rnd, 1, 9);
        return { a: a, op: '×', b: b, ans: a * b };
      }
      a = ri(rnd, 1, 9);
      b = ri(rnd, 1, 9);
      return { a: a * b, op: '÷', b: a, ans: b };
    }
    /* 万以内加减（二下「大数加与减（一）」、三上「大数加与减（二）」）：
       加法不超过 10000，减法不出现负数 */
    if (op === 'mix10000') {
      if (rnd() < 0.5) {
        a = ri(rnd, 1000, 8999);
        b = ri(rnd, 1000, 10000 - a);
        return { a: a, op: '+', b: b, ans: a + b };
      }
      a = ri(rnd, 2000, 9999);
      b = ri(rnd, 1000, a - 1000);
      return { a: a, op: '-', b: b, ans: a - b };
    }
    /* 整十、整百数乘/除以一位数（三上「乘除法的应用（二）」） */
    if (op === 'muldivTen') {
      var mt = ri(rnd, 0, 3);
      if (mt === 0) { a = ri(rnd, 1, 9) * 10; b = ri(rnd, 2, 9); return { a: a, op: '×', b: b, ans: a * b }; }
      if (mt === 1) { a = ri(rnd, 1, 9) * 100; b = ri(rnd, 2, 9); return { a: a, op: '×', b: b, ans: a * b }; }
      if (mt === 2) {
        b = ri(rnd, 2, 9);
        a = b * ri(rnd, 1, 9) * 10;
        return { a: a, op: '÷', b: b, ans: a / b };
      }
      b = ri(rnd, 2, 9);
      a = b * ri(rnd, 1, 9) * 100;
      return { a: a, op: '÷', b: b, ans: a / b };
    }
    /* 两、三位数乘一位数（三下「整数乘法（一）」）：一半概率造出个位进位 */
    if (op === 'mulDigit') {
      b = ri(rnd, 2, 9);
      a = rnd() < 0.5 ? ri(rnd, 102, 999) : ri(rnd, 12, 99);
      if ((a % 10) * b < 10) a = a - (a % 10) + ri(rnd, 5, 9);
      return { a: a, op: '×', b: b, ans: a * b };
    }
    /* 一位数除法（三下「整数除法（一）」）：都整除、被除数不超过 999；
       25% 连除（买新书）、20% 商中间有 0（猴子的烦恼）、15% 商末尾有 0 */
    if (op === 'divDigit') {
      if (rnd() < 0.25) {
        b = ri(rnd, 2, 9);
        var dc = ri(rnd, 2, 9);
        var dm = ri(rnd, 2, 9);
        a = b * dc * dm;
        return { a: a, op: '÷', b: b, expr: a + ' ÷ ' + b + ' ÷ ' + dc + ' =', ans: dm };
      }
      var dt = rnd();
      if (dt < 0.2) {
        var qm = ri(rnd, 1, 4) * 100 + ri(rnd, 1, 9);   /* 商 x0y */
        b = ri(rnd, 2, Math.min(9, Math.floor(999 / qm)));
        a = b * qm;
        return { a: a, op: '÷', b: b, ans: qm };
      }
      if (dt < 0.35) {
        b = ri(rnd, 2, 9);
        a = b * ri(rnd, 1, 9) * 10;                     /* 商是整十数 */
        return { a: a, op: '÷', b: b, ans: a / b };
      }
      b = ri(rnd, 2, 9);
      a = b * ri(rnd, 12, 99);
      return { a: a, op: '÷', b: b, ans: a / b };
    }
    /* 三位数乘两位数（四上「整数乘法（二）」） */
    if (op === 'mulBig') {
      a = ri(rnd, 102, 999);
      b = ri(rnd, 11, 99);
      return { a: a, op: '×', b: b, ans: a * b };
    }
    /* 除数是两位数（四下「整数除法（二）」）：七成整除、三成有余数 */
    if (op === 'divBig') {
      if (rnd() < 0.7) {
        b = ri(rnd, 11, 99);
        var bq = ri(rnd, 11, 99);
        a = b * bq;
        return { a: a, op: '÷', b: b, ans: bq };
      }
      b = ri(rnd, 11, 50);
      var qr = ri(rnd, 11, 50);
      var rr2 = ri(rnd, 1, b - 1);
      a = b * qr + rr2;
      return { a: a, op: '÷', b: b, ans: qr + '……' + rr2 };
    }
    /* 有余数的除法（二下）：被除数不超过 99、余数小于除数 */
    if (op === 'divRem') {
      b = ri(rnd, 2, 9);
      var rr = ri(rnd, 1, b - 1);
      var rq = ri(rnd, 1, Math.floor((99 - rr) / b));
      a = b * rq + rr;
      return { a: a, op: '÷', b: b, ans: rq + '……' + rr };
    }
    /* 小数加减（三上「认识小数」、五上「小数的再认识和加减法」）：
       一位或两位小数、结果不超过 100，整数缩放生成 */
    if (op === 'decCalc') {
      var dec = rnd() < 0.5 ? 1 : 2;
      var cap = 100 * (dec === 1 ? 10 : 100);
      if (rnd() < 0.5) {
        a = ri(rnd, 1, cap - 1);
        b = ri(rnd, 1, cap - a);
        return { a: fmtDec(a, dec), op: '+', b: fmtDec(b, dec), ans: fmtDec(a + b, dec) };
      }
      a = ri(rnd, 2, cap);
      b = ri(rnd, 1, a - 1);
      return { a: fmtDec(a, dec), op: '-', b: fmtDec(b, dec), ans: fmtDec(a - b, dec) };
    }
    /* 小数乘法（五上）：一位小数×整数 / 两位小数×整数 / 一位小数×一位小数，积不超过 100 */
    if (op === 'decMul') {
      var df = ri(rnd, 0, 2);
      if (df === 0) {
        var x1 = ri(rnd, 11, 99);
        b = ri(rnd, 2, 9);
        return { a: fmtDec(x1, 1), op: '×', b: b, ans: fmtDec(x1 * b, 1) };
      }
      if (df === 1) {
        var x2 = ri(rnd, 11, 999);
        b = ri(rnd, 2, 9);
        return { a: fmtDec(x2, 2), op: '×', b: b, ans: fmtDec(x2 * b, 2) };
      }
      var x3 = ri(rnd, 11, 99);
      var y3 = ri(rnd, 11, 99);
      return { a: fmtDec(x3, 1), op: '×', b: fmtDec(y3, 1), ans: fmtDec(x3 * y3, 2) };
    }
    /* mixed：口算里的综合，仍限制在 10 以内加减 */
    if (rnd() < 0.5) {
      a = ri(rnd, 1, 9);
      b = ri(rnd, 1, 10 - a);
      return { a: a, op: '+', b: b, ans: a + b };
    }
    a = ri(rnd, 2, 10);
    b = ri(rnd, 1, a);
    return { a: a, op: '-', b: b, ans: a - b };
  }

  function makeCalcItems(kinds, count, rnd) {
    var ops = [];
    if (kinds.add5) ops.push('add5');
    if (kinds.sub5) ops.push('sub5');
    if (kinds.add10) ops.push('add10');
    if (kinds.sub10) ops.push('sub10');
    if (kinds.mixed) ops.push('mixed');
    if (kinds.add20) ops.push('add20');
    if (kinds.sub20) ops.push('sub20');
    if (kinds.mix100) ops.push('mix100');
    if (kinds.muldiv) ops.push('muldiv');
    if (kinds.mix10000) ops.push('mix10000');
    if (kinds.muldivTen) ops.push('muldivTen');
    if (kinds.mulDigit) ops.push('mulDigit');
    if (kinds.divDigit) ops.push('divDigit');
    if (kinds.mulBig) ops.push('mulBig');
    if (kinds.divBig) ops.push('divBig');
    if (kinds.divRem) ops.push('divRem');
    if (kinds.decCalc) ops.push('decCalc');
    if (kinds.decMul) ops.push('decMul');
    if (!ops.length) ops.push('add10');

    var items = [], used = {};
    for (var i = 0; i < count; i++) {
      var op = ops[i % ops.length];
      var q = null, key = '', tries = 0;
      while (tries < 80) {
        q = genCalc(op, rnd);
        key = q.expr || (q.a + q.op + q.b);
        if (!used[key]) break;
        tries++;
        q = null;
      }
      if (!q) { q = genCalc(op, rnd); key = q.expr || (q.a + q.op + q.b); }
      used[key] = 1;
      items.push({
        n: i + 1, a: q.a, op: q.op, b: q.b, ans: q.ans,
        expr: q.expr || (q.a + ' ' + q.op + ' ' + q.b + ' =')
      });
    }
    return items;
  }

  /* 比大小按 kinds 选数族（优先级：分数 > 小数 > 更大的数 > 万以内 > 100 以内 > 10 以内）。
     每个族都保持原来的结构：两成相等、四成 a>b、四成 a<b；
     分数族的 a/b 是字符串（3/7 这种），渲染走 String() 不受影响。 */
  function cmpPair(fam, rnd) {
    var r = rnd(), a, b;
    if (fam === 'frac') {
      var d = ri(rnd, 2, 12);
      if (r < 0.2) {
        a = ri(rnd, 1, 9); b = a;
      } else if (r < 0.6) {
        a = ri(rnd, 2, 9); b = ri(rnd, 1, a - 1);
      } else {
        a = ri(rnd, 1, 8); b = ri(rnd, a + 1, 9);
      }
      return { a: a + '/' + d, b: b + '/' + d };
    }
    if (fam === 'dec') {
      var dec = rnd() < 0.5 ? 1 : 2;
      var sc = dec === 1 ? 10 : 100;
      if (r < 0.2) {
        a = ri(rnd, 0, 9) * sc + (dec === 1 ? ri(rnd, 0, 9) : ri(rnd, 0, 99));
        b = a;
      } else if (r < 0.6) {
        a = ri(rnd, 1, 99) * sc + ri(rnd, 0, sc - 1);
        b = ri(rnd, 0, a - 1);
      } else {
        a = ri(rnd, 0, 98) * sc + ri(rnd, 0, sc - 1);
        b = Math.min(a + sc * ri(rnd, 1, 9) + ri(rnd, 0, sc - 1), 100 * sc);
      }
      return { a: fmtDec(a, dec), b: fmtDec(b, dec) };
    }
    var lo = fam === 'big' ? 10000 : (fam === 'w' ? 10 : (fam === 'h' ? 1 : 0));
    var hi = fam === 'big' ? 99999999 : (fam === 'w' ? 9999 : (fam === 'h' ? 99 : 10));
    if (r < 0.2) { a = ri(rnd, lo, hi); b = a; }
    else if (r < 0.6) { a = ri(rnd, lo + 1, hi); b = ri(rnd, lo, a - 1); }
    else { a = ri(rnd, lo, hi - 1); b = ri(rnd, a + 1, hi); }
    return { a: a, b: b };
  }

  /* 比较取值：数字直接用；字符串小数 parseFloat；分数 "3/7" 按 n/d 算数值。
     （不能直接 p.a > p.b——字符串会走字典序，"46.56" 会输于 "8.4"。） */
  function cmpVal(x) {
    if (typeof x === 'number') return x;
    var m = /^(\d+)\/(\d+)$/.exec(String(x));
    if (m) return parseInt(m[1], 10) / parseInt(m[2], 10);
    return parseFloat(x);
  }

  function makeCmpItems(kinds, count, rnd) {
    var fam = 'ten';
    if (kinds && kinds.frac) fam = 'frac';
    else if (kinds && kinds.decSense) fam = 'dec';
    else if (kinds && kinds.numBig) fam = 'big';
    else if (kinds && kinds.num10000) fam = 'w';
    else if (kinds && kinds.num100) fam = 'h';
    var items = [], used = {};
    for (var i = 0; i < count; i++) {
      var p = null, key = '', tries = 0, ans = '=';
      while (tries < 80) {
        p = cmpPair(fam, rnd);
        key = p.a + ':' + p.b;
        if (!used[key]) break;
        tries++;
        p = null;
      }
      if (!p) p = cmpPair(fam, rnd);
      used[key = p.a + ':' + p.b] = 1;
      var av = cmpVal(p.a), bv = cmpVal(p.b);
      ans = av > bv ? '>' : (av < bv ? '<' : '=');
      items.push({ n: i + 1, a: p.a, b: p.b, ans: ans });
    }
    return items;
  }

  /* ---------------- 填空模板库（三~六年级新 kind） ----------------
     每个模板返回 { text, ans }；ans 可以是数字，也可以是「百位」「厘米」「3/7」
     这类字符串（答案页 String(ans) 直接印）。新模板一律 plain 渲染（不带拼音），
     长了自动换行（.fill-text.plain），避免旧填空区 nowrap 截断。
     模板编号规律： kinds 缩写 + 题面关键词；FILL_LIBS 把 kind 映射到模板名。 */
  var CN_DIG = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  /* 高中数学填空的小工具：随机不重复集合 / 复数格式化 */
  function randSet(rnd, n) {
    var seen = {}, out = [], guard = 0;
    while (out.length < n && guard++ < 200) {
      var v = ri(rnd, 1, 20);
      if (!seen[v]) { seen[v] = 1; out.push(v); }
    }
    return out.sort(function (a, b) { return a - b; });
  }
  function fmtCpx(re, im) {
    if (im === 0) return String(re);
    return '(' + re + (im > 0 ? '+' : '-') + Math.abs(im) + 'i)';
  }

  /* 物理 / 化学概念填空的题库（自整理、宁缺毋错；题面单空、答案唯一） */
  var PHY_CONCEPT = [
    { text: '光反射时，反射角（　　）入射角', ans: '等于' },
    { text: '平面镜所成的像是（　　）像', ans: '虚' },
    { text: '二力平衡的条件：同体、等值、（　　）、共线', ans: '反向' },
    { text: '阿基米德原理：F浮 = （　　）', ans: 'ρ液gV排' },
    { text: '欧姆定律的表达式是 I = （　　）', ans: 'U/R' },
    { text: '串联电路中电流（　　）', ans: '处处相等' },
    { text: '并联电路中各支路两端电压（　　）', ans: '相等' },
    { text: '声音是由物体的（　　）产生的', ans: '振动' },
    { text: '凸透镜对光有（　　）作用', ans: '会聚' }
  ];
  var CHEM_CONCEPT = [
    { text: '质量守恒定律：参加反应的各物质质量总和等于反应后生成的各物质质量（　　）', ans: '总和' },
    { text: '燃烧需要三个条件：可燃物、氧气（或空气）、温度达到（　　）', ans: '着火点' },
    { text: '空气中氧气的体积分数约为（　　）', ans: '21%' },
    { text: '酸性溶液使紫色石蕊试液变（　　）色', ans: '红' },
    { text: '金属活动性顺序中，位置越（　　）的金属活动性越强', ans: '前' },
    { text: '中和反应的实质是 H⁺ 与（　　）结合生成水', ans: 'OH⁻' },
    { text: '二氧化碳能使澄清石灰水变（　　）', ans: '浑浊' },
    { text: '电解水时正极产生的是（　　）', ans: '氧气' }
  ];
  var CHEM_MASS = [['H₂O', 18], ['CO₂', 44], ['NaCl', 58.5], ['CaCO₃', 100],
    ['H₂SO₄', 98], ['O₂', 32], ['NaOH', 40], ['CaO', 56]];

  var FILL_GENS = {
    /* --- 物理计算 / 概念（接图谱 phy- 节点） --- */
    phyDen: function (rnd) {
      var rho = ri(rnd, 1, 9), V = ri(rnd, 2, 9);
      if (rnd() < 0.5) {
        return { text: '某种物质的密度是 ' + rho + ' g/cm³，体积是 ' + V + ' cm³，它的质量是（　　）g', ans: rho * V };
      }
      return { text: '某物体质量 ' + (rho * V) + ' g、体积 ' + V + ' cm³，它的密度是（　　）g/cm³', ans: rho };
    },
    phyOhm: function (rnd) {
      var I = ri(rnd, 1, 9), R = ri(rnd, 2, 9), U = I * R;
      if (rnd() < 0.5) {
        return { text: '导体两端电压 ' + U + ' V，电阻 ' + R + ' Ω，通过它的电流是（　　）A', ans: I };
      }
      return { text: '导体中电流 ' + I + ' A、两端电压 ' + U + ' V，它的电阻是（　　）Ω', ans: R };
    },
    phyPow: function (rnd) {
      var U = [6, 12, 24, 36, 110, 220][ri(rnd, 0, 5)], I = ri(rnd, 1, 5);
      return { text: '用电器两端电压 ' + U + ' V、通过的电流 ' + I + ' A，它的电功率是（　　）W', ans: U * I };
    },
    phyConc: function (rnd) { return PHY_CONCEPT[ri(rnd, 0, PHY_CONCEPT.length - 1)]; },
    /* --- 化学计算 / 概念（接图谱 chem- 节点） --- */
    chemMass: function (rnd) {
      var m = CHEM_MASS[ri(rnd, 0, CHEM_MASS.length - 1)];
      return { text: m[0] + ' 的相对分子质量是（　　）', ans: m[1] };
    },
    chemPct: function (rnd) {
      var w = [10, 20, 25, 50][ri(rnd, 0, 3)], m = ri(rnd, 1, 9);
      var water = m * (100 / w - 1);
      return { text: '把 ' + m + ' g 盐溶入 ' + water + ' g 水，所得溶液的溶质质量分数是（　　）', ans: w + '%' };
    },
    chemConc: function (rnd) { return CHEM_CONCEPT[ri(rnd, 0, CHEM_CONCEPT.length - 1)]; },
    /* --- 高中数学（10-12，接图谱 hs- 节点的先修链） --- */
    hsSetUnion: function (rnd) {
      var A = randSet(rnd, 3), B = randSet(rnd, 3), u = {}, out = [];
      A.concat(B).forEach(function (x) { if (!u[x]) { u[x] = 1; out.push(x); } });
      out.sort(function (a, b) { return a - b; });
      return { text: '设 A={' + A.join(',') + '}，B={' + B.join(',') + '}，则 A∪B=（　　）',
        ans: '{' + out.join(',') + '}' };
    },
    hsSetInter: function (rnd) {
      var A = randSet(rnd, 3), B = randSet(rnd, 3), inB = {}, out = [];
      A.forEach(function (x) { if (B.indexOf(x) >= 0) out.push(x); });
      out.sort(function (a, b) { return a - b; });
      if (!out.length) return { text: '设 A={1,3,5}，B={3,5,7}，则 A∩B=（　　）', ans: '{3,5}' };
      return { text: '设 A={' + A.join(',') + '}，B={' + B.join(',') + '}，则 A∩B=（　　）',
        ans: '{' + out.join(',') + '}' };
    },
    hsIneqLin: function (rnd) {
      var a = ri(rnd, 2, 6), x0 = ri(rnd, 1, 9), b = a * x0;
      return { text: '不等式 ' + a + 'x − ' + b + ' > 0 的解集是（　　）', ans: 'x>' + x0 };
    },
    hsIneqInt: function (rnd) {
      var a = ri(rnd, 2, 5), k = ri(rnd, 2, 9), r = ri(rnd, 1, a - 1), lim = a * k + r;
      return { text: '不等式 ' + a + 'x < ' + lim + ' 的最大整数解是（　　）', ans: k };
    },
    hsVecDot: function (rnd) {
      var x1 = ri(rnd, -5, 6), y1 = ri(rnd, -5, 6), x2 = ri(rnd, -5, 6), y2 = ri(rnd, -5, 6);
      return { text: '已知向量 a=(' + x1 + ',' + y1 + ')，b=(' + x2 + ',' + y2 + ')，则 a·b=（　　）',
        ans: x1 * x2 + y1 * y2 };
    },
    hsVecLen: function (rnd) {
      var tri = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25]];
      var t = tri[ri(rnd, 0, tri.length - 1)];
      return { text: '向量 a=(' + t[0] + ',' + t[1] + ') 的模 |a| =（　　）', ans: t[2] };
    },
    hsSeqAn: function (rnd) {
      var a1 = ri(rnd, 1, 9), d = ri(rnd, 2, 9), n = ri(rnd, 3, 10);
      return { text: '等差数列 {aₙ} 中 a₁=' + a1 + '、公差 d=' + d + '，则第 ' + n + ' 项为（　　）',
        ans: a1 + (n - 1) * d };
    },
    hsSeqSn: function (rnd) {
      var a1 = ri(rnd, 1, 9), d = ri(rnd, 2, 9), n = ri(rnd, 3, 10);
      var sn = n * (2 * a1 + (n - 1) * d) / 2;
      return { text: '等差数列 {aₙ} 中 a₁=' + a1 + '、公差 d=' + d + '，前 ' + n + ' 项和 Sₙ=（　　）', ans: sn };
    },
    hsDerivAt: function (rnd) {
      var a = ri(rnd, 1, 4), b = ri(rnd, -5, 6), k = ri(rnd, 1, 5);
      var expr = a + 'x²' + (b >= 0 ? ' + ' + b + 'x' : ' − ' + (-b) + 'x');
      return { text: 'f(x)=' + expr + '，则 f′(' + k + ')=（　　）', ans: 2 * a * k + b };
    },
    hsDerivPow: function (rnd) {
      var k = ri(rnd, 1, 4);
      return { text: 'f(x)=x³，则 f′(' + k + ')=（　　）', ans: 3 * k * k };
    },
    hsCpxAdd: function (rnd) {
      var a = ri(rnd, 1, 9), b = ri(rnd, 1, 9), c = ri(rnd, 1, 9), d = ri(rnd, 1, 9);
      return { text: '计算 (' + a + '+' + b + 'i) + (' + c + '+' + d + 'i) =（　　）',
        ans: fmtCpx(a + c, b + d) };
    },
    hsCpxMul: function (rnd) {
      var a, b, c, d, re, im, guard = 0;
      do {
        a = ri(rnd, 1, 5); b = ri(rnd, 1, 5); c = ri(rnd, 1, 5); d = ri(rnd, 1, 5);
        re = a * c - b * d; im = a * d + b * c;
      } while (im === 0 && guard++ < 20);
      return { text: '计算 (' + a + '+' + b + 'i)·(' + c + '+' + d + 'i) =（　　）', ans: fmtCpx(re, im) };
    },
    /* --- 100 以内数的认识（一下） --- */
    n100comp: function (rnd) {
      var t = ri(rnd, 2, 9), o = ri(rnd, 1, 9);
      return { text: t + ' 个十和 ' + o + ' 个一合起来是（　　）', ans: t * 10 + o };
    },
    n100next: function (rnd) {
      var n = ri(rnd, 10, 98);
      return rnd() < 0.5
        ? { text: n + ' 后面一个数是（　　）', ans: n + 1 }
        : { text: n + ' 前面一个数是（　　）', ans: n - 1 };
    },
    n100below: function (rnd) {
      var n = ri(rnd, 10, 88);
      return { text: '百数表中，' + n + ' 下面的数是（　　）', ans: n + 10 };
    },
    n100place: function (rnd) {
      var t = ri(rnd, 2, 9), o = ri(rnd, 1, 9);
      return { text: '个位是 ' + o + '、十位是 ' + t + ' 的数是（　　）', ans: t * 10 + o };
    },
    n100max: function (rnd) {
      return rnd() < 0.5
        ? { text: '最大的两位数是（　　）', ans: 99 }
        : { text: '最小的两位数是（　　）', ans: 10 };
    },
    /* --- 万以内数的认识（二下） --- */
    n1wplace: function (rnd) {
      var names = ['千', '百', '十', '个'];
      var n = ri(rnd, 1000, 9999), s = String(n), seen = {}, ok = false, guard = 0;
      while (!ok && guard++ < 40) {          /* 数字互不相同，避免「3 在什么位」有歧义 */
        s = String(n); seen = {}; ok = true;
        for (var i = 0; i < 4; i++) {
          if (seen[s.charAt(i)]) { ok = false; break; }
          seen[s.charAt(i)] = 1;
        }
        if (!ok) n = ri(rnd, 1000, 9999);
      }
      var pos = ri(rnd, 0, 3);
      return { text: s + ' 中的数字 ' + s.charAt(pos) + ' 在（　　）位上', ans: names[pos] };
    },
    n1wcomp: function (rnd) {
      var th = ri(rnd, 2, 9), h = ri(rnd, 1, 9), o = ri(rnd, 1, 9);
      return {
        text: '由 ' + th + ' 个千、' + h + ' 个百和 ' + o + ' 个一组成的数是（　　）',
        ans: th * 1000 + h * 100 + o
      };
    },
    n1wnext: function (rnd) {
      return rnd() < 0.5
        ? { text: '9999 后面一个数是（　　）', ans: 10000 }
        : { text: '10000 前面一个数是（　　）', ans: 9999 };
    },
    n1wminmax: function (rnd) {
      return rnd() < 0.5
        ? { text: '最小的四位数是（　　）', ans: 1000 }
        : { text: '最大的四位数是（　　）', ans: 9999 };
    },
    /* --- 更大的数 / 亿以内（四上） --- */
    nbrewrite: function (rnd) {
      if (rnd() < 0.5) {
        var w = ri(rnd, 2, 999);
        return { text: w * 10000 + ' =（　　）万', ans: w };
      }
      var w2 = ri(rnd, 2, 9999);
      return { text: w2 + ' 万是（　　）', ans: w2 * 10000 };
    },
    nbplace: function (rnd) {
      return rnd() < 0.5
        ? { text: '千万位左边一位是（　　）位', ans: '亿' }
        : { text: '百万位右边一位是（　　）位', ans: '十万' };
    },
    nbround: function (rnd) {
      var w = ri(rnd, 10, 99);
      var n = w * 10000 + ri(rnd, 0, 9999);
      return {
        text: '把 ' + n + ' 四舍五入到万位约是（　　）万',
        ans: Math.floor((n + 5000) / 10000)
      };
    },
    nbcomp: function (rnd) {
      var pow = [10000000, 1000000, 100000, 10000, 1000, 100];
      var nm = ['千万', '百万', '十万', '万', '千', '百'];
      var i1 = ri(rnd, 0, 5), i2 = ri(rnd, 0, 5);
      if (i2 === i1) i2 = (i2 + 1) % 6;
      var d1 = ri(rnd, 1, 9), d2 = ri(rnd, 1, 9);
      return {
        text: d1 + ' 个' + nm[i1] + '和 ' + d2 + ' 个' + nm[i2] + '组成的数是（　　）',
        ans: d1 * pow[i1] + d2 * pow[i2]
      };
    },
    /* --- 长度测量与换算（二上 / 三上） --- */
    mconv: function (rnd) {
      var f = ri(rnd, 0, 3);
      if (f === 0) { var m = ri(rnd, 2, 9); return { text: m + ' 米 =（　　）厘米', ans: m * 100 }; }
      if (f === 1) { var c = ri(rnd, 2, 9); return { text: c * 100 + ' 厘米 =（　　）米', ans: c }; }
      if (f === 2) { var d = ri(rnd, 2, 9); return { text: d + ' 分米 =（　　）厘米', ans: d * 10 }; }
      var km = ri(rnd, 2, 9);
      return rnd() < 0.5
        ? { text: km + ' 千米 =（　　）米', ans: km * 1000 }
        : { text: km * 1000 + ' 米 =（　　）千米', ans: km };
    },
    mconv2: function (rnd) {
      if (rnd() < 0.5) return { text: '1 厘米 =（　　）毫米', ans: 10 };
      var c = ri(rnd, 2, 9);
      return { text: c + ' 厘米 =（　　）毫米', ans: c * 10 };
    },
    munit: function (rnd) {
      var pool = [
        ['橡皮擦长约 3（　　）', '厘米'],
        ['铅笔长约 18（　　）', '厘米'],
        ['黑板长约 4（　　）', '米'],
        ['教室门高约 2（　　）', '米'],
        ['大树高约 9（　　）', '米'],
        ['两个城市相距约 300（　　）', '千米']
      ];
      var p = pool[ri(rnd, 0, pool.length - 1)];
      return { text: p[0], ans: p[1] };
    },
    /* --- 质量单位与换算（三下综合实践「动物体重」） --- */
    massconv: function (rnd) {
      var f = ri(rnd, 0, 2);
      if (f === 0) return { text: '1 千克 =（　　）克', ans: 1000 };
      if (f === 1) { var t = ri(rnd, 2, 5); return { text: t + ' 吨 =（　　）千克', ans: t * 1000 }; }
      var g = ri(rnd, 2, 9);
      return rnd() < 0.5
        ? { text: g + ' 千克 =（　　）克', ans: g * 1000 }
        : { text: g * 1000 + ' 克 =（　　）千克', ans: g };
    },
    massunit: function (rnd) {
      var pool = [
        ['一个苹果约重 200（　　）', '克'],
        ['一袋盐约重 500（　　）', '克'],
        ['小明的体重是 35（　　）', '千克'],
        ['一个西瓜约重 8（　　）', '千克'],
        ['一辆卡车载重 5（　　）', '吨'],
        ['一头大象约重 4（　　）', '吨']
      ];
      var p = pool[ri(rnd, 0, pool.length - 1)];
      return { text: p[0], ans: p[1] };
    },
    /* --- 乘法意义（二上「数一数与乘法」） --- */
    mmulrep: function (rnd) {
      var v = ri(rnd, 2, 9), k = ri(rnd, 3, 6), parts = [], i;
      for (i = 0; i < k; i++) parts.push(v);
      return { text: parts.join('+') + ' = ' + v + '×（　　）', ans: k };
    },
    mmulrows: function (rnd) {
      var per = ri(rnd, 2, 6), rows = ri(rnd, 2, 6);
      return { text: '每行有 ' + per + ' 朵花，' + rows + ' 行一共有（　　）朵', ans: per * rows };
    },
    mmulprod: function (rnd) {
      if (rnd() < 0.5) {
        var v = ri(rnd, 2, 9), k = ri(rnd, 2, 6);
        return { text: k + ' 个 ' + v + ' 相加的乘法算式是 ' + v + '×' + k + '，积是（　　）', ans: v * k };
      }
      var d = ri(rnd, 2, 9), n = ri(rnd, 2, 6), parts = [], i;
      for (i = 0; i < n; i++) parts.push(d);
      return { text: parts.join('+') + '，相同加数是 ' + d + '，有（　　）个', ans: n };
    },
    /* --- 角的认识（三上 / 四上度量） --- */
    angname: function (rnd) {
      return rnd() < 0.5
        ? { text: '比直角小的角叫（　　）角', ans: '锐' }
        : { text: '比直角大的角叫（　　）角', ans: '钝' };
    },
    angrect: function (rnd) {
      return rnd() < 0.5
        ? { text: '长方形有（　　）个直角', ans: 4 }
        : { text: '每个三角板上只有（　　）个直角', ans: 1 };
    },
    angdeg: function (rnd) {
      var f = ri(rnd, 0, 3), deg;
      if (f === 0) { deg = ri(rnd, 1, 89); return { text: '度数是 ' + deg + ' 度的角是（　　）角', ans: '锐' }; }
      if (f === 1) return { text: '度数是 90 度的角是（　　）角', ans: '直' };
      if (f === 2) { deg = ri(rnd, 91, 179); return { text: '度数是 ' + deg + ' 度的角是（　　）角', ans: '钝' }; }
      return { text: '度数是 180 度的角是（　　）角', ans: '平' };
    },
    angfull: function (rnd) {
      return rnd() < 0.5
        ? { text: '1 平角 =（　　）度', ans: 180 }
        : { text: '1 周角 =（　　）度', ans: 360 };
    },
    /* --- 找规律（三下「关系与规律」） --- */
    patseq: function (rnd) {
      var a = ri(rnd, 0, 9), d = ri(rnd, 2, 9);
      return {
        text: a + '、' + (a + d) + '、' + (a + 2 * d) + '、' + (a + 3 * d) + '、（　　）、' + (a + 5 * d),
        ans: a + 4 * d
      };
    },
    patseq2: function (rnd) {
      var a = ri(rnd, 40, 60), d = ri(rnd, 3, 9);
      return {
        text: a + '、' + (a - d) + '、' + (a - 2 * d) + '、（　　）、' + (a - 4 * d),
        ans: a - 3 * d
      };
    },
    patseq3: function (rnd) {
      return { text: '1、2、4、7、11、（　　）', ans: 16 };
    },
    patsum: function (rnd) {
      var a = ri(rnd, 2, 9), b = ri(rnd, 2, 9), c = ri(rnd, 1, a + b - 1);
      return { text: a + '+' + b + '=' + c + '+（　　）', ans: a + b - c };
    },
    /* --- 小数的认识（三上 / 五上） --- */
    dsunit: function (rnd) {
      if (rnd() < 0.5) {
        var m = ri(rnd, 1, 3), dm = ri(rnd, 1, 9);
        return { text: m + ' 米 ' + dm + ' 分米 =（　　）米', ans: fmtDec(m * 10 + dm, 1) };
      }
      var y = ri(rnd, 1, 9), j = ri(rnd, 1, 9);
      return { text: y + ' 元 ' + j + ' 角 =（　　）元', ans: fmtDec(y * 10 + j, 1) };
    },
    dsplace: function (rnd) {
      return rnd() < 0.5
        ? { text: '0.6 中的 6 在（　　）位上', ans: '十分' }
        : { text: '2.38 中的 8 在（　　）位上', ans: '百分' };
    },
    dsread: function (rnd) {
      var i = ri(rnd, 1, 9), d = ri(rnd, 1, 9);
      return { text: i + '.' + d + ' 读作（　　）', ans: CN_DIG[i] + '点' + CN_DIG[d] };
    },
    dslow: function (rnd) {
      var d = ri(rnd, 2, 9);
      return { text: '0.' + d + ' 是（　　）个 0.1', ans: d };
    },
    /* --- 周长（三下） --- */
    perimrect: function (rnd) {
      var l = ri(rnd, 4, 12), w = ri(rnd, 2, l - 1);
      return { text: '长方形长 ' + l + ' 厘米、宽 ' + w + ' 厘米，周长是（　　）厘米', ans: 2 * (l + w) };
    },
    perimsq: function (rnd) {
      var s = ri(rnd, 3, 12);
      return { text: '正方形边长 ' + s + ' 厘米，周长是（　　）厘米', ans: 4 * s };
    },
    perimrev: function (rnd) {
      var w = ri(rnd, 2, 8), l = w + ri(rnd, 1, 6);
      return { text: '长方形周长 ' + 2 * (l + w) + ' 厘米、长 ' + l + ' 厘米，宽（　　）厘米', ans: w };
    },
    perimsqrev: function (rnd) {
      var s = ri(rnd, 3, 12);
      return { text: '正方形周长 ' + 4 * s + ' 厘米，边长是（　　）厘米', ans: s };
    },
    perimdef: function (rnd) {
      return { text: '围成一个图形一周边线的长度，是这个图形的（　　）', ans: '周长' };
    },
    /* --- 面积（四下） --- */
    arearect: function (rnd) {
      var l = ri(rnd, 4, 12), w = ri(rnd, 2, 9);
      return { text: '长方形长 ' + l + ' 分米、宽 ' + w + ' 分米，面积是（　　）平方分米', ans: l * w };
    },
    areasq: function (rnd) {
      var s = ri(rnd, 3, 12);
      return { text: '正方形边长 ' + s + ' 厘米，面积是（　　）平方厘米', ans: s * s };
    },
    areasqrev: function (rnd) {
      var s = ri(rnd, 2, 9);
      return { text: '正方形面积 ' + s * s + ' 平方厘米，边长是（　　）厘米', ans: s };
    },
    areaconv: function (rnd) {
      var n = ri(rnd, 2, 9);
      return rnd() < 0.5
        ? { text: n + ' 平方分米 =（　　）平方厘米', ans: n * 100 }
        : { text: n * 100 + ' 平方厘米 =（　　）平方分米', ans: n };
    },
    areaunit: function (rnd) {
      var pool = [
        ['手帕的面积约 400（　　）', '平方厘米'],
        ['邮票的面积约 6（　　）', '平方厘米'],
        ['教室的面积约 50（　　）', '平方米'],
        ['黑板面的面积约 4（　　）', '平方米']
      ];
      var p = pool[ri(rnd, 0, pool.length - 1)];
      return { text: p[0], ans: p[1] };
    },
    /* --- 多边形的面积（五上） --- */
    papara: function (rnd) {
      var b = ri(rnd, 3, 12), h = ri(rnd, 2, 9);
      return { text: '平行四边形底 ' + b + ' 厘米、高 ' + h + ' 厘米，面积是（　　）平方厘米', ans: b * h };
    },
    patrit: function (rnd) {
      var b = ri(rnd, 3, 12), h = ri(rnd, 2, 9);
      if ((b * h) % 2) h = h + 1;              /* 保证面积是整数 */
      return { text: '三角形底 ' + b + ' 厘米、高 ' + h + ' 厘米，面积是（　　）平方厘米', ans: b * h / 2 };
    },
    pattrap: function (rnd) {
      var a = ri(rnd, 2, 8), b = a + ri(rnd, 1, 6), h = ri(rnd, 2, 9);
      if (((a + b) * h) % 2) h = h + 1;
      return { text: '梯形上底 ' + a + ' 厘米、下底 ' + b + ' 厘米、高 ' + h + ' 厘米，面积是（　　）平方厘米', ans: (a + b) * h / 2 };
    },
    pakheck: function (rnd) {
      var n = ri(rnd, 2, 9);
      return rnd() < 0.5
        ? { text: n + ' 平方千米 =（　　）公顷', ans: n * 100 }
        : { text: n * 100 + ' 公顷 =（　　）平方千米', ans: n };
    },
    /* --- 分数的认识（四下） --- */
    fracmean: function (rnd) {
      var d = ri(rnd, 4, 9), k = ri(rnd, 1, d - 1);
      return { text: '把一块蛋糕平均分成 ' + d + ' 份，' + k + ' 份是它的（　　）', ans: k + '/' + d };
    },
    fracadd: function (rnd) {
      var d = ri(rnd, 5, 9), a = ri(rnd, 1, d - 2), b = ri(rnd, 1, d - 1 - a);
      return { text: a + '/' + d + ' + ' + b + '/' + d + ' =（　　）', ans: (a + b) + '/' + d };
    },
    fracdec: function (rnd) {
      if (rnd() < 0.5) {
        var k = ri(rnd, 1, 9);
        return { text: '0.' + k + ' 化成分数是（　　）', ans: k + '/10' };
      }
      var k2 = ri(rnd, 1, 9);
      return { text: k2 + '/10 写成小数是（　　）', ans: '0.' + k2 };
    },
    fracpart: function (rnd) {
      var k = ri(rnd, 1, 9);
      return { text: k + ' 分米是 1 米的（　　）', ans: k + '/10' };
    },
    /* --- 平均数（四下） --- */
    avgtotal: function (rnd) {
      var n = ri(rnd, 3, 6), avg = ri(rnd, 5, 20);
      return { text: n + ' 个数的平均数是 ' + avg + '，这 ' + n + ' 个数的总和是（　　）', ans: n * avg };
    },
    avgdata: function (rnd) {
      var m = ri(rnd, 60, 95);
      var s1 = m + ri(rnd, -5, 5), s2 = m + ri(rnd, -5, 5);
      var s3 = 3 * m - s1 - s2;
      return {
        text: '跳绳比赛第一次跳 ' + s1 + ' 下、第二次 ' + s2 + ' 下、第三次 ' + s3 + ' 下，平均每次跳（　　）下',
        ans: m
      };
    },
    avgdef: function (rnd) {
      return { text: '平均数一定介于最大数与（　　）之间', ans: '最小数' };
    },
    /* --- 三角形（四下分类 / 五上内角和三边） --- */
    tri180: function (rnd) {
      return { text: '三角形的内角和是（　　）度', ans: 180 };
    },
    tri3: function (rnd) {
      var a = ri(rnd, 20, 70), b = ri(rnd, 20, 150 - a);
      return { text: '三角形中 ∠1=' + a + '°、∠2=' + b + '°，∠3=（　　）度', ans: 180 - a - b };
    },
    triRight: function (rnd) {
      var a = ri(rnd, 10, 80);
      return { text: '直角三角形中一个锐角是 ' + a + ' 度，另一个锐角是（　　）度', ans: 90 - a };
    },
    triEq: function (rnd) {
      return { text: '等边三角形的每个内角都是（　　）度', ans: 60 };
    },
    triClass: function (rnd) {
      var f = ri(rnd, 0, 2);
      if (f === 0) return { text: '三个角都是锐角的三角形叫（　　）三角形', ans: '锐角' };
      if (f === 1) return { text: '有一个角是直角的三角形叫（　　）三角形', ans: '直角' };
      return { text: '有一个角是钝角的三角形叫（　　）三角形', ans: '钝角' };
    },
    /* --- 等量代换（四下） --- */
    subEq1: function (rnd) {
      var syms = ['●', '★', '▲', '■'];
      var s = syms[ri(rnd, 0, 3)];
      var n = ri(rnd, 2, 4), v = ri(rnd, 2, 9), parts = [], i;
      for (i = 0; i < n; i++) parts.push(s);
      return { text: '如果 ' + parts.join('+') + '=' + n * v + '，那么 ' + s + '=（　　）', ans: v };
    },
    subEq2: function (rnd) {
      var v = ri(rnd, 3, 9);
      return { text: '如果 ★+★+★=' + 3 * v + '，那么 ★+★=（　　）', ans: 2 * v };
    },
    subEq3: function (rnd) {
      var s = ri(rnd, 2, 9), o = ri(rnd, 2, 9);
      return { text: '如果 △+○=' + (s + o) + '，△=' + s + '，那么 ○=（　　）', ans: o };
    },
    subSub: function (rnd) {
      var p = ri(rnd, 2, 4), a = ri(rnd, 2, 4);
      return { text: '如果 1 个西瓜=' + p + ' 个菠萝，1 个菠萝=' + a + ' 个苹果，那么 1 个西瓜=（　　）个苹果', ans: p * a };
    },
    subCard: function (rnd) {
      var n = ri(rnd, 4, 9), k = ri(rnd, 2, 5);
      return { text: '集齐 ' + n + ' 个罐子换 1 张卡片，小明有 ' + n * k + ' 个罐子，能换（　　）张卡片', ans: k };
    },
    /* --- 用字母表示数与运算律（四上 / 五上 / 六上） --- */
    letLawAdd: function (rnd) {
      if (rnd() < 0.5) return { text: 'a+b=b+（　　）', ans: 'a' };
      var a = ri(rnd, 11, 89), b = ri(rnd, 11, 89);
      return { text: '加法交换律：' + a + '+' + b + ' 可以写成 ' + b + '+（　　）', ans: a };
    },
    letLawMul: function (rnd) {
      if (rnd() < 0.5) return { text: '乘法结合律：(a×b)×c=（　　）', ans: 'a×(b×c)' };
      var a = ri(rnd, 11, 49), b = ri(rnd, 11, 49);
      return { text: '乘法交换律：' + a + '×' + b + ' 可以写成 ' + b + '×（　　）', ans: a };
    },
    letLawDis: function (rnd) {
      if (rnd() < 0.5) return { text: '乘法分配律：(a+b)×c=（　　）', ans: 'a×c+b×c' };
      var b = ri(rnd, 2, 9);
      return { text: '101×' + b + ' = 100×' + b + '+（　　）', ans: b };
    },
    letSubst: function (rnd) {
      if (rnd() < 0.5) {
        var a = ri(rnd, 2, 9), n = ri(rnd, 2, 9);
        return { text: '当 a=' + a + ' 时，a×' + n + '=（　　）', ans: a * n };
      }
      var x = ri(rnd, 2, 9);
      return { text: '当 x=' + x + ' 时，2x=（　　）', ans: 2 * x };
    },
    letRel: function (rnd) {
      if (rnd() < 0.5) return { text: '长方形长 a、宽 b，周长用字母表示是（　　）', ans: '2(a+b)' };
      return { text: '长方形长 a、宽 b，面积用字母表示是（　　）', ans: 'ab' };
    },
    letEgg: function (rnd) {
      return { text: '1 只青蛙 1 张嘴、4 条腿，a 只青蛙（　　）条腿', ans: '4a' };
    },
    /* --- 数对与位置（五上） --- */
    coordPair: function (rnd) {
      var c = ri(rnd, 1, 8), r = ri(rnd, 1, 8);
      return { text: '小明坐在第 ' + c + ' 列第 ' + r + ' 行，用数对表示是（　　）', ans: '(' + c + ',' + r + ')' };
    },
    coordRead: function (rnd) {
      var c = ri(rnd, 1, 9), r = ri(rnd, 1, 9);
      return rnd() < 0.5
        ? { text: '数对 (' + c + ',' + r + ') 表示第（　　）列', ans: c }
        : { text: '数对 (' + c + ',' + r + ') 表示第（　　）行', ans: r };
    },
    coordAbove: function (rnd) {
      var c = ri(rnd, 1, 8), r = ri(rnd, 1, 7);
      return { text: '与 (' + c + ',' + r + ') 紧挨着上面的点，数对是（　　）', ans: '(' + c + ',' + (r + 1) + ')' };
    },
    /* --- 倍数与因数（五上） --- */
    facMinPrime: function (rnd) {
      return { text: '最小的质数是（　　）', ans: 2 };
    },
    facMinComp: function (rnd) {
      return { text: '最小的合数是（　　）', ans: 4 };
    },
    facOne: function (rnd) {
      return { text: '既不是质数也不是合数的数是（　　）', ans: 1 };
    },
    facMaxFactor: function (rnd) {
      var n = ri(rnd, 12, 99);
      return { text: n + ' 最大的因数是（　　）', ans: n };
    },
    facMinMultiple: function (rnd) {
      var n = ri(rnd, 12, 99);
      return { text: n + ' 最小的倍数是（　　）', ans: n };
    },
    facCount: function (rnd) {
      var n = ri(rnd, 6, 48), cnt = 0, i;
      for (i = 1; i <= n; i++) if (n % i === 0) cnt++;
      return { text: n + ' 的因数有（　　）个', ans: cnt };
    },
    /* --- 圆（六上，π 取 3.14） --- */
    cirDia: function (rnd) {
      var r = ri(rnd, 1, 10);
      return { text: '圆的半径 ' + r + ' 厘米，直径是（　　）厘米', ans: 2 * r };
    },
    cirRad: function (rnd) {
      var r = ri(rnd, 1, 10);
      return { text: '圆的直径 ' + 2 * r + ' 米，半径是（　　）米', ans: r };
    },
    cirC: function (rnd) {
      var r = ri(rnd, 1, 5);
      return { text: '圆的半径 ' + r + ' 厘米，周长约是（　　）厘米（π 取 3.14）', ans: fmtDec(628 * r, 2) };
    },
    cirCd: function (rnd) {
      var d = ri(rnd, 1, 9);
      return { text: '圆的直径 ' + d + ' 分米，周长约是（　　）分米（π 取 3.14）', ans: fmtDec(314 * d, 2) };
    },
    cirS: function (rnd) {
      var r = ri(rnd, 1, 4);
      return { text: '圆的半径 ' + r + ' 米，面积约是（　　）平方米（π 取 3.14）', ans: fmtDec(314 * r * r, 2) };
    },
    cirRev: function (rnd) {
      var r = ri(rnd, 1, 4);
      return { text: '圆的周长约 ' + fmtDec(628 * r, 2) + ' 米，半径是（　　）米（π 取 3.14）', ans: r };
    },
    cirCompass: function (rnd) {
      return { text: '用圆规画圆时，两脚之间的距离是圆的（　　）', ans: '半径' };
    },
    /* --- 比的认识（六上） --- */
    ratioAnt: function (rnd) {
      var a = ri(rnd, 2, 9), b = ri(rnd, 2, 9);
      return rnd() < 0.5
        ? { text: a + ':' + b + ' 中，前项是（　　）', ans: a }
        : { text: a + ':' + b + ' 中，后项是（　　）', ans: b };
    },
    ratioVal: function (rnd) {
      var v = ri(rnd, 2, 6), b = ri(rnd, 1, 4);
      return { text: v * b + ':' + b + ' 的比值是（　　）', ans: v };
    },
    ratioSimp: function (rnd) {
      var g = ri(rnd, 2, 6), x = 0, y = 0, guard = 0;
      do {
        x = ri(rnd, 1, 5); y = ri(rnd, 1, 5);
      } while ((gcd2(x, y) !== 1 || x === y) && guard++ < 40);
      return { text: '把 ' + g * x + ':' + g * y + ' 化成最简整数比是（　　）', ans: x + ':' + y };
    },
    ratioMix: function (rnd) {
      var n = ri(rnd, 3, 6), m = ri(rnd, 5, 20);
      return { text: '奶糖和奶粉按 1:' + n + ' 搭配，' + m + ' 克奶糖需配（　　）克奶粉', ans: m * n };
    },
    /* --- 百分数（六上） --- */
    pctDec: function (rnd) {
      if (rnd() < 0.5) {
        var k = ri(rnd, 1, 9);
        return { text: '0.' + k + ' =（　　）%', ans: k * 10 };
      }
      var p = ri(rnd, 1, 9) * 10;
      return { text: p + '% 写成小数是（　　）', ans: fmtDec(p, 2) };
    },
    pctFrac: function (rnd) {
      var cases = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5],
        [1, 10], [3, 10], [7, 10], [1, 20], [3, 20], [1, 25], [3, 25], [7, 25], [9, 25]];
      var c = cases[ri(rnd, 0, cases.length - 1)];
      return { text: c[0] + '/' + c[1] + ' =（　　）%', ans: c[0] * 100 / c[1] };
    },
    pctRate: function (rnd) {
      var d = ri(rnd, 1, 4), k = [10, 20, 25, 50][ri(rnd, 0, 3)];
      var total = d * k;
      return { text: '抽检 ' + total + ' 件产品，' + d + ' 件不合格，合格率是（　　）%', ans: 100 - 100 * d / total };
    },
    pctInterest: function (rnd) {
      var p = ri(rnd, 1, 9), r = ri(rnd, 2, 4);
      return { text: '存入银行 ' + p * 100 + ' 元，年利率 ' + r + '%，一年到期利息是（　　）元', ans: p * r };
    },
    pctDef: function (rnd) {
      return { text: '百分数表示一个数是另一个数的百分之（　　）', ans: 100 };
    }
  };

  /* kind → 模板名列表（makeFillItems 按此组卷；FILL_KINDS 决定哪些 kind 进填空区） */
  var FILL_LIBS = {
    num100: ['n100comp', 'n100next', 'n100below', 'n100place', 'n100max'],
    num10000: ['n1wplace', 'n1wcomp', 'n1wnext', 'n1wminmax'],
    numBig: ['nbrewrite', 'nbplace', 'nbround', 'nbcomp'],
    measure: ['mconv', 'mconv2', 'munit'],
    mass: ['massconv', 'massunit'],
    mulMean: ['mmulrep', 'mmulrows', 'mmulprod'],
    angle: ['angname', 'angrect', 'angdeg', 'angfull'],
    pattern: ['patseq', 'patseq2', 'patseq3', 'patsum'],
    decSense: ['dsunit', 'dsplace', 'dsread', 'dslow'],
    perim: ['perimrect', 'perimsq', 'perimrev', 'perimsqrev', 'perimdef'],
    area: ['arearect', 'areasq', 'areasqrev', 'areaconv', 'areaunit'],
    polyArea: ['papara', 'patrit', 'pattrap', 'pakheck'],
    frac: ['fracmean', 'fracadd', 'fracdec', 'fracpart'],
    average: ['avgtotal', 'avgdata', 'avgdef'],
    triangle: ['tri180', 'tri3', 'triRight', 'triEq', 'triClass'],
    subst: ['subEq1', 'subEq2', 'subEq3', 'subSub', 'subCard'],
    letters: ['letLawAdd', 'letLawMul', 'letLawDis', 'letSubst', 'letRel', 'letEgg'],
    coord: ['coordPair', 'coordRead', 'coordAbove'],
    factors: ['facMinPrime', 'facMinComp', 'facOne', 'facMaxFactor', 'facMinMultiple', 'facCount'],
    circle: ['cirDia', 'cirRad', 'cirC', 'cirCd', 'cirS', 'cirRev', 'cirCompass'],
    ratio: ['ratioAnt', 'ratioVal', 'ratioSimp', 'ratioMix'],
    percent: ['pctDec', 'pctFrac', 'pctRate', 'pctInterest', 'pctDef'],
    hsSet: ['hsSetUnion', 'hsSetInter'],
    hsIneq: ['hsIneqLin', 'hsIneqInt'],
    hsVec: ['hsVecDot', 'hsVecLen'],
    hsSeq: ['hsSeqAn', 'hsSeqSn'],
    hsDeriv: ['hsDerivAt', 'hsDerivPow'],
    hsCpx: ['hsCpxAdd', 'hsCpxMul'],
    phyCalc: ['phyDen', 'phyOhm', 'phyPow'],
    phyConcept: ['phyConc'],
    chemCalc: ['chemMass', 'chemPct'],
    chemConcept: ['chemConc']
  };

  function genFill(kind, rnd) {
    var fg = FILL_GENS[kind];
    if (fg) return fg(rnd);
    var a, b, total, part, s, n;
    if (kind === 'compose') {
      a = ri(rnd, 1, 9);
      b = ri(rnd, 1, 10 - a);
      return { text: a + ' 和 ' + b + ' 合起来是（　　）', ans: a + b };
    }
    if (kind === 'split') {
      total = ri(rnd, 5, 10);
      part = ri(rnd, 1, total - 1);
      return { text: total + ' 可以分成 ' + part + ' 和（　　）', ans: total - part };
    }
    if (kind === 'before') {
      n = ri(rnd, 2, 10);
      return { text: n + ' 前面一个数是（　　）', ans: n - 1 };
    }
    if (kind === 'after') {
      n = ri(rnd, 0, 9);
      return { text: n + ' 后面一个数是（　　）', ans: n + 1 };
    }
    if (kind === 'seq') {
      s = ri(rnd, 0, 7);
      return { text: s + '、' + (s + 1) + '、（　　）、' + (s + 3), ans: s + 2 };
    }
    if (kind === 'more') {
      n = ri(rnd, 0, 9);
      return { text: '比 ' + n + ' 多 1 的数是（　　）', ans: n + 1 };
    }
    if (kind === 'less') {
      n = ri(rnd, 1, 10);
      return { text: '比 ' + n + ' 少 1 的数是（　　）', ans: n - 1 };
    }
    /* ordinal */
    n = ri(rnd, 1, 9);
    return { text: '小明前面有 ' + n + ' 人，他排第（　　）', ans: n + 1 };
  }

  function makeFillItems(kinds, count, rnd) {
    var lib = [];
    if (kinds.count) lib.push('compose', 'split', 'more', 'less', 'after');
    if (kinds.order) lib.push('before', 'after', 'seq', 'ordinal');
    var ki;
    for (ki = 0; ki < FILL_KINDS.length; ki++) {
      var fk = FILL_KINDS[ki];
      if (kinds[fk] && FILL_LIBS[fk]) lib = lib.concat(FILL_LIBS[fk]);
    }
    if (!lib.length) lib.push('compose');
    /* 模板比题量多时洗一遍，避免期末卷总考排在库前面的 kinds */
    if (lib.length > count) lib = shuffled(lib, rnd);
    var items = [], used = {};
    for (var i = 0; i < count; i++) {
      var kind = lib[i % lib.length];
      var q = null, tries = 0;
      while (tries < 60) {
        q = genFill(kind, rnd);
        if (!used[q.text]) break;
        tries++;
        q = null;
      }
      if (!q) q = genFill(kind, rnd);
      used[q.text] = 1;
      var it = { n: i + 1, text: q.text, ans: q.ans, kind: kind };
      if (FILL_GENS[kind]) it.plain = 1;   /* 新模板不带拼音、可换行 */
      items.push(it);
    }
    return items;
  }

  /* 一年级认知范围内的文字选择题 */
  var CHOOSE_BANK = [
    { kind: 'shapes', q: '下面哪个是球？', opts: ['足球', '课本', '水杯'], ans: 0 },
    { kind: 'shapes', q: '下面哪个是正方体？', opts: ['魔方', '皮球', '水杯'], ans: 0 },
    { kind: 'shapes', q: '下面哪个是长方体？', opts: ['冰箱', '足球', '魔方'], ans: 0 },
    { kind: 'shapes', q: '下面哪个是圆柱？', opts: ['水杯', '课本', '足球'], ans: 0 },
    { kind: 'shapes', q: '下面哪个可以滚动？', opts: ['球', '课本', '桌子'], ans: 0 },
    { kind: 'shapes', q: '下面哪个不能滚动？', opts: ['正方体', '球', '圆柱'], ans: 0 },
    { kind: 'shapes', q: '下面哪个不是立体图形？', opts: ['正方形', '正方体', '球'], ans: 0 },
    { kind: 'shapes', q: '下面哪个是立体图形？', opts: ['正方体', '正方形', '长方形'], ans: 0 },
    { kind: 'shapes', q: '下面哪个物体的面是圆的？', opts: ['足球', '课本', '魔方'], ans: 0 },
    { kind: 'shapes', q: '下面哪个物体像圆柱？', opts: ['易拉罐', '皮球', '魔方'], ans: 0 },
    { kind: 'shapes', q: '下面哪个物体像正方体？', opts: ['骰子', '足球', '水杯'], ans: 0 },
    { kind: 'shapes', q: '下面哪个物体像长方体？', opts: ['牙膏盒', '皮球', '魔方'], ans: 0 },
    { kind: 'classify', q: '下面哪个是文具？', opts: ['铅笔', '苹果', '小狗'], ans: 0 },
    { kind: 'classify', q: '下面哪个是水果？', opts: ['西瓜', '尺子', '小鸟'], ans: 0 },
    { kind: 'classify', q: '下面哪个是动物？', opts: ['小兔', '书包', '桌子'], ans: 0 },
    { kind: 'classify', q: '下面哪个和其他两个不是一类？', opts: ['苹果', '香蕉', '铅笔'], ans: 2 },
    { kind: 'classify', q: '下面哪个和另外两个不是一类？', opts: ['小狗', '小猫', '桌子'], ans: 2 },
    { kind: 'classify', q: '下面哪个可以吃？', opts: ['面包', '橡皮', '尺子'], ans: 0 },
    { kind: 'classify', q: '下面哪个是学习用品？', opts: ['书包', '香蕉', '小猫'], ans: 0 },
    { kind: 'classify', q: '下面哪个不是水果？', opts: ['白菜', '苹果', '香蕉'], ans: 0 },
    { kind: 'classify', q: '下面哪个是蔬菜？', opts: ['白菜', '苹果', '橡皮'], ans: 0 },
    { kind: 'classify', q: '下面哪个是交通工具？', opts: ['汽车', '书包', '苹果'], ans: 0 },
    { kind: 'classify', q: '下面哪个是玩具？', opts: ['积木', '课本', '水杯'], ans: 0 },
    { kind: 'classify', q: '下面哪个是衣服？', opts: ['上衣', '铅笔', '香蕉'], ans: 0 },
    { kind: 'classify', q: '下面哪个是植物？', opts: ['大树', '小猫', '石头'], ans: 0 },
    /* --- 平面图形（一下 / 二下） --- */
    { kind: 'shapes2d', q: '下面哪个物品的面是长方形的？', opts: ['数学课本封面', '足球', '魔方'], ans: 0 },
    { kind: 'shapes2d', q: '一元硬币的面上是什么形状？', opts: ['圆形', '长方形', '三角形'], ans: 0 },
    { kind: 'shapes2d', q: '红领巾是什么形状？', opts: ['三角形', '圆形', '正方形'], ans: 0 },
    { kind: 'shapes2d', q: '长方形有几条边？', opts: ['4 条', '3 条', '5 条'], ans: 0 },
    { kind: 'shapes2d', q: '课桌面的形状近似于', opts: ['长方形', '圆形', '三角形'], ans: 0 },
    { kind: 'shapes2d', q: '下面哪个物品的面是正方形的？', opts: ['方手帕', '乒乓球拍', '铅笔'], ans: 0 },
    { kind: 'shapes2d', q: '正方形有几条相等的边？', opts: ['4 条都相等', '只有上下 2 条', '没有相等的边'], ans: 0 },
    { kind: 'shapes2d', q: '平行四边形容易怎样？', opts: ['变形', '变成圆形', '变成正方形'], ans: 0 },
    /* --- 平移·对称·旋转（二上 / 三下） --- */
    { kind: 'motion', q: '下面哪个是平移现象？', opts: ['升国旗', '转动的风扇', '锯木头'], ans: 0 },
    { kind: 'motion', q: '下面哪个是旋转现象？', opts: ['转动风车', '滑滑梯', '坐电梯'], ans: 0 },
    { kind: 'motion', q: '下面哪个汉字是轴对称的？', opts: ['中', '之', '飞'], ans: 0 },
    { kind: 'motion', q: '下面哪个是轴对称图形？', opts: ['蝴蝶的翅膀', '行驶的汽车', '流动的河水'], ans: 0 },
    { kind: 'motion', q: '平移后，图形的什么不变？', opts: ['形状和大小', '位置', '颜色'], ans: 0 },
    /* --- 线与角（四上） --- */
    { kind: 'line', q: '线段有几个端点？', opts: ['2 个', '1 个', '0 个'], ans: 0 },
    { kind: 'line', q: '射线有几个端点？', opts: ['1 个', '2 个', '0 个'], ans: 0 },
    { kind: 'line', q: '直线有几个端点？', opts: ['0 个', '1 个', '2 个'], ans: 0 },
    { kind: 'line', q: '过一点可以画几条直线？', opts: ['无数条', '只有 1 条', '只有 2 条'], ans: 0 },
    { kind: 'line', q: '两条直线相交成直角时，它们互相', opts: ['垂直', '平行', '对称'], ans: 0 },
    { kind: 'line', q: '下面哪个可以看作平行？', opts: ['铁轨的两条轨', '圆规的两只脚', '直角的两条边'], ans: 0 },
    /* --- 三角形（四下 / 五上） --- */
    { kind: 'triangle', q: '哪组小棒能围成三角形？', opts: ['3 厘米、4 厘米、5 厘米', '3 厘米、4 厘米、8 厘米', '2 厘米、2 厘米、4 厘米'], ans: 0 },
    { kind: 'triangle', q: '等腰三角形的一个角是 100°，另外两个角各是', opts: ['40°', '50°', '20°'], ans: 0 },
    { kind: 'triangle', q: '任何三角形中，锐角至少有', opts: ['2 个', '1 个', '3 个'], ans: 0 },
    { kind: 'triangle', q: '等边三角形一定是', opts: ['等腰三角形', '钝角三角形', '直角三角形'], ans: 0 },
    /* --- 倍数与因数（五上） --- */
    { kind: 'factors', q: '下面哪个数是质数？', opts: ['29', '9', '21'], ans: 0 },
    { kind: 'factors', q: '下面哪个数是合数？', opts: ['33', '3', '5'], ans: 0 },
    { kind: 'factors', q: '下面哪个数既是 2 的倍数又是 5 的倍数？', opts: ['20', '15', '25'], ans: 0 },
    { kind: 'factors', q: '下面哪个数是 3 的倍数？', opts: ['33', '26', '35'], ans: 0 },
    { kind: 'factors', q: '最小的质数加上 1 等于', opts: ['3', '4', '5'], ans: 0 },
    /* --- 可能性（五上） --- */
    { kind: 'chance', q: '下面哪个事情一定会发生？', opts: ['太阳从东边升起', '明天下雨', '石头浮在水面'], ans: 0 },
    { kind: 'chance', q: '下面哪个事情不可能发生？', opts: ['公鸡下蛋', '水往低处流', '人要呼吸'], ans: 0 },
    { kind: 'chance', q: '盒子里有 3 个红球 1 个白球，摸到哪种球的可能性大？', opts: ['红球', '白球', '一样大'], ans: 0 },
    { kind: 'chance', q: '抛一枚硬币一次，结果', opts: ['可能正面也可能反面', '一定是正面', '一定是反面'], ans: 0 }
  ];

  function makeChooseItems(kinds, count, rnd) {
    /* 题库条目的 kind 字段与单元 kinds 一一对应，命中任何一个就入池 */
    var bank = CHOOSE_BANK.filter(function (q) {
      return !!kinds[q.kind];
    });
    if (!bank.length) bank = CHOOSE_BANK.slice();
    var items = [], used = {};
    for (var i = 0; i < count; i++) {
      var qi = -1, tries = 0;
      while (tries < 80) {
        var cand = Math.floor(rnd() * bank.length);
        if (!used[cand]) { qi = cand; break; }
        tries++;
      }
      if (qi < 0) qi = i % bank.length;
      used[qi] = 1;
      var q = bank[qi];

      var opts = q.opts.map(function (text, idx) {
        return { text: text, ok: idx === q.ans, letter: '' };
      });
      shuffleInPlace(opts, rnd);
      var correct = null;
      opts.forEach(function (o, j) {
        o.letter = LETTERS.charAt(j);
        if (o.ok) correct = o;
      });
      items.push({
        n: i + 1, q: q.q, opts: opts,
        ansLetter: correct ? correct.letter : 'A',
        ansText: correct ? correct.text : (q.opts[q.ans] || '')
      });
    }
    return items;
  }

  /* ---------------- 看图题 ---------------- *
   * 题目只存「图标名 + 每行个数 + 答案」，具体 SVG 由 exam/figures.js
   * 在浏览器里画；node 逻辑测试不碰 DOM，也能验答案和排版。
   * 同一个 seed 走同一个 rnd 序列，所以图也完全可复现。 */

  function pickIcon(rnd, avoid) {
    var i = ri(rnd, 0, PIC_ICONS.length - 1);
    if (avoid != null && PIC_ICONS.length > 1 && i === avoid) {
      i = (i + 1 + ri(rnd, 0, PIC_ICONS.length - 2)) % PIC_ICONS.length;
    }
    return PIC_ICONS[i];
  }

  function picFigure(icon, rows) {
    return {
      kind: icon,
      rows: rows,
      opts: { maxW: FIG_MAX_W }
    };
  }

  /* 数一数：一行 N 个，答案 N（N 取 3–10） */
  function genPicCount(rnd) {
    var icon = pickIcon(rnd);
    var n = ri(rnd, 3, 10);
    return {
      sub: 'count', q: '一共有（　　）个',
      ans: n, ansText: String(n),
      fig: picFigure(icon, [{ count: n, icon: icon }]),
      height: figItemHeight(1)
    };
  }

  /* 比多少：两行不同图标，第一行一定比第二行多，答案 = 两行差值 */
  function genPicCompare(rnd) {
    var ai = ri(rnd, 0, PIC_ICONS.length - 1);
    var bi = (ai + ri(rnd, 1, PIC_ICONS.length - 1)) % PIC_ICONS.length;
    var ia = PIC_ICONS[ai], ib = PIC_ICONS[bi];
    var a = ri(rnd, 4, 8);
    var b = ri(rnd, 2, a - 1);
    return {
      sub: 'compare',
      q: PIC_ICON_CN[ia] + '比' + PIC_ICON_CN[ib] + '多（　　）个',
      ans: a - b, ansText: String(a - b),
      fig: picFigure(ia, [
        { count: a, icon: ia },
        { count: b, icon: ib }
      ]),
      height: figItemHeight(2)
    };
  }

  /* 看图列式（加）：两行同款图标，答案 a + b = c */
  function genPicAdd(rnd) {
    var icon = pickIcon(rnd);
    var a = ri(rnd, 1, 5);
    var b = ri(rnd, 1, 5);
    if (a + b < 3) b = 3 - a;
    return {
      sub: 'add', q: '（　　）+（　　）=（　　）',
      ans: a + b, ansText: a + ' + ' + b + ' = ' + (a + b),
      fig: picFigure(icon, [
        { count: a, icon: icon },
        { count: b, icon: icon }
      ]),
      height: figItemHeight(2)
    };
  }

  /* 看图列式（减）：一行共 total 个，最后 take 个打叉，答案 total - take */
  function genPicSub(rnd) {
    var icon = PIC_SUB_ICONS[ri(rnd, 0, PIC_SUB_ICONS.length - 1)];
    var total = ri(rnd, 4, 10);
    var take = ri(rnd, 1, total - 1);
    return {
      sub: 'sub', q: '（　　）-（　　）=（　　）',
      ans: total - take, ansText: total + ' - ' + take + ' = ' + (total - take),
      fig: picFigure(icon, [{ count: total, icon: icon, cross: take }]),
      height: figItemHeight(1)
    };
  }

  /* 看图做题：6 题，数一数 / 比多少 / 看图列式各 2 题 */
  function makePicItems(count, rnd) {
    var subs = ['count', 'compare', 'add'];
    var items = [], used = {}, i;
    for (i = 0; i < count; i++) {
      var sub = subs[Math.floor(i / 2) % subs.length];
      var it = null, key = '', tries = 0;
      while (tries < 60) {
        it = sub === 'count' ? genPicCount(rnd)
          : (sub === 'compare' ? genPicCompare(rnd) : genPicAdd(rnd));
        key = it.sub + ':' + it.ansText + ':' + it.fig.kind;
        if (!used[key]) break;
        tries++;
        it = null;
      }
      if (!it) {
        it = sub === 'count' ? genPicCount(rnd)
          : (sub === 'compare' ? genPicCompare(rnd) : genPicAdd(rnd));
        key = it.sub + ':' + it.ansText + ':' + it.fig.kind;
      }
      used[key] = 1;
      it.n = i + 1;
      items.push(it);
    }
    return items;
  }

  /* 看图列式：4 题，前 2 题加法、后 2 题减法 */
  function makeEqItems(count, rnd) {
    var items = [], used = {};
    for (var i = 0; i < count; i++) {
      var wantAdd = i < Math.ceil(count / 2);
      var it = null, key = '', tries = 0;
      while (tries < 80) {
        it = wantAdd ? genPicAdd(rnd) : genPicSub(rnd);
        key = it.sub + ':' + it.ansText + ':' + it.fig.kind;
        if (!used[key]) break;
        tries++;
        it = null;
      }
      if (!it) {
        it = wantAdd ? genPicAdd(rnd) : genPicSub(rnd);
        key = it.sub + ':' + it.ansText + ':' + it.fig.kind;
      }
      used[key] = 1;
      it.n = i + 1;
      items.push(it);
    }
    return items;
  }

  /* 连加连减 / 加减混合：三数链式四形态（连加/连减/先加后减/先减后加），
     中间量与得数全落 0~max、不出负数、每个数 ≥ 1（结果可以为 0）；
     区间构造时收好，生成即合法。与口算工具的 chain10/20/100 同口径。 */
  function genChainMax(rnd, max) {
    var f = ri(rnd, 0, 3), a, b, c;
    if (f === 0) {                       /* 连加：a+b+c ≤ max */
      a = ri(rnd, 1, max - 2);
      b = ri(rnd, 1, max - a - 1);
      c = ri(rnd, 1, max - a - b);
      return { expr: a + ' + ' + b + ' + ' + c + ' =', ans: a + b + c };
    }
    if (f === 1) {                       /* 连减：a-b-c ≥ 0 */
      a = ri(rnd, 2, max);
      b = ri(rnd, 1, a - 1);
      c = ri(rnd, 1, a - b);
      return { expr: a + ' - ' + b + ' - ' + c + ' =', ans: a - b - c };
    }
    if (f === 2) {                       /* 先加后减：a+b ≤ max、a+b-c ≥ 0 */
      a = ri(rnd, 1, max - 1);
      b = ri(rnd, 1, max - a);
      c = ri(rnd, 1, a + b);
      return { expr: a + ' + ' + b + ' - ' + c + ' =', ans: a + b - c };
    }
    /* 先减后加：a-b ≥ 1、a-b+c ≤ max */
    a = ri(rnd, 2, max);
    b = ri(rnd, 1, a - 1);
    c = ri(rnd, 1, max - a + b);
    return { expr: a + ' - ' + b + ' + ' + c + ' =', ans: a - b + c };
  }

  /* 连乘连除 / 乘除混合：四形态各 1/4——因数 2~9、积 ≤ 100、除法每步整除 */
  function genChainMD(rnd) {
    var f = ri(rnd, 0, 3), a, b, c;
    if (f === 0) {                       /* 连乘：a×b×c ≤ 100 */
      a = ri(rnd, 2, 9);
      b = ri(rnd, 2, Math.min(9, Math.floor(50 / a)));
      c = ri(rnd, 2, Math.min(9, Math.floor(100 / (a * b))));
      return { expr: a + ' × ' + b + ' × ' + c + ' =', ans: a * b * c };
    }
    if (f === 1) {                       /* 连除：a÷b÷c，每步整除 */
      b = ri(rnd, 2, 9);
      c = ri(rnd, 2, Math.min(9, Math.floor(50 / b)));
      var d = ri(rnd, 1, Math.min(9, Math.floor(100 / (b * c))));
      return { expr: b * c * d + ' ÷ ' + b + ' ÷ ' + c + ' =', ans: d };
    }
    if (f === 2) {                       /* 先乘后除：a×b÷c，c 整除 a×b */
      c = ri(rnd, 2, 9);
      var q = ri(rnd, 1, 9);
      var prod = c * q;
      var pair = null, x;
      for (x = 2; x <= 9 && !pair; x++) {
        if (prod % x === 0 && prod / x >= 2 && prod / x <= 9) pair = [x, prod / x];
      }
      if (!pair) return genChainMD(rnd); /* 凑不出因数对：重抽 */
      return { expr: pair[0] + ' × ' + pair[1] + ' ÷ ' + c + ' =', ans: q };
    }
    /* 先除后乘：a÷b×c，a = b×m 整除，m×c ≤ 100 */
    c = ri(rnd, 2, 9);
    var m = ri(rnd, 2, Math.min(9, Math.floor(100 / c)));
    b = ri(rnd, 2, 9);
    a = b * m;
    return { expr: a + ' ÷ ' + b + ' × ' + c + ' =', ans: m * c };
  }

  /* 四则混合运算（三上「混合运算」）：两步算式，乘除在前、括号优先，
     中间量都是整数、减法不出负数 */
  function genMixOp(rnd) {
    var f = ri(rnd, 0, 7), a, b, c;
    if (f === 0) { a = ri(rnd, 2, 9); b = ri(rnd, 2, 9); c = ri(rnd, 1, 50); return { expr: a + ' × ' + b + ' + ' + c + ' =', ans: a * b + c }; }
    if (f === 1) { a = ri(rnd, 2, 9); b = ri(rnd, 2, 9); c = ri(rnd, 1, a * b - 1); return { expr: a + ' × ' + b + ' - ' + c + ' =', ans: a * b - c }; }
    if (f === 2) { b = ri(rnd, 2, 9); a = b * ri(rnd, 2, 9); c = ri(rnd, 1, 50); return { expr: a + ' ÷ ' + b + ' + ' + c + ' =', ans: a / b + c }; }
    if (f === 3) { b = ri(rnd, 2, 9); var q = ri(rnd, 2, 9); a = b * q; c = ri(rnd, 1, q - 1); return { expr: a + ' ÷ ' + b + ' - ' + c + ' =', ans: q - c }; }
    if (f === 4) { a = ri(rnd, 2, 30); b = ri(rnd, 2, 30); c = ri(rnd, 2, 5); return { expr: '(' + a + ' + ' + b + ') × ' + c + ' =', ans: (a + b) * c }; }
    if (f === 5) { a = ri(rnd, 5, 30); b = ri(rnd, 2, a - 1); c = ri(rnd, 2, 5); return { expr: '(' + a + ' - ' + b + ') × ' + c + ' =', ans: (a - b) * c }; }
    if (f === 6) { a = ri(rnd, 2, 50); b = ri(rnd, 2, 9); c = ri(rnd, 2, 9); return { expr: a + ' + ' + b + ' × ' + c + ' =', ans: a + b * c }; }
    b = ri(rnd, 2, 9); c = ri(rnd, 2, 9); a = ri(rnd, b * c + 1, 99);
    return { expr: a + ' - ' + b + ' × ' + c + ' =', ans: a - b * c };
  }

  /* 分数乘除（六上「分数除法」）：一律真分数，答案约成最简分数或整数 */
  function genFracCalc(rnd) {
    var f = ri(rnd, 0, 2);
    var b = ri(rnd, 2, 12), a = ri(rnd, 1, b - 1);
    var d = ri(rnd, 2, 12), c = ri(rnd, 1, d - 1);
    if (f === 0) return { expr: a + '/' + b + ' × ' + c + '/' + d + ' =', ans: fmtFrac(a * c, b * d) };
    if (f === 1) return { expr: a + '/' + b + ' ÷ ' + c + '/' + d + ' =', ans: fmtFrac(a * d, b * c) };
    var n = ri(rnd, 2, 9);
    return { expr: a + '/' + b + ' ÷ ' + n + ' =', ans: fmtFrac(a, b * n) };
  }

  /* 「算一算」按 kinds 选链式族，多族轮转（和口算的 ops 轮转同构） */
  function makeChainItems(kinds, count, rnd) {
    var fams = [];
    if (kinds.mixed || kinds.chain10) fams.push(function (r) { return genChainMax(r, 10); });
    if (kinds.chain20) fams.push(function (r) { return genChainMax(r, 20); });
    if (kinds.chain100) fams.push(function (r) { return genChainMax(r, 100); });
    if (kinds.chainMD) fams.push(genChainMD);
    if (kinds.mixOp) fams.push(genMixOp);
    if (kinds.fracCalc) fams.push(genFracCalc);
    if (!fams.length) fams.push(function (r) { return genChainMax(r, 10); });

    var items = [], used = {};
    for (var i = 0; i < count; i++) {
      var gen = fams[i % fams.length];
      var q = null, tries = 0;
      while (tries < 80) {
        q = gen(rnd);
        if (!used[q.expr]) break;
        tries++;
        q = null;
      }
      if (!q) q = gen(rnd);
      used[q.expr] = 1;
      items.push({ n: i + 1, expr: q.expr, ans: q.ans });
    }
    return items;
  }

  /* ---------------- 解决问题（wordprob，三~六年级） ----------------
     数量关系模板题：题干一行一空、可换行；ansText 在答案页给算式。 */
  var WORD_TMPL = [
    {
      id: 'price',
      make: function (rnd) {
        var p = ri(rnd, 3, 12), n = ri(rnd, 3, 9);
        return {
          text: '一支钢笔 ' + p + ' 元，买 ' + n + ' 支这样的钢笔需要（　　）元',
          ans: p * n, ansText: p + '×' + n + '=' + p * n + '（元）'
        };
      }
    },
    {
      id: 'speed',
      make: function (rnd) {
        var v = ri(rnd, 4, 9) * 10, t = ri(rnd, 2, 5);
        return {
          text: '汽车每小时行 ' + v + ' 千米，' + t + ' 小时行（　　）千米',
          ans: v * t, ansText: v + '×' + t + '=' + v * t + '（千米）'
        };
      }
    },
    {
      id: 'change',
      make: function (rnd) {
        var p = ri(rnd, 20, 60), n = ri(rnd, 2, 4);
        var cost = p * n;
        var pay = (Math.floor(cost / 100) + 1) * 100;
        return {
          text: '妈妈买 ' + n + ' 个每个 ' + p + ' 元的书包，付 ' + pay + ' 元，应找回（　　）元',
          ans: pay - cost, ansText: pay + '-' + p + '×' + n + '=' + (pay - cost) + '（元）'
        };
      }
    },
    {
      id: 'meet',
      make: function (rnd) {
        var v1 = ri(rnd, 4, 8) * 10, v2 = ri(rnd, 2, 3) * 10, t = ri(rnd, 2, 4);
        return {
          text: '两车相对开出，一辆每小时行 ' + v1 + ' 千米，另一辆 ' + v2 + ' 千米，' + t + ' 小时后相遇。甲、乙两地相距（　　）千米',
          ans: (v1 + v2) * t, ansText: '(' + v1 + '+' + v2 + ')×' + t + '=' + (v1 + v2) * t + '（千米）'
        };
      }
    },
    {
      id: 'unitrev',
      make: function (rnd) {
        var p = ri(rnd, 5, 20), n = ri(rnd, 3, 9);
        return {
          text: '老师买 ' + n + ' 个同样的皮球一共付 ' + p * n + ' 元，每个皮球（　　）元',
          ans: p, ansText: p * n + '÷' + n + '=' + p + '（元）'
        };
      }
    },
    {
      id: 'boat',
      make: function (rnd) {
        var cap = ri(rnd, 3, 6), q = ri(rnd, 2, 8), r = ri(rnd, 1, cap - 1);
        var n = q * cap + r;
        return {
          text: n + ' 人划船，每条船最多坐 ' + cap + ' 人，至少需要（　　）条船',
          ans: q + 1,
          ansText: n + '÷' + cap + '=' + q + '……' + r + '，至少需 ' + (q + 1) + ' 条'
        };
      }
    },
    {
      id: 'fracUse',
      make: function (rnd) {
        var d = ri(rnd, 2, 5), k = ri(rnd, 2, 9);
        return {
          text: '一根绳子长 ' + d * k + ' 米，用去它的 1/' + d + '，用去（　　）米',
          ans: k, ansText: d * k + '×1/' + d + '=' + k + '（米）'
        };
      }
    },
    {
      id: 'fracUse2',
      make: function (rnd) {
        var d = ri(rnd, 2, 5), k = ri(rnd, 2, 9);
        return {
          text: '一根绳子用去它的 1/' + d + '，正好是 ' + k + ' 米，这根绳子长（　　）米',
          ans: k * d, ansText: k + '÷1/' + d + '=' + k * d + '（米）'
        };
      }
    }
  ];

  function makeWordItems(count, rnd) {
    var items = [], used = {};
    for (var i = 0; i < count; i++) {
      var it = null, key = '', tries = 0, t;
      while (tries < 60) {
        t = WORD_TMPL[ri(rnd, 0, WORD_TMPL.length - 1)];
        it = t.make(rnd);
        key = t.id + ':' + it.ans;
        if (!used[key]) break;
        tries++;
        it = null;
      }
      if (!it) {
        t = WORD_TMPL[i % WORD_TMPL.length];
        it = t.make(rnd);
        key = t.id + ':' + it.ans;
      }
      used[key] = 1;
      it.n = i + 1;
      items.push(it);
    }
    return items;
  }

  function mathRangeLabel(picked, examType) {
    if (!picked.length) return '没有可用单元';
    var first = picked[0].unit.name || ('第 ' + (picked[0].idx + 1) + ' 单元');
    var last = picked[picked.length - 1].unit.name || ('第 ' + (picked[picked.length - 1].idx + 1) + ' 单元');
    if (examType === 'unit') return first;
    if (examType === 'mid') return first + ' ～ ' + last + '（前 ' + picked.length + ' 个单元）';
    return '全册 ' + picked.length + ' 个单元';
  }
  function mathRangeShort(picked, examType) {
    if (!picked.length) return '—';
    function shortName(p) {
      var n = p.unit.name || ('第 ' + (p.idx + 1) + ' 单元');
      return String(n).split(' · ')[0];
    }
    if (examType === 'unit') return shortName(picked[0]);
    if (examType === 'mid') return shortName(picked[0]) + '–' + shortName(picked[picked.length - 1]);
    return '全册';
  }

  /* 看图题按行算高：同一行取两张图里较高的那张 */
  function figureRowHeights(sec) {
    var heights = [], rowH = 0, n = 0;
    sec.items.forEach(function (it) {
      rowH = Math.max(rowH, it.height || sec.rowH);
      n++;
      if (n === sec.cols) {
        heights.push(round1(rowH));
        rowH = 0;
        n = 0;
      }
    });
    if (n) heights.push(round1(rowH));
    return heights;
  }

  function buildMathPaper(book, opts) {
    opts = opts || {};
    var level = LEVEL_MAP[opts.level] || LEVEL_MAP.standard;
    var examType = (opts.examType === 'mid' || opts.examType === 'final') ? opts.examType : 'unit';
    var picked = pickMathUnits(book, examType, opts.unitIndex);
    var kinds = kindsOf(picked);
    var seed = normSeed(opts.seed);

    var activeList = mathActiveList(level, kinds);
    if (!activeList.length) {
      return emptyPaper('math', book, examType, level, seed, picked, opts);
    }

    var plan = planPoints(activeList, level);
    var rnd = makeRnd(seed);

    var secs = activeList.map(function (a, j) {
      var def = a.def;
      var p = plan[j];
      return {
        key: def.key, no: CN_NO.charAt(j), title: def.title,
        cols: def.cols, rowH: def.rowH, ansCols: def.ansCols,
        count: p.count, pts: p.pts, total: p.total,
        items: [], right: null
      };
    });

    secs.forEach(function (sec) {
      if (sec.key === 'calc') sec.items = makeCalcItems(kinds, sec.count, rnd);
      else if (sec.key === 'cmp') sec.items = makeCmpItems(kinds, sec.count, rnd);
      else if (sec.key === 'fill') sec.items = makeFillItems(kinds, sec.count, rnd);
      else if (sec.key === 'pic') sec.items = makePicItems(sec.count, rnd);
      else if (sec.key === 'eq') sec.items = makeEqItems(sec.count, rnd);
      else if (sec.key === 'choose') sec.items = makeChooseItems(kinds, sec.count, rnd);
      else if (sec.key === 'chain') sec.items = makeChainItems(kinds, sec.count, rnd);
      else if (sec.key === 'word') sec.items = makeWordItems(sec.count, rnd);
      if (sec.key === 'pic' || sec.key === 'eq') sec.rowHeights = figureRowHeights(sec);
    });

    var totalQ = 0, score = 0;
    secs.forEach(function (sec) { totalQ += sec.items.length; score += sec.total; });

    return {
      meta: {
        subject: 'math',
        examType: examType,
        examName: EXAM_NAME[examType],
        levelId: level.id,
        levelName: level.name,
        seed: seed,
        withAnswers: !!opts.answers,
        bookId: (book && book.id) || '',
        bookName: (book && book.name) || '教材',
        unitCount: picked.length,
        kinds: kinds,
        rangeLabel: mathRangeLabel(picked, examType),
        rangeShort: mathRangeShort(picked, examType),
        score: score,
        totalQ: totalQ
      },
      sections: secs,
      pages: layoutPages(secs),
      answer: { height: answerHeight(secs), pages: 1 },
      totalQ: totalQ,
      score: score
    };
  }

  /* ------------------------------------------------------------------ *
   * 空卷（没有可用字 / 题型）：结构仍完整，浏览器只显示提示
   * ------------------------------------------------------------------ */
  function emptyPaper(subject, book, examType, level, seed, picked, opts) {
    var label = subject === 'zh'
      ? zhRangeLabel(picked, examType)
      : mathRangeLabel(picked, examType);
    return {
      meta: {
        subject: subject,
        examType: examType,
        examName: EXAM_NAME[examType],
        levelId: level.id,
        levelName: level.name,
        seed: seed,
        withAnswers: !!(opts && opts.answers),
        bookId: (book && book.id) || '',
        bookName: (book && book.name) || '教材',
        unitCount: picked.length,
        wordCount: 0,
        charCount: 0,
        rangeLabel: label,
        rangeShort: rangeShortFor(subject, picked, examType),
        score: 0,
        totalQ: 0
      },
      sections: [],
      pages: [],
      answer: { height: 0, pages: 1 },
      totalQ: 0,
      score: 0
    };
  }
  function rangeShortFor(subject, picked, examType) {
    return subject === 'zh' ? zhRangeShort(picked, examType) : mathRangeShort(picked, examType);
  }

  /* ================================================================== *
   * 道法 / 科学：概念题库出卷
   * 题库在 data/quiz-mor.js / data/quiz-sci.js（window.QUIZ_MOR / QUIZ_SCI）：
   * 教材id → 单元下标 → { fill, judge, choose }。题目自拟、单空唯一答案，
   * 结构门在 tools/test/quiz.test.js。出卷复用数学的排版 / 配分 machinery：
   * 填一填走 'fill' 渲染（带拼音）、判断对错走新 'judge' 渲染、
   * 选一选走 'choose' 渲染；planPoints 按题库存量封顶（maxCount）再把
   * 总分正好配到 100。题库没铺的范围出空卷、UI 给提示。
   * ================================================================== */

  /* 题库注册表：浏览器里由 data/quiz-*.js 挂 window；node 测试用 setQuizBank 注入 */
  var QUIZ_OVERRIDE = {};
  function setQuizBank(subject, bank) { QUIZ_OVERRIDE[subject] = bank || {}; }
  function quizBankFor(subject) {
    if (QUIZ_OVERRIDE[subject]) return QUIZ_OVERRIDE[subject];
    if (subject === 'mor') return global.QUIZ_MOR || {};
    if (subject === 'sci') return global.QUIZ_SCI || {};
    if (subject === 'zh') return global.QUIZ_ZH || {};
    return {};
  }

  var QUIZ_SECTIONS = [
    { key: 'fill', title: '填一填', cols: 1, rowH: 12.5, ansCols: 2 },
    { key: 'judge', title: '判断对错', cols: 1, rowH: 11, ansCols: 4 },
    { key: 'choose', title: '选一选', cols: 1, rowH: 17.5, ansCols: 2 }
  ];
  var QUIZ_TYPES = ['fill', 'judge', 'choose'];

  /* 某书某单元某题型的题目列表（题库没铺 = 空数组） */
  function quizUnitQuestions(subject, book, idx, type) {
    var bank = quizBankFor(subject);
    var entry = bank[book && book.id];
    var bucket = entry && entry[String(idx)];
    var list = (bucket && bucket[type]) || [];
    return Array.isArray(list) ? list : [];
  }
  function quizUnitHasQuestions(subject, book, idx) {
    for (var i = 0; i < QUIZ_TYPES.length; i++) {
      if (quizUnitQuestions(subject, book, idx, QUIZ_TYPES[i]).length) return true;
    }
    return false;
  }

  /* 单元范围的题池：跨单元合并、按题面去重（期中 / 期末防止同题出两遍） */
  function quizPools(subject, book, picked) {
    var pools = { fill: [], judge: [], choose: [] };
    var seen = { fill: {}, judge: {}, choose: {} };
    (picked || []).forEach(function (p) {
      QUIZ_TYPES.forEach(function (type) {
        var list = quizUnitQuestions(subject, book, p.idx, type);
        for (var i = 0; i < list.length; i++) {
          var q = list[i];
          if (!q) continue;
          var key = type === 'choose' ? String(q.q || '') : String(q.text || '');
          if (!key || seen[type][key]) continue;
          seen[type][key] = 1;
          pools[type].push(q);
        }
      });
    });
    return pools;
  }

  /* 题库里有题的大题才上卷；题量以题库存量为上限（maxCount） */
  function quizActiveList(level, pools) {
    var out = [];
    var qc = level.quizCounts || [6, 8, 4];
    var qp = level.quizPts || [6, 4, 8];
    QUIZ_SECTIONS.forEach(function (def, i) {
      var pool = (pools && pools[def.key]) || [];
      if (!pool.length) return;
      out.push({
        key: def.key, def: def,
        baseCount: qc[i], basePts: qp[i],
        maxCount: pool.length
      });
    });
    return out;
  }

  function makeQuizFillItems(pool, count, rnd) {
    var list = pool.length > count ? shuffled(pool, rnd) : pool.slice();
    var items = [];
    for (var i = 0; i < count && i < list.length; i++) {
      items.push({ n: i + 1, text: list[i].text, ans: list[i].ans });
    }
    return items;
  }
  function makeQuizJudgeItems(pool, count, rnd) {
    var list = pool.length > count ? shuffled(pool, rnd) : pool.slice();
    var items = [];
    for (var i = 0; i < count && i < list.length; i++) {
      items.push({ n: i + 1, text: list[i].text, ans: !!list[i].ans });
    }
    return items;
  }
  function makeQuizChooseItems(pool, count, rnd) {
    var list = pool.length > count ? shuffled(pool, rnd) : pool.slice();
    var items = [];
    for (var i = 0; i < count && i < list.length; i++) {
      var q = list[i];
      var opts = (q.opts || []).map(function (text, idx) {
        return { text: text, ok: idx === q.ans, letter: '' };
      });
      shuffleInPlace(opts, rnd);
      var correct = null;
      opts.forEach(function (o, j) {
        o.letter = LETTERS.charAt(j);
        if (o.ok) correct = o;
      });
      items.push({
        n: i + 1, q: q.q, opts: opts,
        ansLetter: correct ? correct.letter : 'A',
        ansText: correct ? correct.text : ((q.opts || [])[q.ans] || '')
      });
    }
    return items;
  }

  function buildQuizPaper(subject, book, opts) {
    opts = opts || {};
    var level = LEVEL_MAP[opts.level] || LEVEL_MAP.standard;
    var examType = (opts.examType === 'mid' || opts.examType === 'final') ? opts.examType : 'unit';
    var picked = pickMathUnits(book, examType, opts.unitIndex);
    var pools = quizPools(subject, book, picked);
    var seed = normSeed(opts.seed);

    var activeList = quizActiveList(level, pools);
    if (!activeList.length) {
      return emptyPaper(subject, book, examType, level, seed, picked, opts);
    }

    var plan = planPoints(activeList, level);
    var rnd = makeRnd(seed);

    var secs = activeList.map(function (a, j) {
      var def = a.def;
      var p = plan[j];
      return {
        key: def.key, no: CN_NO.charAt(j), title: def.title,
        cols: def.cols, rowH: def.rowH, ansCols: def.ansCols,
        count: p.count, pts: p.pts, total: p.total,
        items: [], right: null
      };
    });

    secs.forEach(function (sec) {
      var pool = pools[sec.key] || [];
      if (sec.key === 'fill') sec.items = makeQuizFillItems(pool, sec.count, rnd);
      else if (sec.key === 'judge') sec.items = makeQuizJudgeItems(pool, sec.count, rnd);
      else if (sec.key === 'choose') sec.items = makeQuizChooseItems(pool, sec.count, rnd);
    });

    var totalQ = 0, score = 0;
    secs.forEach(function (sec) { totalQ += sec.items.length; score += sec.total; });

    return {
      meta: {
        subject: subject,
        examType: examType,
        examName: EXAM_NAME[examType],
        levelId: level.id,
        levelName: level.name,
        seed: seed,
        withAnswers: !!opts.answers,
        bookId: (book && book.id) || '',
        bookName: (book && book.name) || '教材',
        unitCount: picked.length,
        poolCount: pools.fill.length + pools.judge.length + pools.choose.length,
        rangeLabel: mathRangeLabel(picked, examType),
        rangeShort: mathRangeShort(picked, examType),
        score: score,
        totalQ: totalQ
      },
      sections: secs,
      pages: layoutPages(secs),
      answer: { height: answerHeight(secs), pages: 1 },
      totalQ: totalQ,
      score: score
    };
  }

  function buildExamPaper(subject, book, opts) {
    if (subject === 'zh') return buildZhPaper(book, opts);
    if (subject === 'math') return buildMathPaper(book, opts);
    if (subject === 'mor' || subject === 'sci') return buildQuizPaper(subject, book, opts);
    return buildPaper(book, opts);
  }

  /* ------------------------------------------------------------------ *
   * 排版（mm）：第一页有卷头；放不下就换页；答案页单独算高度
   * ------------------------------------------------------------------ */
  function sectionRows(sec) {
    if (sec.rowHeights && sec.rowHeights.length) return sec.rowHeights.length;
    return sec.cols === 1 ? sec.items.length : Math.ceil(sec.items.length / sec.cols);
  }
  function sectionHeight(sec) {
    var body = 0, i;
    if (sec.rowHeights && sec.rowHeights.length) {
      for (i = 0; i < sec.rowHeights.length; i++) body += sec.rowHeights[i];
    } else {
      body = sectionRows(sec) * sec.rowH;
    }
    return SEC_HEAD_H + body + SEC_GAP;
  }

  function layoutPages(sections) {
    var pages = [], cur = { no: 1, height: HEAD_H, secs: [] };
    sections.forEach(function (sec, idx) {
      var h = sectionHeight(sec);
      if (cur.secs.length && cur.height + h > PAGE_BUDGET) {
        pages.push(cur);
        cur = { no: pages.length + 1, height: 0, secs: [] };
      }
      cur.secs.push(idx);
      cur.height += h;
    });
    if (cur.secs.length) pages.push(cur);
    pages.forEach(function (p) { p.height = round1(p.height); });
    return pages;
  }

  function answerHeight(sections) {
    var h = ANS_HEAD_H;
    sections.forEach(function (sec) {
      var rows = Math.ceil(sec.items.length / sec.ansCols);
      h += ANS_SEC_HEAD_H + rows * ANS_ROW_H + SEC_GAP;
    });
    return round1(h);
  }

  /* ------------------------------------------------------------------ *
   * 自定义题库（kt.bank.v1）→ 教材形态
   * 只读本机 localStorage；字段不认识、JSON 坏了都当没有题库，静默回退。
   * ------------------------------------------------------------------ */
  function bankStorage() {
    try { return global.localStorage || null; } catch (e) { return null; }
  }

  function bankHasKind(key) {
    return Object.prototype.hasOwnProperty.call(KIND_NAME, key);
  }

  function bankPinyin(ch, pinyinMap) {
    var P = pinyinMap || (global && global.PINYIN);
    if (!P) return '';
    var v = P[ch];
    return Array.isArray(v) ? (v[0] || '') : (v || '');
  }

  function readBankPacks(storage) {
    if (!storage || typeof storage.getItem !== 'function') return [];
    var raw;
    try {
      raw = storage.getItem(BANK_KEY);
    } catch (e) {
      return [];
    }
    if (!raw) return [];

    var data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      return [];
    }

    var list = [];
    if (data && Array.isArray(data.packs)) list = data.packs;
    else if (Array.isArray(data)) list = data;
    else return [];

    var out = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p || typeof p !== 'object') continue;
      if (p.format !== 'kid-toolbox-bank' || p.version !== 1) continue;
      if (p.subject !== 'en' && p.subject !== 'zh' && p.subject !== 'math') continue;
      if (!Array.isArray(p.units) || !p.units.length) continue;
      out.push(p);
    }
    return out;
  }

  function bankBookFromPack(pack, index, pinyinMap) {
    if (!pack || !Array.isArray(pack.units)) return null;

    var name = String(pack.name || '').replace(/\s+/g, ' ').trim();
    if (!name) return null;

    var units = [];
    for (var i = 0; i < pack.units.length; i++) {
      var u = pack.units[i];
      if (!u || typeof u !== 'object') continue;
      var uname = String(u.name || '').replace(/\s+/g, ' ').trim() ||
        ('第 ' + (i + 1) + ' 个单元');

      if (pack.subject === 'en') {
        var words = [];
        var rawWords = Array.isArray(u.words) ? u.words : [];
        for (var j = 0; j < rawWords.length; j++) {
          var w = rawWords[j];
          if (!w || typeof w !== 'object') continue;
          var word = String(w.w || '').replace(/\s+/g, ' ').trim();
          var zh = String(w.zh || '').replace(/\s+/g, ' ').trim();
          /* 英语卷按中文出题；没有中文意思的词只能跳过 */
          if (!word || !zh) continue;
          var wordItem = { w: word, zh: zh, key: word.toLowerCase(), bank: 1 };
          var ipa = String(w.ipa || '').trim();
          if (ipa) wordItem.ipa = ipa;
          words.push(wordItem);
        }
        if (words.length) units.push({ name: uname, words: words, bank: 1 });
      } else if (pack.subject === 'zh') {
        var chars = [];
        var rawChars = Array.isArray(u.chars) ? u.chars : [];
        for (var k = 0; k < rawChars.length; k++) {
          var c = rawChars[k];
          if (!c || typeof c !== 'object') continue;
          var ch = String(c.c || '').trim();
          if (!/^[\u4e00-\u9fa5]$/.test(ch)) continue;
          var py = String(c.py || '').trim() || bankPinyin(ch, pinyinMap);
          /* 语文卷的五个大题都依赖拼音；查不到就跳过这个字 */
          if (!py) continue;
          var wordList = [];
          if (Array.isArray(c.words)) {
            for (var m = 0; m < c.words.length; m++) {
              if (typeof c.words[m] === 'string') {
                var one = c.words[m].trim();
                if (one) wordList.push(one);
              }
            }
          }
          if (!wordList.length) wordList.push(ch);
          chars.push({ c: ch, py: py, words: wordList });
        }
        if (chars.length) units.push({ name: uname, chars: chars, bank: 1 });
      } else {
        var kinds = [];
        var rawKinds = Array.isArray(u.kinds) ? u.kinds : [];
        for (var n = 0; n < rawKinds.length; n++) {
          var kind = rawKinds[n];
          if (typeof kind === 'string' && bankHasKind(kind) && kinds.indexOf(kind) < 0) {
            kinds.push(kind);
          }
        }
        if (kinds.length) units.push({ name: uname, kinds: kinds, bank: 1 });
      }
    }

    if (!units.length) return null;

    var pid = (pack.id !== undefined && pack.id !== null && String(pack.id)) ||
      ('p' + index + '-' + hashStr(name));
    return {
      id: BANK_BOOK_PREFIX + pid,
      name: name,
      bank: 1,
      units: units
    };
  }

  function bankBooks(subject, storage, pinyinMap) {
    var packs = readBankPacks(storage || bankStorage());
    var out = [];
    var seenId = {};
    for (var i = 0; i < packs.length; i++) {
      if (packs[i].subject !== subject) continue;
      var book = bankBookFromPack(packs[i], i, pinyinMap);
      if (!book) continue;
      var id = book.id;
      var n = 2;
      while (seenId[id]) {
        id = book.id + ':' + n;
        n++;
      }
      book.id = id;
      seenId[id] = 1;
      out.push(book);
    }
    return out;
  }

  /* ------------------------------------------------------------------ *
   * node：只导出纯逻辑，不碰 DOM
   * ------------------------------------------------------------------ */
  if (typeof document === 'undefined') {
    if (typeof module === 'object' && module && module.exports) {
      module.exports = {
        PAGE_W: PAGE_W,
        PAGE_H: PAGE_H,
        PAGE_BUDGET: PAGE_BUDGET,
        FOOT_H: FOOT_H,
        HEAD_H: HEAD_H,
        ANS_HEAD_H: ANS_HEAD_H,
        LEVELS: LEVELS,
        LEVEL_MAP: LEVEL_MAP,
        SECTIONS: SECTIONS,
        SCENE_SECTIONS: SCENE_SECTIONS,
        SCENE_MIN: SCENE_MIN,
        SCENE_ICON_MM: SCENE_ICON_MM,
        SCENE_BLANK: SCENE_BLANK,
        ZH_SECTIONS: ZH_SECTIONS,
        MATH_SECTIONS: MATH_SECTIONS,
        KIND_NAME: KIND_NAME,
        EXAM_NAME: EXAM_NAME,
        SUBJECT_META: SUBJECT_META,
        BANK_KEY: BANK_KEY,
        readBankPacks: readBankPacks,
        bankBookFromPack: bankBookFromPack,
        bankBooks: bankBooks,
        makeRnd: makeRnd,
        ri: ri,
        maskWord: maskWord,
        scramble: scramble,
        normalizeWord: normalizeWord,
        buildPool: buildPool,
        sceneAPI: sceneAPI,
        sceneIconOf: sceneIconOf,
        sceneUniqueWords: sceneUniqueWords,
        sceneIconCount: sceneIconCount,
        sceneEnabled: sceneEnabled,
        sceneSentence: sceneSentence,
        sceneSentenceTemplate: sceneSentenceTemplate,
        sceneIsPlural: sceneIsPlural,
        buildScenePick: buildScenePick,
        buildSceneFill: buildSceneFill,
        pickUnits: pickUnits,
        buildPaper: buildPaper,
        allUnits: allUnits,
        writableUnits: writableUnits,
        pickZhUnits: pickZhUnits,
        zhPool: zhPool,
        ZH_WORD_KEY: ZH_WORD_KEY,
        ZH_WORD_MIN: ZH_WORD_MIN,
        RW_SECTIONS: RW_SECTIONS,
        RW_MIN_WORDS: RW_MIN_WORDS,
        unitHasRw: unitHasRw,
        rwUnits: rwUnits,
        zhRwPool: zhRwPool,
        zhRwLessonCount: zhRwLessonCount,
        zhRwFillable: zhRwFillable,
        zhRwRangeLabel: zhRwRangeLabel,
        drawRwWords: drawRwWords,
        buildZhRwPaper: buildZhRwPaper,
        zhRadicalTable: zhRadicalTable,
        zhPlusBank: zhPlusBank,
        zhRadicalCandidates: zhRadicalCandidates,
        drawRadicalChars: drawRadicalChars,
        drawPlusItems: drawPlusItems,
        zhWordBank: zhWordBank,
        buildZhWordPyItems: buildZhWordPyItems,
        drawChars: drawChars,
        buildZhPaper: buildZhPaper,
        pickMathUnits: pickMathUnits,
        kindsOf: kindsOf,
        mathActive: mathActive,
        mathActiveList: mathActiveList,
        mathBaseFor: mathBaseFor,
        isCalcKind: isCalcKind,
        isAddSubKind: isAddSubKind,
        KIND_NAME: KIND_NAME,
        FILL_KINDS: FILL_KINDS,
        CHOOSE_KINDS: CHOOSE_KINDS,
        CHOOSE_BANK: CHOOSE_BANK,
        FILL_GENS: FILL_GENS,
        FILL_LIBS: FILL_LIBS,
        WORD_TMPL: WORD_TMPL,
        genCalc: genCalc,
        makeCalcItems: makeCalcItems,
        makeCmpItems: makeCmpItems,
        genFill: genFill,
        makeFillItems: makeFillItems,
        makeChainItems: makeChainItems,
        makeWordItems: makeWordItems,
        makeChooseItems: makeChooseItems,
        fmtDec: fmtDec,
        fmtFrac: fmtFrac,
        genChainMax: genChainMax,
        genChainMD: genChainMD,
        genMixOp: genMixOp,
        genFracCalc: genFracCalc,
        PIC_ICONS: PIC_ICONS,
        PIC_ICON_CN: PIC_ICON_CN,
        PIC_COUNT: PIC_COUNT,
        PIC_PTS: PIC_PTS,
        EQ_COUNT: EQ_COUNT,
        EQ_PTS: EQ_PTS,
        figItemHeight: figItemHeight,
        figureRowHeights: figureRowHeights,
        makePicItems: makePicItems,
        makeEqItems: makeEqItems,
        planPoints: planPoints,
        fallbackPlan: fallbackPlan,
        buildMathPaper: buildMathPaper,
        buildExamPaper: buildExamPaper,
        QUIZ_SECTIONS: QUIZ_SECTIONS,
        QUIZ_TYPES: QUIZ_TYPES,
        buildQuizPaper: buildQuizPaper,
        quizBankFor: quizBankFor,
        setQuizBank: setQuizBank,
        quizUnitQuestions: quizUnitQuestions,
        quizUnitHasQuestions: quizUnitHasQuestions,
        quizPools: quizPools,
        quizActiveList: quizActiveList,
        makeQuizFillItems: makeQuizFillItems,
        makeQuizJudgeItems: makeQuizJudgeItems,
        makeQuizChooseItems: makeQuizChooseItems,
        sectionRows: sectionRows,
        sectionHeight: sectionHeight,
        layoutPages: layoutPages,
        answerHeight: answerHeight
      };
    }
    return;
  }

  /* ================================================================== *
   * 下面是浏览器部分：控件、预览、打印
   * ================================================================== */

  var cfg = { subject: 'en', examType: 'unit', bookId: '', unitIndex: 0, grade: 1, term: '上', level: 'standard', answers: 1, seed: 0 };
  var booksBySubject = { en: [], zh: [], math: [], mor: [], sci: [] };
  var paper = null;

  function $(sel) { return document.querySelector(sel); }
  /* ===== 中文注音（ruby） ===== */
function pyOf(ch) {
  var P = window.PINYIN;
  if (!P) return '';
  var v = P[ch];
  return Array.isArray(v) ? (v[0] || '') : (v || '');
}
function appendZh(parent, text) {
  String(text == null ? '' : text).split('').forEach(function (ch) {
    if (!/[\u4e00-\u9fa5]/.test(ch)) { parent.appendChild(document.createTextNode(ch)); return; }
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
function zhSpan(cls, text) {
  var sp = document.createElement('span');
  sp.className = cls;
  return appendZh(sp, text);
}

/* 中文太长时降一档字号，避免出现省略号 */
function markZh(el, text) {
  if (String(text || '').replace(/[（）]/g, '').length > 6) el.classList.add('long');
  return el;
}

function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function subjectMeta(id) { return SUBJECT_META[id] || SUBJECT_META.en; }
  function currentBooks() { return booksBySubject[cfg.subject] || []; }
  function newSeed() { return (Math.floor(Math.random() * 999999) + 1) >>> 0; }

  function findBook(id) {
    var bs = currentBooks();
    for (var i = 0; i < bs.length; i++) if (bs[i].id === id) return bs[i];
    return null;
  }
  function currentBook() { return findBook(cfg.bookId) || currentBooks()[0] || null; }

  /* ---------------- 年级 / 学期 ----------------
     老教材没有 grade/term 时按 1 / 上 处理；题库（bank）不参与过滤，
     保持原来「我的题库」随时可选。
     年级覆盖 1~9：语文初中册（7~9 年级读读写写卷）以前会被 clamp 到
     一年级下拉里，现已按真实年级归位。 */
  var GRADE_NAMES = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级',
    '七年级', '八年级', '九年级'];
  var TERMS = ['上', '下'];
  var TERM_NAMES = { '上': '上册', '下': '下册' };

  function gradeOf(book) {
    var g = parseInt(book && book.grade, 10);
    return (g >= 1 && g <= 9) ? g : 1;
  }
  function termOf(book) {
    return String((book && book.term) || '').charAt(0) === '下' ? '下' : '上';
  }
  function gradeName(g) { return GRADE_NAMES[g] || (g + ' 年级'); }
  function termName(t) { return TERM_NAMES[t] || (t + '册'); }

  function scopeGrades() {
    var seen = {}, out = [];
    currentBooks().forEach(function (b) {
      if (!b || b.bank) return;
      var g = gradeOf(b);
      if (!seen[g]) { seen[g] = 1; out.push(g); }
    });
    out.sort(function (a, b) { return a - b; });
    return out.length ? out : [1];
  }
  function scopeTerms(grade) {
    var seen = {}, out = [];
    currentBooks().forEach(function (b) {
      if (!b || b.bank) return;
      if (gradeOf(b) !== grade) return;
      var t = termOf(b);
      if (!seen[t]) { seen[t] = 1; out.push(t); }
    });
    out.sort(function (a, b) { return TERMS.indexOf(a) - TERMS.indexOf(b); });
    return out.length ? out : ['上'];
  }
  function booksInScope() {
    var out = [];
    currentBooks().forEach(function (b) {
      if (!b) return;
      if (b.bank || (gradeOf(b) === cfg.grade && termOf(b) === cfg.term)) out.push(b);
    });
    return out;
  }

  function fillGradeOptions() {
    var sel = $('#tbGrade');
    var gs = scopeGrades();
    clear(sel);
    gs.forEach(function (g) {
      var o = document.createElement('option');
      o.value = String(g);
      o.textContent = gradeName(g);
      sel.appendChild(o);
    });
    if (gs.indexOf(cfg.grade) < 0) cfg.grade = gs[0];
    sel.value = String(cfg.grade);
    sel.disabled = gs.length < 1;   /* 只有一档也显示，以后加书自动松开 */
  }

  function fillTermOptions() {
    var sel = $('#tbTerm');
    var ts = scopeTerms(cfg.grade);
    clear(sel);
    ts.forEach(function (t) {
      var o = document.createElement('option');
      o.value = t;
      o.textContent = termName(t);
      sel.appendChild(o);
    });
    if (ts.indexOf(cfg.term) < 0) cfg.term = ts[0];
    sel.value = cfg.term;
    sel.disabled = ts.length < 1;
  }

  /* 正式教材在前，自定义题库追加在后；顺序跟着 bank/ 列表（导入时间）。
     道法 / 科学没有自定义题库（bank 只收 en / zh / math），只有正式教材。 */
  function refreshBankBooks() {
    booksBySubject = {
      en: (global.TEXTBOOKS || []).slice().concat(bankBooks('en')),
      zh: (global.TEXTBOOKS_ZH || []).slice().concat(bankBooks('zh')),
      math: (global.TEXTBOOKS_MATH || []).slice().concat(bankBooks('math')),
      mor: (global.TEXTBOOKS_MOR || []).slice(),
      sci: (global.TEXTBOOKS_SCI || []).slice()
    };
  }

  /* 另一个标签页导入 / 删除题库后，下拉和试卷跟着变；题库没选就保持原教材 */
  function onBankStorage(event) {
    if (event && event.key && event.key !== BANK_KEY) return;
    refreshBankBooks();
    fillGradeOptions();
    fillTermOptions();
    fillBooks();
    fillUnits();
    onChange();
  }

  /* ---------------- URL ---------------- */
  function readURL() {
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    if (!q) return;

    var v = q.get('subject');
    if (v === 'en' || v === 'zh' || v === 'math' || v === 'mor' || v === 'sci') cfg.subject = v;

    v = q.get('exam');
    if (v === 'unit' || v === 'mid' || v === 'final') cfg.examType = v;

    v = q.get('book');
    if (v && findBook(v)) cfg.bookId = v;

    var hasGrade = false, hasTerm = false;
    v = q.get('grade');
    var g = parseInt(v, 10);
    if (g >= 1 && g <= 9) { cfg.grade = g; hasGrade = true; }
    v = q.get('term');
    var t = String(v || '').charAt(0);
    if (t === '上' || t === '下') { cfg.term = t; hasTerm = true; }
    /* 旧链接没有 grade/term：落到所选书自己的年级/学期 */
    var bk = findBook(cfg.bookId);
    if (bk) {
      if (!hasGrade) cfg.grade = gradeOf(bk);
      if (!hasTerm) cfg.term = termOf(bk);
    }

    v = q.get('level');
    if (v && LEVEL_MAP[v]) cfg.level = v;

    v = q.get('answers');
    if (v === '0' || v === '1') cfg.answers = v === '1' ? 1 : 0;

    v = q.get('unit');
    var u = parseInt(v, 10);
    if (!isNaN(u) && u >= 1) cfg.unitIndex = u - 1;

    v = q.get('seed');
    var s = parseInt(v, 10);
    if (!isNaN(s) && s > 0) cfg.seed = s >>> 0;
  }

  function writeURL() {
    var qs = 'subject=' + cfg.subject +
      '&exam=' + cfg.examType +
      '&grade=' + cfg.grade +
      '&term=' + encodeURIComponent(cfg.term) +
      '&book=' + encodeURIComponent(cfg.bookId) +
      '&unit=' + (cfg.unitIndex + 1) +
      '&level=' + cfg.level +
      '&answers=' + (cfg.answers ? 1 : 0) +
      '&seed=' + cfg.seed;
    try {
      history.replaceState(null, '', location.pathname + '?' + qs);
    } catch (e) { /* file:// 下个别浏览器不让改地址栏，工具照常能用 */ }
  }

  /* ---------------- 下拉与提示 ---------------- */
  function fillBooks() {
    var sel = $('#tbBook');
    clear(sel);
    var bs = booksInScope();
    var bankCount = 0;
    bs.forEach(function (b) { if (b && b.bank) bankCount++; });

    var groups = {}, order = [];
    bs.forEach(function (b) {
      var g = (b && b.bank) ? '我的题库' : (b.group || '教材');
      if (!groups[g]) { groups[g] = []; order.push(g); }
      groups[g].push(b);
    });
    order.forEach(function (g) {
      var wrap = document.createElement('optgroup');
      wrap.label = g;
      groups[g].forEach(function (b) {
        var o = document.createElement('option');
        o.value = b.id;
        if (b && b.bank) {
          o.textContent = bankCount > 1 ? '我的题库 · ' + (b.name || '未命名') : '我的题库';
        } else {
          o.textContent = b.name || b.id;
        }
        wrap.appendChild(o);
      });
      sel.appendChild(wrap);
    });
    var keep = false;
    bs.forEach(function (b) { if (b && b.id === cfg.bookId) keep = true; });
    if (!keep) cfg.bookId = bs.length ? bs[0].id : '';
    sel.value = cfg.bookId;
  }

  function unitSelectable(u) {
    /* 初中册单元没有写字表，但有「读读写写」词条也能出卷；
       数学单元没有 kinds（纯实践/观察单元）出不了笔头卷，下拉里禁选；
       道法 / 科学单元在题库（data/quiz-*.js）里没铺题目的禁选 */
    if (cfg.subject === 'math') return ((u && u.kinds) || []).length > 0;
    if (cfg.subject === 'mor' || cfg.subject === 'sci') {
      var qb = currentBook();
      if (!qb) return false;
      var qi = (qb.units || []).indexOf(u);
      return qi >= 0 && quizUnitHasQuestions(cfg.subject, qb, qi);
    }
    return cfg.subject !== 'zh' || unitHasChars(u) || unitHasRw(u);
  }

  function fillUnits() {
    var book = currentBook();
    var units = (book && book.units) || [];
    var isBank = !!(book && book.bank);
    var sel = $('#tbUnit');
    clear(sel);

    units.forEach(function (u, i) {
      var o = document.createElement('option');
      o.value = String(i);
      if (isBank) {
        /* 自定义题库的单元直接显示自己起的名字，不套「Unit N」 */
        o.textContent = (u && u.name ? u.name : ('第 ' + (i + 1) + ' 个单元'));
      } else if (cfg.subject === 'en') {
        o.textContent = 'Unit ' + (u && u.no != null ? u.no : i + 1) +
          (u && (u.title || u.name) ? '\u3000' + (u.title || u.name) : '');
      } else {
        var zhRwUnit = cfg.subject === 'zh' && !unitHasChars(u) && unitHasRw(u);
        var mathEmpty = cfg.subject === 'math' && !((u && u.kinds) || []).length;
        var quizEmpty = (cfg.subject === 'mor' || cfg.subject === 'sci') &&
          !quizUnitHasQuestions(cfg.subject, book, i);
        o.textContent = (u && u.name ? u.name : ('第 ' + (i + 1) + ' 单元')) +
          (cfg.subject === 'zh' && !unitHasChars(u)
            ? (zhRwUnit ? '（读读写写）' : '（拼音单元 · 没有写字）')
            : (mathEmpty ? '（实践单元 · 不出笔头题）'
              : (quizEmpty ? '（题库未铺 · 不能出卷）' : '')));
        if (cfg.subject === 'zh' && !unitHasChars(u) && !unitHasRw(u)) o.disabled = true;
        if (mathEmpty) o.disabled = true;
        if (quizEmpty) o.disabled = true;
      }
      sel.appendChild(o);
    });

    if (!units.length) { cfg.unitIndex = 0; return; }
    if (cfg.unitIndex >= units.length) cfg.unitIndex = 0;
    if (cfg.unitIndex < 0) cfg.unitIndex = 0;
    if (!unitSelectable(units[cfg.unitIndex])) {
      for (var i = 0; i < units.length; i++) {
        if (unitSelectable(units[i])) { cfg.unitIndex = i; break; }
      }
    }
    sel.value = String(cfg.unitIndex);
    sel.disabled = cfg.examType !== 'unit';
  }

  function updateHints() {
    var book = currentBook();
    var lv = LEVEL_MAP[cfg.level] || LEVEL_MAP.standard;
    var range = $('#unitRange');
    var cover = $('#coverHint');
    var isBank = !!(book && book.bank);
    var bankNote = isBank ? '（来自「我的题库」，只在本机）' : '';
    /* 初中册「读读写写卷」的提示数据（chars 池为空但 rw 词条存在时非 null） */
    var zrwInfo = null;

    if (cfg.subject === 'en') {
      var picked = pickUnits(book, cfg.examType, cfg.unitIndex);
      var pool = buildPool(picked);
      var iconN = sceneIconCount(pool);
      range.textContent = '范围：' + rangeLabel(picked, cfg.examType) +
        (cfg.examType === 'unit'
          ? '（单元测试只考这一单元）'
          : '（' + (cfg.examType === 'mid' ? '期中' : '期末') + '范围，单元选择已锁定）');
      cover.textContent = '本次覆盖 ' + pool.length + ' 个词、' + picked.length + ' 个单元' +
        (iconN >= SCENE_MIN
          ? '（' + iconN + ' 个图标可用，第四、五大题出看图题）'
          : '') +
        bankNote + '。';
    } else if (cfg.subject === 'zh') {
      var zp = pickZhUnits(book, cfg.examType, cfg.unitIndex);
      var zpool = zhPool(zp);
      var totalUnits = ((book && book.units) || []).length;
      var writableCount = writableUnits(book).length;
      var zrw = zpool.length ? [] : zhRwPool(zp);
      if (zrw.length) {
        /* 初中册「读读写写卷」：范围提示和覆盖提示都按词条 / 课数说 */
        var zfillN = zrw.filter(zhRwFillable).length;
        zrwInfo = { n: zrw.length, fillN: zfillN, lessons: zhRwLessonCount(zrw) };
        range.textContent = '范围：' + zhRwRangeLabel(zp, cfg.examType) +
          (cfg.examType === 'unit'
            ? '（单元测试只考这一单元的读读写写）'
            : '（' + (cfg.examType === 'mid' ? '期中' : '期末') + '范围，单元选择已锁定）');
        cover.textContent = '本次覆盖 ' + zrw.length + ' 个读读写写词条、' +
          zrwInfo.lessons + ' 课（读读写写卷：看拼音写词语 / 选正确读音' +
          (zfillN ? ' / 补全词语' : '') + '）' + bankNote + '。';
      } else {
        range.textContent = '范围：' + zhRangeLabel(zp, cfg.examType) +
          (cfg.examType === 'unit'
            ? '（单元测试只考这一单元的写字）'
            : '（' + (cfg.examType === 'mid' ? '期中' : '期末') + '范围，单元选择已锁定）');
        var zext = quizPools('zh', book, zp);
        cover.textContent = '本次覆盖 ' + zpool.length + ' 个会写字、' + zp.length + ' 个写字单元' +
          '（偏旁数据覆盖 ' + zhRadicalCandidates(zpool).length + ' 字）' +
          (zext.fill.length || zext.choose.length
            ? '（单元题库拓展：填一填 ' + zext.fill.length + ' 题、选一选 ' + zext.choose.length + ' 题）'
            : '') +
          (totalUnits > writableCount ? '（已跳过 ' + (totalUnits - writableCount) + ' 个拼音单元）' : '') +
          bankNote + '。';
      }
    } else if (cfg.subject === 'math') {
      var mp = pickMathUnits(book, cfg.examType, cfg.unitIndex);
      var kinds = kindsOf(mp);
      var mlist = mathActiveList(lv, kinds);
      var titles = mlist.map(function (a) { return a.def.title; });
      range.textContent = '范围：' + mathRangeLabel(mp, cfg.examType) +
        (cfg.examType === 'unit'
          ? '（单元测试只考这一单元）'
          : '（' + (cfg.examType === 'mid' ? '期中' : '期末') + '范围，单元选择已锁定）');
      cover.textContent = '本次覆盖 ' + mp.length + ' 个单元 · 题型：' +
        (titles.length ? titles.join('、') : '无（这个范围的 kinds 里没有可出的题）') +
        bankNote + '。';
    } else {
      /* 道法 / 科学：题池按单元题库算 */
      var qp = pickMathUnits(book, cfg.examType, cfg.unitIndex);
      var pools = quizPools(cfg.subject, book, qp);
      range.textContent = '范围：' + mathRangeLabel(qp, cfg.examType) +
        (cfg.examType === 'unit'
          ? '（单元测试只考这一单元）'
          : '（' + (cfg.examType === 'mid' ? '期中' : '期末') + '范围，单元选择已锁定）');
      cover.textContent = '本次覆盖 ' + qp.length + ' 个单元 · 题库存量：填一填 ' +
        pools.fill.length + ' 题、判断对错 ' + pools.judge.length + ' 题、选一选 ' +
        pools.choose.length + ' 题' + bankNote + '。';
    }

    var lh;
    if (cfg.subject === 'math') {
      var activeList = mathActiveList(lv, kinds);
      var plan = activeList.length ? planPoints(activeList, lv) : [];
      var segs = [];
      activeList.forEach(function (a, j) {
        segs.push(a.def.title + ' ' + plan[j].count + '×' + plan[j].pts + ' 分');
      });
      lh = '本次题量：' + (segs.length ? segs.join('；') : '无') +
        '；总分 100。缺少的题型自动跳过，分值按比例分给其它大题。' + lv.desc + '。';
    } else if (cfg.subject === 'zh' && zrwInfo) {
      /* 读读写写卷：题量按档位封顶词条数，题号顺延 */
      var rwSegs = [];
      RW_SECTIONS.forEach(function (def, i) {
        if (def.key === 'zhrwfill' && !zrwInfo.fillN) return;
        var bankN = def.key === 'zhrwfill' ? zrwInfo.fillN : zrwInfo.n;
        var c = Math.min((lv.zhCounts || [])[i] || 1, bankN);
        rwSegs.push(def.title + ' ' + c + '×' + ((lv.zhPts || [])[i] || 1) + ' 分');
      });
      lh = '读读写写卷（目标题量，按词条数封顶）：' + rwSegs.join('；') + '；总分 100。' +
        '全部题目由本范围「读读写写」词条派生，没有的词条不会编造。';
    } else if (cfg.subject === 'zh') {
      var zsegs = [];
      var zc = lv.zhCounts || [];
      var zp2 = lv.zhPts || [];
      for (var zi = 0; zi < zc.length; zi++) {
        zsegs.push((ZH_HINT_TITLES[zi] || '') + ' ' + zc[zi] + '×' + zp2[zi] + ' 分');
      }
      lh = '语文六大题（目标题量）：' + zsegs.join('；') + '；总分 100。' +
        '偏旁 / 加一笔数据不足时自动减题，分差按比例分给其它大题。' +
        (lv.zhDesc || lv.desc) + '。';
    } else if (cfg.subject === 'mor' || cfg.subject === 'sci') {
      var qactive = quizActiveList(lv, quizPools(cfg.subject, book,
        pickMathUnits(book, cfg.examType, cfg.unitIndex)));
      var qplan = qactive.length ? planPoints(qactive, lv) : [];
      var qsegs = [];
      qactive.forEach(function (a, j) {
        qsegs.push(a.def.title + ' ' + qplan[j].count + '×' + qplan[j].pts + ' 分');
      });
      lh = '本次题量：' + (qsegs.length ? qsegs.join('；') : '无（这个范围还没铺题库）') +
        '；总分 100。题目取自本范围的单元题库；某种题型题目不够时自动少出，' +
        '分差按比例分给其它大题。';
    } else {
      if (sceneEnabled(pool)) {
        var sceneQ = 0;
        lv.sceneCounts.forEach(function (n) { sceneQ += n; });
        lh = '五大题题量 ' + lv.sceneCounts.join(' / ') +
          '；单题分值 ' + lv.scenePts.join(' / ') + ' 分；总分 100。' +
          '本单元图标够用，第四、五大题是看图选单词、看图补句子，共 ' + sceneQ + ' 题。';
      } else {
        lh = '五大题题量 ' + lv.counts.join(' / ') +
          '；单题分值 ' + lv.pts.join(' / ') + ' 分；总分 100。';
        lh += lv.desc + '。';
      }
    }
    $('#levelHint').textContent = lh;

    var eh = $('#examHint');
    if (eh) {
      eh.textContent = cfg.subject === 'en'
        ? '期中＝前一半单元，期末＝全册。单元测试只出所选单元的词。'
        : (cfg.subject === 'zh'
          ? ((!writableUnits(book).length && rwUnits(book).length)
            ? '初中册按「读读写写」出卷：期中＝前一半有词条的单元，期末＝全部有词条的单元。'
            : '期中＝有写字单元的前一半，期末＝全部写字单元；拼音单元不能出卷。')
          : (cfg.subject === 'mor' || cfg.subject === 'sci')
            ? '期中＝前 ' + Math.min(3, ((book && book.units) || []).length) +
              ' 个单元，期末＝全部单元；题目从单元题库抽，没铺题库的单元自动不计入。'
            : '期中＝前 ' + Math.min(3, ((book && book.units) || []).length) +
              ' 个单元，期末＝全部 ' + ((book && book.units) || []).length +
              ' 个单元；没有 kinds 的实践单元自动不计入题型。');
    }
  }

  function syncControls() {
    var i, ns;

    ns = document.querySelectorAll('#subjectSeg button');
    for (i = 0; i < ns.length; i++) {
      var son = ns[i].getAttribute('data-subject') === cfg.subject;
      ns[i].className = son ? 'on' : '';
      ns[i].setAttribute('aria-pressed', son ? 'true' : 'false');
    }
    $('#toolTitle').textContent = subjectMeta(cfg.subject).title;
    $('#toolSub').textContent = cfg.subject === 'en'
      ? '单元 / 期中 / 期末 · 按教材出题'
      : subjectMeta(cfg.subject).name + ' · 单元 / 期中 / 期末 · 按教材出题';
    try {
      document.title = subjectMeta(cfg.subject).title + ' · 单元 / 期中 / 期末（按教材出题）';
    } catch (e) { /* 旧浏览器忽略 */ }

    ns = document.querySelectorAll('#examSeg button');
    for (i = 0; i < ns.length; i++) {
      var on = ns[i].getAttribute('data-exam') === cfg.examType;
      ns[i].className = on ? 'on' : '';
      ns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    ns = document.querySelectorAll('#levelSeg button');
    for (i = 0; i < ns.length; i++) {
      var lon = ns[i].getAttribute('data-level') === cfg.level;
      ns[i].className = lon ? 'on' : '';
      ns[i].setAttribute('aria-pressed', lon ? 'true' : 'false');
    }

    $('#tbGrade').value = String(cfg.grade);
    $('#tbTerm').value = cfg.term;
    $('#tbBook').value = cfg.bookId;
    $('#tbUnit').value = String(cfg.unitIndex);
    $('#tbUnit').disabled = cfg.examType !== 'unit';
    $('#withAnswers').checked = !!cfg.answers;
    $('#seedVal').textContent = String(cfg.seed || '—');
    /* 自定义题库只收英/语/数；道法 / 科学没有「我的题库」入口，藏掉提示 */
    var bh = $('#bankHint');
    if (bh) bh.style.display = (cfg.subject === 'mor' || cfg.subject === 'sci') ? 'none' : '';
    updateHints();
  }

  /* ---------------- 预览 ---------------- */
  function pageHeader(meta) {
    var h = el('header', 'ph');
    var top = el('div', 'ph-top');
    top.appendChild(el('h2', 'ph-title', subjectMeta(cfg.subject).title));
    top.appendChild(el('span', 'ph-tag', meta.examName));
    h.appendChild(top);
    h.appendChild(el('p', 'ph-sub', meta.bookName + ' · ' + meta.rangeLabel +
      ' · 满分 ' + meta.score + ' 分'));
    var line = el('div', 'ph-meta');
    ['学校', '班级', '姓名', '得分'].forEach(function (txt) {
      var s = el('span');
      s.appendChild(document.createTextNode(txt));
      s.appendChild(el('i'));
      line.appendChild(s);
    });
    h.appendChild(line);
    return h;
  }

  function pageFooter(meta, pg, pageCount) {
    var f = el('div', 'pfoot');
    f.appendChild(el('span', '', subjectMeta(cfg.subject).title + ' · ' + meta.examName + ' · ' + meta.rangeShort));
    f.appendChild(el('span', '', '第 ' + pg.no + ' / ' + pageCount + ' 页 · 满分 ' + meta.score + ' 分'));
    return f;
  }

  function figureNode(it) {
    var box = el('span', 'fig');
    var F = global.EXAM_FIGURES;
    if (F && typeof F.figure === 'function' && it.fig) {
      try {
        box.innerHTML = F.figure(it.fig.kind, it.fig.rows, it.fig.opts || {});
      } catch (e) {
        box.appendChild(document.createTextNode('（图）'));
      }
    } else {
      box.appendChild(document.createTextNode('（图）'));
    }
    return box;
  }

  /* 英语看图题的图标：scene-icons.js 返回完整 SVG 字符串。
     图片不写单词，避免把答案暴露在 DOM / 读屏里。 */
  function sceneIconNode(word, mm) {
    var box = el('span', 'fig scene-fig');
    var S = sceneAPI();
    var svg = '';
    if (S && typeof S.iconFor === 'function') {
      try { svg = S.iconFor(word, mm) || ''; } catch (e) { svg = ''; }
    }
    if (svg) box.innerHTML = svg;
    else box.appendChild(document.createTextNode('（图）'));
    return box;
  }

  function scenePickBlock(sec) {
    var grid = el('div', 'items');
    grid.style.gridTemplateColumns = 'repeat(' + sec.cols + ',minmax(0,1fr))';
    sec.items.forEach(function (it) {
      var box = el('div', 'item scene-pick');
      box.style.height = sec.rowH + 'mm';
      box.appendChild(el('span', 'no', it.n + '.'));
      box.appendChild(sceneIconNode(it.w, SCENE_ICON_MM));
      var opts = el('span', 'opts scene-opts');
      it.opts.forEach(function (o) {
        opts.appendChild(el('span', 'opt', o.letter + '. ' + o.text));
      });
      box.appendChild(opts);
      grid.appendChild(box);
    });
    return grid;
  }

  function sceneFillBlock(sec) {
    var grid = el('div', 'items');
    grid.style.gridTemplateColumns = 'minmax(0,1fr)';
    sec.items.forEach(function (it) {
      var box = el('div', 'item scene-fill');
      box.style.height = sec.rowH + 'mm';
      box.appendChild(el('span', 'no', it.n + '.'));
      box.appendChild(sceneIconNode(it.w, SCENE_ICON_MM));
      var sent = el('span', 'scene-sentence');
    String(it.sentence || '').split(SCENE_BLANK).forEach(function (part, idx) {
      if (idx) sent.appendChild(el('i', 'scene-blank'));
      if (part) sent.appendChild(document.createTextNode(part));
    });
    box.appendChild(sent);
      grid.appendChild(box);
    });
    return grid;
  }

  function itemRow(sec, it) {
    var row = el('div', 'item');
    var h = sec.rowH;
    if (sec.rowHeights && sec.rowHeights.length) {
      var ri2 = Math.floor((it.n - 1) / sec.cols);
      if (sec.rowHeights[ri2]) h = sec.rowHeights[ri2];
    }
    row.style.height = h + 'mm';
    row.appendChild(el('span', 'no', it.n + '.'));
    if (sec.key === 'read') {
      row.appendChild(markZh(zhSpan('zh', it.zh), it.zh));
      row.appendChild(el('span', 'line'));
    } else if (sec.key === 'mask') {
      row.className = 'item maskrow';
      row.appendChild(el('span', 'mask', it.mask));
      row.appendChild(markZh(zhSpan('zh', '（' + it.zh + '）'), it.zh));
      row.appendChild(el('span', 'line'));
    } else if (sec.key === 'sort') {
      row.className = 'item sortrow';
      row.appendChild(el('span', 'letters', it.display));
      row.appendChild(el('span', 'eq', '='));
      row.appendChild(el('span', 'line'));
      row.appendChild(zhSpan('zh', '（' + it.zh + '）'));
    } else if (sec.key === 'dict') {
      row.appendChild(el('span', 'line'));
    } else if (sec.key === 'zhread' || sec.key === 'zhwordpy' || sec.key === 'zhrwpy') {
      row.appendChild(el('span', 'py', it.py));
      row.appendChild(el('span', 'line'));
    } else if (sec.key === 'zhsound' || sec.key === 'zhrwsound') {
      /* 读读写写卷的选读音题干是词语：纯文本显示，不加 ruby 注音（会泄答案） */
      row.appendChild(el('span', 'char', it.c || it.w));
      var opts = el('span', 'opts');
      it.opts.forEach(function (o) {
        opts.appendChild(el('span', 'opt', o.letter + '. ' + o.py));
      });
      row.appendChild(opts);
    } else if (sec.key === 'zhrwfill') {
      row.appendChild(el('span', 'char', it.display));
      row.appendChild(el('span', 'py', '（' + it.hintPy + '）'));
    } else if (sec.key === 'zhword') {
      row.appendChild(el('span', 'char', it.c));
      row.appendChild(el('span', 'blank', '（　　　　）'));
      row.appendChild(el('span', 'blank', '（　　　　）'));
    } else if (sec.key === 'zhradical') {
      row.appendChild(el('span', 'char', it.c));
      row.appendChild(el('span', 'blank', '（　　　）'));
    } else if (sec.key === 'zhplus') {
      row.appendChild(el('span', 'char', it.from));
      row.appendChild(el('span', 'eq', '+'));
      row.appendChild(el('span', 'char', it.add));
      row.appendChild(el('span', 'eq', '→'));
      row.appendChild(el('span', 'blank', '（　　　）'));
      row.appendChild(el('span', 'blank', '组词（　　　　）'));
    } else if (sec.key === 'zhdict') {
      row.appendChild(el('span', 'line'));
    } else if (sec.key === 'calc' || sec.key === 'chain') {
      row.appendChild(el('span', 'expr', it.expr));
      row.appendChild(el('span', 'blank', '（　　）'));
    } else if (sec.key === 'cmp') {
      row.appendChild(el('span', 'expr', String(it.a)));
      row.appendChild(el('span', 'circle', ''));
      row.appendChild(el('span', 'expr', String(it.b)));
    } else if (sec.key === 'fill') {
      /* 新模板（plain）不带拼音、可换行；旧模板保持拼音注音 */
      var fsp = it.plain
        ? el('span', 'fill-text plain', it.text)
        : zhSpan('fill-text', it.text);
      if (String(it.text || '').length > 16) fsp.classList.add('long');
      row.appendChild(fsp);
    } else if (sec.key === 'judge') {
      /* 判断对错（道法 / 科学）：陈述句 + 括号里打 √ / ×；题干带拼音注音 */
      var jsp = zhSpan('fill-text', it.text);
      if (String(it.text || '').length > 16) jsp.classList.add('long');
      row.appendChild(jsp);
      row.appendChild(el('span', 'blank', '（　　）'));
    } else if (sec.key === 'word') {
      row.appendChild(el('span', 'fill-text word-text', it.text));
    } else if (sec.key === 'pic' || sec.key === 'eq') {
      row.className = 'item fig-item';
      var body = el('div', 'fig-body');
      body.appendChild(figureNode(it));
      body.appendChild(zhSpan('fig-q', it.q));
      row.appendChild(body);
    }
    return row;
  }

  function chooseBlock(sec) {
    var grid = el('div', 'items');
    grid.style.gridTemplateColumns = 'minmax(0,1fr)';
    sec.items.forEach(function (it) {
      var box = el('div', 'item choose');
      box.style.height = sec.rowH + 'mm';
      var line = el('div', 'choose-line');
      line.appendChild(el('span', 'no', it.n + '.'));
      line.appendChild(zhSpan('fill-text', it.q));
      box.appendChild(line);
      var opts = el('div', 'choose-opts');
      it.opts.forEach(function (o) {
        opts.appendChild(zhSpan('opt', o.letter + '. ' + o.text));
      });
      box.appendChild(opts);
      grid.appendChild(box);
    });
    return grid;
  }

  function zhLinkBlock(sec) {
    var pair = el('div', 'pair');
    var left = el('div', 'pair-col');
    var right = el('div', 'pair-col');
    sec.items.forEach(function (it) {
      var row = el('div', 'pitem');
      row.style.height = sec.rowH + 'mm';
      row.appendChild(el('span', 'no', it.n + '.'));
      row.appendChild(el('span', 'char', it.c));
      left.appendChild(row);
    });
    sec.right.forEach(function (r) {
      var row = el('div', 'pitem');
      row.style.height = sec.rowH + 'mm';
      row.appendChild(el('span', 'ltr', r.letter + '.'));
      row.appendChild(el('span', 'py', r.py));
      right.appendChild(row);
    });
    pair.appendChild(left);
    pair.appendChild(right);
    return pair;
  }

  function sectionPointsText(sec) {
    if (sec.key === 'pair') {
      return '（把英文和中文连起来；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'dict') {
      return '（家长读，孩子写；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'scenePick') {
      return '（看图选单词；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'sceneFill') {
      return '（看图补全句子；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'zhradical') {
      return '（写出下面汉字的偏旁；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'zhrwfill') {
      return '（根据拼音提示把缺的字填回词语里；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'zhplus') {
      return '（加一笔变成新字，再组一个词；答案页给出一种；每题 ' + sec.pts +
        ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'zhlink') {
      return '（把汉字和读音连起来；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'word') {
      return '（列式解答；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'zhdict') {
      return '（家长读，孩子写；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'cmp') {
      return '（在○里填 >、< 或 =；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'judge') {
      return '（对的打√、错的打×；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'choose') {
      return '（把正确答案的字母填在括号里；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'pic') {
      return '（数一数、比一比、看列式；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    if (sec.key === 'eq') {
      return '（看图写算式；每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
    }
    return '（每题 ' + sec.pts + ' 分，共 ' + sec.total + ' 分）';
  }

  function sectionBlock(sec) {
    var box = el('section', 'sec');
    var h = el('h3', 'sec-h');
    h.appendChild(document.createTextNode(sec.no + '、'));
    appendZh(h, sec.title);
    h.appendChild(el('span', 'pts', sectionPointsText(sec)));
    box.appendChild(h);

    if (sec.key === 'pair') {
      var pair = el('div', 'pair');
      var left = el('div', 'pair-col');
      var right = el('div', 'pair-col');
      sec.items.forEach(function (it) {
        var row = el('div', 'pitem');
        row.style.height = sec.rowH + 'mm';
        row.appendChild(el('span', 'no', it.n + '.'));
        row.appendChild(el('span', 'en', it.w));
        left.appendChild(row);
      });
      sec.right.forEach(function (r) {
        var row = el('div', 'pitem');
        row.style.height = sec.rowH + 'mm';
        row.appendChild(el('span', 'ltr', r.letter + '.'));
        row.appendChild(markZh(zhSpan('zh', r.zh), r.zh));
        right.appendChild(row);
      });
      pair.appendChild(left);
      pair.appendChild(right);
      box.appendChild(pair);
    } else if (sec.key === 'zhlink') {
      box.appendChild(zhLinkBlock(sec));
    } else if (sec.key === 'choose') {
      box.appendChild(chooseBlock(sec));
    } else if (sec.key === 'scenePick') {
      box.appendChild(scenePickBlock(sec));
    } else if (sec.key === 'sceneFill') {
      box.appendChild(sceneFillBlock(sec));
    } else {
      var grid = el('div', 'items');
      grid.style.gridTemplateColumns = sec.cols === 1
        ? 'minmax(0,1fr)'
        : 'repeat(' + sec.cols + ',minmax(0,1fr))';
      sec.items.forEach(function (it) { grid.appendChild(itemRow(sec, it)); });
      box.appendChild(grid);
    }
    return box;
  }

  function sheetPage(pg) {
    var wrap = el('div', 'sheet-wrap');
    var page = el('article', 'page');
    if (pg.no === 1) page.appendChild(pageHeader(paper.meta));
    pg.secs.forEach(function (idx) { page.appendChild(sectionBlock(paper.sections[idx])); });
    page.appendChild(pageFooter(paper.meta, pg, paper.pages.length));
    wrap.appendChild(page);
    return wrap;
  }

  function answerText(sec, it) {
    if (sec.key === 'pair') return it.w + ' — ' + it.letter + '. ' + it.zh;
    if (sec.key === 'scenePick') return it.ansLetter + '. ' + it.ansText;
    if (sec.key === 'sceneFill') return it.ansText;
    if (sec.key === 'zhread' || sec.key === 'zhdict') return it.c;
    if (sec.key === 'zhwordpy') return it.w;
    if (sec.key === 'zhrwpy' || sec.key === 'zhrwfill') return it.w;
    if (sec.key === 'zhsound') return it.c + ' ' + it.ansLetter + '. ' + it.py;
    if (sec.key === 'zhrwsound') return it.w + ' ' + it.ansLetter + '. ' + it.py;
    if (sec.key === 'zhword') return it.c + '：' + it.words.join('、');
    if (sec.key === 'zhradical') return it.name;
    if (sec.key === 'zhplus') return it.to + '（' + it.word + '）';
    if (sec.key === 'zhlink') return it.c + ' — ' + it.letter + '. ' + it.py;
    if (sec.key === 'calc' || sec.key === 'chain') return String(it.ans);
    if (sec.key === 'cmp') return it.ans;
    if (sec.key === 'fill') return String(it.ans);
    if (sec.key === 'judge') return it.ans ? '√' : '×';
    if (sec.key === 'word') return it.ansText || String(it.ans);
    if (sec.key === 'pic' || sec.key === 'eq') return it.ansText;
    if (sec.key === 'choose') return it.ansLetter + '. ' + it.ansText;
    return it.w;
  }

  /* 答案页的先修提示块：卷子里出现的 kind → 「先补什么」。
     kind 来源：题面带 kind 的题 + 本卷单元的 kinds 并集（口算/比大小等题不带 kind，
     但单元 kinds 就是这份卷子的知识点，兜底保证提示块不空）。
     每行再挂图谱锚点（assets/kmap-diag.js → data/kmap.js 节点 + 先修链）：
     「图谱：节点名（先修：上游…）」；对不上的 kind 不挂，不硬凑。 */
  function prereqBlock() {
    if (cfg.subject !== 'math') return null;
    var map = (typeof window !== 'undefined' && window.PREREQ) || null;
    if (!map) return null;
    var diag = (typeof window !== 'undefined' && window.KDIAG) || null;
    var seen = {}, names = [];
    var addKind = function (k) {
      if (!k || seen[k] || !map[k]) return;
      seen[k] = 1;
      names.push({
        name: KIND_NAME[k] || k,
        pre: map[k].join('、'),
        anch: (diag && diag.anchorOf) ? diag.anchorOf(k) : ''
      });
    };
    paper.sections.forEach(function (sec) {
      (sec.items || []).forEach(function (it) { addKind(it.kind); });
    });
    var mk = (paper.meta && paper.meta.kinds) || {};
    Object.keys(mk).forEach(function (k) { if (mk[k]) addKind(k); });
    if (!names.length) return null;
    var box = el('div', 'ans-prereq');
    box.appendChild(el('h3', '', '错了先补这些知识点'));
    names.forEach(function (n) {
      box.appendChild(el('p', '', n.name + '：' + n.pre + (n.anch ? ' · ' + n.anch : '')));
    });
    return box;
  }

  function answerSection(sec) {
    var box = el('section', 'ans-sec');
    var h = el('h3', 'ans-sec-h');
    h.appendChild(document.createTextNode(sec.no + '、' + sec.title));
    h.appendChild(el('span', 'pts', '（共 ' + sec.total + ' 分）'));
    box.appendChild(h);

    var grid = el('div', 'ans-grid');
    grid.style.gridTemplateColumns = 'repeat(' + sec.ansCols + ',minmax(0,1fr))';
    sec.items.forEach(function (it) {
      var s = el('span', sec.key === 'pair' ? 'ans-item pair' : 'ans-item');
      s.appendChild(el('b', '', it.n + '.'));
      s.appendChild(document.createTextNode(answerText(sec, it)));
      grid.appendChild(s);
    });
    box.appendChild(grid);
    return box;
  }

  function answerPage() {
    var wrap = el('div', 'sheet-wrap');
    var page = el('article', 'page answer');
    var head = el('header', 'ans-head');
    head.appendChild(el('h2', '', '答案 · 仅供家长/老师'));
    head.appendChild(el('p', '', paper.meta.bookName + ' · ' + paper.meta.rangeLabel +
      ' · ' + paper.meta.levelName + ' · 满分 ' + paper.meta.score + ' 分 · seed ' + paper.meta.seed));
    page.appendChild(head);

    /* 先修知识点：错了先补哪一环（data/prereq.js 文案 + kmap-diag 图谱锚点；
       非数学或没条目就不显示） */
    var pb = prereqBlock();
    if (pb) page.appendChild(pb);

    paper.sections.forEach(function (sec) { page.appendChild(answerSection(sec)); });

    var f = el('div', 'pfoot');
    f.appendChild(el('span', '', subjectMeta(cfg.subject).title + ' · 答案'));
    f.appendChild(el('span', '', '共 ' + paper.totalQ + ' 题'));
    page.appendChild(f);
    wrap.appendChild(page);
    return wrap;
  }

  /* 补全单词 / 字母排序的中文释义：题干固定不缩，释义按「当前可用宽度/行高」自动降字号，
     保证长词（grandmother/grandfather）也不会把题面挤成省略号、整行也不溢出。 */
  function fitMaskRows() {
    var rows = document.querySelectorAll('.item.maskrow, .item.sortrow');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i], zh = row.querySelector('.zh');
      if (!zh) continue;
      zh.style.fontSize = '';
      var size = parseFloat(getComputedStyle(zh).fontSize) || 14;
      var guard = 0;
      while (size > 6 && guard < 20) {
        var cw = zh.clientWidth, sw = zh.scrollWidth, rowH = row.clientHeight;
        var overW = sw > cw + 0.5, overH = rowH > 0 && zh.offsetHeight > rowH + 0.5;
        if (!overW && !overH) break;
        var next = size;
        if (overW && cw > 2) next = Math.min(next, size * (cw - 1) / sw);
        if (overH) next = Math.min(next, size * (rowH - 1) / zh.offsetHeight);
        next = Math.max(6, Math.min(size - 0.25, next));
        zh.style.fontSize = next.toFixed(2) + 'px';
        size = next;
        guard++;
      }
    }
  }

  function fit() {
    var stage = document.querySelector('.stage');
    if (!stage) return;
    var avail = stage.clientWidth;
    if (!avail) return;
    var paperPx = 210 * (96 / 25.4);
    var s = Math.min(1, (avail - 24) / paperPx);
    if (!isFinite(s) || s <= 0) s = 1;
    document.documentElement.style.setProperty('--fit', String(Math.round(s * 1000) / 1000));
  }

  function render() {
    var book = currentBook();
    paper = buildExamPaper(cfg.subject, book, {
      examType: cfg.examType,
      unitIndex: cfg.unitIndex,
      level: cfg.level,
      seed: cfg.seed,
      answers: cfg.answers
    });

    var host = $('#sheets');
    clear(host);

    var noData = !paper.sections.length ||
      (cfg.subject === 'en' && !paper.meta.wordCount) ||
      (cfg.subject === 'zh' && !paper.meta.charCount && !paper.meta.rwCount);
    if (noData) host.appendChild(el('p', 'empty', subjectMeta(cfg.subject).empty));

    paper.pages.forEach(function (pg) { host.appendChild(sheetPage(pg)); });
    if (cfg.answers && (paper.sections.length || cfg.subject === 'en')) {
      host.appendChild(answerPage());
    }

    var prefix = cfg.subject === 'en' ? '' : subjectMeta(cfg.subject).name + ' · ';
    $('#status').textContent = prefix + paper.meta.levelName + ' · ' +
      paper.pages.length + ' 页' + (cfg.answers ? ' + 答案' : '') +
      ' · ' + paper.totalQ + ' 题';
    $('#sheetInfo').textContent = prefix + paper.meta.examName + ' · ' + paper.meta.rangeShort +
      ' · 满分 ' + paper.meta.score + ' 分 · 共 ' + paper.totalQ + ' 题' +
      (cfg.answers ? ' · 答案另 1 页' : '');

    fitMaskRows();
    fit();
  }

  function onChange() {
    writeURL();
    syncControls();
    render();
  }

  /* ---------------- 控件事件 ---------------- */
  function bind() {
    var i;

    var subjectBtns = document.querySelectorAll('#subjectSeg button');
    for (i = 0; i < subjectBtns.length; i++) {
      subjectBtns[i].addEventListener('click', function () {
        var next = this.getAttribute('data-subject');
        if (next === cfg.subject) return;
        cfg.subject = next;
        cfg.bookId = '';
        cfg.unitIndex = 0;
        refreshBankBooks();
        /* 换学科：默认落到该学科第一本书的年级/学期（没有教材就是 1/上） */
        cfg.grade = gradeOf(currentBooks()[0]);
        cfg.term = termOf(currentBooks()[0]);
        fillGradeOptions();
        fillTermOptions();
        fillBooks();
        fillUnits();
        onChange();
      });
    }

    var examBtns = document.querySelectorAll('#examSeg button');
    for (i = 0; i < examBtns.length; i++) {
      examBtns[i].addEventListener('click', function () {
        cfg.examType = this.getAttribute('data-exam');
        fillUnits();
        onChange();
      });
    }

    var levelBtns = document.querySelectorAll('#levelSeg button');
    for (i = 0; i < levelBtns.length; i++) {
      levelBtns[i].addEventListener('click', function () {
        cfg.level = this.getAttribute('data-level');
        onChange();
      });
    }

    $('#tbGrade').addEventListener('change', function () {
      cfg.grade = parseInt(this.value, 10) || 1;
      fillTermOptions();
      cfg.unitIndex = 0;
      fillBooks();
      fillUnits();
      onChange();
    });

    $('#tbTerm').addEventListener('change', function () {
      cfg.term = this.value === '下' ? '下' : '上';
      cfg.unitIndex = 0;
      fillBooks();
      fillUnits();
      onChange();
    });

    $('#tbBook').addEventListener('change', function () {
      cfg.bookId = this.value;
      cfg.unitIndex = 0;
      fillUnits();
      onChange();
    });

    $('#tbUnit').addEventListener('change', function () {
      cfg.unitIndex = parseInt(this.value, 10) || 0;
      onChange();
    });

    $('#withAnswers').addEventListener('change', function () {
      cfg.answers = this.checked ? 1 : 0;
      onChange();
    });

    $('#regen').addEventListener('click', function () {
      cfg.seed = newSeed();
      onChange();
    });

    $('#print').addEventListener('click', function () { window.print(); });

    $('#copy').addEventListener('click', function () {
      var btn = this;
      var done = function () {
        btn.textContent = '✓ 已复制';
        setTimeout(function () { btn.textContent = '复制分享链接'; }, 1500);
      };
      var fail = function () { window.prompt('复制这个链接：', location.href); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(location.href).then(done, fail);
      } else {
        fail();
      }
    });

    window.addEventListener('resize', fit);
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('storage', onBankStorage);
    }
  }

  function boot() {
    cfg.bookId = '';
    refreshBankBooks();
    readURL();

    /* 默认学科没有教材数据时，退到第一个有数据的学科 */
    if (!currentBooks().length) {
      for (var i = 0; i < SUBJECT_ORDER.length; i++) {
        var sid = SUBJECT_ORDER[i];
        if (booksBySubject[sid] && booksBySubject[sid].length) {
          cfg.subject = sid;
          break;
        }
      }
    }

    fillGradeOptions();
    fillTermOptions();
    fillBooks();
    fillUnits();
    if (!cfg.seed) cfg.seed = newSeed();
    bind();
    syncControls();
    writeURL();
    render();
  }

  boot();
})(typeof window !== 'undefined' ? window : this);
