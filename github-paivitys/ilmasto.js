// Matkustamon lämpö: sää, ovet, matkustajat ja lämmitys vaikuttavat. Kylmästä ja kuumasta tulee valituksia
const $ = i => document.getElementById(i), cl = (x, a, b) => Math.min(b, Math.max(a, x));
const ULKO = { selkea: { aamu: 13, paiva: 24, ilta: 19, yo: 11 }, pilvi: { aamu: 10, paiva: 15, ilta: 13, yo: 9 }, kostea: { aamu: 9, paiva: 14, ilta: 12, yo: 8 }, sade: { aamu: 7, paiva: 10, ilta: 9, yo: 6 }, sumu: { aamu: 4, paiva: 7, ilta: 6, yo: 3 }, syksy: { aamu: 4, paiva: 8, ilta: 6, yo: 3 }, lumi: { aamu: -5, paiva: -3, ilta: -4, yo: -6 }, talvi: { aamu: -12, paiva: -8, ilta: -10, yo: -14 } };
const TEHO = [-9, 0, 9, 18, 27, 36, 45], NIMI = ['Viilennys', 'Pois päältä', 'Lämmitys 1', 'Lämmitys 2', 'Lämmitys 3', 'Lämmitys 4', 'Lämmitys 5']; // muutos asteina, johon lämpö asettuu
export const KYLMA = 17, KUUMA = 24.5;
let X = null, Q = null;
const P = () => X.P(), ulko = () => X.tunneli() ? Math.max(9, Q.u) : Q.u, aurinko = () => P().saa === 'selkea' && (P().valo || P().aika) === 'paiva' && !X.tunneli() ? 4 : 0;
const sopiva = () => { let b = 1, e = 99; TEHO.forEach((t, i) => { const v = Math.abs(ulko() + aurinko() + t + 1 - 20.5); if (v < e) { e = v; b = i; } }); return b; };
export function alku(x) { X = x; const p = P(), u = ULKO[p.saa]?.[p.aika] ?? 12; Q = { u, T: 0, taso: 1, huono: 0, sanoT: 14, aika: 0, ok: 0, auto: x.demo }; const s = sopiva(); Q.taso = x.demo ? s : Math.max(1, s - 1); if (u > 20) Q.taso = 1; Q.T = cl(u + aurinko() + TEHO[s], 18.5, 22); piirra(true); }
export const ulos = t => { if (Q && t !== undefined) Q.u = t; };
export const tila = () => Q && { T: Q.T, ulko: ulko(), saa: Q.u, taso: Q.taso, nimi: NIMI[Q.taso] };
export function saada(d) { if (!Q || Q.auto) return; const e = cl(Q.taso + d, 0, TEHO.length - 1); if (e === Q.taso) { X.toast(d > 0 ? 'Lämmitys on täysillä' : 'Viilennys on jo päällä'); return; } Q.taso = e; X.naps(); X.toast('Matkustamo: ' + NIMI[e].toLowerCase()); piirra(true); }
export const aseta = (t, saada_) => { if (Q) { Q.T = t; if (saada_) Q.taso = sopiva(); piirra(true); } };
export const osuus = () => Q && Q.aika > 20 ? Q.ok / Q.aika : null;
export function askel(dt) {
  if (!Q) return; const p = P(); { const o = X.pakko?.(), u = o ?? ULKO[p.saa]?.[p.aika]; if (u !== undefined && Math.abs(u - Q.u) > .05) Q.u += (u - Q.u) * Math.min(1, dt / (o === undefined ? 90 : 5)); } if (p.robo && p.robo !== 'testi' || Q.auto) Q.taso = sopiva(); const U = ulko(), kohde = U + aurinko() + TEHO[X.rikki?.() ? 1 : Q.taso] + (X.lisa?.() && U < 5 ? 7 : 0) + Math.min(4, p.mat * .045); Q.T += (kohde - Q.T) * dt / (Math.abs(kohde - 20.5) < Math.abs(Q.T - 20.5) || (kohde - Q.T) * (20.5 - Q.T) > 0 ? 90 : 210) + (p.oviA > .3 ? (U - Q.T) * dt / 105 * p.oviA * (p.puoli ? .5 : 1) : 0);
  const v = Q.T < KYLMA ? KYLMA - Q.T : Q.T > KUUMA ? Q.T - KUUMA : 0, k = Q.T < KYLMA; if (p.mat > 0) { Q.aika += dt; if (!v) Q.ok += dt; }
  if (v > 0 && p.mat > 0) { Q.huono += dt; if (p.muk > 30) p.muk -= dt * Math.min(.16, .02 + v * .014); if ((Q.sanoT -= dt) <= 0) { Q.sanoT = 26 + Math.random() * 14; Q.valitti = 1; X.sano(k ? 'kylma' : 'kuuma'); } } else { Q.huono = 0; if (Q.sanoT < 8) Q.sanoT = 8; if (Q.valitti && Q.T > KYLMA + .7 && Q.T < KUUMA - .7 && p.mat > 0) { Q.valitti = 0; X.sano('lampohyva'); p.muk = Math.min(100, p.muk + 4); } }
  piirra();
}
export function vihje() { if (!Q || Q.auto || !P().mat || Q.huono < 5 || X.rikki?.()) return ''; const U = ulko() + aurinko() + TEHO[Q.taso]; if (Q.T < KYLMA) return U > 20 ? '' : 'Matkustajilla on kylmä, lisää lämmitystä (U)'; return Q.taso > 0 && U > 19 ? 'Matkustajilla on kuuma, vähennä lämmitystä (M)' : ''; }
let ed = '';
function piirra(pakko) { const e = $('ilma'); if (!e || !Q) return; const a = Math.round(Q.T), u = Math.round(ulko()), t = a + '|' + Q.taso + '|' + u + (X.rikki?.() ? 'r' : ''), m = n => String(n).replace('-', '−'); if (t === ed && !pakko) return; ed = t; e.hidden = !!Q.auto; $('ilmaT').textContent = m(a) + ' °C'; $('ilmaN').textContent = X.rikki?.() ? 'Lämmitys rikki' : NIMI[Q.taso]; $('ilmaU').textContent = 'ulkona ' + m(u) + '°' + (X.tuuli ? ' · ' + Math.round(X.tuuli()) + ' m/s' : ''); e.className = Q.T < KYLMA ? 'kylma' : Q.T > KUUMA ? 'kuuma' : ''; }
