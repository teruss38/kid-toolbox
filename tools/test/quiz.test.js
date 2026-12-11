/* 道法 / 科学概念题库出卷（exam 的 mor / sci 学科）· 逻辑测试
   跑法：node tools/test/quiz.test.js（也可以由 tools/test/run.js 依次加载）
   两层校验：
   1. 结构门——data/quiz-*.js 里每道题的形状（fill 单空 / judge 布尔 / choose 选项合法）、
      教材 id 与单元下标对得上、题面不重复、答案不泄在题面里、每册题量够标准档期末用；
   2. 出卷门——每本书 × 卷型 × 档位 × seed 全扫描：总分 100、题号连续、字段完好、
      同卷不重复出题、同 seed 可复现；没铺题库的书出空卷不炸。 */
'use strict';

var fs = require('fs');
var path = require('path');
var E = require('../../exam/app.js');

var SEEDS = [1, 42, 20261211];
var LEVELS = ['easy', 'standard', 'hard'];

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

/* ---------- 数据装载 ---------- */
function loadBook(file, varName) {
  var win = {};
  var src = fs.readFileSync(path.join(__dirname, '../../data/' + file), 'utf8');
  new Function('window', src)(win);
  return win[varName];
}
var MOR_BOOKS = loadBook('textbook-mor.js', 'TEXTBOOKS_MOR');
var SCI_BOOKS = loadBook('textbook-sci.js', 'TEXTBOOKS_SCI');
var QUIZ_MOR = loadBook('quiz-mor.js', 'QUIZ_MOR');
var QUIZ_SCI = loadBook('quiz-sci.js', 'QUIZ_SCI');

E.setQuizBank('mor', QUIZ_MOR);
E.setQuizBank('sci', QUIZ_SCI);

var SUBJECTS = [
  { id: 'mor', name: '道法', books: MOR_BOOKS, bank: QUIZ_MOR },
  { id: 'sci', name: '科学', books: SCI_BOOKS, bank: QUIZ_SCI }
];
function findBook(books, id) {
  for (var i = 0; i < books.length; i++) if (books[i].id === id) return books[i];
  return null;
}

/* ---------- 结构门 ---------- */
var BLANK = '（　　）';
function countBlank(text) {
  return String(text).split(BLANK).length - 1;
}

function testStructure() {
  SUBJECTS.forEach(function (sub) {
    var ids = Object.keys(sub.bank);
    check(ids.length >= 1, sub.name + ' 题库至少铺了一册');
    ids.forEach(function (bookId) {
      var tb = findBook(sub.books, bookId);
      check(!!tb, sub.name + ' 题库的教材 id 在教材数据里存在：' + bookId);
      if (!tb) return;
      var units = tb.units || [];
      var seen = { fill: {}, judge: {}, choose: {} };
      var totals = { fill: 0, judge: 0, choose: 0 };

      Object.keys(sub.bank[bookId]).forEach(function (uk) {
        var idx = parseInt(uk, 10);
        check(!isNaN(idx) && idx >= 0 && idx < units.length,
          sub.name + ' ' + bookId + ' 单元下标合法：' + uk);
        if (isNaN(idx) || idx < 0 || idx >= units.length) return;
        var bucket = sub.bank[bookId][uk];
        check(!!bucket && typeof bucket === 'object', sub.name + ' ' + bookId + '[' + uk + '] 是对象');

        /* 每单元三种题型都至少 1 题（铺量质量线；出卷端本来也容忍缺题型） */
        ['fill', 'judge', 'choose'].forEach(function (type) {
          var list = bucket[type];
          check(Array.isArray(list) && list.length >= 1,
            sub.name + ' ' + bookId + ' 单元 ' + uk + ' 的 ' + type + ' 至少 1 题');
          if (!Array.isArray(list)) return;
          list.forEach(function (q, qi) {
            var where = sub.name + ' ' + bookId + '[' + uk + '].' + type + '[' + qi + ']';
            check(!!q && typeof q === 'object', where + ' 是对象');
            if (!q) return;
            if (type === 'fill') {
              check(typeof q.text === 'string' && q.text.length >= 6, where + ' text 非空');
              eq(countBlank(q.text), 1, where + ' 题面恰好一个全角空（　　）');
              check(typeof q.ans === 'string' && q.ans.trim().length > 0, where + ' ans 非空');
              check(q.text.indexOf(q.ans) < 0, where + ' 答案不泄在题面里');
              check(!seen.fill[q.text], where + ' 题面在本册内不重复');
              seen.fill[q.text] = 1;
            } else if (type === 'judge') {
              check(typeof q.text === 'string' && q.text.trim().length >= 4, where + ' text 非空');
              check(q.ans === true || q.ans === false, where + ' ans 必须是布尔');
              check(!seen.judge[q.text], where + ' 题面在本册内不重复');
              seen.judge[q.text] = 1;
            } else if (type === 'choose') {
              check(typeof q.q === 'string' && q.q.trim().length >= 4, where + ' q 非空');
              check(Array.isArray(q.opts) && q.opts.length >= 2, where + ' opts 至少 2 个');
              check(typeof q.ans === 'number' && q.ans >= 0 && q.ans < (q.opts || []).length,
                where + ' ans 是选项下标');
              var uniq = {};
              (q.opts || []).forEach(function (o, oi) {
                check(typeof o === 'string' && o.trim().length > 0, where + ' opts[' + oi + '] 非空');
                check(!uniq[o], where + ' opts[' + oi + '] 不重复');
                uniq[o] = 1;
              });
              check(!seen.choose[q.q], where + ' 题干在本册内不重复');
              seen.choose[q.q] = 1;
            }
            totals[type]++;
          });
        });
      });

      /* 整册题量：标准档期末（全册）三大题的目标题量都够 */
      check(totals.fill >= 8, sub.name + ' ' + bookId + ' fill 总量 ≥ 8（实际 ' + totals.fill + '）');
      check(totals.judge >= 10, sub.name + ' ' + bookId + ' judge 总量 ≥ 10（实际 ' + totals.judge + '）');
      check(totals.choose >= 6, sub.name + ' ' + bookId + ' choose 总量 ≥ 6（实际 ' + totals.choose + '）');
    });
  });
}

