/* 小朋友工具箱 · 分享链接压缩
   ------------------------------------------------------------------
   纯前端、无依赖、ES5、IIFE；file:// 直接打开也能用。
   浏览器：window.Share.encode(text) / window.Share.decode(str)
   Node  ：require('./assets/share.js').encode / .decode（方便测试）

   格式（内部，不对外）：
     base64url( 头部 + LZW 码流 )
   · 文本先按 UTF-16 码元压（中文、emoji 代理对都不会炸），
     再自己实现 base64url（A-Za-z0-9-_），不碰 btoa 的 Latin-1 限制。
   · 两种模式，编码时都试一遍，取更短的那个：
       0 = 通用：把出现过的码元列成小字母表，再做 LZW；
       1 = 预设词典：内置一份常见小学英语词/词缀，连同它们的全部前缀
           一起作为 LZW 初始词典。只用于可打印 ASCII + 换行/制表，
           遇到中文等字符自动走通用模式。
   · 有长度和 16 位校验和，坏数据/截断一律返回 ''，不抛异常。
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  var B64REV = {};
  for (var bi = 0; bi < B64.length; bi++) B64REV[B64.charAt(bi)] = bi;

  var MAX_WIDTH = 23;          // 码字位宽上限（再长 URL 也放不下）
  var MAX_OUT = 4000000;       // 解码输出上限，防坏数据炸内存

  /* ---------------- 小工具：varint / base64url / 校验和 ---------------- */

  function putVarint(out, n) {
    while (n >= 128) { out.push((n & 127) | 128); n = Math.floor(n / 128); }
    out.push(n);
  }
  function getVarint(b, st) {
    var n = 0, mul = 1, c, steps = 0;
    while (st.pos < b.length) {
      c = b[st.pos++];
      n += (c & 127) * mul;
      if (!(c & 128)) return n;
      mul *= 128;
      if (++steps > 4) return -1;
    }
    return -1;
  }

  function bytesToB64(bytes) {
    var out = '', i = 0, n, rem;
    for (; i + 2 < bytes.length; i += 3) {
      n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      out += B64.charAt((n >>> 18) & 63) + B64.charAt((n >>> 12) & 63) +
             B64.charAt((n >>> 6) & 63) + B64.charAt(n & 63);
    }
    rem = bytes.length - i;
    if (rem === 1) {
      n = bytes[i] << 16;
      out += B64.charAt((n >>> 18) & 63) + B64.charAt((n >>> 12) & 63);
    } else if (rem === 2) {
      n = (bytes[i] << 16) | (bytes[i + 1] << 8);
      out += B64.charAt((n >>> 18) & 63) + B64.charAt((n >>> 12) & 63) +
             B64.charAt((n >>> 6) & 63);
    }
    return out;
  }

  function b64ToBytes(s) {
    if (typeof s !== 'string') return null;
    while (s.length && s.charAt(s.length - 1) === '=') s = s.slice(0, -1);
    var out = [], cur = 0, bits = 0, i, v;
    for (i = 0; i < s.length; i++) {
      v = B64REV[s.charAt(i)];
      if (v === undefined) return null;
      cur = (cur << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; out.push((cur >>> bits) & 255); }
    }
    if (bits > 0 && (cur & ((1 << bits) - 1)) !== 0) return null;
    return out;
  }

  /* 16 位 FNV-1a，只用来发现坏数据和截断（不是加密） */
  function checksum(s) {
    var h = 0x811c, i;
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 0x01000193) & 0xffff; }
    return h & 0xffff;
  }

  /* ---------------- 码流打包 / 解包（定宽位） ---------------- */

  function packCodes(codes, width) {
    var bytes = [], i, code, cur = 0, bits = 0;
    for (i = 0; i < codes.length; i++) {
      code = codes[i];
      cur = (cur << width) | code;
      bits += width;
      while (bits >= 8) { bits -= 8; bytes.push((cur >>> bits) & 255); }
      cur &= (1 << bits) - 1;
    }
    if (bits > 0) bytes.push((cur << (8 - bits)) & 255);
    return bytes;
  }

  /* 从 bytes[st.pos..] 里按 width 位读 codeCount 个码；不合法返回 null */
  function unpackCodes(bytes, st, width, codeCount) {
    var codes = [], read = 0, cur = 0, bits = 0, code;
    for (; st.pos < bytes.length; st.pos++) {
      cur = (cur << 8) | bytes[st.pos];
      bits += 8;
      while (bits >= width) {
        bits -= width;
        code = (cur >>> bits) & ((1 << width) - 1);
        codes.push(code);
        read++;
        if (read === codeCount) {
          /* 最后一个码读完了：剩下的只能是 0 填充，且后面不能再有字节 */
          if (bits > 0 && (cur & ((1 << bits) - 1)) !== 0) return null;
          st.pos++;
          if (st.pos !== bytes.length) return null;
          return codes;
        }
      }
      cur &= (1 << bits) - 1;
    }
    return null;                                  // 码数不够
  }

  function widthFor(maxCode) {
    var w = 1;
    while (w < MAX_WIDTH && (1 << w) <= maxCode) w++;
    return w;
  }

  /* ---------------- LZW 公共解码 ---------------- */

  /* 标准 LZW 解码：entries 是初始词典（下标即码字） */
  function lzwDecode(codes, entries, maxOut) {
    if (!codes.length) return null;
    var dict = entries.slice(0);
    var out, prev, i, code, part;
    if (codes[0] >= dict.length) return null;
    out = dict[codes[0]];
    prev = codes[0];
    for (i = 1; i < codes.length; i++) {
      code = codes[i];
      if (code < dict.length) part = dict[code];
      else if (code === dict.length) part = dict[prev] + dict[prev].charAt(0);
      else return null;
      dict.push(dict[prev] + part.charAt(0));
      out += part;
      prev = code;
      if (out.length > maxOut) return null;
    }
    return out;
  }

  /* ---------------- 模式 0：通用（小字母表 + LZW） ---------------- */

  function encodeGeneric(text) {
    var n = text.length, i, c;
    var seen = Object.create(null), syms = [];
    for (i = 0; i < n; i++) {
      c = text.charCodeAt(i);
      if (seen[c] === undefined) { seen[c] = 1; syms.push(c); }
    }

    var dict = Object.create(null), next = syms.length, w = '', codes = [];
    for (i = 0; i < syms.length; i++) dict[String.fromCharCode(syms[i])] = i;
    for (i = 0; i < n; i++) {
      c = String.fromCharCode(text.charCodeAt(i));
      var wc = w + c;
      if (dict[wc] !== undefined) { w = wc; }
      else {
        codes.push(dict[w]);
        dict[wc] = next++;
        if (next - 1 >= (1 << MAX_WIDTH)) return null;
        w = c;
      }
    }
    if (w !== '') codes.push(dict[w]);

    var width = widthFor(next - 1);
    var bytes = [];
    bytes.push(0);                                  // 模式
    putVarint(bytes, syms.length);
    for (i = 0; i < syms.length; i++) putVarint(bytes, syms[i]);
    bytes.push(width);
    putVarint(bytes, codes.length);
    putVarint(bytes, n);
    var chk = checksum(text);
    bytes.push((chk >>> 8) & 255, chk & 255);
    bytes = bytes.concat(packCodes(codes, width));
    return bytesToB64(bytes);
  }

  function decodeGeneric(bytes, st) {
    var symCount = getVarint(bytes, st);
    if (symCount < 1 || symCount > 65536) return '';
    var entries = [], i, v;
    for (i = 0; i < symCount; i++) {
      v = getVarint(bytes, st);
      if (v < 0 || v > 65535) return '';
      entries.push(String.fromCharCode(v));
    }
    if (st.pos >= bytes.length) return '';
    var width = bytes[st.pos++];
    if (width < 1 || width > MAX_WIDTH) return '';
    var codeCount = getVarint(bytes, st);
    var len = getVarint(bytes, st);
    if (codeCount < 1 || codeCount > MAX_OUT || len < 1 || len > MAX_OUT) return '';
    if (st.pos + 2 > bytes.length) return '';
    var chk = (bytes[st.pos] << 8) | bytes[st.pos + 1]; st.pos += 2;
    var codes = unpackCodes(bytes, st, width, codeCount);
    if (!codes) return '';
    var out = lzwDecode(codes, entries, MAX_OUT);
    if (out === null || out.length !== len || checksum(out) !== chk) return '';
    return out;
  }

  /* ---------------- 模式 1：预设词典（常见小学词/词缀） ---------------- */

  /* 尽量只放“常见小学英语”词，按主题分行，方便以后增删。
     只允许小写 a-z；重复的词会在初始化时自动跳过。
     ⚠ 这份词典是编码格式的一部分：改动后旧链接会解不出来。
       真要增删，请同时把模式号（现在 1）换掉，别原地改。 */
  var PRESET_WORDS = (
    'family parent mother father mum dad son daughter brother sister grandmother grandfather ' +
    'aunt uncle cousin baby boy girl friend man woman people child children ' +
    'this that these those he she it we they you i my your his her our their ' +
    'who what where when why how which ' +
    'apple banana orange pear grape watermelon strawberry lemon peach ' +
    'cake bread milk water juice rice egg fish meat chicken noodle soup candy ' +
    'school teacher student classroom pencil ruler eraser book bag desk chair window door ' +
    'computer board playground library homework lesson class ' +
    'cat dog bird rabbit panda tiger monkey elephant lion bear pig cow duck hen horse sheep ' +
    'red blue yellow green black white brown pink purple grey gray ' +
    'big small long short tall new old good bad happy sad hot cold warm cool ' +
    'sunny rainy cloudy windy snowy spring summer autumn fall winter ' +
    'morning afternoon evening night today tomorrow yesterday ' +
    'monday tuesday wednesday thursday friday saturday sunday week month year ' +
    'one two three four five six seven eight nine ten eleven twelve twenty thirty ' +
    'body head face eye ear nose mouth tooth hair hand arm leg foot finger ' +
    'run jump swim sing dance read write draw play eat drink sleep walk talk listen watch ' +
    'cook clean wash help open close come go sit stand give take make do have look like want need ' +
    'about after again against because before between both could during each few from here into ' +
    'just know many more most much must never only other over same should some such than then ' +
    'there through time under until very well were while will with would year ' +
    'ing ed er est ly tion sion ment ness ful less able ible ous ive ity ty al ic y'
  ).split(' ');

  /* 固定 ASCII 字母表：制表、换行、回车 + 可打印 ASCII 32~126。
     码字顺序固定，编码端和解码端必须完全一致。 */
  var ASCII_UNITS = [];
  (function () {
    var c;
    ASCII_UNITS.push(9, 10, 13);
    for (c = 32; c <= 126; c++) ASCII_UNITS.push(c);
  })();

  var PRESET = null;

  function buildPreset() {
    if (PRESET) return PRESET;
    var dict = Object.create(null), entries = [], i, k, word, prefix;
    for (i = 0; i < ASCII_UNITS.length; i++) {
      var ch = String.fromCharCode(ASCII_UNITS[i]);
      dict[ch] = entries.length;
      entries.push(ch);
    }
    var seenWord = Object.create(null);
    for (i = 0; i < PRESET_WORDS.length; i++) {
      word = PRESET_WORDS[i];
      if (!word || seenWord[word]) continue;
      seenWord[word] = 1;
      /* 把词的每个前缀都放进初始词典：LZW 是从一个字符开始“长”的，
         只放整词的话永远匹配不到，必须前缀齐全。 */
      for (k = 2; k <= word.length; k++) {
        prefix = word.slice(0, k);
        if (dict[prefix] === undefined) {
          dict[prefix] = entries.length;
          entries.push(prefix);
        }
      }
    }
    PRESET = { dict: dict, entries: entries };
    return PRESET;
  }

  var ASCII_OK = null;
  function isFixedAscii(unit) {
    if (!ASCII_OK) {
      ASCII_OK = Object.create(null);
      for (var i = 0; i < ASCII_UNITS.length; i++) ASCII_OK[ASCII_UNITS[i]] = 1;
    }
    return ASCII_OK[unit] === 1;
  }

  function encodePreset(text) {
    var p = buildPreset();
    /* 注意：不能直接改 PRESET.dict，否则第二次 encode 就带着上次新增的词，
       解码端却没有，必然对不上。这里浅拷贝一份。 */
    var dict = Object.create(null), dk;
    for (dk in p.dict) if (Object.prototype.hasOwnProperty.call(p.dict, dk)) dict[dk] = p.dict[dk];
    var next = p.entries.length;
    var n = text.length, i, c, wc;
    /* 先确认每个码元都在固定字母表里，否则这个模式编不了 */
    for (i = 0; i < n; i++) if (!isFixedAscii(text.charCodeAt(i))) return null;

    var w = '', codes = [];
    for (i = 0; i < n; i++) {
      c = text.charAt(i);
      wc = w + c;
      if (dict[wc] !== undefined) { w = wc; }
      else {
        codes.push(dict[w]);
        dict[wc] = next++;
        if (next - 1 >= (1 << MAX_WIDTH)) return null;
        w = c;
      }
    }
    if (w !== '') codes.push(dict[w]);

    var width = widthFor(next - 1);
    var bytes = [1, width];                         // 模式 1 + 位宽
    putVarint(bytes, codes.length);
    putVarint(bytes, n);
    var chk = checksum(text);
    bytes.push((chk >>> 8) & 255, chk & 255);
    bytes = bytes.concat(packCodes(codes, width));
    return bytesToB64(bytes);
  }

  function decodePreset(bytes, st) {
    var p = buildPreset();
    if (st.pos >= bytes.length) return '';
    var width = bytes[st.pos++];
    if (width < 1 || width > MAX_WIDTH) return '';
    var codeCount = getVarint(bytes, st);
    var len = getVarint(bytes, st);
    if (codeCount < 1 || codeCount > MAX_OUT || len < 1 || len > MAX_OUT) return '';
    if (st.pos + 2 > bytes.length) return '';
    var chk = (bytes[st.pos] << 8) | bytes[st.pos + 1]; st.pos += 2;
    var codes = unpackCodes(bytes, st, width, codeCount);
    if (!codes) return '';
    var out = lzwDecode(codes, p.entries, MAX_OUT);
    if (out === null || out.length !== len || checksum(out) !== chk) return '';
    return out;
  }

  /* ---------------- 对外接口 ---------------- */

  function encode(text) {
    if (text === null || text === undefined) text = '';
    text = String(text);
    if (!text.length) return '';

    var generic = encodeGeneric(text);
    var preset = encodePreset(text);
    if (preset !== null && (generic === null || preset.length < generic.length)) return preset;
    return generic || '';
  }

  function decode(str) {
    try {
      if (typeof str !== 'string' || !str.length) return '';
      var bytes = b64ToBytes(str);
      if (!bytes || !bytes.length) return '';
      var mode = bytes[0];
      var st = { pos: 1 };
      if (mode === 0) return decodeGeneric(bytes, st);
      if (mode === 1) return decodePreset(bytes, st);
      return '';
    } catch (e) {
      return '';
    }
  }

  var api = { encode: encode, decode: decode };
  if (typeof window !== 'undefined') window.Share = api;
  if (typeof module !== 'undefined' && module && module.exports) module.exports = api;
})();
