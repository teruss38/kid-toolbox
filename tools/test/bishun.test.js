/* 笔顺描红 · 判分逻辑测试
   跑法：node tools/test/bishun.test.js
   用 tianzige/hanzi/一.json 的真实 median 验判分：贴线对、偏 40px 错、80% 边界两侧。 */
'use strict';

var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..', '..');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

/* bishun/app.js 只在 globalThis.__BS_TEST__ 为真时导出 BSScore，不碰 DOM */
function loadScorer() {
  var had = Object.prototype.hasOwnProperty.call(globalThis, '__BS_TEST__');
  var prev = globalThis.__BS_TEST__;
  globalThis.__BS_TEST__ = true;
  try {
    require(path.join(ROOT, 'bishun', 'app.js'));
    return globalThis.BSScore || null;
  } finally {
    if (had) globalThis.__BS_TEST__ = prev;
    else delete globalThis.__BS_TEST__;
  }
}

function offsetY(points, dy) {
  var out = [];
  for (var i = 0; i < points.length; i++) out.push({ x: points[i].x, y: points[i].y + dy });
  return out;
}
function asPoints(pairs) {
  var out = [];
  for (var i = 0; i < pairs.length; i++) out.push({ x: pairs[i][0], y: pairs[i][1] });
  return out;
}

function run() {
  var B = loadScorer();
  if (!B) throw new Error('bishun/app.js 没有导出 BSScore（需要 globalThis.__BS_TEST__ = true）');
  check(typeof B.scoreStroke === 'function', 'BSScore.scoreStroke 是函数');

  var data = JSON.parse(fs.readFileSync(path.join(ROOT, 'tianzige', 'hanzi', '一.json'), 'utf8'));
  check(data.medians.length === data.strokes.length, '「一」的 median 数和笔画数一致');
  var med = data.medians[0];
  check(med.length >= 2, '「一」的第一笔 median 至少两个点');

  /* 贴线：直接用 median 自己的点，距离 0 */
  var onLine = asPoints(med);
  var hit = B.scoreStroke(onLine, med, 20);
  eq(hit.ok, true, '贴线的点判对');
  eq(hit.ratio, 1, '贴线的点全部在 20px 容差内');

  /* 整笔偏 40px：每个点都超出容差 */
  var far = B.scoreStroke(offsetY(onLine, 40), med, 20);
  eq(far.ok, false, '偏 40px 判错');
  eq(far.near, 0, '偏 40px 没有一个点算在容差内');

  /* 80% 边界：8 个贴线点 + 2 个偏 40px = 8/10 刚好过；7 + 3 = 7/10 不过 */
  var eight = onLine.slice(0, 5);
  for (var s = 0; s < med.length - 1 && eight.length < 8; s++) {
    eight.push({ x: (med[s][0] + med[s + 1][0]) / 2, y: (med[s][1] + med[s + 1][1]) / 2 });
  }
  eq(eight.length, 8, '取到 8 个贴线点');

  var justPass = B.scoreStroke(eight.concat(offsetY(eight.slice(0, 2), 40)), med, 20);
  eq(justPass.ratio, 0.8, '80% 边界：8/10 正好是 0.8');
  eq(justPass.ok, true, '80% 边界：0.8 判对（>= 0.8）');

  var justFail = B.scoreStroke(eight.slice(0, 7).concat(offsetY(eight.slice(0, 3), 40)), med, 20);
  eq(justFail.ratio, 0.7, '80% 边界下方：7/10 是 0.7');
  eq(justFail.ok, false, '80% 边界下方：0.7 判错（< 0.8）');

  /* 真实用法：median 换成 600px 画布坐标，容差随画布缩放（20 × 600/360 ≈ 33.3px） */
  var screen = B.medianToScreen(med, 600, 600);
  var tol = B.toleranceForWidth(600);
  check(Math.abs(tol - 20 * 600 / 360) < 1e-9, '600px 画布的容差按比例放大');
  eq(B.scoreStroke(asPoints(screen), screen, tol).ok, true, '画布坐标：贴线判对');
  eq(B.scoreStroke(offsetY(asPoints(screen), 40), screen, tol).ok, false, '画布坐标：偏 40px 仍判错');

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
