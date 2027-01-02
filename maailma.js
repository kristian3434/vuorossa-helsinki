// Kaupunki: geometria, materiaalit, sää ja valaistus
import { teeIlmakeha, TAIVAS_GL } from './ilmakeha.js';
import { teePilvet, PILVI_GL } from './pilvet.js';
import { teeKruunusilta } from './silta.js';
import { yo as talviYo } from './talvi.js';
import { KOHDE } from './kohteet.js';
import { lankaM, langat, raideM, kiskoPala, kiskot, kiskoT, laituri, bussireuna, pinnatSaa } from './raide.js';
import { teeKatuelama } from './katuelama.js';
import { tasaaSeinat, kohdistaSeinat } from './seinasuunta.js';
import { asemaU } from './asemavalo.js';
import { aurinko, teeKevyet } from './varjot.js';
import { levitaRaiteet } from './raidevali.js';
import { etsiVaihteet } from './vaihteet.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rakennaRata } from './metro.js';
import { valmisteleAsemat, teeAsematUlko, talonTielta } from './asemaulko.js';
import { museonPuut } from './kansallismuseo.js';
import { varaaSisaankaynti, teeSisaankaynti } from './sisaankaynti.js';
import { sivuasema, sivuLaiturit } from './asemat.js';
import { teeMaaseutu } from './maaseutu.js';
import { varaaItakeskus, teeItakeskus } from './itakeskus.js';
import { PUH, pieneksi, sumenna } from './puhelin.js';
import { teeKartta, teeMaisema, maaMateriaali, maaTalvi, lehtivalo } from './maisema.js';
import { tee as teePinnat, pintaan, ruskaan, PIN } from './pinnat.js';
import { teeSatama, satamassa } from './satama.js';
import { taustatalot } from './kaupunki.js';
import { teeMaisemat, mokkipaikka, torniKorvattu, muokkaaTalot } from './maisemat.js';
import { teeMaamerkit, maamerkki, VEISTOKSET } from './maamerkit.js';
import { teePysakit, teeMerkit, teeLiikennevalot, teeViitat } from './pysakit.js';
let PIIR = null; export const asetaPiirtaja = R => { PIIR = R; };

const TUPLAT = new Set("463.45_895.65_78 498.41_901.34_93 -102.17_-1311.75_12 -643.54_-336.63_12 -642.55_-336.45_12 -500.96_-2399.36_16 -1515.11_1301.53_16 -1352.26_459.09_16 275.51_65.18_12 -878.43_-1158.08_148 -1797.81_-2253.07_28 -822.80_-2109.90_12 -179.28_1827.65_28 -168.01_1868.60_20 -949.30_2483.16_12 -951.73_2473.37_12 -1771.93_-2237.53_36 -1771.61_-2236.25_12 724.76_2445.19_16 1414.70_2297.21_16 -1939.79_-721.80_27 -2615.64_744.25_12 -2501.69_803.95_16 -2317.21_1091.68_39 -2276.48_1012.77_220 -2285.88_1088.22_12 2706.24_708.43_16 313.52_-1134.41_664 -843.67_2232.81_28 992.70_-1159.44_242 742.47_399.28_57 1593.24_2024.90_16 319.89_-1188.47_79 -1803.48_-2306.03_44 -2172.20_899.94_111 903.70_1514.20_228 315.90_-1189.82_306 -476.03_2404.92_173 -1520.14_1277.98_88 -340.82_-1164.75_247 1535.32_1275.15_16 1542.45_1289.45_12 -1489.76_2706.58_27 -1931.22_853.45_12 -2178.16_940.95_53 -787.19_-2287.27_189 -1675.47_-2394.00_12 -1355.92_474.14_16 2946.25_912.38_61 -2195.64_910.38_12 -265.51_-1710.66_276 2683.41_723.38_40 -1682.96_-2307.79_12 -611.53_-2478.02_125 -1534.20_2780.65_28 134.83_-2334.37_12 -1518.84_2756.28_28 -363.02_-2227.73_21 -1779.83_1208.92_182 2627.20_891.03_12 -694.42_2210.91_841 -1510.14_1327.68_47 812.28_1286.12_320 -1753.85_-2379.51_12 -2229.09_934.71_12 -1689.38_-2370.94_12 -2502.59_2754.70_24 -1717.11_785.32_136 -1366.49_710.19_12 -795.51_-2184.90_230 -1826.46_-2347.17_12 -2310.48_1254.82_16 -2454.89_2712.78_16 -1381.15_729.55_44 -1812.44_1230.95_84 -1552.53_1332.23_80 -2198.54_888.04_12 -1192.40_2796.29_19 -2215.64_914.88_32 -2512.98_2162.79_102 -1299.67_-1543.12_16 -909.34_-2926.96_12 -2427.41_2737.85_24 -988.17_2638.16_16 -1219.34_2779.40_16 -825.40_-2135.93_108".split(' '));
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q4 = THREE.Quaternion, C = THREE.Color;
const UP = new V3(0, 1, 0);

// ---------- datan luku ----------
export async function lataaLinja(id, edistyy) {
  const r = await fetch('linja' + id + '.json');
  if (!r.ok) throw new Error('Linjan ' + id + ' tietoja ei saatu ladattua');
  const { z } = JSON.parse(await r.text());
  edistyy?.(.4);
  const raw = Uint8Array.from(atob(z), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(buf).getUint32(0, true);
  const d = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  let o = 4 + n;
  const T = { '<f4': Float32Array, '<u4': Uint32Array, '<i2': Int16Array };
  for (const k in d.meta) {
    const m = d.meta[k];
    if (!Array.isArray(m)) continue;
    const A = T[m[0]], len = m[1] * A.BYTES_PER_ELEMENT;
    d[k] = new A(buf.slice(o, o + len));
    o += len + (4 - len % 4) % 4;
  }
  if (d.id === '12' && !d.alkuOk) alku12(d);
  if (d.id === '8' && !d.alkuOk) alku8(d);
  return d;
}
// Linjan 8 aineistossa lähtöpätkä oli vedetty suoraan kaarteen jatkeeksi, jolloin vaunu seisoi vinossa ja 10 m sivussa Ruusulankadun kiskoista.
// Alku kulkee nyt viereisen raiteen suuntaisena. Pisteiden väli säilyy, joten matkat eivät muutu.
function alku8(d) {
  const j = 13, [x, y] = d.path[j], ux = -.571, uy = .821, nx = .821, ny = .571; for (let i = j - 1; i >= 0; i--) { const t = (j - i) * 3, k = 1.1 * Math.min(1, t / 26) ** 1.6; d.path[i] = [x + ux * t + nx * k, y + uy * t + ny * k]; } d.alkuOk = 1;
}
// Linjan 12 aineistossa reitti alkoi ajoradalta 15 m ennen pysäkkiä, vaikka vaunu on 34 m pitkä.
// Alku kulkee nyt Mikonkadun oikeaa raidetta, ja vaunun taakse jää riittävästi kiskoa.
function alku12(d) {
  const R = [[-54.35, -774.34], [-55.23, -778.19], [-55.68, -782.13], [-55.74, -784.12], [-55.66, -790.12], [-55.24, -810.12], [-53.73, -852.92]], u = [], L = a => { let l = 0; for (let i = 1; i < a.length; i++) l += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]); return l; };
  for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let q = 0; q < n; q++) u.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); } u.push(R[R.length - 1]);
  const j = d.path.findIndex(q => q[1] < -859), ero = L([...u, d.path[j]]) - L(d.path.slice(0, j + 1)), pys = L(u.slice(0, u.findIndex(q => q[1] < -830.5) + 1));
  d.path = [...u, ...d.path.slice(j)]; d.stops.forEach((t, i) => { t.s = i ? t.s + ero : pys; }); d.info.forEach((q, i) => { if (i) q[0] += ero; }); for (const q of d.sig) q[0] += ero; for (const q of d.br || []) { q[0] += ero; q[1] += ero; } for (const q of d.turns) q[0] += ero; d.xr = d.xr.map(q => q + ero);
  // rosoiset reunakivet raiteen vierestä pois
  const c = d.curb, k = []; for (let i = 0; i < c.length; i += 4) { const x = (c[i] + c[i + 2]) / 2, y = (c[i + 1] + c[i + 3]) / 2; if (y > -775 || y < -905 || !d.path.slice(0, 50).some(q => Math.hypot(q[0] - x, q[1] - y) < 4.6)) k.push(c[i], c[i + 1], c[i + 2], c[i + 3]); } d.curb = new Float32Array(k); d.alkuOk = 1;
}

// ---------- tekstuurit ----------
function canvasTex(w, h, draw, srgb = true, rep = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(pieneksi(c));
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function kohina(base, amp, blotch, size = 512) {
  return canvasTex(size, size, (g, w, h) => {
    g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < blotch; i++) {
      const x = rnd(w), y = rnd(h), r = rnd(20, 90), l = Math.random() < .5 ? 0 : 255;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        q.addColorStop(0, `rgba(${l},${l},${l},.07)`); q.addColorStop(1, `rgba(${l},${l},${l},0)`);
        g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
      }
    }
    const d = g.getImageData(0, 0, w, h);
    for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - .5) * amp; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    g.putImageData(d, 0, 0);
  });
}
const nkartta = (t, k) => { const a = t.image, w = a.width, h = a.height, s = a.getContext('2d').getImageData(0, 0, w, h).data, H = (x, y) => s[(((y + h) % h) * w + (x + w) % w) * 4]; return canvasTex(w, h, g => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d.data[i] = 128 - (H(x + 1, y) - H(x - 1, y)) * k; d.data[i + 1] = 128 + (H(x, y + 1) - H(x, y - 1)) * k; d.data[i + 2] = 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, false); };
const laik = (g, w, h, n, r0, r1, a) => { for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h), r = rnd(r0, r1), l = Math.random() < .5 ? 0 : 255; for (const dx of [0, w, -w]) for (const dy of [0, h, -h]) { const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, `rgba(${l},${l},${l},${a})`); q.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } } };
const rake = (g, w, h, amp) => { const d = g.getImageData(0, 0, w, h), D = d.data; for (let i = 0; i < D.length; i += 4) { const n = (Math.random() + Math.random() - 1) * amp; D[i] += n; D[i + 1] += n; D[i + 2] += n; } g.putImageData(d, 0, 0); };
const asfaltti = () => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#8b8c8e'; g.fillRect(0, 0, w, h); laik(g, w, h, 90, 40, 190, .06); for (let i = 0; i < 9000; i++) { const l = rnd(70, 205) | 0; g.fillStyle = `rgba(${l},${l},${l + 3},.5)`; g.fillRect(rnd(w), rnd(h), rnd(1, 3), rnd(1, 3)); } for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(70,70,72,.1)'; g.fillRect(rnd(80, 700), rnd(80, 700), rnd(150, 300), rnd(120, 260)); } g.lineCap = 'round'; for (let i = 0; i < 9; i++) { let x = rnd(w), y = rnd(h), a = rnd(6.28); g.strokeStyle = 'rgba(58,58,60,.4)'; g.lineWidth = rnd(.8, 1.7); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 34; k++) { a += rnd(-.5, .5); x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); } rake(g, w, h, 60); });
const laatat = () => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#6f6c66'; g.fillRect(0, 0, w, h); const q = w / 12; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const l = 172 + rnd(-20, 20) | 0; g.fillStyle = `rgb(${l},${l - 2},${l - 7})`; g.fillRect(x * q + 1.5, y * q + 1.5, q - 3, q - 3); } laik(g, w, h, 60, 30, 130, .07); for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(60,58,55,.35)'; g.beginPath(); g.arc(rnd(w), rnd(h), rnd(1.5, 4), 0, 7); g.fill(); } rake(g, w, h, 34); });
const nupu = () => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#4d4b48'; g.fillRect(0, 0, w, h); const a = w / 14, b = h / 20; for (let y = 0; y < 20; y++) for (let x = -1; x < 15; x++) { const l = 128 + rnd(-30, 34) | 0, X = x * a + (y % 2) * a / 2; const q = g.createRadialGradient(X + a / 2, y * b + b / 2, 4, X + a / 2, y * b + b / 2, a * .62); q.addColorStop(0, `rgb(${l + 14},${l + 11},${l + 8})`); q.addColorStop(1, `rgb(${l - 34},${l - 36},${l - 38})`); g.fillStyle = q; g.beginPath(); g.roundRect(X + 3, y * b + 3, a - 6, b - 6, 10); g.fill(); } rake(g, w, h, 30); });
const nurmi = () => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); laik(g, w, h, 120, 30, 170, .1); for (let i = 0; i < 26000; i++) { const l = rnd(70, 235) | 0, x = rnd(w), y = rnd(h), a = rnd(6.28), k = rnd(4, 13); g.strokeStyle = `rgba(${l},${l},${l * .85 | 0},.5)`; g.lineWidth = rnd(.8, 1.9); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); g.stroke(); } });
let PT = null; const pinnat = () => PT ||= { road: asfaltti(), side: laatat(), bed: nupu(), park: nurmi() };
const uMarka = { value: 0 }, AALTO = { uT: { value: 0 }, uAal: { value: 1 } };
const lammikot = m => { m.onBeforeCompile = s => { s.uniforms.uMarka = uMarka; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGr=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGr;uniform float uMarka;float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}').replace('#include <map_fragment>', '#include <map_fragment>\nfloat gL=gn(vGr*.33)*.6+gn(vGr*1.1)*.4,gM=smoothstep(.42,.6,gL-(1.-uMarka)*.17)*step(.01,uMarka);diffuseColor.rgb*=(.86+.28*gn(vGr*.045)*gn(vGr*.21+9.)*1.6)*(1.-gM*.35);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.06,gM);').replace('#include <normal_fragment_maps>', 'vec3 gN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,gN,smoothstep(0.,.18,gM)));'); }; return m; };
const normaalit = canvasTex(256, 256, (g, w, h) => {
  const H = new Float32Array(w * h), W = [];
  for (let i = 0; i < 26; i++) W.push([Math.round(rnd(-7, 7)), Math.round(rnd(-7, 7)), rnd(6.28), rnd(.4, 1)]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (const [a, b, p, k] of W) s += k * Math.sin((a * x / w + b * y / h) * 6.2832 + p); H[y * w + x] = s; }
  const d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, a = H[y * w + (x + 1) % w] - H[y * w + (x + w - 1) % w], b = H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x];
    d.data[i] = 128 - a * 60; d.data[i + 1] = 128 - b * 60; d.data[i + 2] = 255; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
}, false);
const hehku = canvasTex(128, 128, (g, w) => {
  const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q; g.fillRect(0, 0, w, w);
}, true, false);
const varjo = canvasTex(64, 128, (g, w, h) => {
  g.filter = 'blur(9px)'; g.fillStyle = '#000'; g.fillRect(14, 14, w - 28, h - 28); sumenna(g, w, h, 9);
}, true, false);
const lehti = canvasTex(256, 256, (g, w, h) => {
  for (let i = 0; i < 190; i++) {
    const a = rnd(6.28), r = Math.sqrt(Math.random()) * 104, l = rnd(150, 255) | 0;
    g.save(); g.translate(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); g.rotate(rnd(6.28));
    g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.ellipse(0, 0, rnd(8, 14), rnd(4, 7), 0, 0, 7); g.fill(); g.restore();
  }
}, true, false);

const havu = canvasTex(256, 256, (g, w, h) => { g.lineCap = 'round'; const oksa = (x, y, a, l, d) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = 'rgb(120,96,78)'; g.lineWidth = d ? 2 : 4; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); for (let k = 0; k < l / 1.7; k++) { const u = k / (l / 1.7), s = k % 2 ? 1 : -1, b = a + s * rnd(.7, 1.1), c = rnd(140, 255) | 0, q = rnd(9, 16) * (1 - u * .4); g.strokeStyle = `rgb(${c * .92 | 0},${c},${c * .92 | 0})`; g.lineWidth = 2.3; g.beginPath(); g.moveTo(x + (X - x) * u, y + (Y - y) * u); g.lineTo(x + (X - x) * u + Math.cos(b) * q, y + (Y - y) * u + Math.sin(b) * q); g.stroke(); } if (!d) for (let k = 1; k < 8; k++) for (const s of [-1, 1]) oksa(x + (X - x) * k / 9, y + (Y - y) * k / 9, a + s * .85, (l * .52) * (1 - k / 11), 1); }; oksa(w / 2, h - 4, -Math.PI / 2, h - 20, 0); }, true, false);
// ---------- sää ja vuorokaudenaika ----------
export const AJAT = {
  aamu: { az: 112, alt: 13, sun: '#ffdfbd', si: 3.4, top: '#4a86c8', hor: '#f2dfcc', amb: 1.5, yo: 0.0, klo: 8.2 },
  paiva: { az: 205, alt: 40, sun: '#fff3df', si: 4.0, top: '#2f76c8', hor: '#cfe4f4', amb: 1.6, yo: 0, klo: 12.6 },
  ilta: { az: 268, alt: 7, sun: '#ffb27a', si: 3.6, top: '#4a6ba6', hor: '#ffcba0', amb: 1.5, yo: .45, klo: 17.4 },
  yo: { az: 150, alt: 34, sun: '#a5bbe6', si: .7, top: '#101d3a', hor: '#34425f', amb: 1.75, yo: 1, klo: 22.3 },
};
export const SAAT = {
  selkea: { cloud: .32, fog: .00085, wet: 0, snow: 0, sunK: 1 },
  kostea: { cloud: .5, fog: .0012, wet: .9, snow: 0, sunK: .9 },
  sade: { cloud: 1, fog: .0021, wet: 1, snow: 0, sunK: .16, tint: '#8d99a6' },
  lumi: { cloud: 1, fog: .0032, wet: .25, snow: 1, sunK: .2, tint: '#c3cad4' },
  sumu: { cloud: 1, fog: .0078, wet: .45, snow: 0, sunK: .22, tint: '#bcc3c8' },
  pilvi: { cloud: .95, fog: .0013, wet: 0, snow: 0, sunK: .34, tint: '#aab4be' },
  talvi: { cloud: .3, fog: .0011, wet: 0, snow: 1, sunK: .95 },
  syksy: { cloud: .5, fog: .0013, wet: .45, snow: 0, sunK: .88 },
};

