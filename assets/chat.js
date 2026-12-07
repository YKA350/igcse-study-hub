/* Live chat (Tawk.to), loaded only when someone presses "Talk to us". No corner bubble. */
(function () {
  if (window.top !== window || window.__gsChat) return; window.__gsChat = 1;
  var Tawk_API = window.Tawk_API = window.Tawk_API || {}; window.Tawk_LoadStart = new Date();
  Tawk_API.customStyle = {visibility: {desktop: {position: 'br', xOffset: 18, yOffset: 18}, mobile: {position: 'br', xOffset: 10, yOffset: 10}}};
  var started = false;
  function show() { try { Tawk_API.showWidget(); Tawk_API.maximize(); } catch (e) {} }
  Tawk_API.onChatMinimized = function () { try { Tawk_API.hideWidget(); } catch (e) {} };
  Tawk_API.onChatHidden = function () { try { Tawk_API.hideWidget(); } catch (e) {} };
  Tawk_API.onLoad = show;
  window.gsChat = {open: function () {
    if (started) { show(); return; } started = true;
    var s = document.createElement('script'); s.async = true; s.charset = 'UTF-8'; s.setAttribute('crossorigin', '*');
    s.src = 'https://embed.tawk.to/6b160ee22e62633cb2da8c40/1k972ka13'; document.head.appendChild(s);
  }};
})();
