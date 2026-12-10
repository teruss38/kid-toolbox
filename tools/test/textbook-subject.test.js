/* 道法 / 科学教材数据（textbook-mor.js / textbook-sci.js）· 结构校验
   跑法：node tools/test/textbook-subject.test.js（也可由 tools/test/run.js 依次加载）
   这两科暂不接出题引擎（无 kinds），数据是知识库事实条目；本测试只把结构关：
   id 唯一且成式、grade/term/publisher/group/note 完好、units 非空、每单元有 name + 非空 lessons。
   以后子代理铺量（全小学 1~6）时，这道门兜住畸形 JSON / 空单元 / 空课时 / 重复 id。 */
'use strict';

var fs = require('fs');
var path = require('path');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

function loadBook(file, varName) {
  var win = {};
  var src = fs.readFileSync(path.join(__dirname, '../../data/' + file), 'utf8');
  new Function('window', src)(win);
  return win[varName];
}

var SUBJECTS = [
  { file: 'textbook-mor.js', varName: 'TEXTBOOKS_MOR', subj: '道德与法治', publisher: '统编版' },
  { file: 'textbook-sci.js', varName: 'TEXTBOOKS_SCI', subj: '科学', publisher: '教科版' }
];

var idPattern = /^(mor|sci)-[a-z]+-\d+[ab]$/;
var seenIds = {};

function testSubject(spec) {
  var books = loadBook(spec.file, spec.varName);
  check(Array.isArray(books), spec.file + ' 应导出数组');
  check(books.length > 0, spec.file + ' 不应为空');

  books.forEach(function (b, bi) {
    var at = spec.file + ' #' + bi;
    check(b && typeof b === 'object', at + ' 应是对象');
    check(typeof b.id === 'string' && idPattern.test(b.id), at + ' id 成式：' + b.id);
    check(!seenIds[b.id], 'id 跨文件唯一：' + b.id);
    seenIds[b.id] = 1;
    check(typeof b.name === 'string' && b.name.length > 0, at + ' name 非空');
    check(b.name.indexOf(spec.subj) >= 0 || b.name.indexOf(spec.publisher) >= 0,
      at + ' name 应含学科/版本：' + b.name);
    check(Number.isInteger(b.grade) && b.grade >= 1 && b.grade <= 6, at + ' grade 应为小学 1~6：' + b.grade);
    check(b.term === '上' || b.term === '下', at + ' term 应为 上/下：' + b.term);
    check(b.publisher === spec.publisher, at + ' publisher 应为 ' + spec.publisher + '：' + b.publisher);
    check(typeof b.group === 'string' && b.group.length > 0, at + ' group 非空');
    check(typeof b.note === 'string' && b.note.length > 0, at + ' note 非空（须记来源/互核）');
    check(Array.isArray(b.units) && b.units.length > 0, at + ' units 非空');

    var unitNames = {};
    b.units.forEach(function (u, ui) {
      var uat = at + ' 单元' + ui;
      check(u && typeof u === 'object', uat + ' 应是对象');
      check(typeof u.name === 'string' && u.name.length > 0, uat + ' name 非空');
      check(!unitNames[u.name], uat + ' 单元名不重复：' + u.name);
      unitNames[u.name] = 1;
      check(Array.isArray(u.lessons) && u.lessons.length > 0, uat + ' lessons 非空');
      u.lessons.forEach(function (ls, li) {
        check(typeof ls === 'string' && ls.trim().length > 0,
          uat + ' 课时' + li + ' 应为非空字符串');
      });
      /* 同一单元内课时不重复 */
      var lsSet = {};
      u.lessons.forEach(function (ls) {
        check(!lsSet[ls], uat + ' 课时不重复：' + ls);
        lsSet[ls] = 1;
      });
    });
  });
}

function run() {
  SUBJECTS.forEach(testSubject);
  console.log('textbook-subject.test.js · ' + count + ' 项检查通过');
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