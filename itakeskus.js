// Itäkeskuksen bussiterminaali: punaiset teräskatokset, lasinen odotushalli ja punainen kioskitalo valokuvan mukaan
// Paikka on bussien 92 ja 500 lähtöpysäkin vieressä. Pikaratikan 15 laiturit ovat Marjaniementien länsipuolella, ja terminaali näkyy niille.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex, vari, rnd } from './maailma.js';
import * as AT from './aikataulu.js';
import { teeBussi } from './ajoneuvot.js';
const PI = Math.PI, DS = THREE.DoubleSide, FO = '"Barlow Semi Condensed", Barlow, Arial', V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// u = terminaalin suunta koilliseen, v = ajoradalta poispäin; kartan koordinaatit
const O = [7275, 3441.5], E = [.886, .4636], U0 = -58, U1 = 60, V0 = 3.5, V1 = 30;
const PUN = '#a92a24', PUN2 = '#8e221e', TUM = '#23292c', HARJA = '#6f2620', KEL = '#f2a100', M_PUN = '#e0261c';
const LINJAT = [['15', 'Keilaniemi', 'v'], ['92', 'Myllypuro', 'e'], ['500', 'Munkkivuori', 'e']];
const uv = (x, y) => [(x - O[0]) * E[0] + (y - O[1]) * E[1], -(x - O[0]) * E[1] + (y - O[1]) * E[0]];
const BX = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const tanko = (a, b, r, s = 6) => { const d = b.clone().sub(a), l = d.length(); return new THREE.CylinderGeometry(r, r, l, s).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
// alueella ei kasva puita eikä seiso muita taloja
export function varaaItakeskus(W, d) {
  W.itak = null; if (d.metro) return; const [OX, OY] = W.G.userData.o; let on = false;
  for (let i = 0; i < W.px.length && !on; i += 6) on = Math.hypot(W.px[i] + OX - O[0], OY - W.pz[i] - O[1]) < 330; if (!on) return;
  const sis = (x, z, m = 0) => { const [u, v] = uv(x + OX, OY - z); return u > U0 - 2 - m && u < U1 + 2 + m && v > V0 - .6 - m && v < V1 + 1 + m; };
  W.itak = { sis }; const vanha = W.aukiolla; W.aukiolla = (x, z) => sis(x, z) || vanha?.(x, z);
  if (d.gh) d.gh = d.gh.filter(g => !sis(g[0] - OX, OY - g[1], Math.max(g[3], g[4]) / 2 + 1));
}
export function teeItakeskus(W, d, add, M, laatu) {
  const I = W.itak; if (!I) return; const [OX, OY] = W.G.userData.o, hieno = laatu > 0;
  // paikallinen: x = u, z = -v
  const mx = new THREE.Matrix4().makeBasis(V3(E[0], 0, -E[1]), V3(0, 1, 0), V3(E[1], 0, E[0])).setPosition(O[0] - OX, 0, OY - O[1]), p_ = V3(), maailmaan = (u, v) => p_.set(u, 0, -v).applyMatrix4(mx);
  const K = [], L = [], KA = [], VA = [], PE = [], KI = [], KI2 = [], Q = (c, ...g) => { for (const q of g) K.push(vari(q, c)); }, G = (...g) => L.push(...g), este = (u, v, r = .1) => { const q = maailmaan(u, v); W.lisaaEste?.(q.x, q.z, r, 'pylväs'); };
  const umpi = (u0, u1, v0, v1) => { for (let u = u0; u <= u1; u += .7) for (let v = v0; v <= v1; v += .7) { const q = maailmaan(u, v); W.setCell(q.x, q.z, 2); } };
  const yhd = (L_, pidaUv) => mergeGeometries(L_.map(q => { const g = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(pidaUv && k === 'uv') && !(!pidaUv && k === 'color')) g.deleteAttribute(k); return g; })).applyMatrix4(mx);
  // ---- punainen tiilikiveys ----
  const kt = canvasTex(512, 512, (g, w) => { g.fillStyle = '#6a4a42'; g.fillRect(0, 0, w, w); const R = 16, S = 8, h = w / R, l = w / S; for (let y = 0; y < R; y++) for (let x = -1; x < S; x++) { const k = rnd(.84, 1.1), c = new THREE.Color(rnd() < .14 ? '#7d4c44' : '#93574d').multiplyScalar(k); g.fillStyle = '#' + c.getHexString(); g.fillRect((x + (y % 2) / 2) * l + 1, y * h + 1, l - 2, h - 2); } }); kt.wrapS = kt.wrapT = THREE.RepeatWrapping; kt.anisotropy = 8;
  const kivi = new THREE.MeshStandardMaterial({ map: kt, roughness: .72 }), KY = .165;
  { const g = new THREE.PlaneGeometry(U1 - U0, V1 - V0).rotateX(-PI / 2).translate((U0 + U1) / 2, KY, -(V0 + V1) / 2), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * (U1 - U0) / 1.7, a.getY(i) * (V1 - V0) / 1.7); add(g.applyMatrix4(mx), kivi); Q('#9b958c', BX(U0, U1, -.1, KY + .015, -V0, -V0 + .25), BX(U0 - .2, U0, -.1, KY + .03, -V1, -V0), BX(U1, U1 + .2, -.1, KY + .03, -V1, -V0), BX(U0, U1, -.1, KY + .03, -V1 - .2, -V1)); }
  // ---- kaareva katos: akseli pitkin terminaalia, punaiset kaaret ja harmaa läpikuultava kate ----
  const Y = 3.25, kaari = (v0, v1, nousu, N) => { const c = (v0 + v1) / 2, r = (v1 - v0) / 2; return Array.from({ length: N + 1 }, (_, i) => { const a = PI - i / N * PI; return [c + Math.cos(a) * r, Y + .12 + Math.sin(a) * nousu]; }); };
  function katos(u0, u1, v0, v1, nousu, tol, valot) {
    const N = hieno ? 12 : 8, P = kaari(v0, v1, nousu, N), vali = hieno ? 2 : 4, n = Math.max(1, Math.round((u1 - u0) / vali));
    for (let i = 0; i < N; i++) { const [a, ya] = P[i], [b, yb] = P[i + 1], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([u0, ya, -a, u1, ya, -a, u1, yb, -b, u0, ya, -a, u1, yb, -b, u0, yb, -b], 3)); g.computeVertexNormals(); KA.push(g); }
    for (let j = 0; j <= n; j++) { const u = u0 + (u1 - u0) * j / n, r = j === 0 || j === n ? .075 : .045; for (let i = 0; i < N; i++) Q(PUN, tanko(V3(u, P[i][1], -P[i][0]), V3(u, P[i + 1][1], -P[i + 1][0]), r, 5)); }
    for (const i of [N * .25, N * .5, N * .75]) Q(PUN2, tanko(V3(u0, P[i][1], -P[i][0]), V3(u1, P[i][1], -P[i][0]), .035, 5));
    // päädyn toinen, sisempi kaari ja sitä kannattavat pienat
    for (const u of [u0, u1]) { const S = kaari(v0 + .55, v1 - .55, nousu - .5, N); for (let i = 0; i < N; i++) Q(PUN, tanko(V3(u, S[i][1], -S[i][0]), V3(u, S[i + 1][1], -S[i + 1][0]), .035, 5)); for (const i of [2, N / 2, N - 2]) Q(PUN, tanko(V3(u, S[i][1], -S[i][0]), V3(u, P[i][1], -P[i][0]), .03, 5)); }
    for (const v of [v0, v1]) Q(PUN, BX(u0 - .5, u1 + .5, Y - .1, Y + .14, -v - .09, -v + .09));
    for (const u of tol) { Q(PUN, BX(u - .09, u + .09, Y - .12, Y + .1, -v1 - .6, -v0 + .3)); for (const v of [v0, v1]) { Q(PUN, BX(u - .09, u + .09, KY, Y, -v - .09, -v + .09)); Q('#a8a49c', new THREE.CylinderGeometry(.2, .3, .1, 10).translate(u, KY + .04, -v)); este(u, v); } }
    for (const u of valot) { const v = (v0 + v1) / 2; kulho(u, v); }
  }
  // musta kulhovalaisin varren päässä, valo ylöspäin kattoon
  function kulho(u, v, y = Y) { Q('#1c2022', new THREE.CylinderGeometry(.46, .1, .3, 14).translate(u, y + .5, -v), new THREE.CylinderGeometry(.04, .04, .34, 6).translate(u, y + .2, -v)); VA.push(new THREE.CircleGeometry(.42, 14).rotateX(-PI / 2).translate(u, y + .655, -v)); }
  const rivi = (a, b, s) => { const o = []; for (let u = a; u <= b + .01; u += s) o.push(u); return o; };
  katos(-52, 56, 4.4, 7.6, 1.45, rivi(-52, 56, 6), rivi(-49, 53, 12)); // ajoradan vieressä koko laiturin pituinen
  for (const k of [0, 1, 2]) katos(-9.6 + k * .4, 7.6, 9.9 + k * 4.9, 14.5 + k * 4.9, 2.15, [-9 + k * .4, -1, 7], [-5, 3]); // kolme rinnakkaista katosta kioskin edessä
  // ---- lasinen odotushalli, jonka kulmat on viistetty ----
  {
    const a = -25, b = -10.5, c = 14, e = 24.8, h = 4.5, k = 1.25, R = [[a + k, c], [b - k, c], [b, c + k], [b, e - k], [b - k, e], [a + k, e], [a, e - k], [a, c + k]], ry = [[KY, .5], [1.75, .12], [3.2, .12], [h - .05, .16]];
    umpi(a, b, c, e);
    R.forEach((p, i) => { const q = R[(i + 1) % 8], l = Math.hypot(q[0] - p[0], q[1] - p[1]), th = Math.atan2(q[1] - p[1], q[0] - p[0]), P = (g) => g.rotateY(th).translate((p[0] + q[0]) / 2, 0, -(p[1] + q[1]) / 2), n = Math.max(1, Math.round(l / 2.9));
      G(P(new THREE.PlaneGeometry(l, h - .4).translate(0, h / 2 + .1, 0))); for (const [y, s] of ry) Q(TUM, P(BX(-l / 2, l / 2, y, y + s, -.07, .07))); for (let j = 1; j < n; j++) Q(TUM, P(BX(-l / 2 + l * j / n - .05, -l / 2 + l * j / n + .05, KY, h, -.07, .07))); Q(PUN2, BX(p[0] - .1, p[0] + .1, KY, h + .1, -p[1] - .1, -p[1] + .1));
      // räystään viisto punaruskea pelti
      const ce = [(a + b) / 2, (c + e) / 2], u = (r, m) => [ce[0] + (r[0] - ce[0]) * m, ce[1] + (r[1] - ce[1]) * m], A0 = u(p, 1.05), B0 = u(q, 1.05), A1 = u(p, .93), B1 = u(q, .93), nel = (y0, y1, A, B, C, D_, v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([A[0], y0, -A[1], B[0], y0, -B[1], C[0], y1, -C[1], A[0], y0, -A[1], C[0], y1, -C[1], D_[0], y1, -D_[1]], 3)); g.computeVertexNormals(); Q(v, g); };
      nel(h + .02, h + .2, A0, B0, B0, A0, PUN2); nel(h + .2, h + 1.05, A0, B0, B1, A1, HARJA); nel(h + 1.05, h + 1.06, A1, B1, ce, ce, '#4b4540'); nel(h + .03, h + .02, B0, A0, ce, ce, '#8b8780'); });
    Q('#8f8a82', BX(a + .6, b - .6, KY, KY + .03, -e + .6, -c - .6)); // lattia
    for (let u = a + 2.5; u < b - 1; u += 3.2) { Q('#e6e7e4', tanko(V3(u, h - .25, -c - .5), V3(u, h - .25, -e + .5), .05)); for (let v = c + .5; v < e - 2; v += 2.4) Q('#e6e7e4', tanko(V3(u, h - .25, -v), V3(u, h - .95, -v - 1.2), .035), tanko(V3(u, h - .95, -v - 1.2), V3(u, h - .25, -v - 2.4), .035)); Q('#e6e7e4', tanko(V3(u, h - .95, -c - 1.4), V3(u, h - .95, -e + 1.6), .04)); VA.push(BX(u - .6, u + .6, h - .2, h - .14, -19.5, -19.3)); }
    for (const v of [15.3, 19, 22.8]) for (const u of [-21.5, -18.7, -15.9, -13.1]) penkki(u, v);
    // liukuportaat metroon
    Q('#3a3f42', BX(-22, -14, KY, 1.1, -21.3, -21.15), BX(-22, -14, KY, 1.1, -20.3, -20.15)); Q('#b9bec0', BX(-22, -14, 1.1, 1.18, -21.33, -21.12), BX(-22, -14, 1.1, 1.18, -20.33, -20.12));
  }
  // vaaleankeltainen kuppipenkki
  function penkki(u, v, s = 1) { Q('#d9cf9c', BX(u - 1.2, u + 1.2, .55, .62, -v - .24, -v + .24)); for (let i = 0; i < 4; i++) Q('#d9cf9c', BX(u - 1.18 + i * .61, u - .64 + i * .61, .64, 1.06, -v - s * .24 - .03, -v - s * .24 + .03)); Q('#3a3f42', BX(u - .9, u - .82, KY, .56, -v - .05, -v + .05), BX(u + .82, u + .9, KY, .56, -v - .05, -v + .05)); }
  for (const u of [-46, -34, 31, 46]) penkki(u, 6.9);
  // ---- punainen kioskitalo: peltilevyt tummissa listoissa ----
  {
    const a = 8.4, b = 41, c = 12.4, e = 24.6, h = 3.95, pt = canvasTex(512, 512, (g, w) => { g.fillStyle = '#3a1512'; g.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) { const q = g.createLinearGradient(0, y * w / 4, 0, (y + 1) * w / 4), k = rnd(.94, 1.05), v = (c_) => '#' + new THREE.Color(c_).multiplyScalar(k).getHexString(); q.addColorStop(0, v('#c03028')); q.addColorStop(1, v('#a5251f')); g.fillStyle = q; g.fillRect(x * w / 2 + 7, y * w / 4 + 7, w / 2 - 14, w / 4 - 14); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x * w / 2 + 7, y * w / 4 + 7, w / 2 - 14, 4); } }); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.anisotropy = 8;
    const sei = [], S = (l, x, v, th) => { const g = new THREE.PlaneGeometry(l, h - KY), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) * l / 2.3, t.getY(i) * (h - KY) / 2.52); sei.push(g.translate(0, (h + KY) / 2, 0).rotateY(th).translate(x, 0, -v)); };
    umpi(a, b, c, e); S(b - a, (a + b) / 2, c, 0); S(b - a, (a + b) / 2, e, PI); S(e - c, a, (c + e) / 2, -PI / 2); S(e - c, b, (c + e) / 2, PI / 2);
    add(yhd(sei, true), I.pelti = new THREE.MeshStandardMaterial({ map: pt, roughness: .42, metalness: .12 }), { c: true });
    Q('#2c3033', BX(a - .18, b + .18, h, h + .28, -e - .18, -c + .18)); Q('#55524d', BX(a, b, h + .28, h + .3, -e, -c)); Q('#8d9498', BX(16, 19, h + .3, h + 1.3, -20, -17.6), BX(30, 34, h + .3, h + 1.1, -21, -18)); for (let u = a + 5.5; u < b; u += 5.5) Q(PUN2, BX(u - .1, u + .1, KY, h, -c, -c + .1));
    // antenni katolla
    Q('#50565a', tanko(V3(13, h, -19), V3(13, h + 3.4, -19), .03, 5), tanko(V3(12.3, h + 3.1, -19), V3(13.9, h + 3.1, -19), .018, 4), tanko(V3(12.5, h + 2.5, -19), V3(13.6, h + 2.5, -19), .018, 4)); for (let i = 0; i < 6; i++) Q('#50565a', tanko(V3(12.4 + i * .27, h + 3.1, -19.45 + i * .03), V3(12.4 + i * .27, h + 3.1, -18.55 - i * .03), .01, 4));
    // pääty katosten puolella: kioskin ovi ja ikkuna, kyltit ja keltaiset postilaatikot
    Q(TUM, BX(a - .08, a + .02, KY, 2.95, -21.9, -15.6)); const ik = [[-21.7, -19.9], [-19.7, -18.5], [-18.3, -17.1], [-16.9, -15.8]]; for (const [z0, z1] of ik) KI.push([a - .1, z0, z1]);
    for (const z of [-19.15, -17.75]) Q('#c9cdcf', BX(a - .2, a - .14, .9, 1.35, z - .02, z + .02)); for (const v of [13.35, 14.15]) { Q(KEL, BX(a - .62, a - .1, .75, 1.75, -v - .27, -v + .27), new THREE.CylinderGeometry(.27, .27, .52, 12, 1, false, 0, PI).rotateZ(PI / 2).rotateX(PI).translate(a - .36, 1.75, -v)); Q('#5b4310', BX(a - .64, a - .62, 1.5, 1.55, -v - .17, -v + .17)); Q('#4a4f52', BX(a - .42, a - .3, KY, .75, -v - .05, -v + .05)); }
    // pitkä sivu kävelytien puolella: toinen sisäänkäynti ja istutukset seinän vieressä
    Q(TUM, BX(27.6, 31.4, KY, 2.9, -c - .02, -c + .08)); for (const x of [27.8, 29.6]) KI2.push([x, x + 1.6, -c + .1]); istutus(10.5, 20.5, 11, 12.2); istutus(33, 40.5, 11, 12.2);
  }
  // ---- istutusaltaat ----
  function istutus(u0, u1, v0, v1, kork = .5) {
    Q('#8d8a82', BX(u0, u1, KY, kork, -v0 - .16, -v0), BX(u0, u1, KY, kork, -v1, -v1 + .16), BX(u0, u0 + .16, KY, kork, -v1, -v0), BX(u1 - .16, u1, KY, kork, -v1, -v0)); Q('#3b2f26', BX(u0 + .1, u1 - .1, KY, kork - .07, -v1 + .1, -v0 - .1)); umpi(u0, u1, v0, v1);
    const n = Math.round((u1 - u0) * (v1 - v0) * (hieno ? 5 : 2.5)); for (let i = 0; i < n; i++) { const r = rnd(.16, .36), g = new THREE.IcosahedronGeometry(r, hieno ? 1 : 0), p = g.attributes.position, s = rnd(99); for (let k = 0; k < p.count; k++) { const q = 1 + .3 * Math.sin(p.getX(k) * 31 + s) * Math.cos(p.getZ(k) * 27 + p.getY(k) * 19 + s); p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * 1.15, p.getZ(k) * q); } g.computeVertexNormals(); PE.push(vari(g.rotateY(s).translate(rnd(u0 + .3, u1 - .3), kork + r * rnd(.35, 1), -rnd(v0 + .3, v1 - .3)), ['#3f6b2c', '#527f35', '#67923f', '#35602b', '#5b8a3a', '#8b4a33'][rnd(rnd() < .2 ? 6 : 5) | 0])); }
  }
  istutus(-26.5, -13, 11.7, 13.4); istutus(-45, -33, 13, 17); istutus(44.5, 56, 13, 17);
  // ---- M-pylväät: metallitanko tarroineen ja punainen kilpi ----
  const mt = canvasTex(256, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ea2c20'); q.addColorStop(1, '#cf2017'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 232px ${FO}`; g.fillText('M', w / 2, h * .29); }), mG = [];
  for (const [u, v] of [[-12.6, 9.5], [43, 10.6]]) { Q('#a9aeb0', new THREE.CylinderGeometry(.085, .085, 5.1, 14).translate(u, 2.7, -v)); Q('#8a4a42', new THREE.CylinderGeometry(.2, .3, .1, 14).translate(u, KY + .04, -v)); for (const [y, c, s] of [[1.25, '#e8e6df', .16], [1.62, '#2f3a40', .1], [1.9, '#d9c14a', .09], [2.7, '#dfe3e4', .22], [3.02, '#3c6f9a', .08]]) Q(c, new THREE.CylinderGeometry(.088, .088, s, 14, 1, true, rnd(6), 2.4).translate(u, y, -v)); Q('#7c1712', BX(u - .19, u + .19, 5.16, 6.99, -v - .49, -v + .49)); for (const [t, x, z, l] of [[0, 0, .195, .96], [PI, 0, -.195, .96], [PI / 2, .495, 0, .36], [-PI / 2, -.495, 0, .36]]) mG.push(new THREE.PlaneGeometry(l, 1.8).rotateY(t).translate(x, 0, z).rotateY(-PI / 2).translate(u, 6.075, -v)); este(u, v, .12); }
  add(yhd(mG, true), I.mKyl = new THREE.MeshStandardMaterial({ map: mt, emissiveMap: mt, emissive: '#fff', emissiveIntensity: .2, roughness: .4 }), { c: true });
  // ---- kyltit samaan kuvaan: asema, kioski ja linjojen laiturikilvet ----
  const kG = [], KYL = canvasTex(1024, 1024, (g, w) => { g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, w);
    g.fillStyle = M_PUN; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#fff'; g.font = `700 92px ${FO}`; g.fillText('M', 24, 68); g.font = `700 72px ${FO}`; g.fillText('Itäkeskus', 130, 68); g.font = `500 68px ${FO}`; g.fillText('Östra centrum', 470, 68);
    g.fillStyle = '#15306e'; g.fillRect(0, 128, 512, 160); g.fillStyle = '#ffd21f'; g.font = `700 104px ${FO}`; g.textAlign = 'center'; g.fillText('kioski', 256, 206); g.fillStyle = '#f4f4f1'; g.fillRect(512, 128, 512, 160); g.fillStyle = M_PUN; g.fillRect(512, 128, 512, 74); g.fillStyle = '#1d3f9b'; g.fillRect(900, 212, 66, 66); g.fillStyle = '#fff'; g.font = `700 56px ${FO}`; g.fillText('A', 933, 247); g.fillStyle = '#1d3f9b'; g.textAlign = 'left'; g.font = `600 48px ${FO}`; g.fillText('↓ Metro', 536, 247);
    LINJAT.forEach(([n, a], i) => { const y = 288 + i * 128; g.fillStyle = '#f7f7f4'; g.fillRect(0, y, 1024, 128); g.fillStyle = '#ffcb05'; g.fillRect(0, y, 1024, 22); g.fillStyle = n === '15' ? '#00807a' : n === '500' ? '#ca4000' : '#007ac9'; g.fillRect(20, y + 34, 200, 82); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 78px ${FO}`; g.fillText(n, 120, y + 78); g.fillStyle = '#14222c'; g.textAlign = 'left'; g.font = `600 70px ${FO}`; g.fillText(a, 250, y + 78); });
    g.fillStyle = '#e9dcc0'; g.fillRect(0, 672, 1024, 352); for (let i = 0; i < 9; i++) { g.fillStyle = ['#c24a34', '#e7b23c', '#4d7f52', '#3f6ea5', '#f3efe4'][i % 5]; g.fillRect(20 + i * 112, 720 + (i % 3) * 22, 92, 130); g.fillStyle = '#6a5235'; g.fillRect(0, 866, 1024, 10); g.fillRect(20 + i * 112, 890, 92, 90); } g.fillStyle = '#fff6df'; g.fillRect(0, 672, 1024, 22); }); KYL.anisotropy = 8;
  const kyl = (w, h, [x0, y0, x1, y1]) => { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, (a.getX(i) ? x1 : x0) / 1024, 1 - (a.getY(i) ? y0 : y1) / 1024); return g; }, ASE = [0, 0, 1024, 128];
  kG.push(kyl(4.6, .575, ASE).translate(-17.7, 2.85, -13.92)); kG.push(kyl(3.4, .425, ASE).rotateY(PI / 2).translate(-10.42, 2.85, -18)); kG.push(kyl(3.4, .425, ASE).rotateY(-PI / 2).translate(-25.08, 2.85, -18));
  kG.push(kyl(2.3, .72, [0, 128, 512, 288]).rotateY(-PI / 2).translate(8.2, 3.35, -17)); kG.push(kyl(2.5, .78, [512, 128, 1024, 288]).rotateY(-PI / 2).translate(8.2, 3.35, -20.2)); kG.push(kyl(3.8, .475, ASE).translate(29.5, 3.25, -12.28));
  for (const [u, i] of [[21, 2], [-18, 1], [-50.5, 0]]) { const R = [0, 288 + i * 128, 1024, 416 + i * 128]; for (const s of [1, -1]) kG.push(kyl(2.2, .275, R).rotateY(s * PI / 2).translate(u + s * .05, 2.86, -6)); Q('#dfe2e2', BX(u - .04, u + .04, 2.7, 3.02, -7.14, -4.86)); Q('#50565a', BX(u - .015, u + .015, 3, Y, -6.9, -6.87), BX(u - .015, u + .015, 3, Y, -5.13, -5.1)); }
  for (const [x, z0, z1] of KI) kG.push(kyl(z1 - z0, 2.5, [0, 672, 1024, 1024]).rotateY(-PI / 2).translate(x - .01, 1.5, (z0 + z1) / 2)); for (const [x0, x1, z] of KI2) kG.push(kyl(x1 - x0, 2.5, [0, 672, 1024, 1024]).translate((x0 + x1) / 2, 1.5, z));
  add(yhd(kG, true), I.kyl = new THREE.MeshStandardMaterial({ map: KYL, emissiveMap: KYL, emissive: '#fff', emissiveIntensity: .16, roughness: .45 }));
  // ---- sininen lähtönäyttö: seuraavat lähdöt Itäkeskuksesta HSL:n aikataulusta ----
  {
    let edm = -1; const t = canvasTex(1024, 560, () => { }), g = t.image.getContext('2d'), mk = t.image.width / 1024, lahdot = m => LINJAT.flatMap(([n, a, k]) => { const T = AT.taulu(n); if (!T) return []; const A = T[k] || []; return A.filter(q => q >= m).slice(0, 4).map(q => [q, n, a]); }).sort((a, b) => a[0] - b[0]).slice(0, 6);
    I.kello = s => { let m = Math.floor(s / 60); if (m === edm) return; edm = m; const w = 1024, h = 560, kl = q => String(Math.floor(q / 60) % 24).padStart(2, '0') + '.' + String(Math.floor(q) % 60).padStart(2, '0'); if (m < 180) m += 1440; g.setTransform(mk, 0, 0, mk, 0, 0); g.fillStyle = '#0b3f8f'; g.fillRect(0, 0, w, h); g.fillStyle = '#082f6d'; g.fillRect(0, 0, w, 84); g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `600 46px ${FO}`; g.fillText('Lähdöt  Avgångar', 28, 44); g.textAlign = 'right'; g.fillText(kl(m), w - 28, 44); lahdot(m).forEach(([q, n, a], i) => { const y = 124 + i * 77; if (i % 2) { g.fillStyle = '#0d4aa6'; g.fillRect(0, y - 38, w, 77); } g.fillStyle = '#ffd84a'; g.textAlign = 'left'; g.font = `700 58px ${FO}`; g.fillText(n, 28, y); g.fillStyle = '#fff'; g.font = `600 54px ${FO}`; g.fillText(a, 180, y); g.textAlign = 'right'; g.fillText(q - m < 10 ? Math.max(0, Math.floor(q - m)) + ' min' : kl(q), w - 28, y); }); t.needsUpdate = true; };
    const mat = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: '#d4d8de' }), nG = []; for (const [u, v] of [[3.4, 12.2], [-33, 6], [38, 6]]) { Q('#15181a', BX(u - .07, u + .07, 2.28, 3.18, -v - .8, -v + .8)); for (const s of [1, -1]) nG.push(new THREE.PlaneGeometry(1.5, .82).rotateY(s * PI / 2).translate(u + s * .075, 2.73, -v)); Q('#50565a', BX(u - .02, u + .02, 3.15, Y, -v - .5, -v - .46), BX(u - .02, u + .02, 3.15, Y, -v + .46, -v + .5)); } add(yhd(nG, true), mat); I.kello(8 * 3600);
  }
  // ---- roska-astiat ----
  for (const [u, v] of [[9.6, 11.4], [-11.6, 12.6], [25.5, 11.6], [-40, 8.5]]) { Q('#1b1e20', new THREE.CylinderGeometry(.33, .3, 1.05, 14).translate(u, KY + .55, -v), new THREE.CylinderGeometry(.35, .35, .06, 14).translate(u, KY + 1.1, -v)); este(u, v, .34); }
  // ---- yhdistäminen ----
  add(yhd(K), I.ter = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .18, side: DS }), { c: true }); if (PE.length) add(yhd(PE), I.pen = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), { c: hieno });
  add(yhd(L), new THREE.MeshStandardMaterial({ color: '#9fb9c2', roughness: .05, metalness: .5, transparent: true, opacity: .3, depthWrite: false, side: DS }), { ro: 2 });
  add(yhd(KA), I.kate = new THREE.MeshStandardMaterial({ color: '#aab7bb', roughness: .25, metalness: .25, transparent: true, opacity: .46, depthWrite: false, side: DS }), { ro: 2 }); add(yhd(VA), I.valo = new THREE.MeshStandardMaterial({ color: '#f5efe0', emissive: '#ffe6bd', emissiveIntensity: .15 }));
  // ---- linjojen omat bussit tasausajalla vastapäisessä reunassa: vain terminaalin oikeat linjat ----
  I.bussit = []; if (hieno) for (const [n, a, u] of [['92', 'Myllypuro', -26], ['500', 'Munkkivuori', 0]]) { if (n === d.id) continue; const b = teeBussi(n === '500' ? 'runko' : 'sini', n, a, true), q = maailmaan(u, -8.5); b.G.position.set(q.x, 0, q.z); b.G.rotation.y = Math.atan2(-E[0], E[1]); W.G.add(b.G); I.bussit.push(b); for (let k = -9; k <= 9; k += 1.5) for (const s of [-.9, .9]) { const r = maailmaan(u + k, -8.5 + s); W.lisaaEste?.(r.x, r.z, .5, 'bussi'); } }
  I.saa = (sn, yo) => { kivi.color.set(sn ? '#d9dfe6' : '#ffffff'); kivi.map = sn ? null : kt; kivi.needsUpdate = true; I.kate.color.set(sn ? '#e9eef3' : '#aab7bb'); I.kate.opacity = sn ? .8 : .46; I.pen?.color.set(sn ? '#cfd8dc' : '#ffffff'); I.valo.emissiveIntensity = .15 + yo * 2.4; I.mKyl.emissiveIntensity = .2 + yo * .75; I.kyl.emissiveIntensity = .16 + yo * .6; };
}
