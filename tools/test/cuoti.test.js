/* 错题本 · 弱项扫描（技能归类）测试
   跑法：node tools/test/cuoti.test.js（也可由 tools/test/run.js 加载）
   skillOf：加减乘除 / 链式 → 技能点；skillSummary：聚合排序带补法。 */
'use strict';

var M = require('../../assets/mistakes.js');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}
function entry(d) { return { key: 'k', type: 'kousuan', ts: 1, data: d }; }

function testSkill() {
  eq(M.skillOf(entry({ a: 8, op: '+', b: 5 })), '加进位', '8+5 进位');
  eq(M.skillOf(entry({ a: 23, op: '+', b: 41 })), '加不进位', '23+41 不进位');
  eq(M.skillOf(entry({ a: 59, op: '+', b: 12 })), '加进位', '59+12 中间进位也要算');
  eq(M.skillOf(entry({ a: 95, op: '+', b: 5 })), '加进位', '95+5 连续进位');
  eq(M.skillOf(entry({ a: 52, op: '-', b: 38 })), '减退位', '52-38 退位');
  eq(M.skillOf(entry({ a: 47, op: '-', b: 23 })), '减不退位', '47-23 不退位');
  eq(M.skillOf(entry({ a: 102, op: '-', b: 45 })), '减退位', '102-45 连续退位');
  eq(M.skillOf(entry({ a: 6, op: '×', b: 7 })), '乘法口诀', '6×7 口诀');
  eq(M.skillOf(entry({ a: 12, op: '×', b: 3 })), '多位数乘', '12×3 多位数');
  eq(M.skillOf(entry({ a: 17, op: '÷', b: 4 })), '除法有余', '17÷4 有余');
  eq(M.skillOf(entry({ a: 18, op: '÷', b: 3 })), '除法无余', '18÷3 无余');
  eq(M.skillOf(entry({ a: 2, op: '+', b: 3, op2: '+', c: 4 })), '连算', '链式归连算');
  eq(M.skillOf(entry({ a: 'x', op: '+', b: 3 })), '', '坏数据空串');
  eq(M.skillOf(null), '', 'null 空串');
}

function testSummary() {
  var list = [
    entry({ a: 8, op: '+', b: 5 }),
    entry({ a: 9, op: '+', b: 6 }),
    entry({ a: 52, op: '-', b: 38 }),
    entry({ a: 6, op: '×', b: 7 })
  ];
  var s = M.skillSummary(list);
  eq(s.length, 3, '聚合出 3 个技能点');
  eq(s[0].skill, '加进位', '错最多的排第一');
  eq(s[0].n, 2, '加进位 2 条');
  eq(s[0].tip, M.SKILL_TIPS['加进位'], '带补法');
  s.forEach(function (w) { check(!!w.tip, '每个技能点都有补法：' + w.skill); });
  eq(M.skillSummary([]).length, 0, '空列表');
  eq(M.skillSummary(null).length, 0, 'null 列表');
}

function run() {
  testSkill();
  testSummary();
  console.log('cuoti.test.js · ' + count + ' 项检查通过');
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