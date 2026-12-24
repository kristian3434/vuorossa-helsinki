// Automaattinen sää, vuorokaudenaika ja kausi. Sivu ei voi hakea tietoa muilta palvelimilta, joten tuorein tuntiennuste luetaan pelin
// omasta tietovarastosta (saa/helsinki), johon ajastettu tehtävä kirjoittaa sen. Varalla on pelin mukana tuleva saa.json ja sen jälkeen vuodenaika.
let E = null, D = null, kun_ = null;
const TUNTI = 36e5, cl_ = (x, y) => Math.max(0, Math.min(y, x)), luku = x => Number.isFinite(+x) ? +x : null;
// rivit: 'VVVV-KK-PPTTT|lämpö|met.no-symboli|sademäärä', aika UTC, kuuden tunnin jaksot täytetään tunneiksi
export function muunna(d) {
  const rivi = s => { const [a, t, k, m, u, s_, g] = String(s).split('|'), nn = (x, y) => x !== undefined && x !== '-' && x !== '' && luku(x) !== null ? cl_(+x, y) : null, h = Math.floor(Date.parse(a.slice(0, 13) + ':00:00Z') / TUNTI); return { h, t: luku(t), k: k || '', m: luku(m) || 0, u: nn(u, 45), s: nn(s_, 360), g: nn(g, 70) }; }, ok = q => Number.isFinite(q.h) && q.t !== null && Math.abs(q.t) < 60 && /^[a-z_]+$/.test(q.k), r = (Array.isArray(d?.tunnit) ? d.tunnit : []).map(rivi).filter(ok).sort((a, b) => a.h - b.h); if (r.length < 6) return null;
  const H = new Map(); r.forEach((q, i) => { const n = r[i + 1], l = Math.min(6, Math.max(1, n ? n.h - q.h : 1)); for (let u = 0; u < l; u++) H.set(q.h + u, { ...q, t: q.t + (n ? (n.t - q.t) * u / l : 0), m: q.m / l }); });
  for (let u = 1; u < 4; u++) H.set(r[0].h - u, { ...r[0] });
  if (d.nyt) { const q = rivi(d.nyt); if (ok(q)) for (let u = 0; u < 3; u++) if (H.has(q.h + u)) H.set(q.h + u, { ...H.get(q.h + u), k: q.k, m: q.m, h: q.h, ...(q.u !== null ? { u: q.u, s: q.s, g: q.g } : {}), t: (q.t * (3 - u) + H.get(q.h + u).t * u) / 3 }); } // mitattu sää juuri haun hetkellä
  // lumi maassa: kertyy pakkasella lumisateesta ja sulaa suojasäällä
  let lumi = d.lunta ? 6 : 0, mar = 0; for (let h = r[0].h - 3; h <= r[r.length - 1].h + 5; h++) { const q = H.get(h); if (!q) continue; const k = q.k, sn = /snow/.test(k), ra = /rain|sleet|thunder/.test(k) && !sn; if (sn && q.t < 1) lumi = Math.min(12, lumi + 1 + q.m * 2); else if (q.t > 1) lumi = Math.max(0, lumi - q.t * .22 - (ra ? .5 : 0)); mar = ra ? 4 : Math.max(0, mar - (q.t < 0 ? .4 : 1));
    const L = lumi >= 3; q.voima = /heavy/.test(k) || q.m > .9 ? 1 : /light/.test(k) || q.m < .4 ? .42 : .7; q.c = sn ? 'l' : ra ? 'r' : /fog/.test(k) ? 'f' : L ? /clear|fair|partly/.test(k) ? 'L' : 'P' : mar > 0 ? 'k' : /clear|fair|partly/.test(k) ? 's' : 'p'; q.mj = !L && !sn && q.t < -.5 && (mar > 0 || ra) ? .85 : 0; }
  const ha = Date.parse(d.haettu); return { H, haettu: Number.isFinite(ha) ? ha : null };
}
export const aseta = d => { const q = muunna(d); if (q) { D = q; kun_?.(); } return !!q; };
// kuuntelee tietovarastoa: uusi ennuste tulee käyttöön heti, vaikka peli olisi auki
export async function kuuntele(kun) { kun_ = kun; try { for (let i = 0; i < 20 && !window.claude?.use; i++) await new Promise(q => setTimeout(q, 500)); const db = await window.claude?.use?.('db'); if (!db) return false; db.doc('saa/helsinki').onSnapshot(s => { if (s.exists) aseta(s.data()); }, e => console.warn('Säätietoa ei saatu', e?.code)); return true; } catch (e) { console.warn('Säätietoa ei saatu', e?.code || e); return false; } }
export async function lataaSaa() { try { E = await (await fetch('saa.json')).json(); } catch { E = null; } }
const FI = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
export function helsinki(d = new Date()) { const o = {}; for (const p of FI.formatToParts(d)) o[p.type] = +p.value; return { v: o.year, k: o.month, p: o.day, h: o.hour, m: o.minute, min: o.hour * 60 + o.minute, pv: Date.UTC(o.year, o.month - 1, o.day) / 864e5 }; }
const kesaaika = t => { const s = (v, k) => { const d = new Date(Date.UTC(v, k, 31)); return Date.UTC(v, k, 31 - d.getUTCDay()) / 864e5; }; return t.pv >= s(t.v, 2) && t.pv < s(t.v, 9); };
// auringon korkeus Helsingissä asteina
export function aurinko(t) { const n = t.pv - Date.UTC(t.v, 0, 1) / 864e5, B = 2 * Math.PI * (n - 80) / 365.25, de = .4093 * Math.sin(B), Q = 2 * Math.PI * (n - 81) / 364, ek = 9.87 * Math.sin(2 * Q) - 7.53 * Math.cos(Q) - 1.5 * Math.sin(Q), aur = t.min - (kesaaika(t) ? 180 : 120) + 24.94 * 4 + ek, H = (aur / 4 - 180) * Math.PI / 180, la = 60.17 * Math.PI / 180; return { alt: Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H)) * 180 / Math.PI, ip: H > 0 }; }
const NIMI = { s: ['selkea', 'selkeää'], p: ['pilvi', 'pilvistä'], k: ['kostea', 'märkää sateen jälkeen'], r: ['sade', 'sadetta'], l: ['lumi', 'lumisadetta'], f: ['sumu', 'sumua'], L: ['talvi', 'luminen ja selkeä sää'], P: ['talvi', 'lunta maassa'], y: ['syksy', 'syksyistä, lehtiä maassa'] };
// ilman ennustetta sää arvotaan kuukauden tyypillisestä säästä, sama koko kuuden tunnin jakson
const TYYP = ['LLPPPllllf', 'LLLPPPlllf', 'LLsspplrkP', 'sssspppkrr', 'ssssssppkr', 'ssssssppkr', 'ssssssppkr', 'sssssppkrr', 'ssssppkkrr', 'ssppkkrrrf', 'pppkkrrrfs', 'PPplllrrkf'];
export function nyt(d = new Date()) {
  const t = helsinki(d); let c, lahde = 'tuore', q_ = D?.H.get(Math.floor(d / TUNTI)); c = q_?.c; if (!c && E) { lahde = 'ennuste'; const a = Date.UTC(...E.alku) / 36e5, i = t.pv * 24 + t.h - a; c = i >= 0 ? E.tunnit[i] : undefined; }
  if (!c) { lahde = 'vuodenaika'; const q = t.pv * 4 + (t.h / 6 | 0), r = Math.abs(Math.sin(q * 12.9898) * 43758.5453) % 1; c = TYYP[t.k - 1][r * 10 | 0]; }
  const vv = t.k * 100 + t.p; if ('spk'.includes(c) && vv >= 925 && vv <= 1112) c = 'y';
  const A = aurinko(t), aika = t.min >= 180 && t.min < 600 ? 'aamu' : t.min >= 600 && t.min < 960 ? 'paiva' : t.min >= 960 && t.min < 1260 ? 'ilta' : 'yo', valo = A.alt < -4 ? 'yo' : A.alt < 13 ? (A.ip ? 'ilta' : 'aamu') : 'paiva';
  return { ...t, aika, valo, saa: NIMI[c][0], teksti: NIMI[c][1], lahde, T: q_ ? Math.round(q_.t) : undefined, mj: q_?.mj || 0, tu: q_?.u ?? null, ts: q_?.s ?? null, tg: q_?.g ?? null, voima: q_?.voima ?? 1, haettu: q_ ? D.haettu : null, kausi: vv >= 415 && vv < 1016 ? 'kesa' : 'talvi' };
}

export const jakso = min => { const m = min % 1440; return m >= 180 && m < 600 ? 'aamu' : m >= 600 && m < 960 ? 'paiva' : m >= 960 && m < 1260 ? 'ilta' : 'yo'; };
export const valoKlo = min => { const A = aurinko({ ...helsinki(), min: min % 1440 }); return A.alt < -4 ? 'yo' : A.alt < 13 ? (A.ip ? 'ilta' : 'aamu') : 'paiva'; };
