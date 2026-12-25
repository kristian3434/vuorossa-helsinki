// Kuljettajan ura: nimikkeet, avautuvat linjat, päivän työvuorot, tavoitteet, kelpoisuusajot ja saavutukset
const $ = i => document.getElementById(i), el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
export const TASOT = [
  { n: 'Harjoittelija', xp: 0, l: ['24', '92', '86'] },
  { n: 'Bussinkuljettaja', xp: 250, l: ['23', '65', '55'] },
  { n: 'Runkolinjan kuljettaja', xp: 700, l: ['500', '20'] },
  { n: 'Raitiovaununkuljettaja', xp: 1300, l: ['8', '5', '2', '3'], koe: { l: '8', b: 5, t: 'raitiovaunun' } },
  { n: 'Kantakaupungin ratikkakuski', xp: 2100, l: ['1', '4', '6', '7', '9', '10', '13'] },
  { n: 'Seutukuljettaja', xp: 3000, l: ['11', '12', '15', '245', '245A', '246'] },
  { n: 'Metrojunan kuljettaja', xp: 4000, l: ['M1', 'M2'], koe: { l: 'M1', b: 4, t: 'metrojunan' } },
  { n: 'Mallikuljettaja', xp: 6000, l: [] }];
const tap = (o, l) => o.tap.filter(q => q.laji === l).length;
const TAV = {
  jarru: { t: 'Enintään yksi äkkijarrutus', f: o => tap(o, 'jarru') <= 1 }, aika: { t: 'Vähintään 80 % pysäkeistä aikataulussa', f: o => o.n > 0 && o.lok.ajoissa / o.n >= .8 }, muk: { t: 'Matkustajien tyytyväisyys vähintään 85 %', f: o => o.muk >= 85 },
  puhdas: { t: 'Ei kolareita eikä punaisia valoja', f: o => !o.lok.kol && !o.lok.puna }, nopeus: { t: 'Ei yhtään ylinopeutta', f: o => !o.lok.nop }, tarkka: { t: 'Vähintään puolet pysäytyksistä täsmällisiä', f: o => o.lok.hyvin >= Math.ceil(o.n / 2) }, kaikki: { t: 'Älä ohita yhtään pysäkkiä, jolla odotetaan', f: o => !o.lok.ohi },
  koe: { t: 'Ei kolareita, ei punaisia valoja ja tyytyväisyys vähintään 70 %', f: o => !o.lok.kol && !o.lok.puna && o.muk >= 70 } };
const SAA = { vaihteleva: 'vaihtelevaa, sää muuttuu matkalla', vaihtelevat: 'vaihtelevaa talvea, paikoin sohjoa', vaihtelevan: 'sadetta ja pakkasta, tie jäätyy ja sulaa', vaihtelevas: 'syksyistä, sade kastelee lehdet', mustajaa: 'mustaa jäätä', sohjo: 'vaihtelevaa talvea, paikoin sohjoa', selkea: 'selkeää', pilvi: 'pilvistä', kostea: 'märkää sateen jälkeen', sade: 'sadetta', sumu: 'sumua', syksy: 'syksyistä, lehtiä maassa', lumi: 'lumisadetta', talvi: 'lunta maassa' }, JUHLA = { 1: 'Joulun aika', 2: 'Vappu', 3: 'Otteluilta' }, HALLI = ['2', '3', '4', '7', '10', '500', '506', '510'], KESK = ['2', '4', '5', '7', '1', '3', '6'];
const MERKIT = [
  ['eka', 'Ensimmäinen vuoro', s => s.vuoroja >= 1], ['tahti', 'Kolmen tähden vuoro', s => s.kolme >= 1], ['sata', '100 matkustajaa kyydissä', s => s.matk >= 100], ['puhdas', 'Viisi vuoroa peräkkäin ilman kolareita', s => s.putki >= 5], ['yo', 'Kolme yövuoroa', s => s.yo >= 3], ['liukas', 'Kolme vuoroa liukkaalla kelillä', s => s.liukas >= 3], ['koko', 'Viisi kokonaista työvuoroa', s => s.koko >= 5], ['tuhat', '1 000 matkustajaa kyydissä', s => s.matk >= 1000], ['maraton', '100 kilometriä ratissa', s => s.km >= 100], ['linjat', 'Ajanut kymmentä eri linjaa', s => (s.linjat || []).length >= 10]];
