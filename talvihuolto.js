// Talvihuolto: kuljettaja valmistelee ajoneuvon pakkaseen ennen vuoroa ja pitää sen kunnossa matkalla.
// Esilämmitys ja lisälämmitin, paineet ja ilmankuivain, ovien herkistely sekä lumen ja jään poisto kynnyksiltä
const $ = i => document.getElementById(i);
let X = null, Q = null, edT = '';
const P = () => X.P(), o = () => X.PAKK.tila()?.o || {}, seis = () => Math.abs(P().v) < .1, lahdossa = () => Q.alku && P().i === P().a && P().s - Q.s0 < 3;
export function alku(x) { X = x; Q = { alku: x.aloitus && x.kylma(), s0: P().s, tehty: {}, kay: null, lammin: false, esi: false, mitattu: false, armo: 0, T: 0 }; edT = ''; if (Q.alku) X.PAKK.kylmaksi(); else if (x.tauolta && x.kylma()) X.PAKK.tauolta(); $('btalvi').hidden = !kaytossa(); auki(Q.alku); }
export const lopeta = () => { Q = null; $('talvi').hidden = true; $('btalvi').hidden = true; };
const kaytossa = () => !!Q && X.kylma();
export const lisalammitin = () => !!Q?.lammin;
export const onAuki = () => !!Q && !$('talvi').hidden;
export const herk = () => !!Q?.kay && Q.kay.n === 'ovet' && Q.kay.t % 3.2 < 1.7; // ovet auki ja kiinni kahdesti
export function auki(v) { if (!Q) return; if (!kaytossa()) v = false; const e = $('talvi'); e.hidden = !(v ?? e.hidden); $('btalvi').setAttribute('aria-pressed', !e.hidden); if (!e.hidden) { X.suljeMuut(); const k = $('pys')?.closest('section, .kortti'), h = $('hud'); e.style.top = k && !matchMedia('(orientation:landscape) and (max-height:520px)').matches ? Math.round(k.getBoundingClientRect().bottom - h.getBoundingClientRect().top + 10) + 'px' : ''; } piirra(true); }
const KESTO = { ilma: 4, kosteus: 5, hiekka: 5, ovet: 6.4, kynnys: 5 };
// rivi: nimi, tila, napin teksti ja toimenpide. Ilman nappia kohta on kunnossa
function rivit() {
  const a = o(), L = [], el = Q.kay?.n, pys = !seis() ? 'Pysähdy ensin' : '';
  L.push(lahdossa() && !Q.esi ? { n: 'esi', t: 'Esilämmitys', s: 'Moottori ' + aste(X.PAKK.tila()?.tk) + ', matkustamo ' + aste(X.ILMA.tila()?.T), b: 'Lämmitä 30 min' } : { n: 'lisa', t: 'Lisälämmitin', s: Q.lammin ? 'Päällä, lämmittää moottoria ja matkustamoa' : 'Pois päältä', b: Q.lammin ? 'Sammuta' : 'Käynnistä', ok: Q.lammin });
  if (a.pa !== undefined) { const bar = (8.6 - 3.4 * Math.min(1, a.pa)).toFixed(1).replace('.', ','), marka = a.pa > .22; L.push({ n: Q.mitattu && marka ? 'kosteus' : 'ilma', t: 'Paineet ja ilmankuivain', s: el === 'ilma' ? 'Mitataan paineita' : el === 'kosteus' ? 'Poistetaan vettä säiliöistä' : !Q.mitattu ? 'Tarkistamatta' : marka ? bar + ' bar, linjassa on kosteutta' : bar + ' bar, kuivain toimii', b: !Q.mitattu ? 'Tarkista' : marka ? 'Poista kosteus' : '', ok: Q.mitattu && !marka, e: pys }); }
  if (a.hi !== undefined) L.push({ n: 'hiekka', t: 'Jarrut ja hiekoitus', s: el === 'hiekka' ? 'Lämmitetään jarruja ja hiekkaputkia' : a.hi > .15 || a.ja > .15 ? 'Putkissa tai jarruissa on jäätä' : 'Kunnossa', b: a.hi > .15 || a.ja > .15 ? 'Lämmitä' : '', ok: !(a.hi > .15 || a.ja > .15), e: pys });
  const ti = X.PAKK.tila()?.ti || 0; L.push({ n: 'ovet', t: 'Ovien herkistely', s: el === 'ovet' ? 'Ovet avautuvat ja sulkeutuvat' : ti > .2 ? 'Tiivisteet ovat jäykät' : 'Ovet liikkuvat herkästi', b: ti > .2 ? 'Avaa ja sulje' : '', ok: ti <= .2, e: pys || (P().ovi || !Q.kay && P().oviA > .05 ? 'Sulje ovet ensin' : '') });
  L.push({ n: 'kynnys', t: X.laji === 'metro' ? 'Ovimekanismit' : 'Ovien kynnykset', s: el === 'kynnys' ? 'Puhdistetaan kynnyksiä' : a.ov > .15 ? (X.laji === 'metro' ? 'Kosteutta ja jäätä ovissa' : 'Lunta ja jäätä kynnyksillä') : 'Puhtaat', b: a.ov > .15 ? 'Poista jää' : '', ok: !(a.ov > .15), e: pys });
  return L;
}
const aste = t => String(Math.round(t ?? 0)).replace('-', '−') + '°';
function tee(n) {
  if (!Q || Q.kay) return; const r = rivit().find(r => r.n === n); if (!r?.b) return; if (r.e) { X.toast(r.e); return; } X.naps();
  if (n === 'lisa') { Q.lammin = !Q.lammin; X.toast(Q.lammin ? 'Lisälämmitin käynnistyi' : 'Lisälämmitin sammui'); if (Q.lammin) { X.Ä.kumu?.(.16, 1.7); X.Ä.suhina?.(1.6, 420, .1, .2, 900); } return piirra(true); }
  if (n === 'esi') { const q = Q; q.kay = { n, t: 0 }; X.musta(() => { if (Q !== q) return; Q.kay = null; Q.esi = Q.lammin = true; X.PAKK.esilammita(); X.ILMA.aseta(20, true); X.LASI(); valmis('esi', 'Lisälämmitin kävi 30 minuuttia ennen lähtöä'); }); return piirra(true); }
  Q.kay = { n, t: 0 }; if (n === 'ilma' || n === 'kosteus') X.Ä.aito?.('paine', .4) || X.Ä.suhina?.(1.2, 1800, .16); if (n === 'kynnys') Q.raap = 0; piirra(true);
}
function valmis(n, t) { const eka = !Q.tehty[n]; Q.tehty[n] = 1; if (lahdossa() && eka) X.pist(t, 15, 1); else X.toast(t); Q.kay = null; piirra(true); if (lahdossa() && !Q.palk && Q.lammin && rivit().every(r => r.ok)) { Q.palk = 1; P().lok.talvi = 1; X.pist((X.laji === 'metro' ? 'Juna' : X.laji === 'ratikka' ? 'Vaunu' : 'Bussi') + ' on valmis pakkaseen', 60, 3); setTimeout(() => { if (Q?.palk && lahdossa()) auki(false); }, window.__testi ? 0 : 1800); } }
export function askel(dt) {
  if (!Q) return; const p = P(), k = Q.kay; const on = kaytossa(); if ($('btalvi').hidden === on) { $('btalvi').hidden = !on; if (!on) auki(false); } if (Q.alku && !lahdossa()) { Q.alku = false; if (onAuki()) auki(false); }
  if (Q.alku && onAuki() && Q.armo < 120) { Q.armo += dt; p.armo = (p.armo || 0) + dt; } // valmistelu ei näy myöhästymisenä
  if (k && k.n !== 'esi') { k.t += dt; if (!seis()) { Q.kay = null; X.toast('Toimenpide keskeytyi'); return piirra(true); } const a = o();
    if (k.n === 'ovet') { const h = herk(); if (h !== k.h) { k.h = h; X.ovi(h); } } if (k.n === 'kynnys' && k.t > Q.raap) { Q.raap = k.t + .55; X.Ä.suhina?.(.3, 1500 + Math.random() * 900, .14, 0, 600); } if (k.n === 'kynnys') a.ov = Math.max(0, a.ov - dt / 5);
    if (k.t >= KESTO[k.n]) { if (k.n === 'ilma') { Q.mitattu = true; valmis('ilma', a.pa > .22 ? 'Paineilmassa on kosteutta, poista se' : 'Paineet kunnossa, ilmankuivain toimii'); } else if (k.n === 'kosteus') { a.pa = 0; valmis('kosteus', 'Kosteus poistettu, paineet kunnossa'); } else if (k.n === 'hiekka') { a.hi = a.ja = 0; valmis('hiekka', 'Jarrut ja hiekoitus kunnossa'); } else if (k.n === 'ovet') { X.PAKK.tila().ti = 0; valmis('ovet', 'Ovet liikkuvat herkästi'); } else { a.ov = 0; valmis('kynnys', 'Kynnykset ovat puhtaat'); } } }
  if (onAuki() && (Q.T -= dt) <= 0) { Q.T = .15; piirra(); }
}
export function vihje() {
  if (!kaytossa() || onAuki() || Q.kay) return ''; const p = P(), a = o(); if (lahdossa() && !Q.palk && !p.ovi) return (X.laji === 'metro' ? 'Valmistele juna' : X.laji === 'ratikka' ? 'Valmistele vaunu' : 'Valmistele bussi') + ' pakkaseen (6)';
  if (!seis() || p.jono?.length) return ''; if (a.ov > .65) return 'Poista jää kynnyksiltä (6)'; if ((X.PAKK.tila()?.ti || 0) > .6 && !p.ovi) return 'Herkistele ovet (6)'; if (a.pa > .8) return 'Poista kosteus paineilmasta (6)'; return '';
}
function piirra(pakko) {
  const e = $('talvi'); if (!Q || e.hidden) return; const L = rivit(), k = Q.kay, t = JSON.stringify(L) + (k?.n || ''); if (t !== edT || pakko) { edT = t; $('talviO').textContent = Q.alku ? 'Valmistelu ennen vuoroa' : 'Talvihuolto'; 
    $('talviL').replaceChildren(...L.map(r => { const d = document.createElement('div'), n = document.createElement('b'), s = document.createElement('span'); d.className = 'tr' + (r.ok ? ' ok' : '') + (k?.n === r.n ? ' kay' : ''); d.dataset.n = r.n; n.textContent = r.t; s.textContent = r.s; d.append(n, s); if (r.b && k?.n !== r.n) { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.b; b.disabled = !!k; b.onclick = () => tee(r.n); d.append(b); } else if (!r.b && r.ok) { const v = document.createElement('i'); v.textContent = 'Kunnossa'; d.append(v); } if (k?.n === r.n) { const u = document.createElement('u'); u.append(document.createElement('em')); d.append(u); } return d; })); }
  if (k && KESTO[k.n]) { const m = $('talviL').querySelector('.kay em'); if (m) m.style.width = Math.min(100, k.t / KESTO[k.n] * 100) + '%'; }
}
$('talviX').onclick = () => auki(false); $('btalvi').onclick = () => auki();
export const _tee = tee, tila = () => Q;
