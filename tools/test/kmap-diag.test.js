/* 知识图谱诊断层（assets/kmap-diag.js）测试
   跑法：node tools/test/kmap-diag.test.js（也可由 tools/test/run.js 加载）
   映射合法性（KIND_NODE 键 ⊆ PREREQ、值指向存在的节点；SKILL_NODE 与技能表对齐）、
   chainOf 上游链（BFS 去重、根节点空链）、anchorOf / skillAnchor 文案。 */
'use strict';

require('../../data/kmap.js');          /* globalThis.KMAP */
require('../../data/prereq.js');        /* globalThis.PREREQ */
require('../../assets/mistakes.js');    /* globalThis.Mistakes（SKILL_TIPS 对照） */
var K = require('../../assets/kmap-diag.js'); /* globalThis.KDIAG */

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) +
    '，实际 ' + JSON.stringify(actual) + '）');
}

var PREREQ = globalThis.PREREQ;
var SKILL_TIPS = globalThis.Mistakes.SKILL_TIPS;
var nodeIds = {};
globalThis.KMAP.nodes.forEach(function (n) { nodeIds[n.id] = 1; });

function testApi() {
  check(K && typeof K === 'object', 'KDIAG 导出');
  ['chainOf', 'nodeOf', 'nodeOfSkill', 'anchorOf', 'skillAnchor', 'anchorOfNode'].forEach(function (fn) {
    check(typeof K[fn] === 'function', 'KDIAG.' + fn + ' 是函数');
  });
  check(K.KIND_NODE && typeof K.KIND_NODE === 'object', 'KIND_NODE 表');
  check(K.SKILL_NODE && typeof K.SKILL_NODE === 'object', 'SKILL_NODE 表');
}

function testKindNode() {
  var keys = Object.keys(K.KIND_NODE);
  check(keys.length >= 30, '映射规模 ' + keys.length + ' 个 kind');
  keys.forEach(function (k) {
    check(!!PREREQ[k], 'KIND_NODE 键都在 PREREQ 里（有先修文案可挂）：' + k);
    check(!!nodeIds[K.KIND_NODE[k]], 'KIND_NODE 值指向存在的节点：' + k + ' → ' + K.KIND_NODE[k]);
    check(K.anchorOf(k).indexOf('图谱：') === 0, '映射 kind 的锚点非空：' + k);
  });
  /* 未映射的 kind 一律空串（宁缺毋错） */
  eq(K.nodeOf('compare'), '', 'compare 未映射');
  eq(K.anchorOf('compare'), '', 'compare 锚点空');
  eq(K.anchorOf(''), '', '空 kind 锚点空');
  eq(K.anchorOf(undefined), '', 'undefined kind 锚点空');
  eq(K.anchorOf('不存在的kind'), '', '不存在的 kind 锚点空');
}

function testSkillNode() {
  var skillKeys = Object.keys(SKILL_TIPS);
  var mapKeys = Object.keys(K.SKILL_NODE);
  eq(mapKeys.length, skillKeys.length, 'SKILL_NODE 覆盖全部技能点');
  skillKeys.forEach(function (s) {
    check(!!K.SKILL_NODE[s], '技能点有映射：' + s);
    check(!!nodeIds[K.SKILL_NODE[s]], '技能点映射指向存在的节点：' + s);
    check(K.skillAnchor(s).indexOf('图谱：') === 0, '技能点锚点非空：' + s);
  });
  eq(K.skillAnchor('不存在的技能'), '', '不存在的技能锚点空');
  eq(K.skillAnchor(''), '', '空技能锚点空');
  eq(K.nodeOfSkill('加进位'), 'elem-ops', 'nodeOfSkill 加进位 → elem-ops');
  eq(K.nodeOfSkill('连算'), 'elem-ops', 'nodeOfSkill 连算 → elem-ops');
  eq(K.nodeOfSkill('不存在的技能'), '', 'nodeOfSkill 不存在空串');
  eq(K.nodeOfSkill(''), '', 'nodeOfSkill 空串');
}

