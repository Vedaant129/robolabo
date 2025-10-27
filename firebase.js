// firebase.js
// This file exports helpful functions for auth, storage, and firestore usage.
// NOTE: replace the FIREBASE_CONFIG object and ADMIN_UID value.

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, doc, updateDoc, query, where, getDocs, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import {
  getStorage, ref as storageRef, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-storage.js";

// ================ CONFIG - FILL THIS =================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDEJVTASuoQaA_gD2iYrUL6R3APwfXeudU",
  authDomain: "robolabo-a9347.firebaseapp.com",
  projectId: "robolabo-a9347",
  storageBucket: "robolabo-a9347.firebasestorage.app",
  messagingSenderId: "825889845517",
  appId: "1:825889845517:web:7ac4cd380f65f769924044"
};
// Set this to your Firebase UID (you can put a placeholder for now and update it after you sign in once)
export const ADMIN_UID = "jHOAyp4Zm5TjFhHGksYzFSvFpMT2";
// ====================================================

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);
const storage = getStorage(app);

// ---- Auth helpers
export async function googleSignIn() {
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    console.error('Sign in error', err);
    throw err;
  }
}
export function signOutUser() {
  return signOut(auth);
}
export function currentUser() {
  return auth.currentUser;
}
onAuthStateChanged(auth, (user) => {
  // you can hook this to update UI if desired
  console.log('Auth state changed', user && user.email);
});

// ---- Projects helpers
const projectsCol = collection(db, 'projects');

export async function saveProjectSubmission(projectData, imageFile=null) {
  // projectData: object with title, shortDesc, fullDesc, components[], difficulty, github, demo
  const now = serverTimestamp();
  const docRef = await addDoc(projectsCol, {
    ...projectData,
    createdAt: now,
    status: 'pending',
    author: {
      uid: auth.currentUser ? auth.currentUser.uid : null,
      name: auth.currentUser ? auth.currentUser.displayName : null,
      email: auth.currentUser ? auth.currentUser.email : null
    }
  });

  // upload image if provided
  if (imageFile) {
    const path = `project_images/${docRef.id}/${imageFile.name}`;
    const sRef = storageRef(storage, path);
    await uploadBytes(sRef, imageFile);
    const url = await getDownloadURL(sRef);
    await updateDoc(doc(db, 'projects', docRef.id), { imageUrl: url });
  }
  return docRef.id;
}

export async function fetchApprovedProjects() {
  const q = query(projectsCol, where('status','==','approved'), orderBy('createdAt','desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function fetchPendingProjects() {
  const q = query(projectsCol, where('status','==','pending'), orderBy('createdAt','asc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function approveProject(projectId) {
  if (!auth.currentUser || auth.currentUser.uid !== ADMIN_UID) throw new Error('Not authorized');
  const ref = doc(db, 'projects', projectId);
  await updateDoc(ref, { status: 'approved', approvedAt: serverTimestamp() });
}

export async function rejectProject(projectId) {
  if (!auth.currentUser || auth.currentUser.uid !== ADMIN_UID) throw new Error('Not authorized');
  const ref = doc(db, 'projects', projectId);
  await updateDoc(ref, { status: 'rejected', rejectedAt: serverTimestamp() });
}
