/* 逻辑测试总入口：依次跑 tools/test/*.test.js
   跑法：node tools/test/run.js
   全部通过打印 ALL PASS；任一失败退出码 1。纯 node、无依赖、不联网。 */
'use strict';

var FILES = ['kousuan.test.js', 'bishun.test.js', 'daka.test.js', 'share.test.js', 'exam.test.js', 'aoshu.test.js', 'review.test.js', 'cuoti.test.js', 'kmap.test.js', 'kmap-diag.test.js', 'geom.test.js', 'graphview.test.js', 'textbook-subject.test.js', 'quiz.test.js'];

var failed = [];

console.log('小朋友工具箱 · 逻辑测试');
console.log('----------------------------------------');

FILES.forEach(function (name, i) {
  console.log('[' + (i + 1) + '/' + FILES.length + '] ' + name);
  var mod;
  try {
    mod = require('./' + name);
  } catch (e) {
    failed.push(name);
    console.error('FAIL ' + name + '：加载失败（' + (e && e.message ? e.message : e) + '）');
    return;
  }
  if (!mod || typeof mod.run !== 'function') {
    failed.push(name);
    console.error('FAIL ' + name + '：没有导出 run()');
    return;
  }
  try {
    mod.run();
  } catch (e) {
    failed.push(name);
    console.error('FAIL ' + name + '：' + (e && e.message ? e.message : e));
  }
});

console.log('----------------------------------------');
if (failed.length) {
  console.error('测试失败 ' + failed.length + ' 个文件：' + failed.join('、'));
  process.exit(1);
}
console.log('ALL PASS');
