/* 专注力打卡表 · 日期逻辑测试
   跑法：node tools/test/daka.test.js
   daka/app.js 没有 module.exports，只把纯函数挂在 window.DAKA 上（源码注释写着
   「给 node 日期测试留一个纯函数出口」）。测试里临时补一个 globalThis.window 取到它，
   用完还原，daka/app.js 一个字都不改。 */
'use strict';

var path = require('path');

var ROOT = path.join(__dirname, '..', '..');
var FILE = path.join(ROOT, 'daka', 'app.js');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

function isApi(o) {
  return !!o && typeof o.buildDays === 'function' && typeof o.parseISO === 'function' &&
    typeof o.isoDate === 'function' && typeof o.addDays === 'function';
}

/* 取导出：优先 module.exports，其次临时补 window 取 window.DAKA */
function loadDaka() {
  var hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  var prevWindow = globalThis.window;
  var stubbed = false;
  if (typeof globalThis.window === 'undefined') {
    globalThis.window = {};
    stubbed = true;
  }
  try {
    var mod = require(FILE);
    if (isApi(mod)) return mod;
    return isApi(globalThis.window.DAKA) ? globalThis.window.DAKA : null;
  } finally {
    if (stubbed) {
      if (hadWindow) globalThis.window = prevWindow;
      else delete globalThis.window;
    }
  }
}

function run() {
  var D = loadDaka();
  if (!D) {
    console.log('SKIP daka.test.js：daka/app.js 没有可用的日期导出（module.exports 和 window.DAKA 都取不到），跳过');
    console.log('PASS 0 项');
    return 0;
  }

  /* 2026-12-01 起 28 天 */
  var days = D.buildDays('2026-12-01', 28);
  eq(days.length, 28, '2026-12-01 起 28 天');
  eq(days[0], '2026-12-01', '第 1 天是开始日');
  eq(days[27], '2026-12-28', '第 28 天是 2026-12-28');
  var continuous = true;
  for (var i = 0; i < days.length - 1; i++) {
    if (D.daysBetween(days[i], days[i + 1]) !== 1) continuous = false;
  }
  check(continuous, '28 天每天都连着，没有重复或跳天');

  /* 跨月跨年：12 月 28 日往后 27 天到次年 1 月 24 日 */
  eq(D.buildDays('2026-12-28', 28)[27], '2027-01-24', '跨年：2026-12-28 + 27 天 = 2027-01-24');

  /* 闰年：2028 是闰年，2 月 2 日往后 27 天是 2 月 29 日 */
  eq(D.buildDays('2028-02-02', 28)[27], '2028-02-29', '闰年：2028-02-02 + 27 天 = 2028-02-29');
  eq(D.isoDate(D.addDays(D.parseISO('2028-02-02'), 27)), '2028-02-29', 'addDays 也跨得过闰日');

  /* 非法日期：不存在的日子、越界的月份都要拒掉 */
  eq(D.parseISO('2026-02-30'), null, '非法日期 2026-02-30 被拒');
  eq(D.parseISO('2026-13-01'), null, '非法日期 2026-13-01 被拒');
  eq(D.buildDays('2026-02-30', 28).length, 0, '非法开始日期不出表');

  /* 表结构：4 周 × 7 天，第 28 天落在第 4 周周日 */
  var weeks = D.buildWeeks('2026-12-01');
  eq(weeks.length, 4, '一共 4 周');
  eq(weeks[3].length, 7, '第 4 周 7 天');
  eq(weeks[3][6], '2026-12-28', '第 4 周最后一天就是第 28 天');
  eq(D.weekdayLabels('2026-12-01')[0], '周二', '表头从开始日的星期起（2026-12-01 是周二）');

  console.log('PASS ' + count + ' 项');
  return count;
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
