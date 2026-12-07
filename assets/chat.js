/* Live chat (Tawk.to). Sits bottom-left so it never covers Bubbles; loads after the page is idle. */
(function () {
  if (window.top !== window || window.__gsChat) return; window.__gsChat = 1;
  var Tawk_API = window.Tawk_API = window.Tawk_API || {}; window.Tawk_LoadStart = new Date();
  Tawk_API.customStyle = {visibility: {desktop: {position: 'bl', xOffset: 18, yOffset: 18}, mobile: {position: 'bl', xOffset: 10, yOffset: 10}}};
  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    var s = document.createElement('script'); s.async = true; s.charset = 'UTF-8'; s.setAttribute('crossorigin', '*');
    s.src = 'https://embed.tawk.to/6b160ee22e62633cb2da8c40/1k972ka13'; document.head.appendChild(s);
  }
  window.gsChat = {open: function () {
    var go = function () { try { Tawk_API.showWidget(); Tawk_API.maximize(); } catch (e) {} };
    if (Tawk_API.maximize) go(); else { Tawk_API.onLoad = go; load(); }
  }};
  (window.requestIdleCallback || function (f) { setTimeout(f, 2500); })(load, {timeout: 4000});
})();
