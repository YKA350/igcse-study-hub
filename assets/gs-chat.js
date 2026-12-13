/* GCSE Study's own support chat (replaces tawk.to). Messages are saved in Firestore support/<uid>;
   replies come from the private inbox. Uses the shared assets/support-chat.js. */
import { firebaseConfig } from "./auth-config.js";
import { createSupportChat } from "./support-chat.js";
const V = "10.12.2", base = `https://www.gstatic.com/firebasejs/${V}/`;
let chat = null;
export const ready = (async () => {
  if (!firebaseConfig) return null;
  const [{ initializeApp, getApps }, { getAuth, onAuthStateChanged }, fs] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
  const app = getApps()[0] || initializeApp(firebaseConfig);
  chat = createSupportChat({
    site: "GCSE Study",
    logo: "/assets/icons/icon-192.png",
    greeting: (n) => `Hi${n ? " " + n : ""}! I'm the GCSE Study assistant. Ask me anything about the site, or tap "Talk to a person" to message our team.`,
    teamName: "GCSE Study team",
    theme: { bg: "var(--panel,#fff)", panel: "var(--soft,#F0EEFA)", head: "var(--accent,#6D5DD3)", headInk: "var(--on-c,#fff)", ink: "var(--ink,#1E1B3A)", line: "var(--line,#E7E4F5)", acc: "var(--accent,#6D5DD3)", accInk: "var(--on-c,#fff)", font: "var(--font,Nunito,system-ui,sans-serif)" },
    fs: { db: fs.getFirestore(app), doc: fs.doc, collection: fs.collection, setDoc: fs.setDoc, addDoc: fs.addDoc, onSnapshot: fs.onSnapshot, query: fs.query, orderBy: fs.orderBy, limit: fs.limit, serverTimestamp: fs.serverTimestamp, increment: fs.increment, getDocs: fs.getDocs, writeBatch: fs.writeBatch, deleteDoc: fs.deleteDoc, updateDoc: fs.updateDoc, deleteField: fs.deleteField },
    bot: { url: "/api/support-bot", token: () => getAuth(app).currentUser?.getIdToken() },
    onSignIn: () => { location.href = "/login"; },
    onUnread: (n) => {
      document.querySelectorAll("#talkUs, [data-chat]").forEach((b) => b.classList.toggle("has-reply", n > 0));
      window.dispatchEvent(new CustomEvent("gschat-unread", { detail: n }));
    },
  });
  onAuthStateChanged(getAuth(app), (u) => chat.setUser(u));
  return chat;
})();
export async function open() { (await ready)?.open(); }
