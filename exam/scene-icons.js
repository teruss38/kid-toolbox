/* 英语测试卷 · 看图题的图标库（人物 / 动物 / 文具 / 食物）
   ------------------------------------------------------------------
   和 figures.js 一样：只画图，不出题；全部手写内联 SVG，不用 emoji、
   不引外部图片、不联网，file:// 直接可用。

   每个图标画在 10 × 10 的方框里：
     - 描边 #111，少量实心也是 #111（打印时 style.css 统一压成纯黑）；
     - 线宽固定 0.5mm：外层按 sizeMM / 10 缩放，stroke-width 反算；
     - 默认 12mm 见方，允许 8–18mm（看图题按 18mm 显示，线宽仍是 0.5mm）；
       未知单词返回空字符串。

   暴露到 window.EXAM_SCENE：
     SCENE_MAP  英文单词（小写）→ 图标名
     ICONS      图标名列表
     NAMES      图标名 → 中文
     has(word)              有没有图标
     iconName(word)         单词 → 图标名（没有则 ''）
     iconFor(word, sizeMM)  单词 → 完整 SVG 字符串（没有则 ''）

   node 里 require 也能用（`module.exports` + `global.EXAM_SCENE`）。
*/
(function (root) {
  'use strict';

  var BOX = 10;      /* 图标坐标框 10 × 10 */
  var STROKE = 0.5;  /* mm */
  var DEFAULT_MM = 12;
  var MIN_MM = 8;
  var MAX_MM = 18;  /* 看图题里的 .scene-fig 按 18mm 显示，放大后线宽仍为 0.5mm */

  var ICONS = [
    'family', 'parents', 'father', 'mother', 'brother', 'sister',
    'grandma', 'grandpa',
    'dog', 'cat', 'bird', 'fish', 'rabbit', 'hamster', 'tortoise',
    'book', 'pen', 'pencil', 'ruler', 'bag', 'eraser',
    'apple', 'banana', 'sun'
  ];

  var NAMES = {
    family: '一家人', parents: '父母', father: '爸爸', mother: '妈妈',
    brother: '哥哥/弟弟', sister: '姐姐/妹妹',
    grandma: '奶奶/外婆', grandpa: '爷爷/外公',
    dog: '狗', cat: '猫', bird: '鸟', fish: '鱼', rabbit: '兔子',
    hamster: '仓鼠', tortoise: '乌龟',
    book: '书', pen: '钢笔', pencil: '铅笔', ruler: '直尺', bag: '书包',
    eraser: '橡皮', apple: '苹果', banana: '香蕉', sun: '太阳'
  };

  /* 单词 → 图标名。除了任务要求的 21 个词，还收了教材里的
     dad / mum 以及常见同义词、复数（复数只是查图方便，
     出题时仍按词表里的原词显示）。 */
  var SCENE_MAP = {
    family: 'family', families: 'family',
    parent: 'parents', parents: 'parents',

    mother: 'mother', mothers: 'mother',
    mum: 'mother', mums: 'mother',
    mom: 'mother', moms: 'mother',
    mummy: 'mother', mommy: 'mother', mama: 'mother',

    father: 'father', fathers: 'father',
    dad: 'father', dads: 'father',
    daddy: 'father', papa: 'father',

    brother: 'brother', brothers: 'brother',
    sister: 'sister', sisters: 'sister',

    grandma: 'grandma', grandmas: 'grandma',
    grandmother: 'grandma', grandmothers: 'grandma',
    granny: 'grandma', nana: 'grandma',

    grandpa: 'grandpa', grandpas: 'grandpa',
    grandfather: 'grandpa', grandfathers: 'grandpa',
    granddad: 'grandpa',

    dog: 'dog', dogs: 'dog', puppy: 'dog', puppies: 'dog',
    cat: 'cat', cats: 'cat', kitten: 'cat', kittens: 'cat',
    bird: 'bird', birds: 'bird',
    fish: 'fish', fishes: 'fish',
    rabbit: 'rabbit', rabbits: 'rabbit', bunny: 'rabbit', bunnies: 'rabbit',
    hamster: 'hamster', hamsters: 'hamster',
    tortoise: 'tortoise', tortoises: 'tortoise',
    turtle: 'tortoise', turtles: 'tortoise',

    book: 'book', books: 'book',
    pen: 'pen', pens: 'pen',
    pencil: 'pencil', pencils: 'pencil',
    ruler: 'ruler', rulers: 'ruler',
    bag: 'bag', bags: 'bag',
    'school bag': 'bag', 'school bags': 'bag',
    'pencil case': 'bag', 'pencil cases': 'bag',
    eraser: 'eraser', erasers: 'eraser', rubber: 'eraser',

    apple: 'apple', apples: 'apple',
    banana: 'banana', bananas: 'banana',
    sun: 'sun', suns: 'sun'
  };

  /* ------------------------------------------------------------------ *
   * 人物
   * ------------------------------------------------------------------ */

  function fatherBody() {
    /* 宽肩 + 短发 + 领带 + 长裤：爸爸 */
    return '<circle cx="5" cy="2.75" r="1.32"/>' +
      '<path class="solid" fill="#111" d="M3.66 2.62C3.6 1.08 6.4 1.08 6.34 2.62 6.12 2.18 5.62 2.02 5 2.04 4.38 2.02 3.88 2.18 3.66 2.62Z"/>' +
      '<circle class="solid" fill="#111" cx="4.55" cy="2.95" r=".19"/>' +
      '<circle class="solid" fill="#111" cx="5.45" cy="2.95" r=".19"/>' +
      '<path d="M4.66 3.42C4.84 3.58 5.16 3.58 5.34 3.42"/>' +
      '<path d="M4.72 4.02V4.42M5.28 4.02V4.42"/>' +
      '<path d="M3.2 4.48H6.8L6.6 6.85H3.4Z"/>' +
      '<path d="M4.5 4.48 5 4.88 5.5 4.48"/>' +
      '<path class="solid" fill="#111" d="M5 4.62 5.3 4.96 5 5.3 4.7 4.96Z"/>' +
      '<path class="solid" fill="#111" d="M5 5.24 5.4 5.55 5.18 6.45 5 6.7 4.82 6.45 4.6 5.55Z"/>' +
      '<path d="M3.25 4.68 2.65 6.15 2.9 6.7"/>' +
      '<path d="M6.75 4.68 7.35 6.15 7.1 6.7"/>' +
      '<path d="M3.4 6.85H6.6"/>' +
      '<path d="M3.4 6.85H6.6L6.52 9.1H5.35L5 7.55 4.65 9.1H3.48Z"/>' +
      '<path d="M3.48 9.1 3.32 9.4H4.55L4.65 9.1M5.35 9.1 5.45 9.4H6.68L6.52 9.1"/>';
  }

  function motherBody() {
    /* 长发披肩 + 连衣裙 + 手提包：妈妈 */
    return '<circle cx="5" cy="2.75" r="1.3"/>' +
      '<path class="solid" fill="#111" d="M3.66 2.6C3.52 3.2 3.46 4.15 3.6 4.98L3.28 5.3C2.96 4.72 2.96 3.45 3.3 2.72 3.58 1.88 4.22 1.36 5 1.36 5.78 1.36 6.42 1.88 6.7 2.72 7.04 3.45 7.04 4.72 6.72 5.3L6.4 4.98C6.54 4.15 6.48 3.2 6.34 2.6 6.02 2.16 3.98 2.16 3.66 2.6Z"/>' +
      '<circle class="solid" fill="#111" cx="4.55" cy="2.96" r=".19"/>' +
      '<circle class="solid" fill="#111" cx="5.45" cy="2.96" r=".19"/>' +
      '<path d="M4.66 3.5C4.84 3.66 5.16 3.66 5.34 3.5"/>' +
      '<path d="M4.72 4.0V4.4M5.28 4.0V4.4"/>' +
      '<path d="M3.72 4.42H6.28L6.6 5.9 7.12 7.95H2.88L3.4 5.9Z"/>' +
      '<path d="M3.52 5.9H6.48"/>' +
      '<path d="M4.6 4.42 5 4.78 5.4 4.42"/>' +
      '<path d="M3.76 4.58 2.75 6.2"/>' +
      '<path d="M6.24 4.58 6.95 6.05 6.95 6.3"/>' +
      '<path d="M2.15 6.55C2.15 6.05 3.15 6.05 3.15 6.55"/>' +
      '<rect x="1.95" y="6.55" width="1.2" height=".95" rx=".18"/>' +
      '<path d="M4.4 7.95V9.1M5.6 7.95V9.1"/>' +
      '<path d="M4.4 9.1 3.75 9.3M5.6 9.1 6.25 9.3"/>';
  }

  function brotherBody() {
    /* 个子略矮 + 圆领短袖 T 恤 + 短裤：哥哥/弟弟 */
    return '<circle cx="5" cy="3.32" r="1.18"/>' +
      '<path class="solid" fill="#111" d="M3.86 3.1C3.84 1.9 6.16 1.9 6.14 3.1 5.86 2.68 4.14 2.68 3.86 3.1Z"/>' +
      '<path d="M5.15 2.02C5.4 1.72 5.7 1.76 5.82 1.96"/>' +
      '<circle class="solid" fill="#111" cx="4.58" cy="3.42" r=".18"/>' +
      '<circle class="solid" fill="#111" cx="5.42" cy="3.42" r=".18"/>' +
      '<path d="M4.7 3.92C4.87 4.08 5.13 4.08 5.3 3.92"/>' +
      '<path d="M4.78 4.45V4.8M5.22 4.45V4.8"/>' +
      '<path d="M4.55 4.9 3.72 4.9 3.05 5.55 3.45 5.95 3.92 5.45 3.6 6.8H6.4L6.08 5.45 6.55 5.95 6.95 5.55 6.28 4.9 5.45 4.9C5.3 5.2 4.7 5.2 4.55 4.9Z"/>' +
      '<path d="M3.45 5.95 3.15 6.55 3.3 6.75"/>' +
      '<path d="M6.55 5.95 6.85 6.55 6.7 6.75"/>' +
      '<path d="M3.45 6.8H6.55L6.5 7.8H5.35L5 7.35 4.65 7.8H3.5Z"/>' +
      '<path d="M4.25 7.8V8.95M5.75 7.8V8.95"/>' +
      '<path d="M4.25 8.95 3.75 9.2H3.35M5.75 8.95 6.25 9.2H6.65"/>';
  }

  function sisterBody() {
    /* 双马尾 + 连衣裙：姐姐/妹妹 */
    return '<circle cx="5" cy="3.3" r="1.18"/>' +
      '<path class="solid" fill="#111" d="M3.3 3.34C3.12 3.4 2.85 3.75 2.8 4.2 2.75 4.65 2.95 5.0 3.2 5.0 3.4 4.9 3.45 4.55 3.35 4.2 3.3 3.9 3.35 3.6 3.3 3.34Z"/>' +
      '<path class="solid" fill="#111" d="M6.7 3.34C6.88 3.4 7.15 3.75 7.2 4.2 7.25 4.65 7.05 5.0 6.8 5.0 6.6 4.9 6.55 4.55 6.65 4.2 6.7 3.9 6.65 3.6 6.7 3.34Z"/>' +
      '<path class="solid" fill="#111" d="M3.35 3.2 3.05 3.05 3.05 3.35Z"/>' +
      '<path class="solid" fill="#111" d="M3.35 3.2 3.65 3.05 3.65 3.35Z"/>' +
      '<circle class="solid" fill="#111" cx="3.35" cy="3.2" r=".08"/>' +
      '<path d="M3.65 3.2H3.86"/>' +
      '<path class="solid" fill="#111" d="M6.65 3.2 6.95 3.05 6.95 3.35Z"/>' +
      '<path class="solid" fill="#111" d="M6.65 3.2 6.35 3.05 6.35 3.35Z"/>' +
      '<circle class="solid" fill="#111" cx="6.65" cy="3.2" r=".08"/>' +
      '<path d="M6.35 3.2H6.14"/>' +
      '<path class="solid" fill="#111" d="M3.84 3.15C3.82 1.9 6.18 1.9 6.16 3.15 5.9 2.72 4.1 2.72 3.84 3.15Z"/>' +
      '<circle class="solid" fill="#111" cx="4.6" cy="3.45" r=".18"/>' +
      '<circle class="solid" fill="#111" cx="5.4" cy="3.45" r=".18"/>' +
      '<path d="M4.72 3.95C4.88 4.1 5.12 4.1 5.28 3.95"/>' +
      '<path d="M4.8 4.42V4.85M5.2 4.42V4.85"/>' +
      '<path d="M3.85 4.9H6.15L6.35 6.0 7.0 7.95H3.0L3.65 6.0Z"/>' +
      '<path d="M3.62 6.0H6.38"/>' +
      '<path d="M4.62 4.9 5 5.2 5.38 4.9"/>' +
      '<path d="M3.9 5.05 3.15 6.3 3.3 6.6"/>' +
      '<path d="M6.1 5.05 6.85 6.3 6.7 6.6"/>' +
      '<path d="M4.35 7.95V9.05M5.65 7.95V9.05"/>' +
      '<path d="M4.35 9.05 3.8 9.3M5.65 9.05 6.2 9.3"/>';
  }

  function grandmaBody() {
    /* 发髻 + 圆眼镜 + 长裙 + 围裙：奶奶/外婆 */
    return '<circle cx="5" cy="2.9" r="1.26"/>' +
      '<circle class="solid" fill="#111" cx="5" cy="1.32" r=".42"/>' +
      '<path class="solid" fill="#111" d="M3.78 2.95C3.74 2.15 4.2 1.72 5 1.68 5.8 1.72 6.26 2.15 6.22 2.95 6.05 2.35 5.6 2.15 5 2.15 4.4 2.15 3.95 2.35 3.78 2.95Z"/>' +
      '<path d="M3.78 3.1C3.5 3.5 3.55 4.0 3.78 4.2M6.22 3.1C6.5 3.5 6.45 4.0 6.22 4.2"/>' +
      '<circle cx="4.52" cy="3.0" r=".31"/>' +
      '<circle cx="5.48" cy="3.0" r=".31"/>' +
      '<path d="M4.83 3.0H5.17M4.21 3.0H3.85M5.79 3.0H6.15"/>' +
      '<circle class="solid" fill="#111" cx="4.52" cy="3.0" r=".13"/>' +
      '<circle class="solid" fill="#111" cx="5.48" cy="3.0" r=".13"/>' +
      '<path d="M5 3.18V3.34"/>' +
      '<path d="M4.7 3.58C4.86 3.76 5.14 3.76 5.3 3.58"/>' +
      '<path d="M4.75 4.1V4.45M5.25 4.1V4.45"/>' +
      '<path d="M3.65 4.45H6.35L6.75 6.0 7.35 8.75H2.65L3.25 6.0Z"/>' +
      '<path d="M3.35 6.0H6.65"/>' +
      '<path d="M4.6 4.45 5 4.75 5.4 4.45"/>' +
      '<path d="M3.68 4.6 3.0 6.1 3.2 6.45"/>' +
      '<path d="M6.32 4.6 7.0 6.1 6.8 6.45"/>' +
      '<path d="M4.3 4.9H5.7L6.05 8.0H3.95Z"/>' +
      '<path d="M4.3 4.9 4.05 4.55M5.7 4.9 5.95 4.55"/>' +
      '<path d="M3.55 6.1H6.45"/>' +
      '<path d="M4.5 8.75V9.05M5.5 8.75V9.05"/>' +
      '<path d="M4.5 9.05 3.95 9.25M5.5 9.05 6.05 9.25"/>';
  }

  function grandpaBody() {
    /* 秃顶 + 侧面头发 + 八字胡/络腮胡 + 拐杖，头略低、肩膀前倾 */
    return '<circle cx="4.85" cy="2.9" r="1.26"/>' +
      '<path class="solid" fill="#111" d="M3.58 2.62C3.48 3.05 3.54 3.55 3.74 3.82 3.9 3.55 3.88 3.0 3.85 2.62Z"/>' +
      '<path class="solid" fill="#111" d="M6.12 2.62C6.22 3.05 6.16 3.55 5.96 3.82 5.8 3.55 5.82 3.0 5.85 2.62Z"/>' +
      '<circle class="solid" fill="#111" cx="4.45" cy="2.75" r=".13"/>' +
      '<circle class="solid" fill="#111" cx="5.25" cy="2.75" r=".13"/>' +
      '<path d="M4.85 2.82V3.2"/>' +
      '<path class="solid" fill="#111" d="M4.85 3.2C4.62 3.14 4.35 3.2 4.2 3.36 4.4 3.52 4.66 3.48 4.85 3.34 5.04 3.48 5.3 3.52 5.5 3.36 5.35 3.2 5.08 3.14 4.85 3.2Z"/>' +
      '<path class="solid" fill="#111" d="M3.62 3.4C3.62 4.08 4.0 4.55 4.85 4.55 5.7 4.55 6.08 4.08 6.08 3.4 5.82 3.82 5.4 3.95 4.85 3.95 4.3 3.95 3.88 3.82 3.62 3.4Z"/>' +
      '<path d="M3.45 4.72C3.45 4.5 3.7 4.4 4.05 4.4H5.65C6.0 4.4 6.25 4.5 6.25 4.72L6.7 7.0H3.0Z"/>' +
      '<path d="M4.3 4.7 4.85 5.2 5.4 4.7"/>' +
      '<path d="M4.85 5.2V7.0"/>' +
      '<path d="M3.55 4.85 2.95 6.35 3.15 6.6"/>' +
      '<path d="M6.15 4.85 7.55 5.95"/>' +
      '<path d="M7.55 9.3V6.0C7.55 5.4 8.25 5.4 8.25 6.0"/>' +
      '<path d="M7.2 9.3H7.9"/>' +
      '<path d="M3.0 7.0H6.7L6.6 8.9H5.45L5 7.55 4.55 8.9H3.1Z"/>' +
      '<path d="M3.1 8.9 2.85 9.2H4.35M5.65 9.2H6.95L6.6 8.9"/>';
  }

  function parentBody() {
    /* 爸爸 + 妈妈两人并排 */
    return '<circle cx="2.95" cy="2.35" r="1.0"/>' +
      '<path class="solid" fill="#111" d="M1.98 2.38C1.95 1.35 3.95 1.35 3.92 2.38 3.65 2.02 2.25 2.02 1.98 2.38Z"/>' +
      '<circle class="solid" fill="#111" cx="2.62" cy="2.52" r=".15"/>' +
      '<circle class="solid" fill="#111" cx="3.28" cy="2.52" r=".15"/>' +
      '<path d="M2.72 2.9C2.85 3.03 3.05 3.03 3.18 2.9"/>' +
      '<path d="M2.75 3.32V3.65M3.15 3.32V3.65"/>' +
      '<path d="M1.8 3.7H4.1L3.85 6.4H2.05Z"/>' +
      '<path d="M2.56 3.7 2.95 4.05 3.34 3.7"/>' +
      '<path class="solid" fill="#111" d="M2.95 3.78 3.15 4.05 2.95 4.32 2.75 4.05Z"/>' +
      '<path class="solid" fill="#111" d="M2.95 4.26 3.32 4.55 3.12 5.8 2.95 6.05 2.78 5.8 2.58 4.55Z"/>' +
      '<path d="M1.85 3.85 1.45 5.35 1.65 5.7"/>' +
      '<path d="M4.05 3.85 4.45 5.35"/>' +
      '<path d="M2.05 6.4H3.85L3.78 9.05H3.12L2.95 7.3 2.78 9.05H2.12Z"/>' +
      '<path d="M2.45 9.05 2.0 9.3M3.45 9.05 3.9 9.3"/>' +
      '<circle cx="7.05" cy="2.35" r="1.0"/>' +
      '<path class="solid" fill="#111" d="M6.32 2.3C6.2 2.85 6.18 3.55 6.3 4.4L6.05 4.65C5.88 3.9 5.9 2.9 6.15 2.25 6.4 1.62 6.7 1.35 7.05 1.35 7.4 1.35 7.7 1.62 7.95 2.25 8.2 2.9 8.22 3.9 8.05 4.65L7.8 4.4C7.92 3.55 7.9 2.85 7.78 2.3 7.52 2.0 6.58 2.0 6.32 2.3Z"/>' +
      '<circle class="solid" fill="#111" cx="6.72" cy="2.52" r=".15"/>' +
      '<circle class="solid" fill="#111" cx="7.38" cy="2.52" r=".15"/>' +
      '<path d="M6.82 2.9C6.95 3.03 7.15 3.03 7.28 2.9"/>' +
      '<path d="M6.85 3.32V3.65M7.25 3.32V3.65"/>' +
      '<path d="M6.15 3.7H7.95L8.55 6.7H5.55Z"/>' +
      '<path d="M5.9 5.2H8.2"/>' +
      '<path d="M6.65 3.7 7.05 4.02 7.45 3.7"/>' +
      '<path d="M6.2 3.85 5.7 5.4"/>' +
      '<path d="M7.9 3.85 8.4 5.4 8.2 5.75"/>' +
      '<path d="M6.75 6.7V9.05M7.35 6.7V9.05"/>' +
      '<path d="M6.75 9.05 6.25 9.3M7.35 9.05 7.85 9.3"/>';
  }

  function familyBody() {
    /* 爸爸 + 妈妈 + 小孩 三人并排 */
    return /* 左边爸爸 */ '<circle cx="2.1" cy="2.5" r=".82"/>' +
      '<path class="solid" fill="#111" d="M1.32 2.52C1.3 1.68 2.9 1.68 2.88 2.52 2.62 2.24 1.58 2.24 1.32 2.52Z"/>' +
      '<circle class="solid" fill="#111" cx="1.82" cy="2.6" r=".12"/>' +
      '<circle class="solid" fill="#111" cx="2.38" cy="2.6" r=".12"/>' +
      '<path d="M1.9 2.92C2.0 3.02 2.2 3.02 2.3 2.92"/>' +
      '<path d="M2.1 3.3V3.6"/>' +
      '<path d="M1.1 3.65H3.1L2.85 5.95H1.35Z"/>' +
      '<path d="M1.72 3.65 2.1 3.94 2.48 3.65"/>' +
      '<path class="solid" fill="#111" d="M2.1 3.7 2.24 3.9 2.1 4.1 1.96 3.9Z"/>' +
      '<path class="solid" fill="#111" d="M2.1 4.05 2.36 4.28 2.22 5.2 2.1 5.4 1.98 5.2 1.84 4.28Z"/>' +
      '<path d="M1.15 3.8 0.72 5.05 0.82 5.35"/>' +
      '<path d="M3.05 3.8 3.3 5.05"/>' +
      '<path d="M1.35 5.95H2.85L2.8 8.85H1.4Z"/>' +
      '<path d="M2.1 6.35V8.85"/>' +
      '<path d="M1.85 8.85 1.55 9.1M2.35 8.85 2.65 9.1"/>' +
      /* 右边妈妈 */ '<circle cx="7.9" cy="2.5" r=".82"/>' +
      '<path class="solid" fill="#111" d="M7.2 2.45C7.1 2.9 7.12 3.45 7.2 4.15L6.98 4.38C6.85 3.7 6.85 2.85 7.05 2.4 7.25 1.75 7.55 1.68 7.9 1.68 8.25 1.68 8.55 1.75 8.75 2.4 8.95 2.85 8.95 3.7 8.82 4.38L8.6 4.15C8.68 3.45 8.7 2.9 8.6 2.45 8.35 2.15 7.45 2.15 7.2 2.45Z"/>' +
      '<circle class="solid" fill="#111" cx="7.62" cy="2.6" r=".12"/>' +
      '<circle class="solid" fill="#111" cx="8.18" cy="2.6" r=".12"/>' +
      '<path d="M7.72 2.92C7.82 3.02 7.98 3.02 8.08 2.92"/>' +
      '<path d="M7.9 3.3V3.6"/>' +
      '<path d="M7.15 3.65H8.65L9.1 6.5H6.7Z"/>' +
      '<path d="M6.98 5.0H8.82"/>' +
      '<path d="M7.55 3.65 7.9 3.95 8.25 3.65"/>' +
      '<path d="M7.2 3.8 6.75 5.1"/>' +
      '<path d="M8.6 3.8 9.0 5.1 8.9 5.4"/>' +
      '<path d="M7.55 6.5V8.85M8.25 6.5V8.85"/>' +
      '<path d="M7.55 8.85 7.15 9.1M8.25 8.85 8.65 9.1"/>' +
      /* 中间孩子 */ '<circle cx="5" cy="3.55" r=".68"/>' +
      '<path class="solid" fill="#111" d="M4.36 3.45C4.34 2.88 5.66 2.88 5.64 3.45 5.44 3.18 4.56 3.18 4.36 3.45Z"/>' +
      '<circle class="solid" fill="#111" cx="4.76" cy="3.6" r=".11"/>' +
      '<circle class="solid" fill="#111" cx="5.24" cy="3.6" r=".11"/>' +
      '<path d="M4.82 3.9C4.92 4.0 5.08 4.0 5.18 3.9"/>' +
      '<path d="M5 4.2V4.45"/>' +
      '<path d="M4.4 4.5H5.6L5.7 6.05H4.3Z"/>' +
      '<path d="M4.7 4.5C4.8 4.7 5.2 4.7 5.3 4.5"/>' +
      '<path d="M4.45 4.6 4.05 5.5 4.15 5.7"/>' +
      '<path d="M5.55 4.6 5.95 5.5 5.85 5.7"/>' +
      '<path d="M4.3 6.05H5.7L5.65 6.85H5.15L5 6.55 4.85 6.85H4.35Z"/>' +
      '<path d="M4.7 6.85V8.85M5.3 6.85V8.85"/>' +
      '<path d="M4.7 8.85 4.35 9.1M5.3 8.85 5.65 9.1"/>';
  }

  /* ------------------------------------------------------------------ *
   * 动物
   * ------------------------------------------------------------------ */

  function dogBody() {
    return '<path d="M3.3 5.9C3.3 4.7 6.7 4.7 6.7 5.9L7.1 8.4H2.9Z"/>' +
      '<circle cx="5" cy="3.1" r="1.35"/>' +
      '<path d="M3.9 2.6C3.1 2.2 2.5 2.9 2.7 3.8 2.9 4.6 3.5 4.8 4.0 4.3"/>' +
      '<path d="M6.1 2.6C6.9 2.2 7.5 2.9 7.3 3.8 7.1 4.6 6.5 4.8 6.0 4.3"/>' +
      '<circle class="solid" fill="#111" cx="4.55" cy="2.85" r=".13"/>' +
      '<circle class="solid" fill="#111" cx="5.45" cy="2.85" r=".13"/>' +
      '<circle class="solid" fill="#111" cx="5" cy="3.42" r=".17"/>' +
      '<path d="M5 3.6V3.85M5 3.85C4.72 4.05 4.45 4.05 4.25 3.9M5 3.85C5.28 4.05 5.55 4.05 5.75 3.9"/>' +
      '<path d="M4.1 8.4V9.3M5.9 8.4V9.3"/>' +
      '<path d="M4.1 9.3 3.6 9.4M5.9 9.3 6.4 9.4"/>' +
      '<path d="M7.0 6.4C7.9 6.1 8.3 5.4 8.1 4.8"/>';
  }

  function catBody() {
    return '<path d="M3.4 5.6C3.4 4.5 6.6 4.5 6.6 5.6L7.0 8.5H3.0Z"/>' +
      '<circle cx="5" cy="3.2" r="1.25"/>' +
      '<path d="M3.95 2.25 3.55 0.95 4.75 1.75Z"/>' +
      '<path d="M6.05 2.25 6.45 0.95 5.25 1.75Z"/>' +
      '<path d="M6.8 8.1C8.4 8.2 8.9 6.6 8.0 5.8 7.7 5.5 7.4 5.6 7.4 5.9"/>' +
      '<circle class="solid" fill="#111" cx="4.55" cy="2.95" r=".12"/>' +
      '<circle class="solid" fill="#111" cx="5.45" cy="2.95" r=".12"/>' +
      '<path class="solid" fill="#111" d="M4.84 3.38H5.16L5 3.6Z"/>' +
      '<path d="M5 3.6V3.86M5 3.86C4.75 4.06 4.5 4.06 4.32 3.96M5 3.86C5.25 4.06 5.5 4.06 5.68 3.96"/>' +
      '<path d="M3.8 3.5 2.4 3.2M3.8 3.9 2.5 3.9M6.2 3.5 7.6 3.2M6.2 3.9 7.5 3.9"/>' +
      '<path d="M4.2 8.5V9.2M5.8 8.5V9.2"/>';
  }

  function birdBody() {
    return '<path d="M3.1 5.9C3.1 4.5 4.4 3.8 5.8 4.0 7.3 4.2 8.1 5.0 7.9 6.0 7.6 7.1 6.2 7.6 4.8 7.4 3.8 7.2 3.1 6.7 3.1 5.9Z"/>' +
      '<circle cx="3.4" cy="3.4" r=".95"/>' +
      '<path d="M2.45 3.3 1.35 2.95 2.4 2.75Z"/>' +
      '<circle class="solid" fill="#111" cx="3.3" cy="3.25" r=".13"/>' +
      '<path d="M4.8 4.7C5.9 4.5 7.1 5.0 7.4 5.9 6.5 6.6 5.2 6.6 4.5 5.9Z"/>' +
      '<path d="M7.8 5.6 9.0 4.8 8.8 6.2Z"/>' +
      '<path d="M4.7 7.4V8.8M5.8 7.3V8.8"/>' +
      '<path d="M4.3 8.8H5.1M5.4 8.8H6.2"/>';
  }

  function fishBody() {
    return '<path d="M8.2 5.0C7.5 3.4 5.9 2.4 4.4 2.8 3.1 3.1 2.1 4.1 1.7 5.0 2.1 5.9 3.1 6.9 4.4 7.2 5.9 7.6 7.5 6.6 8.2 5.0Z"/>' +
      '<path d="M1.8 5.0 0.6 3.6V6.4Z"/>' +
      '<path d="M4.6 3.0C4.9 1.9 5.7 1.8 6.3 2.2 6.0 2.8 5.4 3.1 4.6 3.0Z"/>' +
      '<path d="M4.8 7.0C5.1 7.9 5.9 8.0 6.4 7.6 6.1 7.1 5.5 6.8 4.8 7.0Z"/>' +
      '<circle class="solid" fill="#111" cx="6.8" cy="4.4" r=".17"/>' +
      '<path d="M6.1 3.1C5.7 4.1 5.7 5.9 6.1 6.9"/>';
  }

  function rabbitBody() {
    return '<path d="M3.3 6.2C3.3 5.1 6.7 5.1 6.7 6.2L7.0 8.4H3.0Z"/>' +
      '<circle cx="5" cy="4.2" r="1.15"/>' +
      '<path d="M4.3 3.4C3.8 2.1 4.2 0.8 4.8 0.8 5.3 0.9 5.4 2.1 4.9 3.4Z"/>' +
      '<path d="M5.7 3.4C6.2 2.1 5.8 0.8 5.2 0.8 4.7 0.9 4.6 2.1 5.1 3.4Z"/>' +
      '<circle class="solid" fill="#111" cx="4.55" cy="4.0" r=".13"/>' +
      '<circle class="solid" fill="#111" cx="5.45" cy="4.0" r=".13"/>' +
      '<path class="solid" fill="#111" d="M4.84 4.45H5.16L5 4.65Z"/>' +
      '<path d="M5 4.65V4.9M5 4.9C4.75 5.05 4.55 5.05 4.4 4.95M5 4.9C5.25 5.05 5.45 5.05 5.6 4.95"/>' +
      '<path d="M3.6 4.5 2.6 4.3M3.6 4.8 2.7 4.9M6.4 4.5 7.4 4.3M6.4 4.8 7.3 4.9"/>' +
      '<circle cx="7.15" cy="7.0" r=".35"/>' +
      '<path d="M4.1 8.4V9.1M5.9 8.4V9.1"/>';
  }

  function hamsterBody() {
    return '<ellipse cx="5" cy="5.7" rx="2.6" ry="2.5"/>' +
      '<circle cx="3.5" cy="3.55" r=".52"/>' +
      '<circle cx="6.5" cy="3.55" r=".52"/>' +
      '<circle class="solid" fill="#111" cx="4.3" cy="4.9" r=".14"/>' +
      '<circle class="solid" fill="#111" cx="5.7" cy="4.9" r=".14"/>' +
      '<path class="solid" fill="#111" d="M4.84 5.35H5.16L5 5.55Z"/>' +
      '<path d="M5 5.55V5.82M5 5.82C4.7 6.02 4.42 6.02 4.22 5.88M5 5.82C5.3 6.02 5.58 6.02 5.78 5.88"/>' +
      '<path d="M3.35 5.1 2.05 4.9M3.35 5.5 2.15 5.6M6.65 5.1 7.95 4.9M6.65 5.5 7.85 5.6"/>' +
      '<path d="M3.35 7.7C3.0 8.3 3.3 8.8 3.8 8.8M6.65 7.7C7.0 8.3 6.7 8.8 6.2 8.8"/>' +
      '<circle cx="7.6" cy="7.7" r=".3"/>';
  }

  function tortoiseBody() {
    return '<path d="M2.3 6.5C2.3 4.4 3.6 3.5 5 3.5 6.4 3.5 7.7 4.4 7.7 6.5Z"/>' +
      '<path d="M2.3 6.5H7.7"/>' +
      '<path d="M3.3 4.7 4.4 3.6 5.6 4.0 6.7 4.9 6.3 5.7 3.8 5.7Z"/>' +
      '<path d="M2.2 5.6C1.5 5.5 1.3 6.0 1.6 6.4 1.9 6.7 2.4 6.6 2.5 6.3"/>' +
      '<circle class="solid" fill="#111" cx="1.9" cy="5.9" r=".1"/>' +
      '<path d="M2.9 6.5V7.5M4.5 6.5V7.5M6.2 6.5V7.5M7.2 6.5V7.4"/>' +
      '<path d="M7.7 6.2 8.4 6.6 7.7 6.9"/>';
  }

  /* ------------------------------------------------------------------ *
   * 文具 / 食物 / 自然
   * ------------------------------------------------------------------ */

  function bookBody() {
    return '<path d="M5 3.3C4.1 2.5 2.6 2.3 1.3 2.8V7.2C2.6 6.8 4.1 7.0 5 7.8Z"/>' +
      '<path d="M5 3.3C5.9 2.5 7.4 2.3 8.7 2.8V7.2C7.4 6.8 5.9 7.0 5 7.8Z"/>' +
      '<path d="M5 3.3V7.8"/>' +
      '<path d="M2.1 3.9H4.2M2.1 5.0H4.2M2.1 6.1H4.2M5.8 3.9H7.9M5.8 5.0H7.9M5.8 6.1H7.9"/>';
  }

  function penBody() {
    return '<path d="M4.3 1.6C4.3 1.0 5.7 1.0 5.7 1.6V3.0H4.3Z"/>' +
      '<path d="M4.3 3.0H5.7V7.6H4.3Z"/>' +
      '<path d="M4.4 7.6H5.6L5.2 8.8H4.8Z"/>' +
      '<circle class="solid" fill="#111" cx="5" cy="8.9" r=".15"/>' +
      '<path d="M5.7 1.6H6.2V3.1"/>' +
      '<path d="M4.3 3.0H5.7"/>';
  }

  function pencilBody() {
    return '<rect x="4.4" y="0.7" width="1.2" height="0.75" rx=".2"/>' +
      '<path d="M4.4 1.45H5.6V2.0H4.4Z"/>' +
      '<path d="M4.4 2.0H5.6V7.0H4.4Z"/>' +
      '<path d="M4.7 2.0V7.0M5.3 2.0V7.0"/>' +
      '<path d="M4.4 7.0H5.6L5 8.6Z"/>' +
      '<path class="solid" fill="#111" d="M4.78 8.02H5.22L5 8.6Z"/>' +
      '<path d="M4.4 3.0H5.6"/>';
  }

  function rulerBody() {
    var ticks = '', i, x, len;
    for (i = 0; i < 14; i++) {
      x = 1.7 + i * 0.5;
      len = (i % 2 === 0) ? 0.7 : 0.35;
      ticks += 'M' + fmt(x) + ' 4.2V' + fmt(4.2 + len);
    }
    return '<rect x="1.2" y="4.2" width="7.6" height="2.2" rx=".25"/>' +
      '<path d="' + ticks + '"/>' +
      '<path d="M1.2 5.7H8.8"/>' +
      '<circle cx="8.15" cy="5.3" r=".2"/>';
  }

  function bagBody() {
    return '<path d="M4.2 3.4C4.2 2.4 5.8 2.4 5.8 3.4"/>' +
      '<rect x="2.8" y="3.4" width="4.4" height="5.0" rx=".8"/>' +
      '<path d="M2.8 5.1H7.2"/>' +
      '<rect x="3.9" y="5.9" width="2.2" height="1.6" rx=".3"/>' +
      '<path d="M3.2 4.0C2.3 4.5 2.1 5.3 2.3 6.0"/>' +
      '<path d="M6.8 4.0C7.7 4.5 7.9 5.3 7.7 6.0"/>' +
      '<path d="M4.7 5.1V5.5H5.3V5.1"/>';
  }

  function eraserBody() {
    return '<g transform="rotate(-12 5 6)">' +
      '<rect x="2.0" y="4.6" width="6.0" height="2.8" rx=".45"/>' +
      '<path d="M4.4 4.6V7.4"/>' +
      '<path d="M4.4 5.0H7.6"/>' +
      '</g>';
  }

  function appleBody() {
    return '<path d="M5 3.0C4.2 2.0 2.8 2.0 2.1 3.2 1.4 4.6 2.0 6.8 3.3 8.0 3.9 8.6 4.6 8.5 5 8.3 5.4 8.5 6.1 8.6 6.7 8.0 8.0 6.8 8.6 4.6 7.9 3.2 7.2 2.0 5.8 2.0 5 3.0Z"/>' +
      '<path d="M5 2.9V1.5"/>' +
      '<path class="solid" fill="#111" d="M5.1 2.2C5.8 1.3 6.8 1.2 7.4 1.4 7.2 2.2 6.3 2.7 5.4 2.5Z"/>';
  }

  function bananaBody() {
    return '<path d="M2.2 1.8C1.4 5.0 3.0 8.2 7.6 8.4 8.2 8.4 8.4 8.0 8.2 7.6 8.0 7.2 7.5 7.1 7.0 7.1 4.4 6.9 3.3 4.8 3.7 2.1 3.8 1.5 3.4 1.2 2.9 1.3 2.5 1.3 2.3 1.5 2.2 1.8Z"/>' +
      '<path d="M3.0 2.1C2.6 4.6 3.8 6.2 7.0 6.4"/>' +
      '<path d="M2.0 1.4 1.6 0.9"/>';
  }

  function sunBody() {
    return '<circle cx="5" cy="5" r="2.0"/>' +
      '<path d="M5 1.4V0.5M5 8.6V9.5M1.4 5H0.5M8.6 5H9.5"/>' +
      '<path d="M2.45 2.45 1.8 1.8M7.55 2.45 8.2 1.8M2.45 7.55 1.8 8.2M7.55 7.55 8.2 8.2"/>';
  }

  var DRAW = {
    family: familyBody,
    parents: parentBody,
    father: fatherBody,
    mother: motherBody,
    brother: brotherBody,
    sister: sisterBody,
    grandma: grandmaBody,
    grandpa: grandpaBody,
    dog: dogBody,
    cat: catBody,
    bird: birdBody,
    fish: fishBody,
    rabbit: rabbitBody,
    hamster: hamsterBody,
    tortoise: tortoiseBody,
    book: bookBody,
    pen: penBody,
    pencil: pencilBody,
    ruler: rulerBody,
    bag: bagBody,
    eraser: eraserBody,
    apple: appleBody,
    banana: bananaBody,
    sun: sunBody
  };

  /* ------------------------------------------------------------------ *
   * 对外 API
   * ------------------------------------------------------------------ */
  function norm(word) {
    return String(word == null ? '' : word)
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function iconName(word) {
    var key = norm(word);
    if (!key) return '';
    return SCENE_MAP[key] || '';
  }

  function has(word) {
    return !!iconName(word);
  }

  function num(v, d) {
    var n = parseFloat(v);
    return isFinite(n) ? n : d;
  }
  function fmt(n) {
    return String(Math.round(n * 1000) / 1000);
  }

  function iconFor(word, sizeMM) {
    var name = iconName(word);
    if (!name || !DRAW[name]) return '';

    var mm = num(sizeMM, DEFAULT_MM);
    if (mm < MIN_MM) mm = MIN_MM;
    if (mm > MAX_MM) mm = MAX_MM;

    var scale = mm / BOX;
    var sw = STROKE / scale; /* 缩放后仍是 0.5mm */

    return '<svg xmlns="http://www.w3.org/2000/svg" class="exam-scene" role="img" ' +
      'aria-label="图片" focusable="false" ' +
      'width="' + fmt(mm) + 'mm" height="' + fmt(mm) + 'mm" ' +
      'viewBox="0 0 ' + BOX + ' ' + BOX + '">' +
      '<g fill="none" stroke="#111" stroke-width="' + fmt(sw) +
      '" stroke-linecap="round" stroke-linejoin="round">' +
      DRAW[name]() +
      '</g></svg>';
  }

  var API = {
    SCENE_MAP: SCENE_MAP,
    ICONS: ICONS,
    NAMES: NAMES,
    DEFAULT_MM: DEFAULT_MM,
    STROKE_MM: STROKE,
    has: has,
    iconName: iconName,
    iconFor: iconFor
  };

  root.EXAM_SCENE = API;
  if (typeof module === 'object' && module && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
