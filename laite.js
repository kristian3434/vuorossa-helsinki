// Ajotietolaite: kuljettaja asettaa linjakilven, laittaa kuulutukset päälle ja pitää ne oikean pysäkin kohdalla
import { ledRasteri, ledSovita, ledPiirra } from './ledkirjaimet.js';
const $ = i => document.getElementById(i), arvo = a => a[Math.random() * a.length | 0];
let X = null, Q = null;
const P = () => X.P(), itse = () => X.as.laite && !Q.auto && (!P().robo || P().robo === 'testi'), siisti = n => n.replace(' (M)', '');
export function alku(x) { // o: linja, oikea ja vastakkainen määränpää, muut linjat, edellinen kilpi paluusuunnalla
  X = x; const vaarin = x.edellinen || x.vasta, V = [{ n: x.id, p: x.oikea, ok: 1 }, { n: x.id, p: x.vasta }, { n: arvo(x.muut), p: '' }, { n: '', p: 'Ei linjalla', ok: x.siirto ? 1 : 0 }]; const L = x.LINJAT[V[2].n]; V[2].p = Math.random() < .5 ? L.a : L.b; V.sort(() => Math.random() - .5);
  Q = { V, auto: x.demo, kil: null, ku: false, i: P().i, d: 0, sekoT: 0, rauha: 2, vaarat: 0, vihT: 0, kerrottu: 0, alkuOk: x.siirto ? 1 : 0 }; const a = !itse(), tu = x.tuotu ? V.findIndex(v => v.n === x.tuotu.n && v.p === x.tuotu.p) : -1; aseta(x.siirto ? V.findIndex(v => !v.n) : a ? V.findIndex(v => v.ok) : tu >= 0 ? tu : V.findIndex(v => !v.ok && v.p === vaarin), true); Q.ku = a && !x.siirto; auki(false); piirra(); if (!x.demo && !x.siirto) setTimeout(() => { if (Q && X === x) try { X.toast('Lähdet: ' + siisti(X.pysakit()[P().a].n) + (/^M/.test(X.id) ? '. Pääteasema: ' : '. Päätepysäkki: ') + siisti(X.pysakit()[P().b].n)); } catch { /* linjaa vaihdettiin juuri */ } }, 700);
}
export const lopeta = () => { Q = null; $('laite').hidden = true; };
export const nyt = () => Q && Q.V[Q.kil] ? { n: Q.V[Q.kil].n, p: Q.V[Q.kil].p } : null;
export const kilpiOk = () => !Q || !!Q.V[Q.kil]?.ok;
export const kuuluOk = () => !Q || X.siirto || Q.ku && Q.i === P().i;
const teksti = v => (v.n ? v.n + ' ' : '') + siisti(v.p);
function aseta(k, hiljaa) { if (k < 0) k = 0; Q.kil = k; const v = Q.V[k]; X.kilpi(v.n, siisti(v.p)); if (!hiljaa) { X.naps(); X.toast(v.ok ? 'Linjakilpi: ' + teksti(v) : 'Kilvessä lukee nyt ' + teksti(v)); valmis(); } piirra(); }
function valmis() { if (Q.alkuOk || !kilpiOk() || !kuuluOk()) return; Q.alkuOk = 1; if (P().i === P().a && P().t < 200) X.pist('Linjakilpi ja kuulutukset kunnossa', 30, 1); }
// yksi nappi: päälle, kohdistus oikealle pysäkille tai pois
export function kuulutukset() { if (!Q || Q.auto) return; if (X.siirto) return X.toast('Siirtoajossa ei kuuluteta'); X.naps(); if (Q.ku && Q.d) { Q.d = 0; Q.rauha = 3; Q.i = P().i; X.toast('Kuulutukset kohdistettu: ' + siisti(X.pysakit()[Q.i].n)); if (P().palveltu !== P().i) X.kuuluta(Q.i); } else { Q.ku = !Q.ku; Q.d = 0; if (Q.ku) Q.i = P().i; X.toast(Q.ku ? 'Kuulutukset päällä' : 'Kuulutukset pois päältä'); } valmis(); piirra(); }
export function siirra(d) { if (!Q) return; const p = P(), e = Math.min(p.b, Math.max(p.a, Q.i + d)); if (e === Q.i) return; Q.i = e; Q.d = e - p.i; if (!Q.d) Q.rauha = 3; X.naps(); if (Q.ku) X.kuuluta(e); piirra(); }
export const onAuki = () => !!Q && !$('laite').hidden;
export function auki(v) { if (!Q || Q.auto) { $('laite').hidden = true; return; } const e = $('laite'); e.hidden = !(v ?? e.hidden); { const k = $('pys')?.closest('section, .kortti'), h = $('hud'); e.style.top = !e.hidden && k && h && !matchMedia('(orientation:landscape) and (max-height:520px)').matches ? Math.round(k.getBoundingClientRect().bottom - h.getBoundingClientRect().top + 10) + 'px' : ''; } X.nappi(!e.hidden); piirra(); }
export function valitse(n) { if (onAuki() && Q.V[n]) aseta(n); }
// matka etenee: kuulutukset kulkevat itse mukana, mutta joskus ne sekoavat. Jos kuljettaja ei kohdista niitä, sekaannus pahenee
export function pysakki(ovella) { if (!Q || X.siirto) return; if (!itse()) { Q.i = P().i; if (P().robo && P().robo !== 'testi') { Q.kil = Q.V.findIndex(v => v.ok); Q.ku = true; } } else if (Q.ku) { const p = P(), r = Math.random(); Q.sekoT = 0; if (Q.d) { if (r < .4) Q.d += Q.d > 0 ? 1 : -1; else if (r < .5) { Q.ku = false; Q.d = 0; } } else if (Q.rauha > 0) Q.rauha--; else if (r < (X.as.laite > 1 ? .3 : .13)) { Q.d = r < .06 ? 1 : -1; } Q.i = Math.min(p.b, Math.max(p.a, p.i + Q.d)); if (Q.i === p.i) Q.d = 0; } piirra(); }
export const kuulutettava = () => !Q ? P().i : Q.ku ? Q.i : null;
// ketkä nousevat: väärällä kilvellä osa jää odottamaan ja osa nousee väärään kyytiin
export function nousijat(n) { if (!Q || kilpiOk() || !n || !itse()) return { n, j: 0 }; const v = Q.V[Q.kil], ei = !v.n, tulee = Math.max(0, Math.round(n * (ei ? .45 : .7))); const va = ei ? 0 : Math.min(tulee, Math.max(1, Math.round(tulee * (v.n === X.id ? .45 : .6)))); Q.vaarat += va; X.toast(ei ? 'Kilvessä lukee Ei linjalla. ' + (n - tulee) + ' jäi pysäkille' : 'Kilpi on väärin, osa nousi väärään kyytiin'); return { n: tulee, j: n - tulee }; }
// seuraavalla pysäkillä: väärään kyytiin nousseet poistuvat, ja ilman oikeaa kuulutusta osa ajaa pysäkkinsä ohi
export function jaajat(n) {
  if (!Q) return n; const p = P(); let m = n; if (Q.ohi) { m += Q.ohi; Q.ohi = 0; }
  if (Q.vaarat) { const v = Math.min(Q.vaarat, Math.max(0, p.mat)); m += v; Q.vaarat = 0; Q.kerro = v; }
  if (!kuuluOk() && n > 0 && p.i < p.b && itse()) { const o = Math.min(n, Math.round(n * .4 + Math.random() * .6)); if (o) { m -= o; Q.ohi = o; Q.missasi = o; } }
  return Math.min(m, p.mat);
}
// ovet auki pysäkillä: kerrotaan seuraukset
export function ovella() { if (!Q) return; if (Q.kerro) { const v = Q.kerro; Q.kerro = 0; P().lok.vaaraan = (P().lok.vaaraan || 0) + v; X.pist(v === 1 ? 'Matkustaja nousi väärään kyytiin, kilpi oli väärin' : v + ' matkustajaa nousi väärään kyytiin, kilpi oli väärin', -20 * Math.min(v, 6), -Math.min(12, 2 + v * 2)); X.sano('kilpi'); } else if (Q.missasi) { const o = Q.missasi; Q.missasi = 0; X.pist(o === 1 ? 'Matkustaja ajoi pysäkkinsä ohi' : o + ' matkustajaa ajoi pysäkkinsä ohi', -10 * Math.min(o, 6), -Math.min(8, 1 + o)); X.sano(Q.ku ? 'vaarakuulutus' : 'eikuulutusta'); } }
export function vihje() { if (!Q || !itse() || onAuki()) return ''; if (!kilpiOk()) return 'Vaihda linjakilpeen ' + teksti(Q.V.find(v => v.ok)) + ' (I)'; if (X.siirto) return ''; if (!Q.ku) return 'Kuulutukset ovat pois päältä, laita ne päälle (Z)'; if (Q.d && Q.sekoT > 14) return 'Kuulutukset ovat sekaisin, kohdista ne (Z)'; return ''; }
export const askel = dt => { if (Q && Q.d) Q.sekoT += dt; };
function kilpikuva(e, t) { // kilven teksti samoilla valopisteillä kuin vaunun kyljessä
  if (e.dataset.t === t + e.clientWidth) return; e.dataset.t = t + e.clientWidth; const c = document.createElement('canvas'), w = Math.max(120, e.clientWidth - 24), h = 34, d = 2, p = h * d / 21, N = Math.floor(w * d / p); c.width = w * d; c.height = h * d; c.style.cssText = `display:block;width:${w}px;height:${h}px`; const k = ledSovita(t, N - 1), r = ledRasteri(t, k), q = Math.min(p, w * d / (r.w + 1)); ledPiirra(c.getContext('2d'), r, 0, k === 'iso' ? 17 : 15, q, '#ffbe3a', .86); const n = document.createElement('span'); n.textContent = t; n.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; e.replaceChildren(c, n);
}
function piirra() {
  const e = $('laite'), n = $('bkuul'); if (!e || !Q) return; n.hidden = Q.auto || !X.as.laite || !!X.siirto; $('laiteKu').hidden = !!X.siirto; n.setAttribute('aria-pressed', Q.ku); n.classList.toggle('vaara', Q.ku && !!Q.d); if (e.hidden) return; const p = P(), v = Q.V[Q.kil], st = X.pysakit(); kilpikuva($('laiteK'), teksti(v));
  $('laiteV').replaceChildren(...Q.V.map((q, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', k === Q.kil); const kb = document.createElement('kbd'); kb.textContent = k + 1; b.append(kb, teksti(q)); b.onclick = () => aseta(k); return b; }));
  $('laiteKu').setAttribute('aria-checked', Q.ku); $('laiteKu').lastElementChild.textContent = !Q.ku ? 'Pois' : Q.d ? 'Kohdista' : 'Automaatti'; $('laiteP').textContent = siisti(st[Math.min(Q.i, st.length - 1)].n); $('laitePy').hidden = !Q.ku; $('laitePy').classList.toggle('vaara', Q.i !== p.i); $('laiteS').textContent = 'Reitti: ' + X.id + ' ' + siisti(X.oikea);
}
$('laiteX').onclick = () => auki(false); $('laiteKu').onclick = () => kuulutukset(); $('laiteE').onclick = () => siirra(-1); $('laiteN').onclick = () => siirra(1);
export const paivita = piirra;
export const kuuluuko = () => !Q || !!Q.auto || !!Q.ku;
