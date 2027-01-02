// Museoraitiovaunu 50 (1909), "pikkuruotsalainen": kaksiakselinen puukorinen vaunu. Mitat piirroksesta "Vaunu 50, pohja ja julkisivu 1/40", leveys 2,00 m
import * as THREE from 'three';
import { vari, rnd, clamp } from './maailma.js';
import { aaltoile, B, RB, CY, SP, putki, mergeGeometries, lasi, STD, em, istuja, seisoja, sisamat, vaki, spotti, tiivista, ajovalot, ohjaamoValo, sisavalossa, kyltti } from './ajoneuvot.js';
import { vauUni, lommoGL } from './vauriot.js';
import { teePaperit } from './paperit.js';
import { teePyyhin, pyyhinAine } from './pyyhin.js';

const PI = Math.PI, KERMA = '#d8c48a', VIHREA = '#1d3b2b', KULTA = '#c9a24a', PUU = '#ad6f35', TPUU = '#74481f';
// korin mitat metreinä: z keulasta taaksepäin, keskikohta 0
const F = -4.145, Z1 = -3.783, Z2 = -3.237, D0 = -3.192, D1 = -2.455, ZV = -2.42, PL = .70, SL = .84, ALA = .868, VY0 = 1.765, VY1 = 1.856, IKY = 2.868, RY = 2.944, LH = 4.285, AKS = .95, OZ = (D0 + D1) / 2;
const NURKKA = [[1, D1], [.943, Z2], [.905, Z1], [.47, F], [-.47, F], [-.905, Z1], [-.943, Z2], [-1, D1]];

