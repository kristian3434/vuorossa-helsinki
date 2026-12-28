// Liput: kangas, jolla on paino, venymättömät langat ja tuulen paine. Lasketaan vain lähellä olevat liput.
import * as THREE from 'three';
import { canvasTex, vari } from './maailma.js';
const V3 = THREE.Vector3, M = 17, N = 10, NP = M * N, IT = 5, HA = 1 / 120;
// leveys / korkeus ja piirros. Mitat ovat lippujen viralliset suhteet
const risti = (g, w, h, a, b, c, d, e, f, poh, ri) => { const X = w / (a + b + c), Y = h / (d + e + f); g.fillStyle = poh; g.fillRect(0, 0, w, h); g.fillStyle = ri; g.fillRect(a * X, 0, b * X, h); g.fillRect(0, d * Y, w, e * Y); };
const LAJI = {
  suomi: { s: 18 / 11, p: (g, w, h) => risti(g, w, h, 5, 3, 10, 4, 3, 4, '#fbfbf9', '#0b3f8f') },
  ruotsi: { s: 16 / 10, p: (g, w, h) => risti(g, w, h, 5, 2, 9, 4, 2, 4, '#0a62a4', '#fbc90a') },
  viro: { s: 11 / 7, p: (g, w, h) => ['#1a77c9', '#17181a', '#fafaf8'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, h * i / 3, w, h / 3 + 1); }) }
};
const AINE = {};
const aine = l => AINE[l] ||= (() => { const t = canvasTex(512, 320, (g, w, h) => {
  LAJI[l].p(g, w, h); g.globalAlpha = .05; g.fillStyle = '#000'; for (let x = 0; x < w; x += 3) g.fillRect(x, 0, 1, h); g.fillStyle = '#fff'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); // kudos
  g.globalAlpha = .22; g.fillStyle = '#20262c'; for (const y of [7, h - 8]) g.fillRect(0, y, w, 1.5); for (const x of [w - 9, w - 15]) g.fillRect(x, 0, 1.5, h); g.globalAlpha = 1; g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, 9, h); }); t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .82, metalness: 0 }); })();
// langat: [a, b, lepopituus, jäykkyys]
function langat(w, h) { const L = [], dx = w / (M - 1), dy = h / (N - 1), n = (i, j) => j * M + i, a = (i, j, k, l, s) => { if (k < 0 || k >= M || l >= N) return; L.push([n(i, j), n(k, l), Math.hypot((k - i) * dx, (l - j) * dy), s]); };
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { a(i, j, i + 1, j, 1); a(i, j, i, j + 1, 1); a(i, j, i + 1, j + 1, .45); a(i, j, i - 1, j + 1, .45); a(i, j, i + 2, j, .02); a(i, j, i, j + 2, .05); } return L; }
const kohina = (t, f) => Math.sin(t + f) * .6 + Math.sin(t * 2.17 + f * 1.7) * .3 + Math.sin(t * 4.3 + f * 2.9) * .1;

