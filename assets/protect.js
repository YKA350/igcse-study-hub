/* Read-only: block copying, saving and printing of notes and slides */
(function () {
  var st = document.createElement('style');
  st.textContent = 'html,body,body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}' +
    'input,textarea,[contenteditable]{-webkit-user-select:text!important;user-select:text!important}' +
    'img,svg{-webkit-user-drag:none;pointer-events:auto}@media print{html,body{display:none!important}}';
  (document.head || document.documentElement).appendChild(st);
  var ok = function (e) { var t = e.target; return t && t.closest && t.closest('input,textarea,[contenteditable]'); };
  ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!ok(e)) e.preventDefault(); }, true);
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].indexOf(k) > -1) e.preventDefault();
    if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'a'].indexOf(k) > -1 && !ok(e)) e.preventDefault();
  }, true);
  window.addEventListener('beforeprint', function () { document.documentElement.style.display = 'none'; });
  window.addEventListener('afterprint', function () { document.documentElement.style.display = ''; });
})();