/* ---------- 出卷门 ---------- */
function checkItems(paper, subName, bookId, tag) {
  var seenText = {};
  var totalQ = 0;
  paper.sections.forEach(function (sec, si) {
    check(sec.no === '一二三四五六七八九十'.charAt(si), subName + ' ' + bookId + ' ' + tag + ' 大题序号连续');
    check(sec.items.length > 0, subName + ' ' + bookId + ' ' + tag + ' 大题有题');
    check(sec.total === sec.count * sec.pts, subName + ' ' + bookId + ' ' + tag + ' 大题总分 = 题数×分值');
    check(sec.items.length <= sec.count, subName + ' ' + bookId + ' ' + tag + ' 题数不超配分');
    totalQ += sec.items.length;
    sec.items.forEach(function (it, ii) {
      eq(it.n, ii + 1, subName + ' ' + bookId + ' ' + tag + ' ' + sec.key + ' 题号连续');
      if (sec.key === 'fill' || sec.key === 'judge') {
        /* 阈值 4 字：语文同音字填空题面短（「起（　　）」5 字）也合法 */
        check(typeof it.text === 'string' && it.text.length >= 4, subName + ' ' + bookId + ' ' + tag + ' 题面非空');
        check(it.ans !== undefined && it.ans !== null && it.ans !== '', subName + ' ' + bookId + ' ' + tag + ' 答案非空');
        if (sec.key === 'judge') check(typeof it.ans === 'boolean', subName + ' ' + bookId + ' ' + tag + ' 判断答案是布尔');
        check(!seenText[it.text], subName + ' ' + bookId + ' ' + tag + ' 同卷不出重复题');
        seenText[it.text] = 1;
      } else if (sec.key === 'choose') {
        check(typeof it.q === 'string' && it.q.length >= 4, subName + ' ' + bookId + ' ' + tag + ' 选择题干非空');
        check(Array.isArray(it.opts) && it.opts.length >= 2, subName + ' ' + bookId + ' ' + tag + ' 选项至少 2 个');
        var letters = {};
        it.opts.forEach(function (o, oi) {
          eq(o.letter, 'ABCDEF'.charAt(oi), subName + ' ' + bookId + ' ' + tag + ' 选项字母按序');
          check(!letters[o.text], subName + ' ' + bookId + ' ' + tag + ' 选项不重复');
          letters[o.text] = 1;
        });
        var ok = it.opts.filter(function (o) { return o.letter === it.ansLetter; });
        eq(ok.length, 1, subName + ' ' + bookId + ' ' + tag + ' 答案字母唯一命中');
        check(ok.length && ok[0].ok === true, subName + ' ' + bookId + ' ' + tag + ' 答案字母指向正确选项');
        check(typeof it.ansText === 'string' && it.ansText.length > 0, subName + ' ' + bookId + ' ' + tag + ' 答案文本非空');
        check(!seenText[it.q], subName + ' ' + bookId + ' ' + tag + ' 同卷不出重复题');
        seenText[it.q] = 1;
      }
    });
  });
  eq(paper.totalQ, totalQ, subName + ' ' + bookId + ' ' + tag + ' totalQ 与实际题数一致');
  eq(paper.score, 100, subName + ' ' + bookId + ' ' + tag + ' 总分 100');
}