function testChain() {
  /* 不存在节点：空链 */
  eq(K.chainOf('不存在的节点').length, 0, '不存在节点空链');
  /* elem-ops 不再是孤根：接了小学细链，上游非空且都在图谱里 */
  var ce = K.chainOf('elem-ops');
  check(ce.length > 0, 'elem-ops 有小学上游链（' + ce.length + ' 项）');
  ce.forEach(function (c) { check(!!nodeIds[c.id], 'elem-ops 链上节点存在：' + c.id); });
  /* elem-frac 的直接先修 = elem-ops + 分数细节点（深度 1） */
  var c1 = K.chainOf('elem-frac');
  eq(c1[0].depth, 1, 'elem-frac 首层深度 1');
  var d1 = c1.filter(function (c) { return c.depth === 1; }).map(function (c) { return c.id; });
  check(d1.indexOf('elem-ops') >= 0 && d1.indexOf('g3-frac0') >= 0 && d1.indexOf('g5-frac') >= 0,
    'elem-frac 直接先修含 elem-ops / g3-frac0 / g5-frac：' + d1.join(','));
  /* 小学细节点：g6-circle 的直接先修 = g4-angle + g3-area */
  var cc = K.chainOf('g6-circle');
  var cd = cc.filter(function (c) { return c.depth === 1; }).map(function (c) { return c.id; });
  check(cd.indexOf('g4-angle') >= 0 && cd.indexOf('g3-area') >= 0,
    'g6-circle 直接先修含 g4-angle / g3-area：' + cd.join(','));
  /* 深层节点不爆深度：quad 的上游链存在且都在图谱里 */
  var c3 = K.chainOf('quad');
  check(c3.length > 0, 'quad 有上游链');
  c3.forEach(function (c) { check(!!nodeIds[c.id], 'quad 链上节点存在：' + c.id); });
  check(c3.every(function (c) { return c.depth >= 1 && c.depth <= 6; }), 'quad 链深度 ≤ 6');
}

function testAnchorText() {
  /* 锚点 = 图谱：节点名（先修：最近 3 项 [+ 等 N 项]）；不绑死全链文案 */
  function headOf(anchor) {
    return anchor.split('（先修：')[1].split('）')[0].split(' 等')[0];
  }
  var a1 = K.anchorOf('fracCalc');
  check(a1.indexOf('图谱：分数的意义与运算（先修：') === 0, 'fracCalc 锚点前缀：' + a1);
  check(headOf(a1).split('、').length <= 3, 'fracCalc 锚点先修只列 ≤3 项');
  check(headOf(a1).indexOf('四则运算与运算顺序') >= 0, 'fracCalc 锚点含 elem-ops');

  var a2 = K.anchorOf('add10');
  check(a2.indexOf('图谱：四则运算与运算顺序（先修：') === 0, 'add10 锚点前缀：' + a2);
  check(headOf(a2).split('、').length <= 3, 'add10 锚点先修只列 ≤3 项');
  check(a2.indexOf('等 ') >= 0, 'add10 长链截断带「等 N 项」：' + a2);

  check(K.anchorOf('percent').indexOf('图谱：百分数的意义（先修：') === 0, 'percent 锚点前缀');
  check(K.skillAnchor('加进位').indexOf('图谱：四则运算与运算顺序（先修：') === 0, '技能点锚点前缀');
  check(K.anchorOfNode('elem-lcm').indexOf('图谱：最小公倍数与最大公因数（先修：') === 0,
    'anchorOfNode elem-lcm 前缀');
  check(K.anchorOfNode('elem-shape').indexOf('图谱：平面与立体图形的认识（先修：') === 0,
    'anchorOfNode elem-shape 前缀');
  eq(K.anchorOfNode('不存在'), '', 'anchorOfNode 不存在空串');
}

function run() {
  testApi();
  testKindNode();
  testSkillNode();
  testChain();
  testAnchorText();
  console.log('kmap-diag.test.js · ' + count + ' 项检查通过');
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