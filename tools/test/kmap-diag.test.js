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
  /* 根节点：空链 */
  eq(K.chainOf('elem-ops').length, 0, 'elem-ops 根节点空链');
  eq(K.chainOf('不存在的节点').length, 0, '不存在节点空链');
  /* 一层：elem-frac → elem-ops */
  var c1 = K.chainOf('elem-frac');
  eq(c1.length, 1, 'elem-frac 链长 1');
  eq(c1[0].id, 'elem-ops', 'elem-frac 先修 elem-ops');
  eq(c1[0].depth, 1, 'elem-frac 先修深度 1');
  /* 多层 + 去重 + 按深度排：elem-pct → {elem-frac, elem-dec} → elem-ops */
  var c2 = K.chainOf('elem-pct');
  eq(c2.length, 3, 'elem-pct 链长 3（去重后）');
  eq(c2.map(function (c) { return c.id; }).join(','), 'elem-frac,elem-dec,elem-ops',
    'elem-pct 链按深度排：先修两个并列、再共同上游');
  eq(c2[2].depth, 2, 'elem-pct 第三层深度 2');
  /* 深层节点不爆深度：quad 的上游链存在且都在图谱里 */
  var c3 = K.chainOf('quad');
  check(c3.length > 0, 'quad 有上游链');
  c3.forEach(function (c) { check(!!nodeIds[c.id], 'quad 链上节点存在：' + c.id); });
  check(c3.every(function (c) { return c.depth >= 1 && c.depth <= 6; }), 'quad 链深度 ≤ 6');
}

function testAnchorText() {
  eq(K.anchorOf('fracCalc'), '图谱：分数的意义与运算（先修：四则运算与运算顺序）',
    'fracCalc 锚点带先修链');
  eq(K.anchorOf('add10'), '图谱：四则运算与运算顺序', 'add10 根节点只挂锚点');
  eq(K.anchorOf('percent'),
    '图谱：百分数的意义（先修：分数的意义与运算、小数的意义与运算、四则运算与运算顺序）',
    'percent 锚点带完整先修链');
  eq(K.skillAnchor('加进位'), '图谱：四则运算与运算顺序', '技能点锚点');
  eq(K.anchorOfNode('elem-lcm'), '图谱：最小公倍数与最大公因数（先修：四则运算与运算顺序）',
    'anchorOfNode 带先修链（elem-lcm 的先修是 elem-ops）');
  eq(K.anchorOfNode('elem-shape'), '图谱：平面与立体图形的认识', 'anchorOfNode 根节点');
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