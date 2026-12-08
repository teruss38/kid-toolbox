/* 间隔复习卡 · 逻辑测试
   跑法：node tools/test/review.test.js（也可以由 tools/test/run.js 依次加载）
   词表解析（中英识别 / 提示切分 / 去重 / 上限）、复习日期推算（跨月跨年）、
   到期清单与完成度。 */
'use strict';

var fs = require('fs');
var path = require('path');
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

/* ---------- 连续天数（assets/review-streak.js 共用模块） ---------- */
function testStreak() {
  var src = fs.readFileSync(path.join(__dirname, '../../assets/review-streak.js'), 'utf8');
  new Function('window', src)(globalThis);
  var S = globalThis.ReviewStreak;
  check(!!S && typeof S.streak === 'function', 'ReviewStreak 模块加载');

  /* 造三天时间戳：今天 / 昨天 / 三天前（中午 12 点 UTC，本地时区下不跨日） */
  var now = new Date();
  var iso = function (d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  };
  var ts = function (offset) {
    var d = new Date(now.getTime() - offset * 86400000);
    d.setHours(12, 0, 0, 0);
    return d.getTime();
  };
  var today = iso(now);
  var yest = iso(new Date(now.getTime() - 86400000));

  /* 今天 + 昨天 + 三天前 → 连续 2（今天、昨天），最好 2，累计 3 天 */
  var done = { a: { 0: ts(0) }, b: { 1: ts(1) }, c: { 2: ts(3) } };
  var s = S.streak(done, today);
  eq(s.cur, 2, '连续 2 天');
  eq(s.best, 2, '最好 2 天');
  eq(s.days, 3, '累计 3 天');

  /* 断签：末次是昨天往前 3 天 → 当前连续归零 */
  var done2 = { a: { 0: ts(3) }, b: { 1: ts(4) } };
  var s2 = S.streak(done2, today);
  eq(s2.cur, 0, '断签当前连续归零');
  eq(s2.best, 2, '最好仍 2');

  /* 老格式值 1 不参与 */
  eq(S.streak({ a: { 0: 1 } }, today).days, 0, '老格式不参与连续天数');

  /* 空 / 坏数据 */
  eq(S.streak(null, today).cur, 0, 'null done');
  eq(S.streak({}, today).best, 0, '空 done');

  /* 跨月边界：2 月末接 3 月初 */
  eq(S.addDaysISO('2028-02-29', 1), '2028-03-01', '闰月末加一天');
  eq(S.addDaysISO('2026-12-31', 1), '2027-01-01', '年末加一天');
}

function run() {
  testParse();
  testDates();
  testDue();
  testMistakes();
  testStreak();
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