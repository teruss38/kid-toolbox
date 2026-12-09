/* 图形运动（geom/app.js）纯函数测试
   跑法：node tools/test/geom.test.js（也可由 tools/test/run.js 加载）
   translate / rotate / reflect 的坐标数学 + describe 的两档读法文案。 */
'use strict';

var G = require('../../geom/app.js');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) +
    '，实际 ' + JSON.stringify(actual) + '）');
}
function ptsEq(a, b, label) {
  check(JSON.stringify(a) === JSON.stringify(b), label + '（期望 ' +
    JSON.stringify(b) + '，实际 ' + JSON.stringify(a) + '）');
}
/* 旋转带三角函数有浮点误差，按 1e-6 容差比 */
function ptsNear(a, b, label) {
  var ok = a.length === b.length && a.every(function (p, i) {
    return Math.abs(p[0] - b[i][0]) < 1e-6 && Math.abs(p[1] - b[i][1]) < 1e-6;
  });
  check(ok, label + '（期望 ' + JSON.stringify(b) + '，实际 ' + JSON.stringify(a) + '）');
}

function testTranslate() {
  ptsEq(G.translatePts([[0, 0], [1, 2]], 3, -2), [[3, -2], [4, 0]], '平移各点加 dx/dy');
  ptsEq(G.translatePts([[2, 2]], 0, 0), [[2, 2]], '平移零向量不变');
}

function testRotate() {
  /* SVG 约定正角 = 屏幕顺时针（y 向下）：(1,0) 转 90° → (0,1) 向下 */
  ptsNear(G.rotatePts([[1, 0]], [0, 0], 90), [[0, 1]], '绕原点转 90° 右→下');
  ptsNear(G.rotatePts([[0, 1]], [0, 0], 90), [[-1, 0]], '绕原点转 90° 下→左');
  /* 180° 关于 pivot 对称：p' = 2p - x */
  ptsNear(G.rotatePts([[3, 1]], [1, 1], 180), [[-1, 1]], '绕 (1,1) 转 180°');
  /* 绕自身顶点转任意角，该顶点不动 */
  ptsNear(G.rotatePts([[5, 5]], [5, 5], 37), [[5, 5]], '绕顶点转：顶点不动');
  check(Math.abs(G.rotatePts([[6, 5]], [5, 5], 37)[0][0] - (5 + Math.cos(37 * Math.PI / 180))) < 1e-6,
    '非顶点按公式转');
}

function testReflect() {
  ptsEq(G.reflectPts([[1, 0], [3, 2]], 'x', 3), [[5, 0], [3, 2]], '竖线 x=3：右侧翻到左、轴上不动');
  ptsEq(G.reflectPts([[4, 0]], 'y', 2), [[4, 4]], '横线 y=2：上翻到下');
  ptsEq(G.reflectPts([[0, 0]], 'x', 0), [[0, 0]], '轴过原点：原点不动');
}

function testImagePts() {
  var st = { mode: 'move', shape: 'tri', grade: 'elem', dx: 2, dy: 0, angle: 90, axis: 'x', ax: 6 };
  ptsEq(G.imagePts(st), G.translatePts(G.SHAPES.tri.pts, 2, 0), 'imagePts 平移模式');
  st = { mode: 'rot', shape: 'tri', grade: 'elem', dx: 0, dy: 0, angle: 90, axis: 'x', ax: 6 };
  ptsEq(G.imagePts(st), G.rotatePts(G.SHAPES.tri.pts, G.SHAPES.tri.pts[0], 90), 'imagePts 旋转模式绕首顶点');
  st = { mode: 'sym', shape: 'tri', grade: 'elem', dx: 0, dy: 0, angle: 90, axis: 'x', ax: 6 };
  ptsEq(G.imagePts(st), G.reflectPts(G.SHAPES.tri.pts, 'x', 6), 'imagePts 对称模式');
}

function testDescribe() {
  var base = { mode: 'move', shape: 'tri', grade: 'elem', dx: 0, dy: 0, angle: 90, axis: 'x', ax: 6 };
  eq(G.describe(base), '拖彩色图形试一试；淡灰的是原来的位置。', '平移未动提示');
  base.dx = 3; base.dy = 2;
  eq(G.describe(base), '向右 3 格、向下 2 格', '小学平移读法');
  base.grade = 'junior';
  eq(G.describe(base), '向右 3 格、向下 2 格（向量 (3, -2)）', '初中平移读法带向量');
  base.dx = -2; base.dy = -4;
  eq(G.describe({ mode: 'move', shape: 'tri', grade: 'elem', dx: -2, dy: -4, angle: 90, axis: 'x', ax: 6 }),
    '向左 2 格、向上 4 格', '负方向读法');
  eq(G.describe({ mode: 'rot', shape: 'tri', grade: 'elem', dx: 0, dy: 0, angle: 90, axis: 'x', ax: 6 }),
    '绕顶点顺时针转了 90°', '小学旋转读法');
  eq(G.describe({ mode: 'rot', shape: 'tri', grade: 'elem', dx: 0, dy: 0, angle: 450, axis: 'x', ax: 6 }),
    '绕顶点顺时针转了 90°', '角度取模 450→90');
  eq(G.describe({ mode: 'rot', shape: 'tri', grade: 'elem', dx: 0, dy: 0, angle: -90, axis: 'x', ax: 6 }),
    '绕顶点顺时针转了 270°', '负角取模 -90→270');
  eq(G.describe({ mode: 'sym', shape: 'tri', grade: 'elem', dx: 0, dy: 0, angle: 90, axis: 'x', ax: 6 }),
    '沿竖线对折，两边完全重合', '小学对称读法');
  eq(G.describe({ mode: 'sym', shape: 'tri', grade: 'junior', dx: 0, dy: 0, angle: 90, axis: 'y', ax: 3 }),
    '对称轴：横线 第 3 格', '初中对称读法带格数');
}

function run() {
  testTranslate();
  testRotate();
  testReflect();
  testImagePts();
  testDescribe();
  console.log('geom.test.js · ' + count + ' 项检查通过');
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