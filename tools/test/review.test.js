/* 间隔复习卡 · 逻辑测试
   跑法：node tools/test/review.test.js（也可以由 tools/test/run.js 依次加载）
   词表解析（中英识别 / 提示切分 / 去重 / 上限）、复习日期推算（跨月跨年）、
   到期清单与完成度。 */
'use strict';

var E = require('../../review/app.js');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

function testParse() {
  var items = E.parseList('猫 小猫、猫咪\napple 苹果\ncat\t猫\n\n  \n猫 重复的\n海，大海\n');
  eq(items.length, 4, '解析条数（去重去空）');
  eq(items[0].cue, '猫', '第一条 cue');
  eq(items[0].hint, '小猫、猫咪', '第一条 hint');
  eq(items[0].lang, 'zh', '猫 按中文');
  eq(items[1].lang, 'en', 'apple 按英文');
  eq(items[2].cue, 'cat', '制表符分隔');
  eq(items[3].hint, '大海', '全角逗号分隔');
  /* 无提示 */
  var it2 = E.parseList('水');
  eq(it2[0].hint, '', '无提示为空串');
  /* 上限 */
  var many = [];
  for (var i = 0; i < 100; i++) many.push('词' + i);
  eq(E.parseList(many.join('\n')).length, E.MAX_ITEMS, '上限 ' + E.MAX_ITEMS);
  /* 空输入 */
  eq(E.parseList('').length, 0, '空输入');
  eq(E.parseList(null).length, 0, 'null 输入');
}

function testDates() {
  eq(E.dueDate('2026-12-01', 0), '2026-12-01', '学习日 = 起始日');
  eq(E.dueDate('2026-12-01', 1), '2026-12-02', '+1 天');
  eq(E.dueDate('2026-12-01', 2), '2026-12-03', '+2 天');
  eq(E.dueDate('2026-12-01', 3), '2026-12-05', '+4 天');
  eq(E.dueDate('2026-12-01', 4), '2026-12-08', '+7 天');
  eq(E.dueDate('2026-12-01', 5), '2026-12-16', '+15 天');
  eq(E.dueDate('2026-12-28', 5), '2027-01-12', '跨年');
  eq(E.dueDate('2028-02-27', 3), '2028-03-02', '闰年二月');
  eq(E.OFFSETS.length, 6, '六个复习格');
}

function testDue() {
  var items = E.parseList('猫 小猫\napple 苹果');
  var start = '2026-12-01';
  /* 起始日当天：学习日格到期 */
  var due0 = E.itemsDueOn(items, {}, start, '2026-12-01');
  eq(due0.length, 2, '学习日到期 2 条');
  eq(due0[0].slot, 0, '学习日格');
  /* 打勾后不再到期 */
  var done = { '猫': { 0: 1 } };
  var due1 = E.itemsDueOn(items, done, start, '2026-12-01');
  eq(due1.length, 1, '打勾后少一条');
  eq(due1[0].item.cue, 'apple', '剩下的是 apple');
  /* +2 天那格 */
  var due2 = E.itemsDueOn(items, {}, start, '2026-12-03');
  eq(due2.length, 2, '+2 天到期 2 条');
  eq(due2[0].slot, 2, '+2 天格');
  /* 不在任何复习日 */
  eq(E.itemsDueOn(items, {}, start, '2026-12-04').length, 0, '12-04 无到期');
  /* 完成度 */
  eq(E.progressOf(items[0], { '猫': { 0: 1, 1: 1, 2: 1 } }), 3, '完成 3 格');
  eq(E.stars(3), '★★★☆☆☆', '星号串');
  eq(E.stars(6), '★★★★★★', '满星');
}

function testMistakes() {
  var mRaw = JSON.stringify([
    { key: 'han:水', type: 'hanzi', ts: 1, data: { ch: '水' } },
    { key: 'han:火', type: 'hanzi', ts: 2, data: { ch: '火' } },
    { key: 'han:水', type: 'hanzi', ts: 3, data: { ch: '水' } },
    { key: 'kou:9+5', type: 'kousuan', ts: 4, data: { a: 9, op: '+', b: 5, ans: 14 } },
    null
  ]);
  var wRaw = JSON.stringify(['apple', ' pear ', 'apple', '']);
  var out = E.collectMistakes(mRaw, wRaw);
  eq(out.length, 4, '错题汇总：错字 2 + 生词 2（去重）');
  eq(out[0].cue, '水', '错字 cue');
  eq(out[0].lang, 'zh', '错字按中文');
  eq(out[1].cue, '火', '第二个错字');
  eq(out[2].cue, 'apple', '生词 cue');
  eq(out[2].lang, 'en', '生词按英文');
  eq(out[3].cue, 'pear', '生词去空格');
  eq(E.collectMistakes('bad json', '[]').length, 0, '坏 JSON 当没有');
  eq(E.collectMistakes(null, null).length, 0, '空来源');
  eq(E.collectMistakes('[]', 'not json').length, 0, '坏生词 JSON 当没有');
}

function run() {
  testParse();
  testDates();
  testDue();
  testMistakes();
  console.log('review.test.js · ' + count + ' 项检查通过');
}

module.exports = { run: run };

if (require.main === module) {
  try {
    run();
  } catch (e) {
    console.error('FAIL ' + (e && e.message ? e.message : e));
    process.exit(1);
  }
}