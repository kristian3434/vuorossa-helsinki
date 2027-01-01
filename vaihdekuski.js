// Kuljettaja vaihtaa jumiin jääneen vaihteen käsin: penkiltä ohjaamon ovelle, ulos omasta ovesta, vaunun viertä vaihteelle, rauta vaihteeseen ja samaa tietä takaisin
import * as THREE from 'three';
const V3 = THREE.Vector3, PI = Math.PI, su = u => (u = Math.min(1, Math.max(0, u)), u * u * (3 - 2 * u)), kul = a => Math.atan2(Math.sin(a), Math.cos(a)), vie = (a, b, u) => a + (b - a) * u;
const aine = (c, r, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
let MA = null; const mat = () => MA ||= { varsi: aine('#c79a5b', .7), harjas: aine('#b3261e', .8), rauta: aine('#5d656b', .4, .8), kahva: aine('#d9a51e', .55) };
// x: { G, koti, v, W, lumi, hahmo, kumu, suhina, ovi(v), oviA(), sisa(v), vaihde(u), valmis(), loppu() }; koti = bus.kuljetin
export function teeKeikka(x) {
  const { G, koti: K, v, W, hahmo: p } = x, s = K.sivu, F = K.F, L = .39, A = new V3(); G.updateMatrixWorld(true);
  const pa = (a, y, z) => { A.set(a, y, z); G.localToWorld(A); return [A.x, A.y, A.z]; }, q0 = { ...W.at(v.s + 1) }, qe = { ...W.at(v.s - 2.2) }, maa = (a, z) => W.yAt(a, z) + .02, tie = (q, k) => { const a = q.x - q.dz * k, z = q.z + q.dx * k; return [a, maa(a, z), z]; }, ulk = (a, z) => { const t = pa(a, 0, z); t[1] = maa(t[0], t[2]); return t; };
  const suunta = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])), h0 = G.rotation.y, kesk = tie(q0, 0), TYO = tie(q0, s * .84), tth = suunta(TYO, kesk), es = new THREE.Group(), harja = new THREE.Group(), rauta = new THREE.Group(), m = mat(), Y = (g, n) => { const o = new THREE.Mesh(g, n); o.castShadow = true; return o; };
  harja.add(Y(new THREE.CylinderGeometry(.016, .016, 1.35, 8).translate(0, .67, 0), m.varsi), Y(new THREE.BoxGeometry(.34, .09, .08), m.harjas)); rauta.add(Y(new THREE.CylinderGeometry(.017, .02, 1.25, 10).translate(0, .62, 0), m.rauta), Y(new THREE.CylinderGeometry(.026, .026, .2, 10).translate(0, 1.16, 0), m.kahva), Y(new THREE.BoxGeometry(.05, .12, .018).translate(0, -.02, 0), m.rauta)); es.add(harja, rauta); harja.visible = rauta.visible = false; W.G.add(es);
  const penkki = pa(0, L, F + K.penkki), k = { x: penkki[0], y: penkki[1], z: penkki[2], th: h0, ist: 1, kum: 0, v: 0 }; Object.assign(p, { kO: new V3(), kV: new V3(), kOw: 0, kVw: 0, ist: 1, kum: 0, tila: 'tap' });
  const sein = F + K.seina, zo = K.z + .15; /* ulko-ovesta kuljetaan tangon takaa */ let sis = 0, ow = 0, vw = 0, ty = 0;
  const kad = (o, v_ = 0) => { ow = o; vw = v_; };
  // vaiheet: m = kävele, t = ajastettu liike, od = odota; lop = lopputila, jos vaihe ohitetaan
  const M = (c, n = 1.5) => ({ m: c, n }), K_ = (th, t = .3) => ({ t, f: (u, a) => { k.th = a.th + kul(th - a.th) * u; } }), SIS = (b, t = .55) => ({ t, f: (u, a) => { sis = vie(a.sis, b, u); x.sisa(sis); } });
  // väliseinän oven kahva seuraa ovea: q = -1 ohjaamon puolella, 1 matkustamossa
  const ote1 = q => { const f = 1.62 * sis, c = Math.cos(f), n = Math.sin(f), o = q * .09; p.kO.set(...pa(.8 - .705 * c + o * n, 1.05, sein + .705 * n + o * c)); };
  const kahva = (w, q, t = .25) => ({ t, f: u => { kad(w ? u : 1 - u); ote1(q); } }), etu = p_ => ulk(s * 1.74, p_), vali = [[.42, -.08], [.31, .1], [.16, .46], [.18, 1.04]].map(q => pa(q[0], L, sein + q[1]));
  // ulkona kierretään aina vaunun keulan ympäri: pisteet, jotka jäisivät ohjaamon kohdalle, jätetään pois
  const keula = q => { A.set(...q); G.worldToLocal(A); return F - A.z; }, kierto = [etu(F + .2), etu(F - .8), ...keula(tie(qe, s * .95)) > 1.3 ? [tie(qe, s * .95)] : []];
  const ulos = [{ t: .9, f: (u, a) => { k.ist = 1 - u; k.th = a.th + kul(h0 - .9 - a.th) * u; const q = pa(.47 * u, L, F + K.penkki - .22 * u); k.x = q[0]; k.y = q[1]; k.z = q[2]; } }, M(pa(.6, L, sein - .5), 1.1), M(pa(.44, L, sein - .46), .8), K_(h0 + PI), kahva(1, -1), { t: .6, f: (u, a) => { sis = vie(a.sis, 1, u); x.sisa(sis); ote1(-1); kad(Math.max(0, 1 - u * 2.2)); } }, M(vali[0], 1), M(vali[1], 1), M(vali[2], 1), M(vali[3], 1.1), K_(h0), SIS(0), M(pa(s * .52, L, zo), 1.1), K_(h0 - s * PI / 2), { od: () => x.ovi(true), ok: () => x.oviA() > .92 }, M(pa(s * 1.12, L, zo), .9), { t: .5, f: (u, a) => { const q = ulk(s * 1.74, zo); k.x = vie(a.x, q[0], u); k.z = vie(a.z, q[2], u); k.y = vie(a.y, q[1], u * u); k.v = .7; }, aani: 1 }, { od: () => x.ovi(false), ok: () => true }, ...kierto.map(q => M(q, 1.75)), M(TYO, 1.1), K_(tth)];
  const AX = [Math.cos(tth), -Math.sin(tth)]; // sivusuunta: kiskon suunta
  const asento = (o, u, kallo) => { o.rotation.order = 'YXZ'; o.rotation.set(0, tth, 0); o.position.set(kesk[0] + AX[0] * u, kesk[1] + .05, kesk[2] + AX[1] * u); o.rotateZ(kallo[0]); o.rotateX(kallo[1]); o.updateMatrixWorld(true); };
  const ote = (o, y1, y2) => { p.kO.set(0, y1, 0); o.localToWorld(p.kO); p.kV.set(0, y2, 0); o.localToWorld(p.kV); };
  const tyot = [];
  if (x.lumi) tyot.push({ t: 4.2, f: (u, a, r) => { const w = Math.sin(r * 4.2 * 6.5); harja.visible = r < 1; k.kum = .32 * Math.min(1, r * 6, (1 - r) * 6); asento(harja, w * .32, [-w * .14, .42]); ote(harja, 1.15, .78); kad(1, 1); const n = r * 4.2 * 6.5 / PI | 0; if (n !== ty) { ty = n; x.suhina(); } if (r > .8) x.putsattu?.(); } });
  tyot.push({ t: .9, f: (u, a, r) => { rauta.visible = true; k.kum = .5 * u; asento(rauta, 0, [0, .36]); rauta.position.y += .35 * (1 - u); rauta.updateMatrixWorld(true); ote(rauta, 1.1, .8); kad(1, 1); }, aani: 2 });
  // kaksi nykäisyä ilman tulosta, kolmannella kielet irtoavat ja kääntyvät
  for (const [n, t] of [[0, 1.05], [1, 1.05], [2, 1.5]]) tyot.push({ t, alku: 1, f: (u, a, r) => { const w = n < 2 ? Math.sin(r * PI) * .16 : su(r * 1.15) * .62; k.kum = .5 + w * .25; asento(rauta, 0, [w * (v.oma === 'vasemmalle' ? 1 : -1), .36 - w * .2]); ote(rauta, 1.1, .8); kad(1, 1); if (n === 2) x.vaihde(su((r - .18) / .62)); } });
  tyot.push({ t: .7, f: (u, a) => { k.kum = .55 * (1 - u); asento(rauta, 0, [0, .36]); rauta.position.y += .5 * u; rauta.updateMatrixWorld(true); ote(rauta, 1.1, .8); kad(1 - u, 1 - u); if (u >= 1) { rauta.visible = false; x.valmis(); } } });
  const sisaan = [...[...kierto].reverse().map(q => M(q, 1.75)), { od: () => x.ovi(true), ok: () => true }, M(etu(zo), 1.5), K_(h0 + s * PI / 2), { od: () => 0, ok: () => x.oviA() > .92 }, { t: .5, f: (u, a) => { const q = pa(s * 1.06, L, zo); k.x = vie(a.x, q[0], u); k.z = vie(a.z, q[2], u); k.y = vie(a.y, q[1], Math.sqrt(u)); k.v = .7; }, aani: 1 }, M(pa(s * .52, L, zo), 1), { od: () => x.ovi(false), ok: () => true }, M(pa(.19, L, sein + .86), 1), K_(h0), M(pa(.19, L, sein + .7), .6), kahva(1, 1), { t: .8, f: (u, a) => { sis = vie(a.sis, 1, u); x.sisa(sis); ote1(1); kad(Math.max(0, Math.min(1, 2.4 - u * 2.8))); const e = Math.min(1, u * 1.6), q = pa(.19, L, sein + .7 + .36 * e); /* väistää avautuvaa ovea taaksepäin */ k.x = q[0]; k.z = q[2]; } }, M(vali[2], 1), M(vali[1], 1), M(vali[0], 1), M(pa(.5, L, sein - .44), 1), SIS(0), { t: .9, f: (u, a) => { k.ist = u; k.th = a.th + kul(h0 - a.th) * u; k.x = vie(a.x, penkki[0], u); k.y = vie(a.y, penkki[1], u); k.z = vie(a.z, penkki[2], u); } }];
  let J = [...ulos, ...tyot, ...sisaan], vaihe = 0, r = 0, a = null; const N1 = ulos.length, N2 = N1 + tyot.length;
  const paikalle = () => { p.x = k.x; p.y = k.y + .1 * k.ist; p.z = k.z; p.th = k.th; p.v = k.v; p.ist = k.ist; p.kum = k.kum; p.kOw += (ow - p.kOw) * .35; p.kVw += (vw - p.kVw) * .35; p.katse = null; };
  const loppuun = j => { if (j.m) { [k.x, k.y, k.z] = j.m; } else if (j.t) { a ||= { ...k, sis }; j.f(1, a, 1); } else j.od?.(); a = null; r = 0; };
  paikalle();
  return {
    p, k, sivu: s, get osa() { return vaihe < N1 ? 'ulos' : vaihe < N2 ? 'tyo' : 'sisaan'; }, get sisalla() { A.set(k.x, k.y, k.z); G.worldToLocal(A); return Math.abs(A.x) < 1.3 && A.z > F; },
    ohita() { const raja = vaihe < N1 ? N1 : vaihe < N2 ? 0 : J.length; if (!raja) return false; while (vaihe < raja) { loppuun(J[vaihe]); vaihe++; } k.v = 0; x.ovi(false); return true; },
    askel(dt) { // palauttaa true, kun kuljettaja istuu taas penkillä
      k.v = 0; let j = J[vaihe]; if (!j) { x.loppu(); return true; }
      if (j.m) { const dx = j.m[0] - k.x, dz = j.m[2] - k.z, l = Math.hypot(dx, dz), n = Math.min(l, j.n * dt); if (l > .01) { k.x += dx / l * n; k.z += dz / l * n; k.y += (j.m[1] - k.y) * n / l; k.th += kul(Math.atan2(-dx, -dz) - k.th) * Math.min(1, dt * 9); k.v = j.n; p.k += dt * (1.6 + j.n * 3.7); } if (l - n < .02) vaihe++; }
      else if (j.t) { if (!a) { a = { ...k, sis }; if (j.aani) x.kumu(j.aani === 1 ? .12 : .3, j.aani === 1 ? 1.5 : 2); if (j.alku) x.kumu(.22, 1.7); } r += dt / j.t; j.f(su(r), a, Math.min(1, r)); if (k.v) p.k += dt * 4; if (r >= 1) { a = null; r = 0; vaihe++; } }
      else { if (!a) { a = {}; j.od?.(); } if (j.ok()) { a = null; vaihe++; } }
      paikalle(); return false; },
    poista() { es.removeFromParent(); x.sisa(0); },
    // kamera: ohjaamossa edestä, ulkona oven puolelta ja työn aikana vaihteen vierestä
    kuva() { const o = this.osa, y = k.y; if (o === 'tyo') { const c = tie({ ...W.at(v.s + 3.4) }, s * 2.7); return [c[0], c[1] + 1.9, c[2], vie(k.x, kesk[0], .55), y + .62, vie(k.z, kesk[2], .55), 3]; } A.set(k.x, k.y, k.z); G.worldToLocal(A); const e = Math.max(0, F - A.z - .2), c = ulk(s * (4.3 - Math.min(1.1, e * .3)), F - 4.6 - e); /* kulkee kävelijän edellä */ return [c[0], c[1] + 2.1, c[2], k.x, y + 1.05, k.z, 2.6]; } };
}
