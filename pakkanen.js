// Pakkasen fysiikka: kylmä rasittaa ajoneuvon osia, ja osa pettää, kun rasitus täyttyy. Ajotapa, lämmitys ja seisominen ratkaisevat.
// Osat (0 = kunnossa, 1 = pettää): ov ovien jää, pa paineilman kosteus, ja jarrujen jäätyminen seistessä, ve dieselin jähmettyminen, ak kylmä ajoakku,
// le jäähdytysletku, la ajolangan jää, vk virtakiskon jää, hi hiekkaputket, lm matkustamon lämmitin
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), R = (a, b) => a + Math.random() * (b - a);
const OSAT = { ov: ['ovijaa', 'Ovien jää'], pa: ['ilmajaa', 'Paineilman jää'], ja: ['jarrujaa', 'Jarrujen jää'], ve: ['hyytyma', 'Diesel hyytyy'], ak: ['akku', 'Kylmä ajoakku'], le: ['letku', 'Letkun rasitus'], la: ['lankajaa', 'Ajolangan jää'], vk: ['virtajaa', 'Virtakiskon jää'], hi: ['hiekkajaa', 'Hiekkaputket'], lo: ['lovipyora', 'Pyörien kuluma'], lm: ['lammitin', 'Lämmitin'] };
const KENELLA = { diesel: ['ov', 'pa', 'ja', 've', 'le', 'lm'], sahko: ['ov', 'pa', 'ja', 'ak', 'lm'], ratikka: ['ov', 'ja', 'la', 'hi', 'lm', 'lo'], metro: ['ov', 'pa', 'ja', 'vk', 'lm', 'lo'] };
let X = null, Q = null;
export function alku(x) { // x: P, laji, viat(), ilma(), lumi(), sade(), ulkona(s), len, VIAT, toast, isku
  X = x; const T = x.ilma().ulko, U = x.ilma().saa ?? T; Q = { o: {}, raja: {}, L: KENELLA[x.laji], T, tk: x.laji === 'diesel' ? 35 : T + 16, tl: T, ti: 0, tauko: 60, rikki: [], varo: 0, seis: 0, ovi: 0, od: x.laji === 'metro' && T > 5 ? 9 : T, co: x.laji === 'metro' && T > 5 ? .55 : 0, vaihde: [], lu: 0, vm: 0, lov: 0 };
  for (const n of Q.L) { Q.o[n] = 0; Q.raja[n] = R(.85, 1.15); }
  // kisko kutistuu pakkasessa: jännitys kasvaa 2,5 MPa jokaista astetta kohti, kun kisko on hitsattu kiinni +17 asteessa
  Q.jann = Math.max(0, 2.52 * (17 - U)); if (x.kiskoilla && x.viat() && U < -3) { const p = x.P(), a = p.s + 700, b = x.loppu() - 500, m = cl((Q.jann - 45) / 60, 0, 1) * .55 * x.viat(); if (b > a && Math.random() < m) for (let i = 0; i < 30; i++) { const s = R(a, b); if (x.ulkona(s)) { Q.rikki.push({ s }); break; } } }
  // metron vaihteet ulko-osuudella: jää pakkautuu niihin varsinkin kovassa pakkasessa ja lumessa
  if (x.laji === 'metro' && x.viat() && U < -3) for (const s of x.vaihteet()) if (Math.random() < (.12 + .3 * cl(-U / 24, 0, 1) + .15 * x.lumi()) * x.viat()) { Q.vaihde.push({ s }); break; }
}
// yön ulkona seissyt ajoneuvo ennen vuoroa, tauolla jäähtynyt ajoneuvo ja esilämmitys ennen lähtöä
export function kylmaksi() { if (!Q) return; const c = cl(-Q.T / 24, 0, 1), o = Q.o; Q.tk = Q.T + (X.laji === 'diesel' ? 10 : 4); Q.ti = .35 + .4 * c; o.ov = .28 + .3 * c; if (o.pa !== undefined) o.pa = .3 + .3 * c; if (o.hi !== undefined) o.hi = .3 + .3 * c; o.ja = .25 * c; if (o.ve !== undefined) o.ve = .35 * c; if (o.ak !== undefined) o.ak = .4 * c; X.ILMA.aseta(cl(Q.T + 14, 2, 12)); }
export function tauolta() { if (!Q) return; const c = cl(-Q.T / 24, 0, 1); Q.ti = .3 + .45 * c; Q.o.ov = .2 + .25 * c; if (Q.o.pa !== undefined) Q.o.pa = .3 * c; }
export function esilammita() { if (!Q) return; const o = Q.o; Q.tk = X.laji === 'diesel' ? 70 : Math.max(18, Q.T + 34); o.ja = 0; for (const n of ['ve', 'ak', 'le']) if (o[n] !== undefined) o[n] = 0; for (const n of ['pa', 'hi']) if (o[n] !== undefined) o[n] *= .7; }
export const lopeta = () => { Q = null; };
export const tila = () => Q;
const vika = n => X.VIAT.tila()?.kay?.n === n;
// vaikutukset ajoon jo ennen kuin mikään on rikki
export const jarru = () => Q ? 1 - .22 * cl(Q.o.pa || 0, 0, 1) - (X.laji === 'ratikka' ? .08 * cl(-Q.T / 24, 0, 1) : 0) : 1;
export const teho = () => !Q ? 1 : (Q.o.ak !== undefined ? cl(.8 + Q.tk * .012, .6, 1) : 1) * (1 - .3 * cl(Q.o.ve || 0, 0, 1)) * (1 - .3 * cl(Q.o.la ?? Q.o.vk ?? 0, 0, 1));
export const vastus = () => Q ? 1 + (X.kiskoilla ? .02 : .012) * cl(10 - Q.tl, 0, 40) : 1; // jäykkä laakerirasva, kylmät renkaat
export const ovinopeus = () => Q ? (Q.ti > .3 && X.P().oviA < .3 ? 1 - .6 * cl(Q.ti, 0, 1) : 1) * (1 - .55 * cl(Q.o.ov, 0, 1) - .15 * cl(Q.o.pa || 0, 0, 1)) : 1;
export const hiekkaPoikki = () => !!Q && vika('hiekkajaa');
export const lammitinRikki = () => !!Q && vika('lammitin');
const laukea = n => { Q.o[n] = 0; Q.raja[n] = R(.85, 1.15); Q.tauko = X.viat() > 1 ? 50 : 120; const p = X.P(); p.lok.pakk = (p.lok.pakk || 0) + 1; return X.VIAT.kaynnista(n === 'ov' && X.laji === 'metro' ? 'metroovi' : OSAT[n][0]); };
const taynna = n => Q && X.viat() && Q.o[n] >= Q.raja[n] && !X.VIAT.auki();
// kuljettaja sulkee ovia: paksu jää kynnyksellä pitää oven auki
export function oviJumi() { return taynna('ov') ? laukea('ov') : false; }
// pitkään kiinni olleen oven tiivisteet jäätyvät karmiin: ovi ei avaudu ennen sulatusta
export function oviKiinni() { if (!Q) return false; if (vika('ovikiinni')) return true; if (Q.ti < 1 || !X.viat() || X.VIAT.auki()) return false; Q.ti = .1; Q.tauko = 90; const p = X.P(); p.lok.pakk = (p.lok.pakk || 0) + 1; X.VIAT.kaynnista('ovikiinni'); return true; }
export function askel(dt, vapaa) { // vapaa: tilanne sopii vialle (ei pysäkin vieressä eikä muuta tapahtumaa)
  if (!Q) return; const p = X.P(), I = X.ilma(), o = Q.o, T = Q.T = I.ulko, c = cl(-T / 24, 0, 1.2), va = Math.abs(p.v), lu = X.lumi(), sa = X.sade(), auki = p.oviA > .3, k = X.viat() > 1 ? 1.7 : 1, ulk = X.ulkona(p.s), lis = {}; Q.tauko -= dt; const li = X.lisa();
  Q.ti = p.oviA > .5 || T >= 1 ? Math.max(0, Q.ti - dt / (T >= 1 ? 60 : 1.5)) : Math.min(X.viat() ? 1.05 : .6, Q.ti + c * k * dt / (li ? 420 : 280));
  const kohde = X.laji === 'diesel' ? 85 : T + (li ? 34 : 16) + p.kp * 22; Q.tk += (kohde - Q.tk) * dt / (li ? .5 : 1) / (X.laji === 'diesel' ? (va > 1 ? 210 : 420) : 260); Q.tl += (T + Math.min(24, va * 2.4) - Q.tl) * dt / 240;
  // ovet: pakkasilma ja lumi jäätyvät kynnykseen, lämmin matkustamo sulattaa
  lis.ov = auki ? c * (1 + .3 * lu) / 75 : 0; if (!auki && I.T > 16) lis.ov -= (I.T - 16) / 4 / 260 * (1 - .7 * Math.min(1, c));
  // metro: lämpimän tunnelin kosteus tiivistyy kylmiin ovimekanismeihin ja jäätyy, kun juna ajaa pakkaseen
  if (X.laji === 'metro') { Q.od += (T - Q.od) * dt / 110; if (T > 4) Q.co = Math.min(1, Q.co + dt * Math.max(0, 9 - Q.od) / 1300); else if (T < -2 && Q.co > 0) { const d = Math.min(Q.co, dt * (.3 + c) / 34); Q.co -= d; o.ov = Math.min(1.2, o.ov + d * .5 * k); Q.ti = Math.min(1, Q.ti + d * .3); if (!Q.coT && d > 0 && Q.co > .2) { Q.coT = 1; X.toast('Tunnelin kosteus jäätyy ovimekanismeihin'); } } if (T > 4) Q.coT = 0; }
  // liukkaat kiskot: pitkä lukkojarrutus kuluttaa pyörään loven, ennakoiva jarrutus palkitaan
  if (o.lo !== undefined) { const lukko = p.luisto > .5 && p.jp > .84 && va > 2.5; lis.lo = lukko ? 1 / (X.laji === 'metro' ? 32 : 60) : -1 / 1500; if (va > 9) Q.vm = Math.max(Q.vm, va); if (Q.vm && p.luisto > .5 && p.jp > .3) Q.lu += dt; if (Q.vm && va > 9 && p.kp > .3) Q.lu = 0; if (Q.vm && va < .1) { if (X.laji === 'metro' && ulk && T < 0 && Q.lu < 2.5 && !p.robo && X.pito() < .2) X.pist('Ennakoit liukkaan jarrutuksen', 30, 1); Q.vm = Q.lu = 0; }
    if (X.VIAT.tila()?.jaa.lovi && va > 1.5 && (Q.lov -= dt * va) <= 0) { Q.lov = 2.7; X.koputa(va); } }
  // paineilma: kova jarrutus ja ovet kuluttavat ilmaa, ja sen kosteus jäätyy linjaan
  if (o.pa !== undefined) { lis.pa = c / 420 + (p.jp > .6 && va > .5 ? c / 90 : 0) - (va > 6 ? 1 / 500 : 0) - (ulk ? 0 : 1 / 120); if (auki && !Q.ovi) o.pa += .03 * c * k; }
  // jarrut: kostea levy jäätyy palaan kiinni, kun ajoneuvo seisoo. Liikkeelle lähtö irrottaa ohuen jään
  if (va < .1) lis.ja = ulk ? c * (.55 + .45 * Math.max(lu, sa)) / 62 : 0;
  if (o.ve !== undefined) lis.ve = Math.max(0, -8 - T) / 16 / 400 - (va > 4 && p.kp > .12 && p.kp < .8 ? 1 / 420 : 0);
  if (o.ak !== undefined) lis.ak = p.kp > .7 ? c / 32 : -1 / 300;
  if (o.le !== undefined) lis.le = p.kp > .85 && Q.tk < 72 ? c / 42 : -1 / 600;
  if (o.la !== undefined) lis.la = T < 1 && sa > .1 ? sa / 75 : T < 1 && T > -9 && lu > .1 ? lu / 270 : T < -9 ? c / 650 : -1 / 400;
  if (o.vk !== undefined) lis.vk = !ulk ? -1 / 60 : T < 1 && lu > .1 ? lu / 240 : T < -4 ? c / 460 : -1 / 300;
  if (o.hi !== undefined) lis.hi = p.hiekka > 0 ? -1 / 40 : c / 620 + (lu > .1 && T < 0 ? 1 / 900 : 0);
  if (li) { if (lis.ja) lis.ja *= .5; if (lis.pa) lis.pa -= 1 / 450; if (lis.ve) lis.ve -= 1 / 500; if (lis.ak) lis.ak *= lis.ak > 0 ? .6 : 1; if (lis.hi > 0) lis.hi *= .5; } // lisälämmitin pitää ilmankuivaimen, polttoaineen ja akun lämpimänä
  lis.lm = T < -6 && I.taso > 4 ? c / (I.taso > 5 ? 560 : 1000) : -1 / 300;
  const katto = X.viat() ? 1.3 : .5; for (const n of Q.L) if (lis[n]) o[n] = T >= 1 && lis[n] > 0 && n !== 'lo' ? o[n] : cl(o[n] + lis[n] * dt * (lis[n] > 0 ? k : 1), 0, katto); if (T > 1) for (const n of Q.L) if (n !== 'lo') o[n] = Math.max(0, o[n] - dt / 90); Q.ovi = auki;
  // liikkeellelähtö: ohut jää napsahtaa irti, paksu jää pitää jarrut kiinni
  if (va < .1 && p.kp > .2 && !p.ovi && p.oviA < .05 && o.ja > .3) { if (taynna('ja') && !p.auto) laukea('ja'); else { if (o.ja > .45) { X.toast('Jäätyneet jarrut irtosivat'); X.nyki(o.ja); } o.ja = 0; } } else if (va > 2) o.ja = 0;
  // kiskorikko: valvomo varoittaa, ja ylitys kovaa vahingoittaa pyöriä
  for (const r of Q.rikki) { if (r.ohi) continue; const d = r.s - p.s; if (!r.varo && d < 300 && d > 0) { r.varo = 1; X.toast('Kisko on katkennut pakkasessa edessä, hiljennä alle 20 km/h'); X.piip(); } if (d <= 0) { r.ohi = 1; X.isku(va); if (!X.VIAT.auki()) { p.lok.pakk = (p.lok.pakk || 0) + 1; Q.tauko = 120; X.VIAT.kaynnista('kiskorikko'); } } }
  for (const r of Q.vaihde) if (!r.ohi && r.s - p.s < 420) { r.ohi = 1; if (r.s - p.s > 120 && va > 4 && !X.VIAT.auki() && !p.ovi) { p.lok.pakk = (p.lok.pakk || 0) + 1; Q.tauko = 120; X.VIAT.kaynnista('vaihdejaa'); } }
  if (vapaa && Q.tauko <= 0 && !X.VIAT.auki() && X.viat() && T < 1) for (const n of Q.L) if (n !== 'ov' && n !== 'ja' && o[n] >= Q.raja[n]) { laukea(n); break; }
  if (vika('hiekkajaa')) p.hiekka = 0; if ((vika('lankajaa') || (o.la || 0) > .5) && va > 2 && p.kp > .2 && Math.random() < dt * 2.2) X.kipina();
}
export const pahin = () => { if (!Q || Q.T >= 1) return null; let n = null, m = .2; for (const i of Q.L) if (Q.o[i] / Q.raja[i] > m) { m = Q.o[i] / Q.raja[i]; n = i; } return n && { n, t: OSAT[n][1], k: Math.min(1, m) }; };
export function edessa() { if (!Q) return ''; const p = X.P(); for (const r of Q.rikki) if (r.varo && !r.ohi && Math.abs(p.v) > 6) return 'Kisko poikki edessä, hiljennä alle 20 km/h'; return ''; }
export function vihje() {
  const e = edessa(); if (e) return e; const q = pahin(); if (!q || q.k < .7 || !X.viat() || X.VIAT.auki()) return ''; const p = X.P(), t = X.ilma().taso;
  if (q.n === 'ov') return X.ilma().T < 18 && t < 6 ? 'Ovet jäätyvät, lisää lämmitystä (U)' : p.ovi && !p.jono?.length ? 'Ovet jäätyvät, sulje ovet' : '';
  if (q.n === 'pa') return p.v > 3 ? 'Paineilma jäätyy, jarruta pehmeästi' : ''; if (q.n === 'ja') return p.v < .1 && !p.jono?.length ? 'Jarrut jäätyvät, älä seiso turhaan' : ''; if (q.n === 've') return p.v > 3 ? 'Diesel jähmettyy, aja tasaisella kaasulla' : '';
  if (q.n === 'lo') return p.v > 3 && p.jp > .6 ? 'Pyörät lukkiutuvat, hellitä jarrua hetkeksi' : ''; if (q.n === 'vk') return p.kp > .7 && p.v > 3 ? 'Virtakisko jäätyy, kiihdytä rauhallisemmin' : ''; if (q.n === 'ak') return p.kp > .7 ? 'Ajoakku on kylmä, kiihdytä kevyemmin' : ''; if (q.n === 'le') return p.kp > .8 ? 'Moottori on kylmä, vältä täyttä kaasua' : ''; if (q.n === 'hi') return p.v > 3 ? 'Hiekkaputket jäätyvät, hiekoita hetki (B)' : ''; return '';
}
