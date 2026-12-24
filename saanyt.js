// Automaattinen sää, vuorokaudenaika ja kausi. Sääennuste on pelin mukana tiedostona (saa.json), koska sivu ei voi hakea tietoa muilta palvelimilta.
let E = null;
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
  const t = helsinki(d); let c, lahde = 'ennuste'; if (E) { const a = Date.UTC(...E.alku) / 36e5, i = t.pv * 24 + t.h - a; c = i >= 0 ? E.tunnit[i] : undefined; }
  if (!c) { lahde = 'vuodenaika'; const q = t.pv * 4 + (t.h / 6 | 0), r = Math.abs(Math.sin(q * 12.9898) * 43758.5453) % 1; c = TYYP[t.k - 1][r * 10 | 0]; }
  const vv = t.k * 100 + t.p; if ('spk'.includes(c) && vv >= 925 && vv <= 1112) c = 'y';
  const A = aurinko(t), aika = t.min >= 180 && t.min < 600 ? 'aamu' : t.min >= 600 && t.min < 960 ? 'paiva' : t.min >= 960 && t.min < 1260 ? 'ilta' : 'yo', valo = A.alt < -4 ? 'yo' : A.alt < 13 ? (A.ip ? 'ilta' : 'aamu') : 'paiva';
  return { ...t, aika, valo, saa: NIMI[c][0], teksti: NIMI[c][1], lahde, kausi: vv >= 415 && vv < 1016 ? 'kesa' : 'talvi' };
}

export const jakso = min => { const m = min % 1440; return m >= 180 && m < 600 ? 'aamu' : m >= 600 && m < 960 ? 'paiva' : m >= 960 && m < 1260 ? 'ilta' : 'yo'; };
export const valoKlo = min => { const A = aurinko({ ...helsinki(), min: min % 1440 }); return A.alt < -4 ? 'yo' : A.alt < 13 ? (A.ip ? 'ilta' : 'aamu') : 'paiva'; };
