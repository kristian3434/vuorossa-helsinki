// Älykäs liikenne: muut tielläliikkujat huomaavat, miten kuljettaja ajaa, ja reagoivat siihen.
// Autot tööttäävät, väläyttävät valoja, hätäjarruttavat, pitävät väliä ja ohittavat. Jalankulkijat katsovat, huutavat ja odottavat, että bussi menee ohi.
import { clamp, rnd } from './maailma.js';
const arvo = l => l[Math.random() * l.length | 0], ETU = 8.65;
const SANAT = {
  puna: ['Valo oli punainen!', 'Etkö nähnyt valoja?', 'Mihin sinulla on niin kiire?'], jarru: ['Mitä sinä oikein jarrutat?', 'Meinasin ajaa perään!'], tukko: ['Liiku jo!', 'Tie on vapaa, mene!', 'Nukutko siellä?'], risti: ['Pois risteyksestä!', 'Älä tuki risteystä!'],
  vilkku: ['Vilkkua voisi käyttää!', 'Mistä minun piti arvata, että lähdet?'], kaista: ['Pysy omalla kaistallasi!', 'Olet väärällä kaistalla!'], pera: ['Pidä väliä!', 'Etäisyyttä, kiitos!'], torvi: ['Mitä sinä töötät?', 'Rauhoitu vähän!'], kolari: ['Mitä sinä teit autolleni?', 'Katso, mihin ajat!'],
  suojatie: ['Hei, minä olin suojatiellä!', 'Suojatiellä pitää pysähtyä!', 'Katso eteesi!', 'Meinasit ajaa päälleni!'],
};
export function teeAlykas(X) { // X: P, W, Ä, cam, valo, raja, edessa, bussi, pois (valikko, metro, automaattiajo), huuto, toast, perusteltu
  let ta = 0, tootS = 0, sanS = 0, viive = [], soitot = [], rauhaS = 0, ilm = 0, hidas = 0, kiinni = 0, lahti = 0, jarS = 0, risS = 0, torS = 0, nopS = 0, T = 0, vaiti = 0;
  const kirja = t => { if (ulos.loki) ulos.loki.push([Math.round(T * 10) / 10, t]); };
  const uusi = () => { tootS = sanS = rauhaS = ilm = hidas = kiinni = lahti = jarS = risS = torS = nopS = T = vaiti = 0; viive = []; soitot = []; };
  const maine = (P, m) => { kirja('maine +' + m); P.maine = clamp((P.maine || 0) + m, 0, 2); if (P.maine > 1 && !ilm) { ilm = 1; viive.push([2.5, () => { X.toast('Liikenteenohjaus: olemme saaneet palautetta ajotavastasi. Aja rauhallisemmin.', 0); P.muk = Math.max(0, P.muk - 5); }]); } };
  // aito torvi auton suunnasta ja etäisyydeltä
  const toot = (a, laji = 1, d = 0) => { if (a.tooT > T || T < tootS) return false; a.tooT = T + 5; tootS = T + .45; kirja('torvi ' + laji); viive.push([d, () => { const c = X.cam, x = a.x - c.position.x, z = a.z - c.position.z, l = Math.hypot(x, z) || 1, e = c.matrixWorld.elements, pan = clamp((x * e[0] + z * e[2]) / l, -.9, .9), g = clamp(.62 / (1 + (l / 17) ** 2), .03, .5), n = 'torvi' + (2 + a.id % 3), r = .93 + (a.id * 7 % 11) * .016; X.Ä.aito?.(n, g, r, 0, pan); if (laji > 1) X.Ä.aito?.(n, g, r * .985, .42, pan); if (laji > 2) X.Ä.aito?.(n, g * .9, r, .86, pan); }]); return true; };
  const vayl = (a, n = 2) => { if (a.vlS > T) return; a.vlS = T + 6; a.vlk = n * .34; kirja('valot'); };
  const huuda = (kuka, laji, d = .5) => { if (T < sanS) return; sanS = T + 11; kirja('huuto ' + laji); viive.push([d, () => X.huuto(kuka, arvo(SANAT[laji]))]); };
  // auton paikka kuljettajan ajoneuvoon nähden: f eteenpäin keulasta, r oikealle, c suuntien samankaltaisuus
  const suhde = (P, a) => { const fx = -Math.sin(P.th), fz = -Math.cos(P.th), x = a.x - P.x, z = a.z - P.z; return { f: x * fx + z * fz - ETU, r: -x * fz + z * fx, c: a.dx * fx + a.dz * fz, D: Math.hypot(x, z) }; };
  const vali = (P, a, q) => -q.f - (P.pit || 12) - a.L; // tyhjä tila kuljettajan perän ja takana tulevan auton keulan välissä
  const lahella = (P, m) => { const l = []; for (const a of P.autot) { if (a.haamu > 0 || a.dx === undefined) continue; const q = suhde(P, a); if (q.D < m + (P.pit || 12)) l.push([a, q]); } return l.sort((a, b) => a[1].D - b[1].D); };
  const katso = (P, m, aika = 2.2) => { for (const p of P.ihm) { const x = P.x - p.x, z = P.z - p.z; if (x * x + z * z > m * m || p.tila === 'sisaan' || p.tyo) continue; p.kaS = T + aika + rnd(.8); p.kaV = rnd(.15); } };
  const viha = p => { p.nyT = 2.6; p.sp = Math.max(p.sp || 1.4, 1.4); };
  function tapaus(t) { // pisteisiin vaikuttava virhe kuuluu ja näkyy ympärillä
    const P = X.P(); if (!P || X.pois()) return;
    if (/punaista|seis-opasteen/.test(t)) { maine(P, .38); katso(P, 34); let n = 0; for (const [a, q] of lahella(P, 42)) if (Math.abs(q.c) < .65) { if (a.v > 1.5 && q.f > -(P.pit || 12) - 4 && q.f < 26) { a.hata = Math.max(a.hata || 0, rnd(.7, 1.2)); a.hzT = 3.5; } if (n < 3 && toot(a, n ? 2 : 3, n * .5 + rnd(.1, .3))) { vayl(a, 3); if (!n) huuda('Autoilija', 'puna', 1); n++; } } }
    else if (/^Vaaratilanne|^Et antanut tietä/.test(t)) { const kova = /^Vaara/.test(t); maine(P, kova ? .42 : .26); katso(P, 26); let b = null, d = 200; for (const p of P.ihm) { const x = (p.x - P.x) ** 2 + (p.z - P.z) ** 2; if (p.tie && x < d) { d = x; b = p; } } if (b) { b.suuttu = 1; huuda('Jalankulkija', 'suojatie', .3); } const a = lahella(P, 30).find(([, q]) => q.c < -.5 && q.f > 0); if (a) toot(a[0], 1, .7); }
    else if (/^Kolari|^Kolhaisit/.test(t)) { maine(P, .5); katso(P, 40, 5); let n = 0; for (const [a, q] of lahella(P, 45)) { a.hzT = Math.max(a.hzT || 0, n ? 4 : 14); a.varoT = T + 14; if (!n) { a.tor = Math.max(a.tor || 0, 5); huuda('Autoilija', 'kolari', 1.4); } else if (n < 3) toot(a, 1, .6 + n * .5); n++; } }
    else if (/^Ylinopeus/.test(t)) maine(P, .07); else if (/ajoradan ulkopuolella/.test(t)) { maine(P, .12); katso(P, 18); }
  }
  function soitto() { // oma torvi tai kello: aiheesta väistetään, turhasta suututaan
    const P = X.P(); if (!P || X.pois()) return; soitot = soitot.filter(t => T - t < 6); soitot.push(T); { const h = lahella(P, 30).find(([a, q]) => a.puh > 0 && q.c > .5 && q.f > 0); if (h) { h[0].puh = .5; h[0].puhH = 1; kirja('puhuja heräsi'); return; } } const e = lahella(P, 26).find(([, q]) => q.c > .5 && q.f > 0 && Math.abs(q.r) < 2.4); katso(P, 24, 1.4);
    if (e && e[0].v < .4 && !e[0].pun && !e[0].tkS && !e[0].odota && !(e[0].tor > 0)) { e[0].viive = 0; e[0].meno = Math.max(e[0].meno || 0, 3); return; } if (X.perusteltu() || soitot.length < 3 || T < torS) return;
    torS = T + 9; maine(P, .1); let n = 0; for (const [a] of lahella(P, 34)) if (n < 2 && toot(a, 1, .7 + n * .6)) { if (!n) huuda('Autoilija', 'torvi', 1.3); n++; } if (P.mat > 2) P.muk = Math.max(0, P.muk - 2);
  }
  function tutki(P, dt) { // kymmenen kertaa sekunnissa
    const W = X.W(), L = lahella(P, 75), v = P.v, raja = X.raja() / 3.6, bu = X.bussi(), per = X.perusteltu(), taka = L.filter(([a, q]) => q.c > .8 && Math.abs(q.r) < 2.8 && vali(P, a, q) > -1).sort((a, b) => vali(P, ...a) - vali(P, ...b))[0], tv = taka ? vali(P, ...taka) : 99;
    { const q = W.at(P.ps ?? P.s - ETU, {}); P.sivuS = bu ? clamp((P.x - q.x) * -q.dz + (P.z - q.z) * q.dx, -3.4, 3.4) : 0; }
    // äkkijarrutus: takana tuleva jarruttaa, hätävilkut syttyvät ja liian lähellä ollut tööttää
    if (-P.ac > (bu ? 3.3 : 2.4) && v > 1.5 && taka && T > jarS && tv < 5 + v * 1.6) { const a = taka[0]; jarS = T + 5; a.hzT = 4; if (tv < 3 + v * .9) a.hata = Math.max(a.hata || 0, .5); if (!per) { maine(P, .08); if (tv < 4 + v) { toot(a, 2, .5); if (Math.random() < .6) huuda('Autoilija', 'jarru', 1.2); } } }
    // tien tukkiminen: ensin odotetaan, sitten tuutataan ja lopulta mennään ohi
    const seis = Math.abs(v) < .2 && !P.ovi, tukko = seis && (P.seisR || 0) > 4 && !per && X.edessa(16) >= 16; rauhaS = tukko ? rauhaS + dt : 0;
    if (tukko && taka && tv < 14) { const a = taka[0]; if (rauhaS > 2.5 && a.v < .8 && (a.kaT || 0) < T) { a.kaT = T + rnd(5, 8); vayl(a, 2); if (toot(a, rauhaS > 9 ? 3 : 1) && rauhaS > 6) huuda('Autoilija', 'tukko'); maine(P, .05); } if (rauhaS > 9) a.ohiP = T + 3; }
    // risteys tukossa: poikittain odottavat hermostuvat
    if (Math.abs(v) < .4 && T > risS) { const a = L.find(([a, q]) => a.edP && Math.abs(q.c) < .6 && a.od > 4 && !a.pun); if (a) { risS = T + rnd(5, 8); vayl(a[0], 2); if (toot(a[0], a[0].od > 12 ? 3 : 2)) huuda('Autoilija', 'risti'); if (!per) maine(P, .05); } }
    // matelu ilman syytä
    { const st = W.stopObj[P.i], g = W.sig[P.sg]; hidas = v > .8 && v < raja * .42 && raja > 6 && !per && P.t > 25 && X.edessa(40) >= 40 && !(P.pitoE < .3) && !(st && P.palveltu !== P.i && st.s - P.s < 110) && !(g && g.s - P.s < 90) && !(P.kaari > .012) && T - lahti > 12 ? hidas + dt : 0; if (hidas > 7 && taka && tv < 16) { const a = taka[0]; if ((a.kaT || 0) < T) { a.kaT = T + rnd(7, 10); vayl(a, 2); if (hidas > 13) toot(a, 1, .4); } if (hidas > 15) a.ohiP = T + 3; } }
    // puhelimeen puhuva autoilija seisoo vihreillä: takana olevat tuuttaavat, kuljettaja voi herättää hänet itse
    for (const [a, q] of L) if (a.puh > 0 && a.puhK - a.puh > 2.6) { const mina = q.c > .8 && q.f > 0 && q.f < 14 && Math.abs(q.r) < 2; if (mina && !a.puhI) { a.puhI = 1; X.toast('Edessä puhutaan puhelimeen. Töötti auttaa (H)', 0); kirja('puhuja edessä'); } if (!a.puhT && a.puhK - a.puh > 4) { const b = P.autot.find(b => b !== a && b.v < .4 && b.dx * a.dx + b.dz * a.dz > .8 && (b.x - a.x) * a.dx + (b.z - a.z) * a.dz < 0 && (b.x - a.x) ** 2 + (b.z - a.z) ** 2 < 130); if (b && toot(b, 1)) { a.puhT = 1; a.puh = Math.min(a.puh, 1); } } }
    // kaahaus: vastaantulijat väläyttävät, hiljentävät ja antavat tilaa
    if (v > raja + 3.4 && v > 8) { P.maine = Math.min(1, (P.maine || 0) + dt * .012); if (T > nopS) { nopS = T + .5; katso(P, 22, 1.2); for (const [a, q] of L) if (q.c < -.7 && q.f > 14 && q.f < 65 && !a.nopN) { a.nopN = 1; a.varoT = T + 6; if (Math.random() < .55) vayl(a, 2); if (v > raja + 7 && Math.random() < .3) toot(a, 1, .3); } } }
    // perässä roikkuminen: edellä ajava näyttää jarruvaloa, osa kiihdyttää karkuun
    { const e = v > 4 && L.find(([a, q]) => q.c > .8 && Math.abs(q.r) < 1.8 && q.f > 0 && q.f - a.L < Math.max(3, v * .62) && a.v > 3); kiinni = e ? kiinni + dt : Math.max(0, kiinni - dt * 2); if (e && kiinni > 2.2 && (e[0].peT || 0) < T) { const a = e[0]; a.peT = T + rnd(5, 8); a.napT = .9; a.peN = (a.peN || 0) + 1; maine(P, .06); if (a.peN > 1) { if (a.id % 3) a.k = Math.min(1.25, a.k * 1.1); else a.k *= .9; huuda('Autoilija', 'pera'); } } }
    // vastaantulevien puolella ajaminen
    if (bu && v > 1.5 && P.sivuS < -1.25) for (const [a, q] of L) if (q.c < -.7 && q.f > 2 && q.r > -3.6 && q.r < 1.4 && q.f / (v + a.v + .5) < 3.4) { a.hata = Math.max(a.hata || 0, .5); a.varoT = T + 5; vayl(a, 3); if (toot(a, 3)) { huuda('Autoilija', 'kaista', .8); maine(P, .2); katso(P, 25); } }
    // pysäkiltä lähtö: vilkulla annetaan tietä, ilman vilkkua tuutataan
    if (bu) { const q = W.stopObj[P.i], pys = P.palveltu === P.i && Math.abs(P.s - (q?.s ?? 1e9)) < 9; if (pys && !P.ovi && P.bl === -1 && v < .5 && taka && tv < 32 && taka[0].v < 6 && !taka[0].kiiN && taka[0].id % 2) { taka[0].kiiN = 1; vayl(taka[0], 1); } if (pys && !P.ovi && v > .9 && lahti !== q.s) { lahti = q.s; if (P.bl !== -1 && taka && tv < 20 && taka[0].v > 2) { const a = taka[0]; a.hata = Math.max(a.hata || 0, .8); if (toot(a, 2, .3)) huuda('Autoilija', 'vilkku', 1); maine(P, .08); } } }
    // pyöräytetty ajoneuvo suoraan edessä: hätäjarrutus ja torvi, jos törmäys uhkaa kuljettajan virheen takia
    if (v > 1) for (const [a, q] of L) if (a.vaP && a.v > 2.5 && !a.vaN && q.D < 45) { a.vaN = 1; const g = W.sig[P.sg]; if (g && g.s - P.s < 25 && X.valo(g.g, true) === 0) { a.hata = Math.max(a.hata || 0, .6); vayl(a, 3); toot(a, 2, .2); } }
  }
  function askel(dt) {
    const P = X.P(); if (!P) return; if (P !== askel.p) { askel.p = P; uusi(); } T += dt; for (let i = viive.length - 1; i >= 0; i--) if ((viive[i][0] -= dt) <= 0) { const f = viive.splice(i, 1)[0][1]; f(); }
    for (const a of P.autot) { if (a.hzT > 0) a.hzT -= dt; if (a.vlk > 0) a.vlk -= dt; if (a.napT > 0) a.napT -= dt; }
    for (const p of P.ihm) if (p.kaS) { if (p.kaS < T || p.v > 2.4) { p.kaS = 0; p.katse = null; continue; } if ((p.kaV -= dt) > 0) continue; const e = Math.atan2(-(P.x - p.x), -(P.z - p.z)) - p.th, k = clamp(Math.atan2(Math.sin(e), Math.cos(e)), -1.15, 1.15); p.katse = (p.katse || 0) + (k - (p.katse || 0)) * Math.min(1, dt * 6); }
    if (X.pois()) return; P.maine = Math.max(0, (P.maine || 0) - dt / 210); if (P.maine < .35) ilm = 0; if ((ta -= dt) <= 0) { tutki(P, .1 - ta); ta = .1; }
  }
  // suuttunut jalankulkija jää reunakivelle heristämään kättä
  const heristaa = (p, dt, P) => { if (!(p.nyT > 0)) return false; p.nyT -= dt; p.v = 0; const e = Math.atan2(-(P.x - p.x), -(P.z - p.z)) - p.th; p.th += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 7); p.vilk = clamp(Math.min(p.nyT, 2.6 - p.nyT) * 3, 0, 1) * (.72 + .28 * Math.sin(p.nyT * 17)); if (p.nyT <= 0) p.vilk = 0; return true; };
  const ulos = { loki: null, askel, tapaus, soitto, heristaa, viha, uskaltaa: P => !(X.pois()) && ((P.maine || 0) > .55 && Math.random() < .6 || P.v * 3.6 > X.raja() + 12) ? false : true };
  return ulos;
}
