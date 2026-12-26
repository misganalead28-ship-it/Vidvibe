import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy, limit, where, addDoc, arrayUnion, arrayRemove } from "firebase/firestore";

const app = initializeApp({ apiKey: "AIzaSyAvoofHzzLMGjBbuHEG3HW5MLBXumJXzgk", authDomain: "edir-payment-system.firebaseapp.com", projectId: "edir-payment-system", storageBucket: "edir-payment-system.firebasestorage.app", messagingSenderId: "820155991547", appId: "1:820155991547:web:a67dba45c6134c975e775e" });
const auth = getAuth(app), db = getFirestore(app);
const fail = e => alert("VidVibe: " + (e.code || e.message));

export const login = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(fail);
export const logout = () => signOut(auth);
export const watchUser = cb => onAuthStateChanged(auth, u => {
  if (u) getDoc(doc(db, "users", u.uid)).then(d => {
    const old = d.data() || {};
    return setDoc(doc(db, "users", u.uid), { name: old.name || u.displayName || "User", photo: old.photo ?? (u.photoURL || "") }, { merge: true });
  }).catch(fail);
  cb(u);
});
export const watchPosts = cb => onSnapshot(query(collection(db, "posts"), orderBy("created", "desc"), limit(200)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), fail);
export const watchPeople = cb => onSnapshot(collection(db, "users"), s => cb(s.docs.map(d => ({ uid: d.id, ...d.data() }))), fail);
const CLOUDINARY = "https://api.cloudinary.com/v1_1/f6lrerbz/auto/upload";

async function shrink(file) {
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1440 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * k; c.height = img.height * k;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const small = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.82));
    return small && small.size < file.size ? small : file;
  } catch { return file; }
}

async function send(file, onProgress) {
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", "Vidvibe");
  const out = await new Promise((ok, no) => {
    const x = new XMLHttpRequest();
    x.open("POST", CLOUDINARY);
    x.upload.onprogress = e => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    x.onload = () => {
      let r = {}; try { r = JSON.parse(x.responseText); } catch {}
      r.secure_url ? ok(r) : no(new Error(r.error?.message || "Cloudinary upload failed"));
    };
    x.onerror = () => no(new Error("Network error"));
    x.send(body);
  });
  return out;
}

export async function publish(v, onProgress) {
  const me = auth.currentUser, id = String(Date.now());
  const out = await send(v.kind === "image" ? await shrink(v.file) : v.file, onProgress);
  const music = v.musicFile ? (await send(v.musicFile, () => {})).secure_url : v.music || "";
  // Ask Cloudinary for a phone-friendly format (MP4 H.264 or JPG).
  const format = v.kind === "image" ? "f_jpg,q_auto" : "f_mp4,vc_h264,q_auto";
  const src = out.secure_url.replace("/upload/", `/upload/${format}/`);
  await setDoc(doc(db, "posts", id), { uid: me.uid, creator: v.profile?.name || me.displayName || "User", username: v.profile?.username || "", src, kind: v.kind, filter: v.filter || "none", start: v.start || 0, end: v.end || 0, speed: v.speed || 1, text: v.text || "", textStyle: v.textStyle || {}, photo: v.profile?.photo || me.photoURL || "", music, mute: !!v.mute, cat: v.cat, caption: v.caption, phone: v.phone, likedBy: [], comments: [], created: Date.now() });
}
export const setLike = (id, on) => updateDoc(doc(db, "posts", id), { likedBy: (on ? arrayUnion : arrayRemove)(auth.currentUser.uid) }).catch(fail);
export const addComment = (id, what) => updateDoc(doc(db, "posts", id), { comments: arrayUnion({ who: auth.currentUser.displayName || "User", what, at: Date.now() }) }).catch(fail);
export const setFollow = (uid, on) => setDoc(doc(db, "users", auth.currentUser.uid), { following: (on ? arrayUnion : arrayRemove)(uid) }, { merge: true }).catch(fail);
export const removePost = v => deleteDoc(doc(db, "posts", v.id)).catch(fail);
export const saveProfile = data => setDoc(doc(db, "users", auth.currentUser.uid), data, { merge: true });
export const uploadImage = async file => (await send(await shrink(file), () => {})).secure_url;
export const watchMessages = (uid, cb) => onSnapshot(query(collection(db, "messages"), where("members", "array-contains", uid)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.at - b.at)), fail);
export const sendMessage = (to, text) => addDoc(collection(db, "messages"), { members: [auth.currentUser.uid, to], from: auth.currentUser.uid, text, at: Date.now() }).catch(fail);
const list = snap => snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.created - a.created);
export const watchListings = (cb, no) => onSnapshot(query(collection(db, "listings"), orderBy("created", "desc"), limit(100)), s => cb(list(s)), no);
export const watchOrders = (uid, cb, no) => onSnapshot(query(collection(db, "orders"), where("members", "array-contains", uid)), s => cb(list(s)), no);
export async function addListing({ file, type, title, price, area, phone, desc }) {
  const me = auth.currentUser, photo = file ? await uploadImage(file) : "";
  await addDoc(collection(db, "listings"), { uid: me.uid, sellerName: me.displayName || "Seller", type, title: title.trim(), price: +price, area: area.trim(), phone: phone.trim(), desc: desc.trim(), photo, created: Date.now() });
}
export const removeListing = id => deleteDoc(doc(db, "listings", id));
export const placeOrder = (item, qty, address, phone) => {
  const me = auth.currentUser;
  return addDoc(collection(db, "orders"), { listingId: item.id, title: item.title, qty, total: item.price * qty, address, phone, buyer: me.uid, buyerName: me.displayName || "Buyer", seller: item.uid, members: [me.uid, item.uid], status: "new", created: Date.now() });
};
export const setOrderStatus = (id, status) => updateDoc(doc(db, "orders", id), { status });
