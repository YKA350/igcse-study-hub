/* Bubbles, the GCSE Study mascot.
   <div data-bub></div>            -> becomes a mascot (size/position set by the page)
   <div data-bub data-hi="A|B">     -> custom things it says when tapped
   <script src="/assets/mascot.js" data-float> -> also adds a small one in the bottom corner (not inside iframes)
   window.gsMascot.say(text, "yay"|"sad"), .shy(true|false), .outfit("biology"|"chemistry"|"physics"|"maths"|"humanbio"|"cs"|"geography"|"")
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
    '.bub .say.on{opacity:1;transform:none}.bub .say{display:none!important}' +
    '#gs-say{position:fixed;z-index:2147483645;left:0;top:0;max-width:min(240px,calc(100vw - 16px));background:#fff;color:#1E1B3A;font:800 13.5px/1.3 "Nunito","Segoe UI",system-ui,sans-serif;padding:8px 12px;border-radius:14px;box-shadow:0 8px 20px rgba(20,10,60,.25);opacity:0;transform:translateY(6px) scale(.9);transition:opacity .25s,transform .25s;pointer-events:none}' +
    '#gs-say.on{opacity:1;transform:none}#gs-say::after{content:"";position:absolute;left:var(--ax,50%);width:10px;height:10px;background:#fff;transform:translateX(-50%) rotate(45deg);bottom:-4px}#gs-say.below::after{bottom:auto;top:-4px}' +
    '.gs-ghost{position:fixed;z-index:2147483644;pointer-events:none;margin:0}.gs-ghost svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 14px 22px rgba(30,10,80,.35));transform:scale(1.1) rotate(var(--tilt,0deg));transition:transform .1s}' +
    '.gs-ghost.back{transition:left .6s cubic-bezier(.3,1.6,.5,1),top .6s cubic-bezier(.3,1.6,.5,1)}.bub.lifted svg{visibility:hidden}' +
    '.bub-float{position:fixed!important;right:18px;bottom:18px;width:62px!important;height:62px!important;z-index:60;transition:opacity .3s,transform .3s}' +
    'body:has(#gs-tt) .bub-float{right:78px}.bub-float.away{opacity:0;transform:translateY(30px) scale(.6);pointer-events:none}' +
    '.bub{touch-action:none;user-select:none;-webkit-user-select:none}.bub svg{transition:transform .35s cubic-bezier(.3,1.6,.5,1),opacity .25s}' +
    '.bub:hover svg{transform:scale(1.07) rotate(-4deg)}.bub:active svg{transform:scale(.9,1.08)}' +
    '.bub .hap{display:none}.bub.pet .hap{display:block}.bub.pet .eyes{display:none}.bub .blush{transform-origin:50% 66%;transition:transform .3s}.bub.pet .blush{transform:scale(1.25)}' +
    '.bub.sleep .lid{transform:scaleY(1)}.bub.sleep{animation:gsbreathe 3s ease-in-out infinite}' +
    '.bub .zz{position:absolute;right:-4px;top:-6px;font:900 17px "Nunito",sans-serif;color:#7B61E8;text-shadow:0 0 6px #fff,0 0 2px #fff;opacity:0;pointer-events:none}' +
    '.bub .zz i,.bub .zz b{font-style:normal;font-weight:900;display:inline-block}.bub.sleep .zz{opacity:1}.bub.sleep .zz>*,.bub.sleep .zz{animation:gszz 2.4s ease-in-out infinite}' +
    '.bub.sleep .zz i{animation-delay:.4s;font-size:12px}.bub.sleep .zz b{animation-delay:.8s;font-size:10px}' +
    '.bub.popped svg{transform:scale(1.5)!important;opacity:0}.bub.reform svg{animation:gsform .7s cubic-bezier(.3,1.6,.5,1)}' +
    '.bub.drag{animation:none!important;cursor:grabbing;z-index:99}.bub.drag svg{transform:scale(1.1) rotate(var(--tilt,0deg))!important;transition:transform .1s}' +
    '.bub.spin svg{animation:gsspin .8s cubic-bezier(.3,1.3,.5,1)}' +
    '.gs-pop{position:fixed;z-index:2147483646;pointer-events:none;border-radius:50%;background:radial-gradient(circle at 32% 30%,#fff,#C9BCFF 45%,#7B61E8);border:1px solid rgba(255,255,255,.8);box-shadow:0 4px 10px rgba(30,10,80,.25)}' +
    '@keyframes gsbreathe{50%{transform:scale(1.04,.96)}}@keyframes gszz{0%{transform:translate(0,4px);opacity:0}40%{opacity:1}100%{transform:translate(8px,-14px);opacity:0}}' +
    '@keyframes gsform{0%{transform:scale(0)}100%{transform:scale(1)}}@keyframes gsspin{to{transform:rotate(360deg)}}' +
    '@keyframes gsbob{50%{transform:translateY(-6px)}}@keyframes gsjump{40%{transform:translateY(-24px) scale(1.06)}}@keyframes gswob{25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}' +
    '.bub .arm{transform-box:fill-box;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}.bub .arm.l{transform-origin:100% 30%}.bub .arm.r{transform-origin:0% 30%}' +
    '.bub.yay .arm.l,.bub.wow .arm.l{transform:rotate(55deg)}.bub.yay .arm.r,.bub.wow .arm.r{transform:rotate(-55deg)}.bub.sad .arm.l{transform:rotate(-14deg)}.bub.sad .arm.r{transform:rotate(14deg)}' +
    '.bub.wave .arm.r{animation:gswave .55s ease-in-out 4}.bub.think .arm.r{transform:rotate(-70deg) translate(2px,-6px)}' +
    '.bub .brow,.bub .star,.bub .sweat{display:none}.bub.sad .brow.w,.bub.think .brow.t{display:block}.bub.sad .sweat{display:block;animation:gssweat 1.4s ease-in 1}' +
    '.bub.wow .star{display:block;animation:gstwinkle .6s ease-in-out infinite alternate}.bub.wow .eyes,.bub.wow .hap{display:none}.bub.think .pup{transform:translate(-3px,-3px)}' +
'.bub .paper{display:none;transform-box:fill-box;transform-origin:50% 100%}.bub.mark .paper{display:block;animation:gspaper .5s cubic-bezier(.3,1.5,.5,1)}.bub.mark .m-n,.bub.mark .hap{display:none}' +
    '.bub.mark .arm.l{transform:rotate(62deg) translate(2px,-4px)}.bub.mark .arm.r{transform:rotate(-62deg) translate(-2px,-4px)}.bub.mark svg{animation:gsread 1.8s ease-in-out infinite}' +
    '@keyframes gspaper{from{transform:translateY(24px) scale(.6);opacity:0}to{transform:none;opacity:1}}@keyframes gsread{50%{transform:rotate(-2.500deg)}}' +
    '.bub.jelly svg{animation:gsjelly .75s cubic-bezier(.3,1.4,.5,1)}' +
    '@keyframes gsjelly{0%{transform:scale(1)}18%{transform:scale(1.16,.82)}38%{transform:scale(.88,1.14)}58%{transform:scale(1.07,.95)}78%{transform:scale(.97,1.03)}100%{transform:scale(1)}}' +
    '@keyframes gswave{50%{transform:rotate(-65deg)}}@keyframes gssweat{0%{opacity:0;transform:translateY(-4px)}30%{opacity:1}100%{opacity:.9;transform:translateY(5px)}}@keyframes gstwinkle{to{transform:scale(1.2);opacity:.85}}' +
    '@media (prefers-reduced-motion:reduce){.bub,.bub.yay,.bub.sad{animation:none}.bub.mark svg,.bub.mark .paper,.bub.jelly svg,.bub.wave .arm.r,.bub.wow .star{animation:none}}@media print{.bub{display:none!important}}';
  function svg() {
    var id = 'gsbg' + (n++);
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/>' +
      '<stop offset=".45" stop-color="#C9BCFF"/><stop offset="1" stop-color="#7B61E8"/></radialGradient><radialGradient id="' + id + 'd" cx="50%" cy="38%" r="62%"><stop offset=".72" stop-color="#4B2FC4" stop-opacity="0"/><stop offset="1" stop-color="#4B2FC4" stop-opacity=".28"/></radialGradient></defs>' +
      '<ellipse class="arm l" cx="8" cy="66" rx="7" ry="11" fill="#9D88F2" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><ellipse class="arm r" cx="92" cy="66" rx="7" ry="11" fill="#9D88F2" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>' +
      '<circle cx="50" cy="52" r="44" fill="url(#' + id + ')" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>' +
      '<circle cx="50" cy="52" r="44" fill="url(#' + id + 'd)"/><path d="M24 76Q50 98 76 76" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="32" cy="28" rx="11" ry="6" fill="#fff" opacity=".85" transform="rotate(-30 32 28)"/><circle cx="76" cy="70" r="3" fill="#fff" opacity=".7"/>' +
      '<g class="eyes"><circle cx="38" cy="50" r="10" fill="#fff"/><circle cx="62" cy="50" r="10" fill="#fff"/>' +
      '<g class="pup"><circle cx="38" cy="51" r="5" fill="#1E1B3A"/><circle cx="36.5" cy="49" r="1.6" fill="#fff"/></g>' +
      '<g class="pup"><circle cx="62" cy="51" r="5" fill="#1E1B3A"/><circle cx="60.5" cy="49" r="1.6" fill="#fff"/></g>' +
      '<rect class="lid" x="27" y="39" width="22" height="22" rx="11" fill="#9D88F2" style="transform-box:fill-box"/>' +
      '<rect class="lid" x="51" y="39" width="22" height="22" rx="11" fill="#9D88F2" style="transform-box:fill-box"/></g>' +
      '<g class="hap" fill="none" stroke="#1E1B3A" stroke-width="3.5" stroke-linecap="round"><path d="M30 53q8-10 16 0"/><path d="M54 53q8-10 16 0"/></g>' +
      '<g class="brow w" fill="none" stroke="#1E1B3A" stroke-width="3" stroke-linecap="round"><path d="M28 37l14-4"/><path d="M72 37l-14-4"/></g><g class="brow t" fill="none" stroke="#1E1B3A" stroke-width="3" stroke-linecap="round"><path d="M28 36q10-6 18-1"/><path d="M54 35q8-3 18 2" transform="translate(0 -3)"/></g>' +
      '<g class="star" fill="#FFD84D" stroke="#E0A800" stroke-width="1.4" stroke-linejoin="round" style="transform-box:fill-box;transform-origin:center"><path d="M38 39l3.200 6.400 7 1-5.100 5 1.200 7-6.300-3.400-6.300 3.400 1.200-7-5.100-5 7-1z"/><path d="M62 39l3.200 6.400 7 1-5.100 5 1.200 7-6.300-3.400-6.300 3.400 1.200-7-5.100-5 7-1z"/></g>' +
      '<g class="paper" transform="rotate(-4 50 80)"><rect x="29" y="62" width="42" height="34" rx="4" fill="#fff" stroke="#B9B2E8" stroke-width="1.800"/><path d="M35 70h30M35 76h30M35 82h20" stroke="#C9C4EC" stroke-width="2.200" stroke-linecap="round"/><path d="M35 88h14" stroke="#C9C4EC" stroke-width="2.200" stroke-linecap="round"/></g>' +
      '<path class="sweat" d="M79 32q-5 8 0 11q5-3 0-11z" fill="#8FD8FF" stroke="#4FB0E8" stroke-width="1.200"/>' +
      '<g class="blush"><circle cx="28" cy="66" r="5" fill="#FF9EC4" opacity=".7"/><circle cx="72" cy="66" r="5" fill="#FF9EC4" opacity=".7"/></g>' +
      '<path class="m-n" d="M43 68q7 6 14 0" fill="none" stroke="#1E1B3A" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="m-s" d="M40 66q10 12 20 0z" fill="#1E1B3A"/><ellipse class="m-o" cx="50" cy="70" rx="4.5" ry="5.5" fill="#1E1B3A"/></svg>';
  }
  function build(el) {
    el.removeAttribute('data-bub'); el.classList.add('bub');
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'Bubbles, the GCSE Study mascot');
    el.__fixed = !!norm(el.getAttribute('data-outfit'));
    el.innerHTML = '<span class="say" aria-live="polite"></span><span class="zz" aria-hidden="true">z<i>z</i><b>z</b></span>' + svg();
    dress(el, el.__fixed ? norm(el.getAttribute('data-outfit')) : curOutfit);
  }

  /* ---- outfits: a small accessory per subject, drawn inside the 100x100 viewBox ---- */
  var OUT = {
    biology: '<path d="M50 10Q50 5 51 1" fill="none" stroke="#1F8A47" stroke-width="2.6" stroke-linecap="round"/><path d="M51 4Q60 -1 68 4Q60 11 51 4Z" fill="#37C06A" stroke="#1F8A47" stroke-width="1.4"/><path d="M50 6Q41 1 34 6Q42 12 50 6Z" fill="#5BD487" stroke="#1F8A47" stroke-width="1.4"/>',
    chemistry: '<path d="M14 28Q50 18 86 28" fill="none" stroke="#0F6E7D" stroke-width="5" stroke-linecap="round"/><rect x="26" y="21" width="22" height="15" rx="7.5" fill="#BEEFF5" fill-opacity=".75" stroke="#1C9AAE" stroke-width="3.2"/><rect x="52" y="21" width="22" height="15" rx="7.5" fill="#BEEFF5" fill-opacity=".75" stroke="#1C9AAE" stroke-width="3.2"/><path d="M48 28h4" stroke="#1C9AAE" stroke-width="3"/><path d="M31 26q3-2 6-1" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M14.500 78A44 44 0 0 0 85.500 78Q50 90 14.500 78Z" fill="#fff" stroke="#B9C7D6" stroke-width="1.6" stroke-linejoin="round"/><path d="M41 80.500L50 93L59 80.500Z" fill="#BEEFF5"/><path d="M41 80.500L50 93L59 80.500" fill="none" stroke="#B9C7D6" stroke-width="1.600" stroke-linejoin="round"/><path d="M24 83v6" stroke="#B9C7D6" stroke-width="1.600" stroke-linecap="round"/><circle cx="50" cy="95" r="0" fill="#B9C7D6"/>',
    physics: '<g transform="translate(50 11)"><ellipse rx="27" ry="8.500" fill="none" stroke="#4C6EF5" stroke-width="3.200" transform="rotate(-28)"/><ellipse rx="27" ry="8.500" fill="none" stroke="#7C97FF" stroke-width="3.200" transform="rotate(28)"/><circle r="5.500" fill="#FFD84D" stroke="#4C6EF5" stroke-width="2.200"/><circle cx="-24" cy="-12.500" r="3.600" fill="#fff" stroke="#4C6EF5" stroke-width="2"/><circle cx="24" cy="-12.500" r="3.600" fill="#fff" stroke="#4C6EF5" stroke-width="2"/><circle cx="24" cy="12.500" r="3.600" fill="#fff" stroke="#4C6EF5" stroke-width="2"/></g>',
    maths: '<path d="M36 22v9q14 8 28 0v-9" fill="#F08A24" stroke="#C96A0C" stroke-width="2" stroke-linejoin="round"/><path d="M50 5L82 18L50 31L18 18Z" fill="#FFA94D" stroke="#C96A0C" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 18L78 22V34" fill="none" stroke="#C96A0C" stroke-width="2" stroke-linecap="round"/><circle cx="78" cy="35" r="3" fill="#FFD84D" stroke="#C96A0C" stroke-width="1.2"/>',
    humanbio: '<path d="M80 36C70 28 70 20 76 18C79 17 80 19 80 21C80 19 82 17 85 18C91 20 90 28 80 36Z" fill="#FF5C9A" stroke="#C2336E" stroke-width="1.6" stroke-linejoin="round"/><path d="M78 21q-3 0-3 3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    cs: '<path d="M15 54C13 22 31 11 50 11S87 22 85 54" fill="none" stroke="#334155" stroke-width="4.5" stroke-linecap="round"/><rect x="8" y="45" width="11" height="22" rx="5" fill="#22B8CF" stroke="#334155" stroke-width="2.4"/><rect x="81" y="45" width="11" height="22" rx="5" fill="#22B8CF" stroke="#334155" stroke-width="2.4"/><path d="M87 66Q86 82 66 79" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/><circle cx="63" cy="79" r="4" fill="#22B8CF" stroke="#334155" stroke-width="2"/>',
    geography: '<ellipse cx="50" cy="27" rx="38" ry="8.5" fill="#D9A55B" stroke="#8A5A1E" stroke-width="2.4"/><path d="M29 25C28 8 38 3 50 3S72 8 71 25Q50 31 29 25Z" fill="#E8B96E" stroke="#8A5A1E" stroke-width="2.4" stroke-linejoin="round"/><path d="M29.500 20Q50 26 70.500 20" fill="none" stroke="#2E8B6A" stroke-width="4"/><circle cx="50" cy="19" r="4.600" fill="#fff" stroke="#8A5A1E" stroke-width="1.600"/><path d="M50 15.500l1.500 3.500-1.500 3.500-1.500-3.500z" fill="#E03E3E"/>'
  };
  var SUBJ_RE = /(?:^|[\/#_-])(human-?bio(?:logy)?|biology|chemistry|physics|maths|computer-?science|cs|geography)(?=$|[\/#_.-])/i;
  function norm(k) { k = (k || '').toLowerCase().replace(/[^a-z]/g, ''); if (/^humanbio/.test(k)) return 'humanbio'; if (/^computerscience$|^cs$/.test(k)) return 'cs'; return OUT[k] ? k : ''; }
  function detect() {
    var b = document.body, m, c;
    if (b) { m = (b.className || '').match(/(?:^|\s)s-([a-z]+)/); if (m && (c = norm(m[1]))) return c; if (b.getAttribute('data-subject') && (c = norm(b.getAttribute('data-subject')))) return c; }
    m = location.pathname.match(SUBJ_RE); if (m && (c = norm(m[1]))) return c;
    m = location.hash.match(SUBJ_RE); if (m && (c = norm(m[1]))) return c;
    return '';
  }
  function dress(el, name) {
    var g = el.querySelector('.outfit'); if (g) g.remove();
    if (!name || !OUT[name]) { el.removeAttribute('data-wears'); return; }
    var svgEl = el.querySelector('svg'); if (!svgEl) return;
    var ns = 'http://www.w3.org/2000/svg', t = document.createElementNS(ns, 'g'); t.setAttribute('class', 'outfit');
    t.innerHTML = OUT[name]; svgEl.appendChild(t); el.setAttribute('data-wears', name);
  }
  var curOutfit = '';
  function outfit(name) {
    curOutfit = norm(name) || (name === '' || name == null ? '' : curOutfit);
    all().forEach(function (b) { if (!b.__fixed) dress(b, curOutfit); }); return curOutfit;
  }
  function mountAll(root) { [].forEach.call((root || document).querySelectorAll('[data-bub]'), build); }
  function all() { return [].slice.call(document.querySelectorAll('.bub')); }
  function visible(b) { var r = b.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && !b.classList.contains('away'); }
  function main() { var v = all().filter(visible); return v.filter(function (b) { return !b.classList.contains('bub-float'); })[0] || v[0]; }
  var tids = new WeakMap();
  var sayEl, sayT;
  function place(b) {
    if (!sayEl || !b) return; var r = (b._ghost || b).getBoundingClientRect(), w = sayEl.offsetWidth, h = sayEl.offsetHeight, m = 8;
    var cx = r.left + r.width / 2, left = Math.max(m, Math.min(innerWidth - w - m, cx - w / 2)), below = r.top - h - 12 < m;
    var top = below ? r.bottom + 12 : r.top - h - 12; top = Math.max(m, Math.min(innerHeight - h - m, top));
    sayEl.style.left = left + 'px'; sayEl.style.top = top + 'px'; sayEl.classList.toggle('below', below);
    sayEl.style.setProperty('--ax', Math.max(14, Math.min(w - 14, cx - left)) + 'px');
  }
  function say(t, mood, b) {
    b = b || main(); if (!b) return; if (!t) return;
    if (!sayEl) { sayEl = document.createElement('div'); sayEl.id = 'gs-say'; sayEl.setAttribute('aria-live', 'polite'); document.body.appendChild(sayEl); }
    sayEl.textContent = t; sayEl._for = b; place(b); sayEl.classList.add('on'); b.classList.remove('yay', 'sad', 'wow', 'think'); void b.offsetWidth;
    if (mood && !reduce) b.classList.add(mood);
    clearTimeout(sayT); sayT = setTimeout(function () { sayEl.classList.remove('on'); b.classList.remove('yay', 'sad', 'wow', 'think'); }, 2400);
  }
  addEventListener('scroll', function () { if (sayEl && sayEl.classList.contains('on')) place(sayEl._for); }, { passive: true });
  function ev(k) { try { document.dispatchEvent(new CustomEvent('gs-bub', { detail: k })); } catch (e) {} }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var HI = ["Hi! I'm Bubbles 👋", "You've got this!", "One chapter at a time 🫧", "Small steps, big grades!", "Take a break if you need one", "Even 10 minutes today counts ⏱️", "Mistakes are how your brain learns 🧠", "Future you will say thanks 🙌", "Progress beats perfect.", "Ready when you are!", "Look how far you've come! 🌟", "Stuck? Ask me a question above ⬆️", "Test yourself instead of rereading. It works better 🎯", "Wrong answers? Check the explanation, then retry tomorrow.", "Space it out: 20 minutes a day beats 2 hours the night before.", "Say it out loud like you're teaching a friend 🗣️", "Mix subjects in one session. It keeps your brain sharp.", "Flashcards you get wrong come back sooner. Trust the process 🃏", "Sleep helps memory stick. Don't skip it 😴", "Start with your weakest topic while you're fresh.", "Write the key words from memory, then check your notes ✍️", "Use the exam questions to practise real wording 📝", "Put your phone in another room for 25 minutes 📵", "Explain why, not just what. Examiners love 'because…'", "Do a quick quiz before bed, you'll remember more 🌙", "Read the question twice. Underline the command word!", "Check units and sig figs before you move on 🔢", "Set your exam date so I can plan your countdown 📅"];
  var FUN = ["Did you drink water today? 💧", "I'm 100% bubble 🫧", "Drag me around!", "Tap me 5 times… if you dare", "Double tap me for a spin 🌀", "Pop quiz: how's your streak? 🔥", "I never sleep. I just float 😎", "Snack break? Brain food counts 🍎", "Stretch your shoulders. I'll wait 🧘", "High five! ✋", "I'm on bubble duty all day 🫧", "Shhh, I'm thinking about photosynthesis 🌿", "Achievements are fun. Go grab one 🏆", "Stand up and walk around for a minute 🚶"];
  var GOOD = ['Nailed it!', 'Yes! 🎉', 'Big brain!', 'Spot on!'], BAD = ['So close!', 'Nearly! Read the why', "Next one's yours"];
  function init() {
    if (!document.body) return;
    var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
    curOutfit = detect(); mountAll();
    addEventListener('hashchange', function () { outfit(detect()); });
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
      if (b.classList.contains('mark')) { [].forEach.call(b.querySelectorAll('.pup'), function (p) { p.setAttribute('transform', 'translate(0 3.5)'); }); return; }
      var dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, m = Math.min(4.5, d / 40);
      [].forEach.call(b.querySelectorAll('.pup'), function (p) { p.setAttribute('transform', 'translate(' + (dx / d * m).toFixed(1) + ' ' + (dy / d * m).toFixed(1) + ')'); }); }); }
    addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look); }, { passive: true });
    // blink now and then
    if (!reduce) (function blink() { all().forEach(function (b) { if (!b.classList.contains('shy') && !b.classList.contains('sleep')) { b.classList.add('blink'); setTimeout(function () { b.classList.remove('blink'); }, 140); } }); setTimeout(blink, 2500 + Math.random() * 3500); })();
    // bubbles that float out of the mascot (on cheers and pops)
    function puff(b, k, spread, big) {
      if (reduce || !document.body.animate) return; var r = b.getBoundingClientRect();
      for (var i = 0; i < k; i++) { var d = document.createElement('div'), sz = (big ? 10 : 6) + Math.random() * (big ? 16 : 10);
        d.className = 'gs-pop'; d.style.width = d.style.height = sz + 'px';
        d.style.left = (r.left + r.width / 2 - sz / 2) + 'px'; d.style.top = (r.top + r.height / 2 - sz / 2) + 'px'; document.body.appendChild(d);
        var a = big ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - .5) * 1.6, dist = (big ? 50 : 40) + Math.random() * spread;
        d.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * dist + 'px,' + (Math.sin(a) * dist - (big ? 0 : 30)) + 'px) scale(1)', opacity: 0 }],
          { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = (function (x) { return function () { x.remove(); }; })(d); }
    }
    // tap = say hi; tap fast five times = pop (it comes back); double tap = spin; drag = throw it, it springs home
    var taps = [], dragged = false, hoverT, lastPet = 0;
    function act(b) {
      var now = Date.now(); taps = taps.filter(function (t) { return now - t < 1600; }); taps.push(now);
      if (b.classList.contains('sleep')) { wake(b); return; }
      if (taps.length >= 5) { taps = []; ev('pop'); b.classList.add('popped'); puff(b, 12, 40, true);
        setTimeout(function () { b.classList.remove('popped'); b.classList.add('reform'); say(pick(["I'm back! 🫧", 'Pop! …and I\'m back', "You can't get rid of me 😄"]), 'yay', b);
          setTimeout(function () { b.classList.remove('reform'); }, 800); }, 1200); return; }
      if (taps.length === 2 && now - taps[0] < 380 && !reduce) { ev('spin'); b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); setTimeout(function () { b.classList.remove('spin'); }, 850); say(pick(['Wheee! 🌀', 'Spin!', "I'm dizzy 😵‍💫"]), null, b); return; }
      if (taps.length === 3) { say('Careful, I might pop! 🫧', 'sad', b); return; }
      var own = (b.getAttribute('data-hi') || '').split('|').filter(Boolean); var pool = own.length && Math.random() < .5 ? own : HI.concat(FUN), line = pick(pool), tries = 0; while (line === window.__gsLast && tries++ < 6) line = pick(pool); window.__gsLast = line; say(line, 'yay', b);
    }
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.bub'); if (!b) return; e.preventDefault(); if (dragged) { dragged = false; return; } act(b); });
    document.addEventListener('keydown', function (e) { var b = e.target.closest && e.target.closest('.bub'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); act(b); });
    // drag
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.bub'); if (!b || e.button) return;
      var x0 = e.clientX, y0 = e.clientY, on = false, lx = x0;
      var ghost, gr;
      function mv(ev) { var dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!on && Math.hypot(dx, dy) > 6) { on = true; gr = b.getBoundingClientRect();
          ghost = document.createElement('div'); ghost.className = 'gs-ghost'; ghost.style.cssText = 'left:' + gr.left + 'px;top:' + gr.top + 'px;width:' + gr.width + 'px;height:' + gr.height + 'px';
          var sv = b.querySelector('svg'); if (sv) ghost.appendChild(sv.cloneNode(true)); document.body.appendChild(ghost); b._ghost = ghost; b.classList.add('lifted', 'drag');
          say(pick(['Whoa!', 'Where are we going?', 'Wheee!']), null, b); }
        if (on) { ghost.style.left = (gr.left + dx) + 'px'; ghost.style.top = (gr.top + dy) + 'px'; ghost.style.setProperty('--tilt', Math.max(-25, Math.min(25, (ev.clientX - lx) * 2)) + 'deg'); lx = ev.clientX; place(b); } }
      function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        if (!on) return; ev('drag'); dragged = true; setTimeout(function () { dragged = false; }, 50);
        var g = ghost, home = b.getBoundingClientRect(); b.classList.remove('drag');
        g.classList.add('back'); g.style.setProperty('--tilt', '0deg'); g.style.left = home.left + 'px'; g.style.top = home.top + 'px';
        say(pick(['Boing! 🫧', 'Home sweet home', 'Again! Again!']), 'yay', b);
        var t = setInterval(function () { place(b); }, 40);
        setTimeout(function () { clearInterval(t); g.remove(); b._ghost = null; b.classList.remove('lifted'); }, 650); }
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    // hold the pointer over it = it gets tickled
    document.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('.bub'); if (!b || e.pointerType !== 'mouse') return;
      clearTimeout(hoverT); hoverT = setTimeout(function () { if (b.matches(':hover') && !b.classList.contains('sleep')) { b.classList.add('pet');
        if (Date.now() - lastPet > 8000) { lastPet = Date.now(); ev('tickle'); say(pick(['Hehe, that tickles!', '☺️', 'Aww, thanks!']), null, b); } } }, 700); });
    document.addEventListener('pointerout', function (e) { var b = e.target.closest && e.target.closest('.bub'); if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return; clearTimeout(hoverT); b.classList.remove('pet'); });
    // nap when nobody is around for a while
    var idleT, asleepAt = 0;
    function wake(b) { all().forEach(function (x) { x.classList.remove('sleep'); }); if (asleepAt && Date.now() - asleepAt > 2500) ev('wake'); if (asleepAt && Date.now() - asleepAt > 2500) say(pick(["Oh! I'm awake! 👀", "Wasn't sleeping, promise", 'Back to revising?']), 'yay', b); asleepAt = 0; }
    function active() { if (asleepAt) wake(); clearTimeout(idleT); idleT = setTimeout(function () { if (document.hidden) return; asleepAt = Date.now(); all().forEach(function (x) { x.classList.add('sleep'); }); }, 40000); }
    ['pointermove', 'keydown', 'scroll', 'touchstart'].forEach(function (t) { addEventListener(t, active, { passive: true }); }); active();
    // little comments on the theme switch
    addEventListener('gs-theme', function () { var d = window.gsTheme && gsTheme.get() === 'dark'; say(d ? 'Lights off 🌙' : 'Lights on ☀️', 'yay'); });
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.bub'); if (!b || reduce) return; b.classList.remove('jelly'); void b.offsetWidth; b.classList.add('jelly'); setTimeout(function () { b.classList.remove('jelly'); }, 800); });
    document.addEventListener('gs-mood', function (e) { var d = e.detail || {}, b = main(); if (!b) return; say(d.say, d.mood, b); if (d.mood === 'wow') puff(b, 9, 36, true); });
    setTimeout(function () { var b = main(); if (b && !reduce && !b.classList.contains('sleep')) { b.classList.add('wave'); setTimeout(function () { b.classList.remove('wave'); }, 2400); } }, 1400);
    document.addEventListener('gs-ans', function (e) { var b = main(); say(pick(e.detail ? GOOD : BAD), e.detail ? 'yay' : 'sad', b); if (e.detail && b) puff(b, 7, 30); });
  }
  window.gsMascot = { outfit: outfit, say: say, hold: function (on, t) { all().forEach(function (b) { b.classList.remove('mark'); }); var b = main(); if (on && b) { b.classList.add('mark'); if (t) say(t, null, b); }  }, mood: function (m, t) { document.dispatchEvent(new CustomEvent('gs-mood', { detail: { mood: m, say: t } })); }, mount: mountAll, shy: function (on) { all().forEach(function (b) { b.classList.toggle('shy', !!on); }); } };
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