// puun syyt kulkevat kappaleen pisimmän mitan suuntaan
const syy = g => { g.computeBoundingBox(); const a = g.boundingBox.min, b = g.boundingBox.max, l = [b.x - a.x, b.y - a.y, b.z - a.z], m = l.indexOf(Math.max(...l)), p = g.attributes.position, u = new Float32Array(p.count * 2), r = Math.random() * 7; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; u[i * 2] = q[m] * .45 + r; u[i * 2 + 1] = (q[(m + 1) % 3] + q[(m + 2) % 3]) * 1.9 + r; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
let puuK = null;
const puuKuva = () => { if (puuK) return puuK; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#e9dccb'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 260; i++) { const y = Math.random() * 256, a = .05 + Math.random() * .2, f = Math.random() * 6; g.strokeStyle = Math.random() < .7 ? `rgba(70,32,10,${a})` : `rgba(255,236,205,${a})`; g.lineWidth = .5 + Math.random() * 2; g.beginPath(); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 512 * 2 * PI + f) * 3); g.stroke(); } const t = puuK = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// ikkuna-aukko: u0..u1, y0..y1, yläkulmat pyöristetty säteellä r, alakulmat säteellä ra
const polku = (S, u0, u1, y0, y1, r, ra = .02) => { S.moveTo(u0 + ra, y0); S.lineTo(u1 - ra, y0); S.quadraticCurveTo(u1, y0, u1, y0 + ra); S.lineTo(u1, y1 - r); S.absarc(u1 - r, y1 - r, r, 0, PI / 2, false); S.lineTo(u0 + r, y1); S.absarc(u0 + r, y1 - r, r, PI / 2, PI, false); S.lineTo(u0, y0 + ra); S.quadraticCurveTo(u0, y0, u0 + ra, y0); return S; };
// taso kahden pohjapiirroksen pisteen välillä: paikallinen x kulkee a -> b, y ylös, z ulos korista
const kanta = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); const X = new THREE.Vector3(dx / l, 0, dz / l), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3().crossVectors(X, Y), m = new THREE.Matrix4().makeBasis(X, Y, Z); m.setPosition(a[0], 0, a[1]); return [m, l]; };
const reika = (S, h) => { S.holes.push(polku(new THREE.Path(), ...h)); return S; };
const suora = (u0, u1, y0, y1) => new THREE.Shape([[u0, y0], [u1, y0], [u1, y1], [u0, y1]].map(p => new THREE.Vector2(...p)));
const paksu = (S, d, z = 0) => new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, z);
// kultaviiva paneelin reunassa
const viivat = (u0, u1, y0, y1, z, m = .045, w = .011) => [[u0 + m, u1 - m, y0 + m], [u0 + m, u1 - m, y1 - m]].map(([a, b, y]) => B(b - a, w, .004, (a + b) / 2, y, z)).concat([u0 + m, u1 - m].map(u => B(w, y1 - y0 - 2 * m, .004, u, (y0 + y1) / 2, z)));
function taulu(w, h, piirra) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.uusi = (...a) => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); piirra(g, w, h, ...a); t.needsUpdate = true; }; return t; }
const KIRJ = 'Georgia, "Times New Roman", serif';
const tekstiin = (g, t, w, h, k = .62) => { let s = h * k; g.font = `${s}px ${KIRJ}`; const l = g.measureText(t).width; if (l > w * .92) { s *= w * .92 / l; g.font = `${s}px ${KIRJ}`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h * .53); };
const kilpiK = (g, w, h, t) => { g.fillStyle = '#14231b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = h * .035; g.strokeRect(h * .08, h * .08, w - h * .16, h * .84); g.fillStyle = '#ecc963'; tekstiin(g, t, w, h); };

export function teeVanhaRatikka(nro, paate, muu) {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const l = { head: em('#ffe9b8', 1.2), jarru: em('#ff0d06', .3), yla: em('#ff1408', 0), ydin: em('#ff6a3c', 0), left: em('#ff8a00', 0), right: em('#ff8a00', 0) }, lv = em('#ffd79a', 0);
  // aineet: maali lommoutuu törmäyksessä kuten muissakin vaunuissa
  const maali = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .36, clearcoat: .8, clearcoatRoughness: .16, side: THREE.DoubleSide }); const vau = maali.userData.vau = vauUni(); maali.onBeforeCompile = s => { lommoGL(s, vau); aaltoile(s, .006); }; maali.customProgramCacheKey = () => 'vanhamaali';
  const puu = sisavalossa(new THREE.MeshPhysicalMaterial({ map: puuKuva(), vertexColors: true, roughness: .5, clearcoat: .3, clearcoatRoughness: .3, envMapIntensity: .6, side: THREE.DoubleSide }), 1.05, .5), sis = sisavalossa(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide }), .95, .6), mes = sisavalossa(new THREE.MeshStandardMaterial({ color: '#d0a24a', roughness: .28, metalness: .85 }), .2, .5), rauta = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .1 }), lasiM = lasi(.16);
  const P = [], W = [], S = [], R = [], BR = [], L = [], GL = [];
  const p = (g, c) => P.push(vari(g, c)), w = (g, c = PUU) => W.push(syy(vari(g, c))), s = (g, c) => S.push(vari(g, c)), r = (g, c) => R.push(vari(g, c));

  // ---------- seinä: maalattu ulkopuoli, puinen sisäpuoli, karmit ja lasi ----------
  // aukot [u0, u1, y0, y1, kaarisäde, alasäde]; oik = taso, jonka z osoittaa ulos
  const seina = (a, b, y0, y1, aukot, K = m => m) => { const [m, len] = kanta(a, b), S1 = suora(0, len, y0, y1), S2 = suora(0, len, y0, y1); for (const q of aukot) { reika(S1, q); reika(S2, q); } const A = (g) => K(g.applyMatrix4(m));
    p(A(paksu(S1, .07, -.07)), KERMA); w(A(paksu(S2, .016, -.088)), TPUU);
    for (const q of aukot) { const o = .032, S3 = polku(new THREE.Shape(), q[0] - .004, q[1] + .004, q[2] - .004, q[3] + .004, q[4]); S3.holes.push(polku(new THREE.Path(), q[0] + o, q[1] - o, q[2] + o, q[3] - o, Math.max(.03, q[4] - o))); w(A(paksu(S3, .034, -.062)), TPUU); GL.push(A(new THREE.ShapeGeometry(polku(new THREE.Shape(), q[0] + o - .004, q[1] - o + .004, q[2] + o - .004, q[3] - o + .004, Math.max(.03, q[4] - o)), 6).translate(0, 0, -.045))); }
    return [A, len]; };
  const paneeli = (A, u0, u1, y0, y1, viiva = 1) => { p(A(B(u1 - u0, y1 - y0, .014, (u0 + u1) / 2, (y0 + y1) / 2, .006)), VIHREA); if (viiva) for (const g of viivat(u0, u1, y0, y1, .0145)) p(A(g), KULTA); };

  // ---------- matkustamon kyljet: iso, pieni ja iso ikkuna ----------
  const nroT = taulu(128, 80, (g, a, b) => { g.fillStyle = '#e2bb55'; g.font = `bold 66px ${KIRJ}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('50', a / 2, b * .54); }); nroT.uusi(); const nroM = new THREE.MeshStandardMaterial({ map: nroT, alphaTest: .4, roughness: .4 }), NR = [];
  const IK = [[-2.302, -.5, VY1 + .01, IKY, .13], [-.417, .423, VY1 + .01, IKY, .09], [.5, 2.302, VY1 + .01, IKY, .13]];
  for (const x of [1, -1]) { const a = x > 0 ? [1, -D1] : [-1, D1], b = x > 0 ? [1, D1] : [-1, -D1], U = z => x > 0 ? -z - D1 : z - D1; // u kulkee niin, että z osoittaa ulos
    const [A] = seina(a, b, ALA, RY, IK.map(q => { const u = [U(q[0]), U(q[1])].sort((m, n) => m - n); return [u[0], u[1], q[2], q[3], q[4]]; }));
    for (const [z0, z1] of [[-2.37, -.485], [-.445, .445], [.485, 2.37]]) { const u = [U(z0), U(z1)].sort((m, n) => m - n); paneeli(A, u[0], u[1], 1.2, VY0 - .006); paneeli(A, u[0], u[1], ALA + .012, 1.11, 0); }
    for (const [y0, y1, d] of [[1.116, 1.196, .024], [VY0, VY1, .034], [ALA - .02, ALA + .012, .02]]) p(A(B(-2 * D1, y1 - y0, d + .01, -D1, (y0 + y1) / 2, d / 2)), KERMA);
    for (const z of [-2.39, -.465, .465, 2.39]) p(A(B(.036, VY0 - ALA, .03, U(z), (VY0 + ALA) / 2, .008)), KERMA);
    for (const z of [-2.16, 2.16]) { const g = new THREE.PlaneGeometry(.26, .165).translate(U(z), 1.5, .0165); NR.push(A(g)); }
    // penkki koko matkustamon pituudelta: rimat, selkänoja ja messinkiset käsinojat
    { const N = muu ? 4 : 8, sx = q => x * q; for (let i = 0; i < N; i++) { const u = (i + .5) / N; w(RB(.5 / N - .008, .024, 4.56, .006, sx(.415 + u * .49), SL + .44 + .018 * Math.cos(u * 3.1), 0), i % 2 ? '#b4702f' : '#a9662b'); } const M = muu ? 3 : 7; for (let i = 0; i < M; i++) { const u = (i + .5) / M; w(RB(.022, .4 / M - .008, 4.56, .006, sx(.872 + .03 * u), SL + .5 + u * .42, 0), i % 2 ? '#b4702f' : '#a9662b'); }
      w(B(.02, .36, 4.56, sx(.47), SL + .2, 0), TPUU); w(B(.05, .05, 4.56, sx(.425), SL + .4, 0), PUU);
      if (!muu) for (const z of [-2.2, -1.1, 0, 1.1, 2.2]) BR.push(putki([[sx(.86), SL + .47, z - .02], [sx(.84), SL + .7, z], [sx(.66), SL + .74, z], [sx(.5), SL + .66, z], [sx(.46), SL + .47, z + .02]], .009, 6)); } }

  // ---------- päädyt: viisi taitettua seinää, käännettävä vaunu on kummastakin päästä samanlainen ----------
  const ovet = [], kadet = [], kampi = new THREE.Group(), jarruK = new THREE.Group(), suunK = new THREE.Group();
  for (const paa of [0, 1]) { const K = g => paa ? g.rotateY(PI) : g, n = NURKKA;
    // pisteet kulkevat oikealta vasemmalle, jolloin tason z osoittaa ulos
    for (const [i, y0i] of [[1, .6], [2, .6], [3, .6], [4, .6], [5, .6]]) { const a = n[i], b = n[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), kesk = i === 3, m = kesk ? .055 : .05, h = [m, len - m, 1.825, IKY, kesk ? .1 : .15];
      const [A] = seina(a, b, y0i, RY, [h], K); paneeli(A, .028, len - .028, .72, 1.7); p(A(B(len + .03, .085, .06, len / 2, 1.757, .012)), KERMA); p(A(B(len + .01, .04, .03, len / 2, 1.708, .006)), KERMA); p(A(B(len, .03, .025, len / 2, .705, .004)), KERMA);
      if (kesk) w(A(B(len - .1, .034, .04, len / 2, 2.035, -.045)), TPUU); // keski-ikkunan alaruutu
      if (i === 2 || i === 4) NR.push(A(new THREE.PlaneGeometry(.27, .17).translate(len / 2, 1.3, .0165)));
      for (const u of [0, len]) { const q = A(CY(.027, 2.34, u, .6 + 1.17, 0, 8)); p(q, KERMA); } }
    // oviaukon yläpuoli ja pielet
    for (const x of [1, -1]) { const a = x > 0 ? n[0] : n[6], b = x > 0 ? n[1] : n[7], [m, len] = kanta(a, b); p(K(B(len, RY - 2.868, .07, len / 2, (RY + 2.868) / 2, -.035).applyMatrix4(m)), KERMA); w(K(B(len, RY - 2.868, .016, len / 2, (RY + 2.868) / 2, -.08).applyMatrix4(m)), TPUU);
      p(K(B(.075, RY - PL, .1, x * .952, (RY + PL) / 2, D1 - .02)), KERMA);
      for (const z of [D0 + .03, D1 - .09]) BR.push(K(putki([[x * (z < -3 ? .99 : 1.03), 1.05, z], [x * (z < -3 ? 1.03 : 1.07), 1.1, z], [x * (z < -3 ? 1.03 : 1.07), 2.05, z], [x * (z < -3 ? .99 : 1.03), 2.1, z]], .013, 7)));
      // astin ja sen kannattimet
      w(K(B(.3, .035, .72, x * 1.09, .375, OZ)), '#6e5136'); r(K(B(.3, .012, .74, x * 1.09, .352, OZ)), '#26292a'); for (const z of [D0 + .05, D1 - .05]) r(K(B(.03, .36, .05, x * .97, .54, z)), '#2b2e2f'); r(K(B(.02, .3, .72, x * .955, .54, OZ)), '#20362a');
      // ovi: kaksi taittuvaa lehteä. Oikean puolen ovet avautuvat, vasemman puolen ovet pysyvät kiinni
      const oik = (x > 0) !== !!paa, D = new THREE.Group(), e1 = new THREE.Group(), e2 = new THREE.Group(), lev = .355, ve = [], wo = [], vi = [], la = [];
      const lehti = g0 => { const S_ = suora(0, lev, PL + .02, 2.85); reika(S_, [.05, lev - .05, 1.86, 2.78, .06]); g0.push(paksu(S_, .03, -.015)); ve.push(B(lev - .08, .86, .036, lev / 2, 1.28, 0)); vi.push(...[1, -1].flatMap(q => viivat(.04, lev - .04, .85, 1.71, q * .0185, .03, .008))); la.push(new THREE.ShapeGeometry(polku(new THREE.Shape(), .048, lev - .048, 1.858, 2.782, .06), 4)); }; lehti(wo);
      const ryh = (wood, green, line, glass) => { const o = new THREE.Group(), X = g => g.clone().rotateY(-PI / 2); o.add(new THREE.Mesh(mergeGeometries([vari(X(green), VIHREA), ...line.map(g => vari(X(g), KULTA)), vari(X(wood), '#6b3a1e')]), maali), new THREE.Mesh(X(glass), lasiM)); o.children[1].renderOrder = 3; o.children[0].castShadow = true; return o; };
      e1.add(ryh(wo[0], ve[0], vi, la[0])); e2.add(ryh(wo[0], ve[0], vi, la[0])); e2.position.z = lev; e1.add(e2); D.add(e1); D.position.set(x * .925, 0, D0 + .015); D.rotation.y = x * .07; const kt = new THREE.Group(); if (paa) kt.rotation.y = PI; kt.add(D); body.add(kt);
      if (oik) ovet.push({ zz: paa ? -OZ : OZ, luk: null, aseta(v) { const q = v * v * (3 - 2 * v) * 1.5; e1.rotation.y = -x * q; e2.rotation.y = x * q * 1.96; } }); }
    // lattia ja puskurilevy piirroksen kaarella
    { const S_ = new THREE.Shape(), k = new THREE.SplineCurve([[.97, -3.24], [1.09, -3.48], [1.03, -3.76], [.8, -4.06], [.45, -4.235], [0, -4.287], [-.45, -4.235], [-.8, -4.06], [-1.03, -3.76], [-1.09, -3.48], [-.97, -3.24]].map(q => new THREE.Vector2(...q))).getPoints(40); S_.setFromPoints(k); p(K(new THREE.ExtrudeGeometry(S_, { depth: .1, bevelEnabled: false }).rotateX(PI / 2).translate(0, .7, 0)), '#2a2d2b'); const S2 = new THREE.Shape(n.map(q => new THREE.Vector2(q[0] * .985, q[1] + (q[1] === F ? .02 : 0)))); w(K(new THREE.ExtrudeGeometry(S2, { depth: .05, bevelEnabled: false }).rotateX(PI / 2).translate(0, PL + .006, 0)), '#7b6a58');
      // ohjaamon katto: lakattu paneeli ja kaaret
      const S3 = new THREE.Shape(n.map(q => new THREE.Vector2(q[0] * .96, q[1] + .03))); w(K(new THREE.ExtrudeGeometry(S3, { depth: .02, bevelEnabled: false }).rotateX(PI / 2).translate(0, 2.945, 0)), '#8a4d26'); if (!muu) { for (let i = -8; i <= 8; i++) w(K(B(.008, .006, 1.25, i * .1, 2.922, -3.1)), '#3b1f10'); for (const z of [-3.5, -2.95]) w(K(RB(1.75, .045, .05, .012, 0, 2.905, z)), TPUU); } }
    // väliseinä: liukuoven aukko, kapeat ikkunat ja ilmanvaihtoritilä
    { const Q = suora(-.92, .92, SL - .02, 3.1), a = new THREE.Path([[-.44, SL - .02], [.44, SL - .02], [.44, 2.76], [-.44, 2.76]].map(q => new THREE.Vector2(...q))); Q.holes.push(a); reika(Q, [.53, .83, 1.86, 2.7, .05]); reika(Q, [-.83, -.53, 1.86, 2.7, .05]); w(K(paksu(Q, .06, ZV - .03)), TPUU); for (const x of [-1, 1]) { GL.push(K(new THREE.PlaneGeometry(.3, .84).translate(x * .68, 2.28, ZV))); w(K(B(.3, .62, .075, x * .68, 1.3, ZV)), PUU); w(K(B(.05, 1.95, .085, x * .47, 1.8, ZV)), PUU); }
      w(K(B(.98, .07, .09, 0, 2.79, ZV)), PUU); w(K(B(1.1, .36, .05, 0, 3.27, ZV)), TPUU); w(K(B(.8, .17, .064, 0, 2.97, ZV)), '#3a1d0f'); for (let i = -4; i <= 4; i++) w(K(B(.055, .11, .075, i * .083, 2.97, ZV)), '#22110a');
      if (!muu) { for (const x of [-.37, .37]) BR.push(K(putki([[x, 1.3, ZV + .05], [x, 1.35, ZV + .09], [x, 1.9, ZV + .09], [x, 1.95, ZV + .05]], .012))); } }
    // ajovalo matalalla keskellä, kromattu rengas; perässä punainen valo
    { const z = F - .02, e = K(SP(.095, 0, 1.18, z - .05, 1, 1, .4)); BR.push(K(new THREE.TorusGeometry(.105, .016, 10, 30).translate(0, 1.18, z - .05)), K(CY(.1, .1, 0, 0, 0, 24, .085).rotateX(PI / 2).translate(0, 1.18, z))); const o = new THREE.Mesh(e, paa ? STD("#50504a", .2, .3) : l.head); body.add(o); if (paa) { body.add(new THREE.Mesh(K(SP(.045, .36, .98, z - .005, 1, 1, .5)), l.jarru)); BR.push(K(new THREE.TorusGeometry(.05, .008, 8, 22).translate(.36, .98, z - .012))); } }
    // kytkin, puskuri ja esteenraivain
    r(K(B(.09, .07, .42, 0, .6, F - .18)), '#1e2122'); r(K(RB(.36, .12, .05, .02, 0, .6, F - .4)), '#1e2122'); r(K(CY(.03, .16, 0, .64, F - .33, 10)), '#3a3e40');
    for (const y of [.16, .25, .34]) r(K(B(1.5, .035, .03, 0, y, -3.28)), '#b9bdb6'); for (const x of [-.7, -.35, 0, .35, .7]) r(K(B(.04, .46, .03, x, .36, -3.27)), '#b9bdb6'); for (const x of [-.72, .72]) r(K(B(.05, .06, 1.25, x, .58, -2.75)), '#8f948e'); }

  // ---------- matkustamon lattia ja katto ----------
  s(B(1.84, .04, 4.84, 0, SL - .02, 0), '#4b565c'); if (!muu) for (let i = -11; i <= 11; i++) s(B(.017, .012, 4.8, i * .034, SL + .004, 0), '#7c8b93');
  { const V = '#ece6d8', Y0 = RY - .03, kaari = (x0, y0, x1, y1, xk, yk) => { const N = 6, g = []; for (let i = 0; i < N; i++) { const f = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * xk + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * yk + u * u * y1], a = f(i / N), b = f((i + 1) / N), d = Math.hypot(b[0] - a[0], b[1] - a[1]); g.push(B(d + .004, .012, 4.84).rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)); } return g; };
    for (const x of [-1, 1]) { for (const g of kaari(x * .92, Y0 - .06, x * .55, 3.12, x * .84, 3.1)) s(g, V); w(B(.05, .06, 4.84, x * .55, 3.13, 0), TPUU); w(B(.03, .05, 4.84, x * .9, 2.9, 0), TPUU); w(B(.03, .045, 4.84, x * .535, 3.42, 0), TPUU); }
    for (const g of kaari(-.55, 3.395, .55, 3.395, 0, 3.47)) s(g, V); }
  // ulkokatto: räystäs, kaareva kate ja kattolyhty
  { const AA = [...NURKKA, ...NURKKA.map(q => [-q[0], -q[1]])], ulos = (q, d) => { const zz = clamp(q[1], -3, 3), h = Math.hypot(q[0], q[1] - zz) || 1; return [q[0] + q[0] / h * d, q[1] + (q[1] - zz) / h * d]; }, H = []; for (let i = 0; i < AA.length; i++) { const a = ulos(AA[i], .05), b = ulos(AA[(i + 1) % AA.length], .05), N = 6; for (let k = 0; k < N; k++) H.push([a[0] + (b[0] - a[0]) * k / N, a[1] + (b[1] - a[1]) * k / N]); }
    const S_ = new THREE.Shape(H.map(q => new THREE.Vector2(...q))); S_.holes.push(new THREE.Path([[-.93, -2.43], [.93, -2.43], [.93, 2.43], [-.93, 2.43]].map(q => new THREE.Vector2(...q)))); p(new THREE.ExtrudeGeometry(S_, { depth: .035, bevelEnabled: false }).rotateX(PI / 2).translate(0, 2.978, 0), '#6d4a25'); const N = H.length, M = 8, pos = [], ix = []; const rn = [[1, 2.978], [1, 3.045]].map(([, y]) => H.map(q => [q[0], y, q[1]])); for (let j = 1; j <= M; j++) { const u = j / M, e = Math.sin(u * PI / 2); rn.push(H.map(q => { const bx = clamp(q[0], -.57, .57), bz = clamp(q[1], D1, -D1); return [q[0] + (bx - q[0]) * u, 3.045 + .17 * e, q[1] + (bz - q[1]) * u]; })); }
    for (const a of rn) for (const q of a) pos.push(...q); for (let j = 0; j < rn.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; ix.push(a, a + N, b, b, a + N, b + N); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); p(g, '#3d423f');
    for (const x of [1, -1]) { const a = x > 0 ? [.57, -D1] : [-.57, D1], b = x > 0 ? [.57, D1] : [-.57, -D1], [m] = kanta(a, b), Q = suora(0, -2 * D1, 3.05, 3.446), ak = [0, 1, 2, 3, 4].map(i => [.155 + i * .933, 1.02 + i * .933 - .003, 3.235, 3.413, .015]); for (const q of ak) { reika(Q, q); GL.push(new THREE.PlaneGeometry(q[1] - q[0], .178).translate((q[0] + q[1]) / 2, 3.324, -.02).applyMatrix4(m)); } p(paksu(Q, .03, -.03).applyMatrix4(m), '#6b4422'); s(paksu(Q, .006, -.038).applyMatrix4(m), '#ece6d8'); }
    for (const z of [D1, -D1]) p(B(1.14, .4, .03, 0, 3.25, z), '#4a3a22');
    const K_ = new THREE.Shape(); K_.moveTo(-.66, 3.444); K_.lineTo(.66, 3.444); K_.lineTo(.66, 3.475); K_.quadraticCurveTo(0, 3.655, -.66, 3.475); K_.closePath(); p(new THREE.ExtrudeGeometry(K_, { depth: 5.45, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -2.726), '#3d423f'); for (const x of [-.665, .665]) p(B(.02, .035, 5.45, x, 3.46, 0), KERMA); for (const z of [-2.73, 2.73]) p(B(1.3, .035, .02, 0, 3.46, z), KERMA); }
  // reittikilvet katolla: sivuilla koko linja, päissä määränpää
  // määränpää maalattuna puukilpeen ja linjan numero emalikilvessä; oikealla kyljellä suomeksi, vasemmalla ruotsiksi
  const AIKA = { Ruusulankatu: 'Töölö' }, reT = taulu(1536, 96, kilpiK), rsT = taulu(1536, 96, kilpiK), paT = taulu(640, 144, kilpiK), kT = q => AIKA[q] || q; reT.uusi('Töölö  –  Sörnäinen  –  Arabia'); rsT.uusi('Tölö  –  Sörnäs  –  Arabia'); paT.uusi(kT(paate));
  const emT = taulu(192, 192, (g, a) => { g.fillStyle = '#f4f1e6'; g.beginPath(); g.arc(a / 2, a / 2, a * .48, 0, 7); g.fill(); g.strokeStyle = '#15171a'; g.lineWidth = a * .045; g.beginPath(); g.arc(a / 2, a / 2, a * .43, 0, 7); g.stroke(); g.fillStyle = '#15171a'; g.font = `bold ${a * .62}px ${KIRJ}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nro, a / 2, a * .54); }); emT.uusi(); const emM = new THREE.MeshStandardMaterial({ map: emT, alphaTest: .5, roughness: .22 });
  for (const q of [1, -1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(.17, 32), emM); m.position.set(0, 3.53, q * 3.915); m.rotation.y = q > 0 ? 0 : PI; body.add(m); p(CY(.175, .02, 0, 0, 0, 32).rotateX(PI / 2).translate(0, 3.53, q * 3.9), '#2a2d2b'); } const kiM = t => new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .12 }), reM = kiM(reT), rsM = kiM(rsT), paM = kiM(paT);
  for (const x of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .212), x > 0 ? reM : rsM); m.position.set(x * .862, 3.2, 0); m.rotation.set(-.12, x * PI / 2, 0, 'YXZ'); body.add(m); p(B(.022, .23, 3.44, x * .846, 3.2, 0).applyMatrix4(new THREE.Matrix4()), '#3a2a16'); for (const z of [-1.5, -.5, .5, 1.5]) r(B(.2, .025, .03, x * .76, 3.17, z), '#26292a');
    const e = new THREE.Mesh(new THREE.PlaneGeometry(.95, .214), paM); e.position.set(0, 3.22, x * 3.91); e.rotation.y = x > 0 ? 0 : PI; body.add(e); p(RB(1.0, .25, .05, .015, 0, 3.22, x * 3.88), '#3a2a16'); for (const q of [-.36, .36]) r(B(.04, .14, .04, q, 3.08, x * 3.86), '#26292a'); }

  // ---------- alusta: niitattu ristikkokehys, kaksi akselia, moottorit ----------
  const HA = '#aeb3ab', pyorat = [];
  for (const x of [-.8, .8]) { r(B(.05, .07, 3.9, x, .78, 0), HA); r(B(.045, .05, 2.9, x, .36, 0), HA); for (const z of [-1.9, -1.45, -.45, 0, .45, 1.45, 1.9]) r(B(.04, .42, .05, x, .57, z), HA); for (const q of [-1, 1]) { const t = (z0, y0, z1, y1) => { const d = Math.hypot(z1 - z0, y1 - y0); r(B(.03, .035, d).rotateX(-Math.atan2(y1 - y0, z1 - z0)).translate(x, (y0 + y1) / 2, (z0 + z1) / 2), HA); }; t(0, .38, q * .45, .76); t(q * 1.45, .76, q * 1.9, .5); t(q * 1.9, .5, q * 2.1, .74); r(B(.07, .24, .26, x, .42, q * AKS), '#8c918a'); r(CY(.075, .05, 0, 0, 0, 16).rotateZ(PI / 2).translate(x + Math.sign(x) * .05, .4, q * AKS), '#70756f'); /* lehtijouset */ for (let i = 0; i < 4; i++) r(B(.045, .016, .72 - i * .15, x, .69 - i * .018, q * AKS), '#33383a'); }
    if (!muu) for (let z = -1.85; z < 1.9; z += .185) r(SP(.011, x + Math.sign(x) * .026, .78, z), '#d3d7cf'); }
  r(B(1.5, .1, 4.9, 0, .83, 0), '#26292a'); for (const q of [-1, 1]) { r(RB(.72, .42, .55, .08, 0, .44, q * .48), '#1f2223'); r(RB(.5, .3, .5, .04, 0, .55, q * 2.5), '#26292a'); }
  { const g = [CY(.4, .07, 0, 0, 0, 30).rotateZ(PI / 2), CY(.425, .022, 0, 0, 0, 30).rotateZ(PI / 2).translate(-.04, 0, 0), CY(.1, .13, 0, 0, 0, 14).rotateZ(PI / 2)].map((g, i) => vari(g, ['#6d7275', '#8d9396', '#44494c'][i])); for (let i = 0; i < 6; i++) g.push(vari(CY(.05, .075, 0, 0, 0, 10).rotateZ(PI / 2).translate(0, Math.cos(i * PI / 3) * .24, Math.sin(i * PI / 3) * .24), '#1c1f20')); const pg = mergeGeometries(g); for (const z of [-AKS, AKS]) for (const q of [-1, 1]) { const o = new THREE.Mesh(pg, rauta); o.position.set(q * .5, .4, z); if (q < 0) o.rotation.z = PI; o.userData.q = q; body.add(o); pyorat.push(o); } }

  // ---------- valaisimet, hihnat ja virroitin ----------
  const lam = []; const lamppu = (x, y, z, k = 1) => { BR.push(CY(.1 * k, .035, x, y, z, 20, .065 * k), CY(.05 * k, .05, x, y - .035, z, 16)); lam.push(SP(.058 * k, x, y - .1 * k, z)); }; for (const z of [-1.5, 0, 1.5]) lamppu(0, 3.475, z, 1.1); for (const z of [-1.95, 1.95]) for (const x of [-.72, .72]) lamppu(x, 3.0, z, .8);
  if (!muu) for (const x of [-.47, .47]) { BR.push(CY(.011, 4.8, 0, 0, 0, 8).rotateX(PI / 2).translate(x, 2.985, 0)); for (const z of [-2, -1.5, -1, -.5, 0, .5, 1, 1.5, 2]) { s(putki([[x, 2.99, z], [x, 2.78, z]], .009, 5), '#2c1a10'); s(new THREE.TorusGeometry(.055, .011, 7, 18).rotateY(PI / 2).translate(x, 2.725, z), '#3a2113'); } w(B(.02, .02, 4.8, x, 3.06, 0), TPUU); }
  const virr = new THREE.Group(), VK = 5.68, vy = 3.66; virr.position.set(0, vy, -.35); body.add(virr); { const m = STD('#33383a', .45, .6), h = VK - vy; virr.add(new THREE.Mesh(mergeGeometries([putki([[-.42, .02, 0], [-.5, h * .55, .55], [-.62, h - .1, 1.05], [-.5, h - .01, 1.1], [0, h, 1.1], [.5, h - .01, 1.1], [.62, h - .1, 1.05], [.5, h * .55, .55], [.42, .02, 0]], .016), putki([[-.47, h * .32, .32], [.47, h * .32, .32]], .012), putki([[-.55, h * .72, .74], [.55, h * .72, .74]], .012), CY(.02, .95, 0, 0, 0, 8).rotateZ(PI / 2).translate(0, .02, 0)]), m)); for (const x of [-.4, .4]) { r(B(.07, .1, .9, x, 3.6, -.1), '#2b2e2f'); BR.push(CY(.025, .06, x, 3.66, -.35, 10)); } for (const z of [-.45, .25]) r(B(.95, .05, .07, 0, 3.64, z), '#2b2e2f'); }
  // matkustajat: 20 istumapaikkaa pitkittäispenkeillä, seisomapaikat käytävällä ja takasillalla
  const istu = [], seiso = []; for (const x of [1, -1]) for (let i = 0; i < 10; i++) istu.push([x * .7, SL + .5, -2.02 + i * .449, x * PI / 2]); for (let i = 0; i < 10; i++) seiso.push([i % 2 ? .13 : -.13, SL, -1.9 + i * .43, rnd(6)]); for (const q of [[-.4, 3.0], [.05, 3.35], [-.45, 3.5], [.42, 3.6], [0, 3.8], [-.1, 2.85]]) seiso.push([q[0], PL, q[1], rnd(6)]);
  const vk = [vaki(istu, istuja, body), vaki(seiso, seisoja, body)];
  // kuljettaja seisoo etusillalla, rahastaja takasillalla
  const ukko = (x, y, z, th) => { const g = mergeGeometries([vari(seisoja.v.clone(), '#1f2a3c'), seisoja.p.clone(), vari(CY(.115, .07, 0, 1.74, .005, 18, .135), '#1a2333'), vari(RB(.17, .012, .09, .004, 0, 1.712, -.125), '#0d0f12')]); const m = new THREE.Mesh(g.rotateY(th).translate(x, y, z), sisamat()); body.add(m); return m; };
  const kuskiH = ukko(0, PL, -3.3, 0); ukko(.55, PL, 3.05, -.7); let kuskiP = 0;

  // ---------- ohjaamo: puinen hylly, ajokytkin vasemmalla, käsijarrun kampi oikealla ----------
  const cab = new THREE.Group(); body.add(cab); for (const paa of [0, 1]) { const K = g => paa ? g.rotateY(PI) : g;
    const H = new THREE.Shape([[.86, -3.42], [.83, -3.74], [.42, F + .085], [-.42, F + .085], [-.83, -3.74], [-.86, -3.42], [-.7, -3.42], [-.66, -3.66], [-.34, F + .37], [.34, F + .37], [.66, -3.66], [.7, -3.42]].map(q => new THREE.Vector2(...q))); w(K(new THREE.ExtrudeGeometry(H, { depth: .035, bevelEnabled: false }).rotateX(PI / 2).translate(0, 1.79, 0)), '#8a4f22');
    // ajokytkimen kaappi, jossa messinkikansi; suunnanvaihdin sen vieressä
    w(K(B(.36, 1.05, .25, -.26, 1.23, F + .24)), '#5f3415'); BR.push(K(CY(.16, .022, -.26, 1.802, F + .25, 32)), K(CY(.05, .05, -.26, 1.82, F + .25, 18)), K(B(.1, .012, .16, .04, 1.797, F + .26)));
    BR.push(K(CY(.024, 1.15, .4, 1.3, F + .32, 14)), K(CY(.055, .03, .4, 1.805, F + .32, 20)), K(CY(.034, .1, .4, 1.84, F + .32, 16))); // jarrun akseli
    BR.push(K(putki([[.72, .78, -3.36], [.72, 1.3, -3.36], [.7, 1.5, -3.34], [.58, 1.6, -3.3], [.3, 1.62, -3.28]].map(q => [q[0], q[1], q[2] - .1]), .018, 9)));
    for (let i = 0; i < 9 && !paa; i++) { const a = -2.3 + i * .42; BR.push(B(.006, .004, .028, 0, 1.815, 0).translate(0, 0, .135).rotateY(a).translate(-.26, 0, F + .25)); }
    w(K(B(.3, .16, .12, .5, 2.84, -3.62)), '#2a160c'); BR.push(K(CY(.012, .12, .5, 2.74, -3.56, 8))); /* pääkatkaisija katossa */ lamppu(0, 2.9, (paa ? -1 : 1) * -3.02, .75); }
  // kammet liikkuvat ajon mukana
  const varsi = (pit, kork) => new THREE.Mesh(mergeGeometries([RB(.034, .018, pit, .007, 0, 0, pit / 2), CY(.036, .034, 0, 0, 0, 18), CY(.011, .05, 0, .03, pit, 10), CY(.015, kork, 0, .05 + kork / 2, pit, 14, .019), SP(.021, 0, .055 + kork, pit)]), mes);
  kampi.add(varsi(.2, .1)); kampi.position.set(-.26, 1.855, F + .25); jarruK.add(varsi(.25, .11)); jarruK.position.set(.4, 1.9, F + .32); suunK.add(new THREE.Mesh(mergeGeometries([RB(.02, .014, .13, .005, 0, 0, .06), CY(.02, .03, 0, 0, 0, 12)]), mes)); suunK.position.set(.04, 1.82, F + .2); cab.add(kampi, jarruK, suunK);
  if (!muu) { const ky = taulu(320, 120, (g, a, b) => { g.fillStyle = '#f3f1e6'; g.fillRect(0, 0, a, b); g.strokeStyle = '#26324a'; g.lineWidth = 5; g.strokeRect(5, 5, a - 10, b - 10); g.fillStyle = '#26324a'; g.textAlign = 'center'; g.font = `bold 27px ${KIRJ}`; g.fillText('Kuljettajaa ei saa', a / 2, 46); g.fillText('puhutella', a / 2, 82); }); ky.uusi(); const q = kyltti(cab, ky, .2, .075, .69, 2.9, -3.93, 0); q.rotation.y = -Math.atan2(.362, .435); q.position.set(.66, 2.905, -3.895); q.material = new THREE.MeshStandardMaterial({ map: ky, roughness: .3 }); }

  // kuljettajan paperit puulevyillä sivuikkunoiden alaosassa: vasemmalla aikataulu, oikealla kartta
  let paperit = null; if (!muu) { paperit = teePaperit(); for (const [i, t, lev, kor] of [[4, paperit.aika, .315, .42], [2, paperit.kartta, .385, .37]]) { const [m, len] = kanta(NURKKA[i], NURKKA[i + 1]), y = 1.845 + kor / 2, A = g => g.rotateX(-.1).translate(len / 2 + (i === 2 ? .075 : -.075), y, -.15).applyMatrix4(m); // levy nojaa hieman taaksepäin
      w(A(RB(lev + .03, kor + .035, .012, .004)), PUU); BR.push(A(RB(.1, .026, .02, .005, 0, kor / 2 + .004, -.01))); const o = new THREE.Mesh(A(new THREE.PlaneGeometry(lev, kor).rotateY(PI).translate(0, -.006, -.0085)), sisavalossa(new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), .9, .7)); o.receiveShadow = true; cab.add(o); } }

  // ---------- kootaan ----------
  const M = (l_, m, c = true, rr = true) => { if (!l_.length) return null; const o = new THREE.Mesh(mergeGeometries(l_), m); o.castShadow = c; o.receiveShadow = rr; body.add(o); return o; };
  M(P, maali); M(W, puu); M(S, sis, false); M(R, rauta); M(BR, mes, false); M(lam, lv, false, false); M(NR, nroM, false); const gl = M(GL, lasiM, false, false); gl.renderOrder = 4; gl.userData.vauOhi = 1;
  let spot = null, cval = null; const pyyh = [], fz = (x) => { const a = Math.abs(x); return a < .47 ? F - .005 : F + (a - .47) / .435 * .362 - .005; };
  if (!muu) { spot = spotti(1.18, F - .3); G.add(spot, spot.target); cval = ohjaamoValo(0, 2.75, -3.1); body.add(cval); pyyh.push(teePyyhin(body, fz, { px: 0, py: 2.83, L: .36, R: .24, a: PI / 2 + .12, k: 2.9, muu, mat: pyyhinAine() })); }

  let hid = 0, jk = 0, kk = 0; const oa = {}, ob = {}, V5 = (o, v) => { const d = new THREE.Vector3(0, VK - vy, 1.1); return v.copy(virr.localToWorld(d)); };
  const T = { ratikka: true, vanha: true, paperit, ajov: 1, virta: 1, osat: [{ G, body, L: 2 * LH }], peilit: [], pyyh, tuuli: { f: fz, y0: 1.86, y1: 2.84, w: .88 }, cab, body, l, spot, pit: 2 * LH, G: new THREE.Group(), telit: [LH - AKS, LH + AKS], silma: { y: 2.36, e: LH - 3.16 },
    virtaP: v => V5(virr, v), virroitin(v) { virr.rotation.x = -.75 * v; }, valo(v) { if (cval) cval.intensity = v ? 1.6 : 0; },
    ohjaamo(v) { kuskiH.visible = !v && !kuskiP; l.head.visible = !v; }, kuskiPois(v) { kuskiP = v; kuskiH.visible = !v; }, sisaOvi() { },
    get kuljetin() { return { G, sivu: 1, F: -LH, z: OZ, seina: LH + ZV, penkki: LH - 3.3, avo: 1, L: PL, x: .94 }; },
    setOvi(v) { ovet.forEach((d, n) => d.aseta(Math.max(v?.length ? v[n] : v || 0, n ? 0 : etu))); }, kuljOvi(v) { etu = v; ovet[0].aseta(v); },
    matkustajat(n) { const a = clamp(n, 0, vk[0].N); vk[0].aseta(a); vk[1].aseta(clamp(n - a, 0, vk[1].N)); },
    sijoita(at, y, sk, kal = 0, kall = 0, kaato = 0) { const A = at(sk - LH + AKS, oa), ax = A.x, az = A.z, ya = y(sk - LH + AKS, ax, az), b = at(sk - LH - AKS, ob), yb = y(sk - LH - AKS, b.x, b.z), dx = ax - b.x, dz = az - b.z; G.position.set((ax + b.x) / 2, (ya + yb) / 2 + .02, (az + b.z) / 2); G.rotation.set(Math.atan2(ya - yb, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), 0, 'YXZ'); body.rotation.x = kal * 1.3; body.rotation.z = kall; if (kaato) { const c = Math.cos(kaato), sg = Math.sign(kaato), h = G.rotation.y, u = -sg * (1 - c); G.rotation.z = kaato; G.position.x += Math.cos(h) * u; G.position.z -= Math.sin(h) * u; G.position.y += Math.abs(Math.sin(kaato)); } },
    ovipaikat: () => ovet.map(d => d.zz),
    ovet() { const c = Math.cos(G.rotation.y), q = Math.sin(G.rotation.y); return ovet.map(d => ({ x: G.position.x + 1.5 * c + d.zz * q, z: G.position.z - 1.5 * q + d.zz * c, nx: c, nz: -q, luk: null })); },
    paivita(dt, v, st, br, bl, bk, yo) { hid -= v * dt / .4; for (const o of pyorat) o.rotation.x = hid * 1; l.jarru.emissiveIntensity = br ? 3 : this.ajov ? .5 + yo * 1.5 : .05; ajovalot(spot, l.head, this.ajov, yo, 300); lv.emissiveIntensity = (.9 + yo * 1.6) * (this.virta ?? 1) * (this.msv ?? 1); reM.emissiveIntensity = rsM.emissiveIntensity = paM.emissiveIntensity = .08 + yo * .3; kampi.rotation.y += (-.15 - kk * 3.3 + 0 - kampi.rotation.y) * Math.min(1, dt * 12); jarruK.rotation.y += (.6 - jk * 9 - jarruK.rotation.y) * Math.min(1, dt * 7); },
    kammet(porras, jarru) { kk = porras / 9; jk = jarru; },
    kilpi(n, q) { paT.uusi(kT(q)); }, mittari() { } };
  let etu = 0; for (const q of ovet) q.aseta(0); T.G.add(G); return T;
}
