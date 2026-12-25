import { TRACKS, trackUrl } from "./music.js";
import * as cloud from "./cloud.js";
import { useState, useRef, useEffect } from "react";
import { Home, PlusSquare, User, Heart, MessageCircle, Share2, Volume2, VolumeX, Play, X, Send, Bookmark, Search, Users, Inbox, Pencil } from "lucide-react";

const CATS = ["News", "Market", "Entertainment"];
const mk = (id, src, cat, creator, caption, likes, comments, phone = "") => ({ id, src, cat, creator, caption, likes, phone, comments, liked: false, mine: false });

const SAMPLES = [];

const Logo = () => <img src="data:image/jpeg;base64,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" alt="" width="40" height="40" className="rounded-xl" />;

function Action({ label, onClick, children, text }) {
  return (
    <button aria-label={label} onClick={onClick} className="flex flex-col items-center gap-1 text-xs font-semibold text-white drop-shadow-lg">
      <span className="p-3 rounded-full glass">{children}</span>{text}
    </button>
  );
}

const FONTS = { Modern: "Outfit, sans-serif", Amharic: "'Noto Serif Ethiopic', serif", Classic: "'Abyssinica SIL', serif", Script: "Pacifico, cursive", Poster: "'Bebas Neue', Impact, sans-serif", Fancy: "Lobster, cursive", Typewriter: "monospace" };
const COLORS = ["#ffffff", "#000000", "#ff2d55", "#ffd400", "#d4af67", "#3f8cff", "#8b3dff"];
const LOOK = { font: "Modern", color: "#ffffff", back: "none", place: "25%", size: 28, effect: "shadow" };
const EFFECTS = { shadow: "0 2px 8px rgba(0,0,0,.8)", neon: "0 0 6px #fff, 0 0 16px #ff2d75, 0 0 28px #8b3dff", outline: "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000", plain: "none" };

function TextLayer({ text, look }) {
  if (!text) return null;
  const t = { ...LOOK, ...look };
  return (
    <div className="absolute inset-x-4 text-center pointer-events-none" style={{ top: t.place }}>
      <span className="inline-block px-3 py-1 rounded-xl font-bold break-words whitespace-pre-wrap max-w-full" style={{ fontFamily: FONTS[t.font], color: t.color, background: t.back === "none" ? "transparent" : t.back, fontSize: t.size, textShadow: EFFECTS[t.effect] }}>{text}</span>
    </div>
  );
}

