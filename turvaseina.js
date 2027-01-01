// Turvaohjaamot: raitiovaunussa koko levyinen väliseinä ja lukittava ovi, bussissa takaseinä sekä puoliovi, jonka päällä on suojalasi
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries as yhd } from 'three/addons/utils/BufferGeometryUtils.js';
import { vari, canvasTex } from './maailma.js';
const RB = (w, h, d, r, x = 0, y = 0, z = 0) => new RoundedBoxGeometry(w, h, d, 2, r).translate(x, y, z), CY = (r, h, x = 0, y = 0, z = 0, s = 12) => new THREE.CylinderGeometry(r, r, h, s).translate(x, y, z);
const kok = l => yhd(l.map(g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; }));
let M_ = null;
const mat = () => M_ ||= {
  kromi: new THREE.MeshStandardMaterial({ color: '#c3c8cb', roughness: .28, metalness: .85 }),
  // kirkas turvalasi ulko-oven puolella, jotta lipun voi tarkistaa lasin läpi; muualla tummennettu, jotta matkustamon valot eivät heijastu tuulilasiin
  lasi: new THREE.MeshStandardMaterial({ color: '#b9d2d8', roughness: .05, metalness: .1, transparent: true, opacity: .06, depthWrite: false, side: THREE.DoubleSide }), tumma: new THREE.MeshStandardMaterial({ color: '#10181c', roughness: .08, metalness: .15, transparent: true, opacity: .62, depthWrite: false, side: THREE.DoubleSide }),
  reuna: new THREE.MeshStandardMaterial({ color: '#7fb0a6', roughness: .2, transparent: true, opacity: .55, depthWrite: false }),
};
const kyltit = {}; const kyltti = (n, w, h, piirra) => kyltit[n] ||= new THREE.MeshStandardMaterial({ map: canvasTex(w, h, piirra, true, false), roughness: .6, emissive: '#fff', emissiveIntensity: .12 });
const ohjaamoK = () => kyltti('ohjaamo', 512, 160, (g, w, h) => { g.fillStyle = '#f4f6f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2226'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 64px Barlow, Arial'; g.fillText('OHJAAMO', w / 2, 56); g.font = '500 32px Barlow, Arial'; g.fillText('Pääsy vain henkilökunnalle', w / 2, 116); });
const rauhaK = () => kyltti('rauha', 384, 384, (g, w) => { g.fillStyle = '#f4f6f7'; g.fillRect(0, 0, w, w); g.strokeStyle = '#c4201a'; g.lineWidth = 22; g.fillStyle = '#1b2226'; g.beginPath(); g.arc(150, 118, 34, 0, 7); g.fill(); g.beginPath(); g.roundRect(96, 158, 108, 92, 30); g.fill(); g.beginPath(); g.roundRect(222, 84, 84, 58, 14); g.fill(); g.beginPath(); g.moveTo(236, 138); g.lineTo(214, 168); g.lineTo(262, 140); g.fill(); g.beginPath(); g.arc(w / 2, 158, 128, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 90, 68); g.lineTo(w / 2 + 90, 248); g.stroke(); g.fillStyle = '#1b2226'; g.textAlign = 'center'; g.font = '600 31px Barlow, Arial'; g.fillText('Älä häiritse kuljettajaa', w / 2, 330); g.font = '500 28px Barlow, Arial'; g.fillText('ajon aikana', w / 2, 364); });
const lisaa = (p, g, m, o = {}) => { const x = new THREE.Mesh(g, m); x.castShadow = !!o.varjo; x.receiveShadow = !o.lasi; if (o.lasi) x.renderOrder = 3; p.add(x); return x; };
// raitiovaunu: seinä kohdassa z, s = +1 kun matkustamo on seinästä +z-suuntaan
export function ratikkaSeina(body, z, s, X, sisa) {
  const ov = [[], [], []], m = { ...mat(), runko: sisa }, W = X ? 2.34 : 2.26, H = W / 2, V = '#6d767b', T = '#2b3135', L = '#dfe3e4', Y0 = .37, Y1 = 1.16, Y2 = 2.4, KA = 2.84, d0 = .02, d1 = .8, R = [], K = [], las = [], tum = [], u = q => z + s * q;
  // vaalea laminaattiseinä, tumma potkulista ja alumiiniset pystyt
  const seg = (a, b) => { R.push(vari(RB(b - a, Y1 - Y0 - .1, .045, .008, (a + b) / 2, (Y0 + Y1) / 2 + .05, z), L), vari(RB(b - a, .13, .056, .006, (a + b) / 2, Y0 + .065, z), T)); (a > d0 ? las : tum).push(new THREE.PlaneGeometry(b - a - .04, Y2 - Y1 - .04).translate((a + b) / 2, (Y1 + Y2) / 2, z)); };
  seg(-H, d0 - .03); seg(d1 + .03, H); for (const x of [-H + .025, d0 - .03, d1 + .03, H - .025]) R.push(vari(RB(.05, KA - Y0, .07, .012, x, (KA + Y0) / 2, z), V)); R.push(vari(RB(W, .055, .07, .012, 0, Y1, z), V), vari(RB(W, .055, .07, .012, 0, Y2, z), V), vari(RB(W - .16, KA - Y2 - .03, .05, .01, 0, (KA + Y2) / 2 + .015, z), L), vari(RB((d0 - H) * -1 - .1, .03, .06, .008, (d0 - H) / 2, (Y1 + Y2) / 2 + .32, z), V));
  // ovi: kehys, ikkuna, lukko, kahva ja saranat
  const c = (d0 + d1) / 2, w = d1 - d0 - .03, oz = u(.012); ov[0].push(vari(RB(w, Y1 - Y0 - .06, .04, .01, c, (Y0 + Y1) / 2 + .01, oz), '#c9cfd2'), vari(RB(w, .11, .05, .006, c, Y0 + .085, oz), T)); for (const x of [c - w / 2 + .035, c + w / 2 - .035]) ov[0].push(vari(RB(.07, Y2 - Y1 + .02, .04, .01, x, (Y1 + Y2) / 2, oz), '#c9cfd2')); ov[0].push(vari(RB(w, .07, .04, .01, c, Y2 - .055, oz), '#c9cfd2')); ov[2].push(new THREE.PlaneGeometry(w - .13, Y2 - Y1 - .1).translate(c, (Y1 + Y2) / 2 - .01, oz));
  for (const q of [-.04, .05]) ov[1].push(RB(.028, .15, .018, .006, d0 + .075, 1.03, u(q)), CY(.011, .13, 0, 0, 0).rotateZ(Math.PI / 2).translate(d0 + .125, 1.05, u(q + Math.sign(q) * .03)), CY(.012, .03, 0, 0, 0).rotateX(Math.PI / 2).translate(d0 + .075, .975, u(q + Math.sign(q) * .006))); for (const y of [.62, 1.3, 2.2]) K.push(CY(.014, .1, d1 + .008, y, u(.04)));
  // käsijohde matkustamon puolella
  K.push(CY(.016, H + d0 - .22, 0, 0, 0).rotateZ(Math.PI / 2).translate((d0 - H) / 2, 1.02, u(.085))); for (const x of [-H + .16, d0 - .13]) K.push(CY(.01, .07, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 1.02, u(.05)));
  lisaa(body, kok(R), m.runko, { varjo: 1 }); lisaa(body, kok(K), m.kromi); lisaa(body, kok(tum), m.tumma, { lasi: 1 }); lisaa(body, kok(las), m.lasi, { lasi: 1 });
  // ovi kääntyy saranoistaan matkustamoon päin, kun kuljettaja käy ulkona
  const ovi = new THREE.Group(), si = g => g.translate(-d1, 0, -z); ovi.position.set(d1, 0, z); body.add(ovi); lisaa(ovi, si(kok(ov[0])), m.runko, { varjo: 1 }); lisaa(ovi, si(kok(ov[1])), m.kromi); lisaa(ovi, si(kok(ov[2])), m.lasi, { lasi: 1 });
  const ky = (mt, a, b, x, y, q) => { const o = lisaa(body, new THREE.PlaneGeometry(a, b), mt); o.position.set(x, y, u(q)); o.rotation.y = s > 0 ? 0 : Math.PI; }; ky(ohjaamoK(), .4, .125, c, 2.62, .029); ky(rauhaK(), .2, .2, -.42, 1.42, .008); return v => { ovi.rotation.y = s * 1.62 * v; };
}
// bussi: x-suunnassa ohjaamo on vasemmalla, käytävä alkaa kohdasta xs
export function bussiSeina(body, z0, sisa) {
  const m = { ...mat(), runko: sisa }, xs = 0, xv = -1.2, za = z0 + 1.12, zb = z0 + 2.2, V = '#3a4146', T = '#23282c', L = '#59636a', R = [], K = [], tum = [], las = [], re = [], D = [], DK = [];
  // takaseinä kattoon asti, ylhäällä tummennettu lasi
  const w = xs - xv, c = (xs + xv) / 2; R.push(vari(RB(w, 1.12, .05, .012, c, .94, zb), L), vari(RB(w, .12, .058, .006, c, .44, zb), T), vari(RB(w, .05, .065, .012, c, 1.52, zb), V), vari(RB(w, .09, .06, .012, c, 2.58, zb), V)); for (const x of [xv + .03, xs - .02]) R.push(vari(RB(.05, 2.24, .065, .014, x, 1.5, zb), V)); tum.push(new THREE.PlaneGeometry(w - .08, 1.0).translate(c, 2.04, zb));
  // puoliovi käytävän puolella: pyöristetty alaosa, yläpuolella vapaareunainen turvalasi, jottei pylväs peitä kuljettajan näkymää ovelle ja oikeaan peiliin
  const zl = zb - za; D.push(vari(RB(.045, .72, zl - .08, .014, xs, .84, (za + zb) / 2), L), vari(RB(.052, .11, zl - .08, .006, xs, .475, (za + zb) / 2), T), vari(RB(.075, .045, zl - .05, .016, xs, 1.215, (za + zb) / 2), V), vari(CY(.02, .86, xs, .81, zb - .07), V));
  { const S = new THREE.Shape(), a = za + .05, b = zb - .045, y0 = 1.245, y1 = 2.36, r = .16; S.moveTo(a, y0); S.lineTo(b, y0); S.lineTo(b, y1); S.lineTo(a + .1 + r, y1); S.quadraticCurveTo(a + .1, y1, a + .1 - .01, y1 - r); S.lineTo(a, y0 + .42); S.closePath(); /* rahastusaukko lasin alareunassa */ const h = new THREE.Path(); h.moveTo(a + .16, y0 + .04); h.lineTo(a + .5, y0 + .04); h.lineTo(a + .5, y0 + .17); h.lineTo(a + .16, y0 + .17); h.closePath(); S.holes.push(h); const g = new THREE.ShapeGeometry(S, 8).rotateY(-Math.PI / 2).translate(xs, 0, 0); las.push(g); const P = S.getPoints(8).map(p => new THREE.Vector3(xs, p.y, p.x)); for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], D = B.clone().sub(A), l = D.length(); if (l < .01) continue; re.push(new THREE.CylinderGeometry(.006, .006, l, 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2)); } }
  // lasin kiinnikkeet, salpa ohjaamon puolella, kahva, saranat ja kaide
  for (const z of [za + .26, zb - .24]) D.push(vari(RB(.05, .06, .04, .008, xs, 1.27, z), T)); D.push(vari(RB(.03, .1, .05, .008, xs - .035, 1.1, zb - .12), T), vari(CY(.01, .1, 0, 0, 0).rotateX(Math.PI / 2).translate(xs - .06, 1.12, zb - .16), T)); for (const y of [.62, 1.08]) K.push(CY(.014, .1, xs + .02, y, za + .05)); DK.push(CY(.015, zl - .3, 0, 0, 0).rotateX(Math.PI / 2).translate(xs + .075, 1.0, (za + zb) / 2)); for (const z of [za + .2, zb - .2]) DK.push(CY(.009, .07, 0, 0, 0).rotateZ(Math.PI / 2).translate(xs + .04, 1.0, z));
  lisaa(body, kok(R), m.runko, { varjo: 1 }); lisaa(body, kok(K), m.kromi); lisaa(body, kok(tum), m.tumma, { lasi: 1 });
  // ovi kääntyy etureunan saranoista käytävälle, joten kuljettaja pääsee suoraan ohjaamosta käytävää taaksepäin
  const ovi = new THREE.Group(), zs = za + .05, siirra = g => g.translate(-xs, 0, -zs); ovi.position.set(xs, 0, zs); body.add(ovi); lisaa(ovi, siirra(kok(D)), m.runko, { varjo: 1 }); lisaa(ovi, siirra(kok(DK)), m.kromi); lisaa(ovi, siirra(kok(las)), m.lasi, { lasi: 1 }); lisaa(ovi, siirra(kok(re)), m.reuna, { lasi: 1 });
  { const o = lisaa(ovi, new THREE.PlaneGeometry(.19, .19), rauhaK()); o.position.set(.026, .88, (za + zb) / 2 + .1 - zs); o.rotation.y = Math.PI / 2; const q = lisaa(body, new THREE.PlaneGeometry(.36, .1125), ohjaamoK()); q.position.set(c, 1.38, zb + .028); }
  return { aseta(v) { ovi.rotation.y = 1.42 * v * v * (3 - 2 * v); } };
}