class Lippu {
  constructor(o) { this.o = o; const h = this.h = o.h, w = this.w = h * LAJI[o.laji].s; this.r = o.r ?? .06; this.p = new Float32Array(NP * 3); this.e = new Float32Array(NP * 3); this.n = new Float32Array(NP * 3); this.f = Math.random() * 100; this.t = 0; this.jaa = 0; this.ala = false; this.kpl = new V3(); this.su = null;
    const L = langat(w, h); this.A = new Uint16Array(L.map(q => q[0])); this.B = new Uint16Array(L.map(q => q[1])); this.D = new Float32Array(L.map(q => q[2])); this.S = new Float32Array(L.map(q => q[3]));
    const g = this.g = new THREE.BufferGeometry(), uv = [], ix = []; for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) uv.push(i / (M - 1), 1 - j / (N - 1)); for (let j = 0; j < N - 1; j++) for (let i = 0; i < M - 1; i++) { const a = j * M + i; ix.push(a, a + M, a + 1, a + 1, a + M, a + M + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.n, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new V3(), w * 1.3);
    this.m = new THREE.Mesh(g, aine(o.laji)); this.m.castShadow = true; this.m.receiveShadow = true; }
  kohta() { const k = this.kpl.set(...this.o.p); if (this.o.isa) { this.o.isa.updateWorldMatrix(true, false); k.applyMatrix4(this.o.isa.matrixWorld); } return k; }
  // alkuasento: kangas auki tuulen suuntaan, painosta vinossa
  asetu(wx, wz) { const k = this.kohta(), u = Math.hypot(wx, wz), a = u > .05 ? Math.atan2(wz, wx) : this.f, cx = Math.cos(a), cz = Math.sin(a), la = Math.max(.12, Math.min(1, u / 7)); this.su = [cx, cz];
    for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const q = (j * M + i) * 3, s = i / (M - 1) * this.w, v = Math.sin(s * 2.4 + this.f) * .1 * Math.min(1, s); this.p[q] = k.x + cx * (s * la + this.r) - cz * v; this.p[q + 1] = k.y - j / (N - 1) * this.h - s * Math.sqrt(1 - la * la); this.p[q + 2] = k.z + cz * (s * la + this.r) + cx * v; }
    this.e.set(this.p); this.ala = true; }
  normaalit() { const p = this.p, n = this.n; for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = (j * M + Math.min(M - 1, i + 1)) * 3, b = (j * M + Math.max(0, i - 1)) * 3, c = (Math.min(N - 1, j + 1) * M + i) * 3, d = (Math.max(0, j - 1) * M + i) * 3, q = (j * M + i) * 3;
    const ux = p[a] - p[b], uy = p[a + 1] - p[b + 1], uz = p[a + 2] - p[b + 2], vx = p[c] - p[d], vy = p[c + 1] - p[d + 1], vz = p[c + 2] - p[d + 2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const l = Math.hypot(x, y, z) || 1; n[q] = x / l; n[q + 1] = y / l; n[q + 2] = z / l; } }
  // yksi laskuaskel: paino, tuulen paine kankaan pintaa vasten, kitka pinnan suunnassa ja venymättömyys
  askel(wx, wz, marka) { const { p, e, n, A, B, D, S, w, h } = this, dt = HA, k = this.kohta(), U = Math.hypot(wx, wz); this.t += dt; const t = this.t; this.v = (this.v || 0) + dt * (.35 + .46 * U);
    if (U > .4) { const x = wx / U, z = wz / U, u = Math.min(1, dt * 1.6); this.su[0] += (x - this.su[0]) * u; this.su[1] += (z - this.su[1]) * u; } const sl = Math.hypot(...this.su) || 1, sx = this.su[0] / sl, sz = this.su[1] / sl, ax = k.x + sx * this.r, az = k.z + sz * this.r;
    this.normaalit(); const ma = marka ? .22 : .13, tm = ma + .16, G = 9.81 * ma / tm * dt * dt, C = .5 * 1.25 * 1.15 / tm, Ct = .5 * 1.25 * .055 / tm, vai = .9965; // tm: kangas ja sen mukana liikkuva ilma
    const px = U > .01 ? -wz / U : 0, pz = U > .01 ? wx / U : 0;
    for (let j = 0; j < N; j++) { const kj = .82 + .18 * (1 - j / (N - 1)); for (let i = 1; i < M; i++) { const a = j * M + i, q = a * 3, s = i / (M - 1) * w, reuna = Math.min(1, .12 + s / (w * .55));
      // tangosta irtoavat pyörteet kulkevat lipun mukana tuulen suuntaan ja kasvavat vapaata reunaa kohti
      const v = this.v, y = j / (N - 1) * h, py = U * reuna * ((.52 + .16 * Math.sin(t * .9 + this.f)) * kohina((v - s) * 2.7 + y * (.5 + .35 * Math.sin(t * .37 + this.f)), this.f) + .24 * Math.sin((v * 1.2 - s) * 5.4 + y * 1.2 + this.f * 3));
      const X = wx * kj + px * py, Z = wz * kj + pz * py, Y = U * .07 * reuna * Math.sin(v * 1.7 + s * 1.3 + this.f * 2);
      let vx = (p[q] - e[q]) / dt, vy = (p[q + 1] - e[q + 1]) / dt, vz = (p[q + 2] - e[q + 2]) / dt; const rx = X - vx, ry = Y - vy, rz = Z - vz, vn = rx * n[q] + ry * n[q + 1] + rz * n[q + 2]; let dv = C * Math.abs(vn) * vn * dt; const mx = Math.abs(vn) * .5; dv = dv > mx ? mx : dv < -mx ? -mx : dv;
      const tx = rx - vn * n[q], ty = ry - vn * n[q + 1], tz = rz - vn * n[q + 2], ct = Math.min(.4, Ct * Math.hypot(tx, ty, tz) * dt);
      vx = vx * vai + dv * n[q] + ct * tx; vy = vy * vai + dv * n[q + 1] + ct * ty; vz = vz * vai + dv * n[q + 2] + ct * tz; e[q] = p[q]; e[q + 1] = p[q + 1]; e[q + 2] = p[q + 2]; p[q] += vx * dt; p[q + 1] += vy * dt - G; p[q + 2] += vz * dt; } }
    for (let j = 0; j < N; j++) { const q = j * M * 3; e[q] = p[q] = ax; e[q + 1] = p[q + 1] = k.y - j / (N - 1) * h; e[q + 2] = p[q + 2] = az; }
    for (let r = 0; r < IT; r++) { for (let c = 0; c < A.length; c++) { const a = A[c], b = B[c], i = a * 3, j = b * 3, dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const ka = a % M === 0, kb = b % M === 0; if (ka && kb) continue; const f = (l - D[c]) / l * S[c] * (ka || kb ? 1 : .5); if (!ka) { p[i] += dx * f; p[i + 1] += dy * f; p[i + 2] += dz * f; } if (!kb) { p[j] -= dx * f; p[j + 1] -= dy * f; p[j + 2] -= dz * f; } }
      if (r === IT - 1) for (let a = 0; a < NP; a++) { if (a % M === 0) continue; const q = a * 3, dx = p[q] - k.x, dz = p[q + 2] - k.z, l = Math.hypot(dx, dz), R = this.r * .8; if (l < R) { const m = R / (l || 1e-4); p[q] = k.x + dx * m; p[q + 2] = k.z + dz * m; } } } }
  valmis() { this.normaalit(); const g = this.g; g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.boundingSphere.center.set(this.kpl.x, this.kpl.y - this.h * .6, this.kpl.z); }
}

