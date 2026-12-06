/* Install-as-app helper: registers the service worker and shows an "Install app" pill (app top bar and landing header). */
(function () {
  if (window.gsPwa) return; window.gsPwa = true;
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    addEventListener('load', function () { navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {}); });
  }
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) { document.addEventListener('DOMContentLoaded', function () { var sct = document.getElementById('install'); if (sct) sct.hidden = true; }); return; }
  var ua = navigator.userAgent || '';
  var ios = (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  var dp = null, done = false, pop = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dp = e; sched(); });
  addEventListener('appinstalled', function () { done = true; dp = null; var b = document.getElementById('gsInstall'); if (b) b.remove(); if (pop) pop.hidden = true; });
  var st = document.createElement('style');
  st.textContent = '#gsInstall{white-space:nowrap;cursor:pointer;flex:none}#gsInstall.tab{font-weight:800}#gsInstall.btn{border:0}' +
    '#gsInstPop{position:fixed;z-index:2147483000;width:min(260px,calc(100vw - 24px));box-sizing:border-box;background:var(--panel,#fff);color:var(--ink,#1E1B3A);border:1px solid var(--line,#E7E4F5);border-radius:18px;padding:14px 16px;box-shadow:0 16px 40px rgba(30,10,80,.28);font:700 14px/1.45 "Nunito",system-ui,sans-serif}' +
    '#gsInstPop[hidden]{display:none}@media (max-width:480px){#gsInstall.btn .gsl{display:none}#gsInstall.btn{padding-left:10px;padding-right:10px}}';
  (document.head || document.documentElement).appendChild(st);
  function can() { return !done && (dp || ios); }
  function inject() {
    if (!document.body || !can()) return;
    var b = document.getElementById('gsInstall'), t = document.getElementById('themeBtn'), tm = document.getElementById('gsTimerBtn'), h = document.querySelector('header.top .wrap > .tt');
    var ref = t ? (tm && tm.parentNode === t.parentNode ? tm : t) : h; if (!ref || !ref.parentNode) return;
    if (b && b.parentNode === ref.parentNode && b.nextElementSibling === ref) return;
    if (!b) { b = document.createElement('button'); b.id = 'gsInstall'; b.type = 'button'; b.innerHTML = '⬇ Install<span class="gsl"> app</span>'; b.title = 'Install GCSE Study as an app'; b.className = t ? 'tab nav' : 'btn sm ghost'; }
    ref.parentNode.insertBefore(b, ref);
  }
  var q = 0; function sched() { if (!q) q = requestAnimationFrame(function () { q = 0; inject(); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#gsInstall,.gs-install-now');
    if (!b) { if (pop && !pop.hidden && !e.target.closest('#gsInstPop')) pop.hidden = true; return; }
    if (!dp && !ios) { var tg = document.getElementById('install-steps'); if (tg) { tg.classList.remove('flash'); void tg.offsetWidth; tg.classList.add('flash'); } return; }
    if (dp) { var p = dp; dp = null; p.prompt(); (p.userChoice || Promise.resolve()).then(function () { sched(); var x = document.getElementById('gsInstall'); if (x) x.remove(); document.querySelectorAll('.gs-install-now').forEach(function (n) { n.hidden = true; }); }); return; }
    if (!pop) { pop = document.createElement('div'); pop.id = 'gsInstPop'; pop.setAttribute('role', 'dialog'); pop.hidden = true;
      pop.innerHTML = 'Tap <b>Share</b> <span aria-hidden="true">⬆️</span>, then <b>Add to Home Screen</b>.'; document.body.appendChild(pop); }
    pop.hidden = !pop.hidden; var r = b.getBoundingClientRect();
    pop.style.left = Math.max(12, Math.min(innerWidth - pop.offsetWidth - 12, r.right - pop.offsetWidth)) + 'px'; pop.style.top = (r.bottom + 8) + 'px';
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) pop.hidden = true; });
  function init() { inject(); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
