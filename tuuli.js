// Tuuli: nopeus, suunta ja puuskat. Talot suojaavat, talojen raoissa, silloilla ja rannoilla tuulee kovempaa.
// Vaikuttaa ajovastukseen, sivuttaiseen työntöön, korin kallistumiseen, sateen suuntaan ja tuulen ääneen
const rnd = (a, b) => a + Math.random() * (b - a), cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const h1 = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }, koh = t => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return h1(i) * (1 - u) + h1(i + 1) * u; };
// tyypillinen keskituuli m/s säätyypeittäin, kun sää ei ole Helsingin oikea sää
const TYYP = { selkea: 3, pilvi: 4.5, kostea: 5, sade: 7.5, sumu: 1, syksy: 7, lumi: 6.5, talvi: 4 };
const SUUNTA = ['pohjoisesta', 'koillisesta', 'idästä', 'kaakosta', 'etelästä', 'lounaasta', 'lännestä', 'luoteesta'];
export const suunta = d => SUUNTA[Math.round((((d % 360) + 360) % 360) / 45) % 8];
// kylkipinta-ala m² tyypeittäin
const ALA = { diesel: 34, sahko: 35, nivel: 53, artic: 88, x54: 102, metro: 270, vanha: 28 };
export const nyt = { x: 0, z: 0, u: 0, pit: 0, sivu: 0, suoja: 1, puuska: 0, U: 0 }; // u paikallinen nopeus, pit vastatuuli +, sivu oikealle +
let S = { U: 3, G: 4.5, d: 225, d0: 225 }, K = null, kerr = 1, hae = null, t = 0, sT = 0, sK = 1, hT = 0;
const kohde = saa => { const n = hae?.(); if (n && n.tu !== null && n.tu !== undefined) return { U: n.tu, G: Math.max(n.tg ?? 0, n.tu * 1.2), d: n.ts ?? 225 }; const U = (TYYP[saa] ?? 4) * kerr; return { U, G: U * 1.55, d: S.d0 ?? 225 }; };
// uusi vuoro: haeNyt palauttaa oikean sään tai puuttuu
export function alku(saa, haeNyt) { hae = haeNyt || null; const r = Math.random(); kerr = r < .12 ? rnd(1.8, 2.4) : rnd(.7, 1.35); S.d0 = 225 + rnd(-1, 1) * rnd(0, 140); K = kohde(saa); S.U = K.U; S.G = K.G; S.d = K.d; t = rnd(0, 500); sT = hT = 0; }
export function askel(dt, x) { // x: W, saa, x, z, y, fx, fz, tunneli, metro
  t += dt; if ((hT -= dt) <= 0) { hT = 5; K = kohde(x.saa); } if (!K) return nyt; const v = Math.min(1, dt / 25); S.U += (K.U - S.U) * v; S.G += (K.G - S.G) * v; { const e = ((K.d - S.d + 540) % 360) - 180; S.d += e * v; }
  const pu = sm(.52, .88, koh(t * .17)) * (.65 + .35 * koh(t * .8 + 90)), U = S.U * (.82 + .3 * koh(t * .37 + 40)) + (S.G - S.U) * pu, a = (S.d + (koh(t * .11 + 7) - .5) * 34) * Math.PI / 180, X = -Math.sin(a), Z = Math.cos(a); // tuulen suunta kertoo, mistä tuulee
  // suoja: lähin talo tuulen puolella
  if ((sT -= dt) <= 0) { sT = .22; let k = 1; if (x.tunneli) k = 0; else if (x.y > 1) k = 1.22; else if (!x.metro) for (let u = 5; u < 52; u += 3.5) if (x.W.cell(x.x - X * u, x.z - Z * u) === 2) { k = .28 + .72 * sm(8, 52, u); break; } sK = k; }
  nyt.suoja += (sK - nyt.suoja) * Math.min(1, dt * 2.4); const u = U * nyt.suoja; nyt.u = u; nyt.U = S.U; nyt.puuska = pu; nyt.x = X * u; nyt.z = Z * u; nyt.pit = -(nyt.x * x.fx + nyt.z * x.fz); nyt.sivu = nyt.x * -x.fz + nyt.z * x.fx; if (!Number.isFinite(nyt.pit + nyt.sivu + nyt.suoja)) { Object.assign(nyt, { x: 0, z: 0, u: 0, pit: 0, sivu: 0, suoja: 1, puuska: 0, U: 0 }); S = { U: 3, G: 4.5, d: 225, d0: 225 }; K = null; } return nyt;
}
// ilmanvastuksen nopeusneliö: vastatuuli hidastaa, myötätuuli auttaa
export const vast = v => { if (v < .4) return v * v; const r = v + nyt.pit; return r * Math.abs(r); };
// sivukiihtyvyys m/s², oikealle +
export const sivuA = (laji, m, v) => .6 * 1.1 * (ALA[laji] || 40) * nyt.sivu * Math.hypot(nyt.sivu, .5 * v) / m;
export const pakota = (U, G, d) => { hae = () => ({ tu: U, tg: G, ts: d }); K = kohde(); S.U = U; S.G = G; S.d = d; }; // testejä varten