// tanko: kapeneva putki, nuppi, jalusta ja lippunaru
export const tanko = (x, z, y0, H) => { const c = (r, h, X, y, Z, r2 = r, s = 10) => new THREE.CylinderGeometry(r2, r, h, s).translate(X, y, Z); return [vari(c(.075, H, x, y0 + H / 2, z, .042), '#f3f4f2'), vari(new THREE.SphereGeometry(.095, 12, 8).scale(1, .8, 1).translate(x, y0 + H + .05, z), '#d8b24a'), vari(c(.17, .28, x, y0 + .14, z, .12), '#8d9598'), vari(c(.007, H - 1.4, x + .1, y0 + H / 2 + .5, z, .007, 4), '#d9dcd8'), vari(new THREE.BoxGeometry(.16, .05, .05).translate(x + .08, y0 + 1.25, z), '#6d7579')]; };
export function teeLiput(G, lista, laatu) {
  const L = lista.map(o => new Lippu(o)); for (const l of L) G.add(l.m); const MAX = laatu > 1 ? 9 : laatu > 0 ? 7 : 4, RA = laatu > 0 ? 260 : 170; let jT = 0, lah = [];
  return { L, askel(dt, w, x, z, marka) { const k = Math.max(.25, w.suoja || 1), wx = (w.x || 0) / k * 1.08, wz = (w.z || 0) / k * 1.08; // tangon korkeudella talot eivät suojaa
    for (const l of L) if (!l.ala) { l.asetu(wx, wz); l.valmis(); }
    if ((jT -= dt) <= 0) { jT = .5; const u = []; for (const l of L) { l.kohta(); const d = Math.hypot(l.kpl.x - x, l.kpl.z - z); if (d < RA) u.push([d, l]); } lah = u.sort((a, b) => a[0] - b[0]).slice(0, MAX).map(q => q[1]); }
    for (const l of lah) { let n; if (!l.lam) { l.lam = 1; l.asetu(wx, wz); n = 150; } else { l.jaa = Math.min(.05, l.jaa + dt); n = Math.floor(l.jaa / HA); l.jaa -= n * HA; } for (let i = 0; i < n; i++) l.askel(wx, wz, marka); if (n) l.valmis(); } } };
}
