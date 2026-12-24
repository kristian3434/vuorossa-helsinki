// Ruuhkat HSL:n aikataulujen ajoajoista: linjan ajoaika tunneittain kertoo kuinka paljon, pysäkkivälit kertovat missä
import * as AT from './aikataulu.js';
import { helsinki } from './saanyt.js';
let D = null; const cl = (x, a, b) => Math.min(b, Math.max(a, x));
// keskimääräinen kaupungin rytmi tunneittain 5-24, kun linjalla on vain muutama lähtö
const RYTMI = [.05, .3, .75, .95, .7, .5, .45, .5, .5, .65, .9, 1, .9, .65, .45, .4, .32, .22, .12, .05];
export async function lataaRuuhkat() { if (D) return; try { D = await (await fetch('ruuhka.json')).json(); } catch { D = { h0: 5, l: {} }; } }
const PYHAT = new Set(['1-1', '1-6', '5-1', '12-6', '12-24', '12-25', '12-26']);
// viikonloppuna ja pyhinä ruuhkahuiput puuttuvat
export function paiva(t = helsinki()) { const v = new Date(t.pv * 864e5).getUTCDay(); return PYHAT.has(t.k + '-' + t.p) || v === 0 ? 'su' : v === 6 ? 'la' : 'ark'; }
const PK = { ark: 1, la: .62, su: .45 };
const linja = (id, h) => { const u = AT.taulu(id); if (!u || u.e.length < 12) return null; const m = Math.min(...u.k), f = x => u.k[cl(x - u.h0, 0, u.k.length - 1)], a = Math.floor(h - .5), q = h - .5 - a; return cl(((f(a) + (f(a + 1) - f(a)) * q) / m - 1) / .42, 0, 1); };
// ruuhkan taso 0-1 matkan kohdassa s kellonaikaan t (sekuntia vuorokauden alusta)
export function taso(W, s, t, pv = 'ark') {
  const id = W.d.id, h = (t / 3600) % 24 < 4 ? (t / 3600) % 24 + 24 : (t / 3600) % 24, i0 = cl(h - 5.5, 0, 18.99), a = Math.floor(i0), y = RYTMI[a] + (RYTMI[a + 1] - RYTMI[a]) * (i0 - a), L = linja(id, h), st = W.d.stops, M = D?.l[id]; let F = L ?? y * .85; if (h < 5 || h > 24.5) F = Math.min(F, .05);
  let v; if (M) { let i = 0; while (i < Math.min(M.length, st.length) - 1 && st[i + 1].s < s) i++; const g = k => { const kk = cl(k, 0, st.length - 1), r = M[cl(st[kk].mi ?? k, 0, M.length - 1)]; return +r[a] + (+r[a + 1] - +r[a]) * (i0 - a); }, u = cl((s - st[i].s) / Math.max(1, (st[i + 1] ? st[i + 1].s : st[i].s + 1) - st[i].s), 0, 1), q = u < .5 ? g(i - 1) + (g(i) - g(i - 1)) * (u + .5) : g(i) + (g(i + 1) - g(i)) * (u - .5); v = F * (.5 + .8 * q / 9) + .12 * q / 9; }
  else { let r = 40; for (const q of W.d.info) { if (q[0] > s) break; r = q[2]; } v = F * (r >= 80 ? .85 : r >= 60 ? .45 : .75); }
  return cl(v * PK[pv], 0, 1);
}
export const sana = v => v < .22 ? 'hiljaista' : v < .5 ? 'sujuvaa' : v < .7 ? 'vilkasta' : 'ruuhkaa';
export function kooste(id, t, pv = 'ark') { const u = AT.taulu(id), h = (t / 3600) % 24, L = linja(id, h < 4 ? h + 24 : h); if (L == null) return null; return { v: L * PK[pv], nyt: AT.kesto(id, t / 60), min: Math.min(...u.k) }; }
