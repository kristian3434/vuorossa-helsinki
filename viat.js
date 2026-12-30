// Tekniset viat: varoitus, vaikutus ajoon ja kuljettajan toimet vaihe vaiheelta
const $ = i => document.getElementById(i), arvo = a => a[Math.random() * a.length | 0], R = (a, b) => a + Math.random() * (b - a);
// k: kalusto b bussi, r raitiovaunu, m metro. v: vaiheet. tee: seis = pysähdy, nappi = toimenpide, odota = kestää itsestään, aja = aja hiljaa, pysakki = aja seuraavalle pysäkille
export const VIAT = {
  ovi: { k: 'brm', t: 'Ovi ei sulkeudu', ovi: 1, v: [{ t: 'Ovien turvareuna antaa virheen. Käynnistä ovet uudelleen.', tee: 'nappi', n: 'Käynnistä ovet uudelleen', s: 4 }] },
  virroitin: { k: 'r', t: 'Virroitin irtosi langasta', teho: 0, virta: 0, laske: 1, v: [{ t: 'Vaunu ei saa virtaa. Pysäytä vaunu.', tee: 'seis' }, { t: 'Laske virroitin alas.', tee: 'nappi', n: 'Laske virroitin', s: 3, a: 'alas' }, { t: 'Nosta virroitin takaisin lankaan.', tee: 'nappi', n: 'Nosta virroitin', s: 4, a: 'ylos' }] },
  katko: { k: 'rm', t: 'Virta katkesi', teho: 0, virta: 0, v: [{ t: 'Radalla ei ole jännitettä. Ilmoita siitä liikenteenohjaukseen.', tee: 'nappi', n: 'Ilmoita viasta', s: 2, vapaa: 1 }, { t: 'Ilmoitus on tehty. Sähkö palautuu kohta.', tee: 'odota', s: 14 }] },
  moottori: { k: 'rm', t: 'Yksi ajomoottori vikaantui', teho: .45, pahenee: .5, jaa: { teho: .72 }, v: [{ t: 'Vetovoima on puolittunut. Kytke viallinen moottori pois käytöstä.', tee: 'nappi', n: 'Kytke moottori pois', s: 3, vapaa: 1 }], valmis: 'Ajat loppumatkan vajaalla teholla' },
  jarru: { k: 'brm', t: 'Jarruvika', jarru: .62, vmax: 30, pahenee: .8, v: [{ t: 'Jarrut purevat heikosti. Aja enintään 30 km/h ja pysähdy seuraavalle pysäkille.', tee: 'pysakki' }, { t: 'Käynnistä jarrujärjestelmä uudelleen.', tee: 'nappi', n: 'Nollaa jarrut', s: 5 }] },
  poltin: { k: 'brm', t: 'Ajovalon polttimo paloi', pimea: 1, poltin: 1, v: [{ t: 'Toinen ajovalo on pimeänä. Pysähdy turvalliseen paikkaan.', tee: 'seis' }, { t: 'Vaihda polttimo.', tee: 'nappi', n: 'Vaihda polttimo', s: 6 }] },
  pyyhin: { k: 'brm', t: 'Tuulilasinpyyhin jumittui', sataa: 1, pyyhin: 1, v: [{ t: 'Pyyhin ei liiku. Pysähdy turvalliseen paikkaan.', tee: 'seis' }, { t: 'Vapauta pyyhin.', tee: 'nappi', n: 'Vapauta pyyhin', s: 5 }] },
  huuru: { k: 'brm', t: 'Tuulilasi huurtuu', kostea: 1, huuru: 1, v: [{ t: 'Laita lasin puhallus täysille.', tee: 'nappi', n: 'Puhallus päälle', s: 2, vapaa: 1 }, { t: 'Puhallus on päällä. Aja varovasti, kunnes lasi kirkastuu.', tee: 'odota', s: 11, a: 'kirkas' }] },
  kuuma: { k: 'b', t: 'Moottori ylikuumenee', teho: .6, pahenee: .35, hoyry: .7, v: [{ t: 'Lämpötila on punaisella. Pysähdy turvalliseen paikkaan.', tee: 'seis' }, { t: 'Sammuta moottori ja anna sen jäähtyä.', tee: 'nappi', n: 'Sammuta ja jäähdytä', s: 10, a: 'jaahtyy' }] },
  rengas: { k: 'b', t: 'Rengas puhkesi', teho: .55, vmax: 20, rengas: 1, pahenee: .6, v: [{ t: 'Bussi vetää sivulle. Hiljennä ja pysähdy.', tee: 'seis' }, { t: 'Kutsu huoltoauto vaihtamaan rengas.', tee: 'nappi', n: 'Kutsu huolto', s: 3, huolto: 150 }] },
  paine: { k: 'b', t: 'Ilmanpaine laskee', jarru: .7, vmax: 30, pahenee: .7, v: [{ t: 'Jarrujen ilmanpaine on matala. Pysähdy turvalliseen paikkaan.', tee: 'seis' }, { t: 'Täytä paineilmasäiliöt kompressorilla.', tee: 'nappi', n: 'Käynnistä kompressori', s: 8 }] },
  sahko: { k: 'brm', t: 'Mittaristo pimeni', teho: 0, virta: 0, mitt: 1, v: [{ t: 'Sähköjärjestelmässä on häiriö. Pysäytä ajoneuvo.', tee: 'seis' }, { t: 'Käynnistä järjestelmä uudelleen.', tee: 'nappi', n: 'Käynnistä uudelleen', s: 6 }] },
  kulku: { k: 'm', t: 'Kulunvalvonta ei saa yhteyttä', vmax: 35, v: [{ t: 'Kuittaa vika. Sen jälkeen saat ajaa enintään 35 km/h.', tee: 'nappi', n: 'Kuittaa vika', s: 1.5, vapaa: 1 }, { t: 'Aja enintään 35 km/h, kunnes yhteys palautuu.', tee: 'aja', m: 420 }] },
  // pakkasen viat: pakkanen.js käynnistää nämä, kun osan rasitus täyttyy
  ovijaa: { k: 'brm', kylma: 1, t: 'Ovi jäätyi auki', ovi: 1, v: [{ t: 'Kynnyksellä on jäätä, eikä ovi mahdu kiinni. Sulata kynnys.', tee: 'nappi', n: 'Sulata oven kynnys', s: 6 }] },
  metroovi: { k: 'm', kylma: 1, t: 'Yksi ovi jäätyi raolleen', ovi: 1, teho: 0, v: [{ t: 'Juna ei lähde, jos yksikin ovi on auki. Yritä sulkea ovet uudelleen.', tee: 'nappi', n: 'Sulje ovet uudelleen', s: 4 }, { t: 'Ovi ei vieläkään sulkeudu. Lukitse se pois käytöstä.', tee: 'nappi', n: 'Lukitse ovi', s: 7 }], valmis: 'Jäätynyt ovi lukittu, juna voi lähteä' },
  vaihdejaa: { k: 'm', kylma: 1, t: 'Vaihde jäätyi', vmax: 35, v: [{ t: 'Lumi ja jää estävät vaihdetta kääntymästä edessä. Pysäytä juna.', tee: 'seis' }, { t: 'Pyydä metrovalvomoa kytkemään vaihdelämmitys.', tee: 'nappi', n: 'Pyydä vaihdelämmitys', s: 2 }, { t: 'Vaihde sulaa. Odota.', tee: 'odota', s: 14 }, { t: 'Vaihde kääntyi. Aja sen yli enintään 35 km/h.', tee: 'aja', m: 200 }] },
  lovipyora: { k: 'rm', kylma: 1, t: 'Pyörään tuli lovi', vmax: 40, jaa: { lovi: 1 }, v: [{ t: 'Pyörät lukkiutuivat liukkaalla liian pitkään. Ilmoita lovesta.', tee: 'nappi', n: 'Ilmoita lovesta', s: 2, vapaa: 1 }, { t: 'Aja enintään 40 km/h, kunnes pyörä on tarkistettu.', tee: 'aja', m: 350 }], valmis: 'Lovi ilmoitettu, pyörä sorvataan varikolla' },
  ovikiinni: { k: 'brm', kylma: 1, t: 'Ovi jäätyi kiinni', v: [{ t: 'Tiivisteet jäätyivät karmiin, eikä ovi avaudu. Sulata tiivisteet.', tee: 'nappi', n: 'Sulata tiivisteet', s: 6 }] },
  ilmajaa: { k: 'bm', kylma: 1, t: 'Paineilmalinja jäätyi', jarru: .6, vmax: 30, pahenee: .7, v: [{ t: 'Linjaan jäätynyt vesi heikentää jarruja. Pysähdy turvalliseen paikkaan.', tee: 'seis' }, { t: 'Sulata linja ilmankuivaimen lämmityksellä.', tee: 'nappi', n: 'Lämmitä ilmankuivain', s: 9 }] },
  jarrujaa: { k: 'brm', kylma: 1, t: 'Jarrut jäätyivät kiinni', teho: 0, v: [{ t: 'Jarrupalat jäätyivät kiinni seistessä. Lämmitä jarrut irti.', tee: 'nappi', n: 'Lämmitä jarrut', s: 7 }] },
  hyytyma: { k: 'b', kylma: 1, t: 'Diesel hyytyi pakkasessa', teho: .4, pahenee: .4, v: [{ t: 'Polttoainesuodatin tukkeutuu. Kytke suodattimen lämmitys.', tee: 'nappi', n: 'Lämmitä suodatin', s: 2, vapaa: 1 }, { t: 'Suodatin lämpenee. Aja rauhallisesti, kunnes teho palaa.', tee: 'aja', m: 380 }] },
  letku: { k: 'b', kylma: 1, t: 'Jäähdytysletku halkesi', teho: .5, pahenee: .3, hoyry: .8, v: [{ t: 'Pakkasen haurastama letku vuotaa. Pysähdy turvalliseen paikkaan.', tee: 'seis' }, { t: 'Kutsu huoltoauto vaihtamaan letku.', tee: 'nappi', n: 'Kutsu huolto', s: 3, huolto: 180 }] },
  akku: { k: 'b', kylma: 1, t: 'Ajoakku on liian kylmä', teho: .5, v: [{ t: 'Akku rajoittaa tehoa. Kytke akun lämmitys.', tee: 'nappi', n: 'Lämmitä akku', s: 2, vapaa: 1 }, { t: 'Akku lämpenee. Aja rauhallisesti.', tee: 'odota', s: 25 }] },
  lankajaa: { k: 'r', kylma: 1, t: 'Ajolanka on jäässä', teho: .35, v: [{ t: 'Virroitin kipinöi ja vaunu saa huonosti virtaa. Ilmoita liikenteenohjaukseen.', tee: 'nappi', n: 'Ilmoita jäästä', s: 2, vapaa: 1 }, { t: 'Aja hiljaa eteenpäin, virroitin kuorii jään langasta.', tee: 'aja', m: 320 }] },
  virtajaa: { k: 'm', kylma: 1, t: 'Virtakisko on jäässä', teho: .4, v: [{ t: 'Juna saa huonosti virtaa. Ilmoita metrovalvomoon.', tee: 'nappi', n: 'Ilmoita jäästä', s: 2, vapaa: 1 }, { t: 'Aja eteenpäin, virroittimet kuorivat jään kiskosta.', tee: 'aja', m: 600 }] },
  kiskorikko: { k: 'rm', kylma: 1, t: 'Kisko katkesi pakkasessa', vmax: 20, v: [{ t: 'Kiskossa on rako. Ilmoita kiskorikosta.', tee: 'nappi', n: 'Ilmoita kiskorikosta', s: 2, vapaa: 1 }, { t: 'Aja enintään 20 km/h, kunnes olet ohittanut vaurion.', tee: 'aja', m: 90 }] },
  lammitin: { k: 'brm', kylma: 1, t: 'Matkustamon lämmitys hajosi', v: [{ t: 'Lämmitys sammui, ja matkustamo kylmenee. Käynnistä lämmitin uudelleen.', tee: 'nappi', n: 'Käynnistä lämmitin', s: 5, vapaa: 1 }] },
  hiekkajaa: { k: 'r', kylma: 1, t: 'Hiekoitusputket jäätyivät', v: [{ t: 'Hiekoitus ei toimi. Lämmitä hiekkaputket.', tee: 'nappi', n: 'Lämmitä putket', s: 6, vapaa: 1 }] },
  jumi: { k: 'rm', t: 'Jarrut eivät irtoa', teho: .12, hidaste: .5, v: [{ t: 'Yhden telin jarrut laahaavat. Pysähdy.', tee: 'seis' }, { t: 'Vapauta jarrut.', tee: 'nappi', n: 'Vapauta jarrut', s: 5 }] }
};
let Q = null, X = null;
export const auki = () => !!Q?.kay, nyt = () => Q?.kay ? VIAT[Q.kay.n].t : '', tila = () => Q;
export function alku(x) { X = x; Q = { t: 0, seur: vali(1), kay: null, ollut: [], jaa: {}, oviT: 0, huu: 0, vir: 0, virT: 0, hoy: 0, ed: '' }; $('vika').hidden = true; }
export const lopeta = () => { $('vika').hidden = true; if (Q) { Q.kay = null; Q.huu = Q.hoy = Q.vir = Q.virT = 0; } };
const vali = eka => (X.as.viat > 1 ? R(45, 100) : eka ? R(80, 230) : R(190, 380));
const V = () => Q?.kay ? VIAT[Q.kay.n] : null;
// vaikutukset
export const teho = () => { const v = V(), p = Q?.jaa.teho ?? 1; if (!v) return p; return (v.teho ?? 1) * p * (Q.kay.paha && v.pahenee && !v.jarru ? v.pahenee : 1); };
export const jarru = () => { const v = V(); return v ? (v.jarru ?? 1) * (Q.kay.paha && v.jarru && v.pahenee ? v.pahenee : 1) : 1; };
export const vmax = () => { const v = V(); return !v?.vmax || !(v.rengas || Q.kay.n === 'kulku') ? 99 : (Q.kay.n === 'kulku' && Q.kay.i === 0 ? 10 : v.vmax + 3) / 3.6; };
export const raja = () => V()?.vmax || null, hidaste = () => V()?.hidaste || 0, virta = () => V()?.virta ?? 1, pimeaMitt = () => !!V()?.mitt, rengas = () => !!V()?.rengas, pyyhinJumissa = () => !!V()?.pyyhin, huuru = () => Q?.huu || 0, hoyry = () => Q?.hoy || 0, virroitin = () => Q?.vir || 0;
// ovien sulkeminen: jumi alkaa vasta, kun kuljettaja sulkee ovia
export function oviJumi() { if (!Q || !X) return false; if (Q.kay) return !!V().ovi; if (!Q.oviT) return false; Q.oviT = 0; kaynnista('ovi'); return true; }

