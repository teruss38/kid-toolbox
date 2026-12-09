/* 我的题库 —— 导入 / 导出 / 删除自定义题库。
   纯原生 ES5、无网络请求；题库只存在本机 localStorage 的 kt.bank.v1。
   前半段是纯逻辑，可以在 Node 里 require 做测试；页面里的用户数据一律走 textContent。 */
(function (root) {
  'use strict';

  var FORMAT = 'kid-toolbox-bank';
  var BUNDLE_FORMAT = 'kid-toolbox-bank-bundle';
  var VERSION = 1;
  var STORAGE_KEY = 'kt.bank.v1';

  var SUBJECT_ORDER = ['en', 'zh', 'math'];
  var SUBJECT_META = {
    en: { name: '英语', item: '词' },
    zh: { name: '语文', item: '字' },
    math: { name: '数学', item: '题型' }
  };
  var SOURCE_META = {
    manual: '人工整理',
    ai: 'AI 生成',
    import: '外部导入'
  };
  /* 数学题型白名单：和 exam/app.js 的 KIND_NAME 词表保持同步
     （自定义题库的单元 kinds 按这张表校验；新增题型时两边一起加） */
  var MATH_KINDS = [
    'count', 'compare', 'order',
    'add5', 'sub5', 'add10', 'sub10', 'add20', 'sub20',
    'mix100', 'mix10000', 'muldiv', 'muldivTen',
    'mulDigit', 'divDigit', 'mulBig', 'divBig', 'divRem',
    'decSense', 'decCalc', 'decMul', 'frac', 'fracCalc',
    'chain10', 'chain20', 'chain100', 'chainMD', 'mixed', 'mixOp',
    'shapes', 'shapes2d', 'classify', 'motion', 'angle', 'line',
    'triangle', 'perim', 'area', 'polyArea', 'circle',
    'ratio', 'percent',
    'num100', 'num10000', 'numBig', 'measure', 'mass',
    'mulMean', 'pattern', 'average', 'letters', 'subst', 'coord',
    'factors', 'chance', 'wordprob',
    'hsSet', 'hsIneq', 'hsVec', 'hsSeq', 'hsDeriv', 'hsCpx',
    'phyCalc', 'phyConcept', 'chemCalc', 'chemConcept'
  ];

  /* ---------------- 小工具 ---------------- */
  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isArray(value) {
    return Object.prototype.toString.call(value) === '[object Array]';
  }

  function isObject(value) {
    return !!value && typeof value === 'object' && !isArray(value);
  }

  function trim(value) {
    return String(value == null ? '' : value).replace(/^\s+|\s+$/g, '');
  }

  function fail(error) {
    return { ok: false, error: error };
  }

  function displayValue(value) {
    if (value === undefined) return '缺少';
    if (value === null) return 'null';
    if (typeof value === 'string') return value === '' ? '空文字' : '“' + value + '”';
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (isArray(value)) return '数组';
    return '对象';
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function newDate(value) {
    var d = (value instanceof Date) ? value : (value ? new Date(value) : new Date());
    if (isNaN(d.getTime())) d = new Date();
    return d;
  }

  function emptyStore() {
    return { version: VERSION, packs: [] };
  }

  function cloneStore(store) {
    return {
      version: VERSION,
      packs: (store && isArray(store.packs)) ? store.packs.slice() : []
    };
  }

  /* ---------------- 校验 ---------------- */

  function validateEnWords(raw, label) {
    if (!isArray(raw) || !raw.length) {
      return fail(label + '的 words 必须是非空数组（至少一个词）。');
    }
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i];
      var where = label + '第 ' + (i + 1) + ' 个词条';
      if (!isObject(w)) {
        return fail(where + '必须是对象，例如 {"w":"dog","zh":"狗"}。');
      }
      var word = trim(w.w).replace(/\s+/g, ' ');
      if (!word) return fail(where + '缺少 w（英文单词）。');

      var item = { w: word };

      if (w.zh !== undefined && w.zh !== null && w.zh !== '') {
        if (typeof w.zh !== 'string') return fail(where + '的 zh（中文意思）必须是文字。');
        var zh = trim(w.zh).replace(/\s+/g, ' ');
        if (zh) item.zh = zh;
      }
      if (w.ipa !== undefined && w.ipa !== null && w.ipa !== '') {
        if (typeof w.ipa !== 'string') return fail(where + '的 ipa（音标）必须是文字。');
        var ipa = trim(w.ipa);
        if (ipa) item.ipa = ipa;
      }
      out.push(item);
    }
    return { ok: true, value: out };
  }

  function validateZhChars(raw, label) {
    if (!isArray(raw) || !raw.length) {
      return fail(label + '的 chars 必须是非空数组（至少一个汉字）。');
    }
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var ch = raw[i];
      var where = label + '第 ' + (i + 1) + ' 个字';
      if (!isObject(ch)) {
        return fail(where + '必须是对象，例如 {"c":"狗","py":"gǒu"}。');
      }
      var c = trim(ch.c);
      if (!/^[\u4e00-\u9fa5]$/.test(c)) {
        return fail(where + '的 c 必须是单个汉字（现在是 ' + displayValue(ch.c) + '）。');
      }

      var item = { c: c };

      if (ch.py !== undefined && ch.py !== null && ch.py !== '') {
        if (typeof ch.py !== 'string') return fail(where + '的 py（拼音）必须是文字。');
        var py = trim(ch.py);
        if (py) item.py = py;
      }

      if (ch.words !== undefined && ch.words !== null) {
        if (!isArray(ch.words)) return fail(where + '的 words（组词）必须是文字数组。');
        var words = [];
        for (var j = 0; j < ch.words.length; j++) {
          if (typeof ch.words[j] !== 'string') {
            return fail(where + '的 words 第 ' + (j + 1) + ' 项必须是文字。');
          }
          var word = trim(ch.words[j]);
          if (word) words.push(word);
        }
        if (words.length) item.words = words;
      }

      out.push(item);
    }
    return { ok: true, value: out };
  }

  function validateMathKinds(raw, label) {
    if (!isArray(raw) || !raw.length) {
      return fail(label + '的 kinds 必须是非空数组（至少一种题型）。');
    }
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var kind = raw[i];
      if (typeof kind !== 'string' || MATH_KINDS.indexOf(kind) < 0) {
        return fail(label + '的 kinds 第 ' + (i + 1) + ' 项不是合法题型：' +
          displayValue(kind) + '；可选：' + MATH_KINDS.join('、') + '。');
      }
      if (out.indexOf(kind) < 0) out.push(kind);
    }
    return { ok: true, value: out };
  }

  function validatePackage(raw) {
    if (!isObject(raw)) return fail('题库文件的最外层必须是一个 JSON 对象。');

    if (raw.format !== FORMAT) {
      return fail('format 字段必须是 "' + FORMAT + '"（现在是 ' + displayValue(raw.format) + '）。');
    }
    if (raw.version !== VERSION) {
      return fail('version 字段必须是 ' + VERSION + '（现在是 ' + displayValue(raw.version) + '）。');
    }

    var name = trim(raw.name);
    if (!name) return fail('name 字段必须是非空文字（题库名称）。');

    if (raw.subject !== 'en' && raw.subject !== 'zh' && raw.subject !== 'math') {
      return fail('subject 字段必须是 en / zh / math 之一（现在是 ' + displayValue(raw.subject) + '）。');
    }
    if (raw.source !== 'manual' && raw.source !== 'ai' && raw.source !== 'import') {
      return fail('source 字段必须是 manual / ai / import 之一（现在是 ' + displayValue(raw.source) + '）。');
    }
    if (raw.kind !== 'words') {
      return fail('kind 字段目前只支持 "words"（现在是 ' + displayValue(raw.kind) +
        '）；英语词表、语文生字、数学单元都写在 words 模式下。');
    }
    if (raw.grade !== undefined && raw.grade !== null && typeof raw.grade !== 'string') {
      return fail('grade 字段必须是文字（现在是 ' + displayValue(raw.grade) + '）。');
    }
    if (!isArray(raw.units) || !raw.units.length) {
      return fail('units 字段必须是非空数组（至少一个单元）。');
    }

    var pack = {
      format: FORMAT,
      version: VERSION,
      name: name,
      subject: raw.subject,
      grade: trim(raw.grade),
      source: raw.source,
      kind: 'words',
      units: []
    };

    for (var i = 0; i < raw.units.length; i++) {
      var u = raw.units[i];
      var label = '第 ' + (i + 1) + ' 个单元';
      if (!isObject(u)) return fail(label + '必须是对象。');

      var unitName = trim(u.name);
      if (!unitName) return fail(label + '缺少 name（单元名称）。');

      if (pack.subject === 'en') {
        var w = validateEnWords(u.words, label);
        if (!w.ok) return w;
        pack.units.push({ name: unitName, words: w.value });
      } else if (pack.subject === 'zh') {
        var c = validateZhChars(u.chars, label);
        if (!c.ok) return c;
        pack.units.push({ name: unitName, chars: c.value });
      } else {
        var k = validateMathKinds(u.kinds, label);
        if (!k.ok) return k;
        pack.units.push({ name: unitName, kinds: k.value });
      }
    }

    return { ok: true, pack: pack };
  }

  function validateBundle(raw) {
    if (raw.format !== BUNDLE_FORMAT) {
      return fail('format 字段必须是 "' + FORMAT + '"（或全部题库包 "' + BUNDLE_FORMAT + '"）。');
    }
    if (raw.version !== VERSION) {
      return fail('version 字段必须是 ' + VERSION + '（现在是 ' + displayValue(raw.version) + '）。');
    }
    if (!isArray(raw.packs) || !raw.packs.length) {
      return fail('packs 字段必须是非空数组（至少一个题库）。');
    }
    var out = [];
    for (var i = 0; i < raw.packs.length; i++) {
      var one = validatePackage(raw.packs[i]);
      if (!one.ok) return fail('第 ' + (i + 1) + ' 个题库：' + one.error);
      out.push(one.pack);
    }
    return { ok: true, packs: out, bundle: true };
  }

  function parsePackageText(text) {
    var source = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    var obj;
    try {
      obj = JSON.parse(source);
    } catch (e) {
      return fail('文件不是有效的 JSON，未导入任何题库。请检查括号、逗号和引号是否配对。');
    }
    if (!isObject(obj)) return fail('文件最外层必须是一个 JSON 对象。');

    if (obj.format === BUNDLE_FORMAT) return validateBundle(obj);

    var one = validatePackage(obj);
    if (!one.ok) return one;
    return { ok: true, packs: [one.pack], bundle: false };
  }

  /* ---------------- 导出 / 存储格式 ---------------- */

  function packToPackage(pack) {
    var out = {
      format: FORMAT,
      version: VERSION,
      name: pack.name,
      subject: pack.subject,
      source: pack.source,
      kind: 'words'
    };
    if (pack.grade) out.grade = pack.grade;

    out.units = pack.units.map(function (u) {
      if (pack.subject === 'en') {
        return {
          name: u.name,
          words: u.words.map(function (w) {
            var o = { w: w.w };
            if (w.zh) o.zh = w.zh;
            if (w.ipa) o.ipa = w.ipa;
            return o;
          })
        };
      }
      if (pack.subject === 'zh') {
        return {
          name: u.name,
          chars: u.chars.map(function (c) {
            var o = { c: c.c };
            if (c.py) o.py = c.py;
            if (c.words && c.words.length) o.words = c.words.slice();
            return o;
          })
        };
      }
      return { name: u.name, kinds: u.kinds.slice() };
    });
    return out;
  }

  function packItemCount(pack) {
    var total = 0;
    (pack.units || []).forEach(function (u) {
      if (pack.subject === 'en') total += (u.words || []).length;
      else if (pack.subject === 'zh') total += (u.chars || []).length;
      else total += (u.kinds || []).length;
    });
    var meta = SUBJECT_META[pack.subject] || SUBJECT_META.en;
    return { count: total, label: meta.item };
  }

  function storedPack(pack, name, id, importedAt) {
    var out = {
      format: FORMAT,
      version: VERSION,
      name: name,
      subject: pack.subject,
      source: pack.source,
      kind: 'words',
      units: pack.units,
      id: id,
      importedAt: importedAt
    };
    if (pack.grade) out.grade = pack.grade;
    return out;
  }

  function hasPackId(store, id) {
    for (var i = 0; i < store.packs.length; i++) {
      if (store.packs[i] && store.packs[i].id === id) return true;
    }
    return false;
  }

  function nextPackId(store, now) {
    var d = newDate(now);
    var base = 'kb-' + d.getTime().toString(36);
    var id = base;
    var n = 2;
    while (hasPackId(store, id)) {
      id = base + '-' + n;
      n++;
    }
    return id;
  }

  function uniqueName(taken, name) {
    if (!hasOwn(taken, name)) return name;
    var base = name.replace(/（[0-9]+）$/, '');
    var n = 2;
    while (hasOwn(taken, base + '（' + n + '）')) n++;
    return base + '（' + n + '）';
  }

  function addPacks(store, packs, now) {
    var next = cloneStore(store);
    var takenName = Object.create(null);
    next.packs.forEach(function (p) {
      if (p && typeof p.name === 'string') takenName[p.name] = 1;
    });

    var when = newDate(now);
    var importedAt = when.toISOString();

    (packs || []).forEach(function (pack) {
      var name = uniqueName(takenName, pack.name);
      takenName[name] = 1;
      var id = nextPackId(next, when);
      next.packs.push(storedPack(pack, name, id, importedAt));
    });

    return next;
  }

  function removePack(store, id) {
    var next = cloneStore(store);
    next.packs = next.packs.filter(function (p) { return !p || p.id !== id; });
    return next;
  }

  function normalizeStoredPack(raw, index, takenId, takenName) {
    var one = validatePackage(raw);
    if (!one.ok) return { ok: false, error: one.error };

    var id = (raw && typeof raw.id === 'string' && raw.id) ? raw.id : '';
    if (!id || hasOwn(takenId, id)) {
      var base = 'kb-' + (index + 1).toString(36) + '-' + Date.now().toString(36);
      id = base;
      var n = 2;
      while (hasOwn(takenId, id)) { id = base + '-' + n; n++; }
    }
    takenId[id] = 1;

    var name = uniqueName(takenName, one.pack.name);
    takenName[name] = 1;

    var importedAt = (raw && typeof raw.importedAt === 'string') ? raw.importedAt : '';
    return { ok: true, pack: storedPack(one.pack, name, id, importedAt) };
  }

  function normalizeStore(raw) {
    if (raw === null || raw === undefined || raw === '') {
      return { ok: true, store: emptyStore(), warnings: [] };
    }

    var obj = raw;
    if (typeof raw === 'string') {
      try {
        obj = JSON.parse(raw.replace(/^\uFEFF/, ''));
      } catch (e) {
        return {
          ok: true,
          store: emptyStore(),
          warnings: ['本地题库数据不是有效的 JSON，已按空题库处理。']
        };
      }
    }

    var packs = null;
    if (isObject(obj) && isArray(obj.packs)) packs = obj.packs;
    else if (isArray(obj)) packs = obj;

    if (!packs) {
      return {
        ok: true,
        store: emptyStore(),
        warnings: ['本地题库数据格式不认识，已按空题库处理。']
      };
    }

    var store = emptyStore();
    var warnings = [];
    var takenId = Object.create(null);
    var takenName = Object.create(null);

    for (var i = 0; i < packs.length; i++) {
      var one = normalizeStoredPack(packs[i], i, takenId, takenName);
      if (!one.ok) {
        warnings.push('第 ' + (i + 1) + ' 个题库损坏，已忽略：' + one.error);
        continue;
      }
      store.packs.push(one.pack);
    }

    return { ok: true, store: store, warnings: warnings };
  }

  function readStore(storage) {
    if (!storage || typeof storage.getItem !== 'function') {
      return {
        ok: false,
        store: emptyStore(),
        warnings: [],
        error: '浏览器不允许读取本地存储（localStorage），暂时看不到已保存的题库。'
      };
    }
    var raw;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch (e) {
      return {
        ok: false,
        store: emptyStore(),
        warnings: [],
        error: '读取本机本地存储失败，题库可能被浏览器隐私设置挡住了。'
      };
    }
    var parsed = normalizeStore(raw);
    return { ok: true, store: parsed.store, warnings: parsed.warnings };
  }

  function writeStore(storage, store) {
    if (!storage || typeof storage.setItem !== 'function') {
      return { ok: false, error: '浏览器不允许写入本地存储（localStorage），题库没有保存。' };
    }
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      return {
        ok: false,
        error: '写入本机存储失败，可能是空间不足或浏览器禁止了本地存储；原来的题库没有被改动。'
      };
    }
    return { ok: true };
  }

  /* ---------------- 示例 ---------------- */

  function samplePack() {
    return {
      format: FORMAT,
      version: VERSION,
      name: '示例 · 我的 Unit 2 补充词',
      subject: 'en',
      grade: '一年级',
      source: 'manual',
      kind: 'words',
      units: [
        {
          name: 'Unit 2 补充',
          words: [
            { w: 'dog', zh: '狗', ipa: 'dɒɡ' },
            { w: 'cat', zh: '猫', ipa: 'kæt' },
            { w: 'bird', zh: '鸟', ipa: 'bɜːd' },
            { w: 'fish', zh: '鱼', ipa: 'fɪʃ' },
            { w: 'rabbit', zh: '兔子', ipa: 'ˈræbɪt' }
          ]
        }
      ]
    };
  }

  /* ---------------- 文件名 / 时间 ---------------- */

  function dateStamp(date) {
    var d = newDate(date);
    return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) +
      '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }

  function fileSafe(name) {
    var s = String(name == null ? '' : name)
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (s.length > 40) s = s.slice(0, 40);
    return s || 'bank';
  }

  /* ---------------- Node / 浏览器导出 ---------------- */
  var PUBLIC = {
    FORMAT: FORMAT,
    BUNDLE_FORMAT: BUNDLE_FORMAT,
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    SUBJECT_META: SUBJECT_META,
    SOURCE_META: SOURCE_META,
    MATH_KINDS: MATH_KINDS,
    validatePackage: validatePackage,
    parsePackageText: parsePackageText,
    packToPackage: packToPackage,
    packItemCount: packItemCount,
    addPacks: addPacks,
    removePack: removePack,
    normalizeStore: normalizeStore,
    readStore: readStore,
    writeStore: writeStore,
    samplePack: samplePack,
    dateStamp: dateStamp,
    fileSafe: fileSafe
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PUBLIC;
  if (typeof window !== 'undefined') root.KTBank = PUBLIC;
  if (typeof document === 'undefined') return;

  /* ================= 以下是页面 UI ================= */

  var storage = null;
  var store = emptyStore();
  var dom = {};
  var initialized = false;
  var storageTimer = null;

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== null && text !== undefined) node.textContent = String(text);
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function setStatus(text, kind) {
    if (!dom.status) return;
    dom.status.textContent = text || '';
    if (kind) dom.status.setAttribute('data-kind', kind);
    else dom.status.removeAttribute('data-kind');
  }

  function focusStatus() {
    if (!dom.status) return;
    try { dom.status.focus(); } catch (e) { /* 旧浏览器忽略 */ }
  }

  function getLocalStorage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  function formatTime(value) {
    if (!value) return '—';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '—';
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function actionButton(text, label, danger, handler) {
    var btn = el('button', 'btn btn-sm' + (danger ? ' danger' : ''), text);
    btn.type = 'button';
    btn.setAttribute('aria-label', label);
    btn.addEventListener('click', handler);
    return btn;
  }

  function cell(label) {
    var td = document.createElement('td');
    if (label) td.setAttribute('data-label', label);
    return td;
  }

  function render() {
    if (!dom.bankRows) return;
    clearNode(dom.bankRows);

    var hasPacks = store.packs.length > 0;
    dom.emptyState.hidden = hasPacks;
    dom.tableWrap.hidden = !hasPacks;
    if (dom.exportAll) dom.exportAll.disabled = !storage || !hasPacks;

    if (!hasPacks) {
      dom.bankTotal.textContent = '还没有题库。点右上角「导入题库」，或先下载示例看看格式。';
      return;
    }

    var totalItems = 0;
    var counts = { en: 0, zh: 0, math: 0 };

    store.packs.forEach(function (pack) {
      var item = packItemCount(pack);
      totalItems += item.count;
      if (hasOwn(counts, pack.subject)) counts[pack.subject]++;

      var tr = document.createElement('tr');

      var tdName = cell('名称');
      var nameWrap = el('span', 'cell-value');
      nameWrap.appendChild(el('span', 'row-name', pack.name));
      var desc = [];
      if (pack.grade) desc.push(pack.grade);
      desc.push('编号 ' + pack.id);
      nameWrap.appendChild(el('span', 'row-desc', desc.join(' · ')));
      tdName.appendChild(nameWrap);
      tr.appendChild(tdName);

      var tdSubject = cell('学科');
      var subjectWrap = el('span', 'cell-value');
      subjectWrap.appendChild(el('span', 'badge subject-' + pack.subject,
        (SUBJECT_META[pack.subject] || SUBJECT_META.en).name));
      tdSubject.appendChild(subjectWrap);
      tr.appendChild(tdSubject);

      var tdCount = cell('条目数');
      tdCount.appendChild(el('span', 'cell-value count', item.count + ' ' + item.label));
      tr.appendChild(tdCount);

      var tdSource = cell('来源');
      var sourceWrap = el('span', 'cell-value');
      sourceWrap.appendChild(el('span', 'badge source-' + pack.source, pack.source));
      sourceWrap.appendChild(el('span', 'row-desc', SOURCE_META[pack.source] || ''));
      tdSource.appendChild(sourceWrap);
      tr.appendChild(tdSource);

      var tdTime = cell('导入时间');
      tdTime.appendChild(el('span', 'cell-value time', formatTime(pack.importedAt)));
      tr.appendChild(tdTime);

      var tdActions = cell('操作');
      tdActions.className = 'row-actions-cell';
      var actions = el('div', 'row-actions');
      actions.appendChild(actionButton('导出', '导出「' + pack.name + '」', false, function () {
        exportOne(pack);
      }));
      actions.appendChild(actionButton('删除', '删除「' + pack.name + '」', true, function () {
        deleteOne(pack);
      }));
      tdActions.appendChild(actions);
      tr.appendChild(tdActions);

      dom.bankRows.appendChild(tr);
    });

    var parts = [];
    SUBJECT_ORDER.forEach(function (sid) {
      if (counts[sid]) parts.push(SUBJECT_META[sid].name + ' ' + counts[sid]);
    });
    dom.bankTotal.textContent = '共 ' + store.packs.length + ' 个题库 · ' + totalItems +
      ' 条内容' + (parts.length ? '（' + parts.join('、') + '）' : '') + '。';
  }

  function downloadText(fileName, text) {
    var URLCtor = root.URL || root.webkitURL;
    var link = null;
    var url = '';

    try {
      if (root.Blob && URLCtor && typeof URLCtor.createObjectURL === 'function') {
        var blob = new root.Blob([text], { type: 'application/json;charset=utf-8' });
        url = URLCtor.createObjectURL(blob);
        link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        link = null;
        root.setTimeout(function () {
          try { URLCtor.revokeObjectURL(url); } catch (e) { /* 忽略 */ }
        }, 1000);
        return true;
      }
    } catch (e) {
      if (link && link.parentNode) link.parentNode.removeChild(link);
      if (url) {
        try { URLCtor.revokeObjectURL(url); } catch (ignore) { /* 忽略 */ }
      }
    }

    /* Blob 不可用时退回 data URI；file:// 下也能存文件 */
    try {
      link = document.createElement('a');
      link.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(text);
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch (e2) {
      setStatus('浏览器没能创建下载，请换一个浏览器，或允许本页下载文件。', 'error');
      return false;
    }
  }

  function exportOne(pack) {
    var text = JSON.stringify(packToPackage(pack), null, 2) + '\n';
    var name = 'kid-toolbox-bank-' + fileSafe(pack.name) + '-' + dateStamp(new Date()) + '.json';
    if (downloadText(name, text)) setStatus('已导出「' + pack.name + '」。', 'ok');
  }

  function exportAll() {
    if (!store.packs.length) {
      setStatus('还没有题库可以导出。', '');
      return;
    }
    var bundle = {
      format: BUNDLE_FORMAT,
      version: VERSION,
      packs: store.packs.map(packToPackage)
    };
    var text = JSON.stringify(bundle, null, 2) + '\n';
    var name = 'kid-toolbox-bank-all-' + dateStamp(new Date()) + '.json';
    if (downloadText(name, text)) {
      setStatus('已导出全部 ' + store.packs.length + ' 个题库。', 'ok');
    }
  }

  function downloadSample() {
    var text = JSON.stringify(samplePack(), null, 2) + '\n';
    if (downloadText('kid-toolbox-bank-sample.json', text)) {
      setStatus('已下载示例题库。用记事本打开，照着格式改词就行。', 'ok');
    }
  }

  function deleteOne(pack) {
    if (!storage) {
      setStatus('浏览器不允许读写本地存储，无法删除。', 'error');
      return;
    }
    var message = '确定删除「' + pack.name + '」吗？\n\n' +
      '删除后不能撤销，建议先点「导出」。';
    if (!root.confirm(message)) return;

    var next = removePack(store, pack.id);
    var saved = writeStore(storage, next);
    if (!saved.ok) {
      setStatus('删除失败：' + saved.error, 'error');
      return;
    }
    store = next;
    render();
    setStatus('已删除「' + pack.name + '」。', 'ok');
  }

  function handleImportText(text) {
    if (!storage) {
      setStatus('导入失败：浏览器不允许写入本地存储（localStorage）。', 'error');
      focusStatus();
      return;
    }

    var parsed = parsePackageText(text);
    if (!parsed.ok) {
      setStatus('导入失败：' + parsed.error, 'error');
      focusStatus();
      return;
    }

    var current = readStore(storage);
    if (!current.ok) {
      setStatus('导入失败：' + current.error, 'error');
      focusStatus();
      return;
    }

    var before = current.store.packs.length;
    var next = addPacks(current.store, parsed.packs, new Date());
    var saved = writeStore(storage, next);
    if (!saved.ok) {
      setStatus('导入失败：' + saved.error, 'error');
      focusStatus();
      return;
    }

    store = next;
    render();

    var added = next.packs.slice(before);
    var names = added.map(function (p) { return '「' + p.name + '」'; }).join('、');
    var extra = current.warnings.length
      ? '（原有本地题库有损坏项，已忽略：' + current.warnings.join('；') + '）'
      : '';
    setStatus('已导入 ' + parsed.packs.length + ' 个题库：' + names + '。' + extra, 'ok');
  }

  function resetFileInput() {
    try { dom.fileInput.value = ''; } catch (e) { /* 忽略 */ }
  }

  function onFileChange() {
    var file = dom.fileInput.files && dom.fileInput.files[0];
    if (!file) return;
    resetFileInput();

    if (!storage) {
      setStatus('导入失败：浏览器不允许写入本地存储（localStorage）。', 'error');
      return;
    }
    if (typeof root.FileReader !== 'function') {
      setStatus('这个浏览器不支持读取本地文件，请换一个浏览器再试。', 'error');
      return;
    }

    var reader;
    try {
      reader = new root.FileReader();
    } catch (e) {
      setStatus('浏览器没能打开文件读取器，请换一个浏览器再试。', 'error');
      return;
    }

    reader.onload = function () {
      try {
        handleImportText(typeof reader.result === 'string' ? reader.result : '');
      } catch (e) {
        setStatus('导入过程中出现意外，未写入任何题库。', 'error');
      }
    };
    reader.onerror = function () {
      setStatus('读取文件失败，请重新选择 JSON 文件。', 'error');
    };

    try {
      reader.readAsText(file, 'utf-8');
    } catch (e) {
      setStatus('读取文件失败，请重新选择 JSON 文件。', 'error');
    }
  }

  function onImportClick() {
    if (!storage) {
      setStatus('浏览器不允许读写本地存储，无法导入。', 'error');
      return;
    }
    resetFileInput();
    try {
      dom.fileInput.click();
    } catch (e) {
      setStatus('浏览器没能打开文件选择框。', 'error');
    }
  }

  function refreshFromStorage() {
    var read = readStore(storage);
    store = read.store;
    render();

    if (dom.importBtn) dom.importBtn.disabled = !storage;
    if (!read.ok) {
      setStatus('读取本机题库失败：' + read.error, 'error');
    } else if (read.warnings.length) {
      setStatus('本地题库有损坏项，已忽略：' + read.warnings.join('；'), 'error');
    }
  }

  function onStorageEvent(event) {
    if (event && event.key && event.key !== STORAGE_KEY) return;
    if (storageTimer) clearTimeout(storageTimer);
    storageTimer = setTimeout(function () {
      storageTimer = null;
      refreshFromStorage();
    }, 80);
  }

  function bindEvents() {
    dom.importBtn.addEventListener('click', onImportClick);
    dom.fileInput.addEventListener('change', onFileChange);
    if (dom.exportAll) dom.exportAll.addEventListener('click', exportAll);
    if (dom.sampleBtn) dom.sampleBtn.addEventListener('click', downloadSample);
    if (root.addEventListener) root.addEventListener('storage', onStorageEvent);
  }

  function init() {
    if (initialized) return;
    initialized = true;

    dom.status = $('status');
    dom.importBtn = $('importBtn');
    dom.exportAll = $('exportAll');
    dom.bankTotal = $('bankTotal');
    dom.bankRows = $('bankRows');
    dom.tableWrap = $('tableWrap');
    dom.emptyState = $('emptyState');
    dom.fileInput = $('fileInput');
    dom.sampleBtn = $('sampleBtn');

    if (!dom.status || !dom.importBtn || !dom.bankRows || !dom.bankTotal ||
      !dom.tableWrap || !dom.emptyState) return;

    storage = getLocalStorage();
    bindEvents();
    refreshFromStorage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : this);