const taivasMat = (IL, PI) => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new C() }, hor: { value: new C() }, sun: { value: new V3() }, sc: { value: new C() }, cl: { value: 0 }, cc: { value: new C() }, yo: { value: 0 }, t: { value: 0 }, disc: { value: 1 }, ...IL.U, ...PI.U },
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,sc,cc;uniform float cl,yo,t,disc;
  ${TAIVAS_GL}${PILVI_GL}
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.55));if(lW>.001)c=mix(c,ilmaV(vec3(v.x,y,v.z),sun),lW);vec3 c0=c;
  float s=max(dot(v,sun),0.);c+=sc*(pow(s,7.)*.22*(1.-.85*lW)+pow(s,90.)*.5*(1.-.45*lW))*(1.-cl*.8);c+=sc*smoothstep(.99955,.9998,s)*14.*disc*(1.-smoothstep(.6,1.,cl));
  float k=0.;if(pW>.5){vec4 q=pilviV(v);k=1.-q.z;float su=1.-smoothstep(.55,1.,cl)*.8;vec3 val=mix(cc,sc,.72)*su*(yo>.6?.55:1.),va=mix(cc*mix(.62,.8,cl),c0,.3);vec3 pc=(val*q.x*1.12+va*q.y*1.05)/1.;c=c*q.z+mix(pc,c0*k,(1.-q.w)*.9);if(yo>.6&&cl<.9){vec2 g=v.xz/(y+.3)*160.;c+=step(.9965,h(floor(g)))*q.z*smoothstep(.05,.3,y)*.8;}gl_FragColor=vec4(c,1.);return;}
  vec2 p=v.xz/(y+.16)*1.25+t*.004;float f=fb(p);k=smoothstep(1.-cl*.85-.12,1.18-cl*.5,f+.16);
  float lit=fb(p+sun.xz*.22);vec3 cw=mix(cc,sc*1.05+cc*.35,clamp((f-lit)*2.4+.45,0.,1.)*(1.-cl*.75));
  c=mix(c,cw,k*smoothstep(.015,.16,y)*.93);
  if(yo>.6&&cl<.9){vec2 g=v.xz/(y+.3)*160.;c+=step(.9965,h(floor(g)))*(1.-k)*smoothstep(.05,.3,y)*.8;}
  gl_FragColor=vec4(c,1.);}`
});

// ---------- talojen julkisivut ----------
function taloMateriaali(U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .86, envMapIntensity: .8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aA;attribute vec2 aL;flat varying vec4 vA;varying vec3 vW;flat varying vec3 vF;varying vec2 vL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=aA;vW=position;vF=normal;vL=aL;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      flat varying vec4 vA;varying vec3 vW;flat varying vec3 vF;varying vec2 vL;uniform float uYo,uLumi;uniform vec3 uTop,uHor,uTal;
      float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float bx(vec2 f,vec2 c,vec2 r,vec2 a){vec2 d=smoothstep(r+a,r-a,abs(f-c));return d.x*d.y;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float gW=0.,gL=0.;vec3 gC=vec3(0.),gKy=vec3(0.);
      vec3 fn=normalize(vF);if(fn.x<-.02||(abs(fn.x)<=.02&&fn.z<0.))fn=-fn;
      if(vA.x>8.5){float nn=hs(floor(vec2(vL.x+vL.y,vW.y)*2.2))*.05;diffuseColor.rgb*=.96+nn;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.73),uLumi*smoothstep(.45,.75,fn.y>=0.?fn.y:-fn.y));}
      else if(abs(fn.y)<.45){
        vec2 t=normalize(vec2(-fn.z,fn.x));float u=dot(vL,t)+40.,ty=vA.x,sd=vA.y,H=vA.z,yr=vA.w;
        float fh=yr<1925.?3.75:3.05,pu=2.1+sd*1.5,b0=1.1;vec2 r=vec2(.2+.06*sd,.29);
        if(ty>.5&&ty<1.5){fh=3.5;pu=yr>1960.?1.6:2.6;r=yr>1960.?vec2(.44,.3):vec2(.3,.33);}
        if(ty>1.5&&ty<2.5){fh=4.6;pu=5.;r=vec2(.38,.17);}
        if(ty>2.5){fh=5.5;pu=3.8;r=vec2(.17,.36);}
        bool ind_=ty>1.5&&ty<2.5,mat_=H>2.9&&ty<2.5&&H<(ind_?6.7:5.1);float oL=ind_?1.62:.62,oK=ind_?min(3.3,H-1.5):2.18;if(mat_){b0=.9;fh=H-1.86;pu=ind_?5.2:2.5+sd*1.3;r=ind_?vec2(.36,min(.3,.8/fh)):vec2(.27,min(.34,.62/fh));}
        float x=u/pu,y=(vW.y-b0)/fh;vec2 id=vec2(floor(x),floor(y)),f=vec2(fract(x),fract(y));
        vec2 a=vec2(fwidth(x),fwidth(vW.y)/fh)*.75+.004;
        bool shop=vW.y<4.4&&H>12.&&(ty>.5&&ty<1.5||(yr<1960.&&sd>.35));
        if(shop){x=u/4.2;id=vec2(floor(x),-7.);f=vec2(fract(x),vW.y/4.4);a=vec2(fwidth(x),fwidth(vW.y)/4.4)*.75+.004;r=vec2(.4,.32);}
        float top=smoothstep(H-.5,H-.9,vW.y+(shop?0.:fh*(1.-f.y)))*step(shop?0.:b0,vW.y);
        if(mat_){float oi=step(ind_?.6:.72,hs(vec2(id.x,floor(sd*531.)))),dx=abs(f.x-.5)*pu,sauma=(ind_?1.:step(.03,abs(dx-.02)))*(.86+.14*step(.05,abs(fract(vW.y*1.6)-.5)));float dk=oi*smoothstep(oL+a.x*pu,oL,dx)*smoothstep(oK+a.y*fh,oK,vW.y);vec3 dv=sd<.33?vec3(.06,.12,.09):sd<.66?vec3(.12,.13,.14):vec3(.2,.09,.05);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.6,.55),oi*smoothstep(oL+.1+a.x*pu,oL+.1,dx)*smoothstep(oK+.1+a.y*fh,oK+.1,vW.y));diffuseColor.rgb=mix(diffuseColor.rgb,dv*sauma,dk);top*=1.-oi;}
        vec2 c=shop?vec2(.5,.46):vec2(.5,.52);float leva=shop?4.2:pu,kork=shop?4.4:fh;
        vec3 V=normalize(vW-cameraPosition),T3=vec3(-fn.z,0.,fn.x);T3=vec3(t.x,0.,t.y);float vn=max(abs(dot(V,normalize(vF))),.06),vt=dot(V,T3),vy=V.y;float syv=(shop?.12:.2)*(1.-smoothstep(.12,.45,max(a.x,a.y)));
        vec2 fs=f+vec2(vt/leva,vy/kork)/vn*syv;
        float van=(yr<1935.&&ty<1.5&&!shop)?1.:0.,kaF=1.,kaA=1.;
        if(van>.5&&H>9.){float hk=fract(sd*7.31);bool ka=hk<.3?id.y<.5:hk<.52?(vW.y+fh*1.25>H-.6):hk<.6;if(ka){float R=r.x*pu,y0=c.y+r.y-R/fh;if(f.y>y0){float dl=length(vec2((f.x-.5)*pu,(f.y-y0)*fh)),ae=max(fwidth(u),fwidth(vW.y));kaA=smoothstep(R+ae,R-ae,dl);kaF=smoothstep(R+.12+ae,R+.12-ae,dl);}}}
        float auk=bx(f,c,r,a)*top*kaA,w=auk*bx(fs,c,r,a),kar=auk*(1.-bx(fs,c,r-vec2(.07/leva,.07/kork),a))*w,smy=auk-w,fr=bx(f,c,r+vec2(.035*2.4/pu,.03),a)*top*kaF;
        float pKyl=0.;vec3 kylV=vec3(0.);
        if(shop){float li=floor(id.x*.5),h1=hs(vec2(li,floor(sd*977.))),parit=mod(id.x,2.);
          if(parit>.5&&h1>.12){float oa=bx(f,vec2(.5,.36),vec2(.155,.33),a)*top;float ow=bx(fs,vec2(.5,.36),vec2(.13,.3),a)*oa;auk=max(auk*(1.-oa),oa);w=mix(w,ow,step(.5,bx(f,vec2(.5,.36),vec2(.2,.4),a)));float ovk=bx(f,c,r,a)*top*(1.-bx(f,vec2(.5,.36),vec2(.17,.4),a));w=max(w,ovk*bx(fs,c,r,a));auk=max(oa,ovk);kar=max(kar*ovk,oa*(1.-ow));smy=auk-w;}
          float kv=smoothstep(3.5,3.53,vW.y)*smoothstep(4.3,4.27,vW.y)*step(.12,h1);vec3 kp=h1<.3?vec3(.05,.055,.06):h1<.45?vec3(.17,.035,.03):h1<.6?vec3(.03,.1,.075):h1<.72?vec3(.03,.065,.13):h1<.86?vec3(.55,.5,.42):diffuseColor.rgb*.86;
          diffuseColor.rgb=mix(diffuseColor.rgb,kp,kv*top);
          if(vW.y<.5)diffuseColor.rgb*=.7;}
        float mull=shop?(1.-smoothstep(.006,.006+a.x,min(abs(fs.x-.5),abs(fs.y-.62))))*step(mod(id.x,2.),.5):(1.-smoothstep(.012,.012+a.x,abs(fs.x-.5)))*step(r.x,.35);if(van>.5&&yr>1894.&&yr<1923.&&fract(sd*3.77)<.72){float yk=c.y+r.y*.22,ph=fract((fs.x-.5+r.x)/(r.x*2.)*4.),e1=a.x*1.6/r.x;float ru=(1.-smoothstep(.05,.05+e1,min(ph,1.-ph)))*step(yk,fs.y);float rv=1.-smoothstep(.009,.009+a.y,min(abs(fs.y-yk),abs(fs.y-(yk+(r.y*.78)*.5))));mull=max(mull,max(ru,rv*step(yk-.03,fs.y)));}kar=max(kar,mull*w);
        float far=smoothstep(.3,.9,max(a.x,a.y));
        float n=hs(vec2(floor(u*.5),floor(vW.y*.6)))*.035;
        diffuseColor.rgb*=.93+n+.07*smoothstep(0.,6.,vW.y);
        float lik=hs(floor(vec2(u*.35,3.)))*.6+.4;diffuseColor.rgb*=1.-.1*lik*smoothstep(.25,.0,abs(f.x-.5)-r.x*.8)*smoothstep(.0,.5,.5-f.y)*step(.5,yr/1000.)*(1.-far)-.06*smoothstep(3.,0.,vW.y);
        if(sd>.52&&(yr>1960.||ty>1.5)&&!shop){vec2 b=vec2(u/.27,vW.y/.075);b.x+=mod(floor(b.y),2.)*.5;vec2 bf=abs(fract(b)-.5);float bv=1.-smoothstep(.15,.6,fwidth(b.y));float sau=max(smoothstep(.40,.46,bf.y),smoothstep(.455,.485,bf.x));diffuseColor.rgb*=mix(1.,mix(.86+.28*hs(floor(b)),1.22,sau*.7),bv);}
        else if(yr>1960.&&!shop){float el=max(smoothstep(.02,.0,abs(fract(x)-.0)*leva),smoothstep(.02,.0,abs(fract(y)-.0)*kork));diffuseColor.rgb*=1.-.3*el*(1.-far);}
        else{float vako=smoothstep(.03,.0,abs(fract(vW.y/.62)-.5)-.46);if(vW.y<b0+fh&&yr<1925.&&ty<1.5&&!shop)diffuseColor.rgb*=1.-.0*vako-.2*smoothstep(.47,.5,abs(fract(vW.y/.62)-.5))*(1.-far);}
        if(vW.y<b0&&!shop)diffuseColor.rgb*=.62;
        if(yr<1925.&&H>9.){float co=smoothstep(H-1.4,H-1.2,vW.y)*step(vW.y,H-.2);diffuseColor.rgb*=1.+co*.13;}
        vec3 trim=yr<1960.?vec3(.86,.83,.77):vec3(.5,.5,.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,trim,(fr-auk)*.75*(1.-far));
        if(van>.5&&H>8.){float nf=(1.-far)*top,dm=(abs(f.x-.5)-r.x)*pu,yl=(f.y-c.y-r.y)*fh,ya=(c.y-r.y-f.y)*fh,lx=smoothstep(.24,.2,dm)*step(.5,kaF+step(yl,0.)),e=fwidth(vW.y)+.004;
          float li=smoothstep(.13,.13+e,yl)*smoothstep(.33+e,.33,yl)*smoothstep(.24,.2,dm),vali=smoothstep(.0,.08,yl)*smoothstep(.13+e,.13,yl)*lx,sl=smoothstep(.03,.03+e,ya)*smoothstep(.17+e,.17,ya)*lx,sv=smoothstep(.17,.17+e,ya)*smoothstep(.42,.17,ya)*lx;if(kaA<1.||kaF<1.){li=0.;vali=0.;}
          diffuseColor.rgb=mix(diffuseColor.rgb,trim*1.04,(li*step(.25,fract(sd*5.3))+sl)*.8*nf);diffuseColor.rgb*=1.-(vali*.3+sv*.32)*nf;
          float ko=fract(sd*11.7);if(ko>.4){float p3=abs(fract(x/3.)-.5);float ls=smoothstep(.5-.24/(3.*pu)-a.x,.5-.24/(3.*pu),p3)*step(b0+fh,vW.y)*step(vW.y,H-1.5);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,trim,.45),ls*(1.-far*.6));float lv=smoothstep(.5-.42/(3.*pu),.5-.24/(3.*pu),p3)*(1.-ls);diffuseColor.rgb*=1.-.16*lv*step(b0+fh,vW.y)*(1.-far);}
          if(ko<.62){float ky2=vW.y-b0-fh;diffuseColor.rgb=mix(diffuseColor.rgb,trim,.7*smoothstep(-.02,.02,ky2)*smoothstep(.26,.22,ky2)*(1.-far*.5));diffuseColor.rgb*=1.-.25*smoothstep(-.22,-.02,ky2)*step(ky2,-.0)*(1.-far);}
          float hd=smoothstep(H-1.75,H-1.72,vW.y)*step(vW.y,H-1.4),ham=smoothstep(.12,.17,abs(fract(u/.52)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,trim*mix(.62,1.,ham),hd*.75*(1.-far));
          if(ko<.3&&yr>1897.&&yr<1922.){float kk=step(.5,mod(floor(x),2.))*smoothstep(.55,.5,abs(dm+r.x*pu)/.5*.5)*0.;diffuseColor.rgb*=1.+kk;}
        }
        diffuseColor.rgb*=1.-smy*(.42+.2*step(vt*(f.x-.5),0.));
        float kio=(H<5.4&&yr!=1935.&&yr!=1960.&&ty<2.5)?1.:0.;if(kio>.5){vec3 pk=sd<.3?vec3(.05,.1,.075):sd<.55?vec3(.1,.11,.12):sd<.8?vec3(.3,.27,.21):vec3(.22,.06,.045);float kx=u/1.45,kf=fract(kx),ka=fwidth(kx)*.75+.004,fy=fwidth(vW.y)+.004;pk*=1.-.35*smoothstep(.5-.02-ka,.5-.02,abs(kf-.5));float ik=smoothstep(.95,.95+fy,vW.y)*smoothstep(2.2+fy,2.2,vW.y)*smoothstep(.43+ka,.43,abs(kf-.5))*step(.3,hs(vec2(floor(kx),floor(sd*977.)+5.)));float ot=smoothstep(H-.5-fy,H-.5,vW.y);diffuseColor.rgb=mix(pk,vec3(.5,.51,.5),ot);w=ik*(1.-ot);kar=0.;}
        gW=mix(w*(1.-kar),kio>.5?w:r.x*r.y*3.2*top,far);
        float q=hs(id+floor(sd*977.));
        gL=step(q,shop?.8:(ty>.5&&ty<1.5?.36:.5))*(.35+.65*hs(id*1.7+3.));
        gC=mix(vec3(1.,.72,.4),vec3(1.,.9,.74),hs(id+9.));
        float cur=shop?(.35+.65*smoothstep(.15,.7,f.y))*(.75+.25*hs(floor(vec2(u*1.7,vW.y*1.3)))):smoothstep(.0,.25,f.y-.25+hs(id+4.)*.7);gL*=shop?cur*.7:mix(1.,cur,.5);
        // huone ikkunan takana: lattia, katto, seinät ja takaseinä säteen osumakohdasta
        vec3 hu=vec3(.03,.04,.05);if(far<.95){vec2 p2=(fs-vec2(.5))*vec2(leva,kork);vec3 d3=vec3(vt,vy,vn),rk=vec3(leva*.5,kork*.5,shop?5.:3.6);if(abs(d3.x)<.004)d3.x=.004;if(abs(d3.y)<.004)d3.y=.004;vec3 tt=vec3((sign(d3.x)*rk.x-p2.x)/(abs(d3.x)<.001?.001:d3.x),(sign(d3.y)*rk.y-p2.y)/(abs(d3.y)<.001?.001:d3.y),rk.z/d3.z);float tm=min(tt.x,min(tt.y,tt.z));vec3 hp=vec3(p2,0.)+d3*tm;float hh=hs(id+21.),h3=hs(id*2.3+5.);
          vec3 se=mix(vec3(.62,.56,.47),mix(vec3(.45,.52,.55),vec3(.6,.42,.33),h3),hh*.6);hu=tm==tt.y?(d3.y>0.?vec3(.8,.78,.74):vec3(.33,.24,.16)):se*(tm==tt.z?.92:.7);if(tm==tt.z){float ob=step(abs(hp.x-(h3-.5)*leva*.6),.35+h3*.3)*step(hp.y,-kork*.5+1.+h3*.7);hu=mix(hu,vec3(.16,.13,.12)+h3*.12,ob);if(shop){float hy=step(.12,fract(hp.y*1.6))*step(.1,fract(hp.x*1.1+hh));vec3 ta=vec3(.44,.39,.33)+.14*vec3(hs(floor(vec2(hp.x*3.,hp.y*1.6))),hs(floor(vec2(hp.x*3.,hp.y*1.6))+3.),hs(floor(vec2(hp.x*3.,hp.y*1.6))+7.));hu=mix(vec3(.3),ta,hy);}}hu*=.4+.6*exp(-tm*.16);
          if(shop){if(tm==tt.x){float hy=step(.1,fract(hp.y*1.7))*step(.08,fract(hp.z*1.3));vec2 hc=floor(vec2(hp.z*7.,hp.y*1.7));vec3 hv3=vec3(hs(hc+id),hs(hc+3.),hs(hc+7.));hu=mix(vec3(.24,.2,.16),mix(vec3(.34+.3*hv3.x),.2+.5*hv3,.3)*vec3(1.05,.98,.88),hy*step(.12,hv3.y))*(.45+.55*exp(-tm*.12));}
            // näyteikkunan tavarat lasin takana
            for(int kk=1;kk>=0;kk--){float zd=.35+.55*float(kk);vec2 dp=p2+vec2(vt,vy)*zd/vn;float lv=kk==0?.62:.95,cx=dp.x/lv+float(kk)*.37;vec2 ci=vec2(floor(cx),id.x*7.+float(kk)*3.);float hq=hs(ci),cf=(fract(cx)-.5)*lv,yb=dp.y+kork*.36,kor=.3+hq*(kk==0?.55:1.25);if(abs(dp.x)<leva*.44&&hq>.22&&yb<2.4){float nukke=step(.62,hs(ci+5.))*float(kk);float kr=nukke>.5?max(step(length(vec2(cf,(yb-1.62)*.85)),.1),step(abs(cf),.19-.07*smoothstep(1.,1.5,yb)-.05*smoothstep(1.,.75,yb)*smoothstep(.3,.8,yb))*step(yb,1.46)):step(abs(cf),lv*(.18+.2*hs(ci+9.)))*step(yb,kor);vec3 tv=.12+.75*vec3(hs(ci+11.),hs(ci+12.),hs(ci+13.));tv=mix(tv,vec3(dot(tv,vec3(.33))),.62);if(nukke>.5&&yb>1.47)tv=vec3(.8,.72,.64);hu=mix(hu,tv*(.75+.3*step(0.,cf)),kr);}if(yb<.07+.0*float(kk))hu=mix(hu,vec3(.62,.58,.5),.8);}}}
        gKy=kylV*pKyl*step(.3,hs(id*.0+floor(u/8.4)+17.));float ver=shop?0.:step(.45,hs(id+31.))*step(.5-r.x+r.x*2.*(.13+.16*hs(id+33.)),1.-abs(fs.x-.5)*2.*.5-.5+r.x*.0);ver=shop?0.:step(.45,hs(id+31.))*smoothstep(.0,.02,abs(fs.x-.5)-r.x*(.62+.25*hs(id+33.)));hu=mix(hu,mix(vec3(.75,.72,.66),vec3(.5,.42,.4),hs(id+35.)),ver*(1.-far));
        gC*=mix(vec3(1.),hu*2.1,1.-far);gL=mix(gL,step(q,shop?.85:(ty>.5&&ty<1.5?.36:.5))*(.5+.5*hs(id*1.7+3.)),1.-far);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.85,.82)*(yr<1960.?1.:.5),kar*(1.-far)*.8);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.035,.05,.065),hu*(shop?.62:.14),1.-far),gW);
        if(shop&&mod(id.x,2.)<.5){float hj=hs(id+51.);vec2 jc=vec2(hj>.5?.24:.76,.3);float ju=bx(f,jc,vec2(.1,.13),a)*w*step(.35,hs(id+53.))*(1.-far);vec3 jv=.25+.65*vec3(hs(id+61.),hs(id+62.),hs(id+63.));vec2 jp=(f-jc)/vec2(.1,.13);jv=mix(jv,vec3(.94,.92,.86),step(abs(jp.y+.55),.22)+step(length(jp-vec2(0.,.25)),.42)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,jv*.8,ju);gW*=1.-ju*.8;}
      }else{
        float s=fract(vA.y*9.7);vec3 rc=vA.w<1940.?(s<.35?vec3(.30,.12,.09):s<.7?vec3(.13,.14,.15):vec3(.22,.32,.28)):vec3(.24,.24,.25)*(0.7+s*.6);
        rc*=1.25;{vec2 rt2=normalize(vec2(-fn.z,fn.x)+1e-4);float ru=dot(vL,rt2),rb=1.-smoothstep(.2,.7,fwidth(ru));rc*=1.-.28*smoothstep(.44,.5,abs(fract(ru/.6)-.5))*rb;rc*=.9+.2*hs(floor(vL*.8));}
        diffuseColor.rgb=mix(rc,vec3(.62,.66,.73),uLumi*smoothstep(.45,.75,abs(fn.y)));
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.07,gW);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.0,gW);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gC*gL*gW*uYo*1.15+gKy*uYo*1.6;\nif(gW>.01){vec3 hv=normalize(vW-cameraPosition),hn=normalize(vF);if(dot(hn,hv)>0.)hn=-hn;vec2 hi=floor(vec2(dot(vL,vec2(1.,.7))*.55,vW.y*.33));hn=normalize(hn+(vec3(hs(hi),hs(hi+3.),hs(hi+7.))-.5)*.05);vec3 hr=reflect(hv,hn);float hf=(vA.x>.5&&vA.x<1.5?.24:.13)+.9*pow(1.-clamp(-dot(hv,hn),0.,1.),3.5),ht=smoothstep(.16,.3,hr.y+hs(floor(vec2(hr.x*9.+hr.z*7.,1.)))*.16);totalEmissiveRadiance+=mix(uTal,mix(uHor,uTop,smoothstep(.1,.8,hr.y)),ht)*hf*gW*(1.-uYo*.7);}');
  };
  return m;
}

// ---------- apu ----------
const flat = (v, I, y, uv = 7) => {
  const n = v.length / 2, p = new Float32Array(n * 3), t = new Float32Array(n * 2), no = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = v[i * 2]; p[i * 3 + 1] = y; p[i * 3 + 2] = -v[i * 2 + 1]; t[i * 2] = v[i * 2] / uv; t[i * 2 + 1] = v[i * 2 + 1] / uv; no[i * 3 + 1] = 1; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(t, 2)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3));
  g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
};
const seina = (e, y0, y1) => { // [x1,y1,x2,y2]*
  const p = [], n = [];
  for (let i = 0; i < e.length; i += 4) {
    const a = e[i], b = -e[i + 1], c = e[i + 2], d = -e[i + 3], l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l, nz = (c - a) / l;
    p.push(a, y0, b, c, y0, d, c, y1, d, a, y0, b, c, y1, d, a, y1, b); for (let k = 0; k < 6; k++) n.push(nx, 0, nz);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
};
// vapauttaa näytönohjaimen muistin: geometriat, materiaalit ja kaikki niiden kuvat
export function vapauta(juuri, M = {}) {
  const mat = new Set(Object.values(M)), kuva = new Set(), geo = new Set(); juuri?.traverse(o => { if (o.geometry) geo.add(o.geometry); for (const m of [].concat(o.material || [])) mat.add(m); for (const k of ['customDepthMaterial', 'customDistanceMaterial']) if (o[k]) mat.add(o[k]); if (o.isInstancedMesh) o.dispose(); });
  for (const m of mat) { if (!m?.isMaterial) continue; for (const k in m) if (m[k]?.isTexture) kuva.add(m[k]); for (const k in m.uniforms || {}) if (m.uniforms[k]?.value?.isTexture) kuva.add(m.uniforms[k].value); m.dispose(); }
  for (const t of kuva) if (!t.isRenderTargetTexture) t.dispose(); for (const g of geo) g.dispose();
}
export const vari = (g, hex) => {
  g = g.index ? g.toNonIndexed() : g; const c = new C(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
};
const B = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const RB = (w, h, d, r, x = 0, y = 0, z = 0) => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z);
const CY = (r, h, x = 0, y = 0, z = 0, s = 10, r2 = r) => new THREE.CylinderGeometry(r2, r, h, s).translate(x, y, z);

// ---------- maailma ----------
// vuosisadan vaihteen talojen sävyt; Eiran huvilakaupunginosassa ei ole liikkeitä kivijalassa
const EIRAN = (x, y) => x > -620 && x < -120 && y > -2740 && y < -2330;
const PA = ['#b9c79f', '#dd9f84', '#e2bd72', '#a9bac4', '#d9aca0', '#f0e9d8', '#b55f46', '#c4cdb8', '#e6cf9c', '#b7b2a8', '#cf8d62', '#d6cdb9'], TO = ['#d9c9a4', '#cfae86', '#e0d2b8', '#c79a72', '#d8c6ae', '#c9b08c', '#dcd3c2', '#b98566'], AL = [[-900, 750, -2950, -1850, 1928], [780, 1750, -1560, -1020, 1928], [-150, 1000, -50, 1350, 1928], [-1700, -650, -700, 1500, 1945]];
const PASTELLI = (x, y, v, t, c) => { if (t !== 'r' && t !== 'o' || v < 1880) return c; const a = AL.findIndex(q => x > q[0] && x < q[1] && y > q[2] && y < q[3] && v < q[4]); if (a < 0) return c; const h = Math.abs(Math.sin(x * 7.13 + y * 3.77) * 9173.3) % 1, P = a === 3 && v > 1922 ? TO : PA; return h < .86 ? '#' + new C(c).lerp(new C(P[Math.floor(h / .86 * P.length)]), .82).getHexString() : c; };
export function rakennaMaailma(d, vari_, laatu) { muokkaaTalot(d);
  const G = new THREE.Group(), U = { uYo: { value: 0 }, uTop: { value: new C() }, uHor: { value: new C() }, uTal: { value: new C() }, uLumi: { value: 0 } };
  sivuLaiturit(d); etsiVaihteet(d); levitaRaiteet(d);
  const mid = d.path[d.path.length >> 1], OX = Math.round(mid[0]), OY = Math.round(mid[1]);
  G.userData.o = [OX, OY];
  // siirto lähelle origoa
  const sh = a => { for (let i = 0; i < a.length; i += 2) { a[i] -= OX; a[i + 1] -= OY; } return a; };
  for (const k of ['roadV', 'sideV', 'landV', 'parkV', 'footV', 'waterV', 'curb', 'quay', 'rail', 'mark', 'bedV']) if (d[k]) sh(d[k]);
  const sp = p => [p[0] - OX, p[1] - OY];
  const W = { G, U, d };
  // reitti
  const px = d.path.map(p => p[0] - OX), pz = d.path.map(p => -(p[1] - OY)), ps = [0];
  for (let i = 1; i < px.length; i++) ps.push(ps[i - 1] + Math.hypot(px[i] - px[i - 1], pz[i] - pz[i - 1]));
  W.px = px; W.pz = pz; W.ps = ps; W.len = ps[ps.length - 1];
  const [tx, tz] = tangentit(px, pz);
  W.at = (s, o = {}) => {
    s = clamp(s, 0, W.len - .01); let lo = 0, hi = ps.length - 1;
    while (hi - lo > 1) { const m = lo + hi >> 1; ps[m] <= s ? lo = m : hi = m; }
    return kaari(px, pz, tx, tz, lo, hi, ps[hi] - ps[lo], (s - ps[lo]) / (ps[hi] - ps[lo] || 1), o);
  };
  // korkeus: sillat nousevat meren ylle
  const sil = d.br || [], smo = u => u * u * (3 - 2 * u);
  W.y = s => { for (const b of sil) if (s > b[0] && s < b[1]) { const u = (s - b[0]) / (b[1] - b[0]); return b[3] === 3 ? b[2] * smo(clamp(Math.min(s - b[0], b[1] - s) / 220, 0, 1)) : b[2] * smo(clamp(Math.min(u, 1 - u) / .4, 0, 1)); } return 0; };
  W.yAt = (x, z) => { if (!sil.length) return 0; let m = 500, r = 0; for (const b of sil) for (let i = Math.max(0, b[0] / 3 - 3 | 0); i <= Math.min(px.length - 1, b[1] / 3 + 3); i++) { const q = (px[i] - x) ** 2 + (pz[i] - z) ** 2; if (q < m) { m = q; r = i; } } if (m >= 500) return 0; const dx = x - px[r], dz = z - pz[r], n = Math.min(px.length - 1, r + 1), l = Math.hypot(px[n] - px[r], pz[n] - pz[r]) || 1; return W.y(ps[r] + (dx * (px[n] - px[r]) + dz * (pz[n] - pz[r])) / l); };
  const M = W.M = {
    road: lammikot(new THREE.MeshStandardMaterial({ map: pinnat().road, normalMap: PT.roadN ||= nkartta(PT.road, .55), normalScale: new THREE.Vector2(.5, .5), color: '#6b6d70', roughness: .93 })),
    side: lammikot(new THREE.MeshStandardMaterial({ map: PT.side, normalMap: PT.sideN ||= nkartta(PT.side, .5), normalScale: new THREE.Vector2(.45, .45), color: '#b5b2ab', roughness: .9 })),
    curb: new THREE.MeshStandardMaterial({ color: '#a19e98', roughness: .85, side: THREE.DoubleSide }),
    land: maaMateriaali(new THREE.MeshStandardMaterial({ map: kohina(190, 26, 80), color: '#9c988a', roughness: 1 }), 1),
    bed: lammikot(d.id >= 11 && d.id <= 15 ? new THREE.MeshStandardMaterial({ map: kohina(196, 30, 50), color: '#a9a6a0', roughness: .92 }) : new THREE.MeshStandardMaterial({ map: PT.bed, normalMap: PT.bedN ||= nkartta(PT.bed, .8), normalScale: new THREE.Vector2(.8, .8), color: '#a9a6a0', roughness: .85 })),
    wire: lankaM(),
    park: maaMateriaali(new THREE.MeshStandardMaterial({ map: PT.park, color: '#6f8043', roughness: 1 }), 0),
    foot: new THREE.MeshStandardMaterial({ map: kohina(200, 24, 40), color: '#a7a094', roughness: 1 }),
    mark: new THREE.MeshStandardMaterial({ color: '#f1f1ec', roughness: .7, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    water: new THREE.MeshStandardMaterial({ color: '#1d3a48', roughness: .12, metalness: .1, normalMap: normaalit, normalScale: new THREE.Vector2(.35, .35) }),
    steel: new THREE.MeshStandardMaterial({ color: '#c9ccd0', roughness: .32, metalness: .9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
    met: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .25 }),
    lamp: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffe2b0', emissiveIntensity: 0 }),
    house: taloMateriaali(U),
    glass: new THREE.MeshStandardMaterial({ color: '#a8c4cf', roughness: .05, metalness: .2, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false }),
  };
  M.water.onBeforeCompile = s => { Object.assign(s.uniforms, AALTO); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT,uAal;varying vec3 vA3;varying float vHu;
      vec3 aal(vec2 p,out vec2 g){float y=0.,h=0.;g=vec2(0.);vec2 sw=vec2(0.);${[[.8, .6, .17, .15], [-.5, .87, .27, .1], [.98, -.17, .41, .062], [.2, .98, .66, .036], [-.86, -.5, 1.05, .02]].map(([a, b, k, m]) => `{float f=dot(p,vec2(${a.toFixed(3)},${b.toFixed(3)}))*${k.toFixed(3)}+uT*${Math.sqrt(9.81 * k).toFixed(3)};float c=cos(f);y+=${m.toFixed(3)}*sin(f);g+=vec2(${a.toFixed(3)},${b.toFixed(3)})*(${(k * m).toFixed(4)}*c);sw+=vec2(${a.toFixed(3)},${b.toFixed(3)})*(${(m * .8).toFixed(3)}*c);}`).join('')}return vec3(sw.x,y,sw.y);}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);vec2 gA;vec3 wp0=(modelMatrix*vec4(position,1.)).xyz;float hai=uAal*smoothstep(420.,230.,distance(wp0.xz,cameraPosition.xz));vec3 siA=aal(wp0.xz,gA)*hai;objectNormal=normalize(vec3(-gA.x*hai,1.,-gA.y*hai));').replace('#include <begin_vertex>', 'vec3 transformed=position+siA;vA3=wp0;vHu=siA.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT,uAal;varying vec3 vA3;varying float vHu;float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat D3=distance(vA3,cameraPosition);float vaa=vn(vA3.xz*.55+uT*vec2(.35,.2))*.6+vn(vA3.xz*1.9-uT*vec2(.5,.3))*.4;float myr=smoothstep(1.05,1.45,uAal);float vah=smoothstep(mix(.2,.1,myr),mix(.4,.3,myr),vHu*(.75+.6*vn(vA3.xz*.06))+(vaa-.5)*.32)*smoothstep(.46,.68,vaa)*(.35+.65*smoothstep(.3,.7,vn(vA3.xz*5.5+uT*.4)))*uAal*mix(.55,1.,myr)*smoothstep(260.,60.,D3);diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.9*clamp(vHu*1.6+.35,0.,1.)),vec3(.86,.9,.92),clamp(vah,0.,1.)*.85);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.8,vah);')
      .replace('#include <normal_fragment_maps>', 'vec2 wq=vA3.xz/21.;vec3 mN=((texture2D(normalMap,wq*2.3+uT*vec2(.021,.013)).xyz+texture2D(normalMap,wq.yx*.9-uT*vec2(.011,.017)).xyz+texture2D(normalMap,mat2(.8,.6,-.6,.8)*wq*5.1+uT*vec2(-.03,.024)).xyz)*2./3.-1.);float etK=1./(1.+D3*.011);vec3 wN=normalize(vec3(mN.x*normalScale.x*etK,1.,mN.y*normalScale.y*etK));vec3 vWN=normalize((viewMatrix*vec4(wN.x,0.,wN.z,0.)).xyz*1.6+normal);normal=vWN;'); };
  const add = (g, m, o = {}) => { const x = new THREE.Mesh(g, m); x.receiveShadow = o.r ?? true; x.castShadow = o.c ?? false; if (o.ro) x.renderOrder = o.ro; G.add(x); return x; };
  W.aukiot = [[296, 402, -1084, -998], ...(d.halli ? [d.halli.ala] : [])]; W.aukiolla = (x, z) => satamassa(x + OX, -z + OY) || VEISTOKSET.some(q => Math.hypot(x + OX - q[0], -z + OY - q[1]) < 11) || W.aukiot.some(q => x + OX > q[0] && x + OX < q[1] && -z + OY > q[2] && -z + OY < q[3]); for (const [a, b, e, f] of W.aukiot) if ((a + b) / 2 > d.path[0][0] - 9e3) { const v = new Float32Array([a, e, b, e, b, f, a, f].map((t, i) => t - (i % 2 ? OY : OX))); add(flat(v, new Uint32Array([0, 1, 2, 0, 2, 3]), -.03, 5), M.side); }
  add(flat(d.landV, d.landI, -.15, 14), M.land); add(flat(d.parkV, d.parkI, -.08, 5), M.park);
  { const R = new Set(), lisaa = (x, z) => { const a = Math.round(x), b = Math.round(z); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 6) R.add((a + i) * 65536 + b + j); }, vali = (x, z, X, Z) => { const n = Math.max(1, Math.ceil(Math.hypot(X - x, Z - z))); if (n < 60) for (let i = 0; i <= n; i++) lisaa(x + (X - x) * i / n, z + (Z - z) * i / n); };
    for (let i = 1; i < W.px.length; i++) vali(W.px[i - 1], W.pz[i - 1], W.px[i], W.pz[i]); for (const o of d.op || []) for (let i = 1; i < o.p.length; i++) vali(o.p[i - 1][0] - OX, OY - o.p[i - 1][1], o.p[i][0] - OX, OY - o.p[i][1]); W.raide = (x, z) => R.has(Math.round(x) * 65536 + Math.round(z)); }
  const L_ = [W.px, W.pz], lh = new Set(), lk = (x, z) => Math.floor(x) * 65536 + Math.floor(z); W.uralla = (x, z) => lh.has(lk(x, z)); { const mer = (x, z, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r) lh.add(lk(x + i, z + j)); }; for (let i = 0; i < L_[0].length; i += 2) mer(L_[0][i], L_[1][i], 4); if (d.metro) for (const t of d.stops) for (let s = t.s - 104; s < t.s + 12; s += 4) { const q = W.at(Math.max(0, Math.min(W.len, s))), k = -d.mo[Math.min(d.mo.length - 1, Math.max(0, s / 3 | 0))]; mer(q.x - q.dz * k, q.z + q.dx * k, 12); } for (const o of d.op || []) for (let i = 1; i < o.p.length; i++) { const [a, b] = o.p[i - 1], [e, f] = o.p[i], n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b) / 1.5)); for (let k = 0; k <= n; k++) mer(a + (e - a) * k / n - OX, -(b + (f - b) * k / n - OY), 3); } }
  add(flat(d.footV, d.footI, -.07, 6), M.foot); add(flat(d.roadV, d.roadI, 0, 8), M.road);
  // kartasta puuttuvat kiskot lähtö- ja päätepysäkkien alla täydennetään reittiä pitkin, kadun ulkopuolella myös kiveys
  if (d.ratikka && !d.metro && !d.silea) { // sivuraiteiden kulmat pyöristetään, oman reitin raide pysyy ennallaan
    d.silea = 1; const oma = new Set(), ok = (x, y) => Math.round(x * 2) * 1e6 + Math.round(y * 2); { const o = {}; for (let s = 0; s <= W.len; s += .5) { W.at(s, o); for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) oma.add(ok(o.x + u * .5, o.z + w * .5)); } }
    d.rails = d.rails.map(r => { const n = r.length; if (n < 3) return r; const u = [r[0]], kul_ = i => { const a = r[i - 1], b = r[i], c = r[i + 1]; if (!a || !c) return 0; const x = b[0] - a[0], y = b[1] - a[1], X = c[0] - b[0], Y = c[1] - b[1]; return Math.abs(Math.atan2(x * Y - y * X, x * X + y * Y)); };
      for (let i = 1; i < n; i++) { const b = r[i - 1], c = r[i], l = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(kul_(i - 1), kul_(i)); if (l > 1.6 && l < 45 && k > .07 && k < 1.1 && !oma.has(ok((b[0] + c[0]) / 2 - OX, OY - (b[1] + c[1]) / 2))) {
        const T = (i, m) => { const a = r[i - 1], c = r[i + 1], b = r[i], f = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; }; if (!a) return f(b, c); if (!c) return f(a, b); const A = f(a, b), B = f(b, c), la = Math.hypot(b[0] - a[0], b[1] - a[1]), lb = Math.hypot(c[0] - b[0], c[1] - b[1]), x = A[0] * lb + B[0] * la, y = A[1] * lb + B[1] * la, L = Math.hypot(x, y) || 1; return [x / L, y / L]; }, t0 = T(i - 1), t1 = T(i), N = Math.max(2, Math.ceil(l / 1.6));
        for (let q = 1; q < N; q++) { const t = q / N, t2 = t * t, t3 = t2 * t, h = 2 * t3 - 3 * t2 + 1, g = t3 - 2 * t2 + t, H = -2 * t3 + 3 * t2, G = t3 - t2; u.push([b[0] * h + t0[0] * l * g + c[0] * H + t1[0] * l * G, b[1] * h + t0[1] * l * g + c[1] * H + t1[1] * l * G]); } } u.push(c); } return u; });
  }
  if (d.ratikka && !d.metro) {
    const H = new Set(), KL = new Map(), KS_ = [], kk = (x, z) => Math.round(x) + '_' + Math.round(z), o = {}; for (const r of d.rails) for (let i = 1; i < r.length; i++) { const a = [r[i - 1][0], r[i - 1][1], 0, 0, KS_.length], b = r[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .7) || 1; KS_.push([a[0] - OX, OY - a[1], b[0] - OX, OY - b[1]]); for (let q = 0; q <= n; q++) { const x = a[0] + (b[0] - a[0]) * q / n - OX, z = -(a[1] + (b[1] - a[1]) * q / n - OY); for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) { const c = kk(x + u, z + w); H.add(c); const l = KL.get(c); if (l) { if (l[l.length - 1] !== a[4]) l.push(a[4]); } else KL.set(c, [a[4]]); } } }
    const kiskolla_ = (x, z) => { const L = KL.get(kk(x, z)); return !!L && L.some(i => { const [ax, az, bx, bz] = KS_[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z) < .3; }); };
    const kadulla = (x, y) => { const v = d.roadV, I = d.roadI; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 2, b = I[i + 1] * 2, c = I[i + 2] * 2, p1 = (v[b] - v[a]) * (y - v[a + 1]) - (v[b + 1] - v[a + 1]) * (x - v[a]), p2 = (v[c] - v[b]) * (y - v[b + 1]) - (v[c + 1] - v[b + 1]) * (x - v[b]), p3 = (v[a] - v[c]) * (y - v[c + 1]) - (v[a + 1] - v[c + 1]) * (x - v[c]); if (p1 >= 0 && p2 >= 0 && p3 >= 0 || p1 <= 0 && p2 <= 0 && p3 <= 0) return true; } return false; };
    const bv = Array.from(d.bedV || []), bi = Array.from(d.bedI || []); let myo = 1; { const v = d.roadV, I = d.roadI; if (I.length) myo = Math.sign((v[I[1] * 2] - v[I[0] * 2]) * (v[I[2] * 2 + 1] - v[I[0] * 2 + 1]) - (v[I[1] * 2 + 1] - v[I[0] * 2 + 1]) * (v[I[2] * 2] - v[I[0] * 2])) || 1; }
    let r = null; const loppu = () => { if (r && r.length > 1) d.rails.push(r.map(q => [q[0] + OX, q[1] + OY])); r = null; };
    let ed = null, jatko = 0; for (let s = 0; s <= W.len; s += 1) { W.at(s, o); const on = kiskolla_(o.x, o.z); if (on) { if (r) { r.push([o.x, -o.z]); jatko = 7; } loppu(); if (jatko-- <= 0) { ed = null; continue; } } else if (!r) { r = []; if (s > 0) { const q = W.at(s - 1, {}); r.push([q.x, -q.z]); } } if (!on) r.push([o.x, -o.z]);
      const L = [[o.x + o.dz * 1.3, -(o.z - o.dx * 1.3)], [o.x - o.dz * 1.3, -(o.z + o.dx * 1.3)]], maa = !kadulla(o.x, -o.z); if (ed && maa) { const n = bv.length / 2; bv.push(...ed[0], ...ed[1], ...L[0], ...L[1]); const t = [[n, n + 1, n + 2], [n + 1, n + 3, n + 2]]; for (const [a, b, c] of t) { const e = Math.sign((bv[b * 2] - bv[a * 2]) * (bv[c * 2 + 1] - bv[a * 2 + 1]) - (bv[b * 2 + 1] - bv[a * 2 + 1]) * (bv[c * 2] - bv[a * 2])); e === myo ? bi.push(a, b, c) : bi.push(a, c, b); } } ed = maa ? L : null; } loppu();
    { // reitin raide leikataan korotetun pinnan ja reunakivien läpi, muuten ne peittäisivät kiskot
      const N = W.px.length, T = new Map(), tk = (x, y) => Math.floor(x / 8) * 65536 + Math.floor(y / 8), lev = 1.42, S = []; for (let i = 1; i < N; i++) { const ax = W.px[i - 1], ay = -W.pz[i - 1], bx = W.px[i], by = -W.pz[i], l = Math.hypot(bx - ax, by - ay); if (l < .05 || l > 20) continue; const ux = (bx - ax) / l, uy = (by - ay) / l; S.push([ax, ay, ux, uy, l]); for (let x = Math.min(ax, bx) - 9.5; x < Math.max(ax, bx) + 9.5; x += 8) for (let y = Math.min(ay, by) - 9.5; y < Math.max(ay, by) + 9.5; y += 8) { const k = tk(x, y), e = T.get(k); if (e) { if (e[e.length - 1] !== S.length - 1) e.push(S.length - 1); } else T.set(k, [S.length - 1]); } }
      const haku = (x0, y0, x1, y1) => { const o = new Set(); for (let x = x0; ; x = Math.min(x + 8, x1)) { for (let y = y0; ; y = Math.min(y + 8, y1)) { for (const i of T.get(tk(x, y)) || []) o.add(i); if (y >= y1) break; } if (x >= x1) break; } return o; };
      const puol = (P, f) => { const o = [], u = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], p = f(a), q = f(b); (p <= 0 ? o : u).push(a); if (p < 0 && q > 0 || p > 0 && q < 0) { const t = p / (p - q), c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(c); u.push(c); } } return [o, u]; }, ala = P => { let a = 0; for (let i = 1; i < P.length - 1; i++) a += (P[i][0] - P[0][0]) * (P[i + 1][1] - P[0][1]) - (P[i][1] - P[0][1]) * (P[i + 1][0] - P[0][0]); return Math.abs(a / 2); };
      const v = d.sideV, I = d.sideI, uv = [], ui = [], CUT = new Set(), reu = []; let muu = 0; for (let i = 0; i < I.length; i += 3) { const P = [0, 1, 2].map(k => [v[I[i + k] * 2], v[I[i + k] * 2 + 1]]), X = P.map(p => p[0]), Y = P.map(p => p[1]); let osat = [P], os = 0; for (const j of haku(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y))) { const [ax, ay, ux, uy, l] = S[j], F = [p => (p[0] - ax) * -uy + (p[1] - ay) * ux - lev, p => -((p[0] - ax) * -uy + (p[1] - ay) * ux) - lev, p => (p[0] - ax) * ux + (p[1] - ay) * uy - l - .12, p => -((p[0] - ax) * ux + (p[1] - ay) * uy) - .12]; const uusi = []; for (const Q of osat) { let sis = Q; const ulk = []; for (const f of F) { const [a, b] = puol(sis, f); if (b.length > 2 && ala(b) > 1e-4) ulk.push(b); sis = a; if (sis.length < 3) break; } if (sis.length > 2 && ala(sis) > .004) { uusi.push(...ulk); os = 1; CUT.add(j); for (let e = 0; e < sis.length; e++) { const a = sis[e], b = sis[(e + 1) % sis.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > .05 && [F[0], F[1]].some(f => Math.abs(f(a)) < .004 && Math.abs(f(b)) < .004)) reu.push(a[0], a[1], b[0], b[1]); } } else uusi.push(Q); } osat = uusi; if (!osat.length) break; }
        if (!os) { ui.push(I[i], I[i + 1], I[i + 2]); continue; } muu++; for (const Q of osat) { const n = v.length / 2 + uv.length / 2; for (const q of Q) uv.push(q[0], q[1]); for (let k = 1; k < Q.length - 1; k++) ui.push(n, n + k, n + k + 1); } }
      if (muu) { const V2 = new Float32Array(v.length + uv.length); V2.set(v); V2.set(uv, v.length); d.sideV = V2; d.sideI = new Uint32Array(ui); W.leikattu = muu; for (const j of CUT) { const [ax, ay, ux, uy, l] = S[j], n = bv.length / 2, q = (t, k) => bv.push(ax + ux * t - uy * k, ay + uy * t + ux * k); q(-.1, -1.45); q(-.1, 1.45); q(l + .1, -1.45); q(l + .1, 1.45); for (const [a, b, c] of [[n, n + 1, n + 2], [n + 1, n + 3, n + 2]]) { const e = Math.sign((bv[b * 2] - bv[a * 2]) * (bv[c * 2 + 1] - bv[a * 2 + 1]) - (bv[b * 2 + 1] - bv[a * 2 + 1]) * (bv[c * 2] - bv[a * 2])); e === myo ? bi.push(a, b, c) : bi.push(a, c, b); } } }
      if (d.curb?.length) { const c = d.curb, o = []; for (let i = 0; i < c.length; i += 4) { let J = [[0, 1]]; const x = c[i], y = c[i + 1], dx = c[i + 2] - x, dy = c[i + 3] - y; if (Math.hypot(dx, dy) < 200) for (const j of haku(Math.min(x, x + dx), Math.min(y, y + dy), Math.max(x, x + dx), Math.max(y, y + dy))) { const [ax, ay, ux, uy, l] = S[j]; let t0 = 0, t1 = 1; for (const [p, q] of [[(x - ax) * -uy + (y - ay) * ux - lev, dx * -uy + dy * ux], [-((x - ax) * -uy + (y - ay) * ux) - lev, -(dx * -uy + dy * ux)], [(x - ax) * ux + (y - ay) * uy - l - .12, dx * ux + dy * uy], [-((x - ax) * ux + (y - ay) * uy) - .12, -(dx * ux + dy * uy)]]) { if (Math.abs(q) < 1e-9) { if (p > 0) t1 = -1; } else if (q > 0) t1 = Math.min(t1, -p / q); else t0 = Math.max(t0, -p / q); } if (t1 - t0 > 1e-3) J = J.flatMap(([a, b]) => [[a, Math.min(b, t0)], [Math.max(a, t1), b]].filter(([e, f]) => f - e > 1e-3)); } for (const [a, b] of J) o.push(x + dx * a, y + dy * a, x + dx * b, y + dy * b); } for (const q of reu) o.push(q); d.curb = new Float32Array(o); }
    }
    if (bi.length > (d.bedI?.length || 0)) { d.bedV = new Float32Array(bv); d.bedI = new Uint32Array(bi); }
  }
  if (d.bedV?.length) add(flat(d.bedV, d.bedI, .004, d.id >= 11 && d.id <= 15 ? 6 : 2.6), M.bed); add(flat(d.sideV, d.sideI, .13, 4), M.side); { // kaukana tasainen pinta, lähellä kuljettajan mukana kulkeva aaltoileva verkko
    M.vesiK = new THREE.MeshStandardMaterial({ color: '#1d3a48', roughness: .16, metalness: .1, normalMap: normaalit, normalScale: new THREE.Vector2(.12, .12) }); if (d.waterI.length) { add(flat(d.waterV, d.waterI, -2.55, 21), M.vesiK); const N = laatu > 1 ? 190 : laatu ? 120 : 70, g = new THREE.PlaneGeometry(900, 900, N, N).rotateX(-Math.PI / 2), w = W.water = add(g, M.water); w.frustumCulled = false; w.position.y = -1.95; W.vesiR = 900 / N; } }
  { // onko meri lähellä: etäisyys rantaviivaan 30 m välein
    const v = d.quay, t = []; W.meri = s => t[clamp(s / 30 | 0, 0, t.length - 1)] ?? 999; for (let s = 0; s < W.len; s += 30) { const q = W.at(s); let m = 1e9; for (let i = 0; i < v.length; i += 4) { const a = (v[i] - q.x) ** 2 + (-v[i + 1] - q.z) ** 2; if (a < m) m = a; } t.push(Math.sqrt(m)); } W.vesiOn = d.waterI.length > 0; }
  add(seina(d.curb, -.2, .13), M.curb); if (d.quay.length) add(seina(d.quay, -3.2, -.2), M.curb);
  if (d.rail.length) { // sillan kaiteet
    add(seina(d.rail, -1.2, .13), M.curb); add(seina(d.rail, 1.12, 1.22), M.curb, { c: true }); add(seina(d.rail, .62, .67), M.curb);
  }
  // ajoratamerkinnät
  {
    const p = [], quad = (ax, az, bx, bz, w, y0 = .012, y1 = y0) => { const l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l * w / 2, nz = (bx - ax) / l * w / 2;
      p.push(ax - nx, y0, az - nz, ax + nx, y0, az + nz, bx + nx, y1, bz + nz, ax - nx, y0, az - nz, bx + nx, y1, bz + nz, bx - nx, y1, bz - nz); };
    for (let i = 0; i < d.mark.length; i += 4) quad(d.mark[i], -d.mark[i + 1], d.mark[i + 2], -d.mark[i + 3], .12);
    for (const c of d.cr) {
      const [x, y] = sp(c), a = c[2], w = c[3], ux = Math.cos(a), uy = Math.sin(a);
      for (let q = -w / 2 + .3; q < w / 2 - .2; q += 1) { const cx = x - uy * q, cy = y + ux * q; quad(cx - ux * 1.5, -(cy - uy * 1.5), cx + ux * 1.5, -(cy + uy * 1.5), .5); }
    }
    for (const s of d.sig) { const o = W.at(s[0] - .4); quad(o.x + o.dz * 1.6, o.z - o.dx * 1.6, o.x - o.dz * 1.8, o.z + o.dx * 1.8, .4); }
    if (!d.ratikka) for (const t of d.stops) { // pysäkkiruutu
      for (const [a, b] of [[-14, 3]]) for (const side of [1.75, -1.55]) { let q = W.at(t.s + a), r; for (let s = a + 1; s <= b; s += 1) { r = W.at(t.s + s); if (((s - a) | 0) % 3) quad(q.x - q.dz * side, q.z + q.dx * side, r.x - r.dz * side, r.z + r.dx * side, .12); q = r; } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); M.mark.side = THREE.DoubleSide; add(g, M.mark);
    // raitiokiskot
    p.length = 0; const HQ = d.halli && { ...W.at(d.halli.s) }, HS = HQ && ((x, z) => { const c = Math.cos(HQ.th), n = Math.sin(HQ.th), a = x - HQ.x, b = z - HQ.z, lz = a * n + b * c; return Math.abs(a * c - b * n) < d.halli.w + .6 && lz > -1 && lz < d.halli.pit + 6; }); /* hallissa ei ole sohjoa */ const lan = [], RT = kiskoT(), HT = { ...RT, h: null }, pikaL = d.ratikka && (d.id === '13' || d.id === '15'); for (const r of d.rails) { let mat = 0; const c = [sp(r[0])]; for (let i = 1; i < r.length; i++) { const a = sp(r[i - 1]), b = sp(r[i]), n = sil.length ? Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9) || 1 : 1; for (let q = 1; q <= n; q++) c.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); }
      const Y = c.map(q => W.yAt(q[0], -q[1]) + .016); for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; kiskoPala(HS && HS(a[0], -a[1]) ? HT : RT, a[0], -a[1], b[0], -b[1], Y[i - 1], Y[i]); if (d.ratikka && !d.metro) { lan.push(a[0], Y[i - 1] + 5.7, -a[1], b[0], Y[i] + 5.7, -b[1], .011); // ajolanka
          if (pikaL) { const n = Math.ceil(l / 4), kor = m => 6.02 + .55 * (2 * ((m / 34) % 1) - 1) ** 2; for (let q = 0; q < n; q++) { const u = q / n, v = (q + 1) / n, X = w => a[0] + (b[0] - a[0]) * w, Z = w => -(a[1] + (b[1] - a[1]) * w), y = Y[i - 1]; lan.push(X(u), y + kor(mat + l * u), Z(u), X(v), y + kor(mat + l * v), Z(v), .009); if (Math.floor((mat + l * v) / 8) > Math.floor((mat + l * u) / 8)) lan.push(X(v), y + kor(mat + l * v), Z(v), X(v), y + 5.7, Z(v), .005); } } mat += l; } } }
    { const A = d.halli?.ala; W.hallissa_ = (x, z) => !!A && x + OX > A[0] - 3 && x + OX < A[1] + 3 && OY - z > A[2] - 3 && OY - z < A[3] + 3; }
    if (lan.length && !d.metro) { // ajolangat ja poikkivaijerit
      const eri = [], KS = sil.some(b => b[3] === 2); for (let s = 20; s < W.len; s += 34) { if (KS && sil.some(b => s > b[0] + 3 && s < b[1] - 3)) continue; const q = W.at(s), y = W.y(s) + 5.95; if (W.hallissa_(q.x, q.z)) continue; lan.push(q.x - q.dz * 7, y + .25, q.z + q.dx * 7, q.x, y, q.z, .008, q.x, y, q.z, q.x + q.dz * 8.5, y + .25, q.z - q.dx * 8.5, .008); for (const k of [2.1, -2.3]) eri.push(vari(new THREE.CylinderGeometry(.035, .035, .22, 6).rotateZ(Math.PI / 2).rotateY(q.th).translate(q.x - q.dz * k, y + .25 * Math.abs(k) / 7.7, q.z + q.dx * k), '#7a4326')); }
      G.add(langat(lan, M.wire)); if (eri.length) add(mergeGeometries(eri), M.puoli ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4 }));
    }
    if (RT.k.p.length) { raideM(M); kiskot(RT, add, M); }
  }
  if (sil.length && !d.metro) sillat(W, sil, add, M, vari_, laatu, d);
  // ruudukko: 1 = ajorata, 2 = seinä
  {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < px.length; i++) { x0 = Math.min(x0, px[i]); x1 = Math.max(x1, px[i]); z0 = Math.min(z0, pz[i]); z1 = Math.max(z1, pz[i]); }
    x0 -= 60; z0 -= 60; const w = x1 - x0 + 60 | 0, h = z1 - z0 + 60 | 0, tw = (w >> 7) + 1, g = new Array(tw * ((h >> 7) + 1)); // ruudut 128 m lohkoissa, jotta pitkät maaseutulinjat mahtuvat muistiin
    W.cell = (x, z) => { const a = x - x0 | 0, b = z - z0 | 0; if (a < 0 || b < 0 || a >= w || b >= h) return 0; const t = g[(b >> 7) * tw + (a >> 7)]; return t ? t[(b & 127) << 7 | a & 127] : 0; };
    W.setCell = (x, z, v) => { const a = x - x0 | 0, b = z - z0 | 0; if (a >= 0 && b >= 0 && a < w && b < h) { const k = (b >> 7) * tw + (a >> 7); (g[k] ||= new Uint8Array(16384))[(b & 127) << 7 | a & 127] = v; } };
    // talokartta: rakennuksen korkeus metreinä joka neliömetrillä, myös seinien sisäpuolella (0 = ei taloa). Ulottuu 260 m reitistä, jotta linnutkin väistävät taloja
    const X0 = x0 - 200, Z0 = z0 - 200, TW = (w + 400 >> 7) + 1, TH = (h + 400 >> 7) + 1, tk = new Array(TW * TH); W.talo = (x, z) => { const a = Math.floor(x - X0), b = Math.floor(z - Z0); if (a < 0 || b < 0 || a >> 7 >= TW || b >> 7 >= TH) return 0; const t = tk[(b >> 7) * TW + (a >> 7)]; return t ? t[(b & 127) << 7 | a & 127] : 0; };
    W.setTalo = (x, z, m) => { const a = Math.floor(x - X0), b = Math.floor(z - Z0); if (a < 0 || b < 0 || a >> 7 >= TW || b >> 7 >= TH) return; const k = (b >> 7) * TW + (a >> 7), t = tk[k] ||= new Uint8Array(16384), q = (b & 127) << 7 | a & 127; t[q] = m ? Math.max(t[q], Math.min(255, Math.ceil(m))) : 0; };
    // mahtuuko esine tähän: ei talon seinässä eikä keskellä ajorataa. sovita etsii lähimmän vapaan kohdan tai palauttaa null
    W.paha = (x, z, r = .45, tie = true) => W.talo(x, z) || W.talo(x + r, z) || W.talo(x - r, z) || W.talo(x, z + r) || W.talo(x, z - r) || tie && W.cell(x, z) === 1 && W.cell(x + .8, z) === 1 && W.cell(x - .8, z) === 1 && W.cell(x, z + .8) === 1 && W.cell(x, z - .8) === 1;
    W.sovita = (x, z, R = 2.6, tie = true) => { if (!W.paha(x, z, .45, tie)) return [x, z]; for (let r = .4; r <= R; r += .4) for (let i = 0; i < 12; i++) { const X = x + Math.cos(i * .5236) * r, Z = z + Math.sin(i * .5236) * r; if (!W.paha(X, Z, .45, tie) && !W.reitilla?.(X, Z) && !(d.ratikka && W.uralla?.(X, Z))) return [X, Z]; } return null; };
    W.kolmio = (p, i) => { const x0 = X0, z0 = Z0, ax = p[i], ay = p[i + 1], az = p[i + 2], bx = p[i + 3], by = p[i + 4], bz = p[i + 5], cx = p[i + 6], cy = p[i + 7], cz = p[i + 8], den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(den) < .05 || Math.max(ay, by, cy) < 2.6) return; const X1 = Math.max(ax, bx, cx), Z1 = Math.max(az, bz, cz), Xa = Math.floor(Math.min(ax, bx, cx) - x0) + x0 + .5; for (let z = Math.floor(Math.min(az, bz, cz) - z0) + z0 + .5; z <= Z1; z++) for (let x = Xa; x <= X1; x++) { const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / den, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / den; if (u >= 0 && v >= 0 && u + v <= 1) W.setTalo(x, z, u * ay + v * by + (1 - u - v) * cy); } };
    for (const [v, I] of [[d.roadV, d.roadI], [d.bedV || [], d.bedI || []]]) for (let i = 0; i < I.length; i += 3) {
      const ax = v[I[i] * 2], ay = -v[I[i] * 2 + 1], bx = v[I[i + 1] * 2], by = -v[I[i + 1] * 2 + 1], cx = v[I[i + 2] * 2], cy = -v[I[i + 2] * 2 + 1];
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-6) continue;
      for (let y = Math.floor(Math.min(ay, by, cy)); y <= Math.max(ay, by, cy); y++) for (let x = Math.floor(Math.min(ax, bx, cx)); x <= Math.max(ax, bx, cx); x++) {
        const qx = x + .5, qy = y + .5, l1 = ((by - cy) * (qx - cx) + (cx - bx) * (qy - cy)) / den, l2 = ((cy - ay) * (qx - cx) + (ax - cx) * (qy - cy)) / den;
        if (l1 >= -.05 && l2 >= -.05 && l1 + l2 <= 1.05) W.setCell(qx, qy, 1);
      }
    }
  }
  // merkit ja pylväät eivät saa olla ajoneuvon tiellä: etäisyys reitin keskilinjaan, myös lähtöpysäkin takana
  { const H = new Set(), o = {}, kk = (x, z) => (Math.round(x) + 32768) * 65536 + Math.round(z) + 32768; for (let s = -45; s < W.len + 8; s += .8) { const q = W.at(s, o), x = q.x, z = q.z; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 5) H.add(kk(x + i * .85, z + j * .85)); } W.reitilla = (x, z) => H.has(kk(x, z)); const H2 = new Set(); for (let s = -20; s < W.len + 8; s += 1) { const q = W.at(s, o); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (i * i + j * j < 20) H2.add(kk(q.x + i, q.z + j)); } W.kapea = (x, z) => H2.has(kk(x, z)); }
  varaaItakeskus(W, d); valmisteleAsemat(W, d); varaaSisaankaynti(W, d);
  W.kartta = teeKartta(W, d); { const H = new Map(), kk = (x, z) => (Math.floor(x / 5) + 4096) * 8192 + Math.floor(z / 5) + 4096; W.lisaaEste = (x, z, r, t) => { if (r < .2 && W.kapea(x, z)) return; const k = kk(x, z); (H.get(k) || H.set(k, []).get(k)).push([x, z, r, t]); }; W.esteet = (x, z, f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = H.get(kk(x + i * 5, z + j * 5)); if (l) for (const e of l) if (f(e)) return e; } return null; }; }
  // oikeat talot
  {
    const chunks = new Map(), tyyp = { r: 0, o: 1, i: 2, p: 3 }; let o = 0; const col = new C();
    const get = (x, y) => { const k = Math.round(x / 260) + '_' + Math.round(y / 260); let c = chunks.get(k); if (!c) chunks.set(k, c = { p: [], c: [], a: [], l: [] }); return c; };
    const v = d.bld, sama = new Map(), ohi = new Set(); for (const b of d.bo) { const k = b[0].toFixed(1) + '_' + b[1].toFixed(1), a = sama.get(k); if (a) { ohi.add(a[6] > b[6] ? a : b); if (a[6] > b[6]) sama.set(k, b); } else sama.set(k, b); if (Math.abs(b[0] - 382.59) < 1 && Math.abs(b[1] + 1151.87) < 1 || Math.abs(b[0] + 548.2) < 1 && Math.abs(b[1] + 937) < 1 || Math.abs(b[0] + 538.4) < 1 && Math.abs(b[1] + 944.3) < 1) ohi.add(b); } // päällekkäiset talot pois
    for (const b of d.bo) if (TUPLAT.has(b[0].toFixed(2) + '_' + b[1].toFixed(2) + '_' + b[2])) ohi.add(b); // sama talo kahdesti tai purettu talo uuden sisällä
    for (const b of d.bo) if (b[0] > 340 && b[0] < 565 && b[1] > -1390 && b[1] < -1230 && b[6] < 7 && b[2] < 90) ohi.add(b); // Kauppatorin pienet harmaat laatikot korvataan kojuilla
    // vuosisadan vaihteen talojen pastellisävyt Eirassa, Ullanlinnassa, Katajanokalla, Kalliossa ja Töölössä
    for (const b of d.bo) if (b[4] === 'r' || b[4] === 'o') b[3] = PASTELLI(b[0], b[1], b[5], b[4], b[3]);
    // Eiranrannan halli ulottuu aineistossa linjan 6 lähtöpysäkin päälle: pohjoispäätyä lyhennetään laiturin taakse
    { let k = 0; for (const b of d.bo) { if (Math.abs(b[0] + 928.35) < 1 && Math.abs(b[1] + 2898.74) < 1) { const ax = -.471, ay = -.882; for (let i = k; i < k + b[2] * 9; i += 3) { const t = (b[0] + v[i] / 50 + 877.2) * ax + (b[1] + v[i + 1] / 50 + 2784.9) * ay; if (t < 15) { v[i] += (15 - t) * ax * 50; v[i + 1] += (15 - t) * ay * 50; } } b[4] = 'i'; } k += b[2] * 9; } }
    const LP = new Map(), lk = (x, z) => (Math.floor(x / 20) + 4096) * 8192 + Math.floor(z / 20) + 4096, uk = (x, z) => Math.round(x) + '_' + Math.round(z), umpi = new Set(); W.umpi = (x, z) => umpi.has(uk(x, z));
    if (!d.metro) for (const t of d.stops) for (let u = -30; u <= 4; u += 1) { const q = W.at(t.s + u); for (let k = 1.6; k < 6; k += .7) { const x = q.x - q.dz * k, z = q.z + q.dx * k, c = lk(x, z); (LP.get(c) || LP.set(c, []).get(c)).push([x, z]); } }
    const sisalla = (bx, by, i) => { const ax = bx + v[i] / 50, az = -(by + v[i + 1] / 50), cx = bx + v[i + 3] / 50, cz = -(by + v[i + 4] / 50), ex = bx + v[i + 6] / 50, ez = -(by + v[i + 7] / 50), den = (cz - ez) * (ax - ex) + (ex - cx) * (az - ez); if (Math.abs(den) < .05 || v[i + 2] + v[i + 5] + v[i + 8] < 225) return; const x1 = Math.max(ax, cx, ex), z1 = Math.max(az, cz, ez), g0 = Math.floor(Math.min(az, cz, ez) / 20); for (let gx = Math.floor(Math.min(ax, cx, ex) / 20); gx <= x1 / 20; gx++) for (let gz = g0; gz <= z1 / 20; gz++) for (const p of LP.get((gx + 4096) * 8192 + gz + 4096) || []) { const a = ((cz - ez) * (p[0] - ex) + (ex - cx) * (p[1] - ez)) / den, b = ((ez - az) * (p[0] - ex) + (ax - ex) * (p[1] - ez)) / den; if (a >= 0 && b >= 0 && a + b <= 1) umpi.add(uk(p[0], p[1])); } };
    const LA = new Set(), LB = new Set(), la = (x, z) => (Math.floor(x / 12) + 4096) * 8192 + Math.floor(z / 12) + 4096; for (let s = 0; s < W.len; s += 8) { const q = W.at(s); for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const r = i * i + j * j; if (r < 40) LA.add(la(q.x + i * 12, q.z + j * 12)); if (r < 9) LB.add(la(q.x + i * 12, q.z + j * 12)); } } W.lahella2 = (x, z) => LB.has(la(x, z)); W.seinat = [];
    // reitin yli kulkeva rakennus: kadun ylittävät seinät alkavat vasta 4,7 metristä, jolloin syntyy läpikulku
    const RV = new Map(), rv = (x, z) => (Math.floor(x / 24) + 4096) * 8192 + Math.floor(z / 24) + 4096, RS_ = (a, b, e, f) => { for (const k of new Set([rv(a, b), rv(e, f)])) (RV.get(k) || RV.set(k, []).get(k)).push([a, b, e, f]); }; if (!d.metro) { for (let i = 1; i < W.px.length; i++) RS_(W.px[i - 1], W.pz[i - 1], W.px[i], W.pz[i]); for (const q of d.op || []) for (let i = 1; i < q.p.length; i++) if (Math.hypot(q.p[i][0] - q.p[i - 1][0], q.p[i][1] - q.p[i - 1][1]) < 40) RS_(q.p[i - 1][0] - OX, OY - q.p[i - 1][1], q.p[i][0] - OX, OY - q.p[i][1]); for (const t of d.te || []) { const a = d.tn[t[0]], b = d.tn[t[1]]; RS_(a[0] - OX, OY - a[1], b[0] - OX, OY - b[1]); } }
    const risti_ = (a, b, e, f) => { const n = Math.max(1, Math.ceil(Math.hypot(e - a, f - b) / 12)), S = new Set(); for (let i = 0; i <= n; i++) { const x = a + (e - a) * i / n, z = b + (f - b) * i / n; for (const u of [-9, 9]) for (const w of [-9, 9]) S.add(rv(x + u, z + w)); } for (const k of S) for (const [p, q, r, s] of RV.get(k) || []) { const D = (e - a) * (s - q) - (f - b) * (r - p); if (Math.abs(D) < 1e-6) continue; const t = ((p - a) * (s - q) - (q - b) * (r - p)) / D, m = ((p - a) * (f - b) - (q - b) * (e - a)) / D; if (t > 0 && t < 1 && m >= 0 && m <= 1) return true; } return false; };
    W.kaytavat = []; const nosta = (b, o, n) => { const yla = Math.min(240, (b[6] - .25) * 50), bx = b[0] - OX, bz = OY - b[1], L = []; for (let i = 0; i < n; i += 9) for (let e = 0; e < 3; e++) { const a = o + i + e * 3, f = o + i + (e + 1) % 3 * 3; if (v[a + 2] > 90 || v[f + 2] > 90 || Math.abs(v[a] - v[f]) + Math.abs(v[a + 1] - v[f + 1]) < 20 || !LB.has(la(bx + (v[a] + v[f]) / 100, bz - (v[a + 1] + v[f + 1]) / 100))) continue; if (risti_(bx + v[a] / 50, bz - v[a + 1] / 50, bx + v[f] / 50, bz - v[f + 1] / 50)) L.push([v[a], v[a + 1], v[f], v[f + 1]]); } if (!L.length) return false;
      for (const [x, y, X, Y] of L) for (let i = 0; i < n; i += 9) { let ok = 1; for (let e = 0; e < 3; e++) { const a = o + i + e * 3; if (!(Math.abs(v[a] - x) + Math.abs(v[a + 1] - y) < 3 || Math.abs(v[a] - X) + Math.abs(v[a + 1] - Y) < 3)) ok = 0; } if (ok) for (let e = 0; e < 3; e++) { const a = o + i + e * 3; if (v[a + 2] < 90) v[a + 2] = Math.max(v[a + 2], yla); } } W.kaytavat.push([b[0], b[1], b[6]]); return b[6] < 4.2 ? 2 : 1; };
    for (const b of d.bo) {
      if (mokkipaikka(b)) { // siirtolapuutarhan mökki: suunta ja koko pisimmän seinän mukaan, malli tehdään erikseen
        const k = b[2] * 9; let bl = 0, a = 0; for (let i = 0; i < k; i += 9) for (let e = 0; e < 3; e++) { const p = o + i + e * 3, f = o + i + (e + 1) % 3 * 3, x = v[f] - v[p], y = v[f + 1] - v[p + 1], l = Math.hypot(x, y); if (Math.abs(v[f + 2] - v[p + 2]) < 5 && v[p + 2] < 40 && l > bl) { bl = l; a = Math.atan2(y, x); } } let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9; const c = Math.cos(a), q = Math.sin(a); for (let i = 0; i < k; i += 3) { const x = v[o + i] / 50, y = v[o + i + 1] / 50, u = x * c + y * q, w = -x * q + y * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w); } if ((u1 - u0) * (w1 - w0) > 6) (W.mokit ||= []).push({ x: b[0], y: b[1], a: w1 - w0 > u1 - u0 ? a + Math.PI / 2 : a, l: Math.max(u1 - u0, w1 - w0), w: Math.min(u1 - u0, w1 - w0) });
        for (let i = 0; i < k; i += 9) for (let e = 0; e < 3; e++) { const p = o + i + e * 3, f = o + i + (e + 1) % 3 * 3; for (let g = 0; g <= 6; g++) { const [bx, by] = sp(b); W.setCell(bx + (v[p] + (v[f] - v[p]) * g / 6) / 50, -(by + (v[p + 1] + (v[f + 1] - v[p + 1]) * g / 6) / 50), 2); } } o += k; continue; }
      if (ohi.has(b) || torniKorvattu(b) || d.poisTalo?.(b[0], b[1]) || W.ulkoAs && !maamerkki(b[0], b[1]) && talonTielta(W.ulkoAs, v, o, b[2] * 9, ...sp(b))) {  o += b[2] * 9; continue; }
      const nousi = !d.metro && nosta(b, o, b[2] * 9); if (nousi === 2) { o += b[2] * 9; continue; } const [bx, by] = sp(b), n = b[2] * 9, lm = maamerkki(b[0], b[1]) || Math.abs(b[0] - 715.51) < 3 && Math.abs(b[1] + 2014.39) < 3, c = lm ? { p: [], c: [], a: [], l: [] } : get(bx, by), sd = (EIRAN(b[0], b[1]) ? .34 : 1) * (Math.abs(Math.sin(b[0] * 12.9 + b[1] * 78.2) * 43758.5) % 1); col.set(b[0] > 650 && b[0] < 740 && b[1] > -1350 && b[1] < -1250 && b[6] < 12 ? '#a8713f' : b[3]);
      for (let i = 0; i < n; i += 3) { c.p.push(bx + v[o + i] / 50, v[o + i + 2] / 50 - .1, -(by + v[o + i + 1] / 50)); c.c.push(col.r, col.g, col.b); c.a.push(tyyp[b[4]], sd, b[6], b[5]); c.l.push(v[o + i] / 50, -v[o + i + 1] / 50); }
      { const e = c.p.length - n; for (let i = 0; i < n; i += 9) W.kolmio(c.p, e + i); }
      if (nousi && b[6] > 5) for (let i = 0; i < n; i += 9) { const h = [2, 5, 8].map(k => v[o + i + k] / 50); if (Math.min(...h) > b[6] - .6 && Math.max(...h) < b[6] + 1.5) for (const e of [0, 6, 3]) { c.p.push(bx + v[o + i + e] / 50, 4.7, -(by + v[o + i + e + 1] / 50)); c.c.push(col.r * .7, col.g * .7, col.b * .7); c.a.push(tyyp[b[4]], sd, b[6], b[5]); c.l.push(v[o + i + e] / 50, -v[o + i + e + 1] / 50); } }
      if (LP.size) for (let i = 0; i < n; i += 9) sisalla(bx, by, o + i);
      // törmäysruudut
      for (let i = 0; i < n; i += 9) for (let e = 0; e < 3; e++) {
        const a = o + i + e * 3, f = o + i + (e + 1) % 3 * 3; if (v[a + 2] > 90 || v[f + 2] > 90) continue;
        const X = bx + v[a] / 50, Y = -(by + v[a + 1] / 50), dx = (v[f] - v[a]) / 50, dy = -(v[f + 1] - v[a + 1]) / 50, l = Math.ceil(Math.hypot(dx, dy) * 1.5) || 1; if (!lm && laatu && Math.abs(dx) + Math.abs(dy) > 1.2 && LA.has(la(X + dx / 2, Y + dy / 2))) { const g = o + i + (e + 2) % 3 * 3; if (v[g + 2] > 125) W.seinat.push([X, Y, X + dx, Y + dy, v[g + 2] / 50, b[6], b[5], tyyp[b[4]], sd, bx, -by, b[3]]); } for (let q = 0; q <= l; q++) W.setCell(X + dx * q / l, Y + dy * q / l, 2);
      }
      o += n;
    }
    // kauempana olevat oikeat talot kevennettyinä, jotta kaupunki jatkuu korttelien takana
    if (!d.maa) W.tausta = taustatalot(W, d, (x, y, h, t) => maamerkki(x, y) || W.ulkoAs?.osuu(Array.from(t.p, q => q / 5), x - OX, y - OY) || mokkipaikka([x, y, 0, 0, 0, 0, h]) || torniKorvattu([x, y, 0, 0, 0, 0, h]) || d.poisTalo?.(x, y) || Math.hypot(x - 715.5, y + 2014.4) < 20, laatu > 1 ? 1100 : laatu ? 750 : 450, (t, T) => {
      const bx = t.x - OX, by = t.y - OY, k = 'T' + Math.round(bx / 520) + '_' + Math.round(by / 520); let c = chunks.get(k); if (!c) chunks.set(k, c = { p: [], c: [], a: [], l: [] }); const sd0 = Math.abs(Math.sin(t.x * 12.9 + t.y * 78.2) * 43758.5) % 1, eira = EIRAN(t.x, t.y), sd = eira ? sd0 * .34 : sd0; col.set(PASTELLI(t.x, t.y, t.v, 'roip'[t.t], t.c)); const e0 = c.p.length;
      for (const q of T) { c.p.push(bx + q[0], q[2] - .1, -(by + q[1])); c.c.push(col.r, col.g, col.b); c.a.push(t.t, sd, t.e < t.h - .4 ? t.e + .35 : t.h, t.v); c.l.push(q[0], -q[1]); } for (let i = e0; i < c.p.length; i += 9) W.kolmio(c.p, i); });
    // mallin ulkopuoliset pientalot (pohjoisessa)
    for (const h of d.gh) {
      const [x, y] = sp(h), a = h[2], w = h[3] / 2, q = h[4] / 2, H = h[5], c = get(x, y), sd = Math.abs(Math.sin(x * 3.1 + y) * 999) % 1, big = H > 9; col.set(h[6]);
      const P = (u, v, z) => [x + Math.cos(a) * u - Math.sin(a) * v, z, -(y + Math.sin(a) * u + Math.cos(a) * v)], R = H + (big ? .4 : q * .75), e = .35;
      const T = [], quad = (A, B, C_, D) => T.push(A, B, C_, A, C_, D);
      quad(P(-w, -q, 0), P(w, -q, 0), P(w, -q, H), P(-w, -q, H)); quad(P(w, q, 0), P(-w, q, 0), P(-w, q, H), P(w, q, H)); quad(P(w, -q, 0), P(w, q, 0), P(w, q, H), P(w, -q, H)); quad(P(-w, q, 0), P(-w, -q, 0), P(-w, -q, H), P(-w, q, H));
      if (big) quad(P(-w, -q, R), P(w, -q, R), P(w, q, R), P(-w, q, R)); else { T.push(P(w, -q, H), P(w, q, H), P(w, 0, R), P(-w, q, H), P(-w, -q, H), P(-w, 0, R)); quad(P(-w - e, -q - e, H - .25), P(w + e, -q - e, H - .25), P(w + e, 0, R), P(-w - e, 0, R)); quad(P(w + e, q + e, H - .25), P(-w - e, q + e, H - .25), P(-w - e, 0, R), P(w + e, 0, R)); }
      { const l = T.flat(); for (let i = 0; i < l.length; i += 9) W.kolmio(l, i); }
      for (const t of T) { c.p.push(...t); c.c.push(col.r, col.g, col.b); c.a.push(0, sd, H + .5, big ? 1960 : 1935); c.l.push(t[0] - x, t[2] + y); }
      for (let u = -w; u <= w; u += .7) for (const s of [-q, q]) { const t = P(u, s, 0); W.setCell(t[0], t[2], 2); }
      for (let u = -q; u <= q; u += .7) for (const s of [-w, w]) { const t = P(s, u, 0); W.setCell(t[0], t[2], 2); }
    }
    const suorat = new Map(), t0_ = performance.now(); for (const c of chunks.values()) if (c.p.length) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.c, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(c.a, 4)); g.setAttribute('aL', new THREE.Float32BufferAttribute(c.l, 2)); g.computeVertexNormals(); tasaaSeinat(g, suorat);
      add(g, M.house, { c: true });
    }
    if (W.seinat) kohdistaSeinat(W.seinat, suorat); W.suoraMs = performance.now() - t0_;
    if (!d.metro) for (let s = 0; s < W.len; s += 1) { const q = W.at(s); for (let k = -3; k <= 3; k++) W.cell(q.x - q.dz * k, q.z + q.dx * k) === 2 && W.setCell(q.x - q.dz * k, q.z + q.dx * k, 1); }
  }
  if (d.metro) rakennaRata(W, d, add, M, laatu);
  // puut
  {
    const runko = (h, r) => vari(new THREE.CylinderGeometry(r * .55, r, h, 6, 1, true).translate(0, h / 2, 0), '#ffffff');
    const koivu = (h, r) => { const n = laatu > 0 ? 44 : 12, g = new THREE.CylinderGeometry(r * .5, r * 1.05, h, 8, n, true).translate(0, h / 2, 0), p = g.attributes.position, c = new Float32Array(p.count * 3), H = i => { const x = Math.sin(i * 91.7) * 4375.5; return x - Math.floor(x); }; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.round(y / h * n), a = i % 9 % 8, ala = Math.max(0, 1 - y / 1.3), v = Math.min(1, Math.max(.2, (H(k * 8 + a) < .13 + ala * .45 ? .28 : 1) - ala * .35 * H(k + a))); c[i * 3] = v; c[i * 3 + 1] = v * .985; c[i * 3 + 2] = v * .95; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g.toNonIndexed(); };
    const oksat = (n, y0, y1, L) => { const a = []; for (let i = 0; i < n; i++) { const l = L * rnd(.6, 1), g = new THREE.CylinderGeometry(.015, .07, l, 3, 1, true).translate(0, l / 2, 0); g.rotateZ(rnd(.5, 1)); g.rotateY(i * 2.4); g.translate(0, y0 + (y1 - y0) * i / n, 0); a.push(vari(g, '#ffffff')); } return a; };
    const korut = (n, y, rx, ry, s) => { const a = []; for (let i = 0; i < n; i++) {
      const t = i * 2.39996, v = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - v * v), k = rnd(.62, .95), x = Math.cos(t) * r * rx * k, yy = v * ry * k, z = Math.sin(t) * r * rx * k;
      const g = new THREE.PlaneGeometry(s, s); g.rotateX(rnd(-1.2, 1.2)); g.rotateY(rnd(6.28)); g.translate(x, y + yy, z);
      const no = g.attributes.normal, po = g.attributes.position; for (let j = 0; j < 4; j++) { const q = new V3(po.getX(j) / rx, (po.getY(j) - y) / ry + .35, po.getZ(j) / rx).normalize(); no.setXYZ(j, q.x, q.y, q.z); }
      a.push(g); } return mergeGeometries(a); };
    const neula2 = () => { const a = []; for (let i = 0; i < 17; i++) { const y0 = 1.15 + i * .5, r0 = 2.05 * (1 - i / 18.5) ** .82 + .16, n = i < 6 ? 6 : i < 12 ? 5 : 3; for (let k = 0; k < n + 1; k++) { const r = r0 * rnd(.72, 1.16), y = y0 + rnd(-.24, .24), g = new THREE.PlaneGeometry(r * .98, r * 1.2, 1, 1).translate(0, r * .52, 0), po = g.attributes.position; for (let q = 0; q < po.count; q++) po.setZ(q, -.22 * (po.getY(q) / r) ** 2 * r * .5); g.rotateY((k % 2 ? 1 : -1) * .55); g.rotateX(rnd(1.92, 2.34) - i * .012); g.rotateY((k + rnd(-.3, .3)) / (n + 1) * 6.283 + i * 1.3); g.translate(0, y + .35, 0); const no = g.attributes.normal; for (let q = 0; q < no.count; q++) { const v = new V3(po.getX(q), .75, po.getZ(q)).normalize(); no.setXYZ(q, v.x, v.y, v.z); } a.push(g); } } return mergeGeometries(a); };
    const neula = () => { const a = []; for (let i = 0; i < 6; i++) { const r = 2 - i * .3, g = new THREE.ConeGeometry(r, 2.1, 9, 1, true).translate(0, 2 + i * 1.35, 0); a.push(g); } return mergeGeometries(a); };
    const K = [
      { t: mergeGeometries([runko(5, .2), ...oksat(16, 2.6, 6.2, 2.9), runko(7.5, .11)]), k: korut(laatu > 0 ? 34 : 20, 5.6, 2.7, 2.7, 2.5), c: ['#5f8a36', '#6d9640', '#547d33', '#7a9c45'], b: '#5a4a3b' },
      { t: mergeGeometries([koivu(8.6, .14), ...oksat(18, 2.8, 8, 1.9)]), k: korut(laatu > 0 ? 40 : 18, 6, 1.8, 3.3, 1.75), c: ['#86a548', '#7c9e44', '#93ad52'], b: '#d9d6cd' },
      { t: runko(9, .16), k: laatu > 0 ? neula2() : neula(), c: ['#2f5236', '#365c3a', '#2a4a34'], b: '#6b4a34', neula: 1 },
      { t: mergeGeometries([runko(10.6, .19), ...oksat(11, 7, 10.4, 2.1)]), k: mergeGeometries([korut(laatu > 0 ? 20 : 12, 10.2, 2.3, 1.5, 1.9), korut(laatu > 0 ? 9 : 5, 8.1, 1.9, .7, 1.4)]), c: ['#486544', '#53704a', '#3f5c42'], b: '#a06a4a' }]; W.puuK = K;
    M.leaf = new THREE.MeshStandardMaterial({ map: lehti, alphaTest: .45, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .9 }); M.needle = new THREE.MeshStandardMaterial(laatu > 0 ? { map: havu, alphaTest: .4, alphaToCoverage: true, roughness: .95, side: THREE.DoubleSide } : { roughness: .95, side: THREE.DoubleSide }); M.bark = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });  M.bark.customProgramCacheKey = () => 'runko2'; W.haiv = { value: 0 }; for (const m of [M.leaf, M.needle, M.bark]) m.onBeforeCompile = s => { if (m !== M.bark) { s.uniforms.uHaiv = W.haiv; s.fragmentShader = 'uniform float uHaiv;\n' + s.fragmentShader; } s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n' + (m === M.bark ? 'if(length(vViewPosition)<1.1)discard;' : 'if(length(vViewPosition)<mix(1.4,5.,uHaiv)+mix(.6,5.,uHaiv)*fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.99,78.23)))*43758.5))discard;')); }; lehtivalo(M.leaf); lehtivalo(M.needle);
    const PT = new Map(); for (const h of d.gh) { const k = Math.round(h[0] / 40) + '_' + Math.round(h[1] / 40); (PT.get(k) || PT.set(k, []).get(k)).push(h); } // puu ei kasva pientalon läpi
    const talossa = t => { const i = Math.round(t[0] / 40), j = Math.round(t[1] / 40); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const h of PT.get((i + a) + '_' + (j + b)) || []) { const X = t[0] - h[0], Y = t[1] - h[1], c = Math.cos(h[2]), q = Math.sin(h[2]); if (Math.abs(X * c + Y * q) < h[3] / 2 + 1 && Math.abs(-X * q + Y * c) < h[4] / 2 + 1) return true; } return false; };
    const kirkolla = t => { const a = t[0] - 345.15, b = t[1] + 943.8, u = a * .9987 + b * .0506, v = a * .0506 - b * .9987; return u > -44.5 && u < 44.5 && v > -38.5 && v < 57.5 && (v > 36 || u < 34); }; // tuomiokirkon terassi ja portaat
    museonPuut(d); const ce = new Map(); for (const t of d.tr) { const [x, y] = sp(t); if (W.uralla(x, -y) || W.aukiolla(x, -y) || talossa(t) || kirkolla(t) || W.paha(x, -y, 1.1)) continue; if (t[2] === 2 && Math.hypot(t[0], t[1] + 700) < 2300) t[2] = 0; const k = Math.round(x / 220) + '_' + Math.round(y / 220) + '_' + t[2]; (ce.get(k) || ce.set(k, []).get(k)).push([x, y, t[2]]); }
    W.leaves = []; const m = new M4(), q = new Q4(), c = new C();
    for (const l of ce.values()) {
      const k = K[l[0][2]], a = new THREE.InstancedMesh(k.t, M.bark, l.length), b = new THREE.InstancedMesh(k.k, l[0][2] === 2 ? M.needle : M.leaf, l.length);
      for (const t of l) W.lisaaEste(t[0], -t[1], .28, 'puu'); l.forEach((t, i) => { const s = rnd(.7, 1.25) * (t[2] === 2 ? 1.15 : 1); m.compose(new V3(t[0], -.1, -t[1]), q.setFromAxisAngle(UP, rnd(6.28)), new V3(s, s * rnd(.9, 1.15), s)); a.setMatrixAt(i, m); b.setMatrixAt(i, m); a.setColorAt(i, c.set(k.b)); b.setColorAt(i, c.set(k.c[rnd(k.c.length) | 0]).multiplyScalar(rnd(.85, 1.15))); });
      a.castShadow = b.castShadow = true; b.receiveShadow = true; G.add(a, b); if (l[0][2] < 2) W.leaves.push(b);
    }
  }
  // ruohotupot reitin varren nurmikoilla
  if (laatu > 1 && d.parkI.length && !d.metro) {
    const near = new Set(), kk = (x, z) => (x / 14 | 0) + '_' + (z / 14 | 0); for (let s = 0; s < W.len; s += 7) { const q = W.at(s); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) near.add(kk(q.x + a * 14, q.z + b * 14)); }
    const ks = new Map(); let N = 0; const v = d.parkV, I = d.parkI; for (let i = 0; i < I.length && N < 42000; i += 3) { const ax = v[I[i] * 2], ay = v[I[i] * 2 + 1], bx = v[I[i + 1] * 2], by = v[I[i + 1] * 2 + 1], cx = v[I[i + 2] * 2], cy = v[I[i + 2] * 2 + 1], A = Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2, n = Math.min(4000, A * .9 + Math.random() | 0); for (let q = 0; q < n; q++) { let a = Math.random(), b = Math.random(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const x = ax + (bx - ax) * a + (cx - ax) * b, z = -(ay + (by - ay) * a + (cy - ay) * b); if (!near.has(kk(x, z)) || W.aukiolla(x, z)) continue; const c = (x / 90 | 0) + '_' + (z / 90 | 0); (ks.get(c) || ks.set(c, []).get(c)).push([x, z]); N++; } }
    const t = canvasTex(128, 64, (g, w, h) => { for (let i = 0; i < 46; i++) { const x = rnd(w), l = rnd(130, 255) | 0; g.strokeStyle = `rgb(${l},${l},${l * .8 | 0})`; g.lineWidth = rnd(1.5, 3); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + rnd(-4, 4), h * .5, x + rnd(-12, 12), rnd(2, h * .5)); g.stroke(); } }, true, false), g = mergeGeometries([0, 1.05, 2.1].map(a => new THREE.PlaneGeometry(.62, .24).translate(0, .1, 0).rotateY(a))), no = g.attributes.normal; for (let i = 0; i < no.count; i++) no.setXYZ(i, 0, 1, 0);
    M.ruoho = new THREE.MeshStandardMaterial({ map: t, alphaTest: .35, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 1, color: '#86a052' }); lehtivalo(M.ruoho); W.ruohot = []; const m = new M4(), q = new Q4(), c = new C(); for (const l of ks.values()) { const x = new THREE.InstancedMesh(g, M.ruoho, l.length); l.forEach((p, i) => { const k = rnd(.7, 1.5); m.compose(new V3(p[0], -.15, p[1]), q.setFromAxisAngle(UP, rnd(6.28)), new V3(k, k * rnd(.7, 1.3), k)); x.setMatrixAt(i, m); x.setColorAt(i, c.setScalar(rnd(.75, 1.15))); }); x.receiveShadow = true; x.computeBoundingSphere(); G.add(x); W.ruohot.push(x); }
  }
  // katuvalot
  {
    const pts = [], grid = new Set(), key = (x, z) => Math.round(x / 24) + '_' + Math.round(z / 24);
    const kd = (x, z, nx, nz) => { let k = 1; while (k < 9 && W.cell(x + nx * k, z + nz * k) === 1) k += .5; return d.ratikka ? Math.max(k, 2.7) : k; };
    if (!d.metro) for (let s = 12, i = 0; s < W.len; s += 30, i++) { const q = W.at(s), sg = i % 2 ? 1 : -1, nx = -q.dz * sg, nz = q.dx * sg, k = kd(q.x, q.z, nx, nz); if (k < 9 && !W.y(s) && !(d.ratikka && sg > 0 && d.stops.some(t => s > t.s - 36 && s < t.s + 5))) { pts.push([q.x + nx * (k + .7), q.z + nz * (k + .7), Math.atan2(nx, nz)]); grid.add(key(q.x, q.z)); } }
    const near = (x, z) => { for (let i = 0; i < px.length; i += 12) if (Math.hypot(px[i] - x, pz[i] - z) < 110) return true; return false; };
    for (const e of d.te) { const a = sp(d.tn[e[0]]), b = sp(d.tn[e[1]]), x = (a[0] + b[0]) / 2, z = -(a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 9 || grid.has(key(x, z)) || pts.length > 900 || !near(x, z)) continue; const nx = (b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, k = kd(x, z, nx, nz); if (k >= 9) continue; grid.add(key(x, z)); pts.push([x + nx * (k + .7), z + nz * (k + .7), Math.atan2(nx, nz)]); }
    for (let i = pts.length - 1; i >= 0; i--) if (d.ratikka !== '0' && d.ratikka && W.uralla(pts[i][0], pts[i][1]) && pts.length > 1) { const [x, z] = pts[i]; let m = 9; for (let k = 0; k < W.px.length; k++) m = Math.min(m, Math.hypot(W.px[k] - x, W.pz[k] - z)); if (m < 1.9) pts.splice(i, 1); }
    if (d.maa) { // maantiellä ei ole katuvaloja, paitsi pysäkkien kohdalla
      const sis = (x, y) => X_(d.maa.as, x, y), X_ = (L, x, y) => (L || []).some(r => { let o = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) o = !o; return o; });
      const py = d.stops.map(t => W.at(t.s)).map(q => [q.x, q.z]); for (let i = pts.length - 1; i >= 0; i--) { const [x, z] = pts[i], ax = x + OX, ay = -z + OY; if (ax > -6480 && ax < 4000 && ay < 4445 && ay > -9000 || sis(ax, ay) || py.some(p => Math.hypot(p[0] - x, p[1] - z) < 24)) continue; pts.splice(i, 1); }
    }
    for (let i = pts.length - 1; i >= 0; i--) { if (W.hallissa_(pts[i][0], pts[i][1])) { pts.splice(i, 1); continue; } const p = W.sovita(pts[i][0], pts[i][1]); if (p) { pts[i][0] = p[0]; pts[i][1] = p[1]; } else pts.splice(i, 1); }
    const pole = mergeGeometries([vari(CY(.09, 8, 0, 4, 0, 7, .06), '#5a5f63'), vari(B(.07, .07, 1.7, 0, 7.95, -.8), '#5a5f63'), vari(B(.28, .1, .62, 0, 7.92, -1.7), '#3c4044')]);
    const head = B(.2, .03, .5, 0, 7.86, -1.7), pool = new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2).translate(0, .17, -2);
    const a = new THREE.InstancedMesh(pole, M.met, pts.length), b = new THREE.InstancedMesh(head, M.lamp, pts.length);
    M.pool = new THREE.MeshBasicMaterial({ map: hehku, color: '#ffd9a6', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    const c = new THREE.InstancedMesh(pool, M.pool, pts.length), m = new M4(), q = new Q4(), one = new V3(1, 1, 1);
    pts.forEach((p, i) => { m.compose(new V3(p[0], 0, p[1]), q.setFromAxisAngle(UP, p[2]), one); a.setMatrixAt(i, m); b.setMatrixAt(i, m); c.setMatrixAt(i, m); });
    W.lamput = pts; for (const p of pts) W.lisaaEste(p[0], p[1], .12, 'pylväs'); a.castShadow = true; for (const x of [a, b, c]) { x.frustumCulled = false; G.add(x); } W.pool = c; c.renderOrder = 3;
  }
  // pysäkit
  if (d.metro) W.stopObj = d.stops.map(t => { const sv_ = sivuasema(t.n), o = W.at(t.s), k = sv_ ? 2.6 : -2.6; return { ...t, g: null, puoli: sv_ ? 1 : -1, kx: o.x - o.dz * k, kz: o.z + o.dx * k, th: o.th, y: W.y(t.s) + 1.03 }; });
  else { const pikaR = d.id === '13' || d.id === '15'; if (d.ratikka) for (const t of d.stops) laituri(W, t.s, add, M, pikaR); else if (laatu > 0) for (const t of d.stops) if (t.k > 1) bussireuna(W, t, add, M); W.stopObj = teePysakit(W, d, add, M, laatu); teeMerkit(W, d, add, M, laatu); }
  // liikennevalot
  {
    W.sig = teeLiikennevalot(W, d, M); teeViitat(W, d, add, M, laatu);
    W.axis = d.axis;
  }
  teeMaisema(W, d, add, M, laatu, PIIR); W.merkit = teeMaamerkit(W, d, add, M, laatu); teeSatama(W, d, add, M, laatu); teeMaisemat(W, d, add, M, laatu); if (d.maa) teeMaaseutu(W, d, add); teeAsematUlko(W, d, add, M, laatu); teeSisaankaynti(W, add); teeItakeskus(W, d, add, M, laatu); teeKatuelama(W, d, M, laatu);
  // ajo-opasteet
  {
    const sh = new THREE.Shape([[-.75, 0], [0, .85], [.75, 0], [.75, .6], [0, 1.45], [-.75, .6]].map(p => new THREE.Vector2(...p))), g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2);
    M.nuoli = new THREE.MeshBasicMaterial({ color: '#35b8ff', transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    W.nuolet = new THREE.InstancedMesh(g, M.nuoli, 16); W.nuolet.frustumCulled = false; W.nuolet.renderOrder = 2; G.add(W.nuolet);
    W.ruutu = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#35b8ff', transparent: true, opacity: .22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); W.ruutu.renderOrder = 2; G.add(W.ruutu);
  }
  W.dispose = () => { vapauta(G, M); W.maaTex?.dispose(); W.nurTex?.dispose(); };
  { const PP = pinnat(); teePinnat(W, d, PP.bed, PP.bedN ||= nkartta(PP.bed, .8)); pintaan(M.road, 1); for (const k of ['side', 'bed', 'park', 'land', 'foot', 'sepeli', 'nurmirata']) if (M[k]) { if (k === 'side') M[k].userData.reuna = 1; if (k === 'bed') M[k].userData.talvi = .86; if (k === 'sepeli') M[k].userData.talvi = .55; pintaan(M[k], 0); } if (M.leaf) ruskaan(M.leaf, 'l', 0); if (M.kaukoL) ruskaan(M.kaukoL, 'k', 1); }
  return W;
}

// ---------- laiturit ja sillat ----------
function sillat(W, sil, add, M, vari_, laatu, d) {
  const con = new THREE.MeshStandardMaterial({ color: '#c9ccce', roughness: .75, side: THREE.DoubleSide }), ter = new THREE.MeshStandardMaterial({ color: '#e9ecee', roughness: .4, metalness: .2 }), kai = new THREE.MeshStandardMaterial({ color: '#9aa1a6', roughness: .4, metalness: .6, side: THREE.DoubleSide }), led = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffe9c9', emissiveIntensity: 0 }); W.sillanValo = led; if (sil.some(b => b[3] === 2)) { for (const b of sil) teeKruunusilta(W, b, add, M, laatu, !!d.paluu, led); return; }
  for (const b of sil) {
    const L = -8.6, Rr = 5.2, kn = [], kv = [], p = [], kp = [], lp = [], st = [], q = (l, a, b, c, d) => l.push(...a, ...b, ...c, ...a, ...c, ...d), P = (s, k, y) => { const o = W.at(s); return [o.x - o.dz * k, W.y(s) + y, o.z + o.dx * k]; }, n = Math.ceil((b[1] - b[0]) / 5), at = i => b[0] + (b[1] - b[0]) * i / n;
    for (let i = 0; i < n; i++) { const s = at(i), t = at(i + 1), kk = b[3] === 2 ? 1.7 : 1.1; q(p, P(s, L, .0), P(s, Rr, .0), P(t, Rr, .0), P(t, L, .0)); q(kn, P(s, -5.1, .008), P(s, 1.7, .008), P(t, 1.7, .008), P(t, -5.1, .008)); for (const [u, v] of [[L + .3, -5.4], [2.0, Rr - .3]]) q(kv, P(s, u, .09), P(s, v, .09), P(t, v, .09), P(t, u, .09)); for (const u of [-5.4, 2.0]) q(kv, P(s, u, 0), P(s, u, .09), P(t, u, .09), P(t, u, 0)); q(p, P(s, L, 0), P(t, L, 0), P(t, L + 2.4, -kk), P(s, L + 2.4, -kk)); q(p, P(s, Rr, 0), P(s, Rr - 2.4, -kk), P(t, Rr - 2.4, -kk), P(t, Rr, 0)); q(p, P(s, L + 2.4, -kk), P(t, L + 2.4, -kk), P(t, Rr - 2.4, -kk), P(s, Rr - 2.4, -kk));
      for (const k of [L + .1, Rr - .1]) { for (const y of [.35, .7, 1.2]) q(kp, P(s, k, y), P(t, k, y), P(t, k, y + (y > 1 ? .09 : .035)), P(s, k, y + (y > 1 ? .09 : .035))); const o = P(s, k, .6); st.push(new THREE.BoxGeometry(.07, 1.2, .07).translate(...o)); if (i % 2 === 0) { const e = P(s, k, 1.06); lp.push(new THREE.BoxGeometry(.05, .05, .9).applyMatrix4(new M4().makeRotationY(W.at(s).th)).translate(...e)); } } }
    const mk = (a, m, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); add(g, m, { c }); }; mk(p, con, true); mk(kp, kai, false); mk(kn, new THREE.MeshStandardMaterial({ color: '#6f7174', roughness: .85, side: THREE.DoubleSide }), false); mk(kv, new THREE.MeshStandardMaterial({ color: '#a5764f', roughness: .85, side: THREE.DoubleSide }), false); add(mergeGeometries(st), kai); add(mergeGeometries(lp), led);
    const pil = []; const v = b[3] === 2 ? 62 : 38; for (let s = b[0] + v * .6; s < b[1] - 12; s += v) { if (b[3] === 2 && Math.abs(s - (b[0] + b[1]) / 2) < 215) continue; const o = W.at(s), y = W.y(s) - 1.2; for (const k of [-5.2, 1.9]) { const g = new THREE.CylinderGeometry(.75, .9, y + 6, 14).translate(0, (y - 6) / 2, 0); g.translate(o.x - o.dz * k, 0, o.z + o.dx * k); pil.push(g); } } if (pil.length) add(mergeGeometries(pil), con, { c: true });
    if (b[3] === 2) { // vinoköysisillan pyloni, korkeus 135 m
      const s0 = (b[0] + b[1]) / 2, o = W.at(s0), c = (L + Rr) / 2, H = 133, cx = o.x - o.dz * c, cz = o.z + o.dx * c, Y = W.y(s0), W2 = 9.4, seg = []; const jalka = (x0, y0, x1, y1, r0, r1) => { const a = new V3(x0, y0, 0), e = new V3(x1, y1, 0), l = a.distanceTo(e), g = new THREE.CylinderGeometry(r1, r0, l, 10).translate(0, l / 2, 0); g.applyQuaternion(new Q4().setFromUnitVectors(UP, e.clone().sub(a).normalize())); g.translate(x0, y0, 0); return g; };
      for (const x of [-1, 1]) seg.push(jalka(x * 5, -4, x * W2, Y - 1, 2.2, 1.9), jalka(x * W2, Y - 1, x * .9, 86, 1.9, 1.5)); seg.push(jalka(0, 84, 0, H, 2.3, .8), jalka(-W2, Y - 2.6, W2, Y - 2.6, 1.3, 1.3)); const g = mergeGeometries(seg); g.rotateY(o.th); g.translate(cx, 0, cz); add(g, ter, { c: true });
      const cb = []; for (let i = 1; i <= 19; i++) for (const sg of [-1, 1]) for (const k of [L + .4, Rr - .4]) { const s = s0 + sg * i * 12.6; if (s < b[0] || s > b[1]) continue; const e = P(s, k, .1), y = 88 + i * 2; cb.push(new THREE.CylinderGeometry(.13, .13, 1, 5).applyMatrix4((() => { const a = new V3(cx, y, cz), t = new V3(...e), m = a.clone().add(t).multiplyScalar(.5); return new M4().compose(m, new Q4().setFromUnitVectors(UP, t.clone().sub(a).normalize()), new V3(1, a.distanceTo(t), 1)); })())); }
      add(mergeGeometries(cb), ter); const top = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), new THREE.MeshStandardMaterial({ emissive: '#ff2a1a', emissiveIntensity: 4, color: '#400' })); top.position.set(cx, H + .6, cz); W.G.add(top);
    }
  }
}

// ---------- valaistus ----------
export function teeValot(scene, renderer) {
  const IL = teeIlmakeha(), PI_ = teePilvet(renderer), sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), taivasMat(IL, PI_)); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const k = sun.shadow.camera; k.left = k.bottom = -85; k.right = k.top = 85; k.near = 10; k.far = 560; sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; let KO = 85, TL = -1; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#fff', '#777', 1); scene.add(hemi);
  const pm = new THREE.PMREMGenerator(renderer); let env = null, envM = null;
  // heijastuskartat piirretään aina samoihin kuviin: niiden päivitys kesken ajon ei teetä pintoja uudestaan
  { const alk = pm._allocateTargets; pm._allocateTargets = function () { return pm.kohde || alk.call(this); }; }
  const ilma = k => { const u = sky.material.uniforms, di = u.disc.value; u.disc.value = 0; tal.visible = !k; pm.kohde = k ? envM : env; const t = pm.fromScene(es, 0, .1, 100); pm.kohde = null; if (k) envM = t; else env = t; tal.visible = true; u.disc.value = di; }; const es = new THREE.Scene(), esky = new THREE.Mesh(sky.geometry, sky.material), gr = new THREE.Mesh(new THREE.CircleGeometry(50, 24).rotateX(-Math.PI / 2).translate(0, -4, 0), new THREE.MeshBasicMaterial()); esky.scale.setScalar(60); es.add(gr); es.add(esky);
  // talorivistöt heijastuvat ajoneuvojen kylkiin ja laseihin
  const hk = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); let x = 0; const V = ['#b9a27c', '#c9b48f', '#8d5a45', '#a8a49a', '#d3c7a8', '#7d7f80', '#a9785a', '#c4b9a5']; while (x < w) { const l = 38 + Math.random() * 70, k = 58 + Math.random() * 62; g.fillStyle = V[Math.random() * 8 | 0]; g.fillRect(x, h - k, l, k); g.fillStyle = 'rgba(18,24,30,.8)'; for (let y = h - k + 9; y < h - 16; y += 13) for (let u = x + 5; u < x + l - 6; u += 9) g.fillRect(u, y, 5, 7); g.fillStyle = 'rgba(60,40,34,.9)'; g.fillRect(x, h - k - 3, l, 4); x += l; } }, true, true), tal = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 15, 48, 1, true).translate(0, 3.2, 0), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, uniforms: { m: { value: hk }, k: { value: new C(1, 1, 1) }, yo: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform vec3 k;uniform float yo;void main(){vec4 c=texture2D(m,vec2(u.x*2.,u.y));float a=step(.02,max(c.r,max(c.g,c.b)));float i=1.-smoothstep(.04,.12,c.r);gl_FragColor=vec4(c.rgb*k*mix(1.15,.55,smoothstep(.0,.5,abs(u.x-.5)*2.))+vec3(1.,.72,.4)*i*yo*.9*step(.55,fract(sin(dot(floor(u*vec2(220.,10.)),vec2(12.9,78.2)))*43758.5)),a);}' })); es.add(tal);
  // sade ja lumi
  const N = 2600, p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = rnd(40), y = rnd(22), z = rnd(40); p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  const pu = { t: { value: 0 }, c: { value: new V3() }, v: { value: new V3() }, col: { value: new C('#cfe0ee') }, aj: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, ky: { value: 3.4 }, wd: { value: new THREE.Vector2() }, tu: { value: new THREE.Vector2(2, 0) }, ...asemaU };
  const katto = 'uniform vec4 aj[8];uniform vec4 asA[8];uniform vec4 asB[8];uniform float ky;bool alla(vec3 w){for(int i=0;i<8;i++){vec4 b=asB[i];if(b.w<1.||w.y>b.y+2.6)continue;vec2 a=asA[i].xy,d=asA[i].zw-a;float t=dot(w.xz-a,d)/max(dot(d,d),.01);if(t>-.02&&t<1.02&&distance(w.xz,a+d*t)<b.w)return true;}if(w.y>ky||w.y<ky-3.6)return false;for(int i=0;i<8;i++){vec4 q=aj[i];if(q.w<.1)continue;vec2 d=w.xz-q.xy;float c=cos(q.z),s=sin(q.z);if(abs(d.x*c-d.y*s)<1.42&&abs(d.x*s+d.y*c)<q.w)return true;}return false;}';
  const wrap = 'vec3 w=vec3(mod(p.x-c.x,40.)-20.,mod(p.y-c.y,22.)-8.,mod(p.z-c.z,40.)-20.)+c;';
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: pu, vertexShader: `attribute float e;uniform float t;uniform vec3 c,v;uniform vec2 wd,tu;varying float a;${katto}void main(){vec3 p=position;p.y-=t*19.;p.xz+=wd;${wrap}bool al=alla(w);w+=e*(vec3(-tu.x*.0326,.62,-tu.y*.0326)-v*.018);a=e;gl_Position=al?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: 'uniform vec3 col;varying float a;void main(){gl_FragColor=vec4(col,.3*(1.-a));}' }));
  const sg = new THREE.BufferGeometry(); const sp = new Float32Array(N * 2 * 3); for (let i = 0; i < sp.length; i += 3) { sp[i] = rnd(40); sp[i + 1] = rnd(22); sp[i + 2] = rnd(40); } sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const snow = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: pu, vertexShader: `uniform float t;uniform vec3 c;uniform vec2 wd;${katto}void main(){vec3 p=position;p.y-=t*1.7;p.x+=sin(t*.7+position.z)*.8+wd.x;p.z+=cos(t*.5+position.x)*.7+wd.y;${wrap}vec4 q=viewMatrix*vec4(w,1.);gl_PointSize=clamp(75./-q.z,1.5,13.);gl_Position=alla(w)?vec4(2.,2.,2.,1.):projectionMatrix*q;}`, fragmentShader: 'uniform vec3 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,.85*smoothstep(.5,.15,d));}' }));
  // putoavat lehdet: leijuvat ja pyörivät tuulessa
  const lg = new THREE.BufferGeometry(), NL = 520; { const a = new Float32Array(NL * 3), b = new Float32Array(NL); for (let i = 0; i < NL; i++) { a.set([rnd(40), rnd(22), rnd(40)], i * 3); b[i] = Math.random(); } lg.setAttribute('position', new THREE.BufferAttribute(a, 3)); lg.setAttribute('h', new THREE.BufferAttribute(b, 1)); }
  const leh = new THREE.Points(lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...pu, kv: { value: 1 } }, vertexShader: `attribute float h;uniform float t;uniform vec3 c;uniform vec2 wd;varying float vh,vk;${katto}void main(){vec3 p=position;float n=.55+h*.7;p.y-=t*n;p.x+=sin(t*(.8+h)+position.z)*1.3+wd.x;p.z+=cos(t*(.6+h*.8)+position.x)*1.1+wd.y;${wrap}vec4 q=viewMatrix*vec4(w,1.);vh=h;vk=t*(1.4+h*3.)+h*40.;gl_PointSize=clamp(150./-q.z,2.,26.);gl_Position=alla(w)?vec4(2.,2.,2.,1.):projectionMatrix*q;}`, fragmentShader: 'uniform float kv;varying float vh,vk;void main(){vec2 f=gl_PointCoord-.5;float c=cos(vk),s=sin(vk);f=mat2(c,-s,s,c)*f;f.x/=max(.25,abs(sin(vk*1.3)));float w=.24*(1.-smoothstep(-.1,.46,abs(f.y)));if(abs(f.x)>w||abs(f.y)>.45)discard;vec3 v=vh<.4?vec3(.78,.5,.08):vh<.68?vec3(.72,.3,.05):vh<.85?vec3(.5,.13,.05):vec3(.4,.24,.09);gl_FragColor=vec4(v*kv*(.75+.35*sin(vk)),.95);}' }));
  leh.frustumCulled = false; leh.visible = false; scene.add(leh);
  rain.frustumCulled = snow.frustumCulled = false; rain.visible = snow.visible = false; scene.add(rain, snow); scene.fog = new THREE.FogExp2('#fff', .001);
  // katulamput: kuusi oikeaa valokeilaa kulkee kuljettajan mukana, kaksi niistä heittää varjot
  const lah = [0, 1, 2, 3, 4, 5].map(i => { const p = new THREE.SpotLight('#ffdcb0', 0, 46, 1.12, .75, 1.35); p.shadow.mapSize.set(1024, 1024); p.shadow.camera.near = .5; p.shadow.bias = -.003; p.shadow.normalBias = .05; scene.add(p, p.target); return { p, l: null, k: 0 }; });
  const L = { katot(l, y) { for (let i = 0; i < 8; i++) { const q = l[i]; if (q) pu.aj.value[i].set(q[0], q[1], q[2], q[3]); else pu.aj.value[i].w = 0; } pu.ky.value = y + 3.35; }, sun, hemi, sky, rain, snow, leh, lamput: lah.map(h => h.p), dir: new V3(), yo: 0 };
  L.tuuli = (x, z, dt) => { if (!Number.isFinite(x + z)) return; const a = pu.wd.value, b = pu.tu.value, u = Math.min(1, dt * 2); b.x += (x * .8 - b.x) * u; b.y += (z * .8 - b.y) * u; a.x = (a.x + b.x * dt) % 40; a.y = (a.y + b.y * dt) % 40; };
  const MATALA = new C('#ffc98f'), reuna = () => { sun.shadow.radius = 550 * .0046 * 1.6 * sun.shadow.mapSize.x / (2 * KO) * (L.sumeus || 1); }; // puolivarjon leveys: auringon halkaisija, pilvi levittää
  L.ilma = IL; L.pilvet = PI_; L.kevyet = teeKevyet(scene);
  // selkeällä säällä taivaan väri tulee ilmakehän laskusta, pilvisellä ja yöllä entisistä sävyistä
  const paino = () => { const u = sky.material.uniforms; IL.sovita(u.top.value, u.hor.value, (1 - clamp((u.cl.value - .6) / .35, 0, 1)) * (1 - clamp((u.yo.value - .55) / .3, 0, 1)) * clamp((L.dir.y + .03) / .1, .35, 1) * .92); }, peitto = () => { const c = sky.material.uniforms.cl.value; return c > .97 ? 1.25 : c < .35 ? .52 : .52 + (c - .35) * .84; };
  L.pilvi = on => { L.pilviH = on; if (on === PI_.paalla) return; if (!on) PI_.pois(); else if (L.aikaN) PI_.heti(L.dir, peitto()); };
  L.tarkkuus = q => { if (q === TL) return; TL = q; KO = q > 1 ? 150 : 90; k.left = k.bottom = -KO; k.right = k.top = KO; k.updateProjectionMatrix(); sun.shadow.mapSize.setScalar(q > 1 ? 4096 : 2048); sun.shadow.map?.dispose(); sun.shadow.map = null; reuna(); L.varjot(); };
  // lamppujen määrä pysyy samana yöllä ja päivällä (päivällä voimakkuus on 0): jos määrä vaihtuisi, jokainen pinta pitäisi valmistella uudestaan kesken ajon
  L.varjot = () => { lah.forEach((h, i) => { h.p.castShadow = i < (TL > 1 ? 3 : TL); h.p.visible = TL > 0 || L.yo > .3; }); };
  L.aseta = (W, aika, saa, liuku = false, muoto) => { muoto ||= L.muoto?.(saa); if (!liuku) { siirto = null; L.liuku = 0; L.maara = { sade: saa === 'sade' ? 1 : 0, lumi: saa === 'lumi' ? 1 : 0 }; maarat(); }
    const A = AJAT[aika], S = muoto ? { ...SAAT[saa], ...muoto } : SAAT[saa], u = sky.material.uniforms, yo = Math.max(A.yo, saa === 'selkea' ? 0 : A.yo > .3 ? .8 : .22);
    if (!liuku) L.kausi = L.kylmaK?.() || S.snow ? 'talvi' : saa === 'syksy' ? 'syksy' : 'kesa'; /* vuodenaika ei vaihdu kesken matkan */ L.aikaN = aika; L.kloN = L.klo?.() ?? null; const kor = aurinko(aika, A, L.kausi, L.kloN, L.dir); L.sumeus = S.sunK > .6 ? 1 : 4; reuna(); L.yo = yo; L.lumi = S.snow; L.marka = S.snow ? 0 : S.wet > .8 ? 1 : saa === 'sumu' ? .55 : { aamu: .4, paiva: 0, ilta: .55, yo: .6 }[aika] || 0; uMarka.value = L.marka; L.varjot(); if (!liuku) for (const h of lah) { h.l = null; h.k = 0; h.p.intensity = 0; }
    const top = new C(A.top), hor = new C(A.hor), dim = A.yo > .9 ? .2 : A.yo > .3 ? .62 : 1; if (S.tint) { const t = new C(S.tint).multiplyScalar(dim); top.lerp(t, .92); hor.lerp(t, .9); }
    u.top.value.copy(top); u.hor.value.copy(hor); u.sun.value.copy(L.dir); u.sc.value.set(A.sun).multiplyScalar(A.yo > .9 ? .35 : 1); u.cl.value = S.cloud; u.yo.value = A.yo; u.disc.value = A.yo > .9 ? .12 : 1; u.cc.value.copy(hor).lerp(new C('#ffffff'), A.yo > .9 ? 0 : .35).multiplyScalar(S.tint ? .82 : .95);
    if (!liuku) IL.paivita(L.dir, true); paino(); const usva = hor.clone().lerp(top, .12); if (IL.U.lW.value > 0) usva.lerp(IL.reuna(new C()), IL.U.lW.value); IL.U.lF.value.copy(usva); if (!liuku && L.pilviH) PI_.heti(L.dir, peitto());
    scene.fog.color.copy(usva); scene.fog.density = S.fog; sun.color.set(A.sun); if (A.yo < .1) sun.color.lerp(MATALA, clamp((22 - kor) / 22, 0, 1) * .55); sun.intensity = A.si * S.sunK; hemi.color.copy(top).lerp(new C('#fff'), .45); hemi.groundColor.set(S.snow ? '#c8d2de' : '#8a8272').multiplyScalar(A.yo > .9 ? .22 : .8); hemi.color.lerp(new C('#dfe6f0'), A.yo > .9 ? 0 : .3); hemi.intensity = A.amb * (S.tint ? 1.5 : 1);
    gr.material.color.set(S.snow ? '#c9d0d8' : '#6d6a63').multiplyScalar(A.yo > .9 ? .08 : dim * .8); tal.material.uniforms.k.value.copy(sun.color).multiplyScalar(.28 * (S.sunK > .5 ? 1 : .5) * dim).add(new C(A.hor).multiplyScalar(.42 * dim)); tal.material.uniforms.yo.value = yo > .3 ? yo : 0; if (!liuku) { ilma(0); ilma(1); } scene.environment = env.texture; scene.environmentIntensity = A.yo > .9 ? .8 : 1; L.maaEnv = envM.texture;
    L.peru = { s: sun.intensity, h: hemi.intensity, e: scene.environmentIntensity, f: scene.fog.density, c: scene.fog.color.clone() }; rain.visible = saa === 'sade'; snow.visible = saa === 'lumi'; leh.visible = saa === 'syksy'; PIN.uSyk.value = saa === 'syksy' ? 1 : 0; PIN.uTalv.value = S.snow ? 1 : 0; leh.material.uniforms.kv.value = A.yo > .9 ? .16 : A.yo > .3 ? .62 : 1; pu.col.value.set(saa === 'lumi' ? '#ffffff' : '#cfe0ee').multiplyScalar(A.yo > .9 ? .5 : 1);
    if (W) {
      const M = W.M, sn = S.snow, w = S.wet; W.U.uYo.value = yo > .3 ? yo : yo * .35; W.U.uTop.value.copy(top).multiplyScalar(dim); W.U.uHor.value.copy(hor).multiplyScalar(dim); W.U.uTal.value.copy(tal.material.uniforms.k.value).multiply(new C('#a8947a')); W.U.uLumi.value = sn; if (W.kukkaG) W.kukkaG.visible = !sn; if (W.talviG) { W.talviG.visible = !!sn; talviYo(A.yo > .9); }
      M.road.color.set(sn ? '#d3d8de' : w > .8 ? '#5c6066' : w ? '#74777b' : '#9a9c9e'); M.road.roughness = sn ? .8 : w > .8 ? .2 : w ? .5 : .93; /* maan lammikoissa näkyy vain taivas, ei autojen kylkiin tarkoitettuja talorivejä */ for (const k of ['road', 'side', 'bed', 'foot', 'park', 'land', 'curb', 'katu']) { const m = M[k]; if (!m?.isMeshStandardMaterial) continue; if (!m.envMap) m.needsUpdate = true; m.envMap = L.maaEnv; m.envMapIntensity = A.yo > .9 ? .8 : 1; }
      M.side.color.set(sn ? '#eef2f7' : w > .8 ? '#918e88' : '#c6c3bc'); M.side.roughness = w > .8 ? .4 : .9; M.bed.color.set(sn ? '#cdd2d8' : w > .8 ? '#6b6a68' : W.d.id >= 11 && W.d.id <= 15 ? '#8f8c86' : '#a9a6a0'); M.land.color.set(sn ? '#f2f6fb' : w > .8 ? '#77736a' : '#a9a596'); M.park.color.set(sn ? '#f4f8fd' : saa === 'syksy' ? '#8c8850' : w > .8 ? '#5c6b41' : '#87945a'); M.foot.color.set(sn ? '#dde3ea' : w > .8 ? '#77726a' : '#a7a094'); M.curb.color.set(sn ? '#c5cad0' : '#a19e98'); pinnatSaa(M, sn, w);
      M.water.color.set(sn ? '#b9c7d2' : A.yo > .9 ? '#0a1822' : '#1d3a48'); M.water.roughness = sn ? .75 : .1; M.water.normalScale.setScalar(sn ? .05 : w > .8 ? .34 : .22); AALTO.uAal.value = sn ? 0 : w > .8 ? 1.5 : 1; M.vesiK.color.copy(M.water.color); M.vesiK.roughness = sn ? .75 : .16; M.mark.color.set(sn ? '#d5d9de' : '#f1f1ec'); for (const l of [...W.leaves, ...(W.ruohot || [])]) l.visible = !sn; M.needle.color.set(sn ? '#c9d6d4' : '#ffffff'); M.leaf.color.set(sn ? '#c9d6d4' : '#ffffff'); maaTalvi(sn ? 1 : 0); KOHDE.saa(sn, yo); W.itak?.saa(sn, yo); if (M.kauko) M.kauko.color.set(sn ? '#c3cfd4' : '#ffffff'); if (M.ranta) M.ranta.color.set(sn ? '#ffffff' : w > .8 ? '#a8a49c' : '#d8d4ca'); if (M.kivi) M.kivi.color.set(sn ? '#ffffff' : '#e6e2dd'); if (M.sepeli) { M.sepeli.color.set(sn ? '#d3d8de' : w > .8 ? '#8d8a86' : '#d0ccc6'); M.nurmirata.color.set(sn ? '#e8eef4' : w > .8 ? '#9aa090' : '#ffffff'); }
      if (M.ruoho) M.ruoho.color.set(saa === 'syksy' ? '#a39a60' : w > .8 ? '#6f8a4e' : '#8dab5a'); for (const k of ['side', 'park', 'land', 'foot']) { const m = M[k]; m.userData.map ??= m.map; const n = sn ? null : m.userData.map; if (m.map !== n) { m.map = n; m.needsUpdate = true; } }
      if (W.sillanValo) W.sillanValo.emissiveIntensity = yo > .3 ? 5 : 0;
      const on = yo > .3; M.lamp.emissiveIntensity = on ? 7 : 0; if (M.nimi) M.nimi.emissiveIntensity = Math.min(1, yo) * 1.1; M.pool.opacity = on ? (sn ? .13 : .42) * yo : 0; W.pool.visible = on; for (const a of W.julkisivut || []) a.emissiveIntensity = on ? .85 * yo : 0; for (const a of W.ads || []) a.emissiveIntensity = on ? .75 : .1; for (const a of W.kilvet || []) a.emissiveIntensity = on ? .5 : .14;
    }
  };
  // ---- sään liukuva vaihto: kaikki arvot otetaan talteen, uusi sää asetetaan ja arvot liu'utetaan vanhasta uuteen ----
  let siirto = null; const maarat = () => { rain.geometry.setDrawRange(0, Math.round(rain.geometry.attributes.position.count / 2 * L.maara.sade) * 2); snow.geometry.setDrawRange(0, Math.round(snow.geometry.attributes.position.count * L.maara.lumi)); };
  const keraa = W => { const l = [], v = c => c && l.push([c, null, c.clone()]), n = (o, k) => o && typeof o[k] === 'number' && l.push([o, k, o[k]]), u = sky.material.uniforms; for (const k of ['top', 'hor', 'sc', 'cc']) if (u[k].value.isColor || u[k].value.isVector3) v(u[k].value); for (const k of ['cl', 'yo', 'disc']) n(u[k], 'value'); v(sun.color); v(hemi.color); v(hemi.groundColor); v(gr.material.color); v(tal.material.uniforms.k.value); n(tal.material.uniforms.yo, 'value'); n(uMarka, 'value'); n(L, 'marka'); n(L, 'yo'); n(AALTO.uAal, 'value'); if (pu.col.value) v(pu.col.value); if (W) { for (const k in W.U) { const q = W.U[k]; if (typeof q?.value === 'number') n(q, 'value'); else if (q?.value?.isColor || q?.value?.isVector3) v(q.value); } const nahty = new Set(); for (const m of [...Object.values(W.M).flat(), ...(W.julkisivut || []), ...(W.ads || []), ...(W.kilvet || []), W.sillanValo]) { if (!m?.isMaterial || nahty.has(m)) continue; nahty.add(m); v(m.color); for (const k of ['roughness', 'opacity', 'emissiveIntensity', 'envMapIntensity']) n(m, k); if (m.normalScale) v(m.normalScale); } } return l; };
  L.vaihda = (W, aika, saa, sek, muoto = {}) => { const a = keraa(W), pa = { ...L.peru, c: L.peru.c.clone() }; L.aseta(W, aika, saa, true, muoto); const b = keraa(W), pb = { ...L.peru, c: L.peru.c.clone() }, l = []; for (let i = 0; i < a.length; i++) { const [o, k, x] = a[i], y = b[i][2]; if (k ? x !== y : !x.equals(y)) l.push([o, k, x, y]); } siirto = { l, pa, pb, n: 0, e: 0 }; L.liuku = sek + 12; L.siirry(0, 0); };
  L.siirry = (k, dt) => { if (!siirto) return; const s = siirto, q = k * k * (3 - 2 * k); for (const [o, i, a, b] of s.l) if (i) o[i] = a + (b - a) * q; else o.copy(a).lerp(b, q); const p = L.peru; for (const i of ['s', 'h', 'e', 'f']) p[i] = s.pa[i] + (s.pb[i] - s.pa[i]) * q; p.c.copy(s.pa.c).lerp(s.pb.c, q); s.e += dt; if (s.e > .9 && !L.tunneli) { s.e = 0; ilma(s.n++ & 1); } if (k >= 1) { ilma(0); s.loppu = 1; siirto = null; L.viela = 1; } };
  L.maaraan = (n, m) => { L.maara[n] = m; maarat(); };
  L.paivita = (t, cam, foc, vel, W, dt = .016) => { if (L.liuku > 0) L.liuku -= dt; if (L.viela && (L.viela += 1) > 20) { L.viela = 0; ilma(1); }
    if (W?.lamput && L.yo > .3) { const fx = vel.x * 1.1, fz = vel.z * 1.1, et = l => Math.hypot(l[0] - foc.x - fx, l[1] - foc.z - fz); let puu = null; for (const h of lah) { const d = h.l ? et(h.l) : 1e9, pois = !h.l || d > 62; h.k = clamp(h.k + (pois ? -dt * 3 : dt * 2.5), 0, 1); if (pois && h.k <= 0) { puu ||= W.lamput.map(l => [et(l), l]).filter(a => a[0] < 58).sort((a, b) => a[0] - b[0]); const u = puu.find(a => !lah.some(o => o.l === a[1])); h.l = u ? u[1] : null; if (u) { const q = u[1], x = q[0] - Math.sin(q[2]) * 1.7, z = q[1] - Math.cos(q[2]) * 1.7; h.p.position.set(x, 7.75, z); h.p.target.position.set(x - Math.sin(q[2]) * .8, 0, z - Math.cos(q[2]) * .8); h.p.target.updateMatrixWorld(); if (t < 1) h.k = 1; } } h.p.intensity = h.l ? (L.lumi ? 62 : 150) * L.yo * h.k : 0; } }
    // varjon heittävät aina lähimmät lamput: kauas jäänyt vaihtaa paikkaa lähemmän kanssa ja uusi varjo häivytetään esiin
    if (L.yo > .3) { let a = null, b = null; const e = h => (h.l[0] - foc.x) ** 2 + (h.l[1] - foc.z) ** 2; for (const h of lah) { h.p.shadow.intensity = Math.min(1, h.p.shadow.intensity + dt * 1.6); if (!h.l) continue; if (h.p.castShadow) { if (!a || e(h) > e(a)) a = h; } else if (h.k > .9 && (!b || e(h) < e(b))) b = h; } if (a && b && Math.sqrt(e(a)) > Math.sqrt(e(b)) + 9) { for (const k of ['l', 'k']) [a[k], b[k]] = [b[k], a[k]]; const x = new V3().copy(a.p.position); a.p.position.copy(b.p.position); b.p.position.copy(x); x.copy(a.p.target.position); a.p.target.position.copy(b.p.target.position); b.p.target.position.copy(x); const n = a.p.intensity; a.p.intensity = b.p.intensity; b.p.intensity = n; a.p.target.updateMatrixWorld(); b.p.target.updateMatrixWorld(); a.p.shadow.intensity = 0; } }
    // aurinko kulkee radallaan kellon mukana
    { const k = L.klo?.(); if (k != null && L.aikaN && Math.abs(k - (L.kloN ?? -9)) > .0011) { L.kloN = k; aurinko(L.aikaN, AJAT[L.aikaN], L.kausi, k, L.dir); sky.material.uniforms.sun.value.copy(L.dir); } }
    IL.paivita(L.dir); paino(); if (PI_.paalla && !L.tunneli && !PI_.seis) PI_.paivita(dt, L.dir, peitto());
    sky.position.copy(cam.position); sky.material.uniforms.t.value = t; pu.t.value = t; pu.c.value.copy(cam.position); pu.v.value.copy(vel);
    { const ex = foc.x - cam.position.x, ez = foc.z - cam.position.z, el = Math.hypot(ex, ez) || 1, e = KO * .55; const c = L.apu ||= new V3(); c.set(foc.x + ex / el * e, foc.y || 0, foc.z + ez / el * e); const S = L.sm ||= new M4(), Z = L.sz ||= new M4(); S.lookAt(L.dir, new V3(), UP); Z.copy(S).invert(); c.applyMatrix4(Z); const q = 2 * KO / sun.shadow.mapSize.x; c.x = Math.round(c.x / q) * q; c.y = Math.round(c.y / q) * q; c.applyMatrix4(S); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(L.dir, 280); } const o = normaalit.offset; o.x = t * .012; o.y = t * .007; AALTO.uT.value = t; if (W?.water) { const r = W.vesiR; W.water.position.x = Math.round(foc.x / r) * r; W.water.position.z = Math.round(foc.z / r) * r; }
    // tunnelissa päivänvalo sammuu
    L.tuK = clamp((L.tuK ?? 0) + (L.tunneli ? dt * 1.4 : -dt * 1.4), 0, 1); const u = 1 - L.tuK; if (L.peru) { sun.intensity = L.peru.s * u; hemi.intensity = L.peru.h * (.12 + .88 * u); scene.environmentIntensity = L.peru.e * (.12 + .88 * u); scene.fog.density = L.peru.f + (1 - u) * .004; scene.fog.color.copy(L.peru.c).multiplyScalar(.03 + .97 * u); IL.U.lF.value.copy(scene.fog.color); IL.taso = u; }
  };
  return L;
}