function Slide({ near, onProfile, onTag, saved, onSave, following, onFollow, v, active, muted, setMuted, onLike, onComments, onShare }) {
  const ref = useRef(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [burst, setBurst] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tap = () => {
    if (silent.current) { silent.current = false; return; }
    if (timer.current) {
      clearTimeout(timer.current); timer.current = null;
      if (!v.liked) onLike();
      setBurst(true); setTimeout(() => setBurst(false), 700);
    } else timer.current = setTimeout(() => { timer.current = null; if (v.kind !== "image") setPaused(x => !x); }, 260);
  };

  useEffect(() => { if (!active) setPaused(false); }, [active]);
  const silent = useRef(false);
  const audio = useRef(null);
  useEffect(() => {
    const el = ref.current, song = audio.current;
    if (!active || paused) { el?.pause(); song?.pause(); return; }
    if (el) {
      el.muted = !!v.mute;
      // Browsers may block sound until the first touch.
      el.play().catch(() => {
        silent.current = true; el.muted = true;
        el.play().catch(() => setPaused(true));
      });
    }
    song?.play().catch(() => {});
    const unmute = e => {
      if (el) el.muted = !!v.mute;
      song?.play().catch(() => {});
      if (e.target !== el) silent.current = false;
    };
    window.addEventListener("pointerdown", unmute);
    return () => { window.removeEventListener("pointerdown", unmute); song?.pause(); };
  }, [active, paused]);

  return (
    <section data-id={v.id} className="relative w-full h-full snap-start bg-black overflow-hidden">
      {v.kind === "image" ? <img src={v.src} alt={v.caption} onClick={tap} className="w-full h-full object-contain" style={{ filter: v.filter }} /> : <video ref={ref} src={v.src} loop playsInline preload={near ? "auto" : "metadata"} onError={() => setFailed(true)} onClick={tap} onLoadedMetadata={e => { e.target.playbackRate = v.speed || 1; e.target.currentTime = v.start || 0; }} onPlay={e => { e.target.playbackRate = v.speed || 1; }} onTimeUpdate={e => {
        const el = e.target, a = v.start || 0, b = v.end || el.duration;
        if (v.end && el.currentTime >= b) el.currentTime = a;
        if (el.currentTime < a - 0.5) el.currentTime = a;
        setProgress(((el.currentTime - a) / (b - a)) * 100 || 0);
      }} className="w-full h-full object-cover" style={{ filter: v.filter }} />}
      <TextLayer text={v.text} look={v.textStyle} />
      {v.music && <audio ref={audio} src={trackUrl(v.music)} loop preload="none" />}
      {failed && <div className="absolute inset-0 flex items-center justify-center bg-emerald-900 p-10 text-center">This video can’t play. Check your connection or try an MP4 file.</div>}
      {paused && !failed && <Play size={64} className="absolute top-1/2 left-1/2 -mt-8 -ml-8 pointer-events-none opacity-80" fill="white" />}

      {burst && <Heart size={110} fill="currentColor" className="absolute top-1/2 left-1/2 -mt-14 -ml-14 text-red-500 animate-ping pointer-events-none" />}
      {v.kind !== "image" && <input type="range" aria-label="Seek" min="0" max="100" step="0.1" value={progress} onChange={e => {
        const el = ref.current, a = v.start || 0, b = v.end || el.duration, pct = +e.target.value;
        if (Number.isFinite(b)) { el.currentTime = a + ((b - a) * pct) / 100; setProgress(pct); }
      }} className="absolute bottom-0 inset-x-0 w-full h-4 z-20" style={{ accentColor: "#d4af67" }} />}
      <div className="absolute right-2 bottom-4 z-10 flex flex-col gap-3 items-center">
        <div className="relative mb-2">
          <div role="button" aria-label={"Open profile of " + v.creator} onClick={() => v.uid && onProfile(v.uid)} className="cursor-pointer w-12 h-12 rounded-full overflow-hidden border-2 border-white bg-emerald-800 flex items-center justify-center font-bold text-white shadow-lg">
            {v.photo ? <img src={v.photo} alt={v.creator} referrerPolicy="no-referrer" className="w-full h-full object-cover" /> : v.creator.charAt(0)}
          </div>
          {v.uid && !v.mine && !following && <button aria-label={"Follow " + v.creator} onClick={onFollow} className="absolute -bottom-2 left-1/2 -ml-3 w-6 h-6 rounded-full bg-red-600 text-white text-lg font-bold leading-none flex items-center justify-center">+</button>}
        </div>
        <Action label="Like" onClick={onLike} text={v.likes}><Heart color="#ff2d55" fill={v.liked ? "#ff2d55" : "none"} /></Action>
        <Action label="Comment" onClick={onComments} text={v.comments.length}><MessageCircle color="#ffffff" /></Action>
        <Action label="Save" onClick={onSave} text="Save"><Bookmark color="#ffd400" fill={saved ? "#ffd400" : "none"} /></Action>
        <Action label="Share" onClick={onShare} text="Share"><Share2 /></Action>
      </div>

      <div className="absolute left-0 bottom-0 right-0 pr-20 p-4 pt-16 bg-gradient-to-t from-black to-transparent pointer-events-none drop-shadow-lg">
        <p className="font-bold">{v.creator}</p>
        <p className="text-sm leading-relaxed break-words">{v.caption.split(/(#[\p{L}\p{M}\p{N}_]+)/u).map((part, i) => i % 2 ? <button key={i} onClick={() => onTag(part)} className="pointer-events-auto font-bold text-amber-400">{part}</button> : part)}</p>
        {v.phone && <p className="text-xs text-amber-400 mt-1">{v.phone}</p>}
      </div>
    </section>
  );
}

function Feed({ mode, onProfile, query, setQuery, social, toggle, videos, filter, setFilter, update, toast }) {
  const box = useRef(null);
  const [activeId, setActiveId] = useState(null);
  const [muted, setMuted] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [text, setText] = useState("");
  const q = (query || "").trim().toLowerCase();
  // Simple ranking: your newest post, followed creators, categories you like, then popularity.
  const [ranked, setRanked] = useState([]);
  const allIds = videos.map(v => v.id).join();
  useEffect(() => {
    const liked = new Set(videos.filter(v => v.liked).map(v => v.cat));
    const score = v => (v.mine && Date.now() - v.created < 600000 ? 1e9 : 0) + (social.follows.includes(v.uid) ? 1000 : 0) + (liked.has(v.cat) ? 200 : 0) + v.likes;
    setRanked([...videos].sort((a, b) => score(b) - score(a)).map(v => v.id));
  }, [allIds]);
  const list = ranked.map(id => videos.find(v => v.id === id)).filter(v => v && (mode !== "following" || social.follows.includes(v.uid)));
  const open = videos.find(v => v.id === openId);
  const ids = list.map(v => v.id).join();

  useEffect(() => {
    box.current.scrollTop = 0;
    const io = new IntersectionObserver(
      es => es.forEach(e => e.isIntersecting && setActiveId(e.target.dataset.id)),
      { root: box.current, threshold: 0.6 }
    );
    box.current.querySelectorAll("section[data-id]").forEach(s => io.observe(s));
    return () => io.disconnect();
  }, [ids]);

  const share = async v => {
    const msg = `${v.caption} (${v.creator}) - VidVibe`;
    try {
      if (navigator.share) await navigator.share({ title: "VidVibe", text: msg });
      else { await navigator.clipboard.writeText(msg); toast("Copied"); }
    } catch (e) { if (e.name !== "AbortError") toast("Couldn’t share"); }
  };

  const post = () => {
    if (!text.trim()) return;
    update(openId, v => ({ ...v, comments: [...v.comments, ["You", text.trim()]] }));
    setText("");
  };

  return (
    <div className="relative h-full">
      <div ref={box} className="h-full overflow-y-scroll snap-y snap-mandatory bg-black">
        {list.map(v => (
          <Slide key={v.id} v={v} saved={social.saved.includes(v.id)} onSave={() => toggle("saved", v.id)} following={social.follows.includes(v.uid)} onFollow={() => social.me ? cloud.setFollow(v.uid, !social.follows.includes(v.uid)) : cloud.login()} active={mode !== "shop" && String(v.id) === activeId} onTag={setQuery} onProfile={onProfile} near={Math.abs(list.findIndex(x => x.id === v.id) - Math.max(0, list.findIndex(x => String(x.id) === activeId))) <= 1} muted={muted} setMuted={setMuted}
            onLike={() => update(v.id, x => ({ ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) }))}
            onComments={() => { setOpenId(v.id); setText(""); }} onShare={() => share(v)} />
        ))}
        {!list.length && <p className="pt-32 text-center text-slate-300">{mode === "following" ? "Follow people to see their posts here." : "No videos here yet. Upload the first one!"}</p>}
      </div>
      {mode === "shop" && (
        <div className="absolute inset-0 overflow-y-auto bg-slate-900 p-3 pt-16">
          <h2 className="text-xl font-extrabold mb-3">VidVibe Shop</h2>
          <div className="grid grid-cols-2 gap-3">
            {videos.filter(v => v.cat === "Market").map(v => (
              <div key={v.id} className="rounded-2xl bg-slate-800 overflow-hidden">
                {v.kind === "image" ? <img src={v.src} alt="" className="w-full h-40 object-cover" /> : <video src={v.src} controls playsInline preload="metadata" className="w-full h-40 object-cover bg-black" />}
                <div className="p-2 text-sm"><p className="font-bold truncate">{v.creator}</p><p className="break-words">{v.caption}</p><p className="text-amber-400 select-all">{v.phone}</p></div>
              </div>
            ))}
          </div>
        </div>
      )}
      {mode !== "shop" && list.length > 1 && (
        <div className="absolute left-2 top-1/2 -mt-12 z-10 flex flex-col gap-3">
          {[["Previous post", -1, "▲"], ["Next post", 1, "▼"]].map(([label, step, icon]) => (
            <button key={label} aria-label={label} onClick={() => box.current.scrollBy({ top: step * box.current.clientHeight, behavior: "smooth" })} className="w-9 h-9 rounded-full glass text-white text-xs">{icon}</button>
          ))}
        </div>
      )}
      {query !== null && (
        <div className="absolute inset-0 z-20 flex flex-col bg-slate-900 p-4 pt-16">
          <div className="flex gap-2">
            <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search creators or captions" className="flex-1 min-w-0 rounded-full bg-slate-800 px-4 py-2 text-base" />
            <button aria-label="Close search" onClick={() => setQuery(null)}><X /></button>
          </div>
          <ul className="flex-1 overflow-y-auto mt-3">
            {videos.filter(v => (v.creator + " " + (v.username || "") + " " + v.caption).toLowerCase().includes(q)).map(v => (
              <li key={v.id}><button className="w-full text-left py-3 border-b border-slate-700" onClick={() => { setQuery(null); box.current.querySelector(`[data-id="${v.id}"]`)?.scrollIntoView(); }}>
                <span className="block font-bold text-amber-400">{v.creator}</span><span className="text-sm">{v.caption || "No caption"}</span>
              </button></li>
            ))}
          </ul>
        </div>
      )}

      {open && (
        <div className="absolute inset-0 z-20 flex flex-col justify-end bg-black bg-opacity-50" onClick={() => setOpenId(null)}>
          <div className="h-2/3 flex flex-col rounded-t-3xl bg-slate-900" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b border-slate-700">
              <h2 className="font-bold">Comments ({open.comments.length})</h2>
              <button aria-label="Close" onClick={() => setOpenId(null)}><X /></button>
            </div>
            <ul className="flex-1 overflow-y-auto p-4 space-y-3">
              {open.comments.map(([who, what], i) => (
                <li key={i}><p className="text-xs font-bold text-amber-500">{who}</p><p className="text-sm break-words">{what}</p></li>
              ))}
              {!open.comments.length && <li className="text-slate-400 text-sm">Be the first to comment.</li>}
            </ul>
            <div className="flex gap-2 p-3">
              <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.nativeEvent.isComposing && post()} placeholder="Add a comment..." className="flex-1 min-w-0 rounded-full bg-slate-800 px-4 py-2 text-base" />
              <button aria-label="Send" onClick={post} className="p-3 rounded-full bg-emerald-800"><Send size={18} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const EMPTY = { textStyle: {}, duration: 0, start: 0, end: 0, speed: 1, text: "", music: "", musicFile: null, mute: false, filter: "none", file: null, url: "", caption: "", cat: "News", contact: "" };
const field = "w-full mt-2 rounded-2xl bg-slate-800 border border-slate-700 p-3 text-base focus:border-amber-500 focus:outline-none";
const MAX_MB = 100;

function Upload({ onAdd, creator }) {
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState("");
  const set = k => e => setF({ ...f, [k]: e.target.value });

  const pick = e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const image = file.type.startsWith("image/") || /\.(jpe?g|png|gif|webp|bmp|avif|heic|heif)$/i.test(file.name);
    const video = file.type.startsWith("video/") || /\.(mp4|mov|webm|m4v|3gp|3g2|mkv|avi|wmv|flv|mpe?g|ts|ogv)$/i.test(file.name);
    if (!image && !video) return setError("Choose a photo or a video file.");
    const kind = image ? "image" : "video";
    if (file.size > MAX_MB * 1024 * 1024) return setError(`That file is over ${MAX_MB} MB. Choose a smaller one.`);
    setError("");
    setF(p => ({ ...p, duration: 0, start: 0, end: 0, file, kind, url: URL.createObjectURL(file) }));
  };

  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (busy) return;
    if (!f.file) return setError("Choose a photo or video first.");
    if (f.music === "own" && !(f.musicFile && f.musicFile.size <= 10 * 1024 * 1024)) return setError("Choose an audio file under 10 MB.");
    const contact = f.cat === "Market" ? f.contact.trim() : "";
    const isPhone = /^\+?[\d\s-]{9,}$/.test(contact);
    setBusy(true); setError("");
    try { await onAdd({ textStyle: f.textStyle, start: f.start, end: f.end < f.duration ? f.end : 0, speed: f.speed, text: f.text.trim(), music: f.music === "own" ? "" : f.music, musicFile: f.musicFile, mute: f.mute, filter: f.filter, file: f.file, kind: f.kind, ...mk(Date.now(), f.url, f.cat, contact && !isPhone ? contact : creator, f.caption.trim(), 0, [], isPhone ? contact : ""), mine: true });
    setF(EMPTY);
    } catch (e) { setError("Upload failed: " + (e.code || e.message)); }
    setBusy(false);
  };

  const look = { ...LOOK, ...f.textStyle };
  const style = (key, value) => setF(p => ({ ...p, textStyle: { ...LOOK, ...p.textStyle, [key]: value } }));
  return (
    <div className="h-full overflow-y-auto p-5 space-y-4">
      <h2 className="text-2xl font-extrabold">New post</h2>
      <label className="block cursor-pointer rounded-3xl border-2 border-dashed border-emerald-600 bg-emerald-900 bg-opacity-30 p-5 text-center">
        <PlusSquare className="mx-auto mb-2 text-amber-500" size={36} />
        <span className="font-bold">{f.file ? "Change file" : "Choose a photo or video"}</span>
        <span className="block text-xs text-slate-400 mt-1 break-all">{f.file ? `${f.file.name} (${(f.file.size / 1048576).toFixed(1)} MB)` : `Up to ${MAX_MB} MB`}</span>
        <input type="file" accept="image/*,video/*,.mp4,.mov,.webm,.m4v,.3gp,.3g2,.mkv,.avi,.wmv,.flv,.mpg,.mpeg,.ts,.ogv,.heic,.heif" onChange={pick} className="sr-only" />
      </label>
      <div className="relative">
      {f.url && f.kind === "video" && <video key={f.url} src={f.url} controls playsInline muted={f.mute} onLoadedMetadata={e => { const t = e.target.duration; if (Number.isFinite(t)) setF(p => ({ ...p, duration: t, end: t })); e.target.playbackRate = f.speed; }} onPlay={e => { e.target.playbackRate = f.speed; if (e.target.currentTime < f.start || e.target.currentTime >= f.end) e.target.currentTime = f.start; }} onTimeUpdate={e => { if (f.end && e.target.currentTime >= f.end) e.target.pause(); }} onError={() => setError("This device can’t play this video format. MP4 works best.")} style={{ filter: f.filter }} className="w-full h-56 rounded-2xl bg-black" />}
      {f.url && f.kind === "image" && <img key={f.url} src={f.url} alt="Preview" onError={() => setError("This device can’t show this photo format. JPG or PNG works best.")} style={{ filter: f.filter }} className="w-full h-56 object-contain rounded-2xl bg-black" />}
        {f.url && <TextLayer text={f.text} look={f.textStyle} />}
      </div>
      {f.url && (
        <div className="flex gap-2 overflow-x-auto">
          {[["none", "Original"], ["grayscale(1)", "B&W"], ["sepia(0.6)", "Warm"], ["saturate(1.8)", "Vivid"], ["brightness(1.2)", "Bright"], ["hue-rotate(15deg) saturate(1.2)", "Cool"], ["sepia(0.4) contrast(1.2) saturate(0.8)", "Vintage"], ["contrast(1.4)", "Contrast"], ["contrast(1.15) saturate(1.35) brightness(0.95)", "Film"], ["brightness(1.15) contrast(0.85) saturate(1.2)", "Dreamy"], ["grayscale(1) contrast(1.4)", "Noir"], ["sepia(0.3) saturate(1.6) brightness(1.05)", "Golden"], ["hue-rotate(-15deg) saturate(1.3)", "Rose"], ["hue-rotate(30deg) brightness(1.05)", "Ocean"], ["saturate(0.6) contrast(1.1)", "Matte"], ["brightness(0.8) contrast(1.25)", "Night"], ["saturate(2.2) contrast(1.1)", "Pop"], ["sepia(1)", "Sepia"]].map(([css, label]) => (
            <button key={label} onClick={() => setF({ ...f, filter: css })} className={`px-3 py-2 rounded-full text-sm ${f.filter === css ? "bg-amber-500 text-slate-900 font-bold" : "bg-slate-800"}`}>{label}</button>
          ))}
        </div>
      )}
      {f.url && (
        <div className="space-y-2 rounded-2xl bg-slate-800 p-3 text-sm">
          <p className="font-bold">Editor</p>
          {f.kind === "video" && f.duration > 1 && <>
            <label className="block">Start: {f.start.toFixed(1)}s
              <input type="range" min="0" max={f.duration} step="0.1" value={f.start} onChange={e => setF({ ...f, start: Math.max(0, Math.min(+e.target.value, f.end - 1)) })} className="w-full" />
            </label>
            <label className="block">End: {f.end.toFixed(1)}s
              <input type="range" min="0" max={f.duration} step="0.1" value={f.end} onChange={e => setF({ ...f, end: Math.min(f.duration, Math.max(+e.target.value, f.start + 1)) })} className="w-full" />
            </label>
          </>}
          {f.kind === "video" && <label className="block">Speed
            <select value={f.speed} onChange={e => setF({ ...f, speed: +e.target.value })} className={field}>{[0.5, 1, 1.5, 2].map(x => <option key={x} value={x}>{x}x</option>)}</select>
          </label>}
          <label className="block font-bold">Write on your post
            <textarea rows="2" maxLength="120" value={f.text} onChange={set("text")} className={field} />
          </label>
          {f.text && <>
            <div className="flex gap-2 overflow-x-auto">{Object.keys(FONTS).map(k => <button key={k} onClick={() => style("font", k)} style={{ fontFamily: FONTS[k] }} className={`px-3 py-1 rounded-full whitespace-nowrap ${look.font === k ? "bg-amber-500 text-slate-900 font-bold" : "bg-slate-900"}`}>{k}</button>)}</div>
            <div className="flex gap-2 items-center">Color {COLORS.map(c => <button key={c} aria-label={"Text color " + c} onClick={() => style("color", c)} className={`w-7 h-7 rounded-full border-2 ${look.color === c ? "border-amber-500" : "border-slate-700"}`} style={{ background: c }} />)}</div>
            {[["back", "Background", [["none", "None"], ["rgba(0,0,0,.6)", "Dark"], ["rgba(255,255,255,.85)", "Light"], ["#d4af67", "Gold"], ["#ff2d55", "Red"]]], ["effect", "Effect", [["shadow", "Shadow"], ["neon", "Neon"], ["outline", "Outline"], ["plain", "Plain"]]], ["place", "Position", [["12%", "Top"], ["40%", "Middle"], ["60%", "Bottom"]]]].map(([key, title, options]) => (
              <div key={key} className="flex gap-2 items-center overflow-x-auto">{title} {options.map(([value, label]) => <button key={value} onClick={() => style(key, value)} className={`px-3 py-1 rounded-full whitespace-nowrap ${look[key] === value ? "bg-amber-500 text-slate-900 font-bold" : "bg-slate-900"}`}>{label}</button>)}</div>
            ))}
            <label className="block">Size
              <input type="range" min="16" max="56" value={look.size} onChange={e => style("size", +e.target.value)} className="w-full" />
            </label>
          </>}
        </div>
      )}
      <div className="space-y-2">
        <label className="block text-sm font-semibold">Sound
          <select value={f.music} onChange={e => setF({ ...f, music: e.target.value, musicFile: null })} className={field}>
            <option value="">No added music</option>
            {Object.entries(TRACKS).map(([id, t]) => <option key={id} value={id}>{t[0]}</option>)}
            <option value="own">My own audio file</option>
          </select>
        </label>
        {TRACKS[f.music] && <audio key={f.music} src={trackUrl(f.music)} controls loop className="w-full" />}
        {f.music === "own" && <input type="file" accept="audio/*" onChange={e => setF({ ...f, musicFile: e.target.files[0] || null })} className={field} />}
        {f.kind === "video" && (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.mute} onChange={e => setF({ ...f, mute: e.target.checked })} /> Turn off the video’s original sound</label>
        )}
      </div>
      <label className="block text-sm font-semibold">Caption and #hashtags (optional)
        <textarea rows="2" maxLength="140" value={f.caption} onChange={set("caption")} className={field} />
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={f.cat === "Market"} onChange={e => setF({ ...f, cat: e.target.checked ? "Market" : "News" })} /> Sell this in VidVibe Shop
      </label>
      {f.cat === "Market" && (
        <label className="block text-sm font-semibold">Phone number or business name (optional)
          <input value={f.contact} onChange={set("contact")} placeholder="09... or business name" className={field} />
        </label>
      )}
      {error && <p role="alert" className="text-amber-400 text-sm">{error}</p>}
      <button onClick={submit} className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-900 font-extrabold shadow-lg">{busy ? "Uploading..." : "Post"}</button>
    </div>
  );
}

function EditProfile({ profile, people, me, onClose }) {
  const [d, setD] = useState({ name: profile.name || "", username: profile.username || "", bio: profile.bio || "", link: profile.link || "", photo: profile.photo || "", background: profile.background || "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = `${location.origin}/?u=${d.username}`;
  const set = k => e => setD({ ...d, [k]: k === "username" ? e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, "") : e.target.value });
  const image = k => async e => {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true); setError("");
    try { const src = await cloud.uploadImage(file); setD(o => ({ ...o, [k]: src })); }
    catch (x) { setError(x.message); }
    setBusy(false);
  };
  const save = async () => {
    if (!d.name.trim()) return setError("Enter your name.");
    if (d.username && people.some(p => p.uid !== me.uid && p.username === d.username)) return setError("That username is taken.");
    const link = d.link.trim();
    setBusy(true);
    try { await cloud.saveProfile({ ...d, name: d.name.trim(), link: link && !/^https?:\/\//i.test(link) ? "https://" + link : link }); onClose(); }
    catch (x) { setError(x.code || x.message); setBusy(false); }
  };
  return (
    <div className="h-full overflow-y-auto p-5 space-y-3">
      <div className="flex justify-between items-center">
        <button aria-label="Back" onClick={onClose} className="text-3xl">‹</button>
        <label className="px-4 py-2 rounded-full bg-slate-800 text-sm font-bold">{d.background ? "Change background" : "Add background"}<input type="file" accept="image/*" onChange={image("background")} className="sr-only" /></label>
      </div>
      {d.background && <img src={d.background} alt="" className="w-full h-24 object-cover rounded-2xl" />}
      <label className="block text-center font-bold">
        {d.photo ? <img src={d.photo} alt="" referrerPolicy="no-referrer" className="w-28 h-28 mx-auto rounded-full object-cover" /> : <span className="block w-28 h-28 mx-auto rounded-full bg-slate-800" />}
        Change photo<input type="file" accept="image/*" onChange={image("photo")} className="sr-only" />
      </label>
      {[["name", "Name", 40], ["username", "Username", 24], ["bio", "Bio", 150], ["link", "Links", 200]].map(([k, label, max]) => (
        <label key={k} className="block text-sm font-semibold">{label}
          <input aria-label={label} maxLength={max} value={d[k]} onChange={set(k)} placeholder={k === "bio" ? "Who you are or what your account is about" : k === "link" ? "Add link" : ""} className={field} />
        </label>
      ))}
      {d.username && <button onClick={() => navigator.clipboard?.writeText(url)} className="text-sm break-all">{url} ⧉</button>}
      {error && <p role="alert" className="text-amber-400 text-sm">{error}</p>}
      <button onClick={save} disabled={busy} className="w-full py-3 rounded-2xl bg-amber-500 text-slate-900 font-extrabold">{busy ? "Please wait..." : "Save"}</button>
    </div>
  );
}

function UserPage({ uid, me, people, posts, onChat, onBack }) {
  const p = people.find(x => x.uid === uid) || {};
  const theirs = posts.filter(v => v.uid === uid);
  const name = p.name || theirs[0]?.creator || "User";
  const follows = (people.find(x => x.uid === me.uid)?.following || []).includes(uid);
  const stats = [["Followers", people.filter(x => (x.following || []).includes(uid)).length], ["Following", (p.following || []).length], ["Likes", theirs.reduce((n, v) => n + v.likedBy.length, 0)]];
  return (
    <div className="h-full overflow-y-auto p-5 text-center">
      <button aria-label="Back" onClick={onBack} className="block text-3xl">‹</button>
      {p.photo ? <img src={p.photo} alt="" referrerPolicy="no-referrer" className="w-24 h-24 mx-auto rounded-full object-cover" /> : <div className="w-24 h-24 mx-auto rounded-full bg-emerald-800 text-white flex items-center justify-center text-3xl font-bold">{name.charAt(0)}</div>}
      <h2 className="text-xl font-extrabold mt-2">{name}</h2>
      {p.username && <p className="text-sm text-slate-400">@{p.username}</p>}
      <div className="grid grid-cols-3 my-3">{stats.map(([label, n]) => <div key={label}><p className="text-xl font-bold">{n}</p><p className="text-xs text-slate-400">{label}</p></div>)}</div>
      {uid !== me.uid && <div className="flex gap-2 justify-center">
        <button onClick={() => cloud.setFollow(uid, !follows)} className={`px-6 py-2 rounded-full font-bold ${follows ? "bg-slate-800" : "bg-amber-500 text-slate-900"}`}>{follows ? "Following" : "Follow"}</button>
        <button onClick={onChat} className="px-6 py-2 rounded-full font-bold bg-slate-800">Message</button>
      </div>}
      {p.bio && <p className="mt-3 text-sm break-words">{p.bio}</p>}
      <div className="grid grid-cols-3 gap-1 mt-4">
        {theirs.map(v => v.kind === "image" ? <img key={v.id} src={v.src} alt={v.caption} className="w-full h-40 object-cover rounded" style={{ filter: v.filter }} /> : <video key={v.id} src={v.src + "#t=" + (v.start || 0.1)} controls playsInline preload="metadata" className="w-full h-40 object-cover rounded bg-black" style={{ filter: v.filter }} />)}
      </div>
      {!theirs.length && <p className="text-slate-400 mt-4">No posts yet.</p>}
    </div>
  );
}

function Chat({ uid, me, people, messages, onBack }) {
  const [text, setText] = useState("");
  const list = messages.filter(m => m.members.includes(uid));
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView(); }, [list.length]);
  const send = () => { if (text.trim()) { cloud.sendMessage(uid, text.trim()); setText(""); } };
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 p-3 border-b border-slate-700"><button aria-label="Back" onClick={onBack} className="text-3xl">‹</button><b>{people.find(p => p.uid === uid)?.name || "User"}</b></div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {list.map(m => <div key={m.id} className={`flex ${m.from === me.uid ? "justify-end" : ""}`}><p className={`px-3 py-2 rounded-2xl text-sm break-words max-w-xs ${m.from === me.uid ? "bg-amber-500 text-slate-900" : "bg-slate-800"}`}>{m.text}</p></div>)}
        <div ref={end} />
      </div>
      <div className="flex gap-2 p-3">
        <input value={text} maxLength="500" onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.nativeEvent.isComposing && send()} placeholder="Message..." className="flex-1 min-w-0 rounded-full bg-slate-800 px-4 py-2 text-base" />
        <button aria-label="Send message" onClick={send} className="p-3 rounded-full bg-emerald-800 text-white"><Send size={18} /></button>
      </div>
    </div>
  );
}

function Profile({ social, videos, name, setName }) {
  const mine = videos.filter(v => v.mine);
  const [editing, setEditing] = useState(false);
  if (editing) return <EditProfile profile={social.profile} people={social.people} me={social.me} onClose={() => setEditing(false)} />;
  return (
    <div className="h-full overflow-y-auto p-5">
      {social.profile.background && <img src={social.profile.background} alt="" className="w-full h-28 object-cover rounded-3xl mb-3" />}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 shrink-0 rounded-full overflow-hidden bg-emerald-800 flex items-center justify-center text-2xl font-bold text-white">
          {social.profile.photo ? <img src={social.profile.photo} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" /> : name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xl font-bold truncate">{social.profile.name || name}</p>
          {social.profile.username && <p className="text-sm text-slate-400">@{social.profile.username}</p>}
        </div>
        {social.me && <button aria-label="Edit profile" onClick={() => setEditing(true)} className="p-3 rounded-full bg-slate-800"><Pencil size={20} /></button>}
      </div>
      {social.profile.bio && <p className="mt-3 text-sm break-words">{social.profile.bio}</p>}
      {/^https?:\/\//.test(social.profile.link || "") && <a href={social.profile.link} target="_blank" rel="noopener noreferrer" className="block text-sm underline break-all">{social.profile.link}</a>}
      <button onClick={social.me ? cloud.logout : cloud.login} className="mt-4 px-4 py-2 rounded-full border border-amber-500 text-sm font-bold">{social.me ? "Sign out" : "Sign in with Google"}</button>
      <div className="grid grid-cols-2 my-5 py-5 rounded-3xl bg-gradient-to-br from-emerald-800 to-emerald-900 shadow-xl text-center">
        <div><p className="text-2xl font-bold">{mine.length}</p><p className="text-xs">Posts</p></div>
        <div><p className="text-2xl font-bold">{mine.reduce((n, v) => n + v.likes, 0)}</p><p className="text-xs">Total likes</p></div>
      </div>
      <p className="mb-4 text-sm"><b className="text-amber-500">Following {social.follows.length}</b> {social.follows.join(", ")}</p>
      <h3 className="font-bold mb-2">Saved</h3>
      <ul className="mb-4 text-sm space-y-1">
        {videos.filter(v => social.saved.includes(v.id)).map(v => <li key={v.id}>{v.creator}: {v.caption}</li>)}
        {!videos.some(v => social.saved.includes(v.id)) && <li className="text-slate-400">Tap Save on a post to keep it here.</li>}
      </ul>
      <h3 className="font-bold mb-2">My posts</h3>
      {!mine.length && <p className="text-center text-slate-400">No uploads yet. Tap Upload to add your first post.</p>}
      <div className="grid grid-cols-3 gap-1">
        {mine.map(v => (
          <div key={v.id}>
            {v.kind === "image" ? <img src={v.src} alt={v.caption} className="w-full h-40 object-cover rounded bg-black" /> : <video src={v.src} controls playsInline preload="metadata" className="w-full h-40 object-cover rounded bg-black" />}
            <p className="text-xs truncate mt-1">{v.caption}</p>
            <button onClick={() => cloud.removePost(v)} className="text-xs text-amber-400">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Friends({ people, me, follows }) {
  if (!me) return <div className="h-full p-6 text-center"><p className="mb-4">Sign in to find friends.</p><button onClick={cloud.login} className="px-6 py-3 rounded-full bg-amber-500 text-slate-900 font-bold">Sign in with Google</button></div>;
  return (
    <div className="h-full overflow-y-auto p-5">
      <h2 className="text-2xl font-extrabold mb-3">Friends</h2>
      {people.filter(p => p.uid !== me.uid).map(p => {
        const on = follows.includes(p.uid), back = (p.following || []).includes(me.uid);
        return (
          <div key={p.uid} className="flex items-center gap-3 py-3 border-b border-slate-700">
            <div className="flex-1 min-w-0"><p className="font-bold truncate">{p.name}</p>{back && <p className="text-xs text-slate-400">Follows you</p>}</div>
            <button onClick={() => cloud.setFollow(p.uid, !on)} className={`px-4 py-2 rounded-full text-sm font-bold ${on ? "bg-slate-700" : "bg-amber-500 text-slate-900"}`}>{on ? (back ? "Friends" : "Following") : (back ? "Follow back" : "Follow")}</button>
          </div>
        );
      })}
    </div>
  );
}

function Live({ onState }) {
  const ref = useRef(null);
  const stream = useRef(null);
  const alive = useRef(true);
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { onState(on); return () => onState(false); }, [on]);
  const stop = () => { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; setOn(false); };
  useEffect(() => { alive.current = true; return () => { alive.current = false; stream.current?.getTracks().forEach(t => t.stop()); }; }, []);
  const start = async () => {
    setError("");
    try {
      const m = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: true });
      if (!alive.current || stream.current) return m.getTracks().forEach(t => t.stop());
      stream.current = m; ref.current.srcObject = m; setOn(true);
    } catch { setError("Couldn’t open the camera. Allow camera and microphone access, then try again."); }
  };
  return (
    <div className="h-full flex flex-col p-4 gap-3">
      <h2 className="text-2xl font-extrabold">Live</h2>
      <video ref={ref} autoPlay muted playsInline className="flex-1 min-h-0 w-full object-cover rounded-3xl bg-black" />
      <p className="text-xs text-slate-400 text-center">Camera preview only. Nobody else can watch yet.</p>
      {error && <p role="alert" className="text-sm text-amber-400">{error}</p>}
      <button onClick={on ? stop : start} className="py-3 rounded-2xl bg-amber-500 text-slate-900 font-extrabold">{on ? "Stop camera" : "Start camera"}</button>
    </div>
  );
}

function InboxView({ messages, onChat, me, posts, people }) {
  if (!me) return <div className="h-full p-6 text-center"><button onClick={cloud.login} className="px-6 py-3 rounded-full bg-amber-500 text-slate-900 font-bold">Sign in to see your inbox</button></div>;
  const nameOf = id => people.find(p => p.uid === id)?.name || "Someone";
  const mine = posts.filter(p => p.uid === me.uid);
  const items = [
    ...people.filter(p => (p.following || []).includes(me.uid)).map(p => ["f" + p.uid, p.name, "started following you"]),
    ...mine.flatMap(p => p.comments.filter(c => c.who !== me.displayName).map((c, i) => ["c" + p.id + i, c.who, "commented: " + c.what])),
    ...mine.flatMap(p => p.likedBy.filter(id => id !== me.uid).map(id => ["l" + p.id + id, nameOf(id), "liked your post " + p.caption])),
  ];
  return (
    <div className="h-full overflow-y-auto p-5">
      <h2 className="text-2xl font-extrabold mb-3">Inbox</h2>
      {[...new Map(messages.map(m => [m.members.find(x => x !== me.uid) || me.uid, m]))].sort((a, b) => b[1].at - a[1].at).map(([id, m]) => (
        <button key={id} onClick={() => onChat(id)} className="block w-full text-left py-3 border-b border-slate-700"><b className="block">{nameOf(id)}</b><span className="block text-sm text-slate-400 truncate">{m.text}</span></button>
      ))}
      {items.map(([key, who, what]) => <p key={key} className="py-3 border-b border-slate-700 text-sm break-words"><b className="text-amber-400">{who}</b> {what}</p>)}
      {!items.length && !messages.length && <p className="text-slate-400">New followers, likes and comments will appear here.</p>}
    </div>
  );
}

export default function VidVibe() {
  const [tab, setTab] = useState("home");
  const [videos, setVideos] = useState(SAMPLES);
  const [filter, setFilter] = useState("All");
  const [name, setName] = useState("Guest creator");
  const [note, setNote] = useState("");
  const toast = m => { setNote(m); setTimeout(() => setNote(""), 2500); };
  const [social, setSocial] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vidvibe-social")) || { saved: [], follows: [] }; }
    catch { return { saved: [], follows: [] }; }
  });
  useEffect(() => { try { localStorage.setItem("vidvibe-social", JSON.stringify(social)); } catch {} }, [social]);
  const toggle = (key, x) => setSocial(o => ({ ...o, [key]: o[key].includes(x) ? o[key].filter(y => y !== x) : [...o[key], x] }));
  const [sending, setSending] = useState(null);
  useEffect(() => {
    if (sending === null) return;
    const warn = e => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [sending === null]);
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get("u"));
  const [isLive, setIsLive] = useState(false);
  const [mode, setMode] = useState("foryou");
  const [view, setView] = useState(null);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [me, setMe] = useState(null);
  const [posts, setPosts] = useState([]);
  const [people, setPeople] = useState([]);
  useEffect(() => cloud.watchUser(u => { setMe(u); if (u) setName(u.displayName || "User"); }), []);
  useEffect(() => cloud.watchPosts(setPosts), []);
  useEffect(() => (me ? cloud.watchPeople(setPeople) : setPeople([])), [me]);
  useEffect(() => { setMessages([]); if (me) return cloud.watchMessages(me.uid, setMessages); }, [me]);
  useEffect(() => { setView(null); setChat(null); }, [tab, query, me]);
  const clear = tab === "home" && !(me && (view || chat));
  const profile = people.find(p => p.uid === me?.uid) || {};
  const feed = [...posts.map(p => { const who = people.find(x => x.uid === p.uid) || {}; return { ...p, creator: who.name || p.creator, photo: who.photo || p.photo, username: who.username || p.username, mine: p.uid === me?.uid, liked: p.likedBy.includes(me?.uid), likes: p.likedBy.length, comments: p.comments.map(c => [c.who, c.what]) }; }), ...videos];
  const follows = people.find(p => p.uid === me?.uid)?.following || [];
  const update = (id, fn) => {
    const v = feed.find(x => x.id === id);
    if (!v.uid) return setVideos(vs => vs.map(x => (x.id === id ? fn(x) : x)));
    if (!me) return cloud.login();
    const next = fn(v);
    if (next.liked !== v.liked) cloud.setLike(id, next.liked);
    if (next.comments.length > v.comments.length) cloud.addComment(id, next.comments.at(-1)[1]);
  };
  const add = v => {
    setSending(0); setFilter("All"); setTab("home");
    cloud.publish({ ...v, profile }, setSending).then(() => toast("Posted!")).catch(e => alert("Upload failed: " + (e.code || e.message))).finally(() => setSending(null));
  };

  return (
    <div lang="en" className="flex justify-center bg-black" style={{ height: "100dvh", minHeight: 560 }}>
      <div className="relative flex flex-col w-full max-w-md h-full bg-slate-900 text-white">
        <header className={`absolute top-0 inset-x-0 z-30 flex items-center gap-1 px-2 h-14 ${clear ? "clear" : ""}`}>
          <Logo />
          {clear ? (
            <div className="flex-1 flex justify-center gap-1">
              {[["following", "Following"], ["foryou", "For You"], ["shop", "Shop"]].map(([k, label]) => (
                <button key={k} onClick={() => { setMode(k); setQuery(null); }} className={`px-2 py-1 whitespace-nowrap text-xs font-extrabold text-white drop-shadow-lg border-b-2 ${mode === k ? "border-amber-500" : "border-transparent opacity-70"}`}>{label}</button>
              ))}
            </div>
          ) : <h1 className="flex-1 text-lg font-extrabold">VidVibe</h1>}
          <button aria-label="Search" onClick={() => { setTab("home"); setView(null); setChat(null); setQuery(""); }} className="p-2 rounded-full glass"><Search size={18} /></button>
          <button onClick={() => setTab("live")} className={`px-2 py-1 whitespace-nowrap rounded-full text-xs font-extrabold border ${isLive ? "bg-red-600 border-red-600 text-white" : "bg-white text-black border-slate-700"}`}>● LIVE</button>
        </header>
        {sending !== null && <div role="status" className="relative bg-emerald-800 text-center text-xs font-bold py-1"><div className="absolute inset-y-0 left-0 bg-emerald-600" style={{ width: sending + "%" }} /><span className="relative">{sending < 100 ? `Uploading ${sending}%. Keep the app open.` : "Finishing..."}</span></div>}
        <main className="flex-1 min-h-0" style={{ paddingTop: clear ? 0 : 56 }}>
          {me && chat ? <Chat uid={chat} me={me} people={people} messages={messages} onBack={() => setChat(null)} />
            : me && view ? <UserPage uid={view} me={me} people={people} posts={posts} onChat={() => setChat(view)} onBack={() => setView(null)} />
            : <>
          {tab === "home" && <Feed mode={mode} onProfile={id => (me ? setView(id) : cloud.login())} query={query} setQuery={setQuery} social={{ ...social, follows, me }} toggle={toggle} videos={feed} filter={filter} setFilter={setFilter} update={update} toast={toast} />}
          {tab === "inbox" && <InboxView messages={messages} onChat={setChat} me={me} posts={posts} people={people} />}
          {tab === "friends" && <Friends people={people} me={me} follows={follows} />}
          {tab === "live" && <Live onState={setIsLive} />}
          {tab === "upload" && !me && <div className="p-6 text-center"><button onClick={cloud.login} className="px-6 py-3 rounded-full bg-amber-500 text-slate-900 font-bold">Sign in with Google to post</button></div>}
          {tab === "upload" && me && sending !== null && <p className="p-6 text-center">Your post is still uploading.</p>}
          {tab === "upload" && me && sending === null && <Upload onAdd={add} creator={name.trim() || "Guest"} />}
          {tab === "profile" && <Profile social={{ ...social, follows: people.filter(p => follows.includes(p.uid)).map(p => p.name), me, profile, people }} videos={feed} name={name} setName={setName} />}
        </>}
        </main>
        <nav className="grid grid-cols-5 items-center mx-3 mb-2 rounded-3xl bg-slate-800 border border-slate-700 shadow-2xl">
          {[["home", "Home", Home], ["friends", "Friends", Users], ["upload", "Upload", PlusSquare], ["inbox", "Inbox", Inbox], ["profile", "Profile", User]].map(([key, label, Icon]) => (
            <button key={key} aria-label={label} onClick={() => { setTab(key); setView(null); setChat(null); }} aria-current={tab === key ? "page" : undefined} className={`flex flex-col items-center py-2 text-xs font-bold ${tab === key ? "text-amber-500" : "text-slate-400"}`}>
              {key === "upload" ? <span className="upload-btn"><Icon size={22} color="#fff" /></span> : <span className={`px-3 py-1 rounded-full ${tab === key ? "bg-emerald-800" : ""}`}><Icon size={22} /></span>}{key !== "upload" && label}
            </button>
          ))}
        </nav>
        {note && <div role="status" className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-30 whitespace-nowrap rounded-full bg-emerald-800 px-4 py-2 text-sm">{note}</div>}
      </div>
    </div>
  );
}
