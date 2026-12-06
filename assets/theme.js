/* GCSE Study theme: light / dark. Saved choice in localStorage "gs-theme" ("light" | "dark");
   no saved choice = follow the device. Applies html[data-theme]; pages put dark colours under
   :root[data-theme=dark] and @media (prefers-color-scheme:dark){:root:not([data-theme=light])}. */
(function () {
  var KEY = 'gs-theme', root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function sys() { return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  function apply(t) { if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme'); }
  apply(saved());
  // inside the app's reader the app's own toggle is used, so hide the page's extra one
  try { if (window.self !== window.top) { root.classList.add('gs-framed'); var st = document.createElement('style'); st.textContent = '.gs-framed #gs-tt{display:none!important}'; (document.head || root).appendChild(st); } } catch (e) {}
  window.gsTheme = {
    get: function () { return saved() || sys(); },
    set: function (t) { try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); window.dispatchEvent(new Event('gs-theme')); },
    toggle: function () { this.set(this.get() === 'dark' ? 'light' : 'dark'); }
  };
  // keep iframes / other tabs in step
  window.addEventListener('storage', function (e) { if (e.key === KEY) { apply(e.newValue); window.dispatchEvent(new Event('gs-theme')); } });
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { window.dispatchEvent(new Event('gs-theme')); });
})();

// ---- bubble cursor (mouse/trackpad only): a soap-bubble ring that trails a small dot ----
(function () {
  try {
    if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var css = '.gs-cur,.gs-cur *:not(input):not(textarea):not(select):not([contenteditable=true]):not([contenteditable=""]){cursor:none!important}' +
      '#gs-cd,#gs-cr{position:fixed;left:0;top:0;pointer-events:none;z-index:2147483647;border-radius:50%;opacity:0;transition:opacity .25s}' +
      '#gs-cd{width:8px;height:8px;margin:-4px 0 0 -4px;background:#6D5DD3;box-shadow:0 0 0 2px rgba(255,255,255,.9);transition:opacity .25s,width .2s,height .2s,margin .2s}' +
      '#gs-cr{width:38px;height:38px;margin:-19px 0 0 -19px;border:1.5px solid rgba(109,93,211,.55);' +
      'background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.75) 0 12%,rgba(255,255,255,0) 30%),radial-gradient(circle at 50% 50%,rgba(176,103,201,0) 55%,rgba(176,103,201,.18) 100%);' +
      'box-shadow:inset 0 0 8px rgba(109,93,211,.18);transition:opacity .25s,width .25s cubic-bezier(.3,1.5,.5,1),height .25s cubic-bezier(.3,1.5,.5,1),margin .25s cubic-bezier(.3,1.5,.5,1),background-color .25s,border-color .25s}' +
      '.gs-cur-on #gs-cd,.gs-cur-on #gs-cr{opacity:1}' +
      '.gs-cur-link #gs-cr{width:60px;height:60px;margin:-30px 0 0 -30px;background-color:rgba(109,93,211,.12);border-color:rgba(109,93,211,.8)}' +
      '.gs-cur-link #gs-cd{width:0;height:0;margin:0}' +
      '.gs-cur-down #gs-cr{width:28px;height:28px;margin:-14px 0 0 -14px}' +
      '.gs-cur-text #gs-cd,.gs-cur-text #gs-cr{opacity:0!important}' +
      ':root[data-theme=dark] #gs-cd{background:#A99BFF;box-shadow:0 0 0 2px rgba(20,17,31,.9)}:root[data-theme=dark] #gs-cr{border-color:rgba(169,155,255,.6)}' +
      ':root[data-theme=dark].gs-cur-link #gs-cr{background-color:rgba(169,155,255,.14);border-color:rgba(169,155,255,.9)}' +
      '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) #gs-cd{background:#A99BFF;box-shadow:0 0 0 2px rgba(20,17,31,.9)}:root:not([data-theme=light]) #gs-cr{border-color:rgba(169,155,255,.6)}}' +
      '@media print{#gs-cd,#gs-cr{display:none}}';
    function init() {
      if (document.getElementById('gs-cr') || !document.body) return;
      var root = document.documentElement, st = document.createElement('style');
      st.textContent = css; (document.head || root).appendChild(st);
      var dot = document.createElement('div'), ring = document.createElement('div');
      dot.id = 'gs-cd'; ring.id = 'gs-cr'; dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ring); document.body.appendChild(dot);
      var tx = -100, ty = -100, x = -100, y = -100, k = reduce ? 1 : 0.2, running = false;
      var CLICK = 'a,button,[role=button],[role=tab],[role=option],label,summary,select,.opt,.card,.tab,[onclick],[tabindex]:not([tabindex="-1"])';
      var TEXT = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true],[contenteditable=""]';
      function loop() {
        x += (tx - x) * k; y += (ty - y) * k;
        ring.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) requestAnimationFrame(loop); else running = false;
      }
      addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        tx = e.clientX; ty = e.clientY;
        dot.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
        if (!root.classList.contains('gs-cur')) { root.classList.add('gs-cur'); x = tx; y = ty; }
        root.classList.add('gs-cur-on');
        var t = e.target && e.target.closest ? e.target : null;
        root.classList.toggle('gs-cur-text', !!(t && t.closest(TEXT)) || (t && t.tagName === 'IFRAME'));
        root.classList.toggle('gs-cur-link', !!(t && t.closest(CLICK)));
        if (!running) { running = true; requestAnimationFrame(loop); }
      }, { passive: true });
      document.addEventListener('mouseout', function (e) { if (!e.relatedTarget || e.relatedTarget.tagName === 'IFRAME') root.classList.remove('gs-cur-on'); });
      addEventListener('blur', function () { root.classList.remove('gs-cur-on'); });
      addEventListener('pointerdown', function () { root.classList.add('gs-cur-down'); });
      addEventListener('pointerup', function () { root.classList.remove('gs-cur-down'); });
    }
    if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
  } catch (e) {}
})();
