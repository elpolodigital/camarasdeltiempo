// Solo inicio de sesión. El permiso real de escritura lo decide el Apps Script.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onIdTokenChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { FIREBASE } from "./config.js";
const app = initializeApp(FIREBASE);
const auth = getAuth(app);
// Aparte, para que un bloqueador de anuncios que frene Analytics no rompa la página.
import("https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js")
  .then(m => m.getAnalytics(app)).catch(() => {});
let token = null;
export const getToken = () => token;
export const getEmail = () => auth.currentUser?.email || "";
export const freshToken = async () => auth.currentUser ? auth.currentUser.getIdToken() : null;
// Firebase recuerda la sesión: al recargar la página se sigue dentro.
export const watchAuth = cb => onIdTokenChanged(auth, async u => { token = u ? await u.getIdToken() : null; cb(u); });
export async function toggleLogin() {
  if (auth.currentUser) return signOut(auth);
  await signInWithPopup(auth, new GoogleAuthProvider());
}
