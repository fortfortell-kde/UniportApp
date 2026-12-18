// Data layer. Uses Firebase when VITE_FIREBASE_* env vars are set; otherwise falls back to
// a browser-local store (localStorage) so the app still runs without a backend.
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, updatePassword } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot, query, where, getDoc, arrayUnion, documentId, increment } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const e = import.meta.env;
const cfg = { apiKey: e.VITE_FIREBASE_API_KEY, authDomain: e.VITE_FIREBASE_AUTH_DOMAIN, projectId: e.VITE_FIREBASE_PROJECT_ID, storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET, messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID, appId: e.VITE_FIREBASE_APP_ID };
export const LIVE = !!(cfg.apiKey && cfg.projectId);
let auth, fs, st;
if (LIVE) { const app = initializeApp(cfg); auth = getAuth(app); fs = getFirestore(app); st = getStorage(app); }

const L = (() => { try { return JSON.parse(localStorage.getItem("uniport_local")) || { d: {}, a: {}, s: null }; } catch (x) { return { d: {}, a: {}, s: null }; } })();
const save = () => { try { localStorage.setItem("uniport_local", JSON.stringify(L)); } catch (x) {} };
const ls = new Set(), as = new Set();
const fire = () => ls.forEach((f) => f()), notify = () => as.forEach((f) => f());
const rid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const rows = (c) => Object.entries(L.d[c] || {}).map(([id, v]) => ({ id, ...v }));
const clean = (o) => JSON.parse(JSON.stringify(o));
const hash = async (p) => { try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("uniport:" + p)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); } catch (x) { return p; } };
export function resetLocal() { try { localStorage.removeItem("uniport_local"); } catch (x) {} window.location.reload(); }
const MSG = { "auth/invalid-credential": "Wrong ID or password", "auth/user-not-found": "Account not found", "auth/wrong-password": "Wrong ID or password", "auth/email-already-in-use": "This ID is already registered", "auth/weak-password": "Password must be at least 6 characters", "auth/requires-recent-login": "Please sign in again, then retry", "permission-denied": "You do not have permission for that" };
export const msg = (x) => MSG[x.code] || x.message || "Something went wrong";
export const all = rows;

export function sub(c, cb, w) {
  if (LIVE) {
    const q = w ? query(collection(fs, c), where(w[0] === "id" ? documentId() : w[0], "==", w[1])) : collection(fs, c);
    return onSnapshot(q, (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))), (x) => console.warn(c, x.message));
  }
  const f = () => cb(rows(c).filter((r) => !w || r[w[0]] === w[1])); ls.add(f); f(); return () => ls.delete(f);
}
export async function get(c, id) { if (LIVE) { const s = await getDoc(doc(fs, c, id)); return s.exists() ? { id, ...s.data() } : null; } const v = (L.d[c] || {})[id]; return v ? { id, ...v } : null; }
export async function set(c, id, o, merge) { o = clean(o); if (LIVE) return setDoc(doc(fs, c, id), o, { merge: !!merge }); L.d[c] = L.d[c] || {}; L.d[c][id] = merge ? { ...L.d[c][id], ...o } : o; save(); fire(); }
export async function add(c, o) { o = { ...o, ts: Date.now() }; if (LIVE) return (await addDoc(collection(fs, c), clean(o))).id; const id = rid(); await set(c, id, o); return id; }
export async function upd(c, id, p) { p = clean(p); if (LIVE) return updateDoc(doc(fs, c, id), p); L.d[c] = L.d[c] || {}; L.d[c][id] = { ...L.d[c][id], ...p }; save(); fire(); }
export async function del(c, id) { if (LIVE) return deleteDoc(doc(fs, c, id)); delete (L.d[c] || {})[id]; save(); fire(); }
export async function inc(c, id, f, n) { if (LIVE) return setDoc(doc(fs, c, id), { [f]: increment(n) }, { merge: true }); L.d[c] = L.d[c] || {}; const o = L.d[c][id] || {}; o[f] = (o[f] || 0) + n; L.d[c][id] = o; save(); fire(); }
export async function arr(c, id, f, v) { if (LIVE) return updateDoc(doc(fs, c, id), { [f]: arrayUnion(v) }); const o = (L.d[c] || {})[id] || {}; o[f] = [...new Set([...(o[f] || []), v])]; L.d[c] = L.d[c] || {}; L.d[c][id] = o; save(); fire(); }

export async function signIn(em, p) { if (LIVE) return signInWithEmailAndPassword(auth, em, p); const a = L.a[em]; if (!a || a.p !== (await hash(p))) throw { code: "auth/invalid-credential" }; L.s = a.u; save(); notify(); }
export async function signUp(em, p) { if (LIVE) return (await createUserWithEmailAndPassword(auth, em, p)).user.uid; if (L.a[em]) throw { code: "auth/email-already-in-use" }; if (p.length < 6) throw { code: "auth/weak-password" }; const u = rid(); L.a[em] = { p: await hash(p), u }; L.s = u; save(); notify(); return u; }
// creates an account without signing the current admin out
export async function signUpOther(em, p) {
  if (LIVE) { const a2 = initializeApp(cfg, "sec" + Date.now()), au = getAuth(a2); const id = (await createUserWithEmailAndPassword(au, em, p)).user.uid; await signOut(au); return id; }
  if (L.a[em]) throw { code: "auth/email-already-in-use" }; if (p.length < 6) throw { code: "auth/weak-password" }; const u = rid(); L.a[em] = { p: await hash(p), u }; save(); return u;
}
export async function logout() { if (LIVE) return signOut(auth); L.s = null; save(); notify(); }
export function onAuth(cb) { if (LIVE) return onAuthStateChanged(auth, (u) => cb(u ? u.uid : null)); const f = () => cb(L.s); as.add(f); f(); return () => as.delete(f); }
export async function changePassword(p) { if (LIVE) return updatePassword(auth.currentUser, p); const a = Object.values(L.a).find((x) => x.u === L.s); if (a) { a.p = await hash(p); save(); } }
export async function uploadFile(path, file) { if (LIVE) { const r = ref(st, path); await uploadBytes(r, file); return getDownloadURL(r); } return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); }); }