const VIESTI = [
  ['Tervetuloa taloon! Aja rauhassa, linja 24 on hyvä paikka aloittaa.', 'Muista vilkku pysäkiltä lähtiessä, niin muut päästävät sinut.', 'Hellitä jarrua juuri ennen pysähdystä. Matkustajat kiittävät.'], ['Hienoa, olet nyt vakituinen kuljettaja.', 'Kallion mäet ja ruuhka vaativat malttia.', 'Aamuvuorossa on paljon koululaisia, ole tarkkana.'], ['Runkolinjoilla vuorovälit ovat lyhyitä. Pidä aikataulu.', 'Nivelbussi tarvitsee mutkissa tilaa.', 'Poikittaislinjoilla on isoja risteyksiä, katso valot ajoissa.'],
  ['Raitiovaunu ei väistä. Aloita jarrutus ajoissa.', 'Kiskoilla liukas keli tuntuu heti.', 'Mutkiin hiljaa, ettei vaunu suistu.'], ['Kantakaupungissa sattuu ja tapahtuu. Pidä silmät auki.', 'Mannerheimintiellä on tänään ruuhkaa.', 'Soita kelloa, jos joku seisoo kiskoilla.'], ['Seutulinjoilla matkat ovat pitkiä. Pidä tauot.', 'Kruunusilloilla tuulee.', 'Maaseudulla on pimeää, käytä kaukovaloja.'], ['Metrossa kaikki on kiinni tarkasta pysäytyksestä.', 'Tunnelista valoon Kalasatamassa, nauti maisemasta.', 'Laiturilla on väkeä, tule asemalle hallitusti.'], ['Olet esikuva muille kuljettajille.', 'Tänään saat ajaa mitä haluat, kaikki linjat ovat sinun.', 'Uudet harjoittelijat seuraavat ajoasi.']];