// tasainen kaari pisteiden välillä: suunta ja paikka muuttuvat jatkuvasti, ei nykäyksiä pistevälein
export const tangentit = (x, z) => { const n = x.length, a = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++) { const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1), dx = x[q] - x[p], dz = z[q] - z[p], l = Math.hypot(dx, dz) || 1; a[i] = dx / l; b[i] = dz / l; } return [a, b]; };
export const kaari = (x, z, tx, tz, i, j, L, u, o) => { const u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = (u3 - 2 * u2 + u) * L, c = 3 * u2 - 2 * u3, d = (u3 - u2) * L; o.x = a * x[i] + b * tx[i] + c * x[j] + d * tx[j]; o.z = a * z[i] + b * tz[i] + c * z[j] + d * tz[j]; const dx = tx[i] + (tx[j] - tx[i]) * u, dz = tz[i] + (tz[j] - tz[i]) * u, l = Math.hypot(dx, dz) || 1; o.dx = dx / l; o.dz = dz / l; o.th = Math.atan2(-dx, -dz); return o; };
export function teeReitti(p) { const qx = p.map(a => a[0]), qz = p.map(a => a[1]), [tx, tz] = tangentit(qx, qz); const ps = [0]; for (let i = 1; i < p.length; i++) ps.push(ps[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const len = ps[ps.length - 1]; return { len, at(s, o = {}) { s = clamp(s, 0, len - .01); let lo = 0, hi = ps.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; ps[m] <= s ? lo = m : hi = m; } return kaari(qx, qz, tx, tz, lo, hi, ps[hi] - ps[lo], (s - ps[lo]) / (ps[hi] - ps[lo] || 1), o); } }; }


export { canvasTex, varjo, hehku };
