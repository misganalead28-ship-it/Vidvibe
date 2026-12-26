import { useState, useEffect } from "react";
import * as cloud from "./cloud.js";

const field = "w-full rounded-xl bg-slate-800 border border-slate-700 p-3 text-base";
const gold = "px-4 py-2 rounded-xl bg-amber-500 text-slate-900 font-bold";
const EMPTY = { type: "delivery", title: "", price: "", area: "", phone: "", desc: "", file: null };
const NEXT = { new: "accepted", accepted: "delivered" };
const isPhone = s => /^\+?[\d\s-]{9,}$/.test(s);

export default function Market({ me, onChat, videos }) {
  const [tab, setTab] = useState("delivery");
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(null);
  const [order, setOrder] = useState(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const denied = () => setError("The shop isn’t enabled yet. Publish the new Firestore rules.");
  useEffect(() => cloud.watchListings(setItems, denied), []);
  useEffect(() => { setOrders([]); if (me) return cloud.watchOrders(me.uid, setOrders, denied); }, [me]);

  const need = fn => () => (me ? fn() : cloud.login());
  const run = async fn => {
    if (busy) return;
    setBusy(true); setError("");
    try { await fn(); } catch (e) { setError(e.code || e.message); }
    setBusy(false);
  };
  const input = (state, set, key, label, props) => (
    <input aria-label={label} placeholder={label} value={state[key]} onChange={e => set({ ...state, [key]: e.target.value })} className={field} {...props} />
  );

  const post = () => {
    if (!form.title.trim() || !(+form.price > 0) || !form.area.trim() || !isPhone(form.phone.trim())) return setError("Add a title, price, area and a valid phone number.");
    run(async () => { await cloud.addListing(form); setTab(form.type); setForm(null); });
  };
  const sendOrder = () => {
    const qty = Math.floor(+order.qty);
    if (!(qty > 0 && qty <= 100) || !order.address.trim() || !isPhone(order.phone.trim())) return setError("Enter quantity, delivery address and phone number.");
    run(async () => { await cloud.placeOrder(order.item, qty, order.address.trim(), order.phone.trim()); setOrder(null); setTab("orders"); });
  };
  const interested = item => need(() => run(async () => { await cloud.sendMessage(item.uid, `Hello, I’m interested in “${item.title}” (${item.price} ETB). Is it still available?`); onChat(item.uid); }));

  const shown = items.filter(i => i.type === tab && (i.title + " " + i.area + " " + i.desc).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="p-3 space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-extrabold">VidVibe Market</h2>
        <button onClick={need(() => { setForm(form ? null : EMPTY); setOrder(null); setError(""); })} className={gold}>{form ? "Close" : "+ Post"}</button>
      </div>
      {error && <p role="alert" className="text-sm text-amber-400">{error}</p>}

      {form ? (
        <div className="space-y-2">
          <select aria-label="Type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={field}>
            <option value="delivery">Delivery: food, goods, services you bring</option>
            <option value="ad">Classified: sell, rent, jobs, services</option>
          </select>
          {input(form, setForm, "title", "Title", { maxLength: 60 })}
          {input(form, setForm, "price", "Price (ETB)", { type: "number", min: 1 })}
          {input(form, setForm, "area", "Area / kebele", { maxLength: 60 })}
          {input(form, setForm, "phone", "Phone number", { inputMode: "tel", maxLength: 15 })}
          {input(form, setForm, "desc", "Short description", { maxLength: 200 })}
          <input type="file" accept="image/*" aria-label="Photo" onChange={e => setForm({ ...form, file: e.target.files[0] || null })} className={field} />
          <button onClick={post} disabled={busy} className={gold + " w-full"}>{busy ? "Posting..." : "Publish"}</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {[["delivery", "Delivery"], ["ad", "Classifieds"], ["orders", "Orders"]].map(([k, label]) => (
              <button key={k} onClick={() => { setTab(k); setOrder(null); }} className={`py-2 rounded-xl text-sm font-bold ${tab === k ? "bg-emerald-800 text-white" : "bg-slate-800"}`}>{label}</button>
            ))}
          </div>

          {tab === "orders" ? (
            <>
              {orders.map(o => {
                const selling = o.seller === me?.uid, open = o.status === "new" || o.status === "accepted";
                return (
                  <div key={o.id} className="rounded-2xl bg-slate-800 p-3 text-sm space-y-1">
                    <p className="font-bold">{o.qty} × {o.title} · {o.total} ETB</p>
                    <p>{selling ? `Sale to ${o.buyerName}` : "Your order"} · <b className="text-amber-400">{o.status}</b></p>
                    <p className="break-words select-all">{o.address} · {o.phone}</p>
                    <div className="flex gap-2">
                      {selling && NEXT[o.status] && <button onClick={() => run(() => cloud.setOrderStatus(o.id, NEXT[o.status]))} className={gold}>Mark {NEXT[o.status]}</button>}
                      {open && <button onClick={() => run(() => cloud.setOrderStatus(o.id, "cancelled"))} className="px-3 py-2 underline">Cancel</button>}
                      <button onClick={() => onChat(selling ? o.buyer : o.seller)} className="px-3 py-2 underline">Message</button>
                    </div>
                  </div>
                );
              })}
              {!orders.length && <p className="text-slate-400 text-center py-6">{me ? "No orders yet." : "Sign in to see your orders."}</p>}
            </>
          ) : (
            <>
              <input aria-label="Search market" placeholder="Search by item or area" value={q} onChange={e => setQ(e.target.value)} className={field} />
              {shown.map(i => (
                <div key={i.id} className="rounded-2xl bg-slate-800 overflow-hidden">
                  {i.photo && <img src={i.photo} alt={i.title} className="w-full h-40 object-cover" />}
                  <div className="p-3 space-y-1">
                    <div className="flex justify-between gap-2"><p className="font-bold break-words min-w-0">{i.title}</p><p className="font-extrabold text-amber-400 whitespace-nowrap">{i.price} ETB</p></div>
                    <p className="text-xs text-slate-400">{i.area} · {i.sellerName}</p>
                    {i.desc && <p className="text-sm break-words">{i.desc}</p>}
                    <p className="text-sm select-all">{i.phone}</p>
                    {i.uid === me?.uid
                      ? <button onClick={() => run(() => cloud.removeListing(i.id))} className="text-sm underline">Delete my listing</button>
                      : tab === "delivery"
                        ? <button onClick={need(() => setOrder({ item: i, qty: 1, address: "", phone: "" }))} className={gold + " w-full"}>Order</button>
                        : <button onClick={interested(i)} className={gold + " w-full"}>I’m interested</button>}
                    {order?.item.id === i.id && (
                      <div className="space-y-2 pt-2">
                        {input(order, setOrder, "qty", "Quantity", { type: "number", min: 1, max: 100 })}
                        {input(order, setOrder, "address", "Delivery address", { maxLength: 120 })}
                        {input(order, setOrder, "phone", "Your phone number", { inputMode: "tel", maxLength: 15 })}
                        <p className="text-sm">Total: <b>{i.price * (Math.floor(+order.qty) || 0)} ETB</b>, pay on delivery</p>
                        <button onClick={sendOrder} disabled={busy} className={gold + " w-full"}>Confirm order</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {!shown.length && <p className="text-slate-400 text-center py-6">Nothing here yet. Tap “+ Post” to add the first one.</p>}
              {tab === "ad" && videos.map(v => (
                <div key={v.id} className="rounded-2xl bg-slate-800 overflow-hidden">
                  {v.kind === "image" ? <img src={v.src} alt="" className="w-full h-40 object-cover" /> : <video src={v.src} controls playsInline preload="metadata" className="w-full h-40 object-cover bg-black" />}
                  <p className="p-3 text-sm break-words"><b>{v.creator}</b> {v.caption} {v.phone}</p>
                </div>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
