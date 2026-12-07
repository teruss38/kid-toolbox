/* 数学练习纸 · 出题与排版
   ------------------------------------------------------------------
   照学校练习卷的样子：知识巩固（口算 / 数的分解 / 看图列式 / 比大小）
   + 思维空间（思维题），A4 一页，中文带拼音，答案页单独一页。
   纯 ES5、无网络、file:// 可用；动态文本一律 textContent，
   只有自生成的 SVG 字符串走 innerHTML。
   依赖：data/pinyin.js（window.PINYIN）、exam/figures.js（window.EXAM_FIGURES，可缺省降级）。
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  /* ===== 可播种随机数（mulberry32）：同一种子 → 同一批题 ===== */
  /* 32 位整数乘（不用 Math.imul，保持纯 ES5）：结果取低 32 位 */
  function mul32(a, b) {
    var ah = (a >>> 16) & 0xffff, al = a & 0xffff;
    var bh = (b >>> 16) & 0xffff, bl = b & 0xffff;
    return ((al * bl) + ((((ah * bl) + (al * bh)) << 16) >>> 0)) | 0;
  }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = mul32((a ^ (a >>> 15)) | 0, (1 + a) | 0);
      t = (t + mul32((t ^ (t >>> 7)) | 0, (61 + t) | 0)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* 字符串 → 32 位种子（FNV-1a 变体，用 mul32 保持 ES5） */
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h = mul32((h ^ s.charCodeAt(i)) | 0, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  /* 当前随机源：每次渲染前换成按种子算出的 rng；关「每天换一批」时用 Math.random */
  var rand = Math.random;
  function ri(a, b) { return a + Math.floor(rand() * (b - a + 1)); }
  function pick(arr) { return arr[ri(0, arr.length - 1)]; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = ri(0, i), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ===== 配置 ===== */
  var CFG_KEY = 'kt.mathpaper.cfg';
  var SEED_KEY = 'kt.mathpaper.seed';
  var cfg = {
    range: 10,
    types: { ks: true, fc: true, tu: true, bj: true, lh: false, gl: false, ll: false, sw: true },
    count: 10,
    answers: true,
    pinyin: true,
    pages: 1,
    daily: true,
    color: true,
    useAssets: false,
    pin: null   /* 分享链接固定的一套题的种子串；null = 不固定 */
  };

  function loadCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o.range === 10 || o.range === 20) cfg.range = o.range;
      if (o.types) {
        for (var k in cfg.types) {
          if (Object.prototype.hasOwnProperty.call(cfg.types, k) && typeof o.types[k] === 'boolean') cfg.types[k] = o.types[k];
        }
      }
      if (typeof o.count === 'number' && o.count >= 5 && o.count <= 60) cfg.count = Math.round(o.count);
      if (typeof o.answers === 'boolean') cfg.answers = o.answers;
      if (typeof o.pinyin === 'boolean') cfg.pinyin = o.pinyin;
      if (typeof o.pages === 'number' && o.pages >= 1 && o.pages <= 4) cfg.pages = Math.round(o.pages);
      if (typeof o.daily === 'boolean') cfg.daily = o.daily;
      if (typeof o.color === 'boolean') cfg.color = o.color;
      if (typeof o.useAssets === 'boolean') cfg.useAssets = o.useAssets;
    } catch (e) { /* 隐私模式 / 数据坏了：用默认 */ }
  }
  function saveCfg() {
    try {
      /* pin 是「这条链接」的事，不存本机：否则下次正常打开还被锁在那一套题上 */
      var o = {};
      for (var k in cfg) {
        if (Object.prototype.hasOwnProperty.call(cfg, k) && k !== 'pin') o[k] = cfg[k];
      }
      localStorage.setItem(CFG_KEY, JSON.stringify(o));
    } catch (e) { /* 就算了 */ }
  }

  /* ===== 日期联动：每天一批新题，同一天内刷新不变 ===== */
  function todayStr() {
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function loadSeed() {
    try {
      var o = JSON.parse(localStorage.getItem(SEED_KEY));
      if (o && typeof o.date === 'string') return { date: o.date, salt: o.salt | 0 };
    } catch (e) { /* 就算了 */ }
    return null;
  }
  function saveSeed(st) {
    try { localStorage.setItem(SEED_KEY, JSON.stringify(st)); } catch (e) { /* 就算了 */ }
  }
  /* 基础种子串：开着「每天自动换一批」= 今天日期|手动换的次数（当天内稳定，隔天自动变）；
     关掉 = 每次都随机（刷新即换）。 */
  function baseSeedStr() {
    /* 分享链接带 z= 时固定用链接里的种子串：谁打开、哪天打开都是同一套题 */
    if (cfg.pin) return cfg.pin;
    if (!cfg.daily) return 'rand|' + Date.now() + '|' + Math.floor(Math.random() * 1000000000);
    var today = todayStr(), st = loadSeed();
    if (!st || st.date !== today) { st = { date: today, salt: 0 }; saveSeed(st); }
    return today + '|' + st.salt;
  }
  /* 「换一批」：当天内 +1（明天日期变了自然又是新题） */
  function bumpSalt() {
    var today = todayStr(), st = loadSeed();
    if (!st || st.date !== today) st = { date: today, salt: 0 };
    st.salt = (st.salt || 0) + 1;
    saveSeed(st);
  }

  /* ===== 分享链接 =====
     ?t=ks,fc,tu,bj&c=30&p=2&r=20&z=2026-12-07%7C3
     t 题型（默认全选时也要写，接收方才知道勾了哪些）· c 口算题量（20 省略）
     p 页数（1 省略）· r 范围（10 省略）· z 固定的种子串（有 z 就锁死这一套题）
     和口算练习纸一个路子：地址栏始终同步当前配置，「复制链接」复制 location.href。 */
  function enabledKeys() {
    var out = [];
    SECTIONS.forEach(function (s) { if (cfg.types[s.key]) out.push(s.key); });
    return out;
  }
  function readURL() {
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    if (!q) return;
    if (q.has('r')) {
      var r = parseInt(q.get('r'), 10);
      if (r === 10 || r === 20) cfg.range = r;
    }
    if (q.has('t')) {
      var raw = String(q.get('t') || '').split(',');
      var any = false;
      for (var i = 0; i < SECTIONS.length; i++) if (raw.indexOf(SECTIONS[i].key) >= 0) any = true;
      if (any) {
        var nt = {};
        for (var k in cfg.types) {
          if (Object.prototype.hasOwnProperty.call(cfg.types, k)) nt[k] = raw.indexOf(k) >= 0;
        }
        cfg.types = nt;
      }
    }
    if (q.has('c')) {
      var c = parseInt(q.get('c'), 10);
      if (c >= 5 && c <= 60) cfg.count = c;
    }
    if (q.has('p')) {
      var p = parseInt(q.get('p'), 10);
      if (p >= 1 && p <= 4) cfg.pages = p;
    }
    if (q.has('z')) {
      var z = String(q.get('z') || '');
      if (/^[0-9a-zA-Z.\-|]{1,48}$/.test(z)) cfg.pin = z;
    }
  }
  function writeURL() {
    var parts = ['t=' + enabledKeys().join(',')];
    if (cfg.range !== 10) parts.push('r=' + cfg.range);
    if (cfg.count !== 10) parts.push('c=' + cfg.count);
    if (cfg.pages !== 1) parts.push('p=' + cfg.pages);
    if (cfg.pin) parts.push('z=' + encodeURIComponent(cfg.pin));
    try {
      history.replaceState(null, '', location.pathname + '?' + parts.join('&'));
    } catch (e) {
      /* file:// 下个别浏览器不让改地址栏，忽略即可，工具照常能用 */
    }
  }

  /* ===== 我的素材（用户上传的图片，给「看图列式」当计数对象） =====
     全部存本机 localStorage（键 kt.mathpaper.assets），不上传、不联网。
     上传后统一压成最长边 160px 的 JPEG 小图；data URI 总字符数封顶约
     ASSET_MAX_TOTAL（≈2~3MB，保护 localStorage 配额），超了拒绝新增。 */
  var ASSET_KEY = 'kt.mathpaper.assets';
  var ASSET_MAX_EDGE = 160;               /* px：压缩后最长边 */
  var ASSET_MAX_TOTAL = 2800000;          /* data URI 总字符数上限（配额保护） */
  var ASSET_MAX_FILE = 30 * 1024 * 1024;  /* 单张原图超 30MB 直接拒（解码太重） */
  var assets = [];                        /* [{ id, name, data }] */
  var assetSeq = 0;

  function assetMsg(text) {
    var n = $('assetMsg');
    if (n) n.textContent = text || '';
  }
  function assetsTotal() {
    var t = 0;
    for (var i = 0; i < assets.length; i++) t += assets[i].data.length;
    return t;
  }
  function loadAssets() {
    assets = [];
    try {
      var o = JSON.parse(localStorage.getItem(ASSET_KEY));
      if (Array.isArray(o)) {
        for (var i = 0; i < o.length; i++) {
          var it = o[i];
          if (it && typeof it.data === 'string' && it.data.indexOf('data:image/') === 0) {
            assets.push({
              id: typeof it.id === 'string' && it.id ? it.id : ('a' + i),
              name: typeof it.name === 'string' && it.name ? it.name.slice(0, 20) : ('素材' + (i + 1)),
              data: it.data
            });
          }
        }
      }
    } catch (e) { assets = []; }
  }
  function saveAssets() {
    try {
      localStorage.setItem(ASSET_KEY, JSON.stringify(assets));
      return true;
    } catch (e) { return false; }
  }
  function assetById(id) {
    for (var i = 0; i < assets.length; i++) if (assets[i].id === id) return assets[i];
    return null;
  }

  /* 压缩单张：FileReader → Image → canvas 缩到最长边 ≤160px → JPEG data URI。
     非图片 / 读不出 / 超大都走 cb(errText) 拒绝。 */
  function compressFile(file, cb) {
    if (!file) return cb('没有文件。');
    if (!/^image\//.test(file.type || '')) return cb('「' + (file.name || '这个文件') + '」不是图片，已跳过。');
    if (file.size > ASSET_MAX_FILE) return cb('「' + file.name + '」超过 30MB，已跳过。');
    var fr = new FileReader();
    fr.onerror = function () { cb('「' + file.name + '」读取失败。'); };
    fr.onload = function () {
      var img = new Image();
      img.onerror = function () { cb('「' + file.name + '」不是能识别的图片。'); };
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
          if (!w || !h) return cb('「' + file.name + '」尺寸不对。');
          var scale = Math.min(1, ASSET_MAX_EDGE / Math.max(w, h));
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(w * scale));
          cv.height = Math.max(1, Math.round(h * scale));
          var cx = cv.getContext('2d');
          cx.fillStyle = '#fff'; /* JPEG 没有透明通道，先垫白底 */
          cx.fillRect(0, 0, cv.width, cv.height);
          cx.drawImage(img, 0, 0, cv.width, cv.height);
          var data = cv.toDataURL('image/jpeg', 0.72);
          if (data.indexOf('data:image/') !== 0) return cb('「' + file.name + '」压缩失败。');
          cb(null, {
            id: 'a' + Date.now().toString(36) + '-' + (++assetSeq),
            name: (file.name || '素材').replace(/\.[^.]+$/, '').slice(0, 20) || '素材',
            data: data
          });
        } catch (e) { cb('「' + file.name + '」处理失败。'); }
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* 添加多张：逐张压缩；总量超配额就拒绝新增并提示；保存失败回滚 */
  function addAssets(files) {
    if (!files || !files.length) return;
    var list = [], i;
    for (i = 0; i < files.length; i++) list.push(files[i]);
    var before = assets.slice();
    var added = 0, rejected = 0, msgs = [];
    function finish() {
      if (rejected) msgs.push('有 ' + rejected + ' 张没加上：素材太多，请删一些再加。');
      if (!added) { assetMsg(msgs.join(' ')); return; }
      if (!saveAssets()) {
        assets = before; saveAssets();
        renderAssetList(); syncUseAssets();
        assetMsg('浏览器存储满了，这次没存上，请删一些素材再试。');
        return;
      }
      renderAssetList(); syncUseAssets();
      assetMsg('已添加 ' + added + ' 张素材。' + (msgs.length ? ' ' + msgs.join(' ') : ''));
    }
    (function next() {
      if (!list.length) return finish();
      var f = list.shift();
      compressFile(f, function (err, item) {
        if (err) { msgs.push(err); return next(); }
        if (assetsTotal() + item.data.length > ASSET_MAX_TOTAL) {
          rejected++; /* 只记数，最后汇总成一句提示，不刷屏 */
          return next();
        }
        assets.push(item); added++;
        next();
      });
    })();
  }

  function deleteAsset(id) {
    var out = [];
    for (var i = 0; i < assets.length; i++) if (assets[i].id !== id) out.push(assets[i]);
    assets = out;
    saveAssets();
    if (cfg.useAssets && !assets.length) { cfg.useAssets = false; saveCfg(); }
    renderAssetList(); syncUseAssets(); render();
    assetMsg('已删除。');
  }

  function renameAsset(id) {
    var a = assetById(id);
    if (!a) return;
    var v = window.prompt('给这个素材改个名字：', a.name);
    if (v == null) return;
    v = String(v).replace(/^\s+|\s+$/g, '').slice(0, 20);
    if (!v) return;
    a.name = v;
    saveAssets(); renderAssetList();
  }

  function renderAssetList() {
    var host = $('assetList');
    if (!host) return;
    host.innerHTML = '';
    assets.forEach(function (a) {
      var item = mk('div', 'assetitem');
      var thumb = mk('div', 'athumb');
      var im = document.createElement('img');
      im.src = a.data;
      im.alt = a.name;
      thumb.appendChild(im);
      var del = mk('button', 'adel', '×');
      del.type = 'button';
      del.title = '删除这个素材';
      del.setAttribute('aria-label', '删除' + a.name);
      del.addEventListener('click', function () { deleteAsset(a.id); });
      thumb.appendChild(del);
      item.appendChild(thumb);
      var nm = mk('span', 'aname', a.name);
      nm.title = '点一下可改名';
      nm.addEventListener('click', function () { renameAsset(a.id); });
      item.appendChild(nm);
      host.appendChild(item);
    });
  }

  /* 「用我的素材出题」开关状态：没素材时置灰 + 提示先添加 */
  function syncUseAssets() {
    var box = $('optUseAssets');
    if (!box) return;
    var has = assets.length > 0;
    if (!has && cfg.useAssets) { cfg.useAssets = false; saveCfg(); }
    box.disabled = !has;
    box.checked = cfg.useAssets && has;
    var lab = box.parentNode;
    if (lab && lab.classList) {
      if (has) lab.classList.remove('dimmed'); else lab.classList.add('dimmed');
    }
    var hint = $('assetUseHint');
    if (hint) hint.hidden = has;
  }

  /* ===== 拼音（照 exam/app.js 的做法：ruby 标在汉字上方；查不到就跳过该字） ===== */
  function pyOf(ch) {
    var P = window.PINYIN;
    if (!P) return '';
    var v = P[ch];
    return Array.isArray(v) ? (v[0] || '') : (v || '');
  }
  function appendZh(parent, text) {
    String(text == null ? '' : text).split('').forEach(function (ch) {
      if (!/[\u4e00-\u9fa5]/.test(ch)) { parent.appendChild(document.createTextNode(ch)); return; }
      var py = cfg.pinyin ? pyOf(ch) : '';
      if (!py) { parent.appendChild(document.createTextNode(ch)); return; }
      var r = document.createElement('ruby');
      r.appendChild(document.createTextNode(ch));
      var rt = document.createElement('rt');
      rt.textContent = py;
      r.appendChild(rt);
      parent.appendChild(r);
    });
    return parent;
  }

  /* ===== 小工具 ===== */
  function mk(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var FIG = window.EXAM_FIGURES || null;

  /* figures.js 不在时兜底：画一排实心圆点（减法把最后几个打叉） */
  function fallbackFig(kind, rows, opts) {
    opts = opts || {};
    var size = opts.size || 6, gap = opts.gap || 2, pad = 0.6;
    if (typeof rows === 'number') rows = [rows];
    var list = [], i, r;
    for (i = 0; i < rows.length; i++) {
      r = rows[i];
      if (typeof r === 'number') list.push({ count: r, cross: 0 });
      else list.push({ count: Math.max(0, Math.floor(r.count || 0)), cross: Math.max(0, Math.floor(r.cross || 0)) });
    }
    var maxN = 0;
    for (i = 0; i < list.length; i++) if (list[i].count > maxN) maxN = list[i].count;
    var w = pad * 2 + maxN * size + Math.max(0, maxN - 1) * gap;
    var h = pad * 2 + list.length * size + Math.max(0, list.length - 1) * 1;
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + 'mm" height="' + h + 'mm" viewBox="0 0 ' + w + ' ' + h + '">');
    s.push('<g stroke="#111" stroke-width="0.5" fill="none">');
    var x, y, j;
    for (i = 0; i < list.length; i++) {
      x = pad; y = pad + i * (size + 1);
      for (j = 0; j < list[i].count; j++) {
        s.push('<circle cx="' + (x + size / 2) + '" cy="' + (y + size / 2) + '" r="' + (size / 2 - 0.6) + '"/>');
        if (list[i].cross > 0 && j >= list[i].count - list[i].cross) {
          s.push('<path stroke-width="0.6" d="M' + (x + 1.4) + ' ' + (y + 1.4) + 'L' + (x + size - 1.4) + ' ' + (y + size - 1.4) +
                 'M' + (x + size - 1.4) + ' ' + (y + 1.4) + 'L' + (x + 1.4) + ' ' + (y + size - 1.4) + '"/>');
        }
        x += size + gap;
      }
    }
    s.push('</g></svg>');
    return s.join('');
  }
  function figSVG(icon, rows, opts) {
    if (FIG && FIG.figure) return FIG.figure(icon, rows, opts);
    return fallbackFig(icon, rows, opts);
  }
  function iconList() {
    return (FIG && FIG.ICONS && FIG.ICONS.length) ? FIG.ICONS : ['apple', 'ball', 'star', 'flower'];
  }

  /* ===== 出题 ===== */

  /* 1. 口算：范围内加减，结果非负、不越界，尽量不重复 */
  function genKousuan(n, max) {
    var out = [], seen = {}, guard = 0;
    while (out.length < n && guard++ < n * 80) {
      var add = rand() < 0.5, a, b;
      if (add) { a = ri(1, max); b = ri(0, max - a); }
      else { a = ri(1, max); b = ri(0, a); }
      var key = a + (add ? '+' : '-') + b;
      if (seen[key]) continue;
      seen[key] = 1;
      out.push({ a: a, op: add ? '+' : '-', b: b, ans: add ? a + b : a - b });
    }
    return out;
  }

  /* 2. 数的分解：5 组，第 1 组是样子（两个数都给），其余空一个 */
  function genDecom(max) {
    var out = [], seen = {}, guard = 0;
    while (out.length < 5 && guard++ < 300) {
      var n = ri(2, max);
      var a = ri(1, n - 1);
      var key = n + ':' + a;
      if (seen[key]) continue;
      seen[key] = 1;
      out.push({ n: n, a: a, b: n - a, example: out.length === 0 });
    }
    return out;
  }

  /* 3. 看图列式：3 小题，保证一加一减，第三题随机。
     开着「用我的素材出题」且有素材时，约 3/4 的小题用上传的素材图当计数对象，
     其余仍用内置图标（混用，孩子熟悉的东西 + 常见图标都有）。 */
  function genPicture(max) {
    var kinds = ['add', 'sub', rand() < 0.5 ? 'add' : 'sub'];
    shuffle(kinds);
    var icons = iconList();
    var useA = cfg.useAssets && assets.length > 0;
    var out = [];
    for (var i = 0; i < kinds.length; i++) {
      var icon = icons[(i + ri(0, icons.length - 1)) % icons.length];
      var assetId = null;
      if (useA && rand() < 0.75) assetId = pick(assets).id;
      if (kinds[i] === 'add') {
        var a = ri(1, Math.min(12, max - 1));
        var b = ri(1, Math.min(12, max - a));
        out.push({
          kind: 'add', icon: icon, asset: assetId, a: a, b: b,
          caption: '一共有多少个？',
          expr: a + ' + ' + b, ans: a + b
        });
      } else {
        var n = ri(2, max);
        var k = ri(1, n - 1);
        out.push({
          kind: 'sub', icon: icon, asset: assetId, n: n, k: k,
          caption: '还剩几个？',
          expr: n + ' - ' + k, ans: n - k
        });
      }
    }
    return out;
  }

  /* 4. 比大小：4 列 × 2 行，左边算式或数，右边算式或数，○ 空着 */
  function genCompare(max) {
    var out = [], seen = {}, guard = 0;
    while (out.length < 8 && guard++ < 400) {
      var item, lval, rval;
      if (rand() < 0.5) {
        /* a + b ○ c */
        var a = ri(0, max - 1), b = ri(1, max - a);
        lval = a + b;
        var c = clamp(lval + pick([-2, -1, 0, 1, 2]), 0, max);
        rval = c;
        item = { left: a + ' + ' + b, right: String(c) };
      } else {
        /* a ○ b - c */
        var b2 = ri(1, max), c2 = ri(0, b2);
        rval = b2 - c2;
        var a2 = clamp(rval + pick([-2, -1, 0, 1, 2]), 0, max);
        lval = a2;
        item = { left: String(a2), right: b2 + ' - ' + c2 };
      }
      if (lval === 0 && rval === 0) continue;
      var key = item.left + '|' + item.right;
      if (seen[key]) continue;
      seen[key] = 1;
      item.lval = lval; item.rval = rval;
      item.sign = lval > rval ? '>' : (lval < rval ? '<' : '=');
      out.push(item);
    }
    return out;
  }

  /* 5. 思维题：符号等式，只出 1 小题（□ 里填数），题型随机 */
  function genThink(max) {
    var out = [];
    {
      var f = pick(['a', 'b1', 'b2']);
      if (f === 'a') {
        /* a + b = c + □ */
        var s = ri(3, max);
        var a = ri(1, s - 1), b = s - a;
        var c = ri(1, s - 1), x = s - c;
        out.push({
          segs: [{ t: a + ' + ' + b + ' = ' + c + ' + ' }, { box: true }],
          ans: x, done: a + ' + ' + b + ' = ' + c + ' + ' + x
        });
      } else if (f === 'b1') {
        /* □ + b = c */
        var c2 = ri(3, max), b1 = ri(1, c2 - 1), x1 = c2 - b1;
        out.push({
          segs: [{ box: true }, { t: ' + ' + b1 + ' = ' + c2 }],
          ans: x1, done: x1 + ' + ' + b1 + ' = ' + c2
        });
      } else {
        /* □ - b = c */
        var t = ri(3, max), b2 = ri(1, t - 1), c3 = t - b2;
        out.push({
          segs: [{ box: true }, { t: ' - ' + b2 + ' = ' + c3 }],
          ans: t, done: t + ' - ' + b2 + ' = ' + c3
        });
      }
    }
    return out;
  }

  /* 6. 难版思维题（等差填数）：把范围内的数分成 5 对差相等的减法，使连等式成立。
     范围 10：1~10 全部用完（每个数恰好用一次）；范围 20：从 1~20 里挑 10 个数。
     方法：按随机顺序试差值 d，对每个 d 用回溯找 5 对不重复的数（差都等于 d）。
     d=1（相邻配对）和 d=5（10 以内：1-6、2-7、3-8、4-9、5-10）必然有解，
     所以一定构造得出有解实例；找不到就往下一个 d 试。 */
  function findPairs(d, max, need, useAll) {
    var avail = {}, i;
    for (i = 1; i <= max; i++) avail[i] = true;
    function remaining() { var c = 0; for (var k = 1; k <= max; k++) if (avail[k]) c++; return c; }
    var pairs = [];
    function rec() {
      var left = need - pairs.length;
      if (left === 0) return useAll ? remaining() === 0 : true;
      if (remaining() < left * 2) return false;
      var x = 0;
      for (i = 1; i <= max; i++) if (avail[i]) { x = i; break; }
      if (!x) return false;
      var opts = [];
      if (x + d <= max && avail[x + d]) opts.push(x + d);
      if (x - d >= 1 && avail[x - d]) opts.push(x - d);
      shuffle(opts);
      for (var j = 0; j < opts.length; j++) {
        var p = opts[j];
        avail[x] = false; avail[p] = false;
        pairs.push(x > p ? [x, p] : [p, x]);
        if (rec()) return true;
        pairs.pop(); avail[x] = true; avail[p] = true;
      }
      return false;
    }
    return rec() ? pairs : null;
  }

  function genChain(max) {
    var ds = [], d;
    for (d = 1; d < max; d++) ds.push(d);
    shuffle(ds);
    var pairs = null;
    for (var t = 0; t < ds.length && !pairs; t++) pairs = findPairs(ds[t], max, 5, max === 10);
    if (!pairs) { /* 理论上到不了：d=1 必成功；兜底用相邻配对 */
      pairs = [];
      for (d = 1; d <= 9; d++) pairs.push([d + 1, d]);
    }
    shuffle(pairs);
    var done = pairs.map(function (pr) { return pr[0] + '-' + pr[1]; }).join('=');
    return {
      title: max === 10
        ? '把 1~10 填进下面的□里，每个数只能用一次，使等式成立。'
        : '从 1~20 中挑出 10 个数填进下面的□里，每个数只能用一次，使等式成立。',
      done: done
    };
  }

  /* 6a2. 思维空间题库扩容（浅奥数）：排队问题 / 等量代换 / 数线段 / 付法枚举。
     都是填空式：题干带拼音、答案填 □；数值是小整数，一年级能读懂题面。 */
  function genQueue(max) {
    var a = ri(2, 6), b = ri(2, 6);
    if (a + b - 1 > max) b = max - a + 1;
    var tot = a + b - 1;
    if (rand() < 0.5) {
      return {
        kind: 'queue',
        pre: '小明从前数是第 ' + a + '，从后数是第 ' + b + '，这一队一共多少人？',
        post: '人。',
        ansText: a + ' + ' + b + ' - 1 = ' + tot + ' 人。（小明被数了两遍，要减 1 个）'
      };
    }
    return {
      kind: 'queue',
      pre: '这一队一共 ' + tot + ' 人，小明从前数是第 ' + a + '，他从后数是第几？',
      post: '个。',
      ansText: tot + ' - ' + a + ' + 1 = ' + b + ' 个。（他后面还有 ' + (tot - a) + ' 人，加上小明自己）'
    };
  }

  function genSwap(max) {
    var k = ri(2, 4);
    var unit = pick(['菠萝', '面包', '饼干']);
    var big = pick(['西瓜', '蛋糕']);
    if (rand() < 0.5) {
      var m = ri(2, Math.max(2, Math.floor(max / k)));
      return {
        kind: 'swap',
        pre: '1 个' + big + '换 ' + k + ' 个' + unit + '，' + m + ' 个' + big + '换几个' + unit + '？',
        post: '个' + unit + '。',
        ansText: '每个' + big + '换 ' + k + ' 个' + unit + '，' + m + ' 个' + big + '就是 ' + (m * k) + ' 个' + unit + '。'
      };
    }
    return {
      kind: 'swap',
      pre: '1 个' + big + '换 ' + k + ' 个' + unit + '，1 个' + big + '加 1 个' + unit + '等于几个' + unit + '？',
      post: '个' + unit + '。',
      ansText: k + ' + 1 = ' + (k + 1) + ' 个' + unit + '。（把 1 个' + big + '换成 ' + k + ' 个' + unit + '再算）'
    };
  }

  function genSegs(max) {
    var n = pick([3, 4, 4, 5]);
    var segs = n * (n - 1) / 2;
    var w = 150, h = 22, y = 11, i;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h +
      '" width="' + (w * 0.24).toFixed(1) + 'mm" height="' + (h * 0.24).toFixed(1) + 'mm">';
    s += '<line x1="6" y1="' + y + '" x2="' + (w - 6) + '" y2="' + y +
      '" stroke="#111" stroke-width="1.4"/>';
    for (i = 0; i < n; i++) {
      s += '<circle cx="' + (6 + (w - 12) * i / (n - 1)).toFixed(1) + '" cy="' + y +
        '" r="2.8" fill="#111"/>';
    }
    s += '</svg>';
    var parts = [];
    for (i = n - 1; i >= 1; i--) parts.push(i);
    return {
      kind: 'segs',
      q: '下面图里一共有几条线段？',
      svg: s,
      ansText: parts.join(' + ') + ' = ' + segs + ' 条。（一段一段数：最长的 ' + (n - 1) + ' 条，再数次长的，加起来）'
    };
  }

  function genPay(max) {
    var p = ri(6, max);
    var ways = Math.floor(p / 5) + 1;
    var list = [], k, i;
    for (k = 0; k < ways; k++) {
      list.push(k + ' 张 5 元、' + (p - 5 * k) + ' 张 1 元');
    }
    var shown = ways > 3 ? list.slice(0, 3).join('；') + '；等' : list.join('；');
    return {
      kind: 'pay',
      pre: '买一个 ' + p + ' 元的玩具飞机，只用 5 元和 1 元的纸币付，有几种付法？',
      post: '种。',
      ansText: ways + ' 种：' + shown + '。（5 元的张数从 0 试到最多）'
    };
  }

  /* 思维空间出题入口：六选一（符号等式 / 等差填数 / 排队 / 等量代换 / 数线段 / 付法枚举） */
  function makeThink(max) {
    var k = pick(['sym', 'seq', 'queue', 'swap', 'segs', 'pay']);
    if (k === 'sym') {
      var items = genThink(max);
      return { kind: 'sym', items: items, ansText: items.map(function (it) { return it.done; }).join('；') };
    }
    if (k === 'seq') {
      var ch = genChain(max);
      return { kind: 'seq', ch: ch, ansText: '填法：' + ch.done };
    }
    if (k === 'queue') return genQueue(max);
    if (k === 'swap') return genSwap(max);
    if (k === 'segs') return genSegs(max);
    return genPay(max);
  }

  /* 6b. 连加连减 / 加减混合：8 题，四种形态；中间量和结果都落在 0~max，不出负数 */
  function genLian(max) {
    var out = [], seen = {}, guard = 0;
    var forms = ['abc', 'bbc', 'asc', 'bsc'];
    while (out.length < 8 && guard++ < 600) {
      var f = pick(forms), a, b, c, expr, ans;
      if (f === 'abc') {                 /* a + b + c，和不超过 max */
        a = ri(1, max); b = ri(1, max - a); c = ri(1, max - a - b);
        expr = a + ' + ' + b + ' + ' + c; ans = a + b + c;
      } else if (f === 'bbc') {          /* a - b - c，够减 */
        a = ri(2, max); b = ri(1, a - 1); c = ri(1, a - b);
        expr = a + ' - ' + b + ' - ' + c; ans = a - b - c;
      } else if (f === 'asc') {          /* a + b - c，差不为负 */
        a = ri(1, max); b = ri(1, max - a); c = ri(0, a + b);
        expr = a + ' + ' + b + ' - ' + c; ans = a + b - c;
      } else {                           /* a - b + c，和不超界 */
        a = ri(1, max); b = ri(1, a); c = ri(0, max - (a - b));
        expr = a + ' - ' + b + ' + ' + c; ans = a - b + c;
      }
      if (ans < 0 || ans > max) continue;
      if (seen[expr]) continue;
      seen[expr] = 1;
      out.push({ expr: expr, ans: ans });
    }
    return out;
  }

  /* 6c. 按规律填数：2 行，每行 6 格、空 1~2 格；步长受范围限制（5 步长之内放得下 6 格） */
  function genGuilv(max) {
    var cand = max >= 20 ? [1, 2, 3, 4] : [1, 2];
    var out = [];
    for (var r = 0; r < 2; r++) {
      var s = pick(cand), dir = rand() < 0.5 ? 1 : -1, x, seq = [], i;
      if (dir === 1) x = ri(0, max - 5 * s);
      else x = ri(5 * s, max);
      for (i = 0; i < 6; i++) seq.push(dir === 1 ? x + i * s : x - i * s);
      /* 空位：随机 1~2 格（含首尾），不重复 */
      var idx = [0, 1, 2, 3, 4, 5];
      shuffle(idx);
      var blanks = idx.slice(0, ri(1, 2)).sort(function (p, q) { return p - q; });
      out.push({ seq: seq, blanks: blanks, step: dir * s });
    }
    return out;
  }

  /* 6d. 相邻的数：8 组（（ ）n（ ）），n 取 2~max-1，两边邻居都在范围内、不重复 */
  function genLinju(max) {
    var out = [], used = {}, guard = 0;
    while (out.length < 8 && guard++ < 200) {
      var n = ri(2, max - 1);
      if (used[n]) continue;
      used[n] = 1;
      out.push({ n: n, before: n - 1, after: n + 1 });
    }
    return out;
  }

  /* ===== 版面部件 ===== */

  var SECTIONS = [
    { key: 'ks', basic: true, title: '细心算一算。' },
    { key: 'fc', basic: true, title: '照样子，填一填。' },
    { key: 'tu', basic: true, title: '看图列式计算。' },
    { key: 'bj', basic: true, title: '在○里填上「>」「<」或「=」。' },
    { key: 'lh', basic: true, title: '连加、连减和加减混合。' },
    { key: 'gl', basic: true, title: '按规律填数。' },
    { key: 'll', basic: true, title: '填出相邻的数。' },
    { key: 'sw', basic: false, title: '想一想，填一填。' }
  ];

  function buildHead() {
    var head = mk('div', 'phead');
    var h1 = mk('h1');
    appendZh(h1, '数学练习纸');
    head.appendChild(h1);
    var meta = mk('div', 'pmeta');
    var s1 = mk('span'); appendZh(s1, '姓名：'); s1.appendChild(mk('i')); meta.appendChild(s1);
    var s2 = mk('span'); appendZh(s2, '日期：'); s2.appendChild(mk('i')); meta.appendChild(s2);
    head.appendChild(meta);
    return head;
  }

  function buildBanner(title, cls) {
    var sec = mk('div', 'sec' + (cls ? ' ' + cls : ''));
    appendZh(sec, title);
    return sec;
  }

  function qHead(no, title) {
    var qt = mk('div', 'qt');
    qt.appendChild(mk('span', 'no', no + '.'));
    appendZh(qt, title);
    return qt;
  }

  function bondSVG(n, a, bText) {
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 50" role="img" aria-label="' + n + '的分解图">');
    s.push('<g stroke="#111" stroke-width="0.7" fill="#fff">');
    s.push('<line x1="36" y1="13" x2="13" y2="38"/><line x1="36" y1="13" x2="59" y2="38"/>');
    s.push('<circle cx="36" cy="13" r="11"/><circle cx="13" cy="38" r="11"/><circle cx="59" cy="38" r="11"/>');
    s.push('</g>');
    s.push('<g fill="#111" font-family="Times New Roman,serif" font-size="13" text-anchor="middle">');
    s.push('<text x="36" y="17.5">' + n + '</text>');
    s.push('<text x="13" y="42.5">' + a + '</text>');
    if (bText !== '') s.push('<text x="59" y="42.5">' + bText + '</text>');
    s.push('</g></svg>');
    return s.join('');
  }

  function exprBoxes() {
    /* □ ○ □ = □：方框填数，圆圈填 + 或 - */
    var row = mk('div', 'exprrow');
    row.appendChild(mk('span', 'bx'));
    row.appendChild(mk('span', 'oc'));
    row.appendChild(mk('span', 'bx'));
    row.appendChild(mk('span', null, '='));
    row.appendChild(mk('span', 'bx'));
    return row;
  }

  /* ===== 各大题 ===== */

  function bodyKousuan(q, data) {
    var rows = Math.ceil(data.length / 5);
    var h = rows <= 4 ? 7.6 : rows <= 6 ? 6.8 : rows <= 8 ? 6 : 5.4;
    q.style.setProperty('--ksrow-h', h + 'mm');
    q.style.setProperty('--ksrow-gap', (rows <= 4 ? 2.2 : rows <= 8 ? 1.6 : 1.2) + 'mm');
    var grid = mk('div', 'kgrid');
    data.forEach(function (it) {
      var cell = mk('div', 'kcell');
      cell.appendChild(mk('span', null, it.a + ' ' + it.op + ' ' + it.b + ' ='));
      cell.appendChild(mk('span', 'al'));
      grid.appendChild(cell);
    });
    q.appendChild(grid);
  }

  function bodyDecom(q, data) {
    var row = mk('div', 'bondrow');
    data.forEach(function (it) {
      var bond = mk('div', 'bond');
      var fig = mk('div');
      /* 样子那组两个数都给；其余右边空着让孩子写 */
      fig.innerHTML = bondSVG(it.n, it.a, it.example ? it.b : '');
      bond.appendChild(fig);
      if (it.example) {
        var tag = mk('span', 'btag');
        appendZh(tag, '例');
        bond.appendChild(tag);
      }
      row.appendChild(bond);
    });
    q.appendChild(row);
  }

  /* 一组素材图：数一数共 count 个，最后 cross 个打叉（减法题） */
  function assetFig(asset, count, cross) {
    var fig = mk('span', 'fig');
    /* 图多了就缩小一点：既保证一行放得下（页内容宽约 188mm），
       也不把整页挤爆（比内置图标 5.8mm 大一圈，纸上更醒目） */
    var sz = count <= 10 ? 8 : count <= 13 ? 7 : count <= 17 ? 6 : 5.2;
    for (var j = 0; j < count; j++) {
      var wrap = mk('span', 'pitem' + (cross > 0 && j >= count - cross ? ' crossed' : ''));
      var im = document.createElement('img');
      im.src = asset.data;
      im.alt = asset.name;
      im.style.width = sz + 'mm';
      im.style.height = sz + 'mm';
      wrap.appendChild(im);
      fig.appendChild(wrap);
    }
    return fig;
  }

  function bodyPicture(q, data) {
    var opts = { size: cfg.range === 10 ? 5.8 : 5.2, gap: 1.8, stroke: 0.5 };
    data.forEach(function (it, i) {
      var line = mk('div', 'picq');
      line.appendChild(mk('span', 'pno', '(' + (i + 1) + ')'));
      var body = mk('div', 'picbody');
      var figrow = mk('div', 'figrow');
      var asset = it.asset ? assetById(it.asset) : null;
      if (asset) {
        if (it.kind === 'add') {
          figrow.appendChild(assetFig(asset, it.a, 0));
          figrow.appendChild(assetFig(asset, it.b, 0));
        } else {
          figrow.appendChild(assetFig(asset, it.n, it.k));
        }
      } else if (it.kind === 'add') {
        var g1 = mk('span'); g1.innerHTML = figSVG(it.icon, [it.a], opts);
        var g2 = mk('span'); g2.innerHTML = figSVG(it.icon, [it.b], opts);
        figrow.appendChild(g1); figrow.appendChild(g2);
      } else {
        var g3 = mk('span'); g3.innerHTML = figSVG(it.icon, [{ count: it.n, cross: it.k }], opts);
        figrow.appendChild(g3);
      }
      body.appendChild(figrow);
      var cap = mk('div', 'piccap');
      appendZh(cap, it.caption);
      body.appendChild(cap);
      body.appendChild(exprBoxes());
      line.appendChild(body);
      q.appendChild(line);
    });
  }

  function bodyCompare(q, data) {
    var grid = mk('div', 'cgrid');
    data.forEach(function (it) {
      var cell = mk('div', 'ccell');
      cell.appendChild(mk('span', null, it.left));
      cell.appendChild(mk('span', 'oc'));
      cell.appendChild(mk('span', null, it.right));
      grid.appendChild(cell);
    });
    q.appendChild(grid);
  }

  function bodyThink(q, d) {
    if (d.kind === 'seq') { bodyChain(q, d.ch); return; }
    if (d.kind === 'segs') {
      var wrap = mk('div', 'chainq');
      var ins = mk('div', 'chainins');
      appendZh(ins, d.q);
      wrap.appendChild(ins);
      var fig = mk('div', 'segsfig');
      fig.innerHTML = d.svg;
      wrap.appendChild(fig);
      var ans = mk('div', 'qline');
      appendZh(ans, '一共');
      ans.appendChild(mk('span', 'bx'));
      appendZh(ans, '条线段。');
      wrap.appendChild(ans);
      q.appendChild(wrap);
      return;
    }
    if (d.kind === 'sym') {
      d.items.forEach(function (it) {
        var line = mk('div', 'tline');
        it.segs.forEach(function (sg) {
          if (sg.box) line.appendChild(mk('span', 'bx'));
          else line.appendChild(mk('span', null, sg.t));
        });
        q.appendChild(line);
      });
      return;
    }
    /* queue / swap / pay：带拼音题干 + 填 box + 单位词，一行排不下自动换行 */
    var line = mk('div', 'qline');
    appendZh(line, d.pre);
    line.appendChild(mk('span', 'bx'));
    appendZh(line, d.post);
    q.appendChild(line);
  }

  /* 难版思维题：题干（带拼音）+ 一排 □-□=□-□=… 的填数模板 */
  function bodyChain(q, ch) {
    var wrap = mk('div', 'chainq');
    var ins = mk('div', 'chainins');
    appendZh(ins, ch.title);
    wrap.appendChild(ins);
    var row = mk('div', 'chainrow');
    for (var i = 0; i < 5; i++) {
      row.appendChild(mk('span', 'bx'));
      row.appendChild(mk('span', null, '-'));
      row.appendChild(mk('span', 'bx'));
      if (i < 4) row.appendChild(mk('span', null, '='));
    }
    wrap.appendChild(row);
    q.appendChild(wrap);
  }

  /* 6b 连加连减 / 加减混合：4 列一排，格子比口算宽一点 */
  function bodyLian(q, data) {
    var grid = mk('div', 'kgrid k4');
    grid.style.setProperty('--ksrow-h', (data.length <= 12 ? 7.6 : 6.6) + 'mm');
    data.forEach(function (it) {
      var cell = mk('div', 'kcell');
      cell.appendChild(mk('span', null, it.expr + ' ='));
      cell.appendChild(mk('span', 'al'));
      grid.appendChild(cell);
    });
    q.appendChild(grid);
  }

  /* 6c 按规律填数：一行一串，空里画方框。逗号跟在「前一格后面」写进后一格开头，
     这样空格后面也有逗号（3，4，□，6，7，8），且逗号不另占 flex 间距 */
  function bodyGuilv(q, data) {
    data.forEach(function (it) {
      var blank = {};
      it.blanks.forEach(function (bi) { blank[bi] = 1; });
      var row = mk('div', 'seqrow');
      it.seq.forEach(function (v, i) {
        var pre = i > 0 ? '，' : '';
        if (blank[i]) {
          var w = mk('span', 'seqcell');
          if (pre) w.appendChild(document.createTextNode(pre));
          w.appendChild(mk('span', 'bx'));
          row.appendChild(w);
        } else {
          row.appendChild(mk('span', null, pre + String(v)));
        }
      });
      q.appendChild(row);
    });
  }

  /* 6d 相邻的数：一行 4 组（ ）n（ ），括号里留空 */
  function bodyLinju(q, data) {
    for (var r = 0; r < data.length; r += 4) {
      var row = mk('div', 'nbrrow');
      data.slice(r, r + 4).forEach(function (it) {
        var g = mk('span', 'nbrg');
        g.appendChild(mk('span', null, '（　）'));
        g.appendChild(mk('span', null, String(it.n)));
        g.appendChild(mk('span', null, '（　）'));
        row.appendChild(g);
      });
      q.appendChild(row);
    }
  }

  var BODIES = {
    ks: bodyKousuan, fc: bodyDecom, tu: bodyPicture, bj: bodyCompare,
    lh: bodyLian, gl: bodyGuilv, ll: bodyLinju, sw: bodyThink
  };

  /* ===== 答案页（覆盖所有练习页，按「第X页 · 题号」标注） ===== */

  function aSec(no, title, prefix) {
    var sec = mk('div', 'asec');
    var h2 = mk('h2');
    if (prefix) appendZh(h2, prefix);
    h2.appendChild(mk('span', null, no + '. '));
    appendZh(h2, title);
    sec.appendChild(h2);
    return sec;
  }

  function buildAnswerPage(papers, nums, pageMap) {
    var page = mk('div', 'page apage');
    var h1 = mk('h1');
    appendZh(h1, '答案（家长看）');
    page.appendChild(h1);
    var multi = papers.length > 1;
    /* 多页练习 → 答案双栏紧凑排（1~4 页都能收进一张 A4）；单页练习 → 单栏 */
    var cols = mk('div', 'acols');
    if (!multi) cols.classList.add('single');
    page.appendChild(cols);

    papers.forEach(function (paper, pi) {
      /* 续页拆完后一套题可能占几页：标注物理页码区间（第3页 / 第3–4页） */
      var pm = pageMap && pageMap[pi];
      var pg = pm ? (pm.a === pm.b ? String(pm.a) : pm.a + '–' + pm.b) : String(pi + 1);
      var prefix = multi ? '第' + pg + '页 · ' : '';

      if (paper.ks) {
        var s1 = aSec(nums.ks, '细心算一算。', prefix);
        var grid = mk('div', 'kline');
        paper.ks.forEach(function (it) {
          grid.appendChild(mk('p', null, it.a + ' ' + it.op + ' ' + it.b + ' = ' + it.ans));
        });
        s1.appendChild(grid);
        cols.appendChild(s1);
      }
      if (paper.fc) {
        var s2 = aSec(nums.fc, '照样子，填一填。', prefix);
        paper.fc.forEach(function (it) {
          var p = mk('p');
          p.textContent = (it.example ? '例：' : '') + it.n + ' 可以分成 ' + it.a + ' 和 ' + it.b;
          s2.appendChild(p);
        });
        cols.appendChild(s2);
      }
      if (paper.tu) {
        var s3 = aSec(nums.tu, '看图列式计算。', prefix);
        paper.tu.forEach(function (it, i) {
          var p = mk('p');
          p.textContent = '(' + (i + 1) + ') ' + it.expr + ' = ' + it.ans;
          s3.appendChild(p);
        });
        cols.appendChild(s3);
      }
      if (paper.bj) {
        var s4 = aSec(nums.bj, '在○里填上「>」「<」或「=」。', prefix);
        var g4 = mk('div', 'cgrid');
        paper.bj.forEach(function (it) {
          g4.appendChild(mk('p', null, it.left + ' ' + it.sign + ' ' + it.right));
        });
        s4.appendChild(g4);
        cols.appendChild(s4);
      }
      if (paper.lh) {
        var s4b = aSec(nums.lh, '连加、连减和加减混合。', prefix);
        var g4b = mk('div', 'kline');
        paper.lh.forEach(function (it) {
          g4b.appendChild(mk('p', null, it.expr + ' = ' + it.ans));
        });
        s4b.appendChild(g4b);
        cols.appendChild(s4b);
      }
      if (paper.gl) {
        var s4c = aSec(nums.gl, '按规律填数。', prefix);
        paper.gl.forEach(function (it) {
          var p = mk('p');
          var full = it.seq.join('、');
          var miss = it.blanks.map(function (bi) { return it.seq[bi]; }).join('、');
          p.textContent = full + '（空里填 ' + miss + '）';
          s4c.appendChild(p);
        });
        cols.appendChild(s4c);
      }
      if (paper.ll) {
        var s4d = aSec(nums.ll, '填出相邻的数。', prefix);
        paper.ll.forEach(function (it, i) {
          if (i % 4 === 0) {
            var p = mk('p');
            p.appendChild(mk('span', null, '(' + it.before + ')' + it.n + '(' + it.after + ')'));
            s4d.appendChild(p);
          } else {
            var last = s4d.lastChild;
            last.appendChild(document.createTextNode('  (' + it.before + ')' + it.n + '(' + it.after + ')'));
          }
        });
        cols.appendChild(s4d);
      }
      if (paper.sw) {
        var s5 = aSec(nums.sw, '想一想，填一填。', prefix);
        paper.sw.ansText.split('；').forEach(function (t) {
          var p = mk('p');
          p.appendChild(mk('span', 'ans-hl', t));
          s5.appendChild(p);
        });
        cols.appendChild(s5);
      }
    });
    return page;
  }

  /* ===== 总渲染 ===== */

  /* 生成一页的题目数据（rand 已按「基础种子 + 页号」设好） */
  function genPaper() {
    var p = {};
    if (cfg.types.ks) p.ks = genKousuan(cfg.count, cfg.range);
    if (cfg.types.fc) p.fc = genDecom(cfg.range);
    if (cfg.types.tu) p.tu = genPicture(cfg.range);
    if (cfg.types.bj) p.bj = genCompare(cfg.range);
    if (cfg.types.lh) p.lh = genLian(cfg.range);
    if (cfg.types.gl) p.gl = genGuilv(cfg.range);
    if (cfg.types.ll) p.ll = genLinju(cfg.range);
    if (cfg.types.sw) {
      /* 思维空间一页只出一道：从浅奥数六题型题库里随机挑一种 */
      p.sw = makeThink(cfg.range);
    }
    return p;
  }

  function render() {
    var host = $('pages');
    host.innerHTML = '';

    /* 每页用「基础种子 + 页号」做种子：每天每页内容确定，页与页之间不同 */
    var base = baseSeedStr();
    var papers = [];
    for (var pi = 0; pi < cfg.pages; pi++) {
      rand = mulberry32(hashStr(base + '#page' + pi));
      papers.push(genPaper());
    }
    rand = Math.random;

    var enabled = SECTIONS.filter(function (s) { return cfg.types[s.key]; });
    var nums = {}, no = 0;
    enabled.forEach(function (s) { no += 1; nums[s.key] = no; });

    var metas = [];   /* 练习页物理顺序：{slot, page}；续页插在来源页后面 */
    papers.forEach(function (paper, i) {
      var page = mk('div', 'page');
      if (cfg.color) page.classList.add('color');
      page.dataset.set = String(i);
      page.appendChild(buildHead());
      page.appendChild(mk('div', 'pageno'));   /* 页码角标：续页拆完后按物理页序统一重排 */

      if (!enabled.length) {
        page.appendChild(mk('p', null, '左侧至少选一种题型，这里就会出题。'));
      } else {
        var basics = enabled.filter(function (s) { return s.basic; });
        var thinks = enabled.filter(function (s) { return !s.basic; });

        if (basics.length) {
          page.appendChild(buildBanner('知识巩固（练基础）', 'sec-a'));
          basics.forEach(function (s) {
            var q = mk('div', 'q');
            q.appendChild(qHead(nums[s.key], s.title));
            BODIES[s.key](q, paper[s.key]);
            page.appendChild(q);
          });
        }
        if (thinks.length) {
          page.appendChild(buildBanner('思维空间（练培优）', 'sec-b'));
          thinks.forEach(function (s) {
            var q = mk('div', 'q');
            q.appendChild(qHead(nums[s.key], s.title));
            if (s.key === 'sw') {
              if (paper.sw) bodyThink(q, paper.sw);
            } else {
              BODIES[s.key](q, paper[s.key]);
            }
            page.appendChild(q);
          });
        }
      }

      var slot = mk('div', 'page-slot');
      var scaler = mk('div', 'scaler');
      scaler.appendChild(page);
      slot.appendChild(scaler);
      host.appendChild(slot);
      metas.push({ slot: slot, page: page });
    });

    /* 一页排不下先自动收紧（最多两档）；还排不下就自动续页：把整道大题搬到续页
       （横幅跟到它最后一题走、不留孤儿横幅），不缩字、不裁题。续页带同款页眉。 */
    var note = $('fitNote');
    note.textContent = '';
    function isOverflow(p) { return p.scrollHeight > p.clientHeight + 2; }
    function blocksOf(p) { return Array.prototype.slice.call(p.children, 2); }
    function isBanner(el) { return el.classList && el.classList.contains('sec'); }

    metas.forEach(function (m) {
      if (isOverflow(m.page)) m.page.classList.add('squeeze');
      if (isOverflow(m.page)) m.page.classList.add('squeeze2');
    });

    var contMade = [];
    metas.slice().forEach(function (m) {
      var p = m.page;
      if (!isOverflow(p)) return;
      var cp = null, moved = [];
      while (isOverflow(p) && blocksOf(p).length > 1) {
        var kids = blocksOf(p);
        var last = kids[kids.length - 1];
        if (isBanner(last)) break;               /* 安全闸：末块是横幅说明没大题可搬了 */
        if (!cp) {
          cp = mk('div', 'page');
          if (p.classList.contains('color')) cp.classList.add('color');
          cp.appendChild(buildHead());
          cp.appendChild(mk('div', 'pageno'));
          cp.dataset.set = p.dataset.set;
          var cslot = mk('div', 'page-slot');
          var cscaler = mk('div', 'scaler');
          cscaler.appendChild(cp);
          cslot.appendChild(cscaler);
          m.slot.parentNode.insertBefore(cslot, m.slot.nextSibling);
          var cm = { slot: cslot, page: cp };
          contMade.push(cm);
          metas.splice(metas.indexOf(m) + 1, 0, cm);
        }
        p.removeChild(last);
        moved.push(last);
        /* 原页上的横幅若因此一道大题都不剩，跟着搬（它得排在那几题前面） */
        var bl = blocksOf(p), ban = null;
        bl.forEach(function (c) {
          if (isBanner(c)) {
            if (ban) { p.removeChild(ban); moved.push(ban); }
            ban = c;
          } else if (c.classList.contains('q')) { ban = null; }
        });
        if (ban) { p.removeChild(ban); moved.push(ban); }
      }
      /* 搬出顺序是从尾到头，倒着接回去就是原顺序（横幅孤儿也在正确位置） */
      if (cp) {
        for (var mi = moved.length - 1; mi >= 0; mi--) cp.appendChild(moved[mi]);
      }
    });

    /* 页码角标按物理页序重排（续页也算一页） */
    var prac = metas.map(function (m) { return m.page; });
    prac.forEach(function (p, ri) {
      var pn = p.querySelector('.pageno');
      pn.innerHTML = '';
      appendZh(pn, '第' + (ri + 1) + '页 / 共' + prac.length + '页');
    });

    var tight = prac.some(function (p) { return isOverflow(p); });
    if (contMade.length) {
      var nos = contMade.map(function (c) { return prac.indexOf(c.page) + 1; });
      note.textContent = '一页排不下，已自动续到第 ' + nos.join('、') + ' 页（共 ' + prac.length + ' 页）。';
    }
    if (tight) {
      note.textContent += (contMade.length ? '续页上仍排不下：' : '题量偏多，这一页可能排不下了：')
        + '减少口算题量、少勾几种题型，或改成 2 页（每页一套完整题）都会宽松些。';
    }

    if (cfg.answers) {
      /* 答案页「第X页」标注跟续页后的物理页走：一套题占第几页到第几页 */
      var pageMap = papers.map(function (_, pi) {
        var idx = [];
        prac.forEach(function (p, k) { if (p.dataset.set === String(pi)) idx.push(k); });
        return idx.length ? { a: idx[0] + 1, b: idx[idx.length - 1] + 1 } : null;
      });
      var ap = buildAnswerPage(papers, nums, pageMap);
      var slot2 = mk('div', 'page-slot');
      var scaler2 = mk('div', 'scaler');
      scaler2.appendChild(ap);
      slot2.appendChild(scaler2);
      host.appendChild(slot2);
      /* 答案页高度随内容自适应（可能不止一张 A4）：占位高度按内容算，避免压住后面的块 */
      var hmm = (ap.offsetHeight * 25.4 / 96).toFixed(1);
      scaler2.style.height = 'calc(' + hmm + 'mm * var(--s))';
    }
    writeURL();
    fit();
  }

  /* 预览缩放 */
  function fit() {
    var stage = document.querySelector('.stage');
    if (!stage) return;
    var pageW = 210 * 96 / 25.4;
    var avail = stage.clientWidth - 24;
    var s = Math.min(1, avail / pageW);
    document.documentElement.style.setProperty('--s', s.toFixed(3));
  }

  /* ===== 控件绑定 ===== */

  function syncUI() {
    var radios = document.querySelectorAll('input[name="range"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = (radios[i].value === String(cfg.range));
    var boxes = document.querySelectorAll('input[data-type]');
    for (var j = 0; j < boxes.length; j++) boxes[j].checked = !!cfg.types[boxes[j].getAttribute('data-type')];
    $('ksCount').value = String(cfg.count);
    $('optAnswers').checked = cfg.answers;
    $('optPinyin').checked = cfg.pinyin;
    $('optDaily').checked = cfg.daily;
    $('optColor').checked = cfg.color;
    $('pageCount').value = String(cfg.pages);
    syncRegenHint();
    syncUseAssets();
  }

  /* 「换一批」的可发现性提示：跟着「每天自动换一批」开关变措辞 */
  function syncRegenHint() {
    var rh = $('regenHint');
    if (!rh) return;
    if (cfg.pin) {
      rh.textContent = '这个链接固定了一套题，谁打开、哪天打开都是它；点「换一批」解除固定，回到每天自动换。';
      return;
    }
    rh.textContent = cfg.daily
      ? '同一天题目固定，明天自动换新的；想现在换一批，点右上角「换一批」。'
      : '现在每次打开或点「换一批」，都会随机换新一批题目。';
  }

  function bind() {
    var radios = document.querySelectorAll('input[name="range"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].addEventListener('change', function () {
        cfg.range = parseInt(this.value, 10) === 20 ? 20 : 10;
        saveCfg(); render();
      });
    }
    var boxes = document.querySelectorAll('input[data-type]');
    for (var j = 0; j < boxes.length; j++) {
      boxes[j].addEventListener('change', function () {
        cfg.types[this.getAttribute('data-type')] = this.checked;
        saveCfg(); render();
      });
    }
    $('ksCount').addEventListener('change', function () {
      var v = parseInt(this.value, 10);
      if (!isFinite(v)) v = 20;
      cfg.count = clamp(Math.round(v), 5, 60);
      this.value = String(cfg.count);
      saveCfg(); render();
    });
    $('optAnswers').addEventListener('change', function () {
      cfg.answers = this.checked; saveCfg(); render();
    });
    $('optPinyin').addEventListener('change', function () {
      cfg.pinyin = this.checked; saveCfg(); render();
    });
    $('optDaily').addEventListener('change', function () {
      cfg.daily = this.checked; saveCfg(); syncRegenHint(); render();
    });
    $('optColor').addEventListener('change', function () {
      cfg.color = this.checked; saveCfg(); render();
    });
    $('optUseAssets').addEventListener('change', function () {
      if (!assets.length) { this.checked = false; return; }
      cfg.useAssets = this.checked; saveCfg(); render();
    });
    $('assetAdd').addEventListener('click', function () { $('assetFile').click(); });
    $('assetFile').addEventListener('change', function () {
      addAssets(this.files);
      this.value = '';
    });
    $('pageCount').addEventListener('change', function () {
      var v = parseInt(this.value, 10);
      cfg.pages = clamp(isFinite(v) ? v : 1, 1, 4);
      this.value = String(cfg.pages);
      saveCfg(); render();
    });
    $('regen').addEventListener('click', function () {
      /* 分享链接固定的一套题：点「换一批」先解除固定，再走正常的换题逻辑 */
      if (cfg.pin) { cfg.pin = null; syncRegenHint(); }
      /* 开着「每天自动换一批」时：当天内临时换一批（盐 +1，明天又自动换）；
         关着时：每次渲染都用随机种子，随时手动换。 */
      if (cfg.daily) bumpSalt();
      render();
    });
    $('copyLink').addEventListener('click', function () {
      var btn = this;
      var fallback = function () { window.prompt('复制这个链接：', location.href); };
      var done = function () {
        btn.textContent = '✓ 已复制';
        setTimeout(function () { btn.textContent = '复制链接'; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(location.href).then(done, fallback);
      } else {
        fallback();
      }
    });
    $('print').addEventListener('click', function () { window.print(); });
    window.addEventListener('resize', fit);
  }

  loadCfg();
  readURL();   /* 链接里的配置盖过本机存的配置；带 z= 就锁死这一套题 */
  loadAssets();
  if (cfg.useAssets && !assets.length) { cfg.useAssets = false; saveCfg(); }
  syncUI();
  renderAssetList();
  bind();
  render();
})();