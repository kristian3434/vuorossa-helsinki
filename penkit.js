// Bussien matkustajapenkki: harmaa kuori, jonka yläreuna on avoin kahvakaari, ja sininen raitakuvioinen kangas
import * as THREE from 'three';
import { canvasTex, vari } from './maailma.js';
let T = null;
export const kangasKuva = () => T ||= (() => { const t = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#0b3aa6'; g.fillRect(0, 0, w, h); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, V = ['#2f6ad0', '#3f7bdc', '#2559c2', '#4a86e2'];
  for (let y = 5, i = 0; y < h - 6; i++) { const p = i % 3 === 1 ? 13 : 7; let x = -r() * 150; while (x < w) { const l = p > 10 ? 40 + r() * 80 : 70 + r() * 190; g.fillStyle = V[r() * 4 | 0]; for (const o of [0, w]) { g.beginPath(); g.roundRect(x + o, y, l, p, p / 2); g.fill(); } x += l + 12 + r() * 46; } y += p + 6; }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,10,50' : '190,215,255'},.05)`; g.fillRect(r() * w, r() * h, 2, 1.5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
const muoto = (b, t, y0, y1, r) => { const m = new THREE.Shape(); m.moveTo(-b + r, y0); m.lineTo(b - r, y0); m.quadraticCurveTo(b, y0, b, y0 + r); m.lineTo(b, y1 - .2); m.bezierCurveTo(b, y1 - .08, t + .02, y1 - .06, t, y1 - r * .6); m.quadraticCurveTo(t - .01, y1, t - r, y1 + .004); m.lineTo(-t + r, y1 + .004); m.quadraticCurveTo(-t + .01, y1, -t, y1 - r * .6); m.bezierCurveTo(-t - .02, y1 - .06, -b, y1 - .08, -b, y1 - .2); m.lineTo(-b, y0 + r); m.quadraticCurveTo(-b, y0, -b + r, y0); return m; };
const pur = (m, d, v) => new THREE.ExtrudeGeometry(m, { depth: d, bevelEnabled: v > 0, bevelThickness: v, bevelSize: v, bevelSegments: 2, curveSegments: 5 });
// selkänojan kaltevuus ja ristiselän kaari, z kasvaa taaksepäin
const taita = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = y - .45; p.setZ(i, p.getZ(i) + .13 * u + .03 * Math.sin(Math.min(1, Math.max(0, u / .55)) * Math.PI) * -1); } g.computeVertexNormals(); return g; };
const skaala = g => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 2); return g; };
let P = null; const osat = () => P ||= (() => {
  const K = muoto(.205, .165, .4, 1.17, .05), a = new THREE.Path(); a.moveTo(-.118, 1.035); a.quadraticCurveTo(0, 1.062, .118, 1.035); a.quadraticCurveTo(.142, 1.034, .137, 1.06); a.lineTo(.128, 1.112); a.quadraticCurveTo(.124, 1.135, .1, 1.136); a.lineTo(-.1, 1.136); a.quadraticCurveTo(-.124, 1.135, -.128, 1.112); a.lineTo(-.137, 1.06); a.quadraticCurveTo(-.142, 1.034, -.118, 1.035); K.holes.push(a);
  const kuori = taita(pur(K, .03, .01).translate(0, 0, .21)), S = new THREE.Shape(); { const w = .178, y0 = .47, y1 = .985; S.moveTo(-w, y0); S.lineTo(w, y0); S.lineTo(w, y1 - .06); S.quadraticCurveTo(w - .004, y1, w - .05, y1 + .008); S.quadraticCurveTo(0, y1 + .034, -w + .05, y1 + .008); S.quadraticCurveTo(-w + .004, y1, -w, y1 - .06); S.closePath(); }
  const selka = skaala(taita(pur(S, .03, .014).translate(0, 0, .173))), I = new THREE.Shape(); { const w = .185; I.moveTo(-w, -.17); I.quadraticCurveTo(-w, -.205, -w + .05, -.212); I.quadraticCurveTo(0, -.226, w - .05, -.212); I.quadraticCurveTo(w, -.205, w, -.17); I.lineTo(w - .006, .165); I.lineTo(-w + .006, .165); I.closePath(); }
  const ist = (d, v, y) => pur(I, d, v).rotateX(Math.PI / 2).translate(0, y, 0), pohja = ist(.035, .012, .432), tyyny = skaala(ist(.028, .014, .478));
  return { kuori: [[kuori, '#4b4f53'], [pohja, '#3c4044'], [new THREE.BoxGeometry(.05, .4, .28).translate(0, .2, .02), '#6b7176']], kangas: [selka, tyyny] };
})();
export function raitaPenkki(x, y, z, kangas) { const o = osat(); for (const g of o.kangas) kangas.push(g.clone().translate(x, y, z)); return o.kuori.map(([g, v]) => vari(g.clone().translate(x, y, z), v)); }
