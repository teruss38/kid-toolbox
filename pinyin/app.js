/* 拼音卡 / 拼读练习 —— 纯原生 JS：无框架、无 npm、不联网，全部在本机浏览器里生成。
   写法保持 ES5（var / function / IIFE），双击 file:// 也能直接用。
   九种模式：
     card   拼音卡（声母 / 韵母 / 整体认读，剪开就能用）
     blend  拼读练习（b — a → ba，可带四声）
     tone   四声练习（bā bá bǎ bà 四线三格 + 例字）
     letter 字母书写纸（四线格描红 + 自写，大小写）
     trace  拼音描红（每个字母 4 行：描红 + 自写 + 四声，每页 2 个字母）
     fill   音节填空（写声母 / 写韵母 / 拼一拼，屏幕 10 题、打印 20 题 + 答案）
     wordpy 词语注音（写字表 2 字词，屏幕 10 词、打印 10 词 + 答案）
     daily  每日拼读（20 天，每天一页：四声 / 整体认读 / 音节词 / 拼一拼）
     tbzh   教材生字拼写（按 TEXTBOOKS_ZH 写字表单元出两种练习纸 + 答案页） */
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

  var LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
  var VOWELS = ['a', 'e', 'i', 'o', 'u'];
  var LETTER_ROWS = 8;                       /* 字母书写纸一页 8 行（6~8 行都算合适） */
  var FILL_SCREEN = 10;                      /* 音节填空屏幕题量 */
  var FILL_PRINT = 20;                       /* 音节填空打印题量 */
  var WORD_SCREEN = 10;                      /* 词语注音屏幕题量 */
  var WORD_PRINT = 10;                       /* 词语注音打印题量 */
  var TRACE_INK = '#eeb2b2';                 /* 描红字母的淡红 */
  /* 拼音描红：单韵母 6 个 + 声母 23 个，顺序照学校描红本（先韵母后声母）。
     zh / ch / sh 是多字母声母，URL 里用逗号分开。 */
  var TRACE_ORDER = ['a', 'o', 'e', 'i', 'u', 'ü',
    'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x',
    'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w'];
  /* 标题里的「占哪几格」：中格 / 上中格 / 中下格 / 上中下格 */
  var TRACE_POS = {
    a: '中格', o: '中格', e: '中格', i: '中格', u: '中格', 'ü': '中格',
    b: '上中格', p: '中下格', m: '中格', f: '上中格', d: '上中格', t: '上中格',
    n: '中格', l: '上中格', g: '中下格', k: '上中格', h: '上中格',
    j: '上中下格', q: '中下格', x: '中格',
    zh: '上中格', ch: '上中格', sh: '上中格', r: '中格',
    z: '中格', c: '中格', s: '中格', y: '中下格', w: '中格'
  };
  var TRACE_LABEL = { a: 'ɑ' };               /* 标题用课本里的单层 ɑ，格子里仍用 Andika 的 a */
  /* 声母块第 3 行练四声：声母 + 一个能拼的韵母。b + a → bā bá bǎ bà；
     j / q / x 用 ia（jiā…），r 用 e（rē…），避免拼不出来的组合。 */
  var TRACE_TONE_FINAL = { j: 'ia', q: 'ia', x: 'ia', r: 'e' };
  var TRACE_PER_PAGE = 2;
  var TRACE_ROWS = 4;
  var TRACE_CELLS = 8;
  var DAILY_DAYS = 20;                       /* 每日拼读：20 天 */
  var DAILY_DAY_ROWS = 3;                    /* 音节词每天 6 个（2 列 × 3 行） */
  var DAILY_BLENDS = 10;                     /* 拼一拼每天 10 个 */
  /* 教材生字拼写：题量 = 所选单元写字字数，每页 TBZH_ROWS 行，超一页自动分页。
     行高 21mm × 12 行 = 252mm，落在 261mm 正文预算里。 */
  var TBZH_ROW_H = 21;                       /* 每行高（mm） */
  var TBZH_ROWS = Math.floor(BODY_H / TBZH_ROW_H);   /* 每页 12 行 */
  var TBZH_TZ_A = 18;                        /* 看汉字写拼音：印字田字格边长（mm） */
  var TBZH_TZ_B = 24;                        /* 看拼音写汉字：空田字格边长（mm），一格写一遍 */
  var TBZH_PY_W = 148;                       /* 写拼音的四线三格宽（mm） */
  var TBZH_PY_H = 12;                        /* 四线三格高（mm） */
  var TBZH_ANS_ROW = 13;                     /* 答案条目高（mm） */
  var TBZH_ANS_ROWS = Math.floor(BODY_H / TBZH_ANS_ROW);  /* 答案每页 20 行 × 2 列 = 40 条 */
  var TBZH_GRADE_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  var HZ_SVG = '"KaiTi","STKaiti","Kaiti SC","Songti SC","SimSun",serif';
  /* Andika 的字形比例，measureFontRatios() 会用 canvas 实测覆盖；
     后备值只用于字体还没下载完的第一帧。fs = 目标高度 / 比例。 */
  var XR = 0.52;                             /* x 高 / 字号 */
  var CAPR = 0.70;                           /* 大写高 / 字号 */
  var ASR = 0.75;                            /* 上伸部 / 字号 */
  var DSR = 0.22;                            /* 下伸部 / 字号 */

  /* ================================================================== *
   * 二、拼音数据：23 声母 / 24 韵母 / 16 整体认读音节 + 例词
   *    例词的拼音都核对过：声调符号落在正确的元音上，例字读音与拼音一致。
   * ================================================================== */
  var INITIALS = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j',
    'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w'];
  /* 拆音节时 zh / ch / sh 必须先于 z / c / s 匹配，否则 zhī 会拆成 z + hī */
  var INIT_SORTED = INITIALS.slice().sort(function (a, b) { return b.length - a.length; });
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
   * 二·五、每日拼读 20 天的内容表
   *   第 1~6 天逐个认识单韵母四声、整体认读音节，后面循环复习并加长；
   *   音节词和拼一拼由 buildDaily() 按天从拼音数据里选，越往后越长。
   * ================================================================== */
  var DAILY_VOWEL_PLAN = [
    ['a', 'o'], ['e', 'i'], ['u', 'ü'],
    ['a', 'o', 'e'], ['i', 'u', 'ü'],
    ['a', 'o', 'e', 'i'], ['u', 'ü', 'a'], ['o', 'e', 'i', 'u'],
    ['a', 'o', 'e', 'i', 'u'], ['a', 'o', 'e', 'i', 'u', 'ü'],
    ['a', 'o'], ['e', 'i'], ['u', 'ü'],
    ['a', 'e', 'i'], ['o', 'u', 'ü'],
    ['a', 'i', 'u'], ['o', 'e', 'ü'],
    ['a', 'o', 'e', 'i', 'u'], ['a', 'o', 'e', 'i', 'u', 'ü'],
    ['a', 'o', 'e', 'i', 'u', 'ü']
  ];

  var DAILY_WHOLE_PLAN = [
    ['yi', 'wu', 'yu'],
    ['zhi', 'chi', 'shi', 'ri'],
    ['zi', 'ci', 'si'],
    ['yi', 'wu', 'yu', 'ye', 'yue'],
    ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si'],
    ['ye', 'yue', 'yuan', 'yin', 'yun', 'ying'],
    ['yi', 'wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying'],
    ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi', 'wu', 'yu'],
    ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi'],
    ['wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying'],
    ['zhi', 'chi', 'shi', 'ri', 'yi', 'wu', 'yu', 'ye'],
    ['zi', 'ci', 'si', 'yue', 'yuan', 'yin', 'yun', 'ying'],
    ['yi', 'wu', 'yu', 'zhi', 'chi', 'shi', 'ri', 'zi'],
    ['ci', 'si', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying'],
    ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si'],
    ['yi', 'wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying'],
    ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi', 'wu', 'yu'],
    ['ye', 'yue', 'yuan', 'yin', 'yun', 'ying', 'zhi', 'chi', 'shi', 'ri'],
    ['yi', 'wu', 'yu', 'zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'ye', 'yue'],
    ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi', 'wu', 'yu',
      'ye', 'yue', 'yuan', 'yin', 'yun', 'ying']
  ];

  /* 每天 6 个音节词。拼音优先从 window.PINYIN 取，轻声 / 多音字在
     DAILY_WORD_PY 里单独修（只修词语层面，数据文件不动）。 */
  var DAILY_WORD_LIST = ('衣服 马路 大米 飞机 爸爸 妈妈 老师 学校 中国 朋友 ' +
    '白云 小鱼 花朵 火车 草地 太阳 月亮 星星 苹果 香蕉 铅笔 书包 教室 同学 ' +
    '早上 晚上 吃饭 喝水 睡觉 起床 洗手 看书 写字 画画 唱歌 跳舞 跑步 打球 ' +
    '下雨 下雪 春天 夏天 秋天 冬天 小鸟 大树 小河 大山 蓝天 大海 公园 医院 ' +
    '面包 牛奶 鸡蛋 西瓜 草莓 土豆 白菜 米饭 面条 饺子 月饼 粽子 哥哥 弟弟 ' +
    '姐姐 妹妹 爷爷 奶奶 你好 再见 谢谢 东西').split(' ');
  var DAILY_WORD_PY = {
    '衣服': 'yī fu', '爸爸': 'bà ba', '妈妈': 'mā ma', '朋友': 'péng you',
    '月亮': 'yuè liang', '星星': 'xīng xing', '早上': 'zǎo shang', '晚上': 'wǎn shang',
    '睡觉': 'shuì jiào', '饺子': 'jiǎo zi', '粽子': 'zòng zi',
    '哥哥': 'gē ge', '弟弟': 'dì di',
    '姐姐': 'jiě jie', '妹妹': 'mèi mei', '爷爷': 'yé ye', '奶奶': 'nǎi nai',
    '谢谢': 'xiè xie', '东西': 'dōng xi'
  };
  var DAILY_WORD_DAY1 = ['衣服', '马路', '大米', '飞机', '爸爸', '妈妈'];

  var WHOLE_CARDS = {};
  (function () {
    var rows = CARDS.zheng, i;
    for (i = 0; i < rows.length; i++) {
      WHOLE_CARDS[rows[i][0]] = { hz: rows[i][1], py: rows[i][2] };
    }
  })();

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
   * 三·五、音节 / 词语数据（浏览器里从 window.PINYIN、写字表里取）
   * ================================================================== */
  var TONE_RE = /[āáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]/;
  function hasTone(s) { return TONE_RE.test(String(s == null ? '' : s)); }

  /* 把带调音节拆成声母 + 韵母（韵母保留声调符号）。
     zhī → zh + ī；ān → '' + ān；qù → q + ù（j/q/x/y 后面按书写形式写 u）。 */
  function splitSyllable(syl) {
    var text = String(syl == null ? '' : syl).toLowerCase();
    var base = stripTones(text), ini = '', i;
    for (i = 0; i < INIT_SORTED.length; i++) {
      if (base.indexOf(INIT_SORTED[i]) === 0) { ini = INIT_SORTED[i]; break; }
    }
    var fin = text.slice(ini.length);
    return { ini: ini, fin: fin, base: base, finBase: stripTones(fin) };
  }

  /* 一年级常用字兜底：写字表、拼音卡、四声例字都没覆盖时再从这里取例字。
     只是例字来源，音节本身仍然以 window.PINYIN 为准。 */
  var FALLBACK_HZ = '的一是了我不人在他有这个上们来到时大地为子中你说生国年着就那和要她出' +
    '也得里后自以会家可下而过天去能对小多然于心学么之都好看起发当没成只如事把还用第' +
    '样道想作种开美总从无情己面最女但现前些所同日手又行意动方期它头经长儿回位分爱老' +
    '因很给名法间斯知世什两次使身者被高已亲其进此话常与活正感见明问力理尔点文几定本' +
    '公特做外孩相西果走将月十实向声车全信重三机工物气每并别真打太新比才便夫再书部水' +
    '像眼等体却加电主界门利海受听表德少克代员许先口由死安写性马光白或住难望教命花结' +
    '乐色更拉东神记处让母父应直字场平报友关放至张认接告入笑内英军候民岁往何度山觉路' +
    '带万男边风解叫任金快原满通敢龙';

  var SYL_POOL = null;
  function addChars(text, out, seen) {
    var i, c;
    text = String(text == null ? '' : text);
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (!seen[c]) { seen[c] = 1; out.push(c); }
    }
  }

  /* 从 PINYIN 里收集「常用音节 + 声调 + 一个例字」。
     顺序：写字表 100 字 → 写字表组词 → 拼音卡例字 → 四声例字 → 常用字兜底，
     同一个带调音节只留最先遇到的那个例字（所以优先是一年级认识的字）。 */
  function buildSylPool() {
    if (SYL_POOL) return SYL_POOL;
    var out = [], seen = {}, i, j, k, cat, rows;
    var tb = (typeof window !== 'undefined') ? window.TEXTBOOKS_ZH : null;
    if (tb && tb.length) {
      for (i = 0; i < tb.length; i++) {
        for (j = 0; j < (tb[i].units || []).length; j++) {
          rows = tb[i].units[j].chars || [];
          for (k = 0; k < rows.length; k++) {
            addChars(rows[k].c, out, seen);
            for (var w = 0; w < (rows[k].words || []).length; w++) addChars(rows[k].words[w], out, seen);
          }
        }
      }
    }
    for (i = 0; i < CATS.length; i++) {
      rows = CARDS[CATS[i]] || [];
      for (j = 0; j < rows.length; j++) addChars(rows[j][1], out, seen);
    }
    for (i in TONE_WORDS) {
      if (!has(TONE_WORDS, i)) continue;
      for (j = 0; j < TONE_WORDS[i].length; j++) addChars(TONE_WORDS[i][j], out, seen);
    }
    var map = {}, pool = [], py, base, sp;
    var dict = (typeof window !== 'undefined') ? window.PINYIN : null;
    function scanChars() {
      if (!dict) return;
      for (var j = 0; j < out.length; j++) {
        py = dict[out[j]];
        if (!py || !hasTone(py)) continue;
        base = stripTones(py);
        if (!has(SYL, base) || map[py]) continue;
        sp = splitSyllable(py);
        map[py] = 1;
        pool.push({ syl: py, base: base, ini: sp.ini, fin: sp.fin, finBase: sp.finBase, hz: out[j] });
      }
    }
    scanChars();
    /* 写字表 + 拼音卡 + 四声例字通常已经有一百多个音节；万一数据没读到，
       再用常用字兜底，避免把军、政、死这类不适合一年级的例字带进来。 */
    if (pool.length < 80) {
      addChars(FALLBACK_HZ, out, seen);
      scanChars();
    }
    pool.sort(function (a, b) { return a.syl < b.syl ? -1 : (a.syl > b.syl ? 1 : 0); });
    SYL_POOL = pool;
    return pool;
  }

  /* 写字表里有些字单念和组词里读法不同，或者组词是轻声；
     这里只修词语层面的读音，数据文件本身不动。 */
  var WORD_PY_FIX = {
    '儿子': 'ér zi', '日子': 'rì zi', '竹子': 'zhú zi', '叶子': 'yè zi',
    '本子': 'běn zi', '尺子': 'chǐ zi', '刀子': 'dāo zi', '虫子': 'chóng zi',
    '爪子': 'zhuǎ zi', '鸡爪': 'jī zhuǎ', '尾巴': 'wěi ba', '下巴': 'xià ba',
    '石头': 'shí tou', '木头': 'mù tou', '耳朵': 'ěr duo',
    '我们': 'wǒ men', '我的': 'wǒ de', '你们': 'nǐ men',
    '来了': 'lái le', '好了': 'hǎo le', '东西': 'dōng xi',
    '先生': 'xiān sheng', '长处': 'cháng chu', '多少': 'duō shao',
    '爸爸': 'bà ba', '妈妈': 'mā ma'
  };
  var PY_CH = /^[a-züāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]+$/;

  var WORD_POOL = null;
  /* 从写字表的 words 里取 2 字词：字音优先用写字表里的 py，缺的再用 PINYIN。 */
  function buildWordPool() {
    if (WORD_POOL) return WORD_POOL;
    var tb = (typeof window !== 'undefined') ? window.TEXTBOOKS_ZH : null;
    var dict = (typeof window !== 'undefined') ? window.PINYIN : null;
    var chars = {}, out = [], seen = {}, i, j, k, c, w, pys, ch, py;
    if (tb && tb.length) {
      for (i = 0; i < tb.length; i++) {
        for (j = 0; j < (tb[i].units || []).length; j++) {
          for (k = 0; k < (tb[i].units[j].chars || []).length; k++) {
            c = tb[i].units[j].chars[k];
            chars[c.c] = c;
          }
        }
      }
      for (i in chars) {
        if (!has(chars, i)) continue;
        for (j = 0; j < (chars[i].words || []).length; j++) {
          w = chars[i].words[j];
          if (w.length !== 2 || seen[w]) continue;
          if (WORD_PY_FIX[w]) {
            pys = WORD_PY_FIX[w].split(' ');
          } else {
            pys = [];
            for (k = 0; k < 2; k++) {
              ch = w.charAt(k);
              py = chars[ch] ? chars[ch].py : (dict ? dict[ch] : '');
              pys.push(py || '');
            }
          }
          if (pys.length !== 2 || !PY_CH.test(pys[0]) || !PY_CH.test(pys[1])) continue;
          seen[w] = 1;
          out.push({ w: w, py: pys.join(' '), answer: pys.join(' ') });
        }
      }
    }
    out.sort(function (a, b) { return a.w < b.w ? -1 : (a.w > b.w ? 1 : 0); });
    WORD_POOL = out;
    return out;
  }

  /* ================================================================== *
   * 三·五二、教材册子（TEXTBOOKS_ZH）：只认有写字表的册
   *   小学册 units[].chars 有字；初中册没有 chars，这里直接跳过不出题。
   * ================================================================== */
  function tbAllBooks() {
    var tb = (typeof window !== 'undefined') ? window.TEXTBOOKS_ZH : null;
    var out = [], i, j;
    if (!tb || !tb.length) return out;
    for (i = 0; i < tb.length; i++) {
      for (j = 0; j < (tb[i].units || []).length; j++) {
        if ((tb[i].units[j].chars || []).length) { out.push(tb[i]); break; }
      }
    }
    return out;
  }
  function tbBookById(id) {
    var books = tbAllBooks(), i;
    for (i = 0; i < books.length; i++) if (books[i].id === id) return books[i];
    return null;
  }
  function tbGradeOf(book) { return parseInt(book && book.grade, 10) || 1; }
  function tbTermOf(book) {
    return String((book && book.term) || '').charAt(0) === '下' ? '下' : '上';
  }
  function tbUnitsOf(book) {
    var out = [], units = (book && book.units) || [], i;
    for (i = 0; i < units.length; i++) {
      if ((units[i].chars || []).length) out.push(units[i]);
    }
    return out;
  }
  function tbzhBooksFor(grade, term) {
    var books = tbAllBooks(), out = [], i;
    for (i = 0; i < books.length; i++) {
      if (tbGradeOf(books[i]) === grade && tbTermOf(books[i]) === term) out.push(books[i]);
    }
    return out;
  }

  /* ================================================================== *
   * 三·六、题目生成 + 判分（屏幕 / 打印共用）
   * ================================================================== */
  var KIND_LABEL = { random: '随机', initial: '写声母', final: '写韵母', blend: '拼一拼' };

  function rngFromSeed(seed) {
    var s = (parseInt(seed, 10) || 1) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function shuffled(list, rng) {
    var a = list.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(rng() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pickType(kind, item, rng) {
    if (kind !== 'random') return kind;
    var t = ['initial', 'final', 'blend'][Math.floor(rng() * 3)];
    if (t === 'initial' && !item.ini) t = rng() < 0.5 ? 'final' : 'blend';
    return t;
  }
  function makeQuestion(item, type) {
    var q = {
      type: type, syl: item.syl, ini: item.ini, fin: item.fin,
      finBase: item.finBase, hz: item.hz
    };
    q.answer = type === 'initial' ? item.ini : (type === 'final' ? item.finBase : item.syl);
    return q;
  }
  function buildQuestions(n, kind) {
    var pool = buildSylPool(), rng = rngFromSeed(cfg.seed), copy = shuffled(pool, rng);
    var out = [], i, type, item;
    for (i = 0; i < copy.length && out.length < n; i++) {
      item = copy[i];
      type = pickType(kind, item, rng);
      if (type === 'initial' && !item.ini) continue;   /* 没有声母的音节（ān）跳过写声母题 */
      out.push(makeQuestion(item, type));
    }
    for (i = 0; out.length < n && i < copy.length * 3 && copy.length; i++) {
      item = copy[i % copy.length];
      type = kind === 'random' ? 'blend' : kind;
      if (type === 'initial' && !item.ini) continue;
      out.push(makeQuestion(item, type));
    }
    return out;
  }
  function buildWordQuestions(n) {
    var pool = buildWordPool(), rng = rngFromSeed(cfg.seed), copy = shuffled(pool, rng);
    var out = [], i;
    for (i = 0; i < n && copy.length; i++) out.push(copy[i % copy.length]);
    return out;
  }

  /* 数字声调转符号：ke3 → kě；tian1 kong1 → tiān kōng。
     屏幕上没有拼音输入法也能答题。 */
  function normalizeTyped(raw) {
    var s = String(raw == null ? '' : raw).toLowerCase();
    s = s.replace(/v/g, 'ü').replace(/[，,、；;]+/g, ' ');
    s = s.replace(/([a-zü]+)([1-4])/g, function (m, base, digit) {
      return toneOf(base, parseInt(digit, 10));
    });
    /* j/q/x/y 后面的 ü 按书写习惯写 u（jü4 → jù、yüe4 → yuè） */
    var jqU = { 'ü': 'u', 'ǖ': 'ū', 'ǘ': 'ú', 'ǚ': 'ǔ', 'ǜ': 'ù' };
    s = s.replace(/([jqxy])([üǖǘǚǜ])/g, function (m, ini, v) {
      return ini + jqU[v];
    });
    return s.replace(/^\s+|\s+$/g, '');
  }
  function lettersOf(raw) {
    return stripTones(normalizeTyped(raw)).replace(/[^a-zü]/g, '');
  }

  /* initial / final 题只比字母（声调写在音节里，不要求孩子再抄一遍）；
     blend / 词语题要求声调也对，字母对但声调错时给「差声调」提示。 */
  function judgeAnswer(q, raw) {
    var v = normalizeTyped(raw), a = normalizeTyped(q.answer);
    if (q.type === 'initial' || q.type === 'final') {
      return { ok: lettersOf(v) === lettersOf(a), partial: false, answer: q.answer };
    }
    var exact = v.replace(/\s+/g, '') === a.replace(/\s+/g, '');
    return {
      ok: exact,
      partial: !exact && lettersOf(v) === lettersOf(a),
      answer: q.answer
    };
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
    blank: 0,
    /* 字母书写 */
    letterCase: 'both',
    letters: LETTERS.slice(),
    trace: 2,
    write: 4,
    /* 拼音描红 */
    traceLetters: TRACE_ORDER.slice(),
    /* 每日拼读 */
    day: 1,
    /* 教材生字拼写 */
    tbzhGrade: 1,
    tbzhTerm: '上',
    tbzhBook: 'zh-tb-1a',
    tbzhUnit: 1,
    tbzhAns: 1,
    /* 音节填空 / 词语注音 */
    fillKind: 'random',
    view: 'screen',
    seed: 1
  };

  var preview = null, statEl = null, statusEl = null, countEl = null, noteEl = null;
  var cardOpts = null, blendOpts = null, toneOpts = null;
  var letterOpts = null, fillOpts = null, wordOpts = null;
  var traceOpts = null, dailyOpts = null, daySel = null, dayPrev = null, dayNext = null;
  var sylInput = null, sylTimer = null;
  var tbzhOpts = null, tbzhGradeSel = null, tbzhTermSel = null;
  var tbzhBookSel = null, tbzhUnitSel = null;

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

  /* 字母参数写成 letters=abc 或 letters=a,b,c 都认；大小写不敏感。 */
  function keepLetters(raw) {
    var text = String(raw == null ? '' : raw).toLowerCase().replace(/[^a-z]/g, '');
    var out = [], seen = {}, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (seen[c] || LETTERS.indexOf(c) < 0) continue;
      seen[c] = 1;
      out.push(c);
    }
    out.sort(function (a, b) { return LETTERS.indexOf(a) - LETTERS.indexOf(b); });
    return out;
  }

  /* 描红字母：认 a,o,ü,zh,ch,sh 这样的写法，也认连写 aoeiuvbpmfzhchsh。
     多字母声母先按 zh / ch / sh 整块取，再取单字母；v 当 ü。 */
  function keepTraceLetters(raw) {
    var text = String(raw == null ? '' : raw).toLowerCase()
      .replace(/[，、；;\/\|]+/g, ',').replace(/[^a-zü,v\s]/g, '');
    var tokens = text.split(/[,\s]+/), out = [], seen = {}, i, j, tok, pair, c;
    function addOne(k) {
      if (TRACE_ORDER.indexOf(k) < 0 || seen[k]) return;
      seen[k] = 1;
      out.push(k);
    }
    for (i = 0; i < tokens.length; i++) {
      tok = tokens[i];
      for (j = 0; j < tok.length;) {
        pair = tok.substr(j, 2);
        if ((pair === 'zh' || pair === 'ch' || pair === 'sh') && TRACE_ORDER.indexOf(pair) >= 0) {
          addOne(pair);
          j += 2;
          continue;
        }
        c = tok.charAt(j);
        if (c === 'v') c = 'ü';
        addOne(c);
        j += 1;
      }
    }
    out.sort(function (a, b) { return TRACE_ORDER.indexOf(a) - TRACE_ORDER.indexOf(b); });
    return out;
  }
  function traceLettersQS() {
    return cfg.traceLetters.map(function (x) { return encodeURIComponent(x); }).join(',');
  }

  /* URL 里（或默认值）的年级 / 学期 / 册 / 单元未必对得上数据：
     年级没有写字表就退回第一个有的年级；册对不上就退回该学期第一册
     （没有就置空，出空状态）；单元对不上就退回第一单元。 */
  function tbzhValidate() {
    var books = tbAllBooks(), book = null, match, units, i, ok = false;
    var grades = [];
    for (i = 0; i < books.length; i++) {
      if (grades.indexOf(tbGradeOf(books[i])) < 0) grades.push(tbGradeOf(books[i]));
    }
    if (grades.length && grades.indexOf(cfg.tbzhGrade) < 0) {
      cfg.tbzhGrade = grades[0];
    }
    book = tbBookById(cfg.tbzhBook);
    if (book && (tbGradeOf(book) !== cfg.tbzhGrade || tbTermOf(book) !== cfg.tbzhTerm)) {
      book = null;
    }
    if (!book) {
      match = tbzhBooksFor(cfg.tbzhGrade, cfg.tbzhTerm);
      book = match.length ? match[0] : null;
      cfg.tbzhBook = book ? book.id : '';
    }
    units = tbUnitsOf(book);
    for (i = 0; i < units.length; i++) if (units[i].no === cfg.tbzhUnit) ok = true;
    if (!ok) cfg.tbzhUnit = units.length ? units[0].no : 0;
  }

  function readURL() {
    var q = null, v, per;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    if (!q) return;

    v = q.get('mode');
    if (v === 'card' || v === 'blend' || v === 'tone' ||
      v === 'letter' || v === 'trace' || v === 'fill' ||
      v === 'wordpy' || v === 'daily' || v === 'tbzh') cfg.mode = v;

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

    if (q.has('letters')) {
      if (cfg.mode === 'trace') cfg.traceLetters = keepTraceLetters(q.get('letters'));
      else cfg.letters = keepLetters(q.get('letters'));
    }
    v = q.get('case');
    if (v === 'both' || v === 'upper' || v === 'lower') cfg.letterCase = v;
    per = parseInt(q.get('trace'), 10);
    if (per === 1 || per === 2) cfg.trace = per;
    per = parseInt(q.get('write'), 10);
    if (per === 3 || per === 4 || per === 5) cfg.write = per;

    per = parseInt(q.get('day'), 10);
    if (per >= 1) cfg.day = Math.min(DAILY_DAYS, per);

    if (q.has('grade')) {
      per = parseInt(q.get('grade'), 10);
      if (per >= 1 && per <= 9) cfg.tbzhGrade = per;
    }
    v = q.get('term');
    if (v) {
      v = String(v).charAt(0);
      if (v === '上' || v === '下') cfg.tbzhTerm = v;
    }
    if (q.has('book')) cfg.tbzhBook = String(q.get('book') || '');
    if (q.has('unit')) {
      per = parseInt(q.get('unit'), 10);
      if (per >= 1) cfg.tbzhUnit = per;
    }
    if (q.has('ans')) cfg.tbzhAns = q.get('ans') === '0' ? 0 : 1;
    tbzhValidate();

    v = q.get('kind');
    if (v === 'random' || v === 'initial' || v === 'final' || v === 'blend') cfg.fillKind = v;
    v = q.get('view');
    if (v === 'screen' || v === 'print') cfg.view = v;
    per = parseInt(q.get('seed'), 10);
    if (per > 0) cfg.seed = per;

    per = parseInt(q.get('per'), 10);
    if (cfg.mode === 'card') {
      if (per === 4 || per === 6 || per === 8) cfg.perCard = per;
    } else if (cfg.mode === 'blend') {
      if (per === 10 || per === 15 || per === 20) cfg.perBlend = per;
    } else if (cfg.mode === 'tone') {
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
    } else if (cfg.mode === 'letter') {
      qs = 'mode=letter&case=' + cfg.letterCase +
        '&letters=' + cfg.letters.join('') +
        '&trace=' + cfg.trace +
        '&write=' + cfg.write;
    } else if (cfg.mode === 'trace') {
      qs = 'mode=trace&letters=' + traceLettersQS();
    } else if (cfg.mode === 'daily') {
      qs = 'mode=daily&day=' + cfg.day;
    } else if (cfg.mode === 'tbzh') {
      qs = 'mode=tbzh&grade=' + cfg.tbzhGrade +
        '&term=' + encodeURIComponent(cfg.tbzhTerm) +
        '&book=' + encodeURIComponent(cfg.tbzhBook) +
        '&unit=' + cfg.tbzhUnit +
        '&ans=' + (cfg.tbzhAns ? 1 : 0);
    } else if (cfg.mode === 'fill') {
      qs = 'mode=fill&kind=' + cfg.fillKind +
        '&view=' + cfg.view +
        '&seed=' + cfg.seed;
    } else if (cfg.mode === 'wordpy') {
      qs = 'mode=wordpy&view=' + cfg.view + '&seed=' + cfg.seed;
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
   * 十·五、字母书写纸
   * ================================================================== */
  var ratiosTried = false;
  function measureFontRatios(force) {
    if (ratiosTried && !force) return;
    ratiosTried = true;
    var oldX = XR, oldC = CAPR, oldA = ASR, oldD = DSR;
    try {
      var c = document.createElement('canvas');
      var ctx = c.getContext && c.getContext('2d');
      if (ctx) {
        ctx.font = '100px Andika, "Times New Roman", serif';
        var mx = ctx.measureText('x');
        var ma = ctx.measureText('A');
        var mb = ctx.measureText('b');
        var mg = ctx.measureText('g');
        if (mx && mx.actualBoundingBoxAscent) {
          var x = mx.actualBoundingBoxAscent / 100;
          if (x >= 0.35 && x <= 0.75) XR = x;
        }
        if (ma && ma.actualBoundingBoxAscent) {
          var cp = ma.actualBoundingBoxAscent / 100;
          if (cp >= 0.55 && cp <= 0.9) CAPR = cp;
        }
        if (mb && mb.actualBoundingBoxAscent) {
          var as = mb.actualBoundingBoxAscent / 100;
          if (as >= 0.55 && as <= 0.98) ASR = as;
        }
        if (mg && mg.actualBoundingBoxDescent) {
          var ds = mg.actualBoundingBoxDescent / 100;
          if (ds >= 0.1 && ds <= 0.4) DSR = ds;
        }
      }
    } catch (e) { /* canvas 不可用就继续用后备比例 */ }
    if (force && preview && (cfg.mode === 'letter' || cfg.mode === 'trace') &&
      (Math.abs(oldX - XR) > 0.005 || Math.abs(oldC - CAPR) > 0.005 ||
        Math.abs(oldA - ASR) > 0.005 || Math.abs(oldD - DSR) > 0.005)) {
      render();
    }
  }

  var ADV_U = {
    A: 0.68, B: 0.66, C: 0.70, D: 0.72, E: 0.62, F: 0.58, G: 0.72, H: 0.74,
    I: 0.30, J: 0.48, K: 0.68, L: 0.56, M: 0.90, N: 0.75, O: 0.76, P: 0.66,
    Q: 0.76, R: 0.68, S: 0.60, T: 0.62, U: 0.74, V: 0.68, W: 0.98, X: 0.68,
    Y: 0.64, Z: 0.62
  };
  function emWidthU(text) {
    var w = 0, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      w += has(ADV_U, c) ? ADV_U[c] : 0.68;
    }
    return w;
  }

  function letterMetrics() {
    var rowH = BODY_H / LETTER_ROWS;
    var gridH = Math.max(12, Math.min(18, rowH - 10));
    var n = cfg.trace + cfg.write;
    var cw = (CONTENT_W - 16 - 2 * (n - 1)) / n;
    var s = gridH / 3;
    return {
      rowH: rowH, gridH: gridH, cw: cw,
      upperFs: Math.max(4, (2 * s - 0.35) / CAPR),
      lowerFs: Math.max(3, Math.min(
        (s - 0.2) / XR,          /* x 高正好落在中格 */
        (2 * s - 0.2) / ASR,     /* 上伸部不出上格 */
        (s - 0.1) / DSR          /* g / y / p 不出第四格 */
      ))
    };
  }

  /* 一格四线格 + 描红字母。kind: upper / lower / both。
     both 时把 Aa 放在同一格里（描红只有 1 格时），两个字号分别按大写高、x 高算。 */
  function letterGridSVG(kind, ch, m) {
    var w = m.cw, h = m.gridH;
    var s = fourLine(w, h);
    s.setAttribute('class', 'lgrid ltrace');
    var fs, fsU, fsL, i, maxW = w - 2.5;

    if (kind === 'both') {
      fsU = m.upperFs;
      fsL = m.lowerFs;
      var total = emWidthU(ch.toUpperCase()) * fsU + emWidth(ch) * fsL;
      if (total > maxW) {
        var k = maxW / total;
        fsU *= k;
        fsL *= k;
      }
    } else {
      fs = kind === 'upper' ? m.upperFs : m.lowerFs;
      var tw = (kind === 'upper' ? emWidthU(ch) : emWidth(ch)) * fs;
      if (tw > maxW) fs *= maxW / tw;
    }

    var t = svgTag('text');
    t.setAttribute('x', num(w / 2));
    t.setAttribute('y', num(h * 2 / 3));
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-family', PY_SVG);
    t.setAttribute('fill', TRACE_INK);
    t.setAttribute('lang', 'zh-Latn-pinyin');
    if (kind === 'both') {
      var a = svgTag('tspan'), b = svgTag('tspan');
      a.setAttribute('font-size', num(fsU));
      a.textContent = ch.toUpperCase();
      b.setAttribute('font-size', num(fsL));
      b.textContent = ch;
      t.appendChild(a);
      t.appendChild(b);
    } else {
      t.setAttribute('font-size', num(fs));
      t.textContent = ch;
    }
    s.appendChild(t);
    return s;
  }

  function letterCell(kind, ch, m, isTrace) {
    var cell = el('div', 'lcell ' + (isTrace ? 'lcell-trace' : 'lcell-write'));
    if (isTrace) {
      cell.setAttribute('data-trace-cell', '1');
      cell.setAttribute('data-kind', kind);
      cell.appendChild(letterGridSVG(kind, ch, m));
    } else {
      cell.appendChild(fourLine(m.cw, m.gridH));
    }
    return cell;
  }

  function letterRow(letter, m) {
    var upper = letter.toUpperCase(), lower = letter;
    var r = el('div', 'lrow');
    r.setAttribute('data-letter', letter);
    r.style.height = num(m.rowH) + 'mm';

    var lab = el('div', 'llab');
    if (cfg.letterCase === 'upper') {
      lab.appendChild(el('span', 'llab-u', upper));
    } else if (cfg.letterCase === 'lower') {
      lab.appendChild(el('span', 'llab-l', lower));
    } else {
      lab.appendChild(el('span', 'llab-u', upper));
      lab.appendChild(el('span', 'llab-l', lower));
    }
    r.appendChild(lab);

    var cells = el('div', 'lcells');
    var i, kind, ch;
    for (i = 0; i < cfg.trace; i++) {
      if (cfg.letterCase === 'both') {
        kind = cfg.trace === 1 ? 'both' : (i === 0 ? 'upper' : 'lower');
        ch = kind === 'upper' ? upper : lower;
      } else {
        kind = cfg.letterCase;
        ch = kind === 'upper' ? upper : lower;
      }
      cells.appendChild(letterCell(kind, ch, m, true));
    }
    for (i = 0; i < cfg.write; i++) cells.appendChild(letterCell('', '', m, false));
    r.appendChild(cells);
    return r;
  }

  function caseLabel() {
    return cfg.letterCase === 'upper' ? '大写' :
      (cfg.letterCase === 'lower' ? '小写' : '大小写');
  }

  function renderLetters() {
    var list = cfg.letters;
    if (!list.length) {
      showEmpty('还没有选字母', '左边至少勾选一个字母，或者点「全选」把 26 个字母都排上。');
      setInfo('共 0 行 · 0 页', '先选字母再打印');
      setNote('');
      return;
    }
    var m = letterMetrics();
    var total = Math.ceil(list.length / LETTER_ROWS);

    for (var p = 0; p < total; p++) {
      var page = newPage();
      page.appendChild(sheetHead('字母书写',
        '第 ' + (p + 1) + ' / ' + total + ' 页 · 每页 ' + LETTER_ROWS + ' 行'));
      var box = el('div', 'lrows');
      for (var k = 0; k < LETTER_ROWS; k++) {
        var letter = list[p * LETTER_ROWS + k];
        if (letter) box.appendChild(letterRow(letter, m));
      }
      page.appendChild(box);
    }

    setInfo('共 ' + list.length + ' 行 · ' + total + ' 页',
      '每页 ' + LETTER_ROWS + ' 行 · ' + caseLabel() +
      ' · 描红 ' + cfg.trace + ' 格 + 自写 ' + cfg.write + ' 格 · A4 纵向');
    setNote('大写占上两格，小写占中格；g / y / p 的尾巴伸到第四格。');
  }

  /* ================================================================== *
   * 十·五·二、拼音描红（每页 2 个字母，每个字母 4 行）
   *   第 1 行：淡红描红 ×3 + 空白 ×5
   *   第 2 行：空白 ×8
   *   第 3 行：四声描红 ×4 + 空白 ×4
   *   第 4 行：空白 ×8
   * ================================================================== */
  function traceMetrics() {
    var blockH = BODY_H / TRACE_PER_PAGE;
    var titleH = 9;
    var padY = 1.5;
    var rowH = (blockH - titleH - padY * 2) / TRACE_ROWS;
    var cw = (CONTENT_W - 2 * (TRACE_CELLS - 1)) / TRACE_CELLS;
    var gh = Math.min(19, rowH - 3);
    var s = gh / 3;
    /* 和字母书写纸同一套比例：小写字母的 x 高正好占中格，上伸 / 下伸不出格 */
    var fs = Math.max(5, Math.min(
      (s - 0.2) / XR,
      (2 * s - 0.2) / ASR,
      (s - 0.1) / DSR
    ));
    return { blockH: blockH, titleH: titleH, rowH: rowH, cw: cw, gh: gh, fs: fs };
  }

  function traceGridSVG(text, m) {
    var s = fourLine(m.cw, m.gh);
    s.setAttribute('class', 'trace-svg' + (text ? ' trace-model' : ''));
    if (!text) return s;
    var fs = m.fs, maxW = m.cw - 2.5;
    var tw = emWidth(text) * fs;
    if (tw > maxW) fs = fs * maxW / tw;
    var t = svgTag('text');
    t.setAttribute('x', num(m.cw / 2));
    t.setAttribute('y', num(m.gh * 2 / 3));
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-family', PY_SVG);
    t.setAttribute('font-size', num(fs));
    t.setAttribute('fill', TRACE_INK);
    t.setAttribute('lang', 'zh-Latn-pinyin');
    t.textContent = text;
    s.appendChild(t);
    return s;
  }

  /* 声母块第 3 行：声母 + a（j/q/x 用 ia、r 用 e）的四声，比如 bā bá bǎ bà */
  function traceTones(letter) {
    if (letter.length === 1 && 'aoeiuü'.indexOf(letter) >= 0) return tones4(letter);
    var fin = TRACE_TONE_FINAL[letter] || 'a';
    var t4 = tones4(fin);
    for (var i = 0; i < t4.length; i++) t4[i] = letter + t4[i];
    return t4;
  }

  function traceCell(text, m, kind, toneNo) {
    var cell = el('div', 'trace-cell');
    if (kind) cell.className += ' is-' + kind;
    if (kind === 'model') cell.setAttribute('data-model', '1');
    if (kind === 'tone') {
      cell.setAttribute('data-tone', String(toneNo));
      cell.className += ' trace-tone';
    }
    cell.appendChild(traceGridSVG(text, m));
    return cell;
  }

  function traceBlock(letter, m) {
    var block = el('div', 'trace-block');
    block.setAttribute('data-letter', letter);
    block.setAttribute('aria-label', '描红字母 ' + letter + '，占' + TRACE_POS[letter] + '格');

    var title = el('div', 'trace-title');
    var name = el('span', 'trace-letter', TRACE_LABEL[letter] || letter);
    name.setAttribute('lang', 'zh-Latn-pinyin');
    title.appendChild(name);
    title.appendChild(document.createTextNode(' '));
    title.appendChild(el('span', 'trace-pos', '占' + TRACE_POS[letter]));
    block.appendChild(title);

    var tones = traceTones(letter), r, i, row;

    /* 第 1 行：描红 3 + 空白 5 */
    row = el('div', 'trace-row');
    row.setAttribute('data-row', '1');
    for (i = 0; i < TRACE_CELLS; i++) {
      if (i < 3) row.appendChild(traceCell(letter, m, 'model'));
      else row.appendChild(traceCell('', m, 'write'));
    }
    block.appendChild(row);

    /* 第 2 行：空白 8 */
    row = el('div', 'trace-row');
    row.setAttribute('data-row', '2');
    for (i = 0; i < TRACE_CELLS; i++) row.appendChild(traceCell('', m, 'write'));
    block.appendChild(row);

    /* 第 3 行：四声描红 4 + 空白 4 */
    row = el('div', 'trace-row');
    row.setAttribute('data-row', '3');
    for (i = 0; i < TRACE_CELLS; i++) {
      if (i < 4) row.appendChild(traceCell(tones[i], m, 'tone', i + 1));
      else row.appendChild(traceCell('', m, 'write'));
    }
    block.appendChild(row);

    /* 第 4 行：空白 8 */
    row = el('div', 'trace-row');
    row.setAttribute('data-row', '4');
    for (i = 0; i < TRACE_CELLS; i++) row.appendChild(traceCell('', m, 'write'));
    block.appendChild(row);

    return block;
  }

  function renderTrace() {
    var list = cfg.traceLetters;
    if (!list.length) {
      showEmpty('还没有选描红的字母',
        '左边勾几个字母，或者点「全选」把单韵母和声母都排上。');
      setInfo('共 0 个字母 · 0 页', '先选字母再打印');
      setNote('');
      return;
    }
    var m = traceMetrics();
    var total = Math.ceil(list.length / TRACE_PER_PAGE);

    for (var p = 0; p < total; p++) {
      var page = newPage();
      page.style.setProperty('--tcw', num(m.cw) + 'mm');
      page.appendChild(sheetHead('拼音描红',
        '第 ' + (p + 1) + ' / ' + total + ' 页 · 每页 ' + TRACE_PER_PAGE + ' 个字母'));

      var box = el('div', 'trace-blocks');
      box.style.height = num(BODY_H) + 'mm';
      for (var k = 0; k < TRACE_PER_PAGE; k++) {
        var letter = list[p * TRACE_PER_PAGE + k];
        if (letter) box.appendChild(traceBlock(letter, m));
      }
      page.appendChild(box);
    }

    setInfo('共 ' + list.length + ' 个字母 · ' + total + ' 页',
      '每页 ' + TRACE_PER_PAGE + ' 个字母 · 每个字母 4 行 · 描红 + 四声 · A4 纵向');
    setNote('先描淡红的，再在空四线格里自己写；第 3 行是四声，写完读一读。');
  }

  /* ================================================================== *
   * 十·五·三、每日拼读（20 天，每天一页）
   *   一、熟读单韵母四声  二、整体认读音节  三、音节词  四、拼一拼 10 个
   *   屏幕上方「读一读」用 speechSynthesis 逐行朗读，打印时隐藏。
   * ================================================================== */
  var DAILY_WORD_CACHE = null;
  function dailyWordPool() {
    if (DAILY_WORD_CACHE) return DAILY_WORD_CACHE;
    var dict = (typeof window !== 'undefined') ? window.PINYIN : null;
    var out = [], i, w, py, parts, a, b;
    for (i = 0; i < DAILY_WORD_LIST.length; i++) {
      w = DAILY_WORD_LIST[i];
      if (w.length !== 2) continue;
      py = DAILY_WORD_PY[w];
      if (!py && dict) {
        a = dict[w.charAt(0)];
        b = dict[w.charAt(1)];
        if (a && b) py = a + ' ' + b;
      }
      if (!py) continue;
      parts = py.split(' ');
      if (parts.length !== 2) continue;
      if (!PY_CH.test(parts[0]) || !PY_CH.test(parts[1])) continue;
      if (!has(SYL, stripTones(parts[0])) || !has(SYL, stripTones(parts[1]))) continue;
      out.push({
        w: w, py: py,
        score: stripTones(parts[0]).length + stripTones(parts[1]).length
      });
    }
    DAILY_WORD_CACHE = out;
    return out;
  }

  function dailyWordsForDay(day) {
    var pool = dailyWordPool(), byW = {}, i;
    for (i = 0; i < pool.length; i++) byW[pool[i].w] = pool[i];
    if (day === 1) {
      var first = [];
      for (i = 0; i < DAILY_WORD_DAY1.length; i++) {
        if (byW[DAILY_WORD_DAY1[i]]) first.push(byW[DAILY_WORD_DAY1[i]]);
      }
      if (first.length === DAILY_DAY_ROWS * 2) return first;
    }
    var sorted = pool.slice();
    sorted.sort(function (a, b) {
      return a.score - b.score || (a.w < b.w ? -1 : (a.w > b.w ? 1 : 0));
    });
    var need = DAILY_DAY_ROWS * 2;
    var start = Math.floor((day - 1) / (DAILY_DAYS - 1) * Math.max(0, sorted.length - need));
    var win = sorted.slice(start, start + Math.max(need + 10, 16));
    if (win.length < need) win = sorted.slice(Math.max(0, sorted.length - need));
    var rng = rngFromSeed(day * 911 + 37);
    return shuffled(win, rng).slice(0, need);
  }

  function dailyBlendsForDay(day) {
    var pool = buildSylPool(), simple = [], comp = [], nasal = [];
    var simpleFin = ['a', 'o', 'e', 'i', 'u', 'ü'];
    var compFin = ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er'];
    var nasalFin = ['an', 'en', 'in', 'un', 'ün', 'ang', 'eng', 'ing', 'ong'];
    var i, it;
    for (i = 0; i < pool.length; i++) {
      it = pool[i];
      if (!it.ini || has(WHOLE_SET, it.base)) continue;   /* 整体认读不拆 */
      if (simpleFin.indexOf(it.finBase) >= 0) simple.push(it);
      else if (compFin.indexOf(it.finBase) >= 0) comp.push(it);
      else if (nasalFin.indexOf(it.finBase) >= 0) nasal.push(it);
    }
    var allowed;
    if (day <= 5) allowed = simple;
    else if (day <= 10) allowed = simple.concat(comp);
    else if (day <= 15) allowed = comp.concat(nasal);
    else allowed = pool.filter(function (x) {
      return x.ini && !has(WHOLE_SET, x.base);
    });

    /* 同一天尽量不重复同一个音节（只差声调也算重复） */
    var seen = {}, uniq = [];
    for (i = 0; i < allowed.length; i++) {
      if (seen[allowed[i].base]) continue;
      seen[allowed[i].base] = 1;
      uniq.push(allowed[i]);
    }
    var rng = rngFromSeed(day * 613 + 17);
    var out = shuffled(uniq, rng).slice(0, DAILY_BLENDS);
    if (out.length < DAILY_BLENDS) {
      var more = shuffled(allowed, rng), k = 0;
      while (out.length < DAILY_BLENDS && k < more.length) {
        if (out.indexOf(more[k]) < 0) out.push(more[k]);
        k++;
      }
    }
    return out;
  }

  /* 纯数据：node 里也能跑，方便核对 20 天的内容 */
  function buildDaily(day) {
    day = parseInt(day, 10) || 1;
    if (day < 1) day = 1;
    if (day > DAILY_DAYS) day = DAILY_DAYS;
    var vowels = [], whole = [], i, vp, wp, c;
    vp = DAILY_VOWEL_PLAN[day - 1] || DAILY_VOWEL_PLAN[0];
    for (i = 0; i < vp.length; i++) {
      vowels.push({ v: vp[i], tones: tones4(vp[i]) });
    }
    wp = DAILY_WHOLE_PLAN[day - 1] || DAILY_WHOLE_PLAN[0];
    for (i = 0; i < wp.length; i++) {
      c = WHOLE_CARDS[wp[i]];
      if (c) whole.push({ syl: wp[i], py: c.py, hz: c.hz });
    }
    return {
      day: day,
      vowels: vowels,
      whole: whole,
      words: dailyWordsForDay(day),
      blends: dailyBlendsForDay(day)
    };
  }

  function dailySec(title, key) {
    var sec = el('section', 'daily-sec');
    sec.setAttribute('data-sec', key);
    if (key === 'tone') sec.setAttribute('data-parent-read', '1');
    var head = el('div', 'daily-sec-head');
    head.appendChild(el('h2', 'daily-sec-title', title));
    if (key === 'tone') {
      /* 四声只标拼音、不交给 TTS：拼音字母会被英文语音读成字母，改由家长带读。 */
      var tag = el('span', 'daily-parent-tag', '家长带读');
      tag.setAttribute('title', '这一节请家长带读，朗读按钮会跳过');
      head.appendChild(tag);
    } else {
      var read = el('button', 'daily-sec-read no-print', '🔊');
      read.type = 'button';
      read.setAttribute('data-read', key);
      read.setAttribute('aria-label', '只读这一节：' + title);
      head.appendChild(read);
    }
    sec.appendChild(head);
    return sec;
  }

  function dailyLine(cls, speak) {
    var line = el('div', 'daily-line ' + cls);
    if (speak) line.setAttribute('data-speak', speak);
    return line;
  }

  function dailyToneSection(data) {
    var sec = dailySec('一、熟读单韵母四声', 'tone');
    var grid = el('div', 'daily-tone-grid');
    var i, j, v, row, val;
    for (i = 0; i < data.vowels.length; i++) {
      v = data.vowels[i];
      /* 不挂 data-speak：这一节的四声行只给孩子看，朗读按钮整节跳过。 */
      row = dailyLine('daily-tone-row');
      row.setAttribute('data-vowel', v.v);
      row.appendChild(el('span', 'daily-tone-lab', TRACE_LABEL[v.v] || v.v));
      for (j = 0; j < v.tones.length; j++) {
        val = el('span', 'daily-tone-val', v.tones[j]);
        val.setAttribute('lang', 'zh-Latn-pinyin');
        row.appendChild(val);
      }
      grid.appendChild(row);
    }
    sec.appendChild(grid);
    return sec;
  }

  function dailyWholeSection(data) {
    var sec = dailySec('二、整体认读音节', 'whole');
    var grid = el('div', 'daily-whole-grid');
    var n = data.whole.length;
    var cols = n <= 4 ? Math.max(1, n) :
      (n === 5 ? 5 : (n === 6 ? 3 : (n <= 8 ? 4 : (n <= 10 ? 5 : (n <= 12 ? 6 : 8)))));
    grid.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
    var i, cell, py, tone;
    for (i = 0; i < data.whole.length; i++) {
      cell = dailyLine('daily-whole', data.whole[i].hz);
      cell.setAttribute('data-syllable', data.whole[i].syl);
      py = el('span', 'whole-py', data.whole[i].syl);
      py.setAttribute('lang', 'zh-Latn-pinyin');
      tone = el('span', 'whole-tone', data.whole[i].py + ' ' + data.whole[i].hz);
      tone.setAttribute('lang', 'zh-Latn-pinyin');
      cell.appendChild(py);
      cell.appendChild(tone);
      grid.appendChild(cell);
    }
    sec.appendChild(grid);
    return sec;
  }

  function dailyWordSection(data) {
    var sec = dailySec('三、音节词', 'word');
    var grid = el('div', 'daily-word-grid');
    var i, cell, py, hz;
    for (i = 0; i < data.words.length; i++) {
      cell = dailyLine('daily-word', data.words[i].w);
      cell.setAttribute('data-word', data.words[i].w);
      cell.setAttribute('data-py', data.words[i].py);
      py = el('span', 'daily-word-py', data.words[i].py);
      py.setAttribute('lang', 'zh-Latn-pinyin');
      hz = el('span', 'daily-word-hz', data.words[i].w);
      hz.setAttribute('lang', 'zh-Hans');
      cell.appendChild(py);
      cell.appendChild(hz);
      grid.appendChild(cell);
    }
    sec.appendChild(grid);
    return sec;
  }

  function dailyBlendSection(data) {
    var sec = dailySec('四、拼一拼', 'blend');
    var grid = el('div', 'daily-blend-grid');
    var i, cell, ini, fin, syl, hz;
    for (i = 0; i < data.blends.length; i++) {
      /* 只读拼出来的汉字；没有例字就不读，绝不把 n ǐ nǐ 交给 TTS。 */
      cell = dailyLine('daily-blend', data.blends[i].hz || '');
      cell.setAttribute('data-answer', data.blends[i].syl);
      cell.setAttribute('data-initial', data.blends[i].ini);
      ini = el('span', 'dc-ini', data.blends[i].ini);
      ini.setAttribute('lang', 'zh-Latn-pinyin');
      fin = el('span', 'dc-fin', data.blends[i].fin);
      fin.setAttribute('lang', 'zh-Latn-pinyin');
      syl = el('span', 'dc-syl', data.blends[i].syl);
      syl.setAttribute('lang', 'zh-Latn-pinyin');
      cell.appendChild(ini);
      cell.appendChild(el('span', 'dc-op', ' — '));
      cell.appendChild(fin);
      cell.appendChild(el('span', 'dc-op', ' → '));
      cell.appendChild(syl);
      if (data.blends[i].hz) {
        hz = el('span', 'dc-hz', data.blends[i].hz);
        hz.setAttribute('lang', 'zh-Hans');
        cell.appendChild(hz);
      }
      grid.appendChild(cell);
    }
    sec.appendChild(grid);
    return sec;
  }

  function dailyHead(day) {
    var head = el('div', 'daily-head');
    var title = el('div', 'daily-head-title');
    title.appendChild(el('span', 'daily-name', '拼音拼读练习'));
    title.appendChild(document.createTextNode(' '));
    title.appendChild(el('b', 'daily-day', '第 ' + day + ' 天 '));
    head.appendChild(title);

    var info = el('div', 'daily-head-info');
    info.appendChild(el('span', '', '班级：'));
    info.appendChild(el('span', 'daily-blank'));
    info.appendChild(document.createTextNode(' '));
    info.appendChild(el('span', '', '姓名：'));
    info.appendChild(el('span', 'daily-blank'));
    head.appendChild(info);
    return head;
  }

  function dailySign() {
    var sign = el('div', 'daily-sign');
    sign.appendChild(el('span', '', '家长签名：'));
    sign.appendChild(el('span', 'daily-sign-line'));
    return sign;
  }

  /* ---- 朗读：只读汉字，拼音字母一律不交给 TTS ----
     四声那一节只显示拼音，请家长带读；其余三节读例字 / 词语 / 拼出来的汉字。
     朗读前统一 lang='zh-CN'，并优先选 lang 以 zh 开头的中文语音。 */
  var DAILY_NO_ZH = '浏览器没有中文朗读，请家长带读';
  var DAILY_TONE_HINT = '这一节请家长带读，不朗读拼音。';
  /* 整段必须全是汉字：a ā á、yi、nǐ 这类拼音 / 英文一个都不放行。 */
  var SPEAK_RE = /^[\u3400-\u9fff]+$/;
  var speakSerial = 0;

  function hasSpeech() {
    return typeof window !== 'undefined' && !!window.speechSynthesis &&
      !!window.SpeechSynthesisUtterance;
  }

  function speechVoices() {
    if (!hasSpeech()) return [];
    try { return window.speechSynthesis.getVoices() || []; } catch (e) { return []; }
  }

  function pickZhVoice() {
    var voices = speechVoices(), fallback = null, i, lang;
    for (i = 0; i < voices.length; i++) {
      lang = voices[i].lang || '';
      if (!/^zh/i.test(lang)) continue;
      /* 普通话优先（zh-CN / zh_CN / zh），其次才是 zh-HK、zh-TW 等中文语音。 */
      if (/^zh([-_]?CN)?$/i.test(lang) || /^zh[-_]?CN[-_]/i.test(lang)) return voices[i];
      if (!fallback) fallback = voices[i];
    }
    return fallback;
  }

  function clearReading() {
    var rows = $$('.daily-line.reading'), i;
    for (i = 0; i < rows.length; i++) rows[i].classList.remove('reading');
  }

  function speakDaily(nodes, statusEl) {
    clearReading();
    var serial = ++speakSerial, list = [], i, text;
    for (i = 0; i < nodes.length; i++) {
      text = (nodes[i].getAttribute('data-speak') || '').replace(/^\s+|\s+$/g, '');
      if (!SPEAK_RE.test(text)) continue;
      list.push({ node: nodes[i], text: text });
    }
    if (!list.length) {
      if (statusEl) statusEl.textContent = DAILY_TONE_HINT;
      return;
    }
    if (!hasSpeech()) {
      if (statusEl) statusEl.textContent = DAILY_NO_ZH;
      return;
    }
    var synth = window.speechSynthesis;
    try { synth.cancel(); } catch (e) { /* 某些浏览器 cancel 会抛错，不影响后面 */ }

    var waits = 0;
    function start() {
      if (serial !== speakSerial) return;
      var voice = pickZhVoice(), u, j;
      if (!voice) {
        /* 语音列表可能还没加载完：等一小会儿再选；确定没有中文语音就提示家长。 */
        if (speechVoices().length || waits >= 8) {
          if (statusEl) statusEl.textContent = DAILY_NO_ZH;
          return;
        }
        waits += 1;
        window.setTimeout(start, 150);
        return;
      }
      if (statusEl) statusEl.textContent = '正在朗读…（一、四声请家长带读）';
      for (j = 0; j < list.length; j++) {
        u = new window.SpeechSynthesisUtterance(list[j].text);
        u.lang = 'zh-CN';
        u.rate = 0.72;
        u.pitch = 1.05;
        try { u.voice = voice; } catch (e) { /* 个别浏览器 voice 只读，lang 仍是中文 */ }
        (function (node, utt, last) {
          utt.onstart = function () { node.classList.add('reading'); };
          utt.onend = function () {
            node.classList.remove('reading');
            if (last && statusEl) statusEl.textContent = '读完啦。';
          };
          utt.onerror = function () {
            node.classList.remove('reading');
            if (statusEl) statusEl.textContent = '朗读中断了，再点一次试试。';
          };
        })(list[j].node, u, j === list.length - 1);
        synth.speak(u);
      }
    }
    start();
  }

  function dailyReadBar() {
    var bar = el('div', 'daily-readbar no-print');
    var status = el('span', 'daily-read-status');
    status.setAttribute('aria-live', 'polite');
    var all = el('button', 'btn primary', '🔊 读一读');
    all.type = 'button';
    all.setAttribute('aria-label', '朗读可读的部分（一、四声请家长带读）');
    bar.appendChild(all);
    bar.appendChild(status);
    if (!hasSpeech()) status.textContent = DAILY_NO_ZH;
    return bar;
  }

  /* 页面的「读一读」和每节标题旁的小喇叭都只收 data-speak（汉字）。 */
  function bindDailyRead(bar) {
    var status = $('.daily-read-status', bar);
    var all = $('.btn.primary', bar), i, b;
    if (all) {
      all.addEventListener('click', function () {
        speakDaily($$('.daily-page .daily-line[data-speak]'), status);
      });
    }
    var secBtns = $$('.daily-page .daily-sec-read');
    function bindOne(btn) {
      btn.addEventListener('click', function () {
        var sec = $('.daily-page [data-sec="' + btn.getAttribute('data-read') + '"]');
        speakDaily(sec ? $$('.daily-line[data-speak]', sec) : [], status);
      });
    }
    for (i = 0; i < secBtns.length; i++) bindOne(secBtns[i]);
  }

  function renderDaily() {
    var data = buildDaily(cfg.day);
    if (!data.vowels.length && !data.whole.length) {
      showEmpty('暂时出不了每日拼读', '拼音数据没有读出来，刷新页面再试。');
      setInfo('共 0 页', '先刷新页面');
      setNote('');
      return;
    }
    var bar = dailyReadBar();
    preview.appendChild(bar);

    var page = newPage();
    var box = el('div', 'daily-page');
    box.appendChild(dailyHead(data.day));
    box.appendChild(dailyToneSection(data));
    box.appendChild(dailyWholeSection(data));
    box.appendChild(dailyWordSection(data));
    box.appendChild(dailyBlendSection(data));
    box.appendChild(dailySign());
    page.appendChild(box);
    bindDailyRead(bar);

    setInfo('第 ' + data.day + ' 天 · 1 页',
      '四声 ' + data.vowels.length + ' 组 · 整体认读 ' + data.whole.length + ' 个 · ' +
      '音节词 ' + data.words.length + ' 个 · 拼一拼 ' + data.blends.length + ' 个 · A4 纵向');
    setNote('');
  }

  /* ================================================================== *
   * 十·六、屏幕练习：音节填空 / 词语注音
   * ================================================================== */
  function screenShell(title, desc) {
    var box = el('div', 'screen');
    var head = el('div', 'screen-head');
    head.appendChild(el('h2', 'screen-title', title));
    head.appendChild(el('p', 'screen-desc', desc));
    box.appendChild(head);
    return box;
  }

  function practiceInput(q, placeholder) {
    var input = el('input', 'qinput');
    input.type = 'text';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('placeholder', placeholder || '');
    return input;
  }

  /* 屏幕题的公共判分 / 第一次作答计分 / 结算写 Stats */
  function bindPractice(input, btn, fb, q, state) {
    var done = false;
    function check() {
      var raw = input.value;
      if (!raw.replace(/\s+/g, '')) {
        fb.className = 'qfb';
        fb.textContent = '先写一写，再按回车或点「检查」。';
        return;
      }
      var res = judgeAnswer(q, raw);
      if (!done) {
        done = true;
        state.answered++;
        if (res.ok) state.ok++;
        state.refresh();
      }
      if (res.ok) {
        fb.className = 'qfb ok';
        fb.textContent = '✓ 对了';
      } else if (res.partial) {
        fb.className = 'qfb part';
        fb.textContent = '△ 字母对了，声调再检查一下。';
      } else {
        fb.className = 'qfb bad';
        fb.textContent = '✗ 正确答案：' + res.answer;
      }
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); check(); }
    });
    input.addEventListener('blur', function () { if (input.value.replace(/\s+/g, '')) check(); });
    btn.addEventListener('click', check);
  }

  function practiceState(total, subject, footText) {
    var state = {
      answered: 0, ok: 0, total: total, subject: subject, logged: false,
      footText: footText,
      refresh: function () {
        var text = '已答 ' + this.answered + ' / ' + this.total +
          ' · 第一次答对 ' + this.ok + ' 题';
        if (this.answered >= this.total && !this.logged) {
          this.logged = true;
          if (typeof window !== 'undefined' && window.Stats && window.Stats.log) {
            window.Stats.log({
              tool: 'pinyin', subject: this.subject,
              total: this.total, ok: this.ok
            });
          }
          text += ' · 已记录';
        }
        if (this.footText) this.footText.textContent = text;
      }
    };
    return state;
  }

  function fillPromptNode(q, screen) {
    var box = el('div', screen ? 'qprompt' : 'fprompt');
    var blank = screen ? 'qblank' : 'fblank';
    var op = screen ? 'qop' : 'fop';
    if (q.type === 'initial') {
      box.appendChild(el('span', blank));
      box.appendChild(document.createTextNode(' '));
      box.appendChild(el('span', '', q.fin));
    } else if (q.type === 'final') {
      box.appendChild(el('span', screen ? 'qclue' : 'fclue', q.hz));
      box.appendChild(el('span', '', q.ini));
      box.appendChild(el('span', blank));
    } else {
      if (q.ini) {
        box.appendChild(el('span', '', q.ini));
        box.appendChild(el('span', op, ' — '));
      }
      box.appendChild(el('span', '', q.fin));
      box.appendChild(el('span', op, ' → '));
      box.appendChild(el('span', blank));
    }
    return box;
  }

  function renderFillScreen() {
    var qs = buildQuestions(FILL_SCREEN, cfg.fillKind);
    if (!qs.length) {
      showEmpty('暂时出不了音节题', '拼音数据没有读出来，刷新页面再试。');
      setInfo('共 0 题', '先刷新页面');
      setNote('');
      return;
    }
    var box = screenShell('音节填空 · 屏幕练习',
      '10 题 · 输入后按回车或点「检查」。声调可以打数字：ke3 = kě。');
    var list = el('div', 'qlist');
    var foot = el('div', 'qfoot');
    var footText = el('span', '', '');
    var again = el('button', 'btn', '换一组');
    again.type = 'button';
    again.addEventListener('click', function () { cfg.seed++; onChange(); });
    foot.appendChild(footText);
    foot.appendChild(again);
    var state = practiceState(qs.length, 'syllable', footText);

    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      var r = el('div', 'qrow');
      r.setAttribute('data-type', q.type);
      r.setAttribute('data-syllable', q.syl);
      r.setAttribute('data-answer', q.answer);
      r.appendChild(el('span', 'qno', (i + 1) + '.'));
      r.appendChild(fillPromptNode(q, true));
      var input = practiceInput(q,
        q.type === 'initial' ? '写声母' : (q.type === 'final' ? '写韵母' : '写带声调的音节'));
      input.setAttribute('aria-label', '第 ' + (i + 1) + ' 题答案');
      var btn = el('button', 'btn qcheck', '检查');
      btn.type = 'button';
      var fb = el('span', 'qfb');
      fb.setAttribute('aria-live', 'polite');
      r.appendChild(input);
      r.appendChild(btn);
      r.appendChild(fb);
      bindPractice(input, btn, fb, q, state);
      list.appendChild(r);
    }
    box.appendChild(list);
    box.appendChild(foot);
    preview.appendChild(box);
    state.refresh();
    setInfo('10 题 · 屏幕练习', '第一次作答计分 · 全部答完自动记录');
    setNote('');
  }

  function renderWordScreen() {
    var qs = buildWordQuestions(WORD_SCREEN);
    if (!qs.length) {
      showEmpty('暂时出不了词语题', '写字表没有读出来，刷新页面再试。');
      setInfo('共 0 词', '先刷新页面');
      setNote('');
      return;
    }
    var box = screenShell('词语注音 · 屏幕练习',
      '10 个词 · 拼音要带声调；打数字也行：tian1 kong1 = tiān kōng。字母对、声调不对会单独提示。');
    var list = el('div', 'qlist');
    var foot = el('div', 'qfoot');
    var footText = el('span', '', '');
    var again = el('button', 'btn', '换一组');
    again.type = 'button';
    again.addEventListener('click', function () { cfg.seed++; onChange(); });
    foot.appendChild(footText);
    foot.appendChild(again);
    var state = practiceState(qs.length, 'wordpy', footText);

    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      var r = el('div', 'qrow');
      r.setAttribute('data-word', q.w);
      r.setAttribute('data-answer', q.answer);
      r.appendChild(el('span', 'qno', (i + 1) + '.'));
      var hz = el('span', 'qhz', q.w);
      hz.setAttribute('lang', 'zh-Hans');
      r.appendChild(hz);
      var input = practiceInput(q, '写拼音，声调可打数字');
      input.setAttribute('aria-label', '第 ' + (i + 1) + ' 个词的拼音');
      var btn = el('button', 'btn qcheck', '检查');
      btn.type = 'button';
      var fb = el('span', 'qfb');
      fb.setAttribute('aria-live', 'polite');
      r.appendChild(input);
      r.appendChild(btn);
      r.appendChild(fb);
      bindPractice(input, btn, fb, q, state);
      list.appendChild(r);
    }
    box.appendChild(list);
    box.appendChild(foot);
    preview.appendChild(box);
    state.refresh();
    setInfo('10 个词 · 屏幕练习', '第一次作答计分 · 全部答完自动记录');
    setNote('');
  }

  /* ================================================================== *
   * 十·七、打印：音节填空 20 题 + 答案页
   * ================================================================== */
  function fillPrintRow(q, i, m) {
    var r = el('div', 'frow');
    r.style.height = num(m.rowH) + 'mm';
    r.setAttribute('data-type', q.type);
    r.setAttribute('data-syllable', q.syl);
    r.setAttribute('data-answer', q.answer);
    r.appendChild(el('span', 'fno', (i + 1) + '.'));
    r.appendChild(fillPromptNode(q, false));
    var g = el('div', 'fgrid');
    g.appendChild(fourLine(m.gw, m.gh));
    r.appendChild(g);
    return r;
  }

  function fillAnswerGrid(qs) {
    var grid = el('div', 'ansgrid');
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      var it = el('div', 'ansitem');
      it.setAttribute('data-answer', q.answer);
      it.setAttribute('data-syllable', q.syl);
      it.appendChild(el('span', 'ansno', (i + 1) + '.'));
      var main = el('span', 'ansmain', q.answer);
      main.setAttribute('lang', 'zh-Latn-pinyin');
      it.appendChild(main);
      if (q.type !== 'blend') {
        var full = el('span', 'ansfull', '（' + q.syl + '）');
        full.setAttribute('lang', 'zh-Latn-pinyin');
        it.appendChild(full);
      }
      grid.appendChild(it);
    }
    return grid;
  }

  function renderFillPrint() {
    var qs = buildQuestions(FILL_PRINT, cfg.fillKind);
    if (!qs.length) {
      showEmpty('暂时出不了音节题', '拼音数据没有读出来，刷新页面再试。');
      setInfo('共 0 题', '先刷新页面');
      setNote('');
      return;
    }
    var m = {
      rowH: BODY_H / FILL_PRINT,
      gh: Math.min(9.5, BODY_H / FILL_PRINT - 3),
      gw: 108
    };
    var page = newPage();
    page.appendChild(sheetHead('音节填空',
      '第 1 / 2 页 · ' + FILL_PRINT + ' 题 · ' + KIND_LABEL[cfg.fillKind]));
    var box = el('div', 'frows');
    box.style.height = num(BODY_H) + 'mm';
    for (var i = 0; i < qs.length; i++) box.appendChild(fillPrintRow(qs[i], i, m));
    page.appendChild(box);

    var ans = newPage();
    ans.appendChild(sheetHead('音节填空 · 答案',
      '第 2 / 2 页 · ' + FILL_PRINT + ' 题'));
    ans.appendChild(fillAnswerGrid(qs));

    setInfo('共 ' + qs.length + ' 题 · 2 页',
      '每页 20 题 · ' + KIND_LABEL[cfg.fillKind] + ' · 附答案页 · A4 纵向');
    setNote('');
  }

  /* ================================================================== *
   * 十·八、打印：词语注音 10 个词 + 答案页
   * ================================================================== */
  /* 田字格：外框实线 + 十字虚线。ch 有值就在格子里印一个字（教材生字用）。 */
  function tianzi(size, ch) {
    var s = svgTag('svg');
    s.setAttribute('class', 'tzgrid');
    s.setAttribute('viewBox', '0 0 ' + num(size) + ' ' + num(size));
    s.setAttribute('width', num(size) + 'mm');
    s.setAttribute('height', num(size) + 'mm');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    var pad = 0.2;
    var rect = svgTag('rect');
    rect.setAttribute('x', num(pad));
    rect.setAttribute('y', num(pad));
    rect.setAttribute('width', num(size - pad * 2));
    rect.setAttribute('height', num(size - pad * 2));
    rect.setAttribute('fill', 'none');
    rect.setAttribute('stroke', GRID_LINES[2][1]);
    rect.setAttribute('stroke-width', '0.35');
    s.appendChild(rect);
    var l1 = svgTag('line'), l2 = svgTag('line');
    var mid = size / 2;
    l1.setAttribute('x1', '0'); l1.setAttribute('y1', num(mid));
    l1.setAttribute('x2', num(size)); l1.setAttribute('y2', num(mid));
    l2.setAttribute('x1', num(mid)); l2.setAttribute('y1', '0');
    l2.setAttribute('x2', num(mid)); l2.setAttribute('y2', num(size));
    [l1, l2].forEach(function (l) {
      l.setAttribute('stroke', '#b6c4d2');
      l.setAttribute('stroke-width', '0.25');
      l.setAttribute('stroke-dasharray', '1 .8');
    });
    s.appendChild(l1);
    s.appendChild(l2);
    if (ch) {
      var t = svgTag('text');
      t.setAttribute('x', num(size / 2));
      t.setAttribute('y', num(size / 2));
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('dominant-baseline', 'central');
      t.setAttribute('font-family', HZ_SVG);
      t.setAttribute('font-size', num(size * 0.62));
      t.setAttribute('fill', '#111111');
      t.setAttribute('lang', 'zh-Hans');
      t.textContent = ch;
      s.appendChild(t);
    }
    return s;
  }

  function wordCard(item) {
    var c = el('div', 'wcard');
    c.setAttribute('data-word', item.w);
    c.setAttribute('data-py', item.py);
    var hz = el('div', 'whz', item.w);
    hz.setAttribute('lang', 'zh-Hans');
    c.appendChild(hz);
    var g = el('div', 'wpylines');
    g.appendChild(fourLine(82, 11));
    c.appendChild(g);
    var row = el('div', 'wtzrow');
    row.appendChild(tianzi(17));
    row.appendChild(tianzi(17));
    c.appendChild(row);
    return c;
  }

  function wordAnswerGrid(qs) {
    var grid = el('div', 'wansgrid');
    for (var i = 0; i < qs.length; i++) {
      var it = el('div', 'wansitem');
      it.setAttribute('data-py', qs[i].py);
      var hz = el('span', 'wanshz', qs[i].w);
      hz.setAttribute('lang', 'zh-Hans');
      var py = el('span', 'wanspy', qs[i].py);
      py.setAttribute('lang', 'zh-Latn-pinyin');
      it.appendChild(hz);
      it.appendChild(py);
      grid.appendChild(it);
    }
    return grid;
  }

  function renderWordPrint() {
    var qs = buildWordQuestions(WORD_PRINT);
    if (!qs.length) {
      showEmpty('暂时出不了词语题', '写字表没有读出来，刷新页面再试。');
      setInfo('共 0 词', '先刷新页面');
      setNote('');
      return;
    }
    var page = newPage();
    page.appendChild(sheetHead('词语注音',
      '第 1 / 2 页 · ' + WORD_PRINT + ' 个词'));
    var grid = el('div', 'wgrid');
    for (var i = 0; i < qs.length; i++) grid.appendChild(wordCard(qs[i]));
    page.appendChild(grid);

    var ans = newPage();
    ans.appendChild(sheetHead('词语注音 · 答案',
      '第 2 / 2 页 · ' + WORD_PRINT + ' 个词'));
    ans.appendChild(wordAnswerGrid(qs));

    setInfo('共 ' + qs.length + ' 个词 · 2 页',
      '每页 10 个词 · 附答案页 · A4 纵向');
    setNote('');
  }

  /* ================================================================== *
   * 十·八二、打印：教材生字拼写（看汉字写拼音 + 看拼音写汉字 + 答案页）
   *   数据来自 TEXTBOOKS_ZH 写字表；题量 = 所选单元字数，
   *   每页 TBZH_ROWS 行，超一页自动分页（每张 .page 打印时 break-inside:avoid）。
   * ================================================================== */
  function tbzhChars() {
    var book = tbBookById(cfg.tbzhBook);
    var units = tbUnitsOf(book), u = null, i;
    for (i = 0; i < units.length; i++) if (units[i].no === cfg.tbzhUnit) u = units[i];
    if (!u && units.length) u = units[0];
    return { book: book, unit: u, chars: (u && u.chars) || [] };
  }

  /* 看汉字写拼音：田字格里印字，旁边四线三格空着写拼音 */
  function tbzhRowA(item, i) {
    var r = el('div', 'tzrow');
    r.setAttribute('data-kind', 'py');
    r.setAttribute('data-c', item.c);
    r.setAttribute('data-py', item.py);
    r.style.height = num(TBZH_ROW_H) + 'mm';
    r.appendChild(el('span', 'tzno', (i + 1) + '.'));
    var cell = el('div', 'tzcell');
    cell.appendChild(tianzi(TBZH_TZ_A, item.c));
    r.appendChild(cell);
    var g = el('div', 'tzpyw');
    g.appendChild(fourLine(TBZH_PY_W, TBZH_PY_H));
    r.appendChild(g);
    return r;
  }

  /* 看拼音写汉字：印拼音，旁边两个空田字格（写一遍不过瘾，写两遍） */
  function tbzhRowB(item, i) {
    var r = el('div', 'tzrow');
    r.setAttribute('data-kind', 'hz');
    r.setAttribute('data-c', item.c);
    r.setAttribute('data-py', item.py);
    r.style.height = num(TBZH_ROW_H) + 'mm';
    r.appendChild(el('span', 'tzno', (i + 1) + '.'));
    var lab = el('div', 'tzpylab');
    lab.setAttribute('lang', 'zh-Latn-pinyin');
    lab.textContent = item.py;
    r.appendChild(lab);
    var c1 = el('div', 'tzcell');
    c1.appendChild(tianzi(TBZH_TZ_B));
    r.appendChild(c1);
    var c2 = el('div', 'tzcell');
    c2.appendChild(tianzi(TBZH_TZ_B));
    r.appendChild(c2);
    return r;
  }

  function tbzhAnsItem(item, i) {
    var it = el('div', 'tzansitem');
    it.setAttribute('data-c', item.c);
    it.setAttribute('data-py', item.py);
    it.appendChild(el('span', 'ansno', (i + 1) + '.'));
    var hz = el('span', 'tzanshz', item.c);
    hz.setAttribute('lang', 'zh-Hans');
    var py = el('span', 'tzanspy', item.py);
    py.setAttribute('lang', 'zh-Latn-pinyin');
    it.appendChild(hz);
    it.appendChild(py);
    return it;
  }

  function renderTbZh() {
    var got = tbzhChars();
    var chars = got.chars;
    if (!got.book || !got.unit || !chars.length) {
      showEmpty('这一册还没有写字表',
        '只有收了写字表的小学册能出纸；初中册和还没收录的学期不出题，换个年级 / 学期 / 单元试试。');
      setInfo('共 0 题 · 0 页', '先选年级 / 学期 / 单元');
      setNote('');
      return;
    }
    var meta = got.book.name + ' · ' + got.unit.name;
    var p, page, box, k, idx, totalA, totalB, totalAns;
    var perAns = TBZH_ANS_ROWS * 2;

    /* 第一种纸：看汉字写拼音 */
    totalA = Math.ceil(chars.length / TBZH_ROWS);
    for (p = 0; p < totalA; p++) {
      page = newPage();
      page.appendChild(sheetHead('教材生字 · 看汉字写拼音',
        meta + ' · 第 ' + (p + 1) + ' / ' + totalA + ' 页'));
      box = el('div', 'tzrows');
      box.style.height = num(BODY_H) + 'mm';
      for (k = 0; k < TBZH_ROWS; k++) {
        idx = p * TBZH_ROWS + k;
        if (idx < chars.length) box.appendChild(tbzhRowA(chars[idx], idx));
      }
      page.appendChild(box);
    }

    /* 第二种纸：看拼音写汉字 */
    totalB = Math.ceil(chars.length / TBZH_ROWS);
    for (p = 0; p < totalB; p++) {
      page = newPage();
      page.appendChild(sheetHead('教材生字 · 看拼音写汉字',
        meta + ' · 第 ' + (p + 1) + ' / ' + totalB + ' 页'));
      box = el('div', 'tzrows');
      box.style.height = num(BODY_H) + 'mm';
      for (k = 0; k < TBZH_ROWS; k++) {
        idx = p * TBZH_ROWS + k;
        if (idx < chars.length) box.appendChild(tbzhRowB(chars[idx], idx));
      }
      page.appendChild(box);
    }

    /* 答案页（可勾选）：一页 40 条，放不下接着分页 */
    totalAns = 0;
    if (cfg.tbzhAns) {
      totalAns = Math.ceil(chars.length / perAns);
      for (p = 0; p < totalAns; p++) {
        page = newPage();
        page.appendChild(sheetHead('教材生字 · 答案',
          meta + ' · 第 ' + (p + 1) + ' / ' + totalAns + ' 页'));
        box = el('div', 'tzansbox');
        box.style.height = num(BODY_H) + 'mm';
        var grid = el('div', 'tzansgrid');
        var slice = chars.slice(p * perAns, (p + 1) * perAns);
        for (k = 0; k < slice.length; k++) {
          grid.appendChild(tbzhAnsItem(slice[k], p * perAns + k));
        }
        box.appendChild(grid);
        page.appendChild(box);
      }
    }

    setInfo('共 ' + chars.length + ' 题 · ' + (totalA + totalB + totalAns) + ' 页',
      '看汉字写拼音 ' + totalA + ' 页 + 看拼音写汉字 ' + totalB + ' 页' +
      (cfg.tbzhAns ? ' + 答案页 ' + totalAns + ' 页' : '') +
      ' · 每页 ' + TBZH_ROWS + ' 题 · A4 纵向');
    setNote('');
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
    else if (cfg.mode === 'tone') renderTone();
    else if (cfg.mode === 'letter') renderLetters();
    else if (cfg.mode === 'trace') renderTrace();
    else if (cfg.mode === 'daily') renderDaily();
    else if (cfg.mode === 'fill') {
      if (cfg.view === 'print') renderFillPrint();
      else renderFillScreen();
    } else if (cfg.mode === 'wordpy') {
      if (cfg.view === 'print') renderWordPrint();
      else renderWordScreen();
    } else if (cfg.mode === 'tbzh') {
      renderTbZh();
    }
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
    if (mode !== 'card' && mode !== 'blend' && mode !== 'tone' &&
      mode !== 'letter' && mode !== 'trace' && mode !== 'fill' &&
      mode !== 'wordpy' && mode !== 'daily' && mode !== 'tbzh') return;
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
    } else if (cfg.mode === 'tone') {
      if (value !== 4 && value !== 6 && value !== 8) return;
      cfg.perTone = value;
    } else {
      return;
    }
    onChange();
  }

  function setDay(value) {
    value = parseInt(value, 10);
    if (!(value >= 1 && value <= DAILY_DAYS) || value === cfg.day) return;
    cfg.day = value;
    onChange();
  }

  function setPick(group, list) {
    if (group === 'init') cfg.init = list.slice();
    else if (group === 'fin') cfg.fin = list.slice();
    else if (group === 'letter') cfg.letters = list.slice();
    else if (group === 'trace') cfg.traceLetters = list.slice();
    onChange();
  }

  function togglePick(group, key) {
    var order, arr, i;
    if (group === 'letter') {
      order = LETTERS;
      arr = cfg.letters;
    } else if (group === 'trace') {
      order = TRACE_ORDER;
      arr = cfg.traceLetters;
    } else {
      order = group === 'init' ? INITIALS : FINALS;
      arr = group === 'init' ? cfg.init : cfg.fin;
    }
    i = arr.indexOf(key);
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

  /* ---- 教材生字：年级 / 学期 / 册 / 单元 四个下拉 ----
     年级只列有写字表的册（初中册没 chars，tbAllBooks 已经滤掉）；
     学期固定上 / 下；册按年级 + 学期过滤；单元列有字的单元并标字数。 */
  function fillTbzhOptions(sel, items) {
    clearNode(sel);
    for (var i = 0; i < items.length; i++) {
      var o = document.createElement('option');
      o.value = items[i][0];
      o.textContent = items[i][1];
      sel.appendChild(o);
    }
  }

  function fillTbzhGrade() {
    var books = tbAllBooks(), seen = [], items = [], i, g;
    for (i = 0; i < books.length; i++) {
      g = tbGradeOf(books[i]);
      if (seen.indexOf(g) < 0) {
        seen.push(g);
        items.push([String(g), (TBZH_GRADE_CN[g] || g) + '年级']);
      }
    }
    items.sort(function (a, b) { return parseInt(a[0], 10) - parseInt(b[0], 10); });
    if (!items.length) items.push(['', '暂无教材数据']);
    fillTbzhOptions(tbzhGradeSel, items);
  }

  function fillTbzhTerm() {
    fillTbzhOptions(tbzhTermSel, [['上', '上册'], ['下', '下册']]);
  }

  function fillTbzhBooks() {
    var books = tbzhBooksFor(cfg.tbzhGrade, cfg.tbzhTerm);
    var items = [], ok = false, i;
    for (i = 0; i < books.length; i++) {
      items.push([books[i].id, books[i].name]);
      if (books[i].id === cfg.tbzhBook) ok = true;
    }
    if (!items.length) {
      items.push(['', '这一学期暂无写字表']);
      cfg.tbzhBook = '';
    } else if (!ok) {
      cfg.tbzhBook = books[0].id;
    }
    fillTbzhOptions(tbzhBookSel, items);
  }

  function fillTbzhUnits() {
    var units = tbUnitsOf(tbBookById(cfg.tbzhBook));
    var items = [], ok = false, i;
    for (i = 0; i < units.length; i++) {
      items.push([String(units[i].no), units[i].name + '（' + units[i].chars.length + ' 字）']);
      if (units[i].no === cfg.tbzhUnit) ok = true;
    }
    if (!items.length) {
      items.push(['', '暂无写字表']);
      cfg.tbzhUnit = 0;
    } else if (!ok) {
      cfg.tbzhUnit = units[0].no;
    }
    fillTbzhOptions(tbzhUnitSel, items);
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
    syncChips('#letterChips', cfg.letters);
    syncChips('#traceChips', cfg.traceLetters);
    document.getElementById('initCnt').textContent = '（' + cfg.init.length + '）';
    document.getElementById('finCnt').textContent = '（' + cfg.fin.length + '）';
    document.getElementById('letterCnt').textContent = '（' + cfg.letters.length + '）';
    document.getElementById('traceCnt').textContent = '（' + cfg.traceLetters.length + '）';

    syncSeg('#letterOpts', 'data-case', cfg.letterCase);
    syncSeg('#letterOpts', 'data-trace', String(cfg.trace));
    syncSeg('#letterOpts', 'data-write', String(cfg.write));
    syncSeg('#fillOpts', 'data-kind', cfg.fillKind);
    syncSeg('#fillOpts', 'data-view', cfg.view);
    syncSeg('#wordOpts', 'data-view', cfg.view);

    daySel.value = String(cfg.day);
    dayPrev.disabled = cfg.day <= 1;
    dayNext.disabled = cfg.day >= DAILY_DAYS;

    cardOpts.hidden = cfg.mode !== 'card';
    blendOpts.hidden = cfg.mode !== 'blend';
    toneOpts.hidden = cfg.mode !== 'tone';
    letterOpts.hidden = cfg.mode !== 'letter';
    traceOpts.hidden = cfg.mode !== 'trace';
    fillOpts.hidden = cfg.mode !== 'fill';
    wordOpts.hidden = cfg.mode !== 'wordpy';
    dailyOpts.hidden = cfg.mode !== 'daily';
    tbzhOpts.hidden = cfg.mode !== 'tbzh';

    tbzhGradeSel.value = String(cfg.tbzhGrade);
    tbzhTermSel.value = cfg.tbzhTerm;
    tbzhBookSel.value = cfg.tbzhBook;
    tbzhUnitSel.value = String(cfg.tbzhUnit || '');
    document.getElementById('tbzhAns').checked = !!cfg.tbzhAns;

    if (sylInput.value !== cfg.sylText) sylInput.value = cfg.sylText;
  }

  function syncSeg(host, attr, value) {
    var btns = $$(host + ' [' + attr + ']'), i, on;
    for (i = 0; i < btns.length; i++) {
      on = btns[i].getAttribute(attr) === value;
      toggleClass(btns[i], 'on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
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
    letterOpts = document.getElementById('letterOpts');
    fillOpts = document.getElementById('fillOpts');
    wordOpts = document.getElementById('wordOpts');
    traceOpts = document.getElementById('traceOpts');
    dailyOpts = document.getElementById('dailyOpts');
    daySel = document.getElementById('daySel');
    dayPrev = document.getElementById('dayPrev');
    dayNext = document.getElementById('dayNext');
    sylInput = document.getElementById('syl');
    tbzhOpts = document.getElementById('tbzhOpts');
    tbzhGradeSel = document.getElementById('tbzhGrade');
    tbzhTermSel = document.getElementById('tbzhTerm');
    tbzhBookSel = document.getElementById('tbzhBook');
    tbzhUnitSel = document.getElementById('tbzhUnit');
    fillTbzhGrade();
    fillTbzhTerm();
    fillTbzhBooks();
    fillTbzhUnits();

    buildChips(document.getElementById('initChips'), INITIALS, 'init', '声母');
    buildChips(document.getElementById('finChips'), FINALS, 'fin', '韵母');
    buildChips(document.getElementById('letterChips'), LETTERS, 'letter', '字母');
    buildChips(document.getElementById('traceChips'), TRACE_ORDER, 'trace', '描红字母');

    for (var d = 1; d <= DAILY_DAYS; d++) {
      var opt = document.createElement('option');
      opt.value = String(d);
      opt.textContent = '第 ' + d + ' 天';
      daySel.appendChild(opt);
    }

    $$('.modebar button[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
    });
    $$('#cardOpts [data-per], #blendOpts [data-per], #toneOpts [data-per]').forEach(function (b) {
      b.addEventListener('click', function () {
        setPer(parseInt(b.getAttribute('data-per'), 10));
      });
    });
    $$('#letterOpts [data-case]').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.letterCase = b.getAttribute('data-case');
        onChange();
      });
    });
    $$('#letterOpts [data-trace]').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.trace = parseInt(b.getAttribute('data-trace'), 10);
        onChange();
      });
    });
    $$('#letterOpts [data-write]').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.write = parseInt(b.getAttribute('data-write'), 10);
        onChange();
      });
    });
    $$('#fillOpts [data-kind]').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.fillKind = b.getAttribute('data-kind');
        onChange();
      });
    });
    $$('#fillOpts [data-view], #wordOpts [data-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        cfg.view = b.getAttribute('data-view');
        onChange();
      });
    });
    document.getElementById('letterAll').addEventListener('click', function () {
      setPick('letter', LETTERS);
    });
    document.getElementById('letterVowels').addEventListener('click', function () {
      setPick('letter', VOWELS);
    });
    document.getElementById('letterNone').addEventListener('click', function () {
      setPick('letter', []);
    });
    document.getElementById('traceAll').addEventListener('click', function () {
      setPick('trace', TRACE_ORDER);
    });
    document.getElementById('traceVowels').addEventListener('click', function () {
      setPick('trace', ['a', 'o', 'e', 'i', 'u', 'ü']);
    });
    document.getElementById('traceNone').addEventListener('click', function () {
      setPick('trace', []);
    });
    daySel.addEventListener('change', function () { setDay(daySel.value); });
    dayPrev.addEventListener('click', function () { setDay(cfg.day - 1); });
    dayNext.addEventListener('click', function () { setDay(cfg.day + 1); });
    tbzhGradeSel.addEventListener('change', function () {
      cfg.tbzhGrade = parseInt(tbzhGradeSel.value, 10) || 1;
      fillTbzhBooks();
      fillTbzhUnits();
      onChange();
    });
    tbzhTermSel.addEventListener('change', function () {
      cfg.tbzhTerm = tbzhTermSel.value === '下' ? '下' : '上';
      fillTbzhBooks();
      fillTbzhUnits();
      onChange();
    });
    tbzhBookSel.addEventListener('change', function () {
      cfg.tbzhBook = tbzhBookSel.value;
      fillTbzhUnits();
      onChange();
    });
    tbzhUnitSel.addEventListener('change', function () {
      cfg.tbzhUnit = parseInt(tbzhUnitSel.value, 10) || 0;
      onChange();
    });
    document.getElementById('tbzhAns').addEventListener('change', function () {
      setBool('tbzhAns', this.checked);
    });
    document.getElementById('fillNew').addEventListener('click', function () {
      cfg.seed++;
      onChange();
    });
    document.getElementById('wordNew').addEventListener('click', function () {
      cfg.seed++;
      onChange();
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

    document.getElementById('print').addEventListener('click', doPrint);
    document.getElementById('copy').addEventListener('click', copyLink);
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.load) {
      try {
        document.fonts.load('100px Andika').then(function () { measureFontRatios(true); },
          function () { });
      } catch (e) { /* 老浏览器没有 document.fonts，不影响出纸 */ }
    }
  }

  /* 屏幕练习点「打印」时先切到打印题纸，避免把屏幕上的输入框打出来。 */
  function doPrint() {
    if ((cfg.mode === 'fill' || cfg.mode === 'wordpy') && cfg.view !== 'print') {
      cfg.view = 'print';
      onChange();
      setTimeout(function () { window.print(); }, 80);
      return;
    }
    window.print();
  }

  /* ================================================================== *
   * 十三、启动
   * ================================================================== */
  function boot() {
    readURL();
    writeURL();                 /* 进页面就把当前设置写进地址栏，复制链接即可分享 */
    measureFontRatios(false);   /* 字体没下载完时先量一次后备字体，font load 后再量一次重画 */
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
        parseSyllables: parseSyllables, hzOf: hzOf, afterJQX: afterJQX,
        LETTERS: LETTERS, splitSyllable: splitSyllable, hasTone: hasTone,
        TRACE_ORDER: TRACE_ORDER, TRACE_POS: TRACE_POS, TRACE_LABEL: TRACE_LABEL,
        TRACE_TONE_FINAL: TRACE_TONE_FINAL, traceTones: traceTones,
        buildDaily: buildDaily, dailyWordPool: dailyWordPool,
        dailyWordsForDay: dailyWordsForDay, dailyBlendsForDay: dailyBlendsForDay,
        DAILY_VOWEL_PLAN: DAILY_VOWEL_PLAN, DAILY_WHOLE_PLAN: DAILY_WHOLE_PLAN,
        WHOLE_CARDS: WHOLE_CARDS,
        buildSylPool: buildSylPool, buildWordPool: buildWordPool,
        buildQuestions: buildQuestions, buildWordQuestions: buildWordQuestions,
        normalizeTyped: normalizeTyped, lettersOf: lettersOf, judgeAnswer: judgeAnswer,
        WORD_PY_FIX: WORD_PY_FIX,
        tbAllBooks: tbAllBooks, tbBookById: tbBookById, tbGradeOf: tbGradeOf,
        tbTermOf: tbTermOf, tbUnitsOf: tbUnitsOf, tbzhBooksFor: tbzhBooksFor,
        TBZH_ROW_H: TBZH_ROW_H, TBZH_ROWS: TBZH_ROWS, TBZH_ANS_ROWS: TBZH_ANS_ROWS
      };
    }
    return;
  }

  boot();
})();