function testPapers() {
  SUBJECTS.forEach(function (sub) {
    Object.keys(sub.bank).forEach(function (bookId) {
      var book = findBook(sub.books, bookId);
      if (!book) return;
      var units = book.units || [];
      var scopes = [];
      units.forEach(function (u, i) { scopes.push({ examType: 'unit', unitIndex: i }); });
      scopes.push({ examType: 'mid', unitIndex: 0 });
      scopes.push({ examType: 'final', unitIndex: 0 });

      scopes.forEach(function (sc) {
        LEVELS.forEach(function (lv) {
          SEEDS.forEach(function (seed) {
            var tag = sc.examType + (sc.examType === 'unit' ? '#' + (sc.unitIndex + 1) : '') + '/' + lv + '/' + seed;
            var paper = E.buildExamPaper(sub.id, book, {
              examType: sc.examType, unitIndex: sc.unitIndex, level: lv, seed: seed, answers: 1
            });
            eq(paper.meta.subject, sub.id, sub.name + ' ' + bookId + ' ' + tag + ' meta.subject');
            check(paper.sections.length >= 1, sub.name + ' ' + bookId + ' ' + tag + ' 有卷面');
            checkItems(paper, sub.name, bookId, tag);
            /* 同 seed 同设置 = 同一张卷 */
            var again = E.buildExamPaper(sub.id, book, {
              examType: sc.examType, unitIndex: sc.unitIndex, level: lv, seed: seed, answers: 1
            });
            eq(JSON.stringify(again.sections), JSON.stringify(paper.sections),
              sub.name + ' ' + bookId + ' ' + tag + ' seed 可复现');
          });
        });
      });
    });
  });
}

/* ---------- 边界：没铺题库的书出空卷；题池去重；题型缺口自动跳过 ---------- */
function testEdge() {
  /* 二上~六上还没铺题库：出空卷、不炸、提示字段在 */
  SUBJECTS.forEach(function (sub) {
    var noBank = sub.books.filter(function (b) { return !sub.bank[b.id]; });
    check(noBank.length >= 1, sub.name + ' 存在没铺题库的册（pilot 之外）');
    noBank.forEach(function (b) {
      var paper = E.buildExamPaper(sub.id, b, { examType: 'final', level: 'standard', seed: 7 });
      eq(paper.sections.length, 0, sub.name + ' ' + b.id + ' 没题库 = 空卷');
      eq(paper.score, 0, sub.name + ' ' + b.id + ' 空卷 0 分');
      eq(paper.meta.subject, sub.id, sub.name + ' ' + b.id + ' 空卷 meta.subject');
    });
  });

  /* 题池跨单元按题面去重 */
  E.setQuizBank('synthetic', {
    'syn-book': {
      '0': { fill: [{ text: '甲（　　）', ans: 'A' }], judge: [], choose: [] },
      '1': { fill: [{ text: '甲（　　）', ans: 'A' }, { text: '乙（　　）', ans: 'B' }], judge: [], choose: [] }
    }
  });
  var pools = E.quizPools('synthetic', { id: 'syn-book' }, [{ unit: {}, idx: 0 }, { unit: {}, idx: 1 }]);
  eq(pools.fill.length, 2, '题池跨单元去重（重复题面只留一条）');
  E.setQuizBank('synthetic', null);

  /* 只有部分题型有题 → 只出有题的大题，总分仍是 100 */
  E.setQuizBank('synthetic2', {
    'syn2-book': {
      '0': { fill: [{ text: '一（　　）', ans: '1' }], judge: [], choose: [] },
      '1': { fill: [], judge: [{ text: '判断题干一', ans: true }], choose: [] },
      '2': { fill: [], judge: [], choose: [{ q: '选择题干一？', opts: ['对', '错'], ans: 0 }] }
    }
  });
  var book2 = { id: 'syn2-book', name: '合成册', units: [{}, {}, {}] };
  var p2 = E.buildQuizPaper('synthetic2', book2, { examType: 'final', level: 'standard', seed: 3 });
  eq(p2.sections.length, 3, '三种题型都有题 → 三大题都上卷');
  eq(p2.score, 100, '题少也配分到 100');
  var p3 = E.buildQuizPaper('synthetic2', { id: 'syn2-book', name: 'x', units: [{}, {}, {}] },
    { examType: 'unit', unitIndex: 0, level: 'standard', seed: 3 });
  eq(p3.sections.length, 1, '只有 fill 有题 → 只出一大题');
  eq(p3.score, 100, '单大题也配分到 100');
  E.setQuizBank('synthetic2', null);

  /* quizActiveList：空池不进 activeList */
  var active = E.quizActiveList(E.LEVEL_MAP.standard, { fill: [], judge: [{ text: 'x', ans: true }], choose: [] });
  eq(active.length, 1, '只有 judge 有题 → activeList 1 项');
  eq(active[0].key, 'judge', 'activeList 项是 judge');
}

