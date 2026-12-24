import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy, limit, arrayUnion, arrayRemove } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

const app = initializeApp({ apiKey: "AIzaSyAvoofHzzLMGjBbuHEG3HW5MLBXumJXzgk", authDomain: "edir-payment-system.firebaseapp.com", projectId: "edir-payment-system", storageBucket: "edir-payment-system.firebasestorage.app", messagingSenderId: "820155991547", appId: "1:820155991547:web:a67dba45c6134c975e775e" });
const auth = getAuth(app), db = getFirestore(app), store = getStorage(app);
const fail = e => alert("VidVibe: " + (e.code || e.message));

export const login = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(fail);
export const logout = () => signOut(auth);
export const watchUser = cb => onAuthStateChanged(auth, u => {
  if (u) setDoc(doc(db, "users", u.uid), { name: u.displayName || "User" }, { merge: true }).catch(fail);
  cb(u);
});
export const watchPosts = cb => onSnapshot(query(collection(db, "posts"), orderBy("created", "desc"), limit(50)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), fail);
export const watchPeople = cb => onSnapshot(collection(db, "users"), s => cb(s.docs.map(d => ({ uid: d.id, ...d.data() }))), fail);
export async function publish(v) {
  const me = auth.currentUser, id = String(Date.now()), path = `posts/${me.uid}/${id}`;
  const type = v.file.type || (v.kind === "image" ? "image/jpeg" : "video/mp4");
  await uploadBytes(ref(store, path), v.file, { contentType: type });
  await setDoc(doc(db, "posts", id), { uid: me.uid, creator: me.displayName || "User", src: await getDownloadURL(ref(store, path)), path, kind: v.kind, cat: v.cat, caption: v.caption, phone: v.phone, likedBy: [], comments: [], created: Date.now() });
}
export const setLike = (id, on) => updateDoc(doc(db, "posts", id), { likedBy: (on ? arrayUnion : arrayRemove)(auth.currentUser.uid) }).catch(fail);
export const addComment = (id, what) => updateDoc(doc(db, "posts", id), { comments: arrayUnion({ who: auth.currentUser.displayName || "User", what, at: Date.now() }) }).catch(fail);
export const setFollow = (uid, on) => setDoc(doc(db, "users", auth.currentUser.uid), { following: (on ? arrayUnion : arrayRemove)(uid) }, { merge: true }).catch(fail);
export const removePost = v => deleteDoc(doc(db, "posts", v.id)).then(() => deleteObject(ref(store, v.path))).catch(fail);
