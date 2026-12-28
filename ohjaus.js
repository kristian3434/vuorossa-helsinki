// Liikenteenohjaus: radioviesti, kaksi vaihtoehtoa ja oikea seuraus
const $ = i => document.getElementById(i), arvo = a => a[Math.random() * a.length | 0];
// v: [painike, avain vastaukseen]. Avain on myös äänitiedoston nimi.
export const VIESTIT = {
  myohassa: { t: 'Liikenteenohjaus tässä. Olet myöhässä aikataulusta. Voit jättää seuraavan pysäkin väliin, jos kukaan ei jää pois.', a: 'Jätä pysäkki väliin', b: 'Pysähdy normaalisti' },
  rikki: { t: 'Liikenteenohjaus tässä. Edelläsi ajava vuoro on rikkoutunut. Otatko sen matkustajat kyytiin seuraavalta pysäkiltä?', a: 'Otan kaikki kyytiin', b: 'Otan vain osan' },
  poikki: { t: 'Liikenteenohjaus tässä. Edessä on onnettomuus, ja katu on poikki. Voit ajaa poikkeusreittiä tai odottaa, että katu avautuu.', a: 'Aja poikkeusreittiä', b: 'Odota jonossa' },
  valit: { t: 'Liikenteenohjaus tässä. Edellinen vuoro on aivan edessäsi. Odota seuraavalla pysäkillä minuutti, niin vuorovälit tasaantuvat.', a: 'Odotan minuutin', b: 'Jatkan matkaa' },
  vaihto: { t: 'Liikenteenohjaus tässä. Seuraavalle pysäkille on tulossa vaihtomatkustajia. Voitko odottaa heitä puoli minuuttia?', a: 'Odotan heitä', b: 'En ehdi odottaa' },
  vika: { t: 'Liikenteenohjaus tässä. Edessä on vaihdevika. Aja enintään kolmekymmentä kilometriä tunnissa seuraavalle asemalle.', a: 'Selvä, ajan hitaasti', b: 'Toista viesti' },
  peli: { t: 'Liikenteenohjaus tässä. Jäähallin ottelu päättyi juuri. Seuraavilla pysäkeillä on paljon väkeä. Otatko lisää matkustajia?', a: 'Otan kaikki, jotka mahtuvat', b: 'Ajan aikataulun mukaan' },
  liukas: { t: 'Liikenteenohjaus kaikille vuoroille. Keli on nyt erittäin liukas. Jarruttakaa ajoissa ja pitäkää väliä edellä ajavaan.', a: 'Selvä' }
};
const KIITOS = { t: 'Selvä, kiitos. Hyvää matkaa.' }, HYVA = { t: 'Selvä, kiitos tiedosta.' };
export const LAUSEET = { ...Object.fromEntries(Object.entries(VIESTIT).map(([k, v]) => [k, v.t])), kiitos: KIITOS.t, selva: HYVA.t };
let Q = null, X = null, puh = null, B = {}, haettu = null;
const lataa = () => haettu ||= fetch('ohjaus.json').then(r => r.ok ? r.json() : null).catch(() => null).then(j => { B.j = j; });
export function alku(x) { X = x; Q = { t: 0, seur: 55 + Math.random() * 50, kay: null, ollut: new Set(), lupa: null, odota: null, raja: null }; $('ohjaus').hidden = true; if (!x.demo) lataa(); }
export const lopeta = () => { $('ohjaus').hidden = true; if (Q) Q.kay = null; try { puh?.stop(); } catch {} };
export const tila = () => Q, auki = () => !!Q?.kay;
export function soita(k) { // radion ääni: kapea taajuusalue, pieni kohina ja napsahdus alussa ja lopussa
  const { Ä, as } = X, c = Ä.c; if (!c || !as.aani) return; Ä.suhina?.(.07, 2600, .12); if (!as.puhe || !B.j?.[k]) { Ä.piippi?.(1180, .09, .06); Ä.piippi?.(1560, .12, .06, 'sine', .11); return; }
  (B[k] ||= c.decodeAudioData(Uint8Array.from(atob(B.j[k]), q => q.charCodeAt(0)).buffer)).then(b => { try { puh?.stop(); } catch {} Ä.hiljaa?.(); const s = c.createBufferSource(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; h.type = 'highpass'; h.frequency.value = 420; l.type = 'lowpass'; l.frequency.value = 3200; g.gain.value = .78; s.connect(h).connect(l).connect(g).connect(Ä.N().m); s.start(c.currentTime + .1); puh = s; s.onended = () => { if (puh === s) puh = null; Ä.suhina?.(.06, 2400, .1); }; }).catch(() => {});
}
export function viesti(nimi) {
  const v = VIESTIT[nimi]; Q.kay = { nimi, t: 0 }; Q.ollut.add(nimi); $('ohjt').textContent = v.t.replace(/^Liikenteenohjaus (tässä|kaikille vuoroille)\. /, ''); const n = $('ohjn'); n.replaceChildren(...[v.a, v.b].filter(Boolean).map((t, i) => { const b = document.createElement('button'), k = document.createElement('kbd'); b.type = 'button'; k.textContent = i + 1; b.append(k, t); b.onclick = () => valitse(i); return b; })); $('ohjaus').hidden = false; soita(nimi);
}
export function valitse(i) {
  if (!Q?.kay) return; const { nimi } = Q.kay, v = VIESTIT[nimi]; if (i && !v.b) return; if (nimi === 'vika' && i) { Q.kay.t = 0; soita('vika'); return; }
  $('ohjaus').hidden = true; Q.kay = null; try { puh?.stop(); } catch {} const P = X.P(), W = X.W(), kohde = P.i < P.b && W.stopObj[P.i].s - P.s > 60 && P.palveltu !== P.i ? P.i : Math.min(P.b, P.i + 1);
  soita(i === 0 ? 'kiitos' : 'selva'); X.kirjaa(nimi, v[i ? 'b' : 'a']);
  if (nimi === 'myohassa' && !i) { Q.lupa = kohde; P.odot[kohde] = 0; X.toast('Saat ohittaa pysäkin ' + X.siisti(W.stopObj[kohde].n) + ', ellei kukaan paina stop-nappia'); }
  if (nimi === 'rikki') { const n = i ? 7 : 16 + Math.random() * 12 | 0; if (kohde < P.b) { P.odot[kohde] += n; X.lisaaVaki(kohde, n); } Q.palkkio = { i: kohde, p: i ? 40 : 200, m: i ? -4 : 5, t: i ? 'Osa jäi odottamaan seuraavaa vuoroa' : 'Autoit rikkoutuneen vuoron matkustajat eteenpäin' }; }
  if (nimi === 'poikki') { if (i) { X.onnettomuus(); } else X.poikkeusreitti(); }
  if ((nimi === 'valit' || nimi === 'vaihto') && !i) { Q.odota = { i: kohde, t: nimi === 'valit' ? 60 : 30, kesto: 0, nimi }; P.armo = (P.armo || 0) + (nimi === 'valit' ? 65 : 35); if (nimi === 'vaihto' && kohde < P.b) { P.odot[kohde] += 5; X.lisaaVaki(kohde, 5); } }
  if (nimi === 'valit' && i) { for (let k = kohde; k < Math.min(P.b, kohde + 3); k++) P.odot[k] = Math.round(P.odot[k] * .4); } if (nimi === 'vaihto' && i) X.pist('Vaihtomatkustajat jäivät seuraavaan vuoroon', 0, -3);
  if (nimi === 'vika') Q.raja = { s0: P.s, s1: W.stopObj[Math.min(P.b, kohde)].s - 100, yli: 0, aikaa: 5 + Math.max(0, P.v - 9) / .6 }; // aikaa jarruttaa rajoitukseen
  if (nimi === 'peli') { if (!i) { for (let k = kohde; k < Math.min(P.b, kohde + 3); k++) { P.odot[k] += 14; X.lisaaVaki(k, 14); } P.armo = (P.armo || 0) + 40; Q.palkkio = { i: kohde, p: 200, m: 4, t: 'Veit ottelun yleisön kotiin' }; } else X.pist('Osa yleisöstä jäi pysäkille', 0, -4); }
}
// tilanteeseen sopiva viesti
function sopii(P, W) {
  const ero = P.t - P.ajat[P.i] - (P.armo || 0), jalj = P.b - P.i, o = [], u = n => !Q.ollut.has(n); if (jalj < 2 || Q.palkkio || Q.odota || Q.raja || Q.lupa != null) return null;
  if (!X.metro && ero > 100 && u('myohassa') && !P.stop) return 'myohassa'; if (['lumi', 'talvi', 'sade', 'syksy'].includes(P.saa) && u('liukas') && !X.metro && Q.t < 260) o.push('liukas', 'liukas');
  if (u('rikki') && P.mat < P.tila * .6) o.push('rikki'); if (u('vaihto') && ero < 90) o.push('vaihto'); if (u('valit') && ero < 20) o.push('valit'); if (X.metro && u('vika')) o.push('vika', 'vika'); if (!X.metro && u('poikki') && X.poikkiSopii()) o.push('poikki', 'poikki'); if (u('peli') && X.ottelu()) o.push('peli', 'peli', 'peli');
  return o.length ? arvo(o) : null;
}
export function askel(dt, P, W) {
  if (!Q || P.valmis) return; Q.t += dt;
  if (Q.kay) { Q.kay.t += dt; if (Q.kay.t > 26) valitse(VIESTIT[Q.kay.nimi].b && Q.kay.nimi !== 'vika' ? 1 : 0); }
  else if (X.as.tap && (Q.seur -= dt) <= 0) { const n = P.v > 2 && !P.ovi && !P.suist && !P.vika && P.s < W.stopObj[P.b].s - 500 ? sopii(P, W) : null; if (n) { viesti(n); Q.seur = (130 + Math.random() * 110) / (X.as.tap > 1 ? 1.7 : 1); } else Q.seur = 6; }
  if (Q.palkkio && P.palveltu === Q.palkkio.i && !P.jono?.length && P.oviT > 2) { const k = Q.palkkio; Q.palkkio = null; X.pist(k.t, k.p, k.m); }
  if (Q.odota) { const o = Q.odota; if (P.i === o.i && P.palveltu === o.i && P.v < .1) { o.kesto += dt; if (o.kesto >= o.t) { Q.odota = null; X.pist(o.nimi === 'valit' ? 'Vuorovälit tasaantuivat' : 'Vaihtomatkustajat ehtivät kyytiin', 120, 3); } } else if (P.i > o.i) { Q.odota = null; if (o.kesto < o.t * .8) X.pist('Lähdit ennen kuin liikenteenohjaus pyysi', -40, -2); } }
  if (Q.raja) { const r = Q.raja; if (P.s < r.s1) { if ((r.aikaa -= dt) < 0 && P.v * 3.6 > 34) r.yli += dt; } else { Q.raja = null; if (r.yli < 4) X.pist('Ajoit vaihdevian ohi turvallisesti', 150, 2); else X.pist('Ajoit vaihdevian kohdalla liian kovaa', -100, -4); } }
  if (Q.lupa != null && P.i > Q.lupa) Q.lupa = null;
}
export const raja = s => Q?.raja && s < Q.raja.s1 ? 30 : null;
export const vihje = P => Q?.odota && P.i === Q.odota.i && P.palveltu === P.i && P.v < .1 ? 'Odota vielä ' + Math.max(1, Math.ceil(Q.odota.t - Q.odota.kesto)) + ' s' : Q?.raja ? 'Vaihdevika, aja enintään 30 km/h' : '';