let X = null, U = null, N = {}; const UUSI = () => ({ v: 1, xp: 0, taso: 0, pv: 1, vuorot: null, merkit: [], s: { vuoroja: 0, matk: 0, km: 0, putki: 0, kolme: 0, yo: 0, liukas: 0, koko: 0, linjat: [] } });
export const tila = () => U; const talleta = () => X.muisti.set('ura', U);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const avoinna = () => TASOT.slice(0, U.taso + 1).flatMap(t => t.l);
const seuraavaKoe = () => { const t = TASOT[U.taso + 1]; return t?.koe && U.xp >= t.xp ? t.koe : null; };
function lahto(l, aika, a, r) { if (!X.AT.onko(l)) return null; const v = X.AT.valinnat(l, aika, a); return v.length ? v[r() * v.length | 0] : null; }
function teeVuorot() { // päivän lista: lyhyt, keskipitkä ja kokonainen työvuoro
  const r = rng(U.pv * 7919 + U.taso * 104729 + 17), a = x => x[r() * x.length | 0], uudet = TASOT[U.taso].l, kaikki = avoinna(), O = []; const k = seuraavaKoe();
  if (k) { const q = lahto(k.l, 'paiva', 0, r); O.push({ koe: 1, l: k.l, a: 0, b: k.b, aika: 'paiva', saa: 'selkea', lahto: q?.[0] ?? null, klo: q?.[1] ?? 750, tav: 'koe', xp: 0 }); }
  const ol = new Set(); while (O.length < 3) {
    const i = O.length, koko = i === 2 && U.taso > 0; let l; for (let y = 0; y < 20; y++) { l = uudet.length && r() < .55 ? a(uudet) : a(kaikki); if (!ol.has(l)) break; } if (U.pv === 1 && !i && U.taso === 0) l = '24'; ol.add(l); const metro = l[0] === 'M', n = N[l].length, pit = koko ? 4 + (r() * 3 | 0) : Math.min(n - 1, i ? 7 + (r() * 3 | 0) : 5 + (r() * 2 | 0)), A = koko ? n - 1 - pit : r() < .45 ? 0 : Math.max(0, Math.min(n - 1 - pit, r() * (n - pit) | 0)), aika = a(U.taso ? ['aamu', 'paiva', 'ilta', 'yo'] : ['aamu', 'paiva', 'ilta']);
    let saa = metro ? a(['selkea', 'pilvi', 'talvi']) : a(U.taso < 1 ? ['selkea', 'selkea', 'pilvi', 'kostea'] : U.taso < 2 ? ['selkea', 'pilvi', 'vaihteleva', 'vaihteleva', 'sade', 'sumu', 'syksy', 'vaihtelevas'] : ['selkea', 'pilvi', 'vaihteleva', 'vaihteleva', 'sade', 'sumu', 'syksy', 'lumi', 'talvi', 'vaihtelevat', 'vaihtelevat', 'vaihtelevan', 'vaihtelevan', 'vaihtelevas', 'mustajaa']), juhla = 0, ai = aika; if (l === '245A' && ['lumi', 'talvi', 'vaihtelevat', 'sohjo'].includes(saa)) saa = 'syksy';
    if (U.taso > 0 && r() < .3) { if (HALLI.includes(l)) { juhla = 3; ai = 'yo'; } else if (KESK.includes(l)) { juhla = r() < .6 ? 1 : 2; if (juhla === 1) { saa = a(['lumi', 'talvi']); ai = a(['ilta', 'yo']); } else { saa = 'selkea'; ai = 'paiva'; } } }
    const q = lahto(l, ai, A, r), tv = ['jarru', 'aika', 'muk', 'puhdas', 'nopeus', 'tarkka', 'kaikki']; O.push({ l, a: A, b: A + pit, tv: koko ? 1 : 0, aika: ai, saa, juhla, lahto: q?.[0] ?? null, klo: q?.[1] ?? { aamu: 490, paiva: 750, ilta: 1050, yo: 1340 }[ai], tav: U.pv === 1 && !i && !U.taso ? 'puhdas' : a(tv), xp: 0 }); }
  U.vuorot = O; talleta();
}
export async function alusta(x) { X = x; try { N = await (await fetch('pysnimet.json')).json(); } catch { N = {}; } U = X.muisti.get('ura', null); if (!U || U.v !== 1) U = null; else if (!U.vuorot || U.vuorot.some(v => !X.LINJAT[v.l] || v.b >= (N[v.l] || []).length)) teeVuorot(); for (const v of U?.vuorot || []) if (v.saa === 'sohjo') v.saa = 'vaihtelevat'; }
export function aloita() { U = UUSI(); teeVuorot(); }
export const onko = () => !!U, vuoro = i => U.vuorot[i];
// ---------- vuoron tulos ----------
export function tulos(i, o) { // o: {tahdet, muk, n, lok, tap, km, tv}
  const v = U.vuorot[i], T = TAV[v.tav], ok = T.f(o), koe = v.koe, ennen = { xp: U.xp, taso: U.taso }, s = U.s, uudet = []; let xp = 0;
  if (!koe) { const p = 40 + o.n * 6; xp = Math.max(10, Math.round((p * (.5 + o.tahdet * .25 + o.muk / 200) + (ok ? p * .5 : 0) - o.lok.kol * 15) / 5) * 5); }
  const lisa = koe ? 0 : Math.max(0, xp - v.xp); U.xp += lisa; v.xp = Math.max(v.xp, xp); v.tahdet = Math.max(v.tahdet ?? 0, o.tahdet); v.ok = v.ok || ok; const eka = !v.tehty; v.tehty = koe ? ok : true;
  s.vuoroja++; s.matk += o.lok.kuljetettu; s.km = Math.round((s.km + o.km) * 10) / 10; s.putki = o.lok.kol ? 0 : s.putki + 1; if (o.tahdet === 3) s.kolme++; if (v.aika === 'yo') s.yo++; if (['lumi', 'talvi', 'syksy', 'vaihtelevat', 'vaihtelevan', 'vaihtelevas', 'mustajaa', 'sohjo'].includes(v.saa)) s.liukas++; if (v.tv) s.koko++; if (!s.linjat.includes(v.l)) s.linjat.push(v.l);
  let bonus = 0; if (eka && !koe && U.vuorot.every(q => q.tehty)) { bonus = 60; U.xp += 60; }
  if (koe && ok) { U.taso++; U.xp = Math.max(U.xp, TASOT[U.taso].xp); } while (TASOT[U.taso + 1] && U.xp >= TASOT[U.taso + 1].xp && !TASOT[U.taso + 1].koe) U.taso++;
  for (const [id, n, f] of MERKIT) if (!U.merkit.includes(id) && f(s)) { U.merkit.push(id); uudet.push(n); }
  talleta(); return { v, ok, koe, xp, lisa, bonus, ennen, nousi: U.taso > ennen.taso, kokeeseen: !koe && !!seuraavaKoe() && ennen.xp < TASOT[U.taso + 1].xp, uudet, tavoite: T.t };
}
const osuus = (xp = U.xp, taso = U.taso) => { const a = TASOT[taso].xp, b = TASOT[taso + 1]?.xp; return b ? Math.min(1, (xp - a) / (b - a)) : 1; };
const palkki = (f0, f1) => { const d = el('div', 'upalkki'), i = el('i'); i.style.width = f0 * 100 + '%'; d.append(i); if (f1 !== f0) requestAnimationFrame(() => setTimeout(() => { i.style.width = f1 * 100 + '%'; }, 350)); else i.style.width = f1 * 100 + '%'; return d; };
export function naytaTulos(r) {
  const o = $('uratulos'); o.replaceChildren(); const h = el('div', 'ut ' + (r.ok ? 'on' : 'ei')); h.append(el('b', '', r.koe ? (r.ok ? 'Kelpoisuusajo hyväksytty' : 'Kelpoisuusajo ei mennyt läpi') : r.ok ? 'Tavoite täyttyi' : 'Tavoite jäi vajaaksi'), el('span', '', r.tavoite)); o.append(h);
  if (!r.koe) { const p = el('div', 'uxp'); p.append(el('b', '', '+' + (r.lisa + r.bonus)), el('span', '', 'kokemusta' + (r.bonus ? ', josta 60 koko päivän listasta' : !r.lisa ? '. Edellinen kerta meni paremmin' : ''))); o.append(p); }
  if (r.nousi) { const n = el('div', 'unousu'), t = TASOT[U.taso]; n.append(el('span', '', 'Uusi nimike'), el('strong', '', t.n), el('p', '', t.l.length ? 'Sinulle aukesivat linjat ' + t.l.join(', ') + '.' : 'Olet saavuttanut korkeimman nimikkeen.')); o.append(n); }
  else { o.append(palkki(osuus(r.ennen.xp, r.ennen.taso), osuus())); const s = TASOT[U.taso + 1]; if (s) o.append(el('p', 'usuu', seuraavaKoe() ? 'Pääset nyt ' + s.koe.t + ' kelpoisuusajoon. Se on seuraavan työpäivän listalla.' : s.xp - U.xp + ' kokemusta seuraavaan: ' + s.n)); }
  for (const m of r.uudet) o.append(el('div', 'umerkki', 'Saavutus: ' + m)); o.hidden = false;
}
// ---------- valikko ----------
const kelloon = m => { m = Math.round(m) % 1440; return String(m / 60 | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
const onKoeLista = () => U.vuorot.some(q => q.koe);
export function piirra() {
  const o = $('ura'); o.replaceChildren(); queueMicrotask(() => X.piirretty?.());
  if (!U) { o.append(el('h2', 'pieni', 'Aloita kuljettajan ura'), el('p', '', 'Aloitat harjoittelijana linjalla 24. Hyvällä ajolla saat kokemusta, joka avaa uusia linjoja: ensin busseja, sitten raitiovaunuja ja lopuksi metron.')); const b = el('button', 'iso', 'Aloita ura'); b.type = 'button'; b.id = 'ualoita'; b.onclick = () => { aloita(); piirra(); }; o.append(b, palautus()); return; }
  const t = TASOT[U.taso], s = TASOT[U.taso + 1], k = seuraavaKoe(), y = el('section', 'utaso'); y.append(el('div', 'unimi', t.n), uralinja());
  y.append(el('p', '', s ? k ? 'Suorita ' + k.t + ' kelpoisuusajo, niin nimikkeeksi tulee ' + s.n + '.' : U.xp + ' / ' + s.xp + ' kokemusta. Seuraavaksi: ' + s.n + (s.koe ? ', kelpoisuusajo' : '') + '.' : U.xp + ' kokemusta. Kaikki linjat ovat auki.')); if (s?.l.length) { const a = el('div', 'uaukeaa'); a.append(el('span', '', 'Aukeaa')); for (const l of s.l) { const q = el('i', '', l); q.style.setProperty('--v', X.LINJAT[l].v); a.append(q); } y.append(a); } o.append(y);
  o.append(el('h2', 'pieni', 'Työpäivä ' + U.pv), el('p', 'uviesti', 'Esihenkilö: ”' + VIESTI[U.taso][(U.pv - 1) % 3] + '”'));
  U.vuorot.forEach((v, i) => { const L = X.LINJAT[v.l], c = el('article', 'uvuoro' + (v.tehty ? ' tehty' : '')), n = el('div'), nk = el('div', 'unro', v.l), d = el('div', 'uv'); nk.style.setProperty('--v', L.v); n.append(el('div', 'uklo', kelloon(v.klo)), nk); const nm = N[v.l];
    d.append(el('h3', '', v.koe ? 'Kelpoisuusajo' : v.tv ? 'Kokonainen työvuoro' : i ? 'Vuoro' : 'Lyhyt vuoro'), el('p', '', nm[v.a] + ' – ' + nm[v.b] + (v.tv ? ', tauko ja paluu' : '')), el('p', 'um', SAA[v.saa].replace(/^./, q => q.toUpperCase()) + (v.juhla ? '. ' + JUHLA[v.juhla] : '')), el('p', 'ug', 'Tavoite: ' + TAV[v.tav].t.replace(/^./, q => q.toLowerCase())));
    if (v.tehty) d.append(el('p', 'uok', v.koe ? 'Hyväksytty' : 'Ajettu: ' + (v.tahdet || 0) + '/3 tähteä, +' + v.xp + ' kokemusta' + (v.ok ? ', tavoite täyttyi' : ''))); const b = el('button', v.tehty ? 'uaja toka' : 'uaja', v.tehty ? 'Uudelleen' : 'Aja'); b.type = 'button'; b.setAttribute('aria-label', (v.tehty ? 'Aja uudelleen linja ' : 'Aja linja ') + v.l); b.onclick = () => X.aja(i); if (v.koe && v.tehty) b.hidden = true; c.append(n, d, b); o.append(c); });
  const teh = U.vuorot.filter(v => v.tehty).length, b = el('button', 'toinen uvalk', 'Seuraava työpäivä'); b.type = 'button'; b.id = 'useur'; b.disabled = !teh; b.onclick = () => { U.pv++; teeVuorot(); piirra(); $('vrunko').scrollTop = 0; }; o.append(b); o.append(el('p', 'usel', !teh ? 'Aja vähintään yksi vuoro, niin pääset seuraavaan päivään.' : teh < 3 && !onKoeLista() ? 'Aja koko lista, niin saat 60 lisäkokemusta.' : ''));
  const dt = el('details'), S = U.s; dt.append(el('summary', '', 'Tilastot ja saavutukset ' + U.merkit.length + '/' + MERKIT.length)); const dl = el('dl', 'ohje'); for (const [a, q] of [['Vuoroja', S.vuoroja], ['Matkustajia', S.matk], ['Kilometrejä', String(S.km).replace('.', ',')], ['Eri linjoja', S.linjat.length], ['Ilman kolareita', S.putki + ' vuoroa']]) dl.append(el('dt', '', a), el('dd', '', q)); dt.append(dl); const ul = el('ul', 'umerkit'); for (const [id, n] of MERKIT) ul.append(el('li', U.merkit.includes(id) ? 'on' : '', n)); dt.append(ul); o.append(dt, palautus());
}
// nimikkeet pysäkkeinä: kuljettu matka sinisellä, nykyinen pysäkki korostettuna
function uralinja() { const S = 'http://www.w3.org/2000/svg', m = (n, a, p) => { const e = document.createElementNS(S, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; }, v = m('svg', { class: 'uralinja', viewBox: '0 0 440 40', role: 'img', 'aria-label': 'Nimike ' + (U.taso + 1) + '/' + TASOT.length }), n = TASOT.length - 1, x = i => 14 + 412 * i / n; m('line', { x1: x(0), x2: x(n), y1: 20, y2: 20, stroke: '#c3d2dc', 'stroke-width': 8, 'stroke-linecap': 'round' }, v); m('line', { x1: x(0), x2: x(Math.min(n, U.taso + osuus())), y1: 20, y2: 20, stroke: '#007ac9', 'stroke-width': 12, 'stroke-linecap': 'round' }, v); TASOT.forEach((t, i) => { const c = m('circle', { cx: x(i), cy: 20, r: i === U.taso ? 12 : 7, fill: i === U.taso ? '#ffc61e' : '#fff', stroke: i === U.taso ? '#10212c' : i < U.taso ? '#007ac9' : '#8fa5b3', 'stroke-width': i === U.taso ? 4 : 3 }, v); m('title', {}, c).textContent = t.n; }); return v; }
export const seuraava = () => { const v = U?.vuorot.find(q => !q.tehty) || U?.vuorot[0]; return v ? { l: v.l, nimi: N[v.l]?.[v.b] || '', alku: N[v.l]?.[v.a] || '' } : null; };
const summa = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 9973; return h.toString(36); };
export const koodi = () => { const t = btoa(unescape(encodeURIComponent(JSON.stringify(U)))); return 'VH1.' + summa(t) + '.' + t; };
export function lueKoodi(k) { try { const [a, s, t] = k.trim().split('.'); if (a !== 'VH1' || summa(t) !== s) return false; const u = JSON.parse(decodeURIComponent(escape(atob(t)))); if (u.v !== 1 || !(u.taso >= 0 && u.taso < TASOT.length) || !Array.isArray(u.vuorot)) return false; U = u; if (U.vuorot.some(v => !X.LINJAT[v.l])) teeVuorot(); talleta(); return true; } catch { return false; } }
function palautus() {
  const d = el('details'); d.append(el('summary', '', U ? 'Tallennus ja uuden uran aloitus' : 'Palauta aiempi ura')); const v = el('p', 'usel', ''); v.setAttribute('role', 'status');
  if (U) { d.append(el('p', '', 'Ura tallentuu tähän selaimeen. Ota koodi talteen, jos vaihdat laitetta tai tyhjennät selaimen.')); const c = el('button', 'toinen uvalk', 'Kopioi tallennuskoodi'); c.type = 'button'; c.onclick = async () => { try { await navigator.clipboard.writeText(koodi()); v.textContent = 'Koodi on kopioitu.'; } catch { t.value = koodi(); t.focus(); t.select(); v.textContent = 'Kopioi koodi alla olevasta kentästä.'; } }; d.append(c); }
  const t = el('input', 'ukoodi'); t.placeholder = 'Liitä tallennuskoodi tähän'; t.setAttribute('aria-label', 'Tallennuskoodi'); const p = el('button', 'toinen uvalk', 'Palauta ura koodilla'); p.type = 'button'; p.onclick = () => { if (lueKoodi(t.value)) piirra(); else v.textContent = 'Koodi ei kelpaa. Tarkista, että se on kokonaan mukana.'; }; d.append(t, p);
  if (U) { const n = el('button', 'toinen uvalk', 'Aloita ura alusta'); n.type = 'button'; let varma = 0; n.onclick = () => { if (!varma) { varma = 1; n.textContent = 'Varmasti? Nykyinen ura poistuu'; setTimeout(() => { varma = 0; n.textContent = 'Aloita ura alusta'; }, 5000); return; } aloita(); piirra(); $('vrunko').scrollTop = 0; }; d.append(n); } d.append(v); return d;
}
export const tavoiteTeksti = i => TAV[U.vuorot[i].tav].t;
