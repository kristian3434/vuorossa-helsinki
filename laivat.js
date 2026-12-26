// Laivamatkustajat: keksittyjen laivojen vuorot, väki pysäkeillä ja kaduilla, matkalaukut ja terminaalien ruuhkat
import * as THREE from 'three';
import { mergeGeometries, RB, CY } from './ajoneuvot.js';
import { solmu } from './koulut.js';
const R = Math.random, rnd = (a, b) => a + R() * (b - a), arvo = L => L[R() * L.length | 0], cl = (x, a, b) => Math.min(b, Math.max(a, x)), K = (h, m = 0) => h * 60 + m;
// p: paikka kartalla, r: kuinka läheltä pysäkki palvelee terminaalia, v: laivat, tulo- ja lähtöajat minuutteina vuorokauden alusta
export const TERMINAALIT = [
  { n: 'Olympiaterminaali', p: [760, -2010], r: 420, v: [{ n: 'Merikajo', tulo: [K(8), K(12, 10), K(17, 5), K(21, 45)], lahto: [K(9, 15), K(13, 30), K(18, 30), K(23, 20)] }] },
  { n: 'Katajanokan terminaali', p: [1130, -1660], r: 430, v: [{ n: 'Saarituuli', tulo: [K(8, 10), K(12, 15), K(17, 10), K(21, 55)], lahto: [K(9, 30), K(13, 45), K(18, 45), K(23, 15)] }] },
  { n: 'Länsiterminaali', p: [-1480, -3080], r: 600, v: [{ n: 'Ulappa', tulo: [K(7, 40), K(12), K(16, 50), K(21, 50)], lahto: [K(8, 50), K(13, 30), K(18, 40), K(23, 10)] }, { n: 'Rantaus', tulo: [K(10), K(14, 30), K(19, 30)], lahto: [K(11, 20), K(15, 50), K(20, 45)] }] },
  { n: 'Kauppatorin lautta', p: [520, -1335], r: 330, lautta: 1, v: [] }];
