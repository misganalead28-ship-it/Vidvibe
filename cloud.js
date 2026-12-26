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

// Every upload gets its own ID, so Cloudinary can't hand back an older file with the same name.
async function send(file, onProgress, folder, name = "photo") {
  const safe = name.replace(/\.[^.]*$/, "").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40);
  const publicId = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${safe}`;
  const body = new FormData();
  body.append("file", file, name);
  body.append("public_id", publicId);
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
  if (out.existing) throw new Error("The server returned an older file. Check the upload preset.");
  return out;
}

export async function publish(v, onProgress) {
  const me = auth.currentUser, id = String(Date.now());
  const out = await send(v.kind === "image" ? await shrink(v.file) : v.file, onProgress, `posts/${me.uid}`, v.file.name);
  const music = v.musicFile ? (await send(v.musicFile, () => {}, `music/${me.uid}`, v.musicFile.name)).secure_url : v.music || "";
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
export const uploadImage = async (file, folder) => (await send(await shrink(file), () => {}, `${folder}/${auth.currentUser.uid}`, file.name)).secure_url;
export const watchMessages = (uid, cb) => onSnapshot(query(collection(db, "messages"), where("members", "array-contains", uid)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.at - b.at)), fail);
export const sendMessage = (to, text) => addDoc(collection(db, "messages"), { members: [auth.currentUser.uid, to], from: auth.currentUser.uid, text, at: Date.now() }).catch(fail);
const list = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));
const newest = rows => [...rows].sort((a, b) => b.created - a.created);
export const isAdmin = async uid => (await getDoc(doc(db, "admins", uid))).exists();
export function watchListings(uid, admin, cb, no) {
  const col = collection(db, "listings");
  if (admin) return onSnapshot(col, s => cb(newest(list(s))), no);
  const parts = [[], []];
  const sources = [query(col, where("status", "==", "approved"))];
  if (uid) sources.push(query(col, where("uid", "==", uid)));
  const stops = sources.map((src, i) => onSnapshot(src, s => { parts[i] = list(s); cb(newest(new Map(parts.flat().map(x => [x.id, x])).values())); }, no));
  return () => stops.forEach(stop => stop());
}
export const watchOrders = (uid, admin, cb, no) => onSnapshot(admin ? collection(db, "orders") : query(collection(db, "orders"), where("members", "array-contains", uid)), s => cb(newest(list(s))), no);
export async function addListing({ file, type, title, price, area, desc }) {
  const me = auth.currentUser, photo = file ? await uploadImage(file, "listings") : "";
  await addDoc(collection(db, "listings"), { uid: me.uid, sellerName: me.displayName || "User", type, title: title.trim(), price: +price, area: area.trim(), desc: desc.trim(), photo, status: "pending", created: Date.now() });
}
export const approveListing = id => updateDoc(doc(db, "listings", id), { status: "approved" });
export const removeListing = id => deleteDoc(doc(db, "listings", id));
export function placeOrder(item, qty, address, phone, rate) {
  const me = auth.currentUser, my = me.displayName || "User", selling = item.type === "buy";
  const buyer = selling ? item.uid : me.uid, seller = selling ? me.uid : item.uid, total = item.price * qty;
  return addDoc(collection(db, "orders"), { listingId: item.id, title: item.title, qty, total, fee: Math.round(total * rate * 100) / 100, feePaid: false, address, phone, buyer, seller, buyerName: selling ? item.sellerName : my, sellerName: selling ? my : item.sellerName, members: [buyer, seller], createdBy: me.uid, status: "new", created: Date.now() });
}
export const updateOrder = (id, data) => updateDoc(doc(db, "orders", id), data);
