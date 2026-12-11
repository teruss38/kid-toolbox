/* 小朋友工具箱 · Service Worker
   目标：装上主屏后断网也能开；不缓存任何用户数据（本站本来也不收集）。
   策略：
   - 页面导航（HTML）：网络优先，断了用缓存兜底 → 内容永远新鲜，断网也能开
   - 静态资源（css/js/png/woff2）：缓存优先 + 后台更新 → 秒开
   - 只处理同源 GET
*/
const VERSION = 'v3.92.0';
const CACHE = 'kt-' + VERSION;

/* 首屏外壳：装 SW 时就抓下来 */
const PRECACHE = [
  './',
  'index.html',
  '404.html',
  'assets/style.css',
  'assets/board.css',
  'assets/theme.js',
  'assets/theme.css',
  'assets/favicon.svg',
  'manifest.webmanifest',
  'tianzige/index.html',
  'tianzige/app.js',
  'tianzige/style.css',
  'words/index.html',
  'words/app.js',
  'words/learn/index.html',
  'words/learn/style.css',
  'words/learn/app.js',
  'sheet/index.html',
  'data/textbook.js',
  'data/textbook-zh.js',
  'data/zh-charlist-g1a.js',
  'data/zh-words-g1a.js',
  'data/recite.js',
  'data/zh-detail.js',
  'data/zh-radical.js',
  'data/zh-plus-stroke.js',
  'data/textbook-math.js',
  'data/textbook-mor.js',
  'data/textbook-sci.js',
  'data/quiz-mor.js',
  'data/quiz-sci.js',
  'data/quiz-zh.js',
  'data/pinyin.js',
  'assets/textbook-ui.js',
  'assets/syllable.js',
  'schulte/index.html',
  'schulte/app.js',
  'kousuan/index.html',
  'kousuan/app.js',
  'kousuan/style.css',
  'mathpaper/index.html',
  'mathpaper/app.js',
  'mathpaper/style.css',
  'aoshu/index.html',
  'aoshu/app.js',
  'aoshu/style.css',
  'aoshu/bank.js',
  'review/index.html',
  'review/app.js',
  'review/style.css',
  'make10/index.html',
  'make10/app.js',
  'make10/style.css',
  'mathfun/index.html',
  'mathfun/app.js',
  'mathfun/style.css',
  'daka/index.html',
  'daka/app.js',
  'shizi/index.html',
  'shizi/app.js',
  'bishun/index.html',
  'bishun/app.js',
  'bishun/style.css',
  'kebiao/index.html',
  'kebiao/app.js',
  'kebiao/style.css',
  'mydata/index.html',
  'mydata/app.js',
  'mydata/style.css',
  'cuoti/index.html',
  'cuoti/app.js',
  'cuoti/style.css',
  'dictation/index.html',
  'dictation/app.js',
  'dictation/style.css',
  'pinyin/index.html',
  'pinyin/app.js',
  'pinyin/style.css',
  'data/phonics.js',
  'phonics/index.html',
  'phonics/app.js',
  'phonics/style.css',
  'blank/index.html',
  'blank/app.js',
  'blank/style.css',
  'kongbi/index.html',
  'kongbi/app.js',
  'kongbi/style.css',
  'koujue/index.html',
  'koujue/app.js',
  'koujue/style.css',
  'week/index.html',
  'week/app.js',
  'exam/index.html',
  'exam/app.js',
  'exam/figures.js',
  'exam/scene-icons.js',
  'exam/style.css',
  'bank/index.html',
  'bank/app.js',
  'bank/style.css',
  'report/index.html',
  'report/app.js',
  'report/style.css',
  'assets/pwa.js',
  'assets/share.js',
  'data/prereq.js',
  'data/kmap.js',
  'graph/index.html',
  'graph/app.js',
  'graph/graphview.js',
  'graph/style.css',
  'geom/index.html',
  'geom/app.js',
  'geom/style.css',
  'tianzige/tianzige.html',
  'zuoxi/zuoxi.html',
  'readwrite/readwrite.html',
  'mathpaper/juan.html',
  'assets/mistakes.js',
  'assets/review-streak.js',
  'assets/kmap-diag.js',
  'assets/stats.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* 页面导航：网络优先 */
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match('index.html'))
        )
    );
    return;
  }

  /* 静态资源：缓存优先 + 后台刷新 */
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
