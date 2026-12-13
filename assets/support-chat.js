// Support chat: our own live chat for every project (Noorul Ayat, GCSE Study, ...).
// One file, no dependencies. Each site passes in its own Firebase (auth user + Firestore functions)
// and its colours. Messages live in that site's Firestore:
//   support/{uid}            one conversation per signed-in user (name, last message, unread counts, mode)
//   support/{uid}/msgs/{id}  the messages: { from: 'user' | 'bot' | 'admin', text, at }
//   supportMeta/status       { online, at }: written by the inbox while the team is available
// An assistant answers first (mode 'bot'). When someone asks for a person, or the assistant isn't sure,
// the conversation is handed to the team (mode 'human') and the assistant says when they'll get an answer.

const CSS = `
.sc-root{position:fixed;inset:auto 18px 18px auto;z-index:2147483000;width:min(380px,calc(100vw - 24px));height:min(580px,calc(100vh - 36px));display:flex;flex-direction:column;
  background:var(--sc-bg);color:var(--sc-ink);border:1px solid var(--sc-line);border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.35);overflow:hidden;font-family:var(--sc-font);
  transform:translateY(16px) scale(.98);opacity:0;pointer-events:none;transition:transform .22s ease,opacity .22s ease}
.sc-root.open{transform:none;opacity:1;pointer-events:auto}
@media (max-width:560px){.sc-root{inset:0;width:100%;height:100%;border-radius:0;border:0}}
@media (prefers-reduced-motion:reduce){.sc-root{transition:none}}
.sc-head{display:flex;align-items:center;gap:12px;padding:14px 16px;background:var(--sc-head);color:var(--sc-head-ink)}
.sc-logo{width:38px;height:38px;border-radius:12px;flex:none;object-fit:cover;background:rgba(255,255,255,.12)}
.sc-title{font-weight:800;font-size:16px;line-height:1.2}
.sc-sub{font-size:12.5px;opacity:.85;display:flex;align-items:center;gap:6px}
.sc-dot{width:8px;height:8px;border-radius:50%;background:#9aa3b5;display:inline-block;flex:none}
.sc-dot.on{background:#3ddc84}
.sc-x{margin-left:auto;background:transparent;border:0;color:inherit;font-size:26px;line-height:1;cursor:pointer;width:36px;height:36px;border-radius:10px;flex:none}
.sc-x:hover,.sc-x:focus-visible{background:rgba(255,255,255,.14);outline:none}
.sc-body{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}
.sc-msg{max-width:82%;padding:9px 13px;border-radius:18px;line-height:1.45;font-size:14.5px;white-space:pre-wrap;overflow-wrap:anywhere}
.sc-msg.them{align-self:flex-start;background:var(--sc-panel);border-bottom-left-radius:6px}
.sc-msg.me{align-self:flex-end;background:var(--sc-acc);color:var(--sc-acc-ink);border-bottom-right-radius:6px}
.sc-msg.pending{opacity:.6}
.sc-time{font-size:11px;opacity:.6;margin:2px 6px 6px}
.sc-time.me{align-self:flex-end}
.sc-day{align-self:center;font-size:11.5px;opacity:.6;margin:6px 0}
.sc-typing{align-self:flex-start;background:var(--sc-panel);border-radius:18px;padding:12px 14px;display:flex;gap:4px}
.sc-typing i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.4;animation:sc-b 1s infinite}
.sc-typing i:nth-child(2){animation-delay:.15s}.sc-typing i:nth-child(3){animation-delay:.3s}
@keyframes sc-b{0%,80%,100%{opacity:.25;transform:none}40%{opacity:.8;transform:translateY(-3px)}}
.sc-person{align-self:flex-start;border:1px solid var(--sc-acc);background:transparent;color:var(--sc-ink);font:inherit;font-size:13.5px;font-weight:700;padding:7px 14px;border-radius:999px;cursor:pointer;margin-top:2px}
.sc-person:hover,.sc-person:focus-visible{background:var(--sc-panel);outline:none}
.sc-foot{display:flex;gap:8px;padding:10px;border-top:1px solid var(--sc-line);background:var(--sc-bg)}
.sc-in{flex:1;resize:none;overflow-y:hidden;border:1px solid var(--sc-line);background:var(--sc-panel);color:var(--sc-ink);border-radius:16px;padding:10px 13px;font:inherit;font-size:15px;max-height:120px;min-height:42px;outline:none}
.sc-in:focus{border-color:var(--sc-acc)}
.sc-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--sc-acc);color:var(--sc-acc-ink);cursor:pointer;display:grid;place-items:center}
.sc-send:disabled{opacity:.45;cursor:default}
.sc-send svg{width:20px;height:20px}
.sc-gate{margin:auto;text-align:center;padding:24px;display:grid;gap:12px;justify-items:center}
.sc-btn{border:0;background:var(--sc-acc);color:var(--sc-acc-ink);font:inherit;font-weight:800;padding:11px 20px;border-radius:999px;cursor:pointer}
.sc-end{display:flex;gap:14px;justify-content:center;margin:10px 0 2px;font-size:12.5px}
.sc-end button{background:transparent;border:0;color:var(--sc-ink);opacity:.7;font:inherit;font-weight:700;cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:4px}
.sc-end button:hover,.sc-end button:focus-visible{opacity:1;outline:none}
.sc-end button.warn{color:#ff8a8a;opacity:1}
.sc-rate{align-self:stretch;background:var(--sc-panel);border-radius:18px;padding:14px;display:grid;gap:10px;margin-top:6px}
.sc-rate b{font-size:15px}
.sc-stars{display:flex;gap:6px}
.sc-stars button{background:transparent;border:0;font-size:30px;line-height:1;cursor:pointer;color:var(--sc-line);padding:2px}
.sc-stars button.on{color:#f5b301}
.sc-stars button:focus-visible{outline:2px solid var(--sc-acc);border-radius:6px}
.sc-rate textarea{resize:none;border:1px solid var(--sc-line);background:var(--sc-bg);color:var(--sc-ink);border-radius:12px;padding:8px 10px;font:inherit;font-size:14px;min-height:56px;outline:none}
.sc-rate .row{display:flex;gap:8px;justify-content:flex-end}
.sc-ghost{background:transparent;border:1px solid var(--sc-line);color:var(--sc-ink);font:inherit;font-weight:700;padding:9px 16px;border-radius:999px;cursor:pointer}
.sc-thanks{align-self:center;text-align:center;font-size:13px;opacity:.8;margin:4px 0}
.sc-err{font-size:12.5px;color:#ff8a8a;padding:0 14px 8px}
@media (prefers-reduced-motion:reduce){.sc-typing i{animation:none}}
`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SEND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
const ONLINE_MS = 3 * 60 * 1000; // the inbox checks in every minute while the team is available

