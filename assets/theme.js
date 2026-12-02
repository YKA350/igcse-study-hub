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
