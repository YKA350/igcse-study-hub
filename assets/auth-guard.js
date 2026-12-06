import { firebaseConfig } from "./auth-config.js";
if (firebaseConfig) {
  window.authEnabled = true;
  const V = "10.12.2", base = `https://www.gstatic.com/firebasejs/${V}/`;
  const [{ initializeApp }, { getAuth, onAuthStateChanged, signOut, updateProfile }] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js")]);
  const auth = getAuth(initializeApp(firebaseConfig));
  window.authSignOut = () => signOut(auth).then(() => location.replace("/"));
  window.authToken = () => auth.currentUser ? auth.currentUser.getIdToken() : Promise.resolve(null);
  window.authSetName = async n => { await updateProfile(auth.currentUser, { displayName: n }); window.authUser = { ...window.authUser, displayName: n }; window.dispatchEvent(new Event("authname")); };
  onAuthStateChanged(auth, u => {
    if (!u) { location.replace("/"); return; }
    window.authUser = { displayName: u.displayName, email: u.email };
    window.dispatchEvent(new Event("authchange"));
  });
}
