/* Study timer for the app: a round clock button next to the theme toggle. Focus 25 / Break 5, text countdown only.
   State lives in localStorage ("gs-timer") so it survives navigation and reloads. */
(function () {
  if (window.gsTimer) return;
  var KEY = 'gs-timer', DEF = { focus: 25, break: 5 };
  var st = load(), tick = 0, pop = null, baseTitle = document.title;
  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && (o.mode === 'focus' || o.mode === 'break') && o.mins > 0) return o; } catch (e) {}
    return { mode: 'focus', mins: 25, left: 1500, end: 0 };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function secs() { return st.end ? Math.max(0, Math.ceil((st.end - Date.now()) / 1000)) : st.left; }
  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function say(t, mood) { try { if (window.gsMascot) gsMascot.say(t, mood); } catch (e) {} }
  function shy(on) { try { if (window.gsMascot) gsMascot.shy(on); } catch (e) {} }

  var css = '#gsTimerBtn{font-variant-numeric:tabular-nums}#gsTimerBtn.run{width:auto!important;padding:0 14px!important;border-radius:999px!important;font:800 14px var(--font,inherit)!important;color:var(--accent)}' +
    '#gsTimerPop{position:fixed;z-index:2147483000;width:min(280px,calc(100vw - 24px));box-sizing:border-box;background:var(--panel,#fff);color:var(--ink,#1E1B3A);border:1px solid var(--line,#E7E4F5);border-radius:20px;padding:16px;box-shadow:0 18px 44px rgba(30,10,80,.28);font-family:var(--font,"Nunito",system-ui,sans-serif);text-align:center}' +
    '#gsTimerPop[hidden]{display:none}#gsTimerPop .tm-t{display:flex;gap:6px;background:var(--soft,#F0EEFA);border-radius:999px;padding:4px}' +
    '#gsTimerPop button{font-weight:800;font-size:14px;font-family:inherit;border:0;cursor:pointer;color:var(--ink,#1E1B3A);background:transparent;border-radius:999px;padding:8px 12px;min-height:38px}' +
    '#gsTimerPop .tm-t button{flex:1}#gsTimerPop .tm-t button[aria-pressed=true]{background:var(--accent,#6D5DD3);color:var(--on,#fff)}' +
    '#gsTimerPop .tm-c{font-weight:900;font-size:56px;line-height:1.1;font-family:inherit;font-variant-numeric:tabular-nums;margin:14px 0 4px;letter-spacing:1px}' +
    '#gsTimerPop .tm-m{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--muted,#6B6788);font-weight:800;font-size:13px;margin-bottom:12px}' +
    '#gsTimerPop .tm-m button{width:38px;padding:0;background:var(--soft,#F0EEFA);font-size:18px}' +
    '#gsTimerPop .tm-a{display:flex;gap:8px}#gsTimerPop .tm-a button{flex:1;background:var(--soft,#F0EEFA)}#gsTimerPop .tm-a .go{background:var(--accent,#6D5DD3);color:var(--on,#fff)}' +
    '#gsTimerPop button:focus-visible,#gsTimerBtn:focus-visible{outline:3px solid var(--accent,#6D5DD3);outline-offset:2px}' +
    '#gsTimerNote{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483001;background:var(--ink,#1E1B3A);color:var(--bg,#fff);padding:12px 20px;border-radius:999px;font:800 15px var(--font,"Nunito",system-ui,sans-serif);box-shadow:0 12px 30px rgba(0,0,0,.3);max-width:calc(100vw - 24px);text-align:center}';
  var sEl = document.createElement('style'); sEl.textContent = css; document.head.appendChild(sEl);

  function btnText() { return st.end ? fmt(secs()) : '⏱'; }
  function render() {
    var b = document.getElementById('gsTimerBtn');
    if (b) { b.textContent = btnText(); b.classList.toggle('run', !!st.end); b.title = st.end ? (st.mode === 'focus' ? 'Focus' : 'Break') + ' time left (click for timer)' : 'Study timer'; }
    if (st.end) document.title = fmt(secs()) + ' · ' + (st.mode === 'focus' ? 'Focus' : 'Break') + ' – ' + baseTitle; else document.title = baseTitle;
    if (pop && !pop.hidden) {
      pop.querySelector('.tm-c').textContent = fmt(secs());
      pop.querySelector('.go').textContent = st.end ? 'Pause' : 'Start';
      pop.querySelector('.tm-min').textContent = st.mins + ' min ' + st.mode;
      [].forEach.call(pop.querySelectorAll('.tm-t button'), function (x) { x.setAttribute('aria-pressed', x.dataset.m === st.mode ? 'true' : 'false'); });
    }
  }
  function loop() {
    if (st.end && Date.now() >= st.end) { finish(); return; }
    render();
  }
  function run() { if (!tick) tick = setInterval(loop, 500); }
  function stopLoop() { clearInterval(tick); tick = 0; }
  function start() {
    var l = st.left > 0 ? st.left : st.mins * 60; st.end = Date.now() + l * 1000; save(); run(); render();
    if (st.mode === 'focus') { shy(true); say("Focus time! I'll read with you 📖"); } else say('Break time! Relax a little 🫧');
  }
  function pause() { st.left = secs(); st.end = 0; save(); stopLoop(); shy(false); render(); }
  function reset() { st.end = 0; st.left = st.mins * 60; save(); stopLoop(); shy(false); render(); }
  function setMode(m, mins) { st.mode = m; st.mins = mins || DEF[m]; st.end = 0; st.left = st.mins * 60; save(); stopLoop(); shy(false); render(); }
  function adj(d) { st.mins = Math.max(1, Math.min(180, st.mins + d)); if (!st.end) st.left = st.mins * 60; save(); render(); }
  function beep() {
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return; var c = new A();
      [660, 880, 1100].forEach(function (f, i) {
        var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * .22; o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .35);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .4);
      });
      setTimeout(function () { try { c.close(); } catch (e) {} }, 1500);
    } catch (e) {}
  }
  function note(t) {
    var n = document.getElementById('gsTimerNote'); if (n) n.remove();
    n = document.createElement('div'); n.id = 'gsTimerNote'; n.setAttribute('role', 'status'); n.textContent = t; document.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 6000);
  }
  function finish() {
    var was = st.mode; stopLoop(); shy(false); if (was === 'focus') { try { document.dispatchEvent(new CustomEvent('gs-focus-done')); } catch (e) {} }
    st.mode = was === 'focus' ? 'break' : 'focus'; st.mins = DEF[st.mode]; st.end = 0; st.left = st.mins * 60; save(); render();
    var msg = was === 'focus' ? 'Break time! 🎉' : 'Back to it!';
    beep(); note(was === 'focus' ? 'Focus session done. Break time! 🎉' : 'Break over. Back to it!'); say(msg, 'yay');
  }

  function place() {
    if (!pop || pop.hidden) return; var b = document.getElementById('gsTimerBtn'); if (!b) { pop.hidden = true; return; }
    var r = b.getBoundingClientRect(), w = pop.offsetWidth, x = Math.max(12, Math.min(innerWidth - w - 12, r.right - w));
    pop.style.left = x + 'px'; pop.style.top = Math.min(r.bottom + 8, innerHeight - pop.offsetHeight - 8) + 'px';
  }
  function toggle() {
    if (!pop) {
      pop = document.createElement('div'); pop.id = 'gsTimerPop'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Study timer');
      pop.innerHTML = '<div class="tm-t"><button type="button" data-m="focus">Focus 25</button><button type="button" data-m="break">Break 5</button></div>' +
        '<div class="tm-c" aria-live="off">25:00</div><div class="tm-m"><button type="button" data-d="-1" aria-label="One minute less">−</button><span class="tm-min"></span><button type="button" data-d="1" aria-label="One minute more">+</button></div>' +
        '<div class="tm-a"><button type="button" class="go">Start</button><button type="button" class="rs">Reset</button></div>';
      pop.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.m) setMode(b.dataset.m); else if (b.dataset.d) adj(+b.dataset.d);
        else if (b.classList.contains('go')) { st.end ? pause() : start(); } else if (b.classList.contains('rs')) reset();
      });
      document.body.appendChild(pop);
    }
    pop.hidden = !pop.hidden; render(); place();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#gsTimerBtn')) { toggle(); return; }
    if (pop && !pop.hidden && !e.target.closest('#gsTimerPop')) pop.hidden = true;
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop && !pop.hidden) { pop.hidden = true; var b = document.getElementById('gsTimerBtn'); if (b) b.focus(); } });
  addEventListener('resize', place);

  function inject() {
    var t = document.getElementById('themeBtn'); if (!t || !t.parentNode) return;
    var b = document.getElementById('gsTimerBtn');
    if (b && b.parentNode === t.parentNode) return;
    if (b) b.remove();
    b = document.createElement('button'); b.id = 'gsTimerBtn'; b.type = 'button'; b.className = 'tab nav theme'; b.setAttribute('aria-label', 'Study timer'); b.setAttribute('aria-haspopup', 'dialog');
    t.parentNode.insertBefore(b, t); render();
  }
  var q = 0;
  function sched() { if (q) return; q = requestAnimationFrame(function () { q = 0; inject(); }); }
  function init() { inject(); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
    if (st.end) { if (Date.now() >= st.end) finish(); else { run(); if (st.mode === 'focus') { var n = 0, w = setInterval(function () { if (window.gsMascot || ++n > 20) { clearInterval(w); shy(true); } }, 250); } } } render(); }
  window.gsTimer = { start: start, pause: pause, reset: reset };
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
