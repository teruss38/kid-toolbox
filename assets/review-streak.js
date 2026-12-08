/* 复习连续天数 —— 共用只读模块（复习卡 / 打卡表 / 舒尔特）。
   数据源 localStorage['kt.review.v1']（复习卡自己的存储），只读不写。
   done 形状：{ itemId: { slotIndex: 时间戳ms } }；老数据里的值 1 当未知日期，不参与连续天数。
   页面里放一个 <p class="rv-streak" hidden></p> 就会自动填「🔁 复习连续 N 天」+ 链接；
   复习卡 app.js 直接调 ReviewStreak.streak(done) 拿更细的展示。 */
(function (global) {
  'use strict';

  var KEY = 'kt.review.v1';

  function dayOf(ts) {
    var d = new Date(ts);
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function addDaysISO(iso, n) {
    var d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function daysSet(done) {
    var set = {};
    if (!done || typeof done !== 'object') return set;
    Object.keys(done).forEach(function (id) {
      var slots = done[id];
      if (!slots || typeof slots !== 'object') return;
      Object.keys(slots).forEach(function (k) {
        var v = slots[k];
        /* 老数据里打勾存的是 1；真时间戳是毫秒级（>1e12），小的当未知日期丢掉 */
        if (typeof v === 'number' && v > 1e12) set[dayOf(v)] = 1;
      });
    });
    return set;
  }
  /* 最长自然日连跑（list 为升序日期串） */
  function bestRun(list) {
    var best = 0, cur = 0, prev = null;
    list.forEach(function (d) {
      if (prev && addDaysISO(prev, 1) === d) cur++;
      else cur = 1;
      if (cur > best) best = cur;
      prev = d;
    });
    return best;
  }
  /* 当前连跑：末次必须在今天或昨天，否则断签归零 */
  function curRun(list, todayISO) {
    if (!list.length) return 0;
    var last = list[list.length - 1];
    if (last !== todayISO && last !== addDaysISO(todayISO, -1)) return 0;
    var cur = 1, i = list.length - 1;
    while (i > 0 && addDaysISO(list[i - 1], 1) === list[i]) { cur++; i--; }
    return cur;
  }
  function streak(done, todayISO) {
    var set = daysSet(done);
    var list = Object.keys(set).sort();
    return {
      cur: curRun(list, todayISO || dayOf(Date.now())),
      best: bestRun(list),
      days: list.length
    };
  }
  function read() {
    try {
      var ls = global.localStorage;
      var o = JSON.parse((ls && ls.getItem(KEY)) || 'null');
      return (o && o.done) ? o.done : {};
    } catch (e) { return {}; }
  }

  /* 自动徽章：页面上 class 带 rv-streak 的元素填链接；没有连续天数就藏着 */
  function renderBadges() {
    if (typeof document === 'undefined') return;
    var els = document.querySelectorAll('.rv-streak');
    if (!els.length) return;
    var s = streak(read());
    for (var i = 0; i < els.length; i++) {
      var elx = els[i];
      while (elx.firstChild) elx.removeChild(elx.firstChild);
      if (s.cur > 0) {
        elx.hidden = false;
        var a = document.createElement('a');
        a.href = '../review/';
        a.textContent = '🔁 复习连续 ' + s.cur + ' 天 · 最好 ' + s.best + ' 天（去复习卡）';
        elx.appendChild(a);
      } else {
        elx.hidden = true;
      }
    }
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderBadges);
    else renderBadges();
  }

  global.ReviewStreak = {
    streak: streak, read: read, dayOf: dayOf, addDaysISO: addDaysISO,
    bestRun: bestRun, curRun: curRun, renderBadges: renderBadges
  };
})(typeof window !== 'undefined' ? window : this);