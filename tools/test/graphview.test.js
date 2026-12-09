/* 图视图布局（graph/graphview.js 的纯函数 layout）测试
   跑法：node tools/test/graphview.test.js（也可由 tools/test/run.js 加载）
   邻域布局：选中在中心 col=0、先修往左（col<0）、下游往右（col>0）；层数越多节点越多；
   边只连集合内的先修关系；不存在的选中返回空。 */
'use strict';

require('../../data/kmap.js');
var GV = require('../../graph/graphview.js');
GV._setIndex();

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}

function testLayout() {
  var lay = GV.layout('elem-ops', 2);
  check(lay.nodes.length > 0, 'elem-ops 邻域非空');
  var sel = lay.nodes.filter(function (n) { return n.isSel; });
  check(sel.length === 1 && sel[0].id === 'elem-ops' && sel[0].x === 0, '选中节点唯一且在中心 col=0');
  check(lay.nodes.some(function (n) { return n.x < 0; }), '有先修节点在左侧（col<0）');
  check(lay.nodes.some(function (n) { return n.x > 0; }), '有下游节点在右侧（col>0）');
  var ids = {};
  lay.nodes.forEach(function (n) { ids[n.id] = 1; });
  check(lay.edges.length > 0, '有边');
  lay.edges.forEach(function (e) {
    check(!!ids[e.from] && !!ids[e.to], '边两端都在邻域内：' + e.from + '→' + e.to);
  });
  /* 边 = 集合内的先修关系（方向 先修→本点） */
  var K = globalThis.KMAP, byId = {};
  K.nodes.forEach(function (n) { byId[n.id] = n; });
  lay.edges.forEach(function (e) {
    check((byId[e.to].prereq || []).indexOf(e.from) >= 0,
      '边方向是先修→本点：' + e.from + '→' + e.to);
  });
}

function testLayers() {
  var l1 = GV.layout('elem-ops', 1).nodes.length;
  var l2 = GV.layout('elem-ops', 2).nodes.length;
  var la = GV.layout('elem-ops', 'all').nodes.length;
  check(l1 < l2, '1 层节点少于 2 层（' + l1 + ' < ' + l2 + '）');
  check(la >= l2, '全部 ≥ 2 层（' + la + ' >= ' + l2 + '）');
}

function testMissing() {
  var lay = GV.layout('不存在的节点', 2);
  check(lay.nodes.length === 0 && lay.edges.length === 0, '不存在选中返回空');
}

/* 软先修表：每条 [先修, 本点] 必须对应一条真实存在的边、id 都存在 */
function testSoft() {
  var K = globalThis.KMAP, byId = {};
  K.nodes.forEach(function (n) { byId[n.id] = n; });
  var soft = K.soft || [];
  check(soft.length > 0, '有软先修表');
  soft.forEach(function (p) {
    check(!!byId[p[0]] && !!byId[p[1]], '软先修 id 存在：' + p.join('>'));
    check((byId[p[1]].prereq || []).indexOf(p[0]) >= 0,
      '软先修对应真实边：' + p.join(' → '));
  });
}

/* 领域归类：视图层规则，抽查各学科各领域 */
function testDomain() {
  var byId = {};
  globalThis.KMAP.nodes.forEach(function (n) { byId[n.id] = n; });
  function d(id) { return GV.domainOf(byId[id]); }
  check(d('elem-ops') === '数与代数', 'elem-ops → 数与代数：' + d('elem-ops'));
  check(d('g6-circle') === '图形与几何', 'g6-circle → 图形与几何');
  check(d('g4-bar') === '统计与概率', 'g4-bar → 统计与概率');
  check(d('g6-review') === '综合与实践', 'g6-review → 综合与实践');
  check(d('zh-class-read') === '文言文', 'zh-class-read → 文言文');
  check(d('zh-mater') === '习作', 'zh-mater → 习作');
  check(d('zh-vocab') === '积累运用', 'zh-vocab → 积累运用');
  check(d('zh-read') === '阅读', 'zh-read → 阅读');
  check(d('en-vocab') === '词汇', 'en-vocab → 词汇');
  check(d('en-read') === '语篇', 'en-read → 语篇');
  check(d('en-sent') === '语法', 'en-sent → 语法');
}

function run() {
  testLayout();
  testLayers();
  testMissing();
  testSoft();
  testDomain();
  console.log('graphview.test.js · ' + count + ' 项检查通过');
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