export const oviVika = () => !!Q?.kay && !!V().ovi;
export function kaynnista(n) {
  const v = VIAT[n], P = X.P(); if (!v || !Q) return false; Q.kay = { n, i: 0, t: 0, p: 0, ajo: 0, seisT: 0, s0: P.s, pysI: P.palveltu === P.i ? P.i + 1 : P.i }; Q.ollut.push(n); P.lok.vikoja = (P.lok.vikoja || 0) + 1; if (v.poltin) { Q.kay.puoli = Math.random() < .5 ? -1 : 1; X.VAU.poltin(Q.kay.puoli); }
  if (v.laske) Q.virT = .25; const Ä = X.Ä; for (let i = 0; i < 3; i++) Ä.piippi?.(988, .13, .1, 'square', i * .2); if (n === 'rengas') { Ä.aito?.('pelti1', .8, .6); X.tarina(); } if (v.virta === 0) Ä.kumu?.(.4, .6);
  X.toast('Vika: ' + v.t); piirra(true); X.sano?.('vika'); return true;
}
function vaihe() { const v = V(); return v.v[Q.kay.i]; }
export function paina() { // painike tai F
  if (!Q?.kay) return; const s = vaihe(), P = X.P(); if (s.tee !== 'nappi' || Q.kay.ajo) return; if (!s.vapaa && Math.abs(P.v) > .25) { X.toast('Pysähdy ensin'); return; } Q.kay.ajo = 1; Q.kay.p = 0; X.Ä.kumu?.(.18, 1.4); X.Ä.vilkku?.(1); if (s.a === 'alas') Q.virT = 1; if (s.a === 'ylos') Q.virT = 0; piirra(true);
}
function seuraava() {
  const v = V(), k = Q.kay; if (vaihe().huolto) X.huolto(vaihe().huolto, true); k.i++; k.p = k.ajo = k.seisT = k.vt = 0; k.s0 = X.P().s; if (k.i < v.v.length) { X.Ä.piippi?.(1175, .1, .07); piirra(true); return; }
  const P = X.P(), hyva = !k.paha; P.lok.vikaok = (P.lok.vikaok || 0) + 1; Object.assign(Q.jaa, v.jaa || {}); if (v.poltin) X.VAU.poltin(0); Q.kay = null; $('vika').hidden = true; Q.seur = vali(); Q.virT = 0; X.Ä.piippi?.(1047, .12, .1); X.Ä.piippi?.(1568, .2, .1, 'sine', .13);
  X.pist(v.valmis || 'Vika hoidettu: ' + v.t.toLowerCase(), hyva ? 120 : 40, hyva ? 3 : 0); if (v.ovi) X.toast('Ovet toimivat taas, sulje ne');
}
function sopii(P, c) {
  const l = X.metro ? 'm' : X.ratikka ? 'r' : 'b', yo = c.yo > .3 || c.tunneli, o = Object.keys(VIAT).filter(n => { const v = VIAT[n]; if (v.kylma || !v.k.includes(l) || Q.ollut.slice(-4).includes(n)) return false; if (v.pimea && !yo) return false; if (v.sataa && !(c.saa === 'sade' || c.saa === 'lumi')) return false; if (v.kostea && !['sade', 'lumi', 'kostea', 'sumu', 'syksy', 'talvi'].includes(c.saa)) return false; if (n === 'moottori' && Q.jaa.teho) return false; if (n === 'katko' && c.silta) return false; if (n === 'kuuma' && c.pakkanen) return false; return true; });
  return o.length ? arvo(o) : null;
}
export function askel(dt, P, c) { // c: saa, yo, kunto, tunneli, esto
  if (!Q || P.valmis) return; Q.t += dt; const k = Q.kay, v = V();
  // näkyvät jälkivaikutukset
  const huT = v?.huuru ? (k.i > 0 ? Math.max(0, 1 - k.p / v.v[1].s * 1.3) : Math.min(1, k.t / 14)) : 0; Q.huu += (huT - Q.huu) * Math.min(1, dt * 1.5); const ho = v?.hoyry ? (k.i > 0 && k.ajo ? v.hoyry * (1 - k.p / v.v[1].s) : v.hoyry) : 0; Q.hoy += (ho - Q.hoy) * Math.min(1, dt * 1.2); Q.vir += Math.max(-dt * .4, Math.min(dt * .45, Q.virT - Q.vir));
  if (!k) { if (!X.as.viat || c.esto) return; Q.seur -= dt * (c.kunto < 70 ? 1.8 : 1) * (c.pakkanen ? .55 : 1); if (Q.seur <= 0) { const jalj = X.W().stopObj[P.b].s - P.s, vap = X.W().stopObj[P.i].s - P.s; if (P.v > 2.5 && !P.ovi && !P.suist && jalj > 450 && vap > 90) { const n = sopii(P, c); if (n === 'ovi') { Q.oviT = 1; Q.seur = 1e9; Q.ollut.push('ovi_'); } else if (n) kaynnista(n); else Q.seur = 30; } else Q.seur = 3; } if (Q.oviT && Q.seur > 1e8) Q.seur = 1e9; return; }
  k.t += dt; k.vt = (k.vt || 0) + dt; const s = vaihe(), va = Math.abs(P.v); if (va < .3) P.armo = (P.armo || 0) + dt;
  if (s.tee === 'seis') { k.seisT = va < .12 ? k.seisT + dt : 0; if (k.seisT > .5) seuraava(); }
  else if (s.tee === 'nappi') { if (k.ajo) { if (!s.vapaa && va > .4) { k.ajo = 0; k.p = 0; X.toast('Toimenpide keskeytyi, pysähdy ja yritä uudelleen'); piirra(true); } else { k.p += dt; if (k.p >= s.s) seuraava(); } } }
  else if (s.tee === 'odota') { k.p += dt; if (k.p >= s.s) seuraava(); }
  else if (s.tee === 'aja') { k.p = P.s - k.s0; if (k.p >= s.m) seuraava(); }
  else if (s.tee === 'pysakki') { if (va < .12) { k.seisT += dt; if (k.seisT > .6) seuraava(); } else k.seisT = 0; }
  if (Q.kay && !k.paha && k.vt > (s.tee === 'pysakki' || s.tee === 'aja' ? 420 : 70)) { k.paha = 1; X.pist('Vika jäi hoitamatta: ' + v.t.toLowerCase(), -80, -5); }
  if (Q.kay && (Q.ptT = (Q.ptT || 0) - dt) <= 0) { Q.ptT = .1; piirra(); }
}
function piirra(kaikki) {
  const e = $('vika'); if (!Q?.kay) { e.hidden = true; return; } const v = V(), s = vaihe(), k = Q.kay, u = s.tee === 'nappi' || s.tee === 'odota' ? (k.p / s.s) : s.tee === 'aja' ? k.p / s.m : 0;
  if (kaikki) { e.hidden = false; $('vikat').textContent = v.t; $('vikao').textContent = s.t; const b = $('vikab'); b.hidden = s.tee !== 'nappi'; $('vikan').textContent = s.n || ''; $('vikas').replaceChildren(...(v.v.length > 1 ? v.v.map((_, i) => { const q = document.createElement('i'); q.className = i < k.i ? 'ok' : i === k.i ? 'nyt' : ''; return q; }) : [])); }
  const b = $('vikab'); b.disabled = !!k.ajo; b.classList.toggle('ajossa', !!k.ajo); $('vikap').hidden = !(k.ajo || s.tee === 'odota' || s.tee === 'aja'); $('vikaq').style.width = Math.max(0, Math.min(1, u)) * 100 + '%';
}
export const vihje = P => { if (!Q?.kay) return ''; const s = vaihe(); if (s.tee === 'seis' || s.tee === 'pysakki' && Math.abs(P.v) > 8.6) return s.tee === 'seis' ? 'Vika: pysäytä ajoneuvo' : 'Jarruvika: hiljennä 30 km/h nopeuteen'; if (s.tee === 'nappi' && !Q.kay.ajo && (s.vapaa || Math.abs(P.v) < .25)) return s.n + ' (F)'; return ''; };
export const vaatiiSeis = () => { if (!Q?.kay) return false; const s = vaihe(); return s.tee === 'seis' || s.tee === 'nappi' && !s.vapaa; };
