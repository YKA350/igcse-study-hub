/* Student reviews: public list + own review (Firestore "reviews/<uid>"). Works on the landing page and in the app. */
import { firebaseConfig } from "./auth-config.js";
const css = `.rvw{display:grid;gap:18px}.rvw-sum{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.rvw-avg{font:900 clamp(44px,8vw,68px)/1 var(--font,system-ui);letter-spacing:-2px}
.rvw-stars{--p:100%;display:inline-block;width:max-content;align-self:flex-start;font-size:26px;letter-spacing:3px;background:linear-gradient(90deg,#FFB400 var(--p),rgba(120,120,150,.3) var(--p));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;line-height:1}
.rvw-n{color:var(--muted,#6b6890);font-weight:700}
.rvw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:14px}
.rvw-card{background:var(--panel,#fff);border:1px solid var(--line,rgba(0,0,0,.08));border-radius:20px;padding:16px 18px;box-shadow:var(--shadow,0 6px 20px rgba(60,40,160,.08));display:flex;flex-direction:column;gap:8px;min-width:0}
.rvw-card .rvw-stars{font-size:18px;letter-spacing:2px}.rvw-card p{margin:0;line-height:1.5;overflow-wrap:anywhere}
.rvw-by{margin-top:auto;font-size:13px;color:var(--muted,#6b6890);font-weight:700}
.rvw-marq{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);padding:6px 0}
.rvw-track{display:flex;gap:14px;width:max-content;animation:rvwmove var(--d,40s) linear infinite}.rvw-marq:hover .rvw-track,.rvw-marq:focus-within .rvw-track{animation-play-state:paused}
.rvw-marq .rvw-card{width:290px;flex:none}@keyframes rvwmove{to{transform:translateX(calc(-50% - 7px))}}
@media (prefers-reduced-motion:reduce){.rvw-marq{overflow-x:auto;-webkit-mask-image:none;mask-image:none}.rvw-track{animation:none}.rvw-track>[aria-hidden=true]{display:none}}
.rvw-empty{color:var(--muted,#6b6890);font-weight:700}`;
const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pct = r => Math.max(0, Math.min(100, r / 5 * 100)).toFixed(0) + "%";
let API = null;
function ensureCss() { if (document.getElementById("rvw-css")) return; const s = document.createElement("style"); s.id = "rvw-css"; s.textContent = css; document.head.appendChild(s); }
function stats(list) { const n = list.length, avg = n ? list.reduce((a, r) => a + r.rating, 0) / n : 0; return { n, avg }; }
function paint(el, list) {
  ensureCss(); const { n, avg } = stats(list), sec = el.dataset.section ? document.getElementById(el.dataset.section) : null;
  if (!n) { if (sec) sec.hidden = true; el.innerHTML = el.dataset.empty ? `<p class="rvw-empty">No reviews yet. Be the first to rate GCSE Study!</p>` : ""; return; }
  if (sec) sec.hidden = false;
  const card = r => `<article class="rvw-card"><span class="rvw-stars" style="--p:${pct(r.rating)}" role="img" aria-label="${r.rating} out of 5 stars">★★★★★</span>${r.text ? `<p>${E(r.text)}</p>` : ""}<div class="rvw-by">${E(r.name)}${r.when ? " · " + E(r.when) : ""}</div></article>`;
  const head = `<div class="rvw-sum"><span class="rvw-avg">${avg.toFixed(1)}</span><div><span class="rvw-stars" style="--p:${pct(avg)}" role="img" aria-label="${avg.toFixed(1)} out of 5 stars">★★★★★</span><div class="rvw-n">${n} review${n === 1 ? "" : "s"} from students</div></div></div>`;
  if (n > 3) { const all = list.slice(0, 30), one = all.map(card).join(""); el.innerHTML = `<div class="rvw">${head}<div class="rvw-marq" tabindex="0" aria-label="Student reviews"><div class="rvw-track" style="--d:${Math.max(24, all.length * 6)}s"><div style="display:contents">${one}</div><div style="display:contents" aria-hidden="true">${one}</div></div></div></div>`; return; }
  const show = list.slice(0, +el.dataset.max || 6);
  el.innerHTML = `<div class="rvw"><div class="rvw-sum"><span class="rvw-avg">${avg.toFixed(1)}</span><div><span class="rvw-stars" style="--p:${pct(avg)}" role="img" aria-label="${avg.toFixed(1)} out of 5 stars">★★★★★</span><div class="rvw-n">${n} review${n === 1 ? "" : "s"} from students</div></div></div>
    <div class="rvw-grid">${show.map(r => `<article class="rvw-card"><span class="rvw-stars" style="--p:${pct(r.rating)}" role="img" aria-label="${r.rating} out of 5 stars">★★★★★</span>${r.text ? `<p>${E(r.text)}</p>` : ""}<div class="rvw-by">${E(r.name)}${r.when ? " · " + E(r.when) : ""}</div></article>`).join("")}</div></div>`;
}
let cache = null;
async function mountAll(root) {
  const els = [...(root || document).querySelectorAll("[data-reviews]")].filter(e => !e.dataset.done); if (!els.length || !API) return;
  els.forEach(e => e.dataset.done = "1");
  try { cache = cache || await API.list(); } catch (e) { cache = []; }
  els.forEach(e => paint(e, cache));
}
if (firebaseConfig) {
  try {
    const V = "10.12.2", base = `https://www.gstatic.com/firebasejs/${V}/`;
    const [{ initializeApp }, { getAuth }, fs] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
    const app = initializeApp(firebaseConfig), db = fs.getFirestore(app), auth = getAuth(app);
    const when = t => { try { return t.toDate().toLocaleDateString("en-GB", { month: "short", year: "numeric" }); } catch (e) { return ""; } };
    API = {
      async list() {
        const snap = await fs.getDocs(fs.query(fs.collection(db, "reviews"), fs.where("hidden", "==", false), fs.limit(100)));
        return snap.docs.map(d => { const x = d.data(); return { id: d.id, name: x.name || "Student", rating: +x.rating || 0, text: x.text || "", ms: x.updated && x.updated.toMillis ? x.updated.toMillis() : 0, when: when(x.updated) }; })
          .filter(r => r.rating >= 1 && r.rating <= 5).sort((a, b) => b.ms - a.ms);
      },
      async mine() { await auth.authStateReady(); if (!auth.currentUser) return null; try { const d = await fs.getDoc(fs.doc(db, "reviews", auth.currentUser.uid)); return d.exists() ? d.data() : null; } catch (e) { return null; } },
      async save(r) { await auth.authStateReady(); const u = auth.currentUser; if (!u) throw new Error("signin"); await fs.setDoc(fs.doc(db, "reviews", u.uid), { name: r.name, rating: r.rating, text: r.text, hidden: false, updated: fs.serverTimestamp() }); cache = null; document.querySelectorAll("[data-reviews]").forEach(e => delete e.dataset.done); mountAll(); },
      async remove() { await auth.authStateReady(); const u = auth.currentUser; if (!u) return; await fs.deleteDoc(fs.doc(db, "reviews", u.uid)); cache = null; document.querySelectorAll("[data-reviews]").forEach(e => delete e.dataset.done); mountAll(); }
    };
    window.gsReviews = API; window.dispatchEvent(new Event("gsreviews"));
    mountAll();
    new MutationObserver(ms => { ms.forEach(m => m.addedNodes.forEach(x => { if (x.nodeType === 1 && (x.matches("[data-reviews]") || x.querySelector("[data-reviews]"))) mountAll(x.parentNode || document); })); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) { /* offline or blocked: the page just doesn't show reviews */ }
}
