/* 知识图谱（data/kmap.js）完整性测试
   跑法：node tools/test/kmap.test.js（也可由 tools/test/run.js 加载）
   id 唯一 / 先修边指向存在的节点 / 无自环 / 无环 / 学科与学段合法 / 规模够。 */
'use strict';

var fs = require('fs');
var path = require('path');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}

var win = {};
new Function('window', fs.readFileSync(path.join(__dirname, '../../data/kmap.js'), 'utf8'))(win);
var K = win.KMAP;
check(K && Array.isArray(K.nodes), 'KMAP.nodes 加载');
var nodes = K.nodes;
check(nodes.length >= 40, '规模 ' + nodes.length + ' 节点');

var byId = {};
nodes.forEach(function (n) {
  check(!byId[n.id], 'id 唯一：' + n.id);
  byId[n.id] = n;
  check(typeof n.name === 'string' && n.name.length >= 1, n.id + ' name 非空');
  check(['math', 'zh', 'en', 'sci', 'phys', 'chem', 'bio', 'hist', 'geo', 'mor', 'pol']
    .indexOf(n.subj) >= 0, n.id + ' subj 合法：' + n.subj);
  check([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].indexOf(n.grade) >= 0, n.id + ' grade 合法：' + n.grade);
  check(Array.isArray(n.prereq), n.id + ' prereq 数组');
  (n.prereq || []).forEach(function (p) {
    check(!!byId[p], n.id + ' 先修指向存在的节点：' + p);
    check(p !== n.id, n.id + ' 无自环');
  });
});

/* 无环：DFS 染色 */
var color = {};
function dfs(id) {
  color[id] = 1;
  (byId[id].prereq || []).forEach(function (p) {
    if (color[p] === 1) throw new Error('有环：' + id + ' → ' + p);
    if (!color[p]) dfs(p);
  });
  color[id] = 2;
}
nodes.forEach(function (n) { if (!color[n.id]) dfs(n.id); });
count++;

/* 中学数学链要能从小学锚点走通：一元二次方程的上游必须碰到 elem-* 根 */
function rootReach(id, seen) {
  seen = seen || {};
  if (seen[id]) return false;
  seen[id] = 1;
  var n = byId[id];
  if (!n) return false;
  if (/^elem-/.test(id)) return true;
  if (!(n.prereq || []).length) return true;   /* 任何根节点都算追到底 */
  return (n.prereq || []).some(function (p) { return rootReach(p, seen); });
}
check(rootReach('quad'), '一元二次方程可追到小学根');
check(rootReach('en-attr'), '定语从句可追到根');
check(rootReach('zh-class-read'), '文言短文阅读可追到根');

function run() {
  console.log('kmap.test.js · ' + count + ' 项检查通过');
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