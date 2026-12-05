/* 英文音节切分（发音切法，兜底用）
   ------------------------------------------------------------------
   单词卡/背单词里的「fam · i · ly」这行：
   - 教材词条自带 syl 的，用教材的（最准，人工核对过）；
   - 没有的，用这里的规则现切，保证每个多音节词都有分隔。

   规则是「最大起音 + 闭音节优先」的简化版：
   1) 先查例外表 OVERRIDE（读音不规则的常用词）
   2) 找出所有元音组（a e i o u y；y 只在词中/词尾当元音）
   3) 相邻元音组之间的辅音串决定切点：
      - 空：直接切（cre·ate）
      - ck / ng / gh / x：留在前一个音节（pock·et, sing·er）
      - 其他二合字母（ch sh th ph wh）：整体给后一个音节（mo·ther）
      - 1 个辅音：给后一个音节（ba·na·na）——除非在例外表里
      - 2 个及以上辅音：从中间切（sis·ter, pen·cil, rab·bit）
      - 3 个辅音且后两个是合法起音（str/bl/tr…）：切成 1|2
   4) 词尾不发音的 e 先去掉；-le 结尾按 con·sonant+le 切（ta·ble）
   5) 单音节词返回空串（卡片上不显示分隔线）

   暴露：window.SYL_SYL.split(word)；node 里 require 也能用。
*/
(function (root) {
  'use strict';

  var OVERRIDE = {
    family: 'fam·i·ly', body: 'bod·y', any: 'an·y', many: 'man·y',
    seven: 'sev·en', eleven: 'e·lev·en', twelve: 'twelve',
    listen: 'lis·ten', open: 'o·pen', over: 'o·ver', even: 'e·ven',
    evening: 'eve·ning', banana: 'ba·na·na', animal: 'an·i·mal',
    water: 'wa·ter', paper: 'pa·per', tiger: 'ti·ger', later: 'la·ter',
    baby: 'ba·by', city: 'cit·y', happy: 'hap·py', money: 'mon·ey',
    honey: 'hon·ey', study: 'stud·y', very: 'ver·y', every: 'ev·ery',
    people: 'peo·ple', table: 'ta·ble', little: 'lit·tle', apple: 'ap·ple',
    purple: 'pur·ple', orange: 'or·ange', sister: 'sis·ter', brother: 'bro·ther',
    mother: 'mo·ther', father: 'fa·ther', teacher: 'tea·cher',
    morning: 'morn·ing', afternoon: 'af·ter·noon', goodbye: 'good·bye',
    hello: 'hel·lo', today: 'to·day', tomorrow: 'to·mor·row',
    yesterday: 'yes·ter·day', birthday: 'birth·day', weekend: 'week·end',
    butterfly: 'but·ter·fly', watermelon: 'wa·ter·mel·on',
    strawberry: 'straw·ber·ry', pineapple: 'pine·ap·ple',
    chocolate: 'choc·o·late', hamburger: 'ham·bur·ger', sandwich: 'sand·wich',
    banana2: 'ba·na·na', computer: 'com·pu·ter', elephant: 'el·e·phant',
    dinosaur: 'di·no·saur', umbrella: 'um·brel·la', hospital: 'hos·pi·tal',
    holiday: 'hol·i·day', breakfast: 'break·fast', dinner: 'din·ner',
    supper: 'sup·per', letter: 'let·ter', number: 'num·ber', winter: 'win·ter',
    summer: 'sum·mer', autumn: 'au·tumn', spring: 'spring', season: 'sea·son',
    weather: 'weath·er', sunny: 'sun·ny', rainy: 'rain·y', windy: 'wind·y',
    cloudy: 'cloud·y', snow: 'snow',
    parent: 'par·ent', tortoise: 'tor·toise', library: 'li·brar·y',
    bathroom: 'bath·room', bedroom: 'bed·room', classroom: 'class·room',
    bookcase: 'book·case', playground: 'play·ground', basketball: 'bas·ket·ball',
    football: 'foot·ball', supermarket: 'su·per·mar·ket',
    writing: 'writ·ing', playing: 'play·ing', reading: 'read·ing',
    snowing: 'snow·ing', dancing: 'danc·ing', singing: 'sing·ing',
    jumping: 'jump·ing', swimming: 'swim·ming', running: 'run·ning',
    grandmother: 'grand·mo·ther', grandfather: 'grand·fa·ther',
    grandson: 'grand·son', granddaughter: 'grand·daugh·ter',
    grandparents: 'grand·par·ents', handbag: 'hand·bag', weekend: 'week·end'
  };

  var VOWELS = 'aeiou';
  var DIGRAPH_CODA = ['ck', 'ng', 'gh', 'x'];
  var DIGRAPH_ONSET = ['ch', 'sh', 'th', 'ph', 'wh'];
  var ONSETS2 = ['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr',
    'sc', 'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sw', 'tr', 'tw', 'th', 'ch', 'sh', 'ph', 'wh', 'qu'];
  var ONSETS3 = ['str', 'spr', 'scr', 'spl', 'squ', 'thr', 'shr'];

  function isVowel(c) { return VOWELS.indexOf(c) >= 0; }

  function vowelGroups(w) {
    var out = [], i = 0, n = w.length;
    while (i < n) {
      var c = w[i];
      var isY = c === 'y' && i > 0 && !(i + 1 < n && isVowel(w[i + 1]));
      if (isVowel(c) || isY) {
        var s = i;
        while (i < n && (isVowel(w[i]) || (w[i] === 'y' && i === s && s > 0))) i++;
        out.push([s, i]);
      } else i++;
    }
    return out;
  }

  function split(word) {
    var w = String(word == null ? '' : word).toLowerCase().replace(/[^a-z]/g, '');
    if (!w || w.length < 3) return '';
    if (OVERRIDE[w]) return OVERRIDE[w];

    var core = w;
    var silent = '';
    if (/[^aeiou]e$/.test(core) && core.length > 3 && /[aeiou]/.test(core.slice(0, -2))) {
      silent = 'e';
      core = core.slice(0, -1); /* 去掉词尾不发音的 e（最后再补回） */
    }
    /* -le 结尾：consonant + le 单独成音节（ta·ble / ap·ple） */
    var leTail = '';
    if (/[^aeiou]le$/.test(core) && core.length > 3) {
      leTail = core.slice(-2);       /* 'le' */
      core = core.slice(0, -2);
    }

    var groups = vowelGroups(core);
    if (!groups.length) return '';

    var cuts = [];
    for (var i = 0; i < groups.length - 1; i++) {
      var end = groups[i][1], start = groups[i + 1][0];
      var cluster = core.slice(end, start);
      var cut = end;

      if (!cluster) {
        cut = end;
      } else if (DIGRAPH_CODA.indexOf(cluster) >= 0 || cluster === 'x') {
        cut = start;
      } else if (cluster.length === 1) {
        cut = end;
      } else if (cluster.length === 2) {
        if (DIGRAPH_ONSET.indexOf(cluster) >= 0) cut = end;
        else if (DIGRAPH_CODA.indexOf(cluster) >= 0) cut = start;
        else cut = end + 1;
      } else {
        var tail3 = cluster.slice(-3), tail2 = cluster.slice(-2);
        if (ONSETS3.indexOf(tail3) >= 0) cut = start - 3;
        else if (ONSETS2.indexOf(tail2) >= 0) cut = start - 2;
        else cut = end + 1;
      }
      cuts.push(cut);
    }

    if (leTail) {
      /* consonant + le 前一个字是辅音时，单独成拍 */
      cuts.push(core.length);
      core = core + leTail;
    }

    var out = [], prev = 0;
    cuts.forEach(function (c) {
      if (c > prev && c < core.length) { out.push(core.slice(prev, c)); prev = c; }
    });
    out.push(core.slice(prev));
    if (silent) out[out.length - 1] += silent;
    if (out.length < 2) return '';
    return out.join('·');
  }

  var api = { split: split, OVERRIDE: OVERRIDE };
  root.SYL_SYL = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
}(typeof window !== 'undefined' ? window : global));
