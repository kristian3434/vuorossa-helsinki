// Kaupungin vuosi: jouluvalot, vappu ja jäähallin ottelut
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { vari, rnd } from './maailma.js';
const B = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), CY = (r, h, x = 0, y = 0, z = 0, s = 10, r2 = r) => new THREE.CylinderGeometry(r2, r, h, s).translate(x, y, z);
const V3 = THREE.Vector3, C = THREE.Color, UP = new V3(0, 1, 0), arvo = a => a[Math.random() * a.length | 0];
const HALLI = [-1299.8, 1181.6], AUKIO = [360, -1039], AMANDA = [357, -1249], OTTELUPV = [2, 4, 6];
const KADUT = new Set(['Mannerheimintie', 'Kaivokatu', 'Kaisaniemenkatu', 'Simonkatu', 'Hämeentie', 'Fredrikinkatu', 'Runeberginkatu', 'Siltasaarenkatu', 'Kauppiaankatu', 'Bulevardi']);
let G = null, W = null, M = null, aika = 0, lakit = null, valo = [], kunto = { joulu: 0, vappu: 0, ottelu: 0 };
export const tila = () => kunto;
// valinta: 0 päivän mukaan, 1 joulu, 2 vappu, 3 otteluilta, 4 ei mitään
export function paata(valinta, t) {
  const v = t.k * 100 + t.p, vk = new Date(t.pv * 864e5).getUTCDay(); if (valinta === 4) return { joulu: 0, vappu: 0, ottelu: 0 }; if (valinta) return { joulu: +(valinta === 1), vappu: +(valinta === 2), ottelu: valinta === 3 ? 2 : 0 };
  return { joulu: +(v >= 1120 || v <= 106), vappu: +(v === 430 || v === 501), ottelu: (v >= 910 || v <= 420) && OTTELUPV.includes(vk) && !(v >= 1223 && v <= 1226) ? 1 : 0 };
}
export function rakenna(w, k, katu, laatu) {
  if (G) { G.removeFromParent(); G.traverse(o => { o.geometry?.dispose(); }); } G = null; W = w; kunto = k; valo = []; lakit = null; if (!w || w.d.metro || !(k.joulu || k.vappu)) return; G = new THREE.Group(); w.G.add(G); const [OX, OY] = w.G.userData.o, P = (x, y) => [x - OX, -(y - OY)];
  M ||= { lamppu: new THREE.MeshBasicMaterial({ color: new C(3.4, 2.5, 1.25) }), vari: new THREE.MeshBasicMaterial({ color: '#fff' }), lanka: new THREE.LineBasicMaterial({ color: '#2a2d30' }), kuusi: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), pallo: new THREE.MeshStandardMaterial({ roughness: .28, metalness: .05 }), naru: new THREE.LineBasicMaterial({ color: '#c9ced2' }), lakki: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), silppu: new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide }) };
  const inst = (g, m, L, vr) => { if (!L.length) return null; const x = new THREE.InstancedMesh(g, m, L.length), a = new THREE.Matrix4(), q = new THREE.Quaternion(); L.forEach(([X, Y, Z, s = 1, th = 0], i) => { a.compose(new V3(X, Y, Z), q.setFromAxisAngle(UP, th), new V3(s, s, s)); x.setMatrixAt(i, a); if (vr) x.setColorAt(i, new C(vr(i))); }); x.computeBoundingSphere(); G.add(x); return x; };
  if (k.joulu) {
    const lamp = [], pist = [], seina = (q, m) => { for (let u = 2; u < 17; u += .4) if (w.cell(q.x - q.dz * u * m, q.z + q.dx * u * m) === 2) return u; return null; };
    // Aleksanterinkadun valoköynnökset talosta taloon
    for (let s = 12; s < w.len - 12; s += 3) { if (katu(s) !== 'Aleksanterinkatu') continue; if (s - (pist.s ?? -99) < 23) continue; const q = w.at(s, {}), a = seina(q, 1), b = seina(q, -1); if (a === null || b === null || a + b < 9) continue; pist.s = s; const H = 8.6, n = Math.round((a + b) / .42), kay = []; for (let i = 0; i <= n; i++) { const u = -b + (a + b) * i / n, f = i / n, y = H - Math.sin(f * Math.PI) * 1.25; const x = q.x - q.dz * u, z = q.z + q.dx * u; kay.push(new V3(x, y + .05, z)); lamp.push([x, y - (i % 2 ? .06 : .3), z, .062]); if (i % 4 === 2) for (let r = 1; r < 4 + (i % 8 === 2 ? 2 : 0); r++) lamp.push([x, y - .3 - r * .24, z, .05]); }
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(kay), M.lanka)); const mx = q.x - q.dz * (a - b) / 2, mz = q.z + q.dx * (a - b) / 2; for (let i = 0; i < 40; i++) { const t = i / 40 * 2 * Math.PI, R = i % 8 < 4 ? .95 - (i % 4) * .15 : .5 + (i % 4) * .15, u = Math.cos(t) * R; lamp.push([mx - q.dz * u, H - 2.5 + Math.sin(t) * R, mz + q.dx * u, .055]); } }
    // valotähdet muiden pääkatujen valopylväissä
    if (w.lamput) { const lah = (x, z) => { let b = 1e9, s = 0; for (let i = 0; i < w.px.length; i += 3) { const e = (w.px[i] - x) ** 2 + (w.pz[i] - z) ** 2; if (e < b) { b = e; s = w.ps[i]; } } return b < 400 ? s : null; }; let n = 0; for (const [x, z, th] of w.lamput) { const s = lah(x, z); if (s === null || !KADUT.has(katu(s)) || n > (laatu > 1 ? 90 : 50)) continue; n++; const q = w.at(s, {}); for (let i = 0; i < 20; i++) { const t = i / 20 * 2 * Math.PI + Math.PI / 2, m = i % 4, R = m === 0 ? .62 : m === 2 ? .27 : .43; lamp.push([x + q.dz * Math.cos(t) * R, 5.4 + Math.sin(t) * R, z - q.dx * Math.cos(t) * R, .05]); } for (let i = 0; i < 9; i++) lamp.push([x + Math.cos(i * 1.4) * .13, 1.6 + i * .34, z + Math.sin(i * 1.4) * .13, .035]); } }
    const o = P(...AUKIO); let d = 1e9; for (let i = 0; i < w.px.length; i += 4) d = Math.min(d, Math.hypot(w.px[i] - o[0], w.pz[i] - o[1]));
    if (d < 260) { // Senaatintorin kuusi ja joulutori
      const vap = (x, y) => { const p = P(x, y); return w.cell(...p) !== 2 && !w.uralla?.(...p); }, [kx, kz] = P(318, -1052), ok = vap(318, -1052); if (ok) { const o_ = []; for (let i = 0; i < 9; i++) o_.push(vari(new THREE.ConeGeometry(4.5 * (1 - i / 9.6), 3.1, 13, 1).translate(0, 2.6 + i * 1.72, 0).rotateY(i), i % 2 ? '#1c3a24' : '#224529')); o_.push(vari(CY(.35, 2, 0, 1, 0, 8), '#4a3626')); const t = new THREE.Mesh(mergeGeometries(o_.map(g => g.index ? g.toNonIndexed() : g)), M.kuusi); t.position.set(kx, 0, kz); t.castShadow = true; G.add(t); for (let i = 0; i < 420; i++) { const f = i / 420, h = 1.8 + f * 16, R = 4.6 * (1 - (h - 1.2) / 18.4) + .12, a = i * 2.399; lamp.push([kx + Math.cos(a) * R, h, kz + Math.sin(a) * R, .06]); } for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, R = i % 2 ? .3 : .75; lamp.push([kx + Math.cos(a) * R, 19.4 + Math.sin(a) * R, kz, .09]); } }
      const mokki = [], paikat = [], ei = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const x = 334 + i * 7, y = -1068 + r * 12; if (vap(x, y) && vap(x - 2, y - 2) && vap(x + 2, y + 2) && !w.d.tn.some(q => Math.hypot(q[0] - x, q[1] - y) < 6)) paikat.push([x, y, r]); } for (const [x, y, r] of paikat) { const [X, Z] = P(x, y), th = r ? Math.PI : 0, m = new THREE.Matrix4().makeRotationY(th).setPosition(X, 0, Z); mokki.push(...[vari(B(3.4, 2.1, 2.4, 0, 1.15, 0), '#8d2b22'), vari(B(2.4, .9, .06, 0, 1.55, -1.22), '#ffdf9a'), vari(B(2.8, .12, .5, 0, 1.05, -1.42), '#e9e1d2'), vari(new THREE.CylinderGeometry(0.02, 2.35, 1.1, 4, 1).rotateY(Math.PI / 4).scale(1.12, 1, .86).translate(0, 2.75, 0), '#e8edf1')].map(g => (g.index ? g.toNonIndexed() : g).applyMatrix4(m))); for (let i = 0; i < 9; i++) { const v = new V3(-1.7 + i * .425, 2.22, -1.3).applyMatrix4(m); lamp.push([v.x, v.y, v.z, .05]); } } if (mokki.length) { const x = new THREE.Mesh(mergeGeometries(mokki), M.kuusi); x.castShadow = true; G.add(x); }
    }
    const L = inst(new THREE.IcosahedronGeometry(1, 0), M.lamppu, lamp); if (L) valo.push(L); G.userData.lamppuja = lamp.length;
  }
  if (k.vappu) {
    const VA = ['#e2231a', '#ffcf1f', '#1f78d1', '#2fa84f', '#f07fb0', '#ff7a1a', '#8a4fc0', '#ffffff'], pal = [], nar = [], sil = []; w.stopObj.forEach((q, i) => { if (!q.kx) return; const n = i % 2 ? 9 : 17, s = q.s - 4, a = w.at(s, {}), k_ = (q.kx - w.at(q.s, {}).x) * -a.dz + (q.kz - w.at(q.s, {}).z) * a.dx + 1.3, x = a.x - a.dz * k_, z = a.z + a.dx * k_; for (let j = 0; j < n; j++) { const e = j * 2.4, R = .16 * Math.sqrt(j), y = 2.75 + (j % 4) * .3 + rnd(.12), X = x + Math.cos(e) * R, Z = z + Math.sin(e) * R; pal.push([X, y, Z, rnd(.15, .2)]); nar.push(new V3(X, y - .18, Z), new V3(x, 1.15, z)); } for (let j = 0; j < 46; j++) { const u = w.at(q.s - rnd(-3, 22), {}), kk = k_ + rnd(-1.4, 1.6); sil.push([u.x - u.dz * kk, .17 + rnd(.01), u.z + u.dx * kk, rnd(.5, 1), rnd(6)]); } });
    const p = inst(new THREE.SphereGeometry(1, 12, 9).scale(1, 1.18, 1), M.pallo, pal, i => VA[i * 7 % 8]); if (p) { p.castShadow = true; G.userData.pallot = p; } if (nar.length) G.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(nar), M.naru)); inst(new THREE.PlaneGeometry(.07, .05).rotateX(-Math.PI / 2), M.silppu, sil, i => VA[i * 5 % 8]);
    lakit = new THREE.InstancedMesh(mergeGeometries([vari(CY(.135, .055, 0, 1.80, .005, 18, .13), '#f7f7f4'), vari(CY(.1, .05, 0, 1.755, 0, 16), '#0e1013'), vari(B(.15, .012, .07, 0, 1.735, -.115), '#08090a'), vari(CY(.018, .02, 0, 1.765, -.1, 8), '#d9b44a')].map(g => g.index ? g.toNonIndexed() : g)), M.lakki, 90); lakit.count = 0; lakit.frustumCulled = false; G.add(lakit);
  }
}
// ottelun vaihe kellonajan mukaan: 1 yleisö menee hallille, 2 ottelu on päättynyt
export function vaihe(klo) { if (!kunto.ottelu) return 0; const m = klo / 60 % 1440; if (kunto.ottelu === 2) return m < 1200 && m > 300 ? 1 : 2; return m >= 1005 && m < 1115 ? 1 : m >= 1245 && m < 1350 ? 2 : 0; }
let hs = null, hsW = null; export function hallipysakit(w) { if (hsW === w) return hs; hsW = w; const [OX, OY] = w.G.userData.o, x = HALLI[0] - OX, z = OY - HALLI[1]; return hs = new Set(w.stopObj.map((q, i) => Math.hypot(q.kx - x, q.kz - z) < 520 ? i : -1).filter(i => i >= 0)); }
export const onOttelu = (w, P, klo) => vaihe(klo) === 2 && [0, 1, 2].some(k => hallipysakit(w).has(P.i + k));
export function vuoroon(w, P) { // matkustajamäärät ottelun mukaan
  const H = hallipysakit(w), v = vaihe(P.klo0 + 300); P.halli = 0; if (!H.size || !v) return v; P.halli = v; for (let i = P.a; i < P.b; i++) if (v === 2 && H.has(i)) P.odot[i] += 12 + Math.random() * 8 | 0; else if (v === 1 && !H.has(i) && [...H].some(h => h > i)) P.odot[i] += 3 + Math.random() * 4 | 0; return v;
}
const KAULA = [['#c4161c', '#f4f4f2'], ['#1546a0', '#f2c21a'], ['#0d6b3c', '#f4f4f2']], pari = arvo(KAULA);
export function ihminen(p, w, P) { // uuden matkustajan asu
  if (p.asu) return; p.asu = 1; if (kunto.vappu && !p.lapsi && Math.random() < .5) { p.yl = 1; p.pi = null; } if (P.halli && !p.lapsi && Math.random() < .62 && (P.halli === 1 || hallipysakit(w).has(p.i))) { p.ka = arvo(pari); if (Math.random() < .5) p.pi = arvo(pari); if (Math.random() < .3) p.ta = pari[0]; }
}
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new V3(), s3 = new V3();
export function paivita(dt, P, yo, ihm) {
  aika += dt; if (P && (kunto.vappu || P.halli)) for (const p of P.ihm) ihminen(p, W, P); if (!G) return;
  if (valo.length) { const k = .42 + .58 * Math.min(1, yo * 1.6), t = .94 + .06 * Math.sin(aika * 2.1); M.lamppu.color.setRGB(3.4 * k * t, 2.5 * k * t, 1.25 * k); }
  if (lakit) { let n = 0; if (P) for (const o of P.ihm) { if (!o.yl || n >= 90) continue; m4.compose(v3.set(o.x, o.y, o.z), q4.setFromAxisAngle(UP, o.th), s3.set(o.h * o.lv, o.h, o.h * o.lv)); lakit.setMatrixAt(n++, m4); } lakit.count = n; lakit.instanceMatrix.needsUpdate = true; }
  const p = G.userData.pallot; if (p) p.position.y = Math.sin(aika * 1.3) * .05;
}
// vappuväki Havis Amandan luona
export function amanda(w, P, ihm, dt) { if (!kunto.vappu || P.amanda) return; const [OX, OY] = w.G.userData.o, x = AMANDA[0] - OX, z = OY - AMANDA[1]; if (Math.hypot(P.x - x, P.z - z) > 260) return; P.amanda = 1; for (let i = 0; i < 46; i++) { const a = rnd(6.28), R = rnd(4.5, 13), X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R; if (w.cell(X, Z) === 1 || w.cell(X, Z) === 2 || w.uralla?.(X, Z)) continue; const p = ihm.uusi(X, Z); p.tila = 'tap'; p.y = .13; p.th = Math.atan2(-(x - X), -(z - Z)) + rnd(-.4, .4); p.asu = 1; p.yl = Math.random() < .85 ? 1 : 0; p.pi = null; P.ihm.push(p); } }
