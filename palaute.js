// Työvuoron palaute: mitä tapahtui ja missä, sekä matkustajien kommentit ajon aikana
const $ = i => document.getElementById(i), arvo = a => a[Math.random() * a.length | 0], cl = (x, a, b) => Math.min(b, Math.max(a, x));
const KOM = {
  jarru: ['Hei, varovasti! Meinasin kaatua.', 'Olisiko mahdollista jarruttaa vähän pehmeämmin?', 'Kahvit lensi syliin, kiitos vaan.', 'Oho! Pidelkää kiinni.', 'Tässä seisoo vanhempiakin ihmisiä.', 'Nyt meni eväät lattialle.'],
  mutka: ['Kylläpä mentiin mutkaan lujaa.', 'Tuli ihan vuoristorata mieleen.', 'Hitaammin mutkissa, jooko?', 'Melkein istuin naapurin syliin.'],
  nopeus: ['Onko tässä jokin kiire?', 'Eikö täällä ole pienempi rajoitus?', 'Vähän hirvittää tämä vauhti.'],
  punainen: ['Eikö se valo ollut punainen?!', 'Hei, nythän mentiin päin punaisia!', 'Tästä soitan kyllä asiakaspalveluun.'],
  kolari: ['Apua! Mitä nyt tapahtui?', 'Onko kaikki kunnossa?', 'Sattuiko kehenkään?', 'Pitääkö meidän nousta pois?'],
  myoha: ['Taas myöhässä. Ehdinköhän vaihtoon?', 'Myöhästyn kohta töistä.', 'Kävellen olisi päässyt nopeammin.', 'No niin, jatkoyhteys meni.'],
  paljonmyoha: ['Ei voi olla totta, näin paljon myöhässä.', 'Laitan viestin, että myöhästyn.', 'Joka päivä sama juttu.'],
  etu: ['Lähdettiin aika ajoissa, kaveri jäi pysäkille.', 'Hei, joku juoksi vielä tähän!'],
  ajoissa: ['Minuutilleen ajassa, hienoa.', 'Kiitos, ehdin hyvin vaihtoon.', 'Täsmällistä menoa tänään.'],
  pysaytys: ['Ovi juuri kohdalla, kiitos!', 'Siististi pysäkille.'],
  tie: ['Hyvä, että annoit tietä.', 'Kohtelias kuljettaja.', 'Noin sitä pitää, rauhassa.'],
  reagointi: ['Huh, hyvin huomattu!', 'Hyvät refleksit kuljettajalla.', 'Onneksi olit hereillä.'],
  vaara: ['Voi ei, melkein osui!', 'Katso eteesi!', 'Tuo oli liian lähellä.'],
  pyora: ['Kiitos avusta rampin kanssa!', 'Kiitos, pääsin hyvin kyytiin.'],
  tasainen: ['Todella tasaista kyytiä, voisi vaikka nukahtaa.', 'Mukava kyyti tänään.', 'Tämä kuljettaja osaa hommansa.', 'Ehdin lukea monta sivua, kun ei heiluta.', 'Voisitpa ajaa tätä vuoroa joka päivä.'],
  tayna: ['Mahtuisiko siellä keskellä tiivistämään?', 'Onpa täällä tänään väkeä.', 'Voisitteko ottaa repun selästä?', 'Ihan kuin sillit purkissa.'],
  odotus: ['Miksi me seisomme tässä?', 'Liikkuuko tuo jono ollenkaan?', 'Pääsisiköhän tästä kävellen?'],
  lumi: ['Kauniisti sataa lunta.', 'Lattia on ihan loskassa.'], sade: ['Hyvä, ettei tarvitse kävellä tuolla sateessa.', 'Sateenvarjo jäi tietysti kotiin.'],
  aurinko: ['Kaunis päivä ajella.', 'Katso miten hieno valo.'], yo: ['Rauhallista näin myöhään.', 'Kotiin nukkumaan.'], aamu: ['Huomenta. Vielä ehtisi yhden kahvin.', 'Onneksi kohta on viikonloppu.'],
  vika: ['Mikä tuo piippaus oli?', 'Hajosiko tämä nyt?', 'Toivottavasti tämä korjaantuu pian.', 'Pääsemmekö me perille asti?'], korjattu: ['Hienosti hoidettu!', 'No niin, matka jatkuu.', 'Kuljettaja osaa korjatakin.'],
  pimea: ['Täällä on pilkkopimeää. Saisiko valot päälle?', 'En näe edes lukea. Missä valot ovat?', 'Pimeässä vaunussa on vähän ahdistavaa istua.', 'Kännykän lampulla pitää etsiä paikkaa.', 'Kuljettaja, valot kiitos!'],
  kylma: ['Täällä on jäätävän kylmä. Saisiko lämmitystä lisää?', 'Sormet ihan kohmeessa. Onko lämmitys päällä?', 'Hengitys höyryää, vaikka istun sisällä.', 'Pidän takin ja pipon päässä koko matkan.', 'Kylmempi täällä kuin ulkona!'],
  kuuma: ['Täällä on tukalan kuuma. Voisiko lämmitystä pienentää?', 'Hiki valuu. Saisiko vähän viileämpää?', 'Kuin saunassa istuisi.', 'Avaisiko joku ikkunan? Täällä paistuu.', 'Lämmitys taitaa olla ihan täysillä.'],
  kilpi: ['Hei, tämähän menee ihan väärään suuntaan!', 'Kilvessä luki aivan toinen määränpää.', 'Voi ei, nousin väärään kyytiin. Kilpi näytti muuta.', 'Pitikö tämän mennä toiseen suuntaan?'],
  eikuulutusta: ['Mikä pysäkki tuo oli? Taisin ajaa ohi.', 'Miksei täällä kuuluteta pysäkkejä?', 'En tunne aluetta, kuulutukset auttaisivat.'],
  vaarakuulutus: ['Kuulutus sanoi ihan eri pysäkin!', 'Nyt jäi pysäkki väliin, kuulutus oli väärin.', 'Missä me oikein olemme? Kuulutukset eivät täsmää.'],
  lampohyva: ['Kiitos, nyt täällä on hyvä lämpö.', 'Noin, nyt tarkenee.', 'Juuri sopiva lämpötila.'],
  myllyt: []
};
const HUONO = new Set(['jarru', 'mutka', 'nopeus', 'punainen', 'kolari', 'myoha', 'paljonmyoha', 'etu', 'vaara', 'odotus', 'tayna', 'vika', 'kylma', 'kuuma', 'pimea', 'kilpi', 'eikuulutusta', 'vaarakuulutus']);
const LAJI = t => /^Äkkijarrutus/.test(t) ? 'jarru' : /mutkassa/.test(t) ? 'mutka' : /^Ylinopeus/.test(t) ? 'nopeus' : /punaista|seis-opasteen/.test(t) ? 'punainen' : /Kolari|Kolhaisit|Osuit|Törmäys|suistui|kaatui|Ajoit kolaripaikalle/.test(t) ? 'kolari' : /^Myöhässä/.test(t) ? 'myoha' : /^Pysäkki aikataulussa/.test(t) ? 'ajoissa' : /^Täsmällinen/.test(t) ? 'pysaytys' : /etuajassa/.test(t) ? 'etu' : /^Vaaratilanne|^Et antanut|^Et hidastanut/.test(t) ? 'vaara' : /^Annoit|^Odotit|^Hanhet/.test(t) ? 'tie' : /^Reagoit|^Hienosti/.test(t) ? 'reagointi' : /Pyörätuoli/.test(t) ? 'pyora' : /^Vika hoidettu/.test(t) ? 'korjattu' : null;
let L = null, W = null, viimeksi = -99, kello = 0, piilo = 0, tas = 0, kaytetyt = new Set(), odV = 0;
export const tila = () => L;
export function alku(w, o) { W = w; viimeksi = -99; tas = 0; odV = 0; $('komm').hidden = true; if (o.jatkuu && L) { L.osa++; } else { L = { osa: 0, tap: [], pys: [], syy: {}, sanat: [], ohj: [], t: 0, matka: 0 }; kaytetyt.clear(); } L.katu = o.katu; L.valiSyy = {}; L.edEro = 0; }
export function sano(laji, pakko) {
  if (!L || !KOM[laji]?.length || kello - viimeksi < (pakko ? 5 : 13)) return; let k = KOM[laji].filter(t => !kaytetyt.has(t)); if (!k.length) { for (const t of KOM[laji]) kaytetyt.delete(t); k = KOM[laji]; } const t = arvo(k); kaytetyt.add(t); viimeksi = kello; piilo = kello + 5.5;
  L.sanat.push({ t, laji, huono: HUONO.has(laji), s: L.P.s, osa: L.osa }); const e = $('komm'); e.querySelector('span').textContent = 'Matkustaja'; e.querySelector('q').textContent = t; e.className = HUONO.has(laji) ? 'huono' : ''; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = '';
}
// joku ajoneuvon ulkopuolella huutaa kuljettajalle
export function huuto(kuka, t) { if (!L) return; viimeksi = kello; piilo = kello + 4.5; const e = $('komm'); e.querySelector('span').textContent = kuka; e.querySelector('q').textContent = t; e.className = 'huono'; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
export function tapaus(t, p, P) { // jokainen pisteisiin vaikuttava tapahtuma kirjataan paikan kanssa
  if (!L) return; L.P = P; const laji = LAJI(t); L.tap.push({ t, p, laji, s: P.s, kmh: Math.round(Math.abs(P.vE ?? P.v) * 3.6), katu: L.katu(P.s), seur: W.d.stops[P.i]?.n || '', osa: L.osa });
  if (laji && P.mat > 0) { const paha = p < 0; if (laji === 'jarru' || laji === 'kolari' || laji === 'punainen' || laji === 'vaara' || laji === 'pyora') sano(laji, true); else if (laji === 'myoha') sano(/\b([4-9]|\d\d+) min/.test(t) ? 'paljonmyoha' : 'myoha', false); else if (Math.random() < (paha ? .8 : laji === 'reagointi' ? .8 : laji === 'korjattu' ? .6 : .22)) sano(laji, false); }
  if (p < 0) tas = 0;
}
export function pysakki(i, ero, P) { if (!L) return; const k = Object.entries(L.valiSyy).sort((a, b) => b[1] - a[1])[0]; L.pys.push({ n: W.d.stops[i].n, ero, lisa: ero - L.edEro, syy: k && k[1] > 15 ? k[0] : null, sek: k ? k[1] : 0, osa: L.osa }); L.edEro = ero; L.valiSyy = {}; }
const SYY = { valot: 'punaiset valot', jono: 'autojono', vaihto: 'matkustajien vaihto', seis: 'pysähdys matkalla' };
export function askel(dt, P, o) { // o: punainen edessä, auto edessä
  if (!L || P.valmis) return; L.P = P; kello += dt; L.t += dt; L.matka += Math.abs(P.v) * dt; if (piilo && kello > piilo) { piilo = 0; $('komm').hidden = true; }
  if (Math.abs(P.v) < .3 && P.t > P.ajat[P.a] + 5) { const k = P.ovi ? 'vaihto' : o.punainen ? 'valot' : o.auto ? 'jono' : P.oviA > .02 ? null : 'seis'; if (k) { L.valiSyy[k] = (L.valiSyy[k] || 0) + dt; L.syy[k] = (L.syy[k] || 0) + dt; } odV = k === 'jono' ? odV + dt : 0; if (odV > 28) { odV = -40; if (P.mat) sano('odotus'); } }
  else { odV = 0; if (P.v > 3) tas += dt; }
  if (P.mat > 0 && tas > 95) { tas = 0; sano('tasainen'); }
  if (P.mat > 2 && kello - viimeksi > 48 && P.v > 2 && Math.random() < dt * .035) sano(P.ku > .8 ? 'tayna' : P.saa === 'lumi' || P.saa === 'talvi' ? 'lumi' : P.saa === 'sade' ? 'sade' : P.aika === 'yo' ? 'yo' : P.aika === 'aamu' ? 'aamu' : P.saa === 'selkea' ? 'aurinko' : 'tasainen');
}
export const ohje = (n, v) => L?.ohj.push([{ myohassa: 'Olit myöhässä', rikki: 'Edellinen vuoro rikkoutui', poikki: 'Katu oli poikki', valit: 'Vuorovälit epätasaiset', vaihto: 'Vaihtomatkustajia tulossa', vika: 'Vaihdevika edessä', peli: 'Ottelun yleisö kotimatkalla', liukas: 'Liukas keli' }[n], v]);
export const kesken = () => { $('komm').hidden = true; piilo = 0; };
// ---------- vuoron yhteenveto ----------
const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
const paikka = q => [q.katu, q.seur && 'ennen pysäkkiä ' + q.seur.replace(' (M)', '')].filter(Boolean).join(', ');
function osio(o, h, r, tyhja) { const d = el('section', 'pal'); d.append(el('h3', '', h)); if (r.length) d.append(...r); else if (tyhja) d.append(el('p', 'okei', tyhja)); o.append(d); }
const min = s => { const m = Math.round(s / 60); return m <= 0 ? 'ajassa' : m + ' min myöhässä'; };
export function yhteenveto(P, muk) {
  const o = $('palaute'); o.replaceChildren(); if (!L) return; const rivi = (a, b, c) => { const d = el('div', 'pr' + (c ? ' ' + c : '')); d.append(el('span', '', a), el('b', '', b)); return d; };
  // myöhästymisen kulku pysäkeittäin
  if (L.pys.length > 1) { const n = L.pys.length, w = 100, mx = Math.max(180, ...L.pys.map(q => q.ero)), y = e => 34 - cl(e, 0, mx) / mx * 28, s = `<svg viewBox="0 0 ${w} 38" preserveAspectRatio="none" role="img" aria-label="Aikataulussa pysyminen pysäkeittäin"><rect x="0" y="${y(60)}" width="${w}" height="${34 - y(60) + 4}" fill="#dff1e6"/><polyline fill="none" stroke="#007ac9" stroke-width="2" vector-effect="non-scaling-stroke" points="${L.pys.map((q, i) => (i / (n - 1) * w).toFixed(1) + ',' + y(q.ero).toFixed(1)).join(' ')}"/></svg>`; const d = el('div', 'kayra'); d.innerHTML = s; const a = el('div', 'ak'); a.append(el('span', '', L.pys[0].n.replace(' (M)', '')), el('span', '', (m => m > 0 ? 'enintään +' + m + ' min' : 'ajassa koko matkan')(Math.round(Math.max(...L.pys.map(q => q.ero)) / 60))), el('span', '', L.pys[n - 1].n.replace(' (M)', ''))); osio(o, 'Aikataulussa pysyminen', [d, a]); }
  const my = L.pys.filter(q => q.lisa > 25 && q.ero > 60).sort((a, b) => b.lisa - a.lisa).slice(0, 4);
  osio(o, 'Mistä myöhästyit', my.map(q => rivi(q.n.replace(' (M)', '') + (q.syy ? ': ' + SYY[q.syy] + ' ' + Math.round(q.sek) + ' s' : ''), '+' + (q.lisa >= 90 ? Math.round(q.lisa / 60) + ' min' : Math.round(q.lisa) + ' s'))), 'Et myöhästynyt missään. Hienoa!');
  const ja = L.tap.filter(q => q.laji === 'jarru' || q.laji === 'mutka'); osio(o, 'Missä jarrutit tai käännyit liian kovaa', ja.slice(0, 5).map(q => rivi((q.laji === 'mutka' ? 'Mutka: ' : '') + paikka(q), q.kmh + ' km/h')).concat(ja.length > 5 ? [el('p', '', 'ja ' + (ja.length - 5) + ' muuta kertaa')] : []), 'Ajoit pehmeästi koko matkan.');
  const va = L.tap.filter(q => ['punainen', 'kolari', 'vaara', 'nopeus'].includes(q.laji)); va.sort((a, b) => a.p - b.p); if (va.length) osio(o, 'Vaaratilanteet ja virheet', va.slice(0, 6).map(q => rivi(q.t.replace(/, rajoitus on (\d+)/, ' $1 km/h alueella') + (q.katu ? ': ' + q.katu : ''), q.p)).concat(va.length > 6 ? [el('p', '', 'ja ' + (va.length - 6) + ' pienempää virhettä')] : []));
  // matkustajien arviot
  const lk = f => L.tap.filter(q => q.p < 0 && f(q)).length, T = Math.max(1, Math.round((1 + muk / 25 - Math.min(2, lk(q => q.p <= -200) * .4 + lk(q => q.p > -200) * .1)) * 10) / 10), sv = [], nah = new Set(); for (const q of [...L.sanat].reverse()) if (!nah.has(q.laji) && !['yo', 'aamu', 'lumi', 'sade', 'aurinko'].includes(q.laji) && sv.length < 4) { nah.add(q.laji); sv.push(q); }
  const a = el('div', 'arvio'); a.append(el('b', '', T.toFixed(1).replace('.', ',') + ' / 5'), el('span', '', T >= 4.4 ? 'Matkustajat viihtyivät kyydissäsi.' : T >= 3.5 ? 'Matkustajat olivat melko tyytyväisiä.' : T >= 2.5 ? 'Matkustajilla oli huomautettavaa.' : 'Matkustajat olivat tyytymättömiä.')); osio(o, 'Mitä matkustajat ajattelivat', [a, ...sv.map(q => { const e = el('blockquote', q.huono ? 'huono' : ''); e.textContent = '”' + q.t + '”'; return e; })]);
  if (P.lampoOk != null) osio(o, 'Matkustamon lämpö', [rivi('Sopiva lämpö', Math.round(P.lampoOk * 100) + ' % matkasta')]);
  if (L.ohj.length) osio(o, 'Päätöksesi liikenteenohjaukselle', L.ohj.map(([a, b]) => rivi(a, b)));
  // yksi neuvo seuraavaan vuoroon
  const n = k => L.tap.filter(q => q.laji === k).length, v = n('punainen') ? 'Katso liikennevalo ajoissa ja hidasta jo keltaisella.' : n('kolari') ? 'Jätä edellä ajavaan enemmän väliä, varsinkin liukkaalla.' : n('jarru') > 1 ? 'Aloita jarrutus aikaisemmin ja hellitä ennen pysähdystä.' : n('mutka') > 1 ? 'Hidasta jo ennen mutkaa, älä vasta mutkassa.' : n('nopeus') > 1 ? 'Seuraa nopeusrajoitusta mittarin vierestä.' : my.length > 1 ? (my[0].syy === 'vaihto' ? 'Sulje ovet heti, kun viimeinen on kyydissä.' : 'Lähde pysäkiltä heti ja pidä rajoituksen mukainen vauhti.') : muk > 85 ? 'Kokeile seuraavaksi ruuhkaa tai liukasta keliä.' : 'Pidä vauhti tasaisena, niin matkustajat viihtyvät.';
  osio(o, 'Vinkki seuraavaan vuoroon', [el('p', '', v)]);
}
