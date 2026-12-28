// Sähköbussin jarrutus akseleittain. Kaikki voimat ovat m/s² koko bussin massaa kohti.
// Rengas: pituus- ja sivuvoima jakavat saman pidon (kitkaympyrä). Kun pyörä luistaa jarrutettaessa, sivupito vähenee, ja vasta silloin perä voi lähteä.
// Sivuluisun suunta ja koko tulevat aina oikeasta sivuvoimasta (kaarre, ohjaus, tien kallistus, sivutuuli), ei arvonnasta.
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), G9 = 9.81;
// e, v, t: painon osuus etu-, veto- ja teliakselilla. h: painopisteen korkeus / akseliväli (paino siirtyy eteen jarrutettaessa). L akseliväli, I pyörähdyshitaus etuakselin ympäri
// viive: kuinka pian ohjaus huomaa taka-akselin lukon, taka: takajarrujen osuus ihannejaosta (alle 1 = etupyörät luistavat ensin ja perä pysyy suorassa)
// ker: energian keräyksen suurin hidastuvuus, kerO: sen suurin osuus pyydetystä jarrutuksesta, kerP teho W, irti: aika s, jossa keräys irtoaa lukkiutumisen jälkeen
export const AKSELIT = {
  sahko: { e: .36, v: .64, t: 0, h: .2, L: 5.9, I: .58, ker: 1.45, kerO: .66, kerP: 190e3, irti: .6, viive: .22, taka: .95 }, // lyhyt kaksiakselinen: paino takana ja keräys samalla akselilla
  teli: { e: .27, v: .44, t: .29, h: .14, L: 7.2, I: .74, ker: 1.35, kerO: .42, kerP: 200e3, irti: .25, viive: .08, taka: .9 }, // jäykkä telibussi: teliakseli ei kerää energiaa, joten se pitää perää suorassa
  nivel: { e: .27, v: .33, t: .4, h: .11, L: 5.9, I: .95, ker: 1.35, kerO: .45, kerP: 230e3, irti: .25, viive: .08, taka: .9 }, // pitkä kolmiakselinen nivelbussi: etuosan taka-akseli ei vedä, takaosa painaa
};
const HUI = .12, SIV = .1; // luisto ja sivukulma, joilla pito on suurin
const kayra = (s, lu) => s < 1 ? s * (1.5 - .5 * s * s) : Math.max(lu, 1 - (1 - lu) * (s - 1) / 3); // pito luiston mukaan: huipun jälkeen liukukitka
export const uusi = () => ({ p: [0, 0, 0], k: [0, 0, 0], rg: 0, b: 0, w: 0, kerE: 0, vap: 0, luk: 0, abs: 0, ab: 0, syk: 0, etu: 1, kulma: 0 });
// o: { D pyydetty hidastuvuus, jp poljin 0..1, v, mu, lat (kaarteen kiihtyvyys, vasen +), sivu (kallistus ja tuuli oikealle +), m massa, soc }
export function askel(q, A, dt, o) {
  const v = Math.max(0, o.v), n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, Gt = o.mu * G9, pohja = o.jp > .96, lu = o.mu > .6 ? .78 : o.mu > .3 ? .72 : .66, N0 = [A.e, A.v, A.t]; let F = 0, lukko = 0, apu = 0;
  if (o.jp < .05) { if ((q.vap += dt) > .35) q.kerE = 0; } else q.vap = 0;
  q.ab = Math.max(0, q.ab - dt);
  for (let j = 0; j < n; j++) {
    const a = Math.min(o.D, Gt), si = A.h * a / G9, ta = 1 - A.e - si, N = [A.e + si, ta * A.v / (A.v + A.t), ta * A.t / (A.v + A.t)], G = N.map(x => x * Gt), taka = o.D * ta * A.taka;
    // energian keräys: vain vetoakselilla, rajoina teho, akun varaus ja hidas vauhti. Muuttuu aina liukuen
    const tahto = q.kerE || o.jp < .02 ? 0 : Math.min(A.ker, o.D * A.kerO, A.kerP / (o.m * Math.max(3, v))) * cl((v - 1.2) / 2, 0, 1) * cl((1 - (o.soc ?? .8)) / .08, 0, 1);
    q.rg += cl(tahto - q.rg, -h * (q.kerE ? A.ker / A.irti : 3.2), h * 2.6);
    // ilmajarrut täydentävät pyydetyn jarrutuksen. Takana keräys vähennetään, edessä paikataan loput
    const taK = Math.max(0, taka - q.rg), ve = Math.max(0, taka * N[1] / ta - q.rg), pyy = [Math.max(0, o.D - Math.max(taka, q.rg)), ve, Math.max(0, taK - ve)];
    const al = q.b + A.L * q.w / Math.max(2.5, v), sy = al / SIV; let Fy = 0; F = 0; lukko = 0;
    for (let i = 0; i < 3; i++) { if (!N0[i]) continue; const kT = pohja ? .2 : .15, kA = pohja ? .13 : .09;
      // lukkiutumaton jarru: paine pois, kun pyörä alkaa luistaa, ja takaisin, kun se taas pyörii. Pohjassa paine palaa nopeammin
      if (v > 1.4 && q.k[i] > kT) { if (q.p[i] > pyy[i] * .02) { if (!q.v?.[i]) apu = 1; q.p[i] = Math.max(0, q.p[i] - h * (G[i] * 9 + q.p[i] * 16)); } (q.v ||= [0, 0, 0])[i] = 1; q.ab = .35; } else if (v > 1.4 && q.k[i] > kA && q.ab > 0) q.p[i] = Math.min(q.p[i], pyy[i]); else { if (q.v) q.v[i] = 0; q.p[i] += cl(pyy[i] - q.p[i], -h * 26, h * (q.ab > 0 ? G[i] * (pohja ? 4.5 : 2) : 11)); }
      const T = q.p[i] + (i === 1 ? q.rg : 0), sx = q.k[i] / HUI, s = Math.hypot(sx, i ? sy : 0), f = kayra(s, lu) * G[i], fx = s > 1e-6 ? f * sx / s : 0; // rullaava pyörä: voima seuraa jarrua, kunnes pito loppuu
      const J = (i === 1 ? .036 : .024) * N0[i] * Math.max(2.5, v), jy = 1.5 * G[i] / HUI; q.k[i] = cl(q.k[i] + h * (T - fx) / (J + h * jy), 0, 1);
      F += fx; if (i) { Fy += s > 1e-6 ? f * sy / s : 0; if (q.k[i] > .45) lukko = 1; } else q.etu = cl(1 / Math.max(1, Math.hypot(sx, .75)), .38, 1); }
    // taka-akseli lukkiutuu: keräys irrotetaan
    if (q.k[1] > .28 && q.rg > .1 && v > 2) { q.luk += h; if (q.luk > A.viive && !q.kerE) { q.kerE = 1; apu = 2; } } else q.luk = 0;
    // perän sivuliike: kaarre ja häiriöt työntävät, takarenkaiden sivupito vastustaa
    const ulos = (o.lat + (o.sivu || 0)) * (1 - A.e); q.w += h * (ulos - Fy) / (A.L * A.I + h * 1.5 * (G[1] + G[2]) / SIV * A.L / Math.max(2.5, v)); q.b += h * q.w; if (v < .6) q.w = 0;
  }
  q.b = cl(q.b, -.6, .6); if (Math.abs(q.b) === .6) q.w = 0; q.abs = q.ab > 0 && v > .8 ? pohja ? 2 : 1 : 0; q.lukko = lukko;
  // normaalissa kaarteessa takarenkaiden pieni sivukulma sisältyy jo ajolinjaan, joten vain sen ylittävä osa näkyy
  const y = Math.abs(q.b), r = .026; q.kulma = y <= r ? 0 : Math.sign(q.b) * (y - r) * Math.min(1, (y - r) / .02 + .2); return { F, tapaus: apu };
}
