// Original loops generated in code, so no licensed music is used.
export const TRACKS = {
  coffee: ["Coffee Morning", [0, 4, 7, 9, 7, 4, 2, 4], 0.4, 262],
  aleta: ["Aleta Sunrise", [0, 2, 4, 7, 9, 12, 9, 7], 0.3, 294],
  calm: ["Calm Night", [0, 7, 3, 10, 8, 7, 3, 5], 0.7, 220],
  dance: ["Dance Beat", [0, 0, 12, 7, 0, 10, 12, 7], 0.22, 196],
  tizita: ["ትዝታ (Tizita)", [0, 2, 4, 7, 9, 7, 4, 2, 4, 2, 0, 9, 7, 9, 12, 7], 0.34, 262],
  bati: ["ባቲ (Bati)", [0, 4, 5, 7, 11, 12, 11, 7, 5, 7, 5, 4, 0, 4, 7, 5], 0.3, 247],
  ambassel: ["አምባሰል (Ambassel)", [0, 1, 5, 7, 8, 7, 5, 1, 5, 7, 12, 8, 7, 5, 1, 0], 0.36, 262],
  anchihoye: ["አንቺሆዬ (Anchihoye)", [0, 1, 5, 6, 9, 12, 9, 6, 5, 6, 9, 6, 5, 1, 0, 5], 0.27, 277],
};
const cache = {};
export function trackUrl(id) {
  if (!TRACKS[id]) return id;
  if (cache[id]) return cache[id];
  const [, notes, step, base] = TRACKS[id];
  const rate = 22050, len = Math.floor(rate * step), n = len * notes.length;
  const d = new DataView(new ArrayBuffer(44 + n * 2));
  const text = (at, s) => [...s].forEach((c, i) => d.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); d.setUint32(4, 36 + n * 2, true); text(8, "WAVEfmt ");
  d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true);
  text(36, "data"); d.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const k = Math.floor(i / len), t = (i % len) / rate;
    const f = base * 2 ** (notes[k] / 12);
    const env = Math.min(1, t * 80) * Math.exp(-4 * t / step);
    let x = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t)) * env * 0.35;
    x += Math.sin(2 * Math.PI * (base / 2) * t) * 0.15 * Math.min(1, t * 80) * Math.exp(-3 * t / step);
    if (id === "dance") x += Math.sin(2 * Math.PI * 55 * t) * Math.exp(-25 * t) * 0.6;
    d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true);
  }
  return (cache[id] = URL.createObjectURL(new Blob([d], { type: "audio/wav" })));
}
