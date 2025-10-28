// firebase.js  (copy this whole file)
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  orderBy,
  updateDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

/* ====== FILL THESE ======
  1) Replace FIREBASE_CONFIG with your Firebase web config (from console)
  2) Replace ADMIN_UID with your Firebase user UID (you signed in once earlier)
*/
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDEJVTASuoQaA_gD2iYrUL6R3APwfXeudU",
  authDomain: "robolabo-a9347.firebaseapp.com",
  projectId: "robolabo-a9347",
  storageBucket: "robolabo-a9347.firebasestorage.app",
  messagingSenderId: "825889845517",
  appId: "1:825889845517:web:7ac4cd380f65f769924044"
};
export const ADMIN_UID = "jHOAyp4Zm5TjFhHGksYzFSvFpMT2";
/* ========================= */

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const projectsCol = collection(db, "projects");

// AUTH ACTIONS
export async function googleSignIn() {
  try {
    await signInWithPopup(auth, provider);
    return auth.currentUser;
  } catch (e) {
    console.error("Sign in error", e);
    throw e;
  }
}
export function signOutUser() { return signOut(auth); }
export function currentUser() { return auth.currentUser; }
export function onAuthChange(cb) { return onAuthStateChanged(auth, cb); }

// PROJECT HELPERS
export async function saveProjectSubmission(payload) {
  // payload: { title, shortDesc, fullDesc, components[], difficulty, imageURL, github, demo }
  const docRef = await addDoc(projectsCol, {
    ...payload,
    createdAt: serverTimestamp(),
    status: "pending",
    author: {
      uid: auth.currentUser ? auth.currentUser.uid : null,
      name: auth.currentUser ? auth.currentUser.displayName : null,
      email: auth.currentUser ? auth.currentUser.email : null
    }
  });
  return docRef.id;
}

export async function fetchApprovedProjects() {
  const q = query(projectsCol, where("status", "==", "approved"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function fetchPendingProjects() {
  const q = query(projectsCol, where("status", "==", "pending"), orderBy("createdAt","asc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function approveProject(projectId) {
  const u = auth.currentUser;
  if (!u || u.uid !== ADMIN_UID) throw new Error("Not authorized");
  const ref = doc(db, "projects", projectId);
  await updateDoc(ref, { status: "approved", approvedAt: serverTimestamp() });
}
export async function rejectProject(projectId) {
  const u = auth.currentUser;
  if (!u || u.uid !== ADMIN_UID) throw new Error("Not authorized");
  const ref = doc(db, "projects", projectId);
  await updateDoc(ref, { status: "rejected", rejectedAt: serverTimestamp() });
}

