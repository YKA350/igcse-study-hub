// Support chat: our own live chat for every project (Noorul Ayat, GCSE Study, ...).
// One file, no dependencies. Each site passes in its own Firebase (auth user + Firestore functions)
// and its colours. Messages live in that site's Firestore:
//   support/{uid}            one conversation per signed-in user (name, last message, unread counts, mode, thread)
//   support/{uid}/msgs/{id}  the messages: { from: 'user' | 'bot' | 'admin', text, at, t (chat number), kind? }
//   supportMeta/status       { online, at }: written by the inbox while the team is available
//   supportMeta/queue        { w: { uid: time } }: people waiting for a person, for "You are number 2 in line"
// An assistant answers first (mode 'bot'). When someone asks for a person, or the assistant isn't sure,
// the conversation goes to the team (mode 'human'). "End chat" sets mode 'ended' and asks for a rating.

const CSS = `
.sc-root{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:min(370px,calc(100vw - 24px));height:min(600px,calc(100vh - 36px));display:flex;flex-direction:column;
  background:var(--sc-bg);color:var(--sc-ink);border-radius:16px;box-shadow:0 12px 48px rgba(0,0,0,.28),0 2px 8px rgba(0,0,0,.12);overflow:hidden;font-family:var(--sc-font);font-size:14px;
  transform:translateY(16px);opacity:0;pointer-events:none;transition:transform .2s ease,opacity .2s ease}
.sc-root.open{transform:none;opacity:1;pointer-events:auto}
@media (max-width:560px){.sc-root{right:0;bottom:0;width:100%;height:100%;border-radius:0}}
@media (prefers-reduced-motion:reduce){.sc-root{transition:none}}
.sc-head{position:relative;display:flex;align-items:center;gap:11px;padding:14px 10px 14px 16px;background:var(--sc-head);color:var(--sc-head-ink)}
.sc-av{position:relative;flex:none;width:42px;height:42px}
.sc-av img{width:42px;height:42px;border-radius:50%;object-fit:cover;background:rgba(255,255,255,.15);display:block}
.sc-av i{position:absolute;right:0;bottom:1px;width:11px;height:11px;border-radius:50%;background:#a3a9b8;box-shadow:0 0 0 2px var(--sc-head)}
.sc-av i.on{background:#2ecc71}
.sc-hd{flex:1;min-width:0}
.sc-title{font-weight:800;font-size:15.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sc-st{font-size:12.5px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sc-ib{flex:none;width:34px;height:34px;border-radius:8px;border:0;background:transparent;color:inherit;cursor:pointer;display:grid;place-items:center}
.sc-ib:hover,.sc-ib:focus-visible{background:rgba(255,255,255,.16);outline:none}
.sc-ib svg{width:20px;height:20px}
.sc-menu{position:absolute;right:10px;top:58px;background:var(--sc-bg);color:var(--sc-ink);border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.25);min-width:200px;padding:6px;display:none;z-index:2}
.sc-menu.open{display:block}
.sc-menu button{display:flex;width:100%;gap:10px;align-items:center;background:transparent;border:0;color:inherit;font:inherit;padding:9px 10px;border-radius:7px;cursor:pointer;text-align:left}
.sc-menu button:hover,.sc-menu button:focus-visible{background:var(--sc-panel);outline:none}
.sc-menu button.warn{color:#e5484d}
.sc-menu svg{width:17px;height:17px;flex:none;opacity:.75}
.sc-queue{display:none;align-items:center;gap:8px;padding:9px 16px;background:var(--sc-panel);border-bottom:1px solid var(--sc-line);font-size:13px;font-weight:700}
.sc-queue.on{display:flex}
.sc-queue b{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:12px;background:var(--sc-acc);color:var(--sc-acc-ink);font-size:12.5px;padding:0 6px;flex:none}
.sc-body{flex:1;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;overscroll-behavior:contain}
.sc-sys{align-self:center;font-size:12px;opacity:.65;margin:10px 0;text-align:center}
.sc-row{display:flex;gap:8px;align-items:flex-end;margin-top:10px}
.sc-row.cont{margin-top:3px}
.sc-row.me{justify-content:flex-end}
.sc-ma{flex:none;width:28px;height:28px;border-radius:50%;object-fit:cover;background:var(--sc-panel)}
.sc-row.cont .sc-ma{visibility:hidden}
.sc-col{display:flex;flex-direction:column;max-width:78%;min-width:0}
.sc-row.me .sc-col{align-items:flex-end}
.sc-name{font-size:11.5px;opacity:.65;margin:0 0 3px 4px}
.sc-row.cont .sc-name{display:none}
.sc-b{padding:9px 13px;border-radius:16px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--sc-panel)}
.sc-row:not(.me) .sc-b{border-bottom-left-radius:5px}
.sc-row.me .sc-b{background:var(--sc-acc);color:var(--sc-acc-ink);border-bottom-right-radius:5px}
.sc-b.pending{opacity:.6}
.sc-time{font-size:10.5px;opacity:.55;margin:3px 4px 0}
.sc-chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0 36px}
.sc-chip{border:1px solid var(--sc-acc);background:transparent;color:var(--sc-ink);font:inherit;font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;cursor:pointer}
.sc-chip:hover,.sc-chip:focus-visible{background:var(--sc-panel);outline:none}
.sc-typing{display:flex;gap:4px;padding:12px 14px;background:var(--sc-panel);border-radius:16px;border-bottom-left-radius:5px}
.sc-typing i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.35;animation:sc-b 1s infinite}
.sc-typing i:nth-child(2){animation-delay:.15s}.sc-typing i:nth-child(3){animation-delay:.3s}
@keyframes sc-b{0%,80%,100%{opacity:.25;transform:none}40%{opacity:.75;transform:translateY(-3px)}}
.sc-end{align-self:stretch;margin:12px 0 4px;border:1px solid var(--sc-line);border-radius:14px;padding:14px;text-align:center;display:grid;gap:10px;justify-items:center}
.sc-end b{font-size:14px}
.sc-thumbs{display:flex;gap:12px}
.sc-thumbs button{width:52px;height:52px;border-radius:50%;border:1px solid var(--sc-line);background:var(--sc-panel);font-size:24px;cursor:pointer;line-height:1}
.sc-thumbs button.on{border-color:var(--sc-acc);box-shadow:0 0 0 2px var(--sc-acc)}
.sc-thumbs button:focus-visible{outline:2px solid var(--sc-acc)}
.sc-end textarea{width:100%;resize:none;border:1px solid var(--sc-line);background:var(--sc-bg);color:var(--sc-ink);border-radius:10px;padding:8px 10px;font:inherit;min-height:54px;outline:none;box-sizing:border-box}
.sc-btn{border:0;background:var(--sc-acc);color:var(--sc-acc-ink);font:inherit;font-weight:800;padding:10px 18px;border-radius:999px;cursor:pointer}
.sc-link{background:transparent;border:0;color:var(--sc-ink);opacity:.75;font:inherit;font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.sc-foot{display:flex;align-items:flex-end;gap:4px;padding:8px 8px 8px 14px;border-top:1px solid var(--sc-line);background:var(--sc-bg)}
.sc-in{flex:1;resize:none;overflow-y:hidden;border:0;background:transparent;color:var(--sc-ink);padding:9px 2px;font:inherit;font-size:14.5px;max-height:120px;min-height:22px;outline:none}
.sc-send{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:transparent;color:var(--sc-acc);cursor:pointer;display:grid;place-items:center}
.sc-send:disabled{opacity:.35;cursor:default}
.sc-send svg{width:22px;height:22px}
.sc-gate{margin:auto;text-align:center;padding:24px;display:grid;gap:12px;justify-items:center}
.sc-back{margin-left:-6px}
.sc-root [hidden]{display:none!important}
.sc-past{align-self:center;margin:2px 0 4px;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--sc-line);background:var(--sc-bg);color:var(--sc-ink);font:inherit;font-size:12.5px;font-weight:700;padding:6px 12px;border-radius:999px;cursor:pointer}
.sc-past:hover,.sc-past:focus-visible{background:var(--sc-panel);outline:none}
.sc-past svg{width:15px;height:15px;opacity:.7}
.sc-hl{display:grid;gap:8px}
.sc-hi{display:grid;grid-template-columns:1fr auto;gap:2px 10px;text-align:left;border:1px solid var(--sc-line);background:var(--sc-bg);color:var(--sc-ink);font:inherit;padding:11px 13px;border-radius:12px;cursor:pointer}
.sc-hi:hover,.sc-hi:focus-visible{background:var(--sc-panel);outline:none}
.sc-hi b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sc-hi time{font-size:11.5px;opacity:.6;white-space:nowrap}
.sc-hi span{grid-column:1/-1;font-size:12.5px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sc-hi em{grid-column:1/-1;font-style:normal;font-size:11.5px;opacity:.6}
.sc-hh{font-size:12.5px;opacity:.65;margin:2px 2px 4px}
.sc-ro{align-self:stretch;margin:14px 0 4px;text-align:center;display:grid;gap:8px;justify-items:center;font-size:12.5px}
.sc-ro span{opacity:.65}
.sc-err{font-size:12.5px;color:#e5484d;padding:0 14px 6px}
@media (prefers-reduced-motion:reduce){.sc-typing i{animation:none}}
`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (d, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  send: svg('<path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/>', true),
  dots: svg('<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>', true),
  min: svg('<path d="M5 12h14"/>'),
  end: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  back: svg('<path d="m15 18-6-6 6-6"/>'),
  hist: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'),
  person: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
};
const ONLINE_MS = 3 * 60 * 1000; // the inbox checks in every minute while the team is available