/* ---------- 语文拓展题库（data/quiz-zh.js，接语文卷的拓展填空 / 拓展选择） ---------- */
function testZh() {
  var ZH_BOOKS = loadBook('textbook-zh.js', 'TEXTBOOKS_ZH');
  var QUIZ_ZH = loadBook('quiz-zh.js', 'QUIZ_ZH');
  E.setQuizBank('zh', QUIZ_ZH);

  /* 结构门：教材 id / 单元下标 / 单空 / 答案不泄题面 / 选项合法 / 册内不重复 */
  Object.keys(QUIZ_ZH).forEach(function (bookId) {
    var tb = null;
    ZH_BOOKS.forEach(function (b) { if (b.id === bookId) tb = b; });
    check(!!tb, 'quiz-zh 教材 id 在教材数据里存在：' + bookId);
    if (!tb) return;
    var units = tb.units || [];
    var seen = { fill: {}, choose: {} };
    var totals = { fill: 0, choose: 0 };
    Object.keys(QUIZ_ZH[bookId]).forEach(function (uk) {
      var idx = parseInt(uk, 10);
      check(!isNaN(idx) && idx >= 0 && idx < units.length, 'quiz-zh 单元下标合法：' + uk);
      var bucket = QUIZ_ZH[bookId][uk] || {};
      ['fill', 'choose'].forEach(function (type) {
        var list = bucket[type] || [];
        check(Array.isArray(list) && list.length >= 1, bookId + '[' + uk + '] ' + type + ' 至少 1 题');
        list.forEach(function (q, qi) {
          var where = bookId + '[' + uk + '].' + type + '[' + qi + ']';
          if (type === 'fill') {
            eq(countBlank(q.text), 1, where + ' 恰好一个全角空');
            check(typeof q.ans === 'string' && q.ans.trim().length > 0, where + ' ans 非空');
            check(q.text.indexOf(q.ans) < 0, where + ' 答案不泄在题面里');
            check(!seen.fill[q.text], where + ' 题面册内不重复');
            seen.fill[q.text] = 1;
          } else {
            check(typeof q.q === 'string' && q.q.trim().length >= 4, where + ' q 非空');
            check(Array.isArray(q.opts) && q.opts.length >= 2, where + ' opts 至少 2 个');
            check(typeof q.ans === 'number' && q.ans >= 0 && q.ans < (q.opts || []).length,
              where + ' ans 是选项下标');
            check(!seen.choose[q.q], where + ' 题干册内不重复');
            seen.choose[q.q] = 1;
          }
          totals[type]++;
        });
      });
    });
    check(totals.fill >= 8, 'quiz-zh fill 总量 ≥ 8（实际 ' + totals.fill + '）');
    check(totals.choose >= 6, 'quiz-zh choose 总量 ≥ 6（实际 ' + totals.choose + '）');
  });

  /* 出卷门：第六单元进范围（单测 / 期中 / 期末）都带拓展两大题，总分 100、可复现 */
  var book6 = null;
  ZH_BOOKS.forEach(function (b) { if (b.id === 'zh-tb-1a') book6 = b; });
  check(!!book6, 'zh-tb-1a 存在');
  if (book6) {
    [['unit', 5], ['mid', 0], ['final', 0]].forEach(function (sc) {
      var et = sc[0], ui = sc[1];
      var opts = { examType: et, unitIndex: ui, level: 'standard', seed: 9, answers: 1 };
      var paper = E.buildExamPaper('zh', book6, opts);
      eq(paper.score, 100, 'zh ' + et + ' 总分 100');
      var titles = paper.sections.map(function (s) { return s.title; }).join('|');
      check(titles.indexOf('拓展填空') >= 0, 'zh ' + et + ' 有拓展填空');
      check(titles.indexOf('拓展选择') >= 0, 'zh ' + et + ' 有拓展选择');
      checkItems(paper, '语文', 'zh-tb-1a', et);
      var again = E.buildExamPaper('zh', book6, opts);
      eq(JSON.stringify(again.sections), JSON.stringify(paper.sections), 'zh ' + et + ' seed 可复现');
    });
    /* 回归：没铺题库的单元不出拓展大题，卷面行为与之前一致 */
    var p1 = E.buildExamPaper('zh', book6, { examType: 'unit', unitIndex: 0, level: 'standard', seed: 9, answers: 1 });
    var t1 = p1.sections.map(function (s) { return s.title; }).join('|');
    check(t1.indexOf('拓展') < 0, '第一单元没铺题库 → 不出拓展大题');
    eq(p1.score, 100, '第一单元卷总分 100');
  }
}

function run() {
  testStructure();
  testPapers();
  testEdge();
  testZh();
  console.log('quiz.test: ' + count + ' 项断言通过');
}

module.exports = { run: run };

if (require.main === module) run();
