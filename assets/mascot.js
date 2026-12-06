/* Bubbles, the GCSE Study mascot.
   <div data-bub></div>            -> becomes a mascot (size/position set by the page)
   <div data-bub data-hi="A|B">     -> custom things it says when tapped
   <script src="/assets/mascot.js" data-float> -> also adds a small one in the bottom corner (not inside iframes)
   window.gsMascot.say(text, "yay"|"sad"), .shy(true|false)
   Reacts to document event "gs-ans" (detail: true/false). */
(function () {
  if (window.gsMascot) return;
  var me = document.currentScript, n = 0, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = '.bub{position:relative;display:block;width:96px;height:96px;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:gsbob 4s ease-in-out infinite;outline-offset:4px;border-radius:50%}' +
    '.bub svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 10px 18px rgba(30,10,80,.28))}' +
    '.bub .lid{transform-origin:center;transform:scaleY(0);transition:transform .08s}.bub.blink .lid,.bub.shy .lid{transform:scaleY(1)}' +
    '.bub.shy .lid{transition:transform .2s}.bub .m-o,.bub .m-s{display:none}.bub.sad .m-n,.bub.yay .m-n{display:none}.bub.sad .m-o,.bub.yay .m-s{display:block}' +
    '.bub.yay{animation:gsjump .7s cubic-bezier(.3,1.6,.5,1)}.bub.sad{animation:gswob .5s ease}' +
    '.bub .say{position:absolute;right:calc(100% - 6px);bottom:70%;background:#fff;color:#1E1B3A;font:800 13.5px/1.3 "Nunito","Segoe UI",system-ui,sans-serif;padding:8px 12px;border-radius:14px 14px 4px 14px;white-space:nowrap;box-shadow:0 8px 20px rgba(20,10,60,.2);opacity:0;transform:translateY(6px) scale(.9);transition:.25s;pointer-events:none;z-index:3}' +
    '.bub.say-r .say{right:auto;left:calc(100% - 6px);border-radius:14px 14px 14px 4px}' +
    '.bub .say.on{opacity:1;transform:none}' +
    '.bub-float{position:fixed!important;right:18px;bottom:18px;width:62px!important;height:62px!important;z-index:60;transition:opacity .3s,transform .3s}' +
    'body:has(#gs-tt) .bub-float{right:78px}.bub-float.away{opacity:0;transform:translateY(30px) scale(.6);pointer-events:none}' +
    '@keyframes gsbob{50%{transform:translateY(-6px)}}@keyframes gsjump{40%{transform:translateY(-24px) scale(1.06)}}@keyframes gswob{25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}' +
    '@media (prefers-reduced-motion:reduce){.bub,.bub.yay,.bub.sad{animation:none}}@media print{.bub{display:none!important}}';
  function svg() {
    var id = 'gsbg' + (n++);
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/>' +
      '<stop offset=".45" stop-color="#C9BCFF"/><stop offset="1" stop-color="#7B61E8"/></radialGradient></defs>' +
      '<circle cx="50" cy="52" r="44" fill="url(#' + id + ')" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>' +
      '<ellipse cx="32" cy="28" rx="11" ry="6" fill="#fff" opacity=".85" transform="rotate(-30 32 28)"/><circle cx="76" cy="70" r="3" fill="#fff" opacity=".7"/>' +
      '<circle cx="38" cy="50" r="10" fill="#fff"/><circle cx="62" cy="50" r="10" fill="#fff"/>' +
      '<g class="pup"><circle cx="38" cy="51" r="5" fill="#1E1B3A"/><circle cx="36.5" cy="49" r="1.6" fill="#fff"/></g>' +
      '<g class="pup"><circle cx="62" cy="51" r="5" fill="#1E1B3A"/><circle cx="60.5" cy="49" r="1.6" fill="#fff"/></g>' +
      '<rect class="lid" x="27" y="39" width="22" height="22" rx="11" fill="#9D88F2" style="transform-box:fill-box"/>' +
      '<rect class="lid" x="51" y="39" width="22" height="22" rx="11" fill="#9D88F2" style="transform-box:fill-box"/>' +
      '<circle cx="28" cy="66" r="5" fill="#FF9EC4" opacity=".7"/><circle cx="72" cy="66" r="5" fill="#FF9EC4" opacity=".7"/>' +
      '<path class="m-n" d="M43 68q7 6 14 0" fill="none" stroke="#1E1B3A" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="m-s" d="M40 66q10 12 20 0z" fill="#1E1B3A"/><ellipse class="m-o" cx="50" cy="70" rx="4.5" ry="5.5" fill="#1E1B3A"/></svg>';
  }
  function build(el) {
    el.removeAttribute('data-bub'); el.classList.add('bub');
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'Bubbles, the GCSE Study mascot');
    el.innerHTML = '<span class="say" aria-live="polite"></span>' + svg();
  }
  function mountAll(root) { [].forEach.call((root || document).querySelectorAll('[data-bub]'), build); }
  function all() { return [].slice.call(document.querySelectorAll('.bub')); }
  function visible(b) { var r = b.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && !b.classList.contains('away'); }
  function main() { var v = all().filter(visible); return v.filter(function (b) { return !b.classList.contains('bub-float'); })[0] || v[0]; }
  var tids = new WeakMap();
  function say(t, mood, b) {
    b = b || main(); if (!b) return; var s = b.querySelector('.say'); if (!s) return;
    var r = b.getBoundingClientRect(); b.classList.toggle('say-r', r.left < 200);
    s.textContent = t; s.classList.add('on'); b.classList.remove('yay', 'sad'); void b.offsetWidth;
    if (mood && !reduce) b.classList.add(mood);
    clearTimeout(tids.get(b)); tids.set(b, setTimeout(function () { s.classList.remove('on'); b.classList.remove('yay', 'sad'); }, 2400));
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var HI = ["Hi! I'm Bubbles 👋", "You've got this!", 'One chapter at a time 🫧', 'Small steps, big grades!', 'Take a break if you need one'];
  var GOOD = ['Nailed it!', 'Yes! 🎉', 'Big brain!', 'Spot on!'], BAD = ['So close!', 'Nearly! Read the why', "Next one's yours"];
  function init() {
    if (!document.body) return;
    var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
    mountAll();
    new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (x) { if (x.nodeType === 1) { if (x.hasAttribute('data-bub')) build(x); mountAll(x); } }); }); })
      .observe(document.body, { childList: true, subtree: true });
    var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
    if (((me && me.hasAttribute('data-float')) || document.body.hasAttribute('data-bub-float')) && !framed) {
      var f = document.createElement('div'); f.className = 'bub-float'; f.setAttribute('data-bub', '');
      if (me.getAttribute('data-hi')) f.setAttribute('data-hi', me.getAttribute('data-hi'));
      document.body.appendChild(f); build(f);
      // step aside while scrolling down, come back when scrolling up or stopping
      var y0 = scrollY, t;
      addEventListener('scroll', function () { var y = scrollY; if (y > y0 + 4) f.classList.add('away'); else if (y < y0 - 4) f.classList.remove('away'); y0 = y;
        clearTimeout(t); t = setTimeout(function () { f.classList.remove('away'); }, 900); }, { passive: true });
    }
    // eyes follow the pointer
    var px = -1, py = -1, raf = 0;
    function look() { raf = 0; all().forEach(function (b) { var r = b.getBoundingClientRect(); if (!r.width) return;
      var dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, m = Math.min(4.5, d / 40);
      [].forEach.call(b.querySelectorAll('.pup'), function (p) { p.setAttribute('transform', 'translate(' + (dx / d * m).toFixed(1) + ' ' + (dy / d * m).toFixed(1) + ')'); }); }); }
    addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look); }, { passive: true });
    // blink now and then
    if (!reduce) (function blink() { all().forEach(function (b) { if (!b.classList.contains('shy')) { b.classList.add('blink'); setTimeout(function () { b.classList.remove('blink'); }, 140); } }); setTimeout(blink, 2500 + Math.random() * 3500); })();
    function poke(e) { var b = e.target.closest && e.target.closest('.bub'); if (!b) return;
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
      var own = (b.getAttribute('data-hi') || '').split('|').filter(Boolean); say(pick(own.length ? own : HI), 'yay', b); }
    document.addEventListener('click', poke); document.addEventListener('keydown', poke);
    document.addEventListener('gs-ans', function (e) { say(pick(e.detail ? GOOD : BAD), e.detail ? 'yay' : 'sad'); });
  }
  window.gsMascot = { say: say, mount: mountAll, shy: function (on) { all().forEach(function (b) { b.classList.toggle('shy', !!on); }); } };
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
