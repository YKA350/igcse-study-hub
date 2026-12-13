// Support chat: our own live chat for every project (Noorul Ayat, GCSE Study, ...).
// One file, no dependencies. Each site passes in its own Firebase (auth user + Firestore functions)
// and its colours. Messages live in that site's Firestore:
//   support/{uid}            one conversation per signed-in user (name, last message, unread counts)
//   support/{uid}/msgs/{id}  the messages: { from: 'user' | 'admin', text, at }
// Replies are written from the private inbox page.

const CSS = `
.sc-root{position:fixed;inset:auto 18px 18px auto;z-index:2147483000;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 36px));display:flex;flex-direction:column;
  background:var(--sc-bg);color:var(--sc-ink);border:1px solid var(--sc-line);border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.35);overflow:hidden;font-family:var(--sc-font);
  transform:translateY(16px) scale(.98);opacity:0;pointer-events:none;transition:transform .22s ease,opacity .22s ease}
.sc-root.open{transform:none;opacity:1;pointer-events:auto}
@media (max-width:560px){.sc-root{inset:0;width:100%;height:100%;border-radius:0;border:0}}
@media (prefers-reduced-motion:reduce){.sc-root{transition:none}}
.sc-head{display:flex;align-items:center;gap:12px;padding:14px 16px;background:var(--sc-head);color:var(--sc-head-ink)}
.sc-logo{width:38px;height:38px;border-radius:12px;flex:none;object-fit:cover;background:rgba(255,255,255,.12)}
.sc-title{font-weight:800;font-size:16px;line-height:1.2}
.sc-sub{font-size:12.5px;opacity:.8;display:flex;align-items:center;gap:6px}
.sc-dot{width:8px;height:8px;border-radius:50%;background:#3ddc84;display:inline-block}
.sc-x{margin-left:auto;background:transparent;border:0;color:inherit;font-size:26px;line-height:1;cursor:pointer;width:36px;height:36px;border-radius:10px}
.sc-x:hover,.sc-x:focus-visible{background:rgba(255,255,255,.14);outline:none}
.sc-body{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}
.sc-msg{max-width:82%;padding:9px 13px;border-radius:18px;line-height:1.45;font-size:14.5px;white-space:pre-wrap;overflow-wrap:anywhere}
.sc-msg.them{align-self:flex-start;background:var(--sc-panel);border-bottom-left-radius:6px}
.sc-msg.me{align-self:flex-end;background:var(--sc-acc);color:var(--sc-acc-ink);border-bottom-right-radius:6px}
.sc-msg.pending{opacity:.6}
.sc-time{font-size:11px;opacity:.6;margin:2px 6px 6px}
.sc-time.me{align-self:flex-end}
.sc-day{align-self:center;font-size:11.5px;opacity:.6;margin:6px 0}
.sc-foot{display:flex;gap:8px;padding:10px;border-top:1px solid var(--sc-line);background:var(--sc-bg)}
.sc-in{flex:1;resize:none;overflow-y:hidden;border:1px solid var(--sc-line);background:var(--sc-panel);color:var(--sc-ink);border-radius:16px;padding:10px 13px;font:inherit;font-size:15px;max-height:120px;min-height:42px;outline:none}
.sc-in:focus{border-color:var(--sc-acc)}
.sc-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--sc-acc);color:var(--sc-acc-ink);cursor:pointer;display:grid;place-items:center}
.sc-send:disabled{opacity:.45;cursor:default}
.sc-send svg{width:20px;height:20px}
.sc-gate{margin:auto;text-align:center;padding:24px;display:grid;gap:12px;justify-items:center}
.sc-btn{border:0;background:var(--sc-acc);color:var(--sc-acc-ink);font:inherit;font-weight:800;padding:11px 20px;border-radius:999px;cursor:pointer}
.sc-err{font-size:12.5px;color:#ff8a8a;padding:0 14px 8px}
`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SEND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