/**
 * createSupportChat(options) → { open(), close(), setUser(user), destroy() }
 *   site, logo, greeting(name), theme { bg, panel, head, headInk, ink, line, acc, accInk, font }
 *   fs: { db, doc, collection, setDoc, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, increment,
 *         getDocs, writeBatch, deleteDoc, updateDoc, deleteField }
 *   bot: { url, token: () => Promise<idToken> }   (leave out for no assistant)
 *   teamName: 'Noorul Ayat team', onSignIn(), onUnread(n)
 */
export function createSupportChat(o) {
  const t = { bg: '#fff', panel: '#f1f3f7', head: '#333', headInk: '#fff', ink: '#1d2230', line: 'rgba(0,0,0,.1)', acc: '#333', accInk: '#fff', font: 'system-ui,sans-serif', ...(o.theme || {}) };
  const F = o.fs, team = o.teamName || o.site + ' team';
  if (!document.getElementById('sc-css')) { const s = document.createElement('style'); s.id = 'sc-css'; s.textContent = CSS; document.head.appendChild(s); }

  const root = document.createElement('div');
  root.className = 'sc-root'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Chat with ' + o.site); root.setAttribute('aria-hidden', 'true');
  for (const [k, v] of Object.entries({ bg: t.bg, panel: t.panel, head: t.head, 'head-ink': t.headInk, ink: t.ink, line: t.line, acc: t.acc, 'acc-ink': t.accInk, font: t.font })) root.style.setProperty('--sc-' + k, v);
  root.innerHTML = `
    <div class="sc-head">
      <button class="sc-ib sc-back" type="button" aria-label="Back to your chat" hidden>${ICON.back}</button>
      <div class="sc-av">${o.logo ? `<img src="${esc(o.logo)}" alt="">` : ''}<i></i></div>
      <div class="sc-hd"><div class="sc-title">${esc(o.site)}</div><div class="sc-st"></div></div>
      <button class="sc-ib sc-more" type="button" aria-label="Chat options" aria-haspopup="menu" aria-expanded="false">${ICON.dots}</button>
      <button class="sc-ib sc-x" type="button" aria-label="Minimise chat">${ICON.min}</button>
      <div class="sc-menu" role="menu"></div>
    </div>
    <div class="sc-queue" aria-live="polite"></div>
    <div class="sc-body" aria-live="polite"></div>
    <div class="sc-err" hidden></div>
    <form class="sc-foot"><textarea class="sc-in" rows="1" maxlength="2000" placeholder="Type here and press Enter…" aria-label="Your message"></textarea>
      <button class="sc-send" type="submit" aria-label="Send" disabled>${ICON.send}</button></form>`;
  document.body.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const body = $('.sc-body'), form = $('.sc-foot'), input = $('.sc-in'), send = $('.sc-send'), err = $('.sc-err'), menu = $('.sc-menu'), more = $('.sc-more'), queueBar = $('.sc-queue'), backBtn = $('.sc-back');

  let user = null, msgs = [], unsubs = [], unsubMsgs = null, isOpen = false, lastFocus = null;
  let mode = 'bot', teamOnline = false, thinking = false, thread = 0, delAsk = false, vote = 0, voted = false, queue = {};
  let view = 'chat'; // 'chat' = the current chat, 'list' = previous chats, a number = one previous chat
  const hasBot = !!o.bot?.url;

  const fmtTime = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const fmtDay = (d) => { const t0 = new Date(); t0.setHours(0, 0, 0, 0); const dd = new Date(d); dd.setHours(0, 0, 0, 0); const n = Math.round((t0 - dd) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : d.toLocaleDateString([], { day: 'numeric', month: 'short', year: d.getFullYear() === t0.getFullYear() ? undefined : 'numeric' }); };
  const inLine = () => {
    if (!user || mode !== 'human' || !queue[user.uid]) return 0;
    const mine = queue[user.uid];
    return 1 + Object.values(queue).filter((v) => v < mine).length;
  };

  // previous chats: every finished chat before the current one, newest first
  const pastChats = () => {
    const by = new Map();
    for (const m of msgs) { const k = m.t || 0; if (k >= thread) continue; if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
    return [...by.entries()].map(([t, ms]) => {
      const said = ms.filter((m) => m.kind !== 'rating');
      const first = said.find((m) => m.from === 'user') || said[0];
      const last = said[said.length - 1];
      const rate = ms.find((m) => m.kind === 'rating');
      const at = (m) => (m?.at?.toDate ? m.at.toDate() : new Date());
      return { t, first, last, n: said.length, rate, start: at(said[0] || ms[0]), end: at(last || ms[ms.length - 1]), team: said.some((m) => m.from === 'admin') };
    }).filter((c) => c.n).sort((a, b) => b.t - a.t);
  };
  let drawn = null; // which view is on screen, so a redraw of the same view keeps its scroll
  const go = (v) => { view = v; closeMenu(); render(); };

  function drawHead() {
    $('.sc-av i').classList.toggle('on', teamOnline);
    $('.sc-st').textContent = teamOnline ? 'Online now' : hasBot ? 'Away · we reply within 24 hours' : 'We reply within 24 hours';
    const n = inLine();
    queueBar.classList.toggle('on', n > 0);
    queueBar.innerHTML = n ? (n === 1 ? `<b>1</b> You're next in line. ${teamOnline ? 'Someone will be with you shortly.' : 'We\'ll reply within 24 hours.'}` : `<b>${n}</b> You are number ${n} in line.`) : '';
    const past = user ? pastChats().length : 0;
    backBtn.hidden = view === 'chat';
    $('.sc-av').hidden = view !== 'chat';
    $('.sc-title').textContent = view === 'list' ? 'Previous chats' : typeof view === 'number' ? 'Previous chat' : o.site;
    if (view !== 'chat') { $('.sc-st').textContent = view === 'list' ? `${past} chat${past === 1 ? '' : 's'}` : o.site; queueBar.classList.remove('on'); }
    menu.innerHTML = user ? `${past && view !== 'list' ? `<button role="menuitem" data-m="past">${ICON.hist} Previous chats (${past})</button>` : ''}${view !== 'chat' ? `<button role="menuitem" data-m="cur">${ICON.back} Back to your chat</button>` : ''}${view === 'chat' && hasBot && mode === 'bot' ? `<button role="menuitem" data-m="person">${ICON.person} Talk to a person</button>` : ''}
      ${view === 'chat' && mode !== 'ended' && msgs.some((m) => (m.t || 0) === thread) ? `<button role="menuitem" data-m="end">${ICON.end} End this chat</button>` : ''}
      <button role="menuitem" data-m="del" class="warn">${ICON.trash} ${delAsk ? 'Tap again to delete everything' : 'Delete chat history'}</button>` : '';
    more.hidden = !user;
  }

  function render() {
    drawHead();
    if (!user) {
      form.hidden = true;
      body.innerHTML = `<div class="sc-gate"><b>Sign in to chat with us</b><span style="opacity:.75">Your messages are saved to your account, so you'll see our reply next time you visit.</span>${o.onSignIn ? '<button class="sc-btn" type="button">Sign in</button>' : ''}</div>`;
      body.querySelector('.sc-btn')?.addEventListener('click', () => { close(); o.onSignIn(); });
      return;
    }
    form.hidden = view !== 'chat';
    if (view === 'list') return drawList();
    if (typeof view === 'number') return drawPast(view);
    const name = (user.displayName || '').split(' ')[0];
    const them = (from) => (from === 'bot' ? 'Assistant' : team);
    let html = '', day = '', prev = '';
    const row = (from, text, d, pending) => {
      const me = from === 'user';
      const cont = prev === from; prev = from;
      return `<div class="sc-row${me ? ' me' : ''}${cont ? ' cont' : ''}">${me ? '' : `<img class="sc-ma" src="${esc(o.logo || '')}" alt="">`}
        <div class="sc-col">${me ? '' : `<div class="sc-name">${esc(them(from))}</div>`}<div class="sc-b${pending ? ' pending' : ''}">${esc(text)}</div>${d ? `<div class="sc-time">${pending ? 'Sending…' : fmtTime(d)}</div>` : ''}</div></div>`;
    };
    const shown = msgs.filter((m) => (m.t || 0) === thread && m.kind !== 'rating');
    const nPast = pastChats().length;
    if (nPast) html += `<button class="sc-past" type="button" data-a="past">${ICON.hist} Previous chats (${nPast})</button>`;
    html += `<div class="sc-sys">${shown.length ? 'Chat started' : 'Start a chat'}</div>`;
    html += row('bot', o.greeting ? o.greeting(name) : `Hi${name ? ' ' + name : ''}! How can we help?`, null);
    for (const m of shown) {
      const d = m.at?.toDate ? m.at.toDate() : new Date();
      const dk = fmtDay(d); if (dk !== day) { day = dk; html += `<div class="sc-sys">${dk}</div>`; prev = ''; }
      html += row(m.from, m.text, d, m.pending);
    }
    if (thinking) { html += `<div class="sc-row${prev === 'bot' ? ' cont' : ''}"><img class="sc-ma" src="${esc(o.logo || '')}" alt=""><div class="sc-col"><div class="sc-typing" aria-label="Typing"><i></i><i></i><i></i></div></div></div>`; }
    if (mode === 'ended') {
      html += `<div class="sc-sys">This chat has ended</div>`;
      html += voted
        ? `<div class="sc-end"><b>Thanks for your feedback!</b><button class="sc-btn" type="button" data-a="new">Start a new chat</button></div>`
        : `<div class="sc-end"><b>How would you rate this chat?</b><div class="sc-thumbs"><button type="button" data-v="1" class="${vote === 1 ? 'on' : ''}" aria-label="Good" aria-pressed="${vote === 1}">👍</button><button type="button" data-v="-1" class="${vote === -1 ? 'on' : ''}" aria-label="Bad" aria-pressed="${vote === -1}">👎</button></div>
          <textarea maxlength="500" placeholder="Tell us more (optional)" aria-label="Tell us more" ${vote ? '' : 'hidden'}></textarea>
          ${vote ? '<button class="sc-btn" type="button" data-a="rate">Send feedback</button>' : ''}<button class="sc-link" type="button" data-a="new">Start a new chat</button></div>`;
    } else if (hasBot && mode === 'bot' && !thinking) {
      html += `<div class="sc-chips"><button class="sc-chip" type="button" data-a="person">Talk to a person</button></div>`;
    }
    body.innerHTML = html;
    body.querySelectorAll('[data-a="person"]').forEach((b) => b.addEventListener('click', () => handOff(true)));
    body.querySelectorAll('[data-a="new"]').forEach((b) => b.addEventListener('click', () => newChat()));
    body.querySelector('[data-a="past"]')?.addEventListener('click', () => go('list'));
    body.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      vote = +b.dataset.v;
      body.querySelectorAll('[data-v]').forEach((x) => { const on = +x.dataset.v === vote; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      const ta = body.querySelector('.sc-end textarea'); ta.hidden = false;
      if (!body.querySelector('[data-a="rate"]')) { ta.insertAdjacentHTML('afterend', '<button class="sc-btn" type="button" data-a="rate">Send feedback</button>'); body.querySelector('[data-a="rate"]').addEventListener('click', sendRating); }
    }));
    body.querySelector('[data-a="rate"]')?.addEventListener('click', sendRating);
    body.scrollTop = body.scrollHeight; drawn = 'chat';
  }

  function drawList() {
    const list = pastChats();
    const when = (d) => { const day = fmtDay(d); return day === 'Today' || day === 'Yesterday' ? `${day}, ${fmtTime(d)}` : day; };
    const keep = body.scrollTop;
    body.innerHTML = list.length
      ? `<div class="sc-hh">Tap a chat to read it again.</div><div class="sc-hl">${list.map((c) => `<button class="sc-hi" type="button" data-t="${c.t}">
          <b>${esc(c.first?.text || 'Chat')}</b><time>${when(c.end)}</time>
          <span>${c.last && c.last !== c.first ? (c.last.from === 'user' ? 'You: ' : c.last.from === 'bot' ? 'Assistant: ' : esc(team) + ': ') + esc(c.last.text) : '&nbsp;'}</span>
          <em>${c.n} message${c.n === 1 ? '' : 's'}${c.team ? ' · answered by ' + esc(team) : ''}${c.rate ? ' · ' + ((c.rate.stars || 0) >= 3 ? '👍' : '👎') : ''}</em></button>`).join('')}</div>`
      : `<div class="sc-gate"><b>No previous chats</b><span style="opacity:.75">When you end a chat or start a new one, it shows here.</span></div>`;
    body.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.t)));
    body.scrollTop = drawn === view ? keep : 0; drawn = view;
  }
  function drawPast(t) {
    const c = pastChats().find((x) => x.t === t); if (!c) return go('list');
    let html = `<div class="sc-sys">${fmtDay(c.start)}, ${fmtTime(c.start)}</div>`, prev = '', day = fmtDay(c.start);
    for (const m of msgs.filter((x) => (x.t || 0) === t)) {
      const d = m.at?.toDate ? m.at.toDate() : new Date();
      if (m.kind === 'rating') { html += `<div class="sc-sys">You rated this chat ${(m.stars || 0) >= 3 ? '👍' : '👎'}</div>`; prev = ''; continue; }
      const dk = fmtDay(d); if (dk !== day) { day = dk; html += `<div class="sc-sys">${dk}</div>`; prev = ''; }
      const me = m.from === 'user', cont = prev === m.from; prev = m.from;
      html += `<div class="sc-row${me ? ' me' : ''}${cont ? ' cont' : ''}">${me ? '' : `<img class="sc-ma" src="${esc(o.logo || '')}" alt="">`}
        <div class="sc-col">${me ? '' : `<div class="sc-name">${esc(m.from === 'bot' ? 'Assistant' : team)}</div>`}<div class="sc-b">${esc(m.text)}</div><div class="sc-time">${fmtTime(d)}</div></div></div>`;
    }
    const keep = body.scrollTop;
    html += `<div class="sc-ro"><span>This chat has ended</span><button class="sc-btn" type="button" data-a="cur">Back to your chat</button><button class="sc-link" type="button" data-a="list">All previous chats</button></div>`;
    body.innerHTML = html;
    body.querySelector('[data-a="cur"]').addEventListener('click', () => go('chat'));
    body.querySelector('[data-a="list"]').addEventListener('click', () => go('list'));
    body.scrollTop = drawn === view ? keep : 0; drawn = view;
  }

  function stopAll() { unsubs.forEach((u) => u()); unsubs = []; unsubMsgs?.(); unsubMsgs = null; }
  function watch() {
    stopAll(); msgs = []; mode = 'bot'; thread = 0; queue = {}; view = 'chat';
    if (!user) { o.onUnread?.(0); render(); return; }
    unsubs.push(F.onSnapshot(F.doc(F.db, 'support', user.uid), (s) => {
      const d = s.exists() ? s.data() : {};
      mode = ['human', 'ended'].includes(d.mode) ? d.mode : 'bot';
      thread = d.thread || 0;
      const n = d.userUnread || 0;
      root.dataset.unread = n;
      if (isOpen && n) markRead(); else o.onUnread?.(n);
      if (isOpen) render(); else drawHead();
    }, (e) => { root.dataset.err = e.code || e.message; }));
    unsubs.push(F.onSnapshot(F.doc(F.db, 'supportMeta', 'status'), (s) => {
      const d = s.exists() ? s.data() : {};
      const at = d.at?.toMillis ? d.at.toMillis() : 0;
      teamOnline = !!d.online && Date.now() - at < ONLINE_MS;
      drawHead();
    }, () => {}));
    unsubs.push(F.onSnapshot(F.doc(F.db, 'supportMeta', 'queue'), (s) => {
      const w = (s.exists() && s.data().w) || {};
      queue = Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v?.toMillis ? v.toMillis() : Date.now()]));
      drawHead();
    }, () => {}));
    if (isOpen) listen();
  }
  function listen() {
    if (unsubMsgs || !user) return;
    const q = F.query(F.collection(F.db, 'support', user.uid, 'msgs'), F.orderBy('at', 'desc'), F.limit(600)); // newest 600, so long histories still show the latest chats
    unsubMsgs = F.onSnapshot(q, { includeMetadataChanges: true }, (s) => { msgs = s.docs.map((d) => ({ ...d.data({ serverTimestamps: 'estimate' }), pending: d.metadata.hasPendingWrites })).reverse(); render(); }, () => {});
  }
  function markRead() { if (user) F.setDoc(F.doc(F.db, 'support', user.uid), { userUnread: 0 }, { merge: true }).catch(() => {}); o.onUnread?.(0); }

  const convRef = () => F.doc(F.db, 'support', user.uid);
  const queueRef = () => F.doc(F.db, 'supportMeta', 'queue');
  const addMsg = (from, text, extra) => F.addDoc(F.collection(F.db, 'support', user.uid, 'msgs'), { from, text, at: F.serverTimestamp(), t: thread, ...(extra || {}) });
  const joinQueue = () => F.setDoc(queueRef(), { w: { [user.uid]: F.serverTimestamp() } }, { merge: true }).catch(() => {});
  const leaveQueue = () => (queue[user?.uid] ? F.updateDoc(queueRef(), { ['w.' + user.uid]: F.deleteField() }).catch(() => {}) : Promise.resolve());
  const base = () => ({ name: user.displayName || '', email: user.email || '', site: o.site, updated: F.serverTimestamp() });

  async function sendMsg(text) {
    err.hidden = true;
    if (mode === 'ended') await newChat(true);
    try {
      await addMsg('user', text);
      const conv = { ...base(), last: text.slice(0, 140), lastFrom: 'user', userUnread: 0 };
      if (!hasBot || mode === 'human') conv.adminUnread = F.increment(1); // the team only gets a badge when it's their turn
      if (!hasBot && mode !== 'human') { conv.mode = 'human'; mode = 'human'; joinQueue(); }
      await F.setDoc(convRef(), conv, { merge: true });
    } catch (e) {
      err.textContent = 'That message didn\'t send. Check your connection and try again.'; err.hidden = false;
      input.value = input.value || text; fit(); return;
    }
    if (hasBot && mode === 'bot') ask();
  }

  // The assistant answers from the site's facts; it hands over when someone wants a person or it isn't sure.
  async function ask() {
    thinking = true; render();
    let reply = '', handoff = false;
    try {
      const history = msgs.filter((m) => (m.t || 0) === thread && m.kind !== 'rating').slice(-12).map((m) => ({ from: m.from, text: m.text }));
      const r = await fetch(o.bot.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await o.bot.token?.(), messages: history }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'busy');
      reply = String(j.reply || '').trim(); handoff = !!j.handoff;
    } catch { handoff = true; reply = ''; }
    thinking = false;
    try { if (handoff) await handOff(false, reply); else if (reply) await addMsg('bot', reply.slice(0, 1500)); } catch {}
    render();
  }

  async function handOff(asked, why) {
    if (!user || mode === 'human') return;
    if (mode === 'ended') await newChat(true);
    mode = 'human'; render();
    await joinQueue();
    const lead = asked ? '' : why ? why + ' ' : '';
    const note = teamOnline
      ? `${lead}I've passed this to our team. Someone is online and will reply here soon.`
      : `${lead}I've passed this to our team. They're not online right now, but you'll get an answer here within 24 hours. You can close the chat: the reply will be waiting for you.`;
    await addMsg('bot', note.trim());
    await F.setDoc(convRef(), { ...base(), mode: 'human', lastFrom: 'user', adminUnread: F.increment(1), userUnread: 0, ...(asked ? { last: 'Asked to talk to a person' } : {}) }, { merge: true });
  }

  // End chat: the chat closes and asks for a 👍 / 👎 rating. Writing again (or "Start a new chat") opens a new one.
  async function endChat() {
    vote = 0; voted = false; mode = 'ended'; render();
    await leaveQueue();
    try { await F.setDoc(convRef(), { ...base(), mode: 'ended', last: 'Ended the chat', lastFrom: 'user', userUnread: 0 }, { merge: true }); } catch {}
  }
  async function sendRating() {
    if (!vote) return;
    const note = body.querySelector('.sc-end textarea')?.value.trim().slice(0, 500) || '';
    const good = vote === 1;
    voted = true; render();
    try {
      await addMsg('user', `${good ? '👍 Satisfied' : '👎 Not satisfied'}${note ? ': ' + note : ''}`, { kind: 'rating', stars: good ? 5 : 1 });
      await F.setDoc(convRef(), { ...base(), last: good ? 'Rated the chat 👍' : 'Rated the chat 👎', lastFrom: 'user' }, { merge: true });
    } catch {}
  }
  async function newChat(quiet) {
    thread += 1; mode = 'bot'; vote = 0; voted = false; view = 'chat';
    if (!quiet) render();
    try { await F.setDoc(convRef(), { ...base(), thread, mode: 'bot', last: 'Started a new chat', lastFrom: 'user', userUnread: 0 }, { merge: true }); } catch {}
    if (!quiet) input.focus();
  }
  // Delete chat history: removes every message for good (for the team too). Asks twice.
  async function deleteChat() {
    if (!delAsk) { delAsk = true; drawHead(); setTimeout(() => { delAsk = false; drawHead(); }, 4000); menu.querySelector('[data-m="del"]')?.focus(); return; }
    delAsk = false; closeMenu();
    try {
      await leaveQueue();
      const snap = await F.getDocs(F.collection(F.db, 'support', user.uid, 'msgs'));
      for (let i = 0; i < snap.docs.length; i += 400) {
        const b = F.writeBatch(F.db);
        snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref));
        await b.commit();
      }
      await F.deleteDoc(convRef());
      thread = 0; mode = 'bot'; msgs = []; view = 'chat';
    } catch { err.textContent = 'The chat couldn\'t be deleted. Try again.'; err.hidden = false; }
    render();
  }

  // header menu
  const closeMenu = () => { menu.classList.remove('open'); more.setAttribute('aria-expanded', 'false'); delAsk = false; };
  more.addEventListener('click', (e) => { e.stopPropagation(); const on = !menu.classList.contains('open'); drawHead(); menu.classList.toggle('open', on); more.setAttribute('aria-expanded', String(on)); if (on) menu.querySelector('button')?.focus(); });
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation();
    if (b.dataset.m === 'del') return deleteChat();
    closeMenu();
    if (b.dataset.m === 'end') endChat();
    if (b.dataset.m === 'person') handOff(true);
    if (b.dataset.m === 'past') go('list');
    if (b.dataset.m === 'cur') go('chat');
  });
  backBtn.addEventListener('click', () => go(typeof view === 'number' ? 'list' : 'chat'));
  root.addEventListener('click', (e) => { if (!menu.contains(e.target) && !more.contains(e.target)) closeMenu(); });

  const fit = () => { input.style.height = 'auto'; const h = input.scrollHeight; input.style.height = Math.min(120, h) + 'px'; input.style.overflowY = h > 120 ? 'auto' : 'hidden'; send.disabled = !input.value.trim(); };
  input.addEventListener('input', fit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v || !user || thinking) return; input.value = ''; fit(); sendMsg(v); });
  $('.sc-x').addEventListener('click', () => close());
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (menu.classList.contains('open')) { closeMenu(); more.focus(); } else if (view !== 'chat') go(typeof view === 'number' ? 'list' : 'chat'); else close(); } });

  function open() {
    if (isOpen) return; isOpen = true; lastFocus = document.activeElement;
    root.classList.add('open'); root.setAttribute('aria-hidden', 'false');
    listen(); markRead(); render();
    setTimeout(() => (user ? input : root.querySelector('.sc-btn, .sc-x'))?.focus(), 60);
  }
  function close() {
    if (!isOpen) return; isOpen = false; closeMenu();
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    if (root.contains(document.activeElement)) document.activeElement.blur();
    if (lastFocus && lastFocus.offsetParent !== null) lastFocus.focus?.();
  }
  function setUser(u) { root.dataset.user = u?.uid ? 'yes' : 'no'; const same = (u?.uid || null) === (user?.uid || null); user = u || null; if (!same) watch(); else if (isOpen) render(); }
  render();
  return { open, close, setUser, destroy() { stopAll(); root.remove(); } };
}
