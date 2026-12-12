/* Our own support chat, opened by "Talk to us" buttons (window.gsChat.open()). No corner bubble.
   It starts quietly once the page has loaded so a reply from us can show a dot on the button. */
(function () {
  if (window.top !== window || window.__gsChat) return; window.__gsChat = 1;
  var st = document.createElement('style');
  st.textContent = '#talkUs.has-reply,[data-chat].has-reply{position:relative}#talkUs.has-reply::after,[data-chat].has-reply::after{content:"";position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:#E5484D;box-shadow:0 0 0 2px var(--panel,#fff)}';
  document.head.appendChild(st);
  var mod = null;
  function load() { return mod || (mod = import('/assets/gs-chat.js')); }
  window.gsChat = { open: function () { load().then(function (m) { m.open(); }); } };
  var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1500); };
  window.addEventListener('load', function () { idle(function () { load(); }); });
})();