/**
 * createSupportChat(options) → { open(), close(), setUser(user), destroy() }
 * options:
 *   site:        'Noorul Ayat'          shown in the header and saved with each conversation
 *   logo:        '/logo.svg'
 *   greeting:    (name) => 'Salaam ...' first message shown (not stored)
 *   replyNote:   'We usually reply within a day'
 *   theme:       { bg, panel, head, headInk, ink, line, acc, accInk, font }
 *   fs:          { db, doc, collection, setDoc, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, increment }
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
      <div><div class="sc-title">${esc(o.site)}</div><div class="sc-sub"><span class="sc-dot"></span>${esc(o.replyNote || 'We usually reply within a day')}</div></div>
      <button class="sc-x" type="button" aria-label="Close chat">×</button></div>
    <div class="sc-body" aria-live="polite"></div>
    <div class="sc-err" hidden></div>
    <form class="sc-foot"><textarea class="sc-in" rows="1" maxlength="2000" placeholder="Type your message" aria-label="Your message"></textarea>
      <button class="sc-send" type="submit" aria-label="Send" disabled>${SEND_ICON}</button></form>`;
  document.body.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const body = $('.sc-body'), form = $('.sc-foot'), input = $('.sc-in'), send = $('.sc-send'), err = $('.sc-err');

  let user = null, msgs = [], unsubMsgs = null, unsubConv = null, isOpen = false, lastFocus = null;

  const fmtTime = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const fmtDay = (d) => { const t0 = new Date(); t0.setHours(0, 0, 0, 0); const dd = new Date(d); dd.setHours(0, 0, 0, 0); const n = Math.round((t0 - dd) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : d.toLocaleDateString([], { day: 'numeric', month: 'short', year: d.getFullYear() === t0.getFullYear() ? undefined : 'numeric' }); };

  function render() {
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
    for (const m of msgs) {
      const d = m.at?.toDate ? m.at.toDate() : new Date();
      const dk = fmtDay(d); if (dk !== day) { day = dk; html += `<div class="sc-day">${dk}</div>`; }
      const me = m.from === 'user';
      html += `<div class="sc-msg ${me ? 'me' : 'them'}${m.pending ? ' pending' : ''}">${esc(m.text)}</div><div class="sc-time${me ? ' me' : ''}">${m.pending ? 'Sending…' : fmtTime(d)}</div>`;
    }
    body.innerHTML = html;
    body.scrollTop = body.scrollHeight;
  }

  function watch() {
    unsubMsgs?.(); unsubConv?.(); unsubMsgs = unsubConv = null; msgs = [];
    if (!user) { o.onUnread?.(0); render(); return; }
    const conv = F.doc(F.db, 'support', user.uid);
    unsubConv = F.onSnapshot(conv, (s) => {
      const n = s.exists() ? s.data().userUnread || 0 : 0;
      root.dataset.unread = n; // shows on the page element, handy when checking
      if (isOpen && n) markRead(); else o.onUnread?.(n);
    }, (e) => { root.dataset.err = e.code || e.message; });
    // The message list is only loaded once the chat has been opened.
    if (isOpen) listen();
  }
  function listen() {
    if (unsubMsgs || !user) return;
    const q = F.query(F.collection(F.db, 'support', user.uid, 'msgs'), F.orderBy('at', 'asc'), F.limit(300));
    unsubMsgs = F.onSnapshot(q, { includeMetadataChanges: true }, (s) => { msgs = s.docs.map((d) => ({ ...d.data({ serverTimestamps: 'estimate' }), pending: d.metadata.hasPendingWrites })); render(); }, () => {});
  }
  function markRead() { if (user) F.setDoc(F.doc(F.db, 'support', user.uid), { userUnread: 0 }, { merge: true }).catch(() => {}); o.onUnread?.(0); }

  async function sendMsg(text) {
    err.hidden = true;
    try {
      await F.addDoc(F.collection(F.db, 'support', user.uid, 'msgs'), { from: 'user', text, at: F.serverTimestamp() });
      await F.setDoc(F.doc(F.db, 'support', user.uid), {
        name: user.displayName || '', email: user.email || '', site: o.site,
        updated: F.serverTimestamp(), last: text.slice(0, 140), lastFrom: 'user', adminUnread: F.increment(1), userUnread: 0,
      }, { merge: true });
    } catch (e) {
      err.textContent = 'That message didn\'t send. Check your connection and try again.'; err.hidden = false;
      input.value = input.value || text; fit();
    }
  }

  const fit = () => { input.style.height = 'auto'; const h = input.scrollHeight; input.style.height = Math.min(120, h) + 'px'; input.style.overflowY = h > 120 ? 'auto' : 'hidden'; send.disabled = !input.value.trim(); };
  input.addEventListener('input', fit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v || !user) return; input.value = ''; fit(); sendMsg(v); });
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
  function setUser(u) { root.dataset.user = u?.uid ? 'yes' : 'no'; const same = (u?.uid || null) === (user?.uid || null); user = u || null; if (!same) watch(); else render(); }
  render();
  return { open, close, setUser, destroy() { unsubMsgs?.(); unsubConv?.(); root.remove(); } };
}
