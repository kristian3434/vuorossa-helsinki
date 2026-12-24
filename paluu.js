// Paluusuunta: sama kaupunki, reitti toiseen suuntaan. Raitiovaunut ja metro käyttävät vastaantulevien raidetta, bussit valmiiksi laskettua paluureittiä.
import { levitaRaiteet } from './raidevali.js';
import { sivuLaiturit } from './asemat.js';
let B = null;
export async function lataaPaluut() { if (!B) try { B = await (await fetch('paluu.json')).json(); } catch { B = {}; } }
const matkat = p => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return s; };
const lahin = (p, s, q, a = 0, b = p.length - 1) => { let d = 1e18, j = a; for (let i = Math.max(0, a); i <= Math.min(p.length - 1, b); i++) { const e = (p[i][0] - q[0]) ** 2 + (p[i][1] - q[1]) ** 2; if (e < d) { d = e; j = i; } } return { s: s[j], i: j, d: Math.sqrt(d) }; };
const kohta = (p, s, z) => { let a = 0, b = p.length - 1; while (b - a > 1) { const m = a + b >> 1; s[m] <= z ? a = m : b = m; } const u = (z - s[a]) / (s[b] - s[a] || 1), l = Math.hypot(p[b][0] - p[a][0], p[b][1] - p[a][1]) || 1; return [p[a][0] + (p[b][0] - p[a][0]) * u, p[a][1] + (p[b][1] - p[a][1]) * u, (p[b][0] - p[a][0]) / l, (p[b][1] - p[a][1]) / l]; };
const tasan = p => { const s = matkat(p), n = Math.max(2, Math.round(s[s.length - 1] / 3)), o = []; for (let i = 0; i <= n; i++) { const q = kohta(p, s, s[s.length - 1] * i / n); o.push([q[0], q[1]]); } return o; };
function raide(d) { // vastakkaisen suunnan raiteen palat ketjuksi, puuttuvat kohdat menoraiteen vierestä
  const F = d.path, S = matkat(F), VALI = 2.95, sivu = z => { const q = kohta(F, S, z); return [q[0] - q[3] * VALI, q[1] + q[2] * VALI]; };
  // palat, jotka poikkeavat kauas menoreitistä (toisen linjan rata), leikataan pois ja korvataan menoraiteen vierellä
  const osat = []; for (const o of d.op || []) { const e = o.p.map(q => lahin(F, S, q).d), n = e.length; let a = 0, i = 0; while (i < n) { if (e[i] <= 12) { i++; continue; } let j = i, m = 0; while (j < n && e[j] > 12) m = Math.max(m, e[j++]); if (m > 320) { if (i - a > 12) osat.push({ p: o.p.slice(a, i) }); a = j; } i = j; } if (n - a > 12) osat.push({ p: o.p.slice(a) }); }
  const pal = osat.map(o => { const a = lahin(F, S, o.p[0]), b = lahin(F, S, o.p[o.p.length - 1]); return { o, a: a.s, b: b.s }; }).filter(q => q.a > q.b).sort((x, y) => y.a - x.a);
  const P = [], liit = []; let z = S[S.length - 1]; const aukko = b => { if (z - b < 4) return; liit.push(P.length); for (let u = z; u > b; u -= 3) P.push(sivu(u)); };
  for (const q of pal) { if (q.b >= z - 6) continue; let p = q.o.p; if (q.a > z + 4) { const r = kohta(F, S, z), s = matkat(p); p = p.slice(lahin(p, s, r).i); } else aukko(q.a + 3); liit.push(P.length); for (const x of p) P.push([x[0], x[1]]); z = q.b; } aukko(0);
  let R = P; for (const j of liit) if (j > 2 && j < P.length - 3) for (let k = 0; k < 12; k++) { const u = R.slice(Math.max(0, j - 11), j + 12).map(x => x.slice()), a = Math.max(0, j - 11); for (let i = Math.max(1, j - 10); i <= Math.min(R.length - 2, j + 10); i++) { const l = u[i - a - 1] || R[i - 1], r = u[i - a + 1] || R[i + 1], c = u[i - a]; R[i] = [(l[0] + 2 * c[0] + r[0]) / 4, (l[1] + 2 * c[1] + r[1]) / 4]; } }
  R = tasan(R.filter((q, i) => !i || Math.hypot(q[0] - R[i - 1][0], q[1] - R[i - 1][1]) > .2));
  for (let kier = 0; kier < 60; kier++) { // liian jyrkät liitoskohdat loivennetaan
    const w = new Uint8Array(R.length); let n = 0; for (let i = 2; i < R.length - 2; i++) { const a = R[i - 2], b = R[i], c = R[i + 2], t = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]))); if (t / 6 > 1 / 13) { n++; for (let k = Math.max(1, i - 7); k <= Math.min(R.length - 2, i + 7); k++) w[k] = 1; } }
    if (!n) break; const u = R.map(q => q.slice()); for (let i = 1; i < R.length - 1; i++) if (w[i]) R[i] = [(u[i - 1][0] + 2 * u[i][0] + u[i + 1][0]) / 4, (u[i - 1][1] + 2 * u[i][1] + u[i + 1][1]) / 4];
  }
  return tasan(R);
}
export function kaanna(d) {
  const st = d.stops, F = d.path, S0 = matkat(F), b = B?.[d.id], pys = (s, k, i) => ({ ...st[i], s, k, mi: i });
  if (d.ratikka) {
    levitaRaiteet(d); if (d.metro) sivuLaiturit(d); const P = raide(d), S = matkat(P), len = S[S.length - 1], J = [], me = !!d.metro;
    const omat = (d.op || []).flatMap(o => { const s = matkat(o.p); return o.s.map(z => kohta(o.p, s, z)); }); let ed = -1e9;
    for (let i = st.length - 1; i >= 0; i--) { const q = kohta(F, S0, st[i].s); let c = null; for (const o of omat) { const e = Math.hypot(o[0] - q[0], o[1] - q[1]); if (e < (me ? 330 : 150) && (!c || e < c[1])) c = [o, e]; } const od = len * (1 - st[i].s / S0[S0.length - 1]), w0 = Math.max(0, ((Math.max(ed + (me ? 300 : 60), od - 1300)) / 3 | 0)), w1 = Math.min(P.length - 1, (od + 1300) / 3 | 0); if (w1 <= w0) continue; const etsi = x => lahin(P, S, x, w0, w1); let h = etsi(c ? c[0] : q); if (h.d > (me ? 60 : 45) && i && i < st.length - 1) continue; let z = h.s; if (z < ed + (me ? 300 : 90)) { h = etsi(q); z = h.s; } if (i === st.length - 1) z = Math.max(z, me ? 150 : 46); if (!i) z = Math.min(Math.max(z, ed + 60), len - 9); if (z < ed + (me ? 300 : 60)) continue; z = Math.min(z, len - 9); J.push(pys(z, 1.5, i)); ed = z; }
    const vaste = P.map(q => lahin(F, S0, q)); let vi = 0; const N = []; for (let j = 0; j < P.length; j += 2) { const z = vaste[j].s; let I = d.info[0]; for (const x of d.info) { if (x[0] > z) break; I = x; } const e = N[N.length - 1]; if (!e || e[1] !== I[1] || e[2] !== I[2]) { if (e && S[j] - e[0] < 8) N.pop(); N.push([S[j], I[1], I[2]]); } }
    const G = []; if (!me) { const n = d.tn; d.sgp.forEach((g, gi) => { let m = 1e9; for (const t of d.te) if (t[4] === gi) { const a = n[t[0]], c = n[t[1]], h = lahin(P, S, c); if (h.d > 9) continue; const q = kohta(P, S, h.s), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; if (((c[0] - a[0]) * q[2] + (c[1] - a[1]) * q[3]) / l > .8) m = Math.min(m, h.s); } if (m > 55 && m < len - 20) G.push([m, gi, 1.6]); }); G.sort((a, c) => a[0] - c[0]); for (const g of G) for (const t of J) if (g[0] - t.s > -26 && g[0] - t.s < 7) g[0] = t.s + 1.5; }
    const silta = q => { const a = lahin(P, S, kohta(F, S0, q[1])).s, c = lahin(P, S, kohta(F, S0, q[0])).s; return [a, c, ...q.slice(2)]; };
    if (d.br) d.br = d.br.map(silta).reverse(); if (d.tun) d.tun = Array.isArray(d.tun[0]) ? d.tun.map(silta).map(q => q.slice(0, 2)).reverse() : d.tun; if (d.mo) d.mo = vaste.map(q => d.mo[Math.min(d.mo.length - 1, q.i)]);
    d.op = [{ p: F, s: st.map(t => t.s) }]; d.path = P; d.stops = J; d.info = N; d.sig = G.filter((g, i) => !i || g[0] > G[i - 1][0] + 4); d.xr = []; d.turns = [];
  } else {
    if (!b) return false; const P = []; for (let i = 0; i < b.p.length; i += 2) P.push([b.p[i] / 10, b.p[i + 1] / 10]); d.path = P; d.stops = b.st.map(([s, k, i]) => pys(s, k, i)); d.info = b.i; d.sig = b.sg; d.turns = b.t; d.xr = b.x; if (d.br) d.br = (b.br || []).slice().reverse();
  }
  [d.a, d.b] = [d.b, d.a]; d.paluu = true; d.alkuOk = 1; return true;
}
