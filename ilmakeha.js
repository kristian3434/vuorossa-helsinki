// Ilmakehän valonsironta: Rayleigh (ilma), Mie (utu) ja otsoni lasketaan taulukkoon auringon korkeuden mukaan
import * as THREE from 'three';
const RG = 6360, RA = 6440, HR = 8, HM = 1.2, BR = [5.802e-3, 13.558e-3, 33.1e-3], BM = 3.996e-3, BE = 4.44e-3, BO = [.65e-3, 1.881e-3, .085e-3], W = 48, H = 40, TA = 28, TM = 72;
const cl = (x, a, b) => x < a ? a : x > b ? b : x, half = THREE.DataUtils.toHalfFloat;
// valon läpäisy ilmakehän reunalta korkeudelle h, kun auringon korkeuskulman sini on m
let LA = null; const lapi = (h, m, o) => {
  if (!LA) { LA = new Float32Array(TA * TM * 3); for (let j = 0; j < TA; j++) for (let i = 0; i < TM; i++) { const h0 = (j / (TA - 1)) ** 2 * 78, mu = -.24 + 1.24 * i / (TM - 1), r = RG + h0, b = r * mu, d = b * b - r * r + RA * RA, maa = b * b - r * r + RG * RG, k = (j * TM + i) * 3; if (mu < 0 && maa > 0) continue; const L = -b + Math.sqrt(Math.max(0, d)), n = 48, s = L / n; let or = 0, om = 0, oo = 0; for (let q = 0; q < n; q++) { const t = (q + .5) * s, a = Math.sqrt(r * r + t * t + 2 * r * mu * t) - RG; or += Math.exp(-a / HR) * s; om += Math.exp(-a / HM) * s; oo += Math.max(0, 1 - Math.abs(a - 25) / 15) * s; } for (let c = 0; c < 3; c++) LA[k + c] = Math.exp(-(BR[c] * or + BE * om + BO[c] * oo)); } }
  const y = Math.sqrt(cl(h, 0, 78) / 78) * (TA - 1), x = (cl(m, -.24, 1) + .24) / 1.24 * (TM - 1), j = Math.min(TA - 2, y | 0), i = Math.min(TM - 2, x | 0), v = y - j, u = x - i, a = (j * TM + i) * 3, b = a + TM * 3; for (let c = 0; c < 3; c++) o[c] = (LA[a + c] * (1 - u) + LA[a + 3 + c] * u) * (1 - v) + (LA[b + c] * (1 - u) + LA[b + 3 + c] * u) * v; return o; };
const T = [0, 0, 0], sade = (el, az, sy, sx, n, o) => { // yksi katselusuunta: el = korkeuskulma, az = kulma auringosta, (sx, sy) = auringon suunta
  const vy = Math.sin(el), vx = Math.cos(el) * Math.cos(az), mu = vy * sy + vx * sx, m2 = mu * mu, pr = .0596831 * (1 + m2), g = .76, pm = .1193662 * (1 - g * g) * (1 + m2) / ((2 + g * g) * Math.pow(1 + g * g - 2 * g * mu, 1.5)), r = RG + .05, b = r * vy, L = -b + Math.sqrt(b * b - r * r + RA * RA); let or = 0, om = 0, oo = 0, t0 = 0; o[0] = o[1] = o[2] = 0;
  for (let i = 0; i < n; i++) { const t1 = L * ((i + 1) / n) ** 2, s = t1 - t0, t = (t0 + t1) / 2; t0 = t1; const q = Math.sqrt(r * r + t * t + 2 * r * vy * t), h = q - RG, dr = Math.exp(-h / HR), dm = Math.exp(-h / HM), d3 = Math.max(0, 1 - Math.abs(h - 25) / 15); or += dr * s * .5; om += dm * s * .5; oo += d3 * s * .5; lapi(h, (r * sy + t * mu) / q, T); for (let c = 0; c < 3; c++) { const e = Math.exp(-(BR[c] * or + BE * om + BO[c] * oo)); o[c] += e * T[c] * s * (BR[c] * dr * (pr + .034) + BM * dm * (pm + .03)); } or += dr * s * .5; om += dm * s * .5; oo += d3 * s * .5; }
  return o; };
