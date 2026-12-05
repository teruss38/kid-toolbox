/* Service Worker 注册（所有页面共用）
   线上：装 SW，离线可开；有新版本接管时自动刷一次。
   本地（localhost / 127.0.0.1）：不装，还会把以前装的清掉——
   否则 SW 的「缓存优先」会把改过的 JS 喂回旧版本，改完页面看不到变化。 */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol.indexOf('http') !== 0) return;

  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (isLocal) {
    try {
      navigator.serviceWorker.getRegistrations().then(function (rs) {
        rs.forEach(function (r) { r.unregister(); });
      }).catch(function () {});
      if (window.caches && caches.keys) {
        caches.keys().then(function (ks) {
          ks.forEach(function (k) { caches.delete(k); });
        }).catch(function () {});
      }
    } catch (e) { /* 隐私模式就算了 */ }
    return;
  }

  window.addEventListener('load', function () {
    /* 用脚本自身的位置算 sw.js，项目站（/kid-toolbox/）和用户站都能用 */
    var swUrl = new URL('../sw.js', document.currentScript ? document.currentScript.src : location.href).href;
    navigator.serviceWorker.register(swUrl).then(function () {
      if (navigator.serviceWorker.controller) {
        var reloaded = false;
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          if (reloaded) return;
          reloaded = true;
          location.reload();
        });
      }
    }).catch(function () { /* 注册失败不影响使用 */ });
  });
})();
