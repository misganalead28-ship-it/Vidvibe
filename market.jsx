import { useState, useEffect } from "react";
import * as cloud from "./cloud.js";

const field = "w-full rounded-xl bg-slate-800 border border-slate-700 p-3 text-base";
const gold = "px-4 py-2 rounded-xl bg-amber-500 text-slate-900 font-bold";
const EMPTY = { type: "delivery", title: "", price: "", area: "", phone: "", desc: "", file: null };
const STATUS = { new: "አዲስ", accepted: "ተቀባይነት አግኝቷል", delivered: "ደርሷል", cancelled: "ተሰርዟል" };
const ACTION = { accepted: "ትዕዛዙን ተቀበል", delivered: "አድርሻለሁ" };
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
  const denied = name => e => setError(`መረጃውን ማምጣት አልተቻለም (${name}: ${e.code})`);
  useEffect(() => cloud.watchListings(setItems, denied("listings")), []);
  useEffect(() => { setOrders([]); if (me) return cloud.watchOrders(me.uid, setOrders, denied("orders")); }, [me]);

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
    if (!form.title.trim() || !(+form.price > 0) || !form.area.trim() || !isPhone(form.phone.trim())) return setError("የዕቃውን ስም፣ ዋጋ፣ ቦታ እና ትክክለኛ ስልክ ቁጥር ያስገቡ።");
    run(async () => { await cloud.addListing(form); setTab(form.type); setForm(null); });
  };
  const sendOrder = () => {
    const qty = Math.floor(+order.qty);
    if (!(qty > 0 && qty <= 100) || !order.address.trim() || !isPhone(order.phone.trim())) return setError("ብዛት፣ የማድረሻ አድራሻ እና ስልክ ቁጥር ያስገቡ።");
    run(async () => { await cloud.placeOrder(order.item, qty, order.address.trim(), order.phone.trim()); setOrder(null); setTab("orders"); });
  };
  const interested = item => need(() => run(async () => { await cloud.sendMessage(item.uid, `ሰላም፣ “${item.title}” (${item.price} ብር) እፈልጋለሁ። አሁንም አለ?`); onChat(item.uid); }));

  const shown = items.filter(i => i.type === tab && (i.title + " " + i.area + " " + i.desc).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="p-3 space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-extrabold leading-snug min-w-0">አለታ ወንዶ ኦንላይን ሃይፐር ማርኬት</h2>
        <button onClick={need(() => { setForm(form ? null : EMPTY); setOrder(null); setError(""); })} className={gold}>{form ? "ዝጋ" : "+ ለጥፍ"}</button>
      </div>
      {error && <p role="alert" className="text-sm text-amber-400">{error}</p>}

      {form ? (
        <div className="space-y-2">
          <select aria-label="ዓይነት" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={field}>
            <option value="delivery">ፈጣን አቅርቦት፦ ምግብ፣ ዕቃ ወይም አገልግሎት የሚያደርሱ</option>
            <option value="ad">ማስታወቂያ፦ ሽያጭ፣ ኪራይ፣ ሥራ፣ አገልግሎት</option>
          </select>
          {input(form, setForm, "title", "የዕቃው ወይም የአገልግሎቱ ስም", { maxLength: 60 })}
          {input(form, setForm, "price", "ዋጋ (ብር)", { type: "number", min: 1 })}
          {input(form, setForm, "area", "ሰፈር / ቀበሌ", { maxLength: 60 })}
          {input(form, setForm, "phone", "ስልክ ቁጥር", { inputMode: "tel", maxLength: 15 })}
          {input(form, setForm, "desc", "አጭር መግለጫ", { maxLength: 200 })}
          <input type="file" accept="image/*" aria-label="ፎቶ" onChange={e => setForm({ ...form, file: e.target.files[0] || null })} className={field} />
          <button onClick={post} disabled={busy} className={gold + " w-full"}>{busy ? "በመለጠፍ ላይ..." : "ለጥፍ"}</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {[["delivery", "ፈጣን አቅርቦት"], ["ad", "ማስታወቂያ"], ["orders", "ትዕዛዞች"]].map(([k, label]) => (
              <button key={k} onClick={() => { setTab(k); setOrder(null); }} className={`py-2 rounded-xl text-sm font-bold ${tab === k ? "bg-emerald-800 text-white" : "bg-slate-800"}`}>{label}</button>
            ))}
          </div>

          {tab === "orders" ? (
            <>
              {orders.map(o => {
                const selling = o.seller === me?.uid, open = o.status === "new" || o.status === "accepted";
                return (
                  <div key={o.id} className="rounded-2xl bg-slate-800 p-3 text-sm space-y-1">
                    <p className="font-bold">{o.qty} × {o.title} · {o.total} ብር</p>
                    <p>{selling ? `ገዢ፦ ${o.buyerName}` : "የእርስዎ ትዕዛዝ"} · <b className="text-amber-400">{STATUS[o.status]}</b></p>
                    <p className="break-words select-all">{o.address} · {o.phone}</p>
                    <div className="flex gap-2">
                      {selling && NEXT[o.status] && <button onClick={() => run(() => cloud.setOrderStatus(o.id, NEXT[o.status]))} className={gold}>{ACTION[NEXT[o.status]]}</button>}
                      {open && <button onClick={() => run(() => cloud.setOrderStatus(o.id, "cancelled"))} className="px-3 py-2 underline">ሰርዝ</button>}
                      <button onClick={() => onChat(selling ? o.buyer : o.seller)} className="px-3 py-2 underline">መልእክት</button>
                    </div>
                  </div>
                );
              })}
              {!orders.length && <p className="text-slate-400 text-center py-6">{me ? "እስካሁን ትዕዛዝ የለም።" : "ትዕዛዝዎን ለማየት ይግቡ።"}</p>}
            </>
          ) : (
            <>
              <input aria-label="ገበያ ፈልግ" placeholder="በዕቃ ስም ወይም በሰፈር ይፈልጉ" value={q} onChange={e => setQ(e.target.value)} className={field} />
              {shown.map(i => (
                <div key={i.id} className="rounded-2xl bg-slate-800 overflow-hidden">
                  {i.photo && <img src={i.photo} alt={i.title} className="w-full h-40 object-cover" />}
                  <div className="p-3 space-y-1">
                    <div className="flex justify-between gap-2"><p className="font-bold break-words min-w-0">{i.title}</p><p className="font-extrabold text-amber-400 whitespace-nowrap">{i.price} ብር</p></div>
                    <p className="text-xs text-slate-400">{i.area} · {i.sellerName}</p>
                    {i.desc && <p className="text-sm break-words">{i.desc}</p>}
                    <p className="text-sm select-all">{i.phone}</p>
                    {i.uid === me?.uid
                      ? <button onClick={() => run(() => cloud.removeListing(i.id))} className="text-sm underline">ማስታወቂያዬን አጥፋ</button>
                      : tab === "delivery"
                        ? <button onClick={need(() => setOrder({ item: i, qty: 1, address: "", phone: "" }))} className={gold + " w-full"}>እዘዝ</button>
                        : <button onClick={interested(i)} className={gold + " w-full"}>እፈልጋለሁ</button>}
                    {order?.item.id === i.id && (
                      <div className="space-y-2 pt-2">
                        {input(order, setOrder, "qty", "ብዛት", { type: "number", min: 1, max: 100 })}
                        {input(order, setOrder, "address", "የማድረሻ አድራሻ", { maxLength: 120 })}
                        {input(order, setOrder, "phone", "የእርስዎ ስልክ ቁጥር", { inputMode: "tel", maxLength: 15 })}
                        <p className="text-sm">ጠቅላላ፦ <b>{i.price * (Math.floor(+order.qty) || 0)} ብር</b>፣ ሲደርስ ይከፈላል</p>
                        <button onClick={sendOrder} disabled={busy} className={gold + " w-full"}>ትዕዛዙን አረጋግጥ</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {!shown.length && <p className="text-slate-400 text-center py-6">ገና ምንም የለም። የመጀመሪያውን ለመጨመር “+ ለጥፍ” ይንኩ።</p>}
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