const LU = [.2126, .7152, .0722], TP = [1, .95, 1.24]; // valkotasapaino: puuttuvat sirontakerrat ovat sinisiä
export function teeIlmakeha() {
  const D = new Uint16Array(W * H * 4), tex = new THREE.DataTexture(D, W, H, THREE.RGBAFormat, THREE.HalfFloatType); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const U = { tL: { value: tex }, lK: { value: 1 }, lW: { value: 0 }, lF: { value: new THREE.Color() } }, sun = new THREE.Vector3(0, 1, 0), o = [0, 0, 0], F = new Float32Array(W * H * 3); let rivi = H, ka = 1, sy = 1, sx = 0, reuna = [0, 0, 0], sn = 0, uusi = 0;
  const laske = j => { const el = (j / (H - 1)) ** 2 * 1.5708; for (let i = 0; i < W; i++) { sade(el, i / (W - 1) * Math.PI, sy, sx, 18, o); const k = j * W + i; F[k * 3] = o[0]; F[k * 3 + 1] = o[1]; F[k * 3 + 2] = o[2]; } };
  const valmis = () => { let s = 0; const ha = .14 + .34 * (1 - cl(sy / .3, 0, 1)), HV = [.98, 1, 1.08]; for (let k = 0; k < W * H; k++) { let l = 0; for (let c = 0; c < 3; c++) { F[k * 3 + c] *= TP[c]; l += F[k * 3 + c] * LU[c]; } for (let c = 0; c < 3; c++) { F[k * 3 + c] += (l * HV[c] - F[k * 3 + c]) * ha; D[k * 4 + c] = half(Math.min(60, F[k * 3 + c] * 20)); } D[k * 4 + 3] = 15360; } for (const j of [3, 9, 18, 28]) for (const i of [12, 24, 36]) { const k = (j * W + i) * 3; s += (F[k] * .2126 + F[k + 1] * .7152 + F[k + 2] * .0722) * 20; } ka = s / 12; { const k = (4 * W + 24) * 3; reuna = [F[k] * 20, F[k + 1] * 20, F[k + 2] * 20]; } tex.needsUpdate = true; };
  const lum = c => c.r * .2126 + c.g * .7152 + c.b * .0722, U_ = U;
  return { U, lapi: (m, o) => lapi(.02, m, o),
    // kohti: auringon suunta. heti = koko taulukko kerralla, muuten rivi kerrallaan
    paivita(dir, heti) { if (heti || rivi >= H) { const e = Math.abs(dir.y - sn); if (!heti && e < .0009) return; sn = dir.y; sy = Math.max(-.12, dir.y); sx = Math.sqrt(1 - sy * sy); rivi = 0; } const n = heti ? H : 1; for (let i = 0; i < n && rivi < H; i++) laske(rivi++); if (rivi >= H) valmis(); },
    // kirkkaus sovitetaan pelin valotukseen, jotta kuva ei muutu liian kirkkaaksi tai tummaksi
    sovita(top, hor, paino) { const t = lum(top) * .45 + lum(hor) * .55; U_.lK.value = t / Math.max(1e-4, ka); U_.lW.value = paino; }, reuna: c => c.setRGB(reuna[0], reuna[1], reuna[2]).multiplyScalar(U_.lK.value) };
}
export const TAIVAS_GL = `uniform sampler2D tL;uniform float lK,lW;
vec3 ilmaV(vec3 v,vec3 s){float e=sqrt(asin(clamp(v.y,0.,1.))/1.5708),a=acos(clamp(dot(normalize(v.xz+vec2(1e-5,0.)),normalize(s.xz+vec2(1e-5,0.))),-1.,1.))/3.14159;return texture2D(tL,vec2((a*${W - 1}.+.5)/${W}.,(e*${H - 1}.+.5)/${H}.)).rgb*lK;}`;
