// Pyöräilijät: ajavat kadun reunassa, kiertävät pysäköidyt autot kaistan kautta, pysähtyvät valoihin ja väistävät soittokelloa
import * as THREE from 'three';
import { clamp, rnd, vari } from './maailma.js';
import { mergeGeometries, RB, CY } from './ajoneuvot.js';
import { matkustajanPaa, matkustajanHius, HIUSVARIT } from './ihmiset.js';
const savy = (g, c) => { g = g.index ? g.toNonIndexed() : g.clone(); const q = new THREE.Color(c), a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * q.r, a.getY(i) * q.g, a.getZ(i) * q.b); return g; };
const kul = a => Math.atan2(Math.sin(a), Math.cos(a)), ota = l => l[Math.random() * l.length | 0], V3 = THREE.Vector3;
const putki = (a, b, r = .014, n = 7) => { const A = new V3(...a), D = new V3(...b).sub(A), l = D.length(); return new THREE.CylinderGeometry(r, r, l, n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), D.normalize())).translate(A.x + D.x * l / 2, A.y + D.y * l / 2, A.z + D.z * l / 2); };
const raaja = (a, b, r0, r1, n = 9) => { const A = new V3(...a), D = new V3(...b).sub(A), l = D.length(); return mergeGeometries([new THREE.CylinderGeometry(r1, r0, l, n), new THREE.SphereGeometry(r0, n, 6).translate(0, -l / 2, 0), new THREE.SphereGeometry(r1, n, 6).translate(0, l / 2, 0)]).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), D.normalize())).translate(A.x + D.x * l / 2, A.y + D.y * l / 2, A.z + D.z * l / 2); };
const R = .34, KES = [0, .29, -.02], KAM = .165, L1 = .45, L2 = .45, LON = [.09, .93, .2];
const TAKKI = ['#2b6cb0', '#c0392b', '#e0b400', '#2f7d4f', '#3a3f47', '#d2691e', '#6b4a8a', '#c9d64a', '#1f3a5a'], RUNKO = ['#1c2126', '#a3232b', '#1f4f8a', '#d9dcdf', '#2f6a4a', '#e07b1a'], IHO = ['#e3b796', '#d3a27e', '#8a5a3c', '#f0c9ab'], KYP = ['#f2f4f5', '#1b1e21', '#c0392b', '#2b6cb0', '#c9d64a'], HOUSU = ['#20262e', '#2f3f57', '#4a4038', '#1b1b1d'];
let pyG = null, rM = null, valoE = null, valoT = null;
function malli(kylma) {
  pyG ||= mergeGeometries([vari(new THREE.TorusGeometry(R - .018, .019, 8, 34), '#131517'), vari(new THREE.TorusGeometry(R - .042, .009, 6, 34), '#b9bfc3'), vari(CY(.03, .07, 0, 0, 0, 10).rotateX(Math.PI / 2), '#8d9498'), ...[...Array(14)].map((_, i) => vari(new THREE.CylinderGeometry(.0022, .0022, R - .05, 4).translate(0, (R - .05) / 2, 0).rotateZ(i / 14 * 6.283), '#c7ccd0'))]).rotateY(Math.PI / 2);
  rM ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .08 }); valoE ||= new THREE.MeshBasicMaterial({ color: '#fff6df' }); valoT ||= new THREE.MeshBasicMaterial({ color: '#ff2a1c' });
  const f = ota(RUNKO), t = ota(TAKKI), i = ota(IHO), h = ota(HOUSU), m = '#17191b', kr = '#aab0b4', G = new THREE.Group(), O = [];
  // runko: etuhaarukka, vaaka- ja viistoputki, satulaputki, takahaarukka, ohjaustanko, satula, lokasuojat, tarakka
  const E = [0, R, -.55], T = [0, R, .5], OH = [0, .84, -.38], SA = [0, .8, .17]; O.push(...[[OH, [0, .62, -.42]], [[0, .8, -.36], [KES[0], KES[1], KES[2]]], [[0, .78, -.36], [0, .66, .13]], [KES, SA]].map(q => vari(putki(q[0], q[1], .019), f)), ...[-1, 1].flatMap(s => [[[s * .045, .62, -.42], [s * .045, R, -.55]], [[s * .05, R, .5], [s * .02, .66, .14]], [[s * .05, R, .5], [s * .02, KES[1], 0]]].map(q => vari(putki(q[0], q[1], .011), f))), vari(putki(OH, [0, 1.0, -.36], .013), kr), vari(putki([-.27, 1.02, -.28], [.27, 1.02, -.28], .012), kr), vari(putki([0, 1.0, -.36], [0, 1.02, -.28], .012), kr), vari(putki([.2, 1.02, -.28], [.3, 1.02, -.2], .017), m), vari(putki([-.2, 1.02, -.28], [-.3, 1.02, -.2], .017), m), vari(putki(SA, [0, .88, .185], .013), kr), vari(RB(.16, .05, .25, .02, 0, .9, .2), m), vari(CY(.085, .012, 0, 0, 0, 20).rotateZ(Math.PI / 2).translate(.03, KES[1], KES[2]), kr), vari(RB(.12, .014, .34, .006, 0, .72, .5), m), ...[-1, 1].map(s => vari(putki([s * .06, .72, .62], [s * .05, R, .5], .007), m)));
  for (const [a, z] of [[-.55, .55], [.5, .5]]) O.push(vari(new THREE.TorusGeometry(R + .028, .014, 5, 16, Math.PI * .72).rotateZ(a < 0 ? Math.PI * .22 : Math.PI * .08).rotateY(Math.PI / 2).translate(0, R, a), m));
  if (Math.random() < .35) O.push(vari(RB(.36, .24, .27, .03, 0, .92, -.62), '#8d7350')); // etukori
  // ajaja: lantio, selkä, hartiat, kädet ohjaustankoon, pää ja kypärä
  const HA = [0, 1.43, -.1]; O.push(vari(raaja([0, .97, .17], [0, 1.18, .08], .135, .15, 12).scale(1.12, 1, 1), t), vari(raaja([0, 1.16, .09], [HA[0], HA[1] - .06, HA[2] + .01], .15, .155, 12).scale(1.18, 1, 1), t), vari(raaja([-.1, .95, .17], [.1, .95, .17], .115, .115, 10), h), ...[-1, 1].flatMap(s => [vari(raaja([s * .19, 1.37, -.09], [s * .25, 1.15, -.14], .058, .05), t), vari(raaja([s * .25, 1.15, -.14], [s * .27, 1.05, -.23], .047, .037), t), vari(new THREE.SphereGeometry(.043, 9, 7).translate(s * .272, 1.04, -.24), kylma ? m : i)]), savy(matkustajanPaa(1.615, -.145), i));
  if (Math.random() < .72) { const k = ota(KYP); O.push(vari(new THREE.SphereGeometry(.13, 18, 10, 0, 6.283, 0, 1.42).scale(.92, .95, 1.14).translate(0, 1.655, -.135), k), ...[-1, 0, 1].map(s => vari(RB(.016, .012, .17, .005, s * .045, 1.777 - Math.abs(s) * .012, -.13), m))); if (Math.random() < .5) O.push(savy(matkustajanHius(1.612, -.145, 3), ota(HIUSVARIT))); } else O.push(kylma ? vari(new THREE.SphereGeometry(.116, 16, 10, 0, 6.283, 0, 1.45).scale(.94, 1.1, 1.1).translate(0, 1.64, -.135), ota(TAKKI)) : savy(matkustajanHius(1.615, -.145, ota([0, 1, 3])), ota(HIUSVARIT)));
  if (Math.random() < .5) O.push(vari(RB(.27, .36, .15, .06, 0, 1.27, .21).rotateX(0), ota(TAKKI)));
  const M = g => { const o = new THREE.Mesh(g, rM); o.castShadow = o.receiveShadow = true; return o; }; G.add(M(mergeGeometries(O.map(g => g.index ? g.toNonIndexed() : g))));
  const pyo = [E, T].map(p => { const o = M(pyG); o.position.set(...p); G.add(o); return o; });
  const re = vari(raaja([0, 0, 0], [0, -L1, 0], .078, .055), h), sa = mergeGeometries([vari(raaja([0, 0, 0], [0, -L2 + .03, 0], .054, .037), h), vari(RB(.085, .07, .24, .03, 0, -L2 + .01, -.05), ota(['#15171a', '#e9e6de', '#4a3a2e']))].map(g => g.toNonIndexed()));
  const jal = [-1, 1].map(s => { const a = M(re), b = M(sa), k = M(vari(RB(.02, KAM, .03, .008, 0, KAM / 2, 0), kr)); G.add(a, b, k); return { s, a, b, k }; });
  const e = new THREE.Mesh(CY(.03, .03, 0, 0, 0, 12).rotateX(Math.PI / 2).translate(0, .86, -.47), valoE), v = new THREE.Mesh(RB(.05, .035, .02, .008, 0, .7, .69), valoT); G.add(e, v); return { G, pyo, jal, valot: [e, v] };
}
// polvi lasketaan lonkan ja polkimen välistä
function polje(m, kul_, seis) { for (const j of m.jal) { const a = kul_ + (j.s > 0 ? Math.PI : 0), alas = seis && j.s > 0, py = alas ? .07 : KES[1] + Math.cos(a) * KAM + .045, pz = alas ? .02 : KES[2] - Math.sin(a) * KAM + .02, dy = py - LON[1], dz = pz - LON[2], D = Math.min(L1 + L2 - .004, Math.hypot(dy, dz)), fi = Math.atan2(-dz, -dy), u = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), t = fi + u, ky = LON[1] - Math.cos(t) * L1, kz = LON[2] - Math.sin(t) * L1, x = j.s * (alas ? .2 : .1); j.a.position.set(j.s * .09, LON[1], LON[2]); j.a.rotation.set(t, 0, alas ? j.s * .16 : 0); j.b.position.set(alas ? j.s * .16 : x, ky, kz); j.b.rotation.set(Math.atan2(-(pz - kz), -(py - ky)), 0, alas ? .06 * j.s : 0); j.k.position.set(j.s * .075, KES[1], KES[2]); j.k.rotation.x = -a; } }
export function teePyoraily(scene) {
  let X = null, C = [], uT = 0, W = null; const varasto = []; const q0 = {};
  const at = s => X.W.at(s, q0), piste = (s, k) => { const q = X.W.at(s, {}); return { x: q.x - q.dz * k, z: q.z + q.dx * k, th: q.th }; };
  const laituri = (s, k) => X.ratikka && Math.abs(k) > 1.3 && Math.abs(k) < 6 && X.W.stopObj.some(t => s > t.s - 34 && s < t.s + 6);
  const tie = (s, k) => { if (laituri(s, k)) return false; const q = at(s), x = q.x - q.dz * k, z = q.z + q.dx * k; return X.W.cell(x, z) === 1 && !X.W.umpi?.(x, z); };
  const alku_ = () => X.ratikka ? 2.05 : 1.75;
  // paikka kadun reunassa: mahdollisimman kaukana kaistasta mutta tien puolella, pysäköityjen autojen vieressä
  function reuna(s, m, d) { let b = null; for (let k = alku_(); k < 7.5; k += .3) { let ok = true; for (const u of [0, 3, 6]) if (!tie(s + u * d, (k + .5) * m) || !tie(s + u * d, (k - .3) * m)) { ok = false; break; } if (ok) b = k; else if (b !== null) break; } return b === null ? null : b * m; }
  function uusi(s, k, d, v) { const kylma = X.kylma(), M = varasto.length > 9 ? varasto.splice(Math.random() * varasto.length | 0, 1)[0] : malli(kylma); M.G.visible = true; scene.add(M.G); const c = { M, s, k, kT: k, d, v, v0: v, a: rnd(6.28), t: rnd(.3), th: 0, x: 0, z: 0, rohkea: Math.random() < .25, hop: 0, kall: 0 }; aseta(c, 0); C.push(c); return c; }
  function poista(c) { c.M.G.removeFromParent(); varasto.push(c.M); c.pois = 1; }
  function aseta(c, dt) { const q = at(c.s), x = q.x - q.dz * c.k, z = q.z + q.dx * c.k, hx = x - c.x, hz = z - c.z, l = Math.hypot(hx, hz); const suunta = c.risti ? c.thR : l > .004 && dt > 0 && l < 3 ? Math.atan2(-hx, -hz) : q.th + (c.d < 0 ? Math.PI : 0); if (!dt) c.th = suunta; const e = kul(suunta - c.th); c.th += e * Math.min(1, dt * 7); c.kall += (clamp(-e * 1.4, -.22, .22) - c.kall) * Math.min(1, dt * 5); c.x = x; c.z = z; const g = c.M.G, pi = X.W.cell(x, z) === 1; c.y ??= pi ? .015 : .15; c.y += ((pi ? .015 : .15) - c.y) * Math.min(1, dt * 9); g.position.set(x, X.W.yAt(x, z) + c.y, z); g.rotation.set(0, c.th, c.v < .3 ? .07 : c.kall, 'YXZ'); c.a += c.v * dt * 1.55 * (c.v > 6 ? .8 : 1); for (const p of c.M.pyo) p.rotation.x -= c.v * dt / R; polje(c.M, c.a, c.v < .3); }
  const siirto = () => X.ratikka ? 0 : X.P().siirto || 0;
  const API = {
    alusta(x) { for (const c of C) poista(c); C = []; X = x; uT = 1; if (W !== x.W) W = x.W; if (x.metro) return; const n = this.maara(); for (let i = 0; i < n * 2 && C.length < n; i++) this.synny(rnd(35, 170)); },
    maara() { const p = X.P(); return X.metro ? 0 : Math.round([4, 6, 8][X.laatu() > 1 ? 2 : X.laatu()] * (p.aika === 'yo' ? .4 : p.aika === 'paiva' ? .85 : 1.1) * (X.kylma() ? .5 : 1) * (X.sataa() ? .6 : 1)); },
    synny(ds) { const p = X.P(), d = Math.random() < .68 ? 1 : -1, s = p.s + ds; if (s > W.len - 30 || s < 10) return null; const k = reuna(s, d, d); if (d < 0 && k !== null) for (let u = s; u > p.s - 45; u -= 7) if (reuna(u, d, d) === null) return null; if (k === null || C.some(c => Math.abs(c.s - s) < 7 && c.d === d)) return null; return uusi(s, k, d, (X.kylma() ? rnd(3.2, 4.6) : rnd(4, 6.6)) * (X.sataa() ? .9 : 1)); },
    // tapahtuma: pyöräilijä tulee sivulta kadun yli
    risteava(s, m, k0) { const c = uusi(s, k0 * m, 1, 0); c.risti = 1; c.thR = piste(s, 0).th + Math.PI / 2 * m; c.th = c.thR; c.k = k0 * m; aseta(c, 0); return c; },
    poista: c => { const i = C.indexOf(c); if (i >= 0) { C.splice(i, 1); poista(c); } }, lista: () => C,
    askel(dt) {
      if (!X || X.metro) return; const p = X.P(), si = siirto(); if ((uT -= dt) <= 0) { uT = rnd(1.2, 3); if (C.length < this.maara()) this.synny(rnd(105, 175)); }
      const E = p.autot;
      for (let i = C.length - 1; i >= 0; i--) {
        const c = C[i], ds = c.s - p.s; if (c.risti) { aseta(c, dt); continue; } if (ds < -(p.pit || 14) - 45 || ds > 240 || c.s > W.len - 12 || c.s < 8) { C.splice(i, 1); poista(c); continue; }
        c.t -= dt; c.hop = Math.max(0, c.hop - dt); let vT = c.v0 * (c.hop > 0 ? 1.4 : 1);
        if (c.t <= 0) { c.t = .28; const e = reuna(c.s + c.d * 1.5, c.d, c.d); c.seis = 0; if (e !== null) { c.kT = e; c.kaista = 0; } else if (c.d > 0) { // reuna on täynnä: kaistan kautta, jos takana on tilaa
            const kk = X.ratikka ? .95 : 1.15, vap = [0, 3, 6].every(u => tie(c.s + u, kk)), va = p.v - c.v0, b = X.jarrut(), turva = ds < -1 || ds > Math.max(9, va > 0 ? va * va / (2 * b) + p.v * (c.rohkea ? 1.1 : 2.6) + 7 : 7), sisalla = Math.abs(c.k) < alku_() - .15; if (vap && (sisalla || turva) && !(sisalla && c.kaT > 9 && ds > 0 && ds < 28)) { c.kT = kk; if (!c.kaista) { c.kaista = 1; if (ds > 0 && ds < 70) c.uusiK = 2.2; } } else { c.seis = 1; c.kT = Math.max(alku_() + .15, Math.abs(c.k)); } } else { c.seis = 1; } }
        c.uusiK = Math.max(0, (c.uusiK || 0) - dt); const sis = c.d > 0 && Math.abs(c.k - si) < 1.75; c.kaT = sis ? (c.kaT || 0) + dt : 0; if (c.hop > 0 && sis) { c.kT = Math.max(alku_() + .15, c.kT); }
        if (c.seis) vT = 0; const g = c.d > 0 && X.valoon(c.s); if (g !== false && g < 1.5 + c.v * c.v / 5) vT = Math.min(vT, g < .8 ? 0 : Math.sqrt(2 * 2 * g));
        // edessä oleva auto, toinen pyörä ja jalankulkija
        const fx = -Math.sin(c.th), fz = -Math.cos(c.th); for (const a of E) { const dx = a.x - c.x, dz = a.z - c.z, f = dx * fx + dz * fz - a.L, l = Math.abs(dx * -fz + dz * fx); if (f > -a.L * 1.6 && f < 7 && l < 1.45) vT = Math.min(vT, f < 1.4 ? 0 : Math.max(0, a.v) + f * .4); } for (const o of C) if (o !== c && o.d === c.d && !o.risti && Math.abs(o.k - c.k) < .8) { const f = (o.s - c.s) * c.d; if (f > 0 && f < 6) vT = Math.min(vT, f < 2.3 ? 0 : o.v); } for (const h of p.ihm) if (h.tie) { const dx = h.x - c.x, dz = h.z - c.z, f = dx * fx + dz * fz; if (f > 0 && f < 6 && Math.abs(dx * -fz + dz * fx) < 1) vT = Math.min(vT, f < 2 ? 0 : 1.5); }
        // ajoneuvon perään ei ajeta: odotetaan, kunnes se liikkuu
        if (c.d > 0 && ds < -(p.pit || 14) && ds > -(p.pit || 14) - 6 && Math.abs(c.k - si) < 1.7) vT = Math.min(vT, Math.max(0, p.v));
        /* kaistalle jumiin jäänyt nousee satulasta ja taluttaa pyörän jalkakäytävän puolelle */ c.juT = c.d > 0 && c.v < .2 && ds > 0 && ds < 130 && !(g !== false && g < 6) ? (c.juT || 0) + dt : 0; if (c.juT > 4 && Math.abs(c.k) < 3.2) c.ulos = 1; if (c.ulos) { vT = 0; c.kT = 3.6; c.k += 1.1 * dt * (c.k < 3.55 ? 1 : 0); if (c.k > 3.4 && ds > 60) { C.splice(i, 1); poista(c); continue; } }
        c.v += clamp(vT - c.v, -3.6 * dt, 1.3 * dt); c.s += c.v * c.d * dt; const kv = Math.min(1.5, .25 + c.v * .28) * (c.hop > 0 ? 1.6 : 1); c.k += clamp(c.kT - c.k, -kv * dt, kv * dt); aseta(c, dt);
        for (const v of c.M.valot) v.visible = X.pimea();
        // läheltä piti -tilanne: pyöräilijä väistää viime hetkellä, häneen ei osuta koskaan
        const la = Math.abs(c.k - si); if (c.d > 0 && ds < 1.2 && ds > -2 && la < 1.62 && p.v > c.v + .5) { const o = Math.max(alku_() + .1, si + 1.75); c.k += clamp(o - c.k, -5 * dt, 5 * dt); c.kT = o; c.v = Math.max(c.v, 1.5); if (!c.lahi) { c.lahi = 1; if (!(p.robo && p.robo !== 'testi')) { X.pist('Vaaratilanne, pyöräilijä väisti viime hetkellä', -300, -15); X.isku(); } p.v *= .55; p.aT = 0; } }
        if (!X.ratikka && c.d > 0 && !c.ohi && ds < -1 && ds > -8) { c.ohi = 1; const vali = la - 1.28 - .33; if (!p.robo && !c.lahi && p.v > c.v + 1.5) { if (vali < .75) X.pist('Ohitit pyöräilijän liian läheltä', -40, -3); else X.pist('Ohitit pyöräilijän turvallisesti', 15); } } if (ds > 6) c.ohi = 0;
      }
    },
    soitto() { const p = X?.P(); if (p) for (const c of C) if (c.d > 0 && c.s - p.s > 0 && c.s - p.s < 45) c.hop = 3.2; },
    // kaistalla ajava pyörä kuljettajan edessä: etäisyys ja sen nopeus
    edessa() { if (!X || X.metro) return null; const p = X.P(), si = siirto(); let b = null; for (const c of C) { if (c.d < 0 && !c.risti || c.ulos && c.k > 1.9) continue; const ds = c.s - p.s; if (ds < -1 || ds > 75 || Math.abs(c.k - si) > 1.8 && !(c.kaista && Math.abs(c.kT - si) < 1.7)) continue; if (!b || ds < b.d) b = { d: ds, v: c.risti ? 0 : c.v }; } return b; },
    kiireinen() { if (!X || X.metro) return false; const p = X.P(); return C.some(c => c.uusiK > 0 && c.s - p.s > 0 && c.s - p.s < 60); },
    vihje() { if (!X || X.metro || X.demo) return ''; const p = X.P(), e = this.edessa(); if (e && !X.ratikka && e.d < 40 && p.v > 3) return 'Pyöräilijä kaistalla, seuraa rauhassa'; if (e && X.ratikka && e.d < 45 && p.v > e.v + 1) return 'Pyöräilijä kiskoilla, hiljennä ja soita kelloa (H)'; if (!X.ratikka) { const si = siirto(); if (p.v > 4 && C.some(c => c.d > 0 && !c.risti && c.s - p.s > 2 && c.s - p.s < 34 && c.k - si - 1.61 < .75 && c.k > 0 && p.v > c.v + 1)) return 'Pyöräilijä edessä, ohita väljästi'; } return ''; },
    esteet: () => C.filter(c => !(c.ulos && c.k > 1.7)).map(c => ({ x: c.x, z: c.z, r: .55, vx: -Math.sin(c.th) * c.v, vz: -Math.cos(c.th) * c.v, dx: -Math.sin(c.th), dz: -Math.cos(c.th) })),
    lammita() { if (varasto.length || !scene) return; for (let i = 0; i < 4; i++) { const m = malli(i % 2); m.G.visible = false; varasto.push(m); scene.add(m.G); } },
  };
  return API;
}
