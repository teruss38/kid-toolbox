/* 我的数据 —— 纯原生、无网络请求；只读写本机 localStorage。
   导入 / 导出逻辑集中在前半段，并可在 Node 里 require 做纯逻辑测试。
   页面里的用户数据只通过 textContent 写入，不拼 HTML 字符串。 */
(function (root) {
  'use strict';

  var APP_ID = 'kid-toolbox';
  var BACKUP_VERSION = 1;
  var LAST_EXPORT_KEY = 'kt.mydata.lastExport';
  var PREVIEW_LIMIT = 2000;
  var FILENAME_PREFIX = 'kid-toolbox-backup-';

  var FIXED_KEYS = [
    {
      key: 'words_last',
      name: '单词卡词表',
      desc: '单词卡和背单词共用的词表原文',
      kind: 'lines'
    },
    {
      key: 'words_wrong_v1',
      name: '生词本',
      desc: '两个英语页面共用的生词列表',
      kind: 'wrong'
    },
    {
      key: 'kt.daka.v1',
      name: '打卡记录',
      desc: '专注力打卡表的项目和打钩',
      kind: 'daka'
    },
    {
      key: 'kt.kebiao.v1',
      name: '课程表 / 作息表',
      desc: '课程表和作息表的全部设置',
      kind: 'kebiao'
    },
    {
      key: 'kt.schulte.v1',
      name: '舒尔特成绩',
      desc: '舒尔特方格的最好成绩和练习记录',
      kind: 'schulte'
    },
    {
      key: 'kt.textbook.customUnits.v1',
      name: '自定义教材单元',
      desc: '自己保存的教材词表单元',
      kind: 'units'
    },
    {
      key: 'kt.textbook.lastApply',
      name: '上次铺过的教材单元',
      desc: '打开页面时上次应用的那一个单元（可忽略）',
      kind: 'lastApply'
    },
    {
      key: 'kt.mistakes.v1',
      name: '错题本',
      desc: '口算答错的题、笔顺写错的字',
      kind: 'mistakes'
    },
    {
      key: 'kt.today.v1',
      name: '今日任务',
      desc: '首页「今天做什么」的打钩和连续天数',
      kind: 'today'
    },
    {
      key: 'kt.week.words.v1',
      name: '一周练习包词表',
      desc: '一周练习包页面上一次用的英语词表',
      kind: 'lines'
    },
    {
      key: 'kt.week.zh.v1',
      name: '一周包语文生字',
      desc: '一周练习包语文模式上一次用的字词',
      kind: 'lines'
    },
    {
      key: 'kt.week.math.v1',
      name: '一周包数学设置',
      desc: '一周练习包数学模式的题型和题量',
      kind: 'json'
    },
    {
      key: 'kt.bank.v1',
      name: '我的题库',
      desc: '导入的自定义题库（词表 / 生字 / 数学单元）',
      kind: 'json'
    },
    {
      key: 'kt.stats.v1',
      name: '练习成绩',
      desc: '口算 / 自然拼读的练习记录，学习周报用',
      kind: 'json'
    },
    {
      key: 'kt.sheet.customUnits.v1',
      name: '旧版自定义单元',
      desc: '旧版抄写纸留下的单元，供迁移用，可能不存在',
      kind: 'units'
    }
  ];

  var CACHE_GROUPS = [
    {
      prefix: 'kt.dictation.words.v1',
      name: '听写词表',
      desc: '家长听写模式按语言记住的词表'
    },
    {
      prefix: 'hz_',
      name: '字帖笔画缓存',
      desc: '田字格字帖取过的笔画数据，按字保存'
    },
    {
      prefix: 'bs_',
      name: '笔顺笔画缓存',
      desc: '笔顺描红取过的笔画数据，按字保存'
    }
  ];

  var FIXED_LOOKUP = {};
  var CACHE_PREFIXES = [];
  var i;
  for (i = 0; i < FIXED_KEYS.length; i++) FIXED_LOOKUP[FIXED_KEYS[i].key] = true;
  for (i = 0; i < CACHE_GROUPS.length; i++) CACHE_PREFIXES.push(CACHE_GROUPS[i].prefix);

  /* ---------------- 纯工具函数 ---------------- */
  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isArray(value) {
    return Object.prototype.toString.call(value) === '[object Array]';
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function utf8Bytes(value) {
    var s = String(value == null ? '' : value);
    var total = 0;
    var code, next;
    for (var j = 0; j < s.length; j++) {
      code = s.charCodeAt(j);
      if (code < 0x80) {
        total += 1;
      } else if (code < 0x800) {
        total += 2;
      } else if (code >= 0xD800 && code <= 0xDBFF && j + 1 < s.length) {
        next = s.charCodeAt(j + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) {
          total += 4;
          j++;
        } else {
          total += 3;
        }
      } else {
        total += 3;
      }
    }
    return total;
  }

  function formatKB(bytes) {
    if (!bytes) return '0 KB';
    var kb = bytes / 1024;
    if (kb < 0.01) return '<0.01 KB';
    if (kb < 10) return kb.toFixed(2) + ' KB';
    if (kb < 1024) return kb.toFixed(1) + ' KB';
    return Math.round(kb) + ' KB';
  }

  function excerpt(value, max) {
    var s = String(value == null ? '' : value).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (s.length > max) s = s.slice(0, max) + '…';
    return s;
  }

  function listStorageKeys(storage) {
    if (!storage) return null;
    var keys = [];
    try {
      var total = storage.length;
      for (var j = 0; j < total; j++) {
        var key = storage.key(j);
        if (key !== null && key !== undefined) keys.push(String(key));
      }
    } catch (e) {
      return null;
    }
    return keys;
  }

  function isAllowedKey(key) {
    if (typeof key !== 'string') return false;
    if (hasOwn(FIXED_LOOKUP, key)) return true;
    for (var j = 0; j < CACHE_PREFIXES.length; j++) {
      var prefix = CACHE_PREFIXES[j];
      if (key.length > prefix.length && key.indexOf(prefix) === 0) return true;
    }
    return false;
  }

  function getRaw(storage, key) {
    if (!storage) return null;
    try {
      return storage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function makeBackup(storage, when) {
    var data = {};
    var j, raw, keys, key, prefix;

    for (j = 0; j < FIXED_KEYS.length; j++) {
      raw = getRaw(storage, FIXED_KEYS[j].key);
      if (raw !== null) data[FIXED_KEYS[j].key] = raw;
    }

    keys = listStorageKeys(storage);
    if (keys) {
      keys.sort();
      for (j = 0; j < keys.length; j++) {
        key = keys[j];
        if (hasOwn(data, key)) continue;
        for (var k = 0; k < CACHE_PREFIXES.length; k++) {
          prefix = CACHE_PREFIXES[k];
          if (key.length > prefix.length && key.indexOf(prefix) === 0) {
            raw = getRaw(storage, key);
            if (raw !== null) data[key] = raw;
            break;
          }
        }
      }
    }

    var date = (when instanceof Date) ? when : (when ? new Date(when) : new Date());
    if (isNaN(date.getTime())) date = new Date();

    return {
      app: APP_ID,
      v: BACKUP_VERSION,
      exportedAt: date.toISOString(),
      data: data
    };
  }

  function parseBackup(text) {
    var source = (typeof text === 'string') ? text : String(text == null ? '' : text);
    source = source.replace(/^\uFEFF/, '');
    var obj;
    try {
      obj = JSON.parse(source);
    } catch (e) {
      return { ok: false, error: '这个文件不是有效的 JSON，未导入任何数据。' };
    }
    if (!obj || typeof obj !== 'object' || isArray(obj)) {
      return { ok: false, error: '这个文件不是「小朋友工具箱」的备份，未导入任何数据。' };
    }
    if (obj.app !== APP_ID) {
      return { ok: false, error: '这个文件不是「小朋友工具箱」的备份，未导入任何数据。' };
    }
    if (!obj.data || typeof obj.data !== 'object' || isArray(obj.data)) {
      return { ok: false, error: '备份文件里没有可读取的 data，未导入任何数据。' };
    }
    return { ok: true, backup: obj };
  }

  function rollbackWrites(storage, previous) {
    var j, item;
    for (j = previous.length - 1; j >= 0; j--) {
      item = previous[j];
      try {
        if (item.existed) storage.setItem(item.key, item.oldValue);
        else storage.removeItem(item.key);
      } catch (e) { /* 恢复时也可能失败，尽力而为 */ }
    }
  }

  function importBackup(text, storage) {
    if (!storage || typeof storage.setItem !== 'function') {
      return { ok: false, error: '浏览器不允许写入本地存储，未导入任何数据。', imported: 0, skipped: 0 };
    }

    var parsed = parseBackup(text);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error, imported: 0, skipped: 0 };
    }

    var data = parsed.backup.data;
    var sourceKeys = Object.keys(data);
    var writes = [];
    var skipped = 0;
    var j, key, value;

    for (j = 0; j < sourceKeys.length; j++) {
      key = sourceKeys[j];
      if (!isAllowedKey(key)) {
        skipped++;
        continue;
      }
      value = data[key];
      if (typeof value !== 'string') {
        return {
          ok: false,
          error: '备份里的「' + key + '」不是文本数据，未导入任何数据。',
          imported: 0,
          skipped: 0
        };
      }
      writes.push({ key: key, value: value });
    }

    var previous = [];
    for (j = 0; j < writes.length; j++) {
      var oldValue;
      try {
        oldValue = storage.getItem(writes[j].key);
      } catch (e) {
        return {
          ok: false,
          error: '读取浏览器本地存储失败，未导入任何数据。',
          imported: 0,
          skipped: skipped
        };
      }
      previous.push({
        key: writes[j].key,
        oldValue: oldValue,
        existed: oldValue !== null
      });
    }

    for (j = 0; j < writes.length; j++) {
      try {
        storage.setItem(writes[j].key, writes[j].value);
      } catch (e) {
        rollbackWrites(storage, previous);
        return {
          ok: false,
          error: '写入浏览器失败，可能是存储空间不足或浏览器禁止了本地存储；已尽量恢复导入前的数据。',
          imported: 0,
          skipped: skipped
        };
      }
    }

    return { ok: true, imported: writes.length, skipped: skipped };
  }

  function removeStoredKeys(storage, keys) {
    if (!storage || typeof storage.removeItem !== 'function') {
      return { ok: false, error: '浏览器不允许修改本地存储。', removed: 0 };
    }
    if (!isArray(keys)) {
      return { ok: true, removed: 0 };
    }
    var removed = 0;
    for (var j = 0; j < keys.length; j++) {
      try {
        storage.removeItem(keys[j]);
        removed++;
      } catch (e) {
        return {
          ok: false,
          error: '删除时本地存储写入失败，可能只清掉了一部分。',
          removed: removed
        };
      }
    }
    return { ok: true, removed: removed };
  }

  function clearAllData(storage) {
    if (!storage || typeof storage.removeItem !== 'function') {
      return {
        ok: false,
        error: '浏览器不允许修改本地存储。',
        removed: 0,
        removedData: 0,
        metaRemoved: false
      };
    }

    var keys = listStorageKeys(storage);
    if (keys === null) {
      return {
        ok: false,
        error: '读取本地存储失败，没有清空任何数据。',
        removed: 0,
        removedData: 0,
        metaRemoved: false
      };
    }

    var removedData = 0;
    var metaRemoved = false;
    for (var j = 0; j < keys.length; j++) {
      var key = keys[j];
      if (!isAllowedKey(key) && key !== LAST_EXPORT_KEY) continue;
      try {
        storage.removeItem(key);
      } catch (e) {
        return {
          ok: false,
          error: '清空时本地存储写入失败，可能只清掉了一部分。',
          removed: removedData + (metaRemoved ? 1 : 0),
          removedData: removedData,
          metaRemoved: metaRemoved
        };
      }
      if (key === LAST_EXPORT_KEY) metaRemoved = true;
      else removedData++;
    }

    return {
      ok: true,
      removed: removedData + (metaRemoved ? 1 : 0),
      removedData: removedData,
      metaRemoved: metaRemoved
    };
  }

  var PUBLIC = {
    APP_ID: APP_ID,
    BACKUP_VERSION: BACKUP_VERSION,
    LAST_EXPORT_KEY: LAST_EXPORT_KEY,
    FIXED_KEYS: FIXED_KEYS,
    CACHE_GROUPS: CACHE_GROUPS,
    isAllowedKey: isAllowedKey,
    makeBackup: makeBackup,
    parseBackup: parseBackup,
    importBackup: importBackup,
    removeStoredKeys: removeStoredKeys,
    clearAllData: clearAllData,
    listStorageKeys: listStorageKeys,
    utf8Bytes: utf8Bytes,
    formatKB: formatKB
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = PUBLIC;
  if (typeof window !== 'undefined') root.KTMyData = PUBLIC;
  if (typeof document === 'undefined') return;

  /* ================= 以下是页面 UI ================= */

  var storage = null;
  var dom = {};
  var snapshot = null;
  var lastFocus = null;
  var initialized = false;
  var storageRefreshTimer = null;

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

  function getLocalStorage() {
    try {
      return root.localStorage || null;
    } catch (e) {
      return null;
    }
  }

  function readRawCurrent(key) {
    if (!storage) return null;
    try {
      return storage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function currentKeys() {
    return listStorageKeys(storage);
  }

  function keysWithPrefix(prefix) {
    var all = currentKeys();
    if (all === null) return null;
    var out = [];
    for (var j = 0; j < all.length; j++) {
      var key = all[j];
      if (key.length > prefix.length && key.indexOf(prefix) === 0) out.push(key);
    }
    out.sort();
    return out;
  }

  function parseJSON(raw) {
    try {
      return { ok: true, value: JSON.parse(raw) };
    } catch (e) {
      return { ok: false };
    }
  }

  function formatLocalStamp(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate())
      + ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function backupFileName(date) {
    return FILENAME_PREFIX + date.getFullYear() + pad2(date.getMonth() + 1) + pad2(date.getDate())
      + '-' + pad2(date.getHours()) + pad2(date.getMinutes()) + '.json';
  }

  function countDakaMarks(value) {
    var count = 0;
    if (!value.mark || typeof value.mark !== 'object' || isArray(value.mark)) return count;
    var ids = Object.keys(value.mark);
    for (var j = 0; j < ids.length; j++) {
      var marks = value.mark[ids[j]];
      if (!marks || typeof marks !== 'object' || isArray(marks)) continue;
      var days = Object.keys(marks);
      for (var k = 0; k < days.length; k++) {
        if (marks[days[k]]) count++;
      }
    }
    return count;
  }

  function summarizeFixed(def, raw) {
    if (raw === null) return '空';
    if (raw === '') return '空字符串';

    if (def.kind === 'lines') {
      var lines = String(raw).split(/\r\n|\r|\n/);
      var nonEmpty = 0;
      for (var j = 0; j < lines.length; j++) {
        if (lines[j].replace(/\s/g, '')) nonEmpty++;
      }
      return nonEmpty + ' 行 · ' + excerpt(raw, 38);
    }

    if (def.kind === 'lastApply') {
      return '上次应用：' + excerpt(raw, 34);
    }

    var parsed = parseJSON(raw);
    if (!parsed.ok) return '内容格式无法解析，仍会原样备份';

    var value = parsed.value;

    if (def.kind === 'wrong') {
      if (!isArray(value)) return '内容和生词本格式不一致，仍会原样备份';
      var sample = [];
      for (var a = 0; a < value.length && sample.length < 3; a++) {
        if (typeof value[a] === 'string' && value[a]) sample.push(value[a]);
      }
      return value.length + ' 个生词' + (sample.length ? ' · ' + excerpt(sample.join('、'), 34) : '');
    }

    if (def.kind === 'daka') {
      if (!value || typeof value !== 'object' || isArray(value)) return '内容和打卡格式不一致，仍会原样备份';
      var items = isArray(value.items) ? value.items.length : 0;
      return items + ' 个打卡项目 · ' + countDakaMarks(value) + ' 次打卡';
    }

    if (def.kind === 'kebiao') {
      if (!value || typeof value !== 'object' || isArray(value)) return '内容和课程表格式不一致，仍会原样备份';
      var cells = 0;
      if (value.kb && isArray(value.kb.cells)) {
        for (var r = 0; r < value.kb.cells.length; r++) {
          var row = value.kb.cells[r];
          if (!isArray(row)) continue;
          for (var c = 0; c < row.length; c++) {
            if (typeof row[c] === 'string' && row[c].replace(/\s/g, '')) cells++;
          }
        }
      }
      var rows = (value.zx && isArray(value.zx.rows)) ? value.zx.rows.length : 0;
      if (!cells && !rows) return '课程表和作息表都还没有内容';
      return '课程表 ' + cells + ' 格已填 · 作息 ' + rows + ' 条';
    }

    if (def.kind === 'schulte') {
      if (!value || typeof value !== 'object' || isArray(value)) return '内容和成绩格式不一致，仍会原样备份';
      var modes = Object.keys(value);
      var runs = 0;
      for (var m = 0; m < modes.length; m++) {
        var record = value[modes[m]];
        if (record && isArray(record.runs)) runs += record.runs.length;
      }
      return modes.length + ' 种模式 · ' + runs + ' 次成绩';
    }

    if (def.kind === 'mistakes') {
      if (!isArray(value)) return '内容和错题格式不一致，仍会原样备份';
      var kou = 0, han = 0;
      for (var mi = 0; mi < value.length; mi++) {
        var e = value[mi];
        if (e && e.type === 'kousuan') kou++;
        else if (e && e.type === 'hanzi') han++;
      }
      return '口算错题 ' + kou + ' 道 · 写错的字 ' + han + ' 个';
    }

    if (def.kind === 'today') {
      if (!value || typeof value !== 'object' || isArray(value)) return '内容和今日任务格式不一致，仍会原样备份';
      var done = 0;
      if (value.done && typeof value.done === 'object') {
        for (var tk in value.done) if (hasOwn(value.done, tk) && value.done[tk]) done++;
      }
      return '今天完成 ' + done + ' 项 · 连续 ' + (value.streak || 0) + ' 天';
    }

    if (def.kind === 'units') {
      if (!isArray(value)) return '内容和自定义单元格式不一致，仍会原样备份';
      var words = 0;
      var names = [];
      for (var u = 0; u < value.length; u++) {
        var unit = value[u];
        if (!unit || typeof unit !== 'object') continue;
        if (isArray(unit.words)) words += unit.words.length;
        if (typeof unit.name === 'string' && unit.name && names.length < 2) names.push(unit.name);
      }
      return value.length + ' 个单元 · ' + words + ' 个词'
        + (names.length ? ' · ' + excerpt(names.join('、'), 30) : '');
    }

    return String(raw).length + ' 个字符 · ' + excerpt(raw, 38);
  }

  function summarizeCache(group, keys, bytes) {
    if (!keys.length) return '空';
    var sample = [];
    for (var j = 0; j < keys.length && sample.length < 6; j++) {
      var suffix = keys[j].slice(group.prefix.length);
      if (suffix) sample.push(suffix);
    }
    var text = keys.length + ' 个字，' + formatKB(bytes);
    if (sample.length) text += ' · ' + excerpt(sample.join('、'), 24) + (keys.length > 6 ? '…' : '');
    return text;
  }

  function buildSnapshot() {
    var result = {
      items: [],
      categories: 0,
      keyCount: 0,
      bytes: 0,
      storageError: false
    };
    var j;

    if (!storage) {
      result.storageError = true;
    }

    for (j = 0; j < FIXED_KEYS.length; j++) {
      var def = FIXED_KEYS[j];
      var raw = null;
      if (storage) {
        try {
          raw = storage.getItem(def.key);
        } catch (e) {
          result.storageError = true;
        }
      }
      var present = raw !== null;
      var bytes = present ? utf8Bytes(raw) : 0;
      if (present) {
        result.categories++;
        result.keyCount++;
        result.bytes += bytes;
      }
      result.items.push({
        type: 'fixed',
        key: def.key,
        name: def.name,
        desc: def.desc,
        present: present,
        bytes: bytes,
        summary: present ? summarizeFixed(def, raw) : '空',
        keys: [def.key]
      });
    }

    var allKeys = currentKeys();
    if (allKeys === null) {
      result.storageError = true;
      allKeys = [];
    }
    allKeys.sort();

    for (j = 0; j < CACHE_GROUPS.length; j++) {
      var group = CACHE_GROUPS[j];
      var groupKeys = [];
      var groupBytes = 0;
      for (var k = 0; k < allKeys.length; k++) {
        var key = allKeys[k];
        if (key.length > group.prefix.length && key.indexOf(group.prefix) === 0) {
          groupKeys.push(key);
          if (storage) {
            var cachedRaw = null;
            try {
              cachedRaw = storage.getItem(key);
            } catch (e) {
              result.storageError = true;
            }
            if (cachedRaw !== null) groupBytes += utf8Bytes(cachedRaw);
          }
        }
      }
      var groupPresent = groupKeys.length > 0;
      if (groupPresent) {
        result.categories++;
        result.keyCount += groupKeys.length;
        result.bytes += groupBytes;
      }
      result.items.push({
        type: 'group',
        prefix: group.prefix,
        keyLabel: group.prefix + '*',
        name: group.name,
        desc: group.desc,
        present: groupPresent,
        count: groupKeys.length,
        bytes: groupBytes,
        summary: groupPresent ? summarizeCache(group, groupKeys, groupBytes) : '空',
        keys: groupKeys
      });
    }

    return result;
  }

  function cell(label) {
    var td = document.createElement('td');
    if (label) td.setAttribute('data-label', label);
    return td;
  }

  function makeRowButton(text, className, label, disabled, handler) {
    var button = el('button', className, text);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.disabled = !!disabled;
    button.addEventListener('click', handler);
    return button;
  }

  function renderTable() {
    clearNode(dom.dataRows);
    if (!snapshot) return;

    var canAct = !!storage && !snapshot.storageError;

    for (var j = 0; j < snapshot.items.length; j++) {
      (function (item) {
        var tr = document.createElement('tr');

        var nameTd = cell('名称');
        var nameWrap = el('span', 'cell-value');
        nameWrap.appendChild(el('span', 'row-name', item.name));
        nameWrap.appendChild(el('span', 'row-desc', item.desc));
        nameTd.appendChild(nameWrap);
        tr.appendChild(nameTd);

        var keyTd = cell('键名');
        var keyWrap = el('span', 'cell-value');
        keyWrap.appendChild(el('code', 'key-code', item.type === 'group' ? item.keyLabel : item.key));
        keyTd.appendChild(keyWrap);
        tr.appendChild(keyTd);

        var sizeTd = cell('大小（KB）');
        sizeTd.appendChild(el('span', 'cell-value size', formatKB(item.bytes)));
        tr.appendChild(sizeTd);

        var summaryTd = cell('内容摘要');
        summaryTd.appendChild(el(
          'span',
          'cell-value summary' + (item.present ? '' : ' is-empty'),
          item.present ? item.summary : '空'
        ));
        tr.appendChild(summaryTd);

        var actionTd = cell('操作');
        actionTd.className = 'row-actions-cell';
        var actions = el('div', 'row-actions');
        var actionDisabled = !item.present || !canAct;

        var viewButton = makeRowButton(
          '查看',
          'btn btn-sm',
          '查看「' + item.name + '」的内容',
          actionDisabled,
          function () { openViewer(item); }
        );
        var clearButton = makeRowButton(
          '清除',
          'btn btn-sm danger',
          '清除「' + item.name + '」',
          actionDisabled,
          function () { clearItem(item); }
        );
        actions.appendChild(viewButton);
        actions.appendChild(clearButton);
        actionTd.appendChild(actions);
        tr.appendChild(actionTd);

        dom.dataRows.appendChild(tr);
      })(snapshot.items[j]);
    }
  }

  function updateDataTotal() {
    if (!dom.dataTotal) return;
    if (!storage || !snapshot || snapshot.storageError) {
      dom.dataTotal.textContent = '读不到本机存储，请检查浏览器设置后刷新页面。';
      return;
    }
    if (!snapshot.keyCount) {
      dom.dataTotal.textContent = '这台设备上还没有保存任何工具数据。';
      return;
    }
    dom.dataTotal.textContent = '已有 ' + snapshot.categories + ' 类数据 · '
      + snapshot.keyCount + ' 个键 · 合计 ' + formatKB(snapshot.bytes) + '。';
  }

  function refreshLastExport() {
    var raw = readRawCurrent(LAST_EXPORT_KEY);
    if (!dom.lastExport) return;
    if (!storage) {
      dom.lastExport.textContent = '读不到本地存储';
      dom.lastExport.removeAttribute('title');
      if (dom.clearLastExport) dom.clearLastExport.disabled = true;
      return;
    }
    if (!raw) {
      dom.lastExport.textContent = '还没有导出过';
      dom.lastExport.removeAttribute('title');
      if (dom.clearLastExport) dom.clearLastExport.disabled = true;
      return;
    }
    var date = new Date(raw);
    if (isNaN(date.getTime())) {
      dom.lastExport.textContent = '记录格式无法识别';
    } else {
      dom.lastExport.textContent = formatLocalStamp(date);
    }
    dom.lastExport.setAttribute('title', raw);
    if (dom.clearLastExport) {
      dom.clearLastExport.disabled = !!(snapshot && snapshot.storageError);
    }
  }

  function refresh() {
    snapshot = buildSnapshot();
    renderTable();
    updateDataTotal();
    refreshLastExport();

    var usable = !!storage && !snapshot.storageError;
    dom.export.disabled = !usable;
    dom.importBtn.disabled = !usable;
    dom.clearAll.disabled = !usable;
    if (!usable) setStatus('读不到本机 localStorage，所有会写入数据的按钮都先停用了。', 'error');
  }

  /* ---------------- 查看弹层 ---------------- */
  function parseForDisplay(raw) {
    var parsed = parseJSON(raw);
    return parsed.ok ? parsed.value : raw;
  }

  function prettyRaw(raw) {
    if (raw === '') return '（空字符串）';
    var parsed = parseJSON(raw);
    if (parsed.ok) {
      try {
        return JSON.stringify(parsed.value, null, 2);
      } catch (e) { /* 继续按原文显示 */ }
    }
    return String(raw);
  }

  function truncatePreview(text) {
    var source = String(text == null ? '' : text);
    if (source.length > PREVIEW_LIMIT) {
      return source.slice(0, PREVIEW_LIMIT) + '\n\n（已截断）';
    }
    return source;
  }

  function openViewer(item) {
    var keyText = '';
    var content = '';

    if (item.type === 'group') {
      var keys = keysWithPrefix(item.prefix);
      if (keys === null) {
        setStatus('读取本地存储失败，暂时无法查看。', 'error');
        return;
      }
      if (!keys.length) {
        setStatus('这类缓存已经被清空了。', '');
        refresh();
        return;
      }
      var combined = {};
      for (var j = 0; j < keys.length; j++) {
        var raw = readRawCurrent(keys[j]);
        combined[keys[j]] = parseForDisplay(raw === null ? '' : raw);
      }
      try {
        content = JSON.stringify(combined, null, 2);
      } catch (e) {
        content = '（内容无法格式化，但数据仍在）';
      }
      keyText = item.prefix + '* · 共 ' + keys.length + ' 个字';
    } else {
      var rawOne = readRawCurrent(item.key);
      keyText = item.key;
      content = rawOne === null ? '（这项数据已经不存在了）' : prettyRaw(rawOne);
    }

    dom.viewTitle.textContent = '查看：' + item.name;
    dom.viewKey.textContent = keyText;
    dom.viewContent.textContent = truncatePreview(content);
    dom.viewContent.scrollTop = 0;

    lastFocus = document.activeElement;
    dom.viewOverlay.hidden = false;
    document.body.classList.add('is-modal');
    try { dom.viewClose.focus(); } catch (e) { }
  }

  function closeViewer() {
    if (!dom.viewOverlay || dom.viewOverlay.hidden) return;
    dom.viewOverlay.hidden = true;
    document.body.classList.remove('is-modal');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) { }
    }
    lastFocus = null;
  }

  function onDocumentKeydown(event) {
    if (!dom.viewOverlay || dom.viewOverlay.hidden) return;
    var key = event.key;
    var code = event.keyCode;

    if (key === 'Escape' || key === 'Esc' || code === 27) {
      event.preventDefault();
      closeViewer();
      return;
    }

    if (key !== 'Tab' && code !== 9) return;
    var focusables = [dom.viewClose, dom.viewContent];
    var active = document.activeElement;

    if (event.shiftKey) {
      if (active === focusables[0] || focusables.indexOf(active) < 0) {
        event.preventDefault();
        focusables[focusables.length - 1].focus();
      }
    } else if (active === focusables[focusables.length - 1] || focusables.indexOf(active) < 0) {
      event.preventDefault();
      focusables[0].focus();
    }
  }

  /* ---------------- 导出 / 导入 / 清空 ---------------- */
  function onExport() {
    if (!storage) {
      setStatus('浏览器不允许读写本地存储，无法导出。', 'error');
      return;
    }

    var now = new Date();
    var backup;
    var json;
    try {
      backup = makeBackup(storage, now);
      json = JSON.stringify(backup, null, 2) + '\n';
    } catch (e) {
      setStatus('组装备份时出错，没有下载文件。', 'error');
      return;
    }

    var fileName = backupFileName(now);
    var url = '';
    var link = null;
    var URLCtor = root.URL || root.webkitURL;

    try {
      if (!root.Blob || !URLCtor || typeof URLCtor.createObjectURL !== 'function') {
        throw new Error('blob unsupported');
      }
      var blob = new root.Blob([json], { type: 'application/json;charset=utf-8' });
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
        try { URLCtor.revokeObjectURL(url); } catch (e) { }
      }, 1000);
    } catch (e) {
      if (link && link.parentNode) link.parentNode.removeChild(link);
      if (url) {
        try { URLCtor.revokeObjectURL(url); } catch (ignore) { }
      }
      setStatus('浏览器没能创建下载，请换一个浏览器或允许本站下载文件。', 'error');
      return;
    }

    var saved = true;
    try {
      storage.setItem(LAST_EXPORT_KEY, now.toISOString());
    } catch (e) {
      saved = false;
    }
    refreshLastExport();

    var count = Object.keys(backup.data).length;
    var message = '已导出 ' + count + ' 个键（' + formatKB(utf8Bytes(json)) + '）：' + fileName;
    if (!saved) message += '；但上次导出时间没能写进本机。';
    setStatus(message, saved ? 'ok' : 'error');
  }

  function resetFileInput() {
    try { dom.fileInput.value = ''; } catch (e) { }
  }

  function handleImportText(text) {
    var result;
    try {
      result = importBackup(text, storage);
    } catch (e) {
      result = {
        ok: false,
        error: '导入过程中出现意外，未写入数据。',
        imported: 0,
        skipped: 0
      };
    }

    if (!result.ok) {
      setStatus('导入失败：' + result.error, 'error');
      return;
    }

    refresh();
    var message = '导入 ' + result.imported + ' 项，跳过 ' + result.skipped + ' 项（键不认）。';
    setStatus(message, result.imported ? 'ok' : '');
  }

  function onFileChange() {
    var file = dom.fileInput.files && dom.fileInput.files[0];
    if (!file) return;
    resetFileInput();

    if (!storage) {
      setStatus('浏览器不允许写入本地存储，无法导入。', 'error');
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
        setStatus('导入过程中出现意外，未写入数据。', 'error');
      }
    };
    reader.onerror = function () {
      setStatus('读取文件失败，请重新选择备份文件。', 'error');
    };

    try {
      reader.readAsText(file, 'utf-8');
    } catch (e) {
      setStatus('读取文件失败，请重新选择备份文件。', 'error');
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

  function clearLastExport() {
    if (!storage) return;
    try {
      storage.removeItem(LAST_EXPORT_KEY);
    } catch (e) {
      setStatus('清除上次导出时间失败。', 'error');
      return;
    }
    refreshLastExport();
    setStatus('已清除上次导出时间记录。', 'ok');
  }

  function clearItem(item) {
    if (!storage) return;
    var keys;
    if (item.type === 'group') {
      keys = keysWithPrefix(item.prefix);
      if (keys === null) {
        setStatus('读取本地存储失败，没有清除。', 'error');
        return;
      }
    } else {
      keys = [item.key];
    }

    if (!keys.length) {
      setStatus('「' + item.name + '」现在没有数据。', '');
      refresh();
      return;
    }

    var message = '确定清除「' + item.name + '」吗？\n\n';
    if (item.type === 'group') message += '会删除 ' + keys.length + ' 个字的缓存。\n';
    message += '清除后不能撤销，建议先导出备份。';
    if (!root.confirm(message)) return;

    var result = removeStoredKeys(storage, keys);
    refresh();
    if (!result.ok) setStatus('清除未完成：' + result.error, 'error');
    else setStatus('已清除「' + item.name + '」。', 'ok');
  }

  function clearAll() {
    if (!storage) return;
    var count = snapshot ? snapshot.keyCount : 0;
    var hasTime = !!readRawCurrent(LAST_EXPORT_KEY);
    var message = '确定清空这台设备上的全部工具数据吗？\n\n'
      + '会删除 ' + count + ' 个数据键'
      + (hasTime ? '，以及「上次导出时间」记录' : '')
      + '，包括词表、生词本、打卡、课程表和笔画缓存。\n'
      + '清空后不能撤销，建议先导出备份。';
    if (!root.confirm(message)) return;

    var result = clearAllData(storage);
    refresh();

    if (!result.ok) {
      setStatus('清空未完成：' + result.error, 'error');
      return;
    }
    var done = '已清空 ' + result.removedData + ' 项数据';
    if (result.metaRemoved) done += '，并清掉上次导出时间记录';
    setStatus(done + '。', 'ok');
  }

  function onStorageEvent(event) {
    if (event && event.key && !isAllowedKey(event.key) && event.key !== LAST_EXPORT_KEY) return;
    if (storageRefreshTimer) clearTimeout(storageRefreshTimer);
    storageRefreshTimer = setTimeout(function () {
      storageRefreshTimer = null;
      refresh();
      if (snapshot && !snapshot.storageError) setStatus('检测到另一个标签页改动了数据，列表已刷新。', '');
    }, 80);
  }

  function bindEvents() {
    dom.export.addEventListener('click', onExport);
    dom.importBtn.addEventListener('click', onImportClick);
    dom.clearAll.addEventListener('click', clearAll);
    dom.clearLastExport.addEventListener('click', clearLastExport);
    dom.fileInput.addEventListener('change', onFileChange);
    dom.viewClose.addEventListener('click', closeViewer);
    dom.viewOverlay.addEventListener('click', function (event) {
      if (event.target === dom.viewOverlay) closeViewer();
    });
    document.addEventListener('keydown', onDocumentKeydown);
    if (root.addEventListener) root.addEventListener('storage', onStorageEvent);
  }

  function init() {
    if (initialized) return;
    initialized = true;

    dom.status = $('status');
    dom.export = $('export');
    dom.importBtn = $('import');
    dom.clearAll = $('clearAll');
    dom.lastExport = $('lastExport');
    dom.clearLastExport = $('clearLastExport');
    dom.dataTotal = $('dataTotal');
    dom.dataRows = $('dataRows');
    dom.fileInput = $('fileInput');
    dom.viewOverlay = $('viewOverlay');
    dom.viewTitle = $('viewTitle');
    dom.viewKey = $('viewKey');
    dom.viewContent = $('viewContent');
    dom.viewClose = $('viewClose');

    if (!dom.dataRows || !dom.status || !dom.export) return;

    storage = getLocalStorage();
    bindEvents();
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : this);
