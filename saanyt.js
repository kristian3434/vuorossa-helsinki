// Kellonaika, auringon korkeus ja kausi Helsingissä
const FI = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
export function helsinki(d = new Date()) { const o = {}; for (const p of FI.formatToParts(d)) o[p.type] = +p.value; return { v: o.year, k: o.month, p: o.day, h: o.hour, m: o.minute, min: o.hour * 60 + o.minute, pv: Date.UTC(o.year, o.month - 1, o.day) / 864e5 }; }
const kesaaika = t => { const s = (v, k) => { const d = new Date(Date.UTC(v, k, 31)); return Date.UTC(v, k, 31 - d.getUTCDay()) / 864e5; }; return t.pv >= s(t.v, 2) && t.pv < s(t.v, 9); };
// auringon korkeus Helsingissä asteina
export function aurinko(t) { const n = t.pv - Date.UTC(t.v, 0, 1) / 864e5, B = 2 * Math.PI * (n - 80) / 365.25, de = .4093 * Math.sin(B), Q = 2 * Math.PI * (n - 81) / 364, ek = 9.87 * Math.sin(2 * Q) - 7.53 * Math.cos(Q) - 1.5 * Math.sin(Q), aur = t.min - (kesaaika(t) ? 180 : 120) + 24.94 * 4 + ek, H = (aur / 4 - 180) * Math.PI / 180, la = 60.17 * Math.PI / 180; return { alt: Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H)) * 180 / Math.PI, ip: H > 0 }; }
export function nyt(d = new Date()) {
  const t = helsinki(d), vv = t.k * 100 + t.p;
  const A = aurinko(t), aika = t.min >= 180 && t.min < 600 ? 'aamu' : t.min >= 600 && t.min < 960 ? 'paiva' : t.min >= 960 && t.min < 1260 ? 'ilta' : 'yo', valo = A.alt < -4 ? 'yo' : A.alt < 13 ? (A.ip ? 'ilta' : 'aamu') : 'paiva';
  return { ...t, aika, valo, kausi: vv >= 415 && vv < 1016 ? 'kesa' : 'talvi' };
}

export const jakso = min => { const m = min % 1440; return m >= 180 && m < 600 ? 'aamu' : m >= 600 && m < 960 ? 'paiva' : m >= 960 && m < 1260 ? 'ilta' : 'yo'; };
export const valoKlo = min => { const A = aurinko({ ...helsinki(), min: min % 1440 }); return A.alt < -4 ? 'yo' : A.alt < 13 ? (A.ip ? 'ilta' : 'aamu') : 'paiva'; };
