/* 自然拼读 · 字母音 + CVC 词族
   ---------------------------------------------------------------
   letters：26 个字母的常见音素（英式课堂读法）和一个例词。
            音标只写这个字母在例词里的那个音，不写字母名称。
   families：常见 CVC 词族。key 是韵脚（带连字符），words 里每个词
             都能拆成「声母 + 韵脚」，例如 c + at = cat。

   单词全部是真实的 CVC 三字母词，中文释义按小学课本的常用义写；
   拿不准的词没有收。数据是本项目整理的，可随项目分发。 */
(function (root) {
  'use strict';

  var PHONICS = {
    letters: [
      { l: 'a', sound: '/æ/', ex: 'ant', zh: '蚂蚁' },
      { l: 'b', sound: '/b/', ex: 'bear', zh: '熊' },
      { l: 'c', sound: '/k/', ex: 'cow', zh: '奶牛' },
      { l: 'd', sound: '/d/', ex: 'duck', zh: '鸭子' },
      { l: 'e', sound: '/e/', ex: 'elephant', zh: '大象' },
      { l: 'f', sound: '/f/', ex: 'frog', zh: '青蛙' },
      { l: 'g', sound: '/g/', ex: 'goat', zh: '山羊' },
      { l: 'h', sound: '/h/', ex: 'horse', zh: '马' },
      { l: 'i', sound: '/ɪ/', ex: 'insect', zh: '昆虫' },
      { l: 'j', sound: '/dʒ/', ex: 'jellyfish', zh: '水母' },
      { l: 'k', sound: '/k/', ex: 'kangaroo', zh: '袋鼠' },
      { l: 'l', sound: '/l/', ex: 'lion', zh: '狮子' },
      { l: 'm', sound: '/m/', ex: 'monkey', zh: '猴子' },
      { l: 'n', sound: '/n/', ex: 'nightingale', zh: '夜莺' },
      { l: 'o', sound: '/ɒ/', ex: 'ox', zh: '公牛' },
      { l: 'p', sound: '/p/', ex: 'panda', zh: '熊猫' },
      { l: 'q', sound: '/kw/', ex: 'queen', zh: '女王' },
      { l: 'r', sound: '/r/', ex: 'rabbit', zh: '兔子' },
      { l: 's', sound: '/s/', ex: 'snake', zh: '蛇' },
      { l: 't', sound: '/t/', ex: 'tiger', zh: '老虎' },
      { l: 'u', sound: '/ʌ/', ex: 'umbrella', zh: '雨伞' },
      { l: 'v', sound: '/v/', ex: 'vest', zh: '背心' },
      { l: 'w', sound: '/w/', ex: 'water', zh: '水' },
      { l: 'x', sound: '/ks/', ex: 'box', zh: '盒子' },
      { l: 'y', sound: '/j/', ex: 'yak', zh: '牦牛' },
      { l: 'z', sound: '/z/', ex: 'zebra', zh: '斑马' }
    ],

    families: [
      { key: '-at', words: [
        { w: 'cat', zh: '猫' }, { w: 'bat', zh: '蝙蝠' }, { w: 'hat', zh: '帽子' },
        { w: 'mat', zh: '垫子' }, { w: 'rat', zh: '老鼠' }
      ] },
      { key: '-an', words: [
        { w: 'can', zh: '罐头' }, { w: 'fan', zh: '扇子' }, { w: 'man', zh: '男人' },
        { w: 'pan', zh: '平底锅' }, { w: 'van', zh: '面包车' }
      ] },
      { key: '-ap', words: [
        { w: 'cap', zh: '便帽' }, { w: 'map', zh: '地图' }, { w: 'nap', zh: '小睡' },
        { w: 'tap', zh: '水龙头' }, { w: 'gap', zh: '缺口' }
      ] },
      { key: '-ig', words: [
        { w: 'big', zh: '大的' }, { w: 'dig', zh: '挖' }, { w: 'fig', zh: '无花果' },
        { w: 'pig', zh: '猪' }, { w: 'wig', zh: '假发' }
      ] },
      { key: '-in', words: [
        { w: 'bin', zh: '垃圾桶' }, { w: 'fin', zh: '鱼鳍' }, { w: 'pin', zh: '别针' },
        { w: 'tin', zh: '锡罐' }, { w: 'win', zh: '赢' }
      ] },
      { key: '-it', words: [
        { w: 'bit', zh: '一点' }, { w: 'fit', zh: '合适' }, { w: 'hit', zh: '打' },
        { w: 'sit', zh: '坐' }, { w: 'kit', zh: '工具箱' }
      ] },
      { key: '-og', words: [
        { w: 'dog', zh: '狗' }, { w: 'fog', zh: '雾' }, { w: 'bog', zh: '沼泽' },
        { w: 'log', zh: '圆木' }, { w: 'jog', zh: '慢跑' }
      ] },
      { key: '-op', words: [
        { w: 'cop', zh: '警察' }, { w: 'hop', zh: '单脚跳' }, { w: 'mop', zh: '拖把' },
        { w: 'pop', zh: '流行音乐' }, { w: 'top', zh: '顶部' }
      ] },
      { key: '-ot', words: [
        { w: 'cot', zh: '婴儿床' }, { w: 'dot', zh: '点' }, { w: 'hot', zh: '热的' },
        { w: 'pot', zh: '锅' }
      ] },
      { key: '-ug', words: [
        { w: 'bug', zh: '虫子' }, { w: 'hug', zh: '拥抱' }, { w: 'jug', zh: '罐子' },
        { w: 'mug', zh: '杯子' }, { w: 'rug', zh: '地毯' }
      ] },
      { key: '-un', words: [
        { w: 'bun', zh: '小圆面包' }, { w: 'fun', zh: '乐趣' }, { w: 'run', zh: '跑' },
        { w: 'sun', zh: '太阳' }, { w: 'gun', zh: '枪' }
      ] },
      { key: '-ut', words: [
        { w: 'cut', zh: '切' }, { w: 'hut', zh: '小屋' }, { w: 'nut', zh: '坚果' },
        { w: 'but', zh: '但是' }
      ] },
      { key: '-ed', words: [
        { w: 'bed', zh: '床' }, { w: 'red', zh: '红色的' }, { w: 'fed', zh: '喂养（过去式）' },
        { w: 'led', zh: '带领（过去式）' }, { w: 'wed', zh: '结婚' }
      ] },
      { key: '-en', words: [
        { w: 'hen', zh: '母鸡' }, { w: 'pen', zh: '钢笔' }, { w: 'ten', zh: '十' },
        { w: 'den', zh: '兽穴' }, { w: 'men', zh: '男人们' }
      ] },
      { key: '-et', words: [
        { w: 'jet', zh: '喷气式飞机' }, { w: 'net', zh: '网' }, { w: 'pet', zh: '宠物' },
        { w: 'vet', zh: '兽医' }, { w: 'wet', zh: '湿的' }
      ] },
      { key: '-ub', words: [
        { w: 'cub', zh: '幼崽' }, { w: 'tub', zh: '浴缸' }, { w: 'rub', zh: '搓' },
        { w: 'sub', zh: '潜艇' }, { w: 'hub', zh: '轮毂' }
      ] },
      { key: '-ad', words: [
        { w: 'bad', zh: '坏的' }, { w: 'dad', zh: '爸爸' }, { w: 'mad', zh: '生气的' },
        { w: 'sad', zh: '伤心的' }, { w: 'pad', zh: '便签本' }
      ] },
      { key: '-ag', words: [
        { w: 'bag', zh: '包' }, { w: 'tag', zh: '标签' }, { w: 'wag', zh: '摇（尾巴）' },
        { w: 'rag', zh: '抹布' }, { w: 'nag', zh: '唠叨' }
      ] },
      { key: '-am', words: [
        { w: 'ham', zh: '火腿' }, { w: 'jam', zh: '果酱' }, { w: 'ram', zh: '公羊' },
        { w: 'dam', zh: '水坝' }, { w: 'yam', zh: '山药' }
      ] },
      { key: '-id', words: [
        { w: 'bid', zh: '出价' }, { w: 'did', zh: '做（过去式）' }, { w: 'hid', zh: '躲藏（过去式）' },
        { w: 'kid', zh: '小孩' }, { w: 'lid', zh: '盖子' }
      ] },
      { key: '-ip', words: [
        { w: 'dip', zh: '蘸' }, { w: 'hip', zh: '臀部' }, { w: 'lip', zh: '嘴唇' },
        { w: 'rip', zh: '撕' }, { w: 'sip', zh: '抿' }, { w: 'tip', zh: '小费' }
      ] },
      { key: '-ob', words: [
        { w: 'bob', zh: '上下浮动' }, { w: 'cob', zh: '玉米棒' }, { w: 'job', zh: '工作' },
        { w: 'rob', zh: '抢劫' }, { w: 'sob', zh: '抽泣' }
      ] }
    ]
  };

  root.PHONICS = PHONICS;

  /* node 里跑数据 / 逻辑测试用 */
  if (typeof module !== 'undefined' && module.exports) module.exports = PHONICS;
})(typeof window !== 'undefined' ? window : globalThis);
