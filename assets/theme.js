/* 全站明亮/暗黑模式切换（ES5、无网络、file:// 可用）
   机制：<html data-theme="light|dark"> 驱动所有主题样式（见 assets/theme.css 及各页样式）。
   首次访问跟随系统 prefers-color-scheme；用户点过按钮后记住选择（localStorage: kt.theme）。
   本脚本同步执行、放在 <head> 靠前，避免 FOUC。 */
(function () {
  var KEY = 'kt.theme';
  var root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function systemDark() { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
  function apply() {
    var t = saved();
    if (t !== 'dark' && t !== 'light') t = systemDark() ? 'dark' : 'light';
    root.setAttribute('data-theme', t);
    root.style.colorScheme = t;           // 让浏览器原生控件（滚动条/表单）也跟着
    return t;
  }
  apply();                                 // 同步执行，head 里就设好，避免 FOUC
  function mount() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ktThemeBtn';
    btn.className = 'kt-theme-btn';
    function paint() {
      var dark = root.getAttribute('data-theme') === 'dark';
      btn.textContent = dark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', dark ? '切换到明亮模式' : '切换到暗黑模式');
      btn.title = dark ? '明亮模式' : '暗黑模式';
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
    paint();
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      root.style.colorScheme = next;
      try { localStorage.setItem(KEY, next); } catch (e) {}
      paint();
    });
    document.body.appendChild(btn);
    // 没存过偏好时，跟随系统实时变化
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () { if (!saved()) { apply(); paint(); } };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();