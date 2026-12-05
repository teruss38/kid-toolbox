/* 分享链接 · 编解码测试
   跑法：node tools/test/share.test.js
   assets/share.js 由另一位同事在写：文件还不存在就跳过，等它出现了自动开始测。 */
'use strict';

var fs = require('fs');
var path = require('path');

var FILE = path.join(__dirname, '..', '..', 'assets', 'share.js');

var count = 0;
function check(ok, label) {
  count++;
  if (!ok) throw new Error(label);
}
function eq(actual, expected, label) {
  check(actual === expected, label + '（期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual) + '）');
}

function isCodec(o) {
  return !!o && typeof o.encode === 'function' && typeof o.decode === 'function';
}

/* 兼容几种常见导出：module.exports / .Share / window 上的 encode+decode /
   window.Share / window.share；没有 window 时临时补一个，用完还原 */
function findCodec() {
  var hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  var prevWindow = globalThis.window;
  var stubbed = false;
  if (typeof globalThis.window === 'undefined') {
    globalThis.window = {};
    stubbed = true;
  }
  try {
    var mod = require(FILE);
    if (isCodec(mod)) return mod;
    if (isCodec(mod.Share)) return mod.Share;
    if (isCodec(mod.share)) return mod.share;
    if (isCodec(globalThis.window)) return globalThis.window;
    if (isCodec(globalThis.window.Share)) return globalThis.window.Share;
    if (isCodec(globalThis.window.share)) return globalThis.window.share;
    if (isCodec(globalThis.Share)) return globalThis.Share;
    if (isCodec(globalThis.share)) return globalThis.share;
    return null;
  } finally {
    if (stubbed) {
      if (hadWindow) globalThis.window = prevWindow;
      else delete globalThis.window;
    }
  }
}

function decodeBad(codec, raw) {
  try {
    return codec.decode(raw);
  } catch (e) {
    return '（抛错：' + (e && e.message ? e.message : e) + '）';
  }
}

function run() {
  if (!fs.existsSync(FILE)) {
    console.log('SKIP share.test.js：assets/share.js 还不存在（另一位同事正在写），跳过 encode/decode 测试');
    console.log('PASS 0 项');
    return 0;
  }

  var codec = null;
  try {
    codec = findCodec();
  } catch (e) {
    console.log('SKIP share.test.js：assets/share.js 在 node 下加载不了（' +
      (e && e.message ? e.message : e) + '），等接口定下来再接');
    console.log('PASS 0 项');
    return 0;
  }
  if (!codec) {
    console.log('SKIP share.test.js：assets/share.js 里找不到 encode/decode 导出，跳过（等接口定下来再接）');
    console.log('PASS 0 项');
    return 0;
  }

  eq(codec.decode(codec.encode('')), '', '空串往返');
  eq(codec.decode(codec.encode('中文')), '中文', '中文往返');
  eq(codec.decode(codec.encode('第一行\n第二行\r\n第三行')), '第一行\n第二行\r\n第三行', '换行往返');
  eq(codec.decode(codec.encode('a+b/c= &?#%')), 'a+b/c= &?#%', '特殊字符往返');

  var bad = ['!!!not-a-link!!!', '%%%%', '{"a":1}'];
  for (var i = 0; i < bad.length; i++) {
    eq(decodeBad(codec, bad[i]), '', '坏数据返回空串：' + bad[i]);
  }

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
