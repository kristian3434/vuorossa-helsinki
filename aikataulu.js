// HSL:n arkiaikataulut: lähdöt päätepysäkiltä ja ajat jokaiselle pysäkille
let A = null;
export async function lataaAikataulut() { if (A) return; try { const j = await (await fetch('aikataulut.json')).json(); for (const u of Object.values(j.l)) for (const q of ['e', 'v']) if (u[q]) { let s = 0; u[q] = u[q].map(x => s += x); } A = j; } catch (e) { console.warn('Aikatauluja ei saatu', e); A = { l: {} }; } }
export const onko = id => !!A?.l[id], haettu = () => A?.haettu;
export const kesto = (id, m) => { const u = A.l[id], i = (m / 60 | 0) - u.h0; return u.k[Math.max(0, Math.min(u.k.length - 1, i))]; }; // minuutteja
export const ajat = (id, m) => { const u = A.l[id], k = kesto(id, m); return u.f.map(f => (m + u.o + f * k) * 60); }; // sekunteja vuorokauden alusta
export const lahdot = id => A.l[id].e;
export function vastaan(id, t) { // liikkeellä olevat vastakkaisen suunnan vuorot: [lähtö, osuus matkasta]
  const u = A?.l[id]; if (!u?.v) return null; const o = []; let m = t / 60; if (m < 180) m += 1440; for (const q of u.v) { if (q > m) break; const x = (m - q) / kesto(id, q); if (x < 1) o.push([q, x]); } return o; }
const JAKSO = { aamu: [180, 600], paiva: [600, 960], ilta: [960, 1260], yo: [1260, 1700] };
export function valinnat(id, aika, pys) { const [a, b] = JAKSO[aika], L = lahdot(id).map(m => [m, ajat(id, m)[pys] / 60]), k = L.filter(q => q[1] >= a && q[1] < b); return k.length ? k : L; }
export const taulu = id => A?.l[id];
// paluusuunta: samat ajoajat pysäkkiväleittäin toiseen suuntaan, st = paluusuunnan pysäkit (mi = pysäkin numero menosuunnassa)
export const ajatPaluu = (id, m, st) => { const u = A.l[id], k = kesto(id, Math.min(m, 1500)), F = u.f[u.f.length - 1]; return st.map(t => (m + (F - (u.f[t.mi] ?? 0)) * k) * 60); };
export const paluulahdot = id => A?.l[id]?.v || null;
