import { firebaseConfig } from "./auth-config.js";
if (firebaseConfig) {
  window.authEnabled = true;
  const V = "10.12.2", base = `https://www.gstatic.com/firebasejs/${V}/`;
  const [{ initializeApp }, { getAuth, onAuthStateChanged, signOut, updateProfile }, fs] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js").catch(() => null)]);
  const fbApp = initializeApp(firebaseConfig), auth = getAuth(fbApp), db = fs ? fs.getFirestore(fbApp) : null;
  const saveUser = u => { if (!db) return; try { fs.setDoc(fs.doc(db, "users", u.uid), { name: u.displayName || "", email: u.email || "", lastSeen: fs.serverTimestamp() }, { merge: true }).catch(() => {}); } catch (e) {} };
  window.authSignOut = () => signOut(auth).then(() => location.replace("/"));
  window.authToken = () => auth.currentUser ? auth.currentUser.getIdToken() : Promise.resolve(null);
  const uref = () => fs.doc(db, "users", auth.currentUser.uid);
  window.cloudLoad = async () => { if (!db || !auth.currentUser) return null; const d = await fs.getDoc(uref()); return d.exists() ? d.data() : {}; };
  window.cloudSave = (data, ts) => (db && auth.currentUser) ? fs.setDoc(uref(), { data, ts, synced: fs.serverTimestamp() }, { merge: true }) : Promise.resolve();
  window.authSetName = async n => { await updateProfile(auth.currentUser, { displayName: n }); saveUser(auth.currentUser); window.authUser = { ...window.authUser, displayName: n }; window.dispatchEvent(new Event("authname")); };
  onAuthStateChanged(auth, u => {
    if (!u) { location.replace("/"); return; }
    window.authUser = { displayName: u.displayName, email: u.email }; saveUser(u);
    window.dispatchEvent(new Event("authchange"));
  });
}