const ASEMA = /Rautatient|Rautatieas|Päärautat|Pasilan asema|Lasipalatsi/, LV = ['#1d2b3a', '#7a1f2b', '#2b2d30', '#2f6f73', '#b9bec2', '#c98a1b', '#5a3d66', '#39424a', '#d9d4c8'];
// aallon voimakkuus 0–1 minuutilla m
const ennen = x => x < 15 || x > 110 ? 0 : x < 50 ? (x - 15) / 35 : 1 - (x - 50) / 60, jalkeen = x => x < 3 || x > 65 ? 0 : x < 18 ? (x - 3) / 15 : 1 - (x - 18) / 47;
const ero = (a, b) => { const d = ((a - b) % 1440 + 1440) % 1440; return d > 720 ? d - 1440 : d; };
export function aalto(t, m) {
  if (t.lautta) { const h = (m % 1440) / 60, w = h > 6.3 && h < 23 ? (h > 9 && h < 19 ? .34 : .2) : 0; return { lahto: w, tulo: w }; }
  const o = { lahto: 0, tulo: 0 }; for (const v of t.v) { for (const k of v.lahto) { const w = ennen(ero(k, m)); if (w > o.lahto) { o.lahto = w; o.lL = v.n; o.lK = k; } } for (const k of v.tulo) { const w = jalkeen(ero(m, k)); if (w > o.tulo) { o.tulo = w; o.tL = v.n; o.tK = k; } } } return o;
}
let W = null, P = null, T = [], me = false, klo = () => 0;
const kello = k => (k / 60 | 0) + '.' + String(k % 60).padStart(2, '0');
// linjan terminaalipysäkit
export function terminaalit(w) { const [OX, OY] = w.G.userData.o, U = []; for (const t of TERMINAALIT) { const x = t.p[0] - OX, z = OY - t.p[1]; let e = t.r, i = -1; w.stopObj.forEach((q, k) => { const d = Math.hypot(q.kx - x, q.kz - z); if (d < e) { e = d; i = k; } }); if (i >= 0) U.push({ t, i, s: w.stopObj[i].s, e }); } return U; }
export function nollaa(w, p) { W = w; P = p; T = []; p.lv = { L: {}, A: {}, U: 0, n: 0 }; }
export function alku(w, p, metro) { // vuoron alussa: lisätään väki pysäkeille ja muistetaan, mihin kukin menee
  W = w; P = p; me = metro; T = metro ? [] : terminaalit(w); p.lv = { L: {}, A: {}, U: 0, n: 0 }; klo = i => (p.klo0 + (p.ajat[i] || 0)) / 60; const st = w.d.stops, lisaa = (i, k) => { if (i < p.a || i >= p.b || k <= i || k > p.b) return; p.odot[i]++; (p.lv.L[i] ||= []).push(k); p.lv.n++; };
  for (const q of T) { const { t, i } = q, a = aalto(t, klo(cl(i, p.a, p.b))), k = t.lautta ? .55 : 1; q.a = a;
    if (i > p.a && i <= p.b && a.lahto > .06) for (let j = p.a; j < i; j++) for (let n = Math.round(a.lahto * k * (solmu(st[j].n) ? rnd(4, 9) : rnd(0, 3.2)) * (i - j < 3 ? .5 : 1)); n > 0; n--) lisaa(j, i);
    if (i >= p.a && i < p.b && a.tulo > .06) { const S = []; for (let j = i + 1; j <= p.b; j++) for (let n = solmu(st[j].n) || j === p.b ? 5 : 1; n > 0; n--) S.push(j); for (let n = Math.round(a.tulo * k * rnd(20, 32)); n > 0; n--) lisaa(i, arvo(S)); } }
}
export const vakea = i => P?.lv?.L[i]?.length || 0;
// pysäkillä odottavan tai kadulla kulkevan matkalaukku
const laukku = p => { if (p.lapsi) return; p.mv = arvo(LV); p.mk = rnd(.86, 1.08); p.ase = 0; p.sv = R() < .3 ? p.sv : null; };
export function odottaja(p, i) { const L = vakea(i); if (L && T.some(q => !q.t.lautta) && R() < L / Math.max(L, P.odot[i]) * .85 && !vainLautta(i) || ASEMA.test(W?.stopObj[i]?.n || '') && R() < .16) laukku(p); }
const vainLautta = i => { const k = P.lv.L[i]; return !!k && T.every(q => q.t.lautta || q.i !== i && !k.includes(q.i)); };
// nousija ovella: mihin hän menee. Palauttaa true, jos mukana on laukku
export function nousu(i, p) { const L = P?.lv?.L[i]; if (p?.mv && L?.length || L?.length && R() < L.length / Math.max(1, P.odot[i] + 1)) { const j = p?.mv ? L.findIndex(k => T.some(q => !q.t.lautta && (q.i === k || q.i === i))) : -1, k = L.splice(j >= 0 ? j : L.length - 1, 1)[0]; P.lv.A[k] = (P.lv.A[k] || 0) + 1; } return !!p?.mv; }
export function pois(i, n) { const A = P?.lv?.A[i] || 0; if (!A) return n; P.lv.U = Math.min(P.mat, A); return Math.max(n, P.lv.U); } // montako jää pois
export function poistuja(p, i) { if (P?.lv?.U > 0 && !p.lapsi) { P.lv.U--; if (P.lv.A[i]) P.lv.A[i]--; if (T.some(q => !q.t.lautta) && R() < .85) laukku(p); return !!p.mv; } if (ASEMA.test(W?.stopObj[i]?.n || '') && R() < .14) laukku(p); return !!p.mv; }
// autoliikenteen lisä terminaalien kaduilla, m minuutteina
export function lisa(s, m, T_ = T) { let v = 0; for (const q of T_) { if (q.t.lautta) continue; const f = cl(1 - (Math.abs(s - q.s) - 200) / 750, 0, 1); if (f <= 0) continue; const a = aalto(q.t, m); v = Math.max(v, f * Math.max(a.lahto, a.tulo) * .62); } return v; }
export const onko = () => T.some(q => !q.t.lautta && q.a && Math.max(q.a.lahto, q.a.tulo) > .1);
export const vilske = (s, m) => { let v = 0; for (const q of T) { const f = cl(1 - (Math.abs(s - q.s) - 150) / 500, 0, 1); if (f > 0) { const a = aalto(q.t, m); v = Math.max(v, f * Math.max(a.lahto, a.tulo)); } } return v; };
export function kulkija(p, s, m) { // jalankulkija matkalla laivaan tai laivasta
  if (p.lapsi) return; for (const q of T) { const f = cl(1 - (Math.abs(s - q.s) - 150) / 500, 0, 1); if (f <= 0) continue; const a = aalto(q.t, m), tu = a.tulo > a.lahto, w = Math.max(a.lahto, a.tulo) * f; if (R() > w * .75) continue; const kohti = Math.sign(q.s - s) || 1; if (Math.abs(q.s - s) > 40) p.dir = tu ? -kohti : kohti; if (q.t.lautta) return; laukku(p); p.sp = !tu && ero(a.lK, m) < 24 ? rnd(1.9, 2.5) : rnd(1.05, 1.4); return; }
  if (R() < .13 && ASEMA.test(W?.stopObj[P?.i]?.n || '') && Math.abs(W.stopObj[P.i].s - s) < 220) laukku(p);
}
export function viesti() { // kuljettajalle vuoron alussa
  let o = null, e = .12; for (const q of T) { if (!q.a || q.t.lautta) continue; if (q.a.tulo > e && q.i >= P.a && q.i < P.b) { e = q.a.tulo; o = 'Laiva ' + q.a.tL + ' tuli klo ' + kello(q.a.tK) + ', paljon matkustajia: ' + q.t.n; } if (q.a.lahto > e && q.i > P.a && q.i <= P.b) { e = q.a.lahto; o = 'Laiva ' + q.a.lL + ' lähtee klo ' + kello(q.a.lK) + ', paljon matkustajia: ' + q.t.n; } }
  return o || (T.some(q => q.t.lautta && q.a.tulo > .3 && q.i >= P.a && q.i <= P.b) ? 'Kauppatorin lautan matkustajia on liikkeellä' : null);
}
// ---------- matkalaukut: pystyssä vierellä odottaessa, kallellaan perässä kävellessä ----------
let IM = null; const m4 = new THREE.Matrix4(), a4 = new THREE.Matrix4(), e1 = new THREE.Euler(), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), c1 = new THREE.Color();
export function alusta(S) {
  const vari = (g, c) => { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); const k = new THREE.Color(c), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) k.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, O = [vari(RB(.36, .56, .23, .045, 0, .35, 0), '#ffffff')];
  for (const s of [-1, 1]) { for (let i = -2; i <= 2; i++) O.push(vari(RB(.022, .47, .012, .005, i * .062, .35, s * .117), '#d2d2d2')); for (const z of [-.08, .08]) O.push(vari(CY(.034, .024, 0, 0, 0, 10).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(s * .14, .034, z), '#1a1b1d')); O.push(vari(RB(.014, .37, .014, .004, s * .085, .815, .075), '#c4c8cb')); } O.push(vari(RB(.2, .03, .03, .012, 0, 1.0, .075), '#1b1c1e'), vari(RB(.13, .02, .03, .008, 0, .645, 0), '#1b1c1e'));
  IM = new THREE.InstancedMesh(mergeGeometries(O), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .05 }), 110); IM.count = 0; IM.frustumCulled = false; IM.castShadow = IM.receiveShadow = true; IM.setColorAt(0, c1.set('#ffffff')); S.add(IM);
}
export function piirra(l, dt = 0) { if (!IM) return; let n = 0; for (const o of l || []) { if (!o.mv || n >= 110) continue; const k = o.mvK = (o.mvK ?? (o.v > .1 ? 1 : 0)) + ((o.v > .1 ? 1 : 0) - (o.mvK ?? 0)) * Math.min(1, dt * 7); m4.makeRotationFromQuaternion(q1.setFromAxisAngle(UP, o.th)); m4.setPosition(o.x, o.y, o.z); a4.compose(v1.set(.33 - .08 * k, 0, .02 + .56 * k), q1.setFromEuler(e1.set(-.56 * k, 0, 0)), v2.setScalar(o.mk || 1)); m4.multiply(a4); IM.setMatrixAt(n, m4); IM.setColorAt(n++, c1.set(o.mv)); } IM.count = n; IM.instanceMatrix.needsUpdate = true; if (IM.instanceColor) IM.instanceColor.needsUpdate = true; }