/**
 * createSupportChat(options) → { open(), close(), setUser(user), destroy() }
 * options:
 *   site:        'Noorul Ayat'          shown in the header and saved with each conversation
 *   logo:        '/logo.svg'
 *   greeting:    (name) => 'Salaam ...' first message shown (not stored)
 *   theme:       { bg, panel, head, headInk, ink, line, acc, accInk, font }
 *   fs:          { db, doc, collection, setDoc, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, increment, getDocs, writeBatch, deleteDoc }
 *   bot:         { url: '/api/support-bot', token: () => Promise<idToken> }   leave out for no assistant
 *   onSignIn:    () => void   called when a signed-out visitor taps "Sign in"
 *   onUnread:    (n) => void  replies not read yet (for a dot on the site's chat button)
 */
export function createSupportChat(o) {
  const t = { bg: '#14172b', panel: '#232842', head: '#1c2140', headInk: '#fff', ink: '#eef0f8', line: 'rgba(255,255,255,.12)', acc: '#e8c468', accInk: '#1b1b1b', font: 'system-ui,sans-serif', ...(o.theme || {}) };
  const F = o.fs;
  if (!document.getElementById('sc-css')) { const s = document.createElement('style'); s.id = 'sc-css'; s.textContent = CSS; document.head.appendChild(s); }

  const root = document.createElement('div');
  root.className = 'sc-root'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Chat with ' + o.site); root.setAttribute('aria-hidden', 'true');
  for (const [k, v] of Object.entries({ bg: t.bg, panel: t.panel, head: t.head, 'head-ink': t.headInk, ink: t.ink, line: t.line, acc: t.acc, 'acc-ink': t.accInk, font: t.font })) root.style.setProperty('--sc-' + k, v);
  root.innerHTML = `
    <div class="sc-head">${o.logo ? `<img class="sc-logo" src="${esc(o.logo)}" alt="">` : ''}
      <div><div class="sc-title">${esc(o.site)}</div><div class="sc-sub"><span class="sc-dot"></span><span class="sc-st"></span></div></div>
      <button class="sc-x" type="button" aria-label="Close chat">×</button></div>
    <div class="sc-body" aria-live="polite"></div>
    <div class="sc-err" hidden></div>
    <form class="sc-foot"><textarea class="sc-in" rows="1" maxlength="2000" placeholder="Type your message" aria-label="Your message"></textarea>
      <button class="sc-send" type="submit" aria-label="Send" disabled>${SEND_ICON}</button></form>`;
  document.body.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const body = $('.sc-body'), form = $('.sc-foot'), input = $('.sc-in'), send = $('.sc-send'), err = $('.sc-err');

  let user = null, msgs = [], unsubMsgs = null, unsubConv = null, unsubStatus = null, isOpen = false, lastFocus = null;
  let mode = 'bot', teamOnline = false, thinking = false, thread = 0, delAsk = false, delTimer = null, rating = null, thanks = false;
  const hasBot = !!o.bot?.url;

  const fmtTime = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const fmtDay = (d) => { const t0 = new Date(); t0.setHours(0, 0, 0, 0); const dd = new Date(d); dd.setHours(0, 0, 0, 0); const n = Math.round((t0 - dd) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : d.toLocaleDateString([], { day: 'numeric', month: 'short', year: d.getFullYear() === t0.getFullYear() ? undefined : 'numeric' }); };

  function drawStatus() {
    $('.sc-dot').classList.toggle('on', teamOnline);
    $('.sc-st').textContent = teamOnline ? 'Our team is online' : hasBot ? 'Assistant here now · team replies within 24 hours' : 'We reply within 24 hours';
  }

  function render() {
    drawStatus();
    if (!user) {
      form.hidden = true;
      body.innerHTML = `<div class="sc-gate"><b>Sign in to chat with us</b><span style="opacity:.8">Your messages are saved to your account, so you'll see our reply next time you visit.</span>${o.onSignIn ? '<button class="sc-btn" type="button">Sign in</button>' : ''}</div>`;
      body.querySelector('.sc-btn')?.addEventListener('click', () => { close(); o.onSignIn(); });
      return;
    }
    form.hidden = false;
    const name = (user.displayName || '').split(' ')[0];
    let html = `<div class="sc-msg them">${esc(o.greeting ? o.greeting(name) : `Hi${name ? ' ' + name : ''}! How can we help?`)}</div>`;
    let day = '';
    const shown = msgs.filter((m) => (m.t || 0) === thread && m.kind !== 'rating'); // "Start a new chat" begins a fresh thread
    for (const m of shown) {
      const d = m.at?.toDate ? m.at.toDate() : new Date();
      const dk = fmtDay(d); if (dk !== day) { day = dk; html += `<div class="sc-day">${dk}</div>`; }
      const me = m.from === 'user';
      const who = m.from === 'bot' ? 'Assistant · ' : m.from === 'admin' ? 'Team · ' : '';
      html += `<div class="sc-msg ${me ? 'me' : 'them'}${m.pending ? ' pending' : ''}">${esc(m.text)}</div><div class="sc-time${me ? ' me' : ''}">${m.pending ? 'Sending…' : who + fmtTime(d)}</div>`;
    }
    if (thinking) html += '<div class="sc-typing" aria-label="The assistant is typing"><i></i><i></i><i></i></div>';
    if (thanks && !shown.length) html += `<div class="sc-thanks">Chat ended.${thanks === 'rated' ? ' Thanks for your feedback!' : ''} Send a message any time to start a new chat.</div>`;
    if (rating) {
      html += `<div class="sc-rate"><b>How did we do?</b><div class="sc-stars" role="radiogroup" aria-label="Rating">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="${rating.stars === n}" aria-label="${n} star${n > 1 ? 's' : ''}" data-star="${n}" class="${n <= rating.stars ? 'on' : ''}">★</button>`).join('')}</div>
        <textarea maxlength="500" placeholder="Anything we could do better? (optional)" aria-label="Your comment">${esc(rating.comment)}</textarea>
        <div class="row"><button type="button" class="sc-ghost" data-a="skip">Skip</button><button type="button" class="sc-btn" data-a="rate">Send</button></div></div>`;
    } else if (hasBot && mode !== 'human' && !thinking) html += '<button class="sc-person" type="button">Talk to a person</button>';
    if (!thinking && !rating && (shown.length || msgs.length)) html += `<div class="sc-end">${shown.length ? '<button type="button" data-a="end">End chat</button>' : ''}<button type="button" data-a="del" class="${delAsk ? 'warn' : ''}">${delAsk ? 'Tap again to delete everything' : 'Delete chat'}</button></div>`;
    body.innerHTML = html;
    body.querySelector('.sc-person')?.addEventListener('click', () => handOff(true));
    body.querySelector('[data-a="end"]')?.addEventListener('click', () => { rating = { stars: 0, comment: '' }; render(); body.querySelector('[data-star]')?.focus(); });
    // stars light up in place (no redraw, so nothing moves under the finger)
    body.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', () => {
      rating.stars = +b.dataset.star;
      body.querySelectorAll('[data-star]').forEach((x) => { const on = +x.dataset.star <= rating.stars; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(+x.dataset.star === rating.stars)); });
    }));
    body.querySelector('.sc-rate textarea')?.addEventListener('input', (e) => { rating.comment = e.target.value; });
    body.querySelector('[data-a="skip"]')?.addEventListener('click', () => endChat(false));
    body.querySelector('[data-a="rate"]')?.addEventListener('click', () => {
      if (!rating.stars) { const st = body.querySelector('.sc-stars'); st.insertAdjacentHTML('afterend', '<span style="font-size:12.5px;color:#ff8a8a">Pick a number of stars first.</span>'); body.querySelector('[data-star]').focus(); return; }
      endChat(true);
    });
    body.querySelector('[data-a="del"]')?.addEventListener('click', deleteChat);
    body.scrollTop = body.scrollHeight;
  }

  function watch() {
    unsubMsgs?.(); unsubConv?.(); unsubStatus?.(); unsubMsgs = unsubConv = unsubStatus = null; msgs = []; mode = 'bot';
    if (!user) { o.onUnread?.(0); render(); return; }
    unsubConv = F.onSnapshot(F.doc(F.db, 'support', user.uid), (s) => {
      const d = s.exists() ? s.data() : {};
      mode = d.mode === 'human' ? 'human' : 'bot';
      thread = d.thread || 0;
      const n = d.userUnread || 0;
      root.dataset.unread = n;
      if (isOpen && n) markRead(); else o.onUnread?.(n);
      if (isOpen) render();
    }, (e) => { root.dataset.err = e.code || e.message; });
    unsubStatus = F.onSnapshot(F.doc(F.db, 'supportMeta', 'status'), (s) => {
      const d = s.exists() ? s.data() : {};
      const at = d.at?.toMillis ? d.at.toMillis() : 0;
      teamOnline = !!d.online && Date.now() - at < ONLINE_MS;
      drawStatus();
    }, () => {});
    if (isOpen) listen();
  }
  function listen() {
    if (unsubMsgs || !user) return;
    const q = F.query(F.collection(F.db, 'support', user.uid, 'msgs'), F.orderBy('at', 'asc'), F.limit(300));
    unsubMsgs = F.onSnapshot(q, { includeMetadataChanges: true }, (s) => { msgs = s.docs.map((d) => ({ ...d.data({ serverTimestamps: 'estimate' }), pending: d.metadata.hasPendingWrites })); render(); }, () => {});
  }
  function markRead() { if (user) F.setDoc(F.doc(F.db, 'support', user.uid), { userUnread: 0 }, { merge: true }).catch(() => {}); o.onUnread?.(0); }

  const convRef = () => F.doc(F.db, 'support', user.uid);
  const addMsg = (from, text, extra) => F.addDoc(F.collection(F.db, 'support', user.uid, 'msgs'), { from, text, at: F.serverTimestamp(), t: thread, ...(extra || {}) });

  // End chat: ask how it went (stars + comment), then the next message starts a fresh chat.
  async function endChat(send) {
    const r = rating; rating = null;
    if (send && r.stars) {
      const text = `${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)} Rated this chat ${r.stars}/5${r.comment.trim() ? ': ' + r.comment.trim().slice(0, 500) : ''}`;
      try { await addMsg('user', text, { kind: 'rating', stars: r.stars }); } catch {}
    }
    thanks = send && r.stars ? 'rated' : 'ended';
    await newChat(send && r.stars ? `Rated ${r.stars}/5` : 'Ended the chat');
  }

  // Start a new chat: the old messages stay with the team, but this screen starts fresh with the assistant.
  async function newChat(last = 'Started a new chat') {
    thread += 1; mode = 'bot'; render();
    try { await F.setDoc(convRef(), { name: user.displayName || '', email: user.email || '', site: o.site, thread, mode: 'bot', updated: F.serverTimestamp(), last, lastFrom: 'user', userUnread: 0 }, { merge: true }); } catch {}
    input.focus();
  }
  // Delete chat: removes every message for good (for the team too). Asks twice.
  async function deleteChat() {
    if (!delAsk) { delAsk = true; render(); clearTimeout(delTimer); delTimer = setTimeout(() => { delAsk = false; render(); }, 4000); return; }
    delAsk = false; clearTimeout(delTimer);
    try {
      const snap = await F.getDocs(F.collection(F.db, 'support', user.uid, 'msgs'));
      for (let i = 0; i < snap.docs.length; i += 400) {
        const b = F.writeBatch(F.db);
        snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref));
        await b.commit();
      }
      await F.deleteDoc(convRef());
      thread = 0; mode = 'bot'; msgs = [];
    } catch { err.textContent = 'The chat couldn\'t be deleted. Try again.'; err.hidden = false; }
    render();
  }

  async function sendMsg(text) {
    err.hidden = true; thanks = false;
    try {
      await addMsg('user', text);
      const conv = { name: user.displayName || '', email: user.email || '', site: o.site, updated: F.serverTimestamp(), last: text.slice(0, 140), lastFrom: 'user', userUnread: 0 };
      if (!hasBot || mode === 'human') conv.adminUnread = F.increment(1); // the team only gets a badge when it's their turn
      if (!hasBot) conv.mode = 'human';
      await F.setDoc(convRef(), conv, { merge: true });
    } catch (e) {
      err.textContent = 'That message didn\'t send. Check your connection and try again.'; err.hidden = false;
      input.value = input.value || text; fit(); return;
    }
    if (hasBot && mode !== 'human') ask();
  }

  // The assistant answers from the site's facts; it hands over when someone wants a person or it isn't sure.
  async function ask() {
    thinking = true; render();
    let reply = '', handoff = false;
    try {
      const history = msgs.filter((m) => (m.t || 0) === thread).slice(-12).map((m) => ({ from: m.from, text: m.text }));
      const r = await fetch(o.bot.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await o.bot.token?.(), messages: history }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'busy');
      reply = String(j.reply || '').trim(); handoff = !!j.handoff;
    } catch { handoff = true; reply = ''; }
    thinking = false;
    try {
      if (handoff) await handOff(false, reply);
      else if (reply) await addMsg('bot', reply.slice(0, 1500));
    } catch {}
    render();
  }

  async function handOff(asked, why) {
    if (!user || mode === 'human') return;
    mode = 'human'; render();
    const lead = asked ? '' : why ? why + ' ' : '';
    const note = teamOnline
      ? `${lead}I've passed this to our team. Someone is online and will reply here soon.`
      : `${lead}I've passed this to our team. They're not online right now, but you'll get an answer here within 24 hours. You can close the chat: the reply will be waiting for you.`;
    await addMsg('bot', note.trim());
    await F.setDoc(convRef(), { name: user.displayName || '', email: user.email || '', site: o.site, mode: 'human', updated: F.serverTimestamp(), lastFrom: 'user', adminUnread: F.increment(1), userUnread: 0, ...(asked ? { last: 'Asked to talk to a person' } : {}) }, { merge: true });
  }

  const fit = () => { input.style.height = 'auto'; const h = input.scrollHeight; input.style.height = Math.min(120, h) + 'px'; input.style.overflowY = h > 120 ? 'auto' : 'hidden'; send.disabled = !input.value.trim(); };
  input.addEventListener('input', fit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v || !user || thinking) return; input.value = ''; fit(); sendMsg(v); });
  $('.sc-x').addEventListener('click', () => close());
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  function open() {
    if (isOpen) return; isOpen = true; lastFocus = document.activeElement;
    root.classList.add('open'); root.setAttribute('aria-hidden', 'false');
    listen(); markRead(); render();
    setTimeout(() => (user ? input : root.querySelector('.sc-btn, .sc-x'))?.focus(), 60);
  }
  function close() {
    if (!isOpen) return; isOpen = false;
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    if (root.contains(document.activeElement)) document.activeElement.blur();
    if (lastFocus && lastFocus.offsetParent !== null) lastFocus.focus?.();
  }
  function setUser(u) { root.dataset.user = u?.uid ? 'yes' : 'no'; const same = (u?.uid || null) === (user?.uid || null); user = u || null; if (!same) watch(); else if (isOpen) render(); }
  render();
  return { open, close, setUser, destroy() { unsubMsgs?.(); unsubConv?.(); unsubStatus?.(); root.remove(); } };
}
