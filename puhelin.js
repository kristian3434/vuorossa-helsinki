// puhelin: muistia on selaimessa vähän, joten kuvat tehdään puolikkaina. Oma ajoneuvo tehdään täysin kuvin (tarkasti)
export const PUH = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600; let TARKKA = false; export const tarkasti = q => { TARKKA = q; };
// Safari ei osaa piirtopinnan sumennusta: tehdään sama laatikkosumennuksella kolmesti
const SUMEA = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
export function sumenna(g, w, h, r) {
  if (SUMEA) return; const I = g.getImageData(0, 0, w, h), D = I.data, n = w * h; let A = new Float32Array(n * 4), B = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = D[i * 4 + 3] / 255; for (let k = 0; k < 3; k++) A[i * 4 + k] = D[i * 4 + k] * a; A[i * 4 + 3] = D[i * 4 + 3]; }
  const q = Math.max(1, Math.round(r * .94)), l = 2 * q + 1, kulje = (L, M, s, t) => { for (let j = 0; j < M; j++) for (let k = 0; k < 4; k++) { let u = 0; const o = j * t * 4 + k; for (let i = -q; i <= q; i++) if (i >= 0 && i < L) u += A[o + i * s * 4]; for (let i = 0; i < L; i++) { B[o + i * s * 4] = u / l; if (i + q + 1 < L) u += A[o + (i + q + 1) * s * 4]; if (i - q >= 0) u -= A[o + (i - q) * s * 4]; } } [A, B] = [B, A]; };
  for (let m = 0; m < 3; m++) { kulje(w, h, 1, w); kulje(h, w, w, 1); } for (let i = 0; i < n; i++) { const a = A[i * 4 + 3] / 255; for (let k = 0; k < 3; k++) D[i * 4 + k] = a > .001 ? A[i * 4 + k] / a : 0; D[i * 4 + 3] = A[i * 4 + 3]; } g.putImageData(I, 0, 0);
}
export function pieneksi(c) { if (!PUH || TARKKA || Math.max(c.width, c.height) <= 512) return c; const p = document.createElement('canvas'), k = .5; p.width = c.width * k; p.height = c.height * k; const g = p.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, p.width, p.height); g.scale(k, k); c.width = c.height = 0; return p; }
// kaupungin normaalit kahdeksan bitin lukuina: kolmannes muodoista pois sekä keskusmuistista että näytönohjaimesta
export function tiivistaNormaalit(G, THREE) {
  if (!PUH) return; const n = new Set(); G.traverse(o => { const g = o.geometry, a = g?.attributes.normal; if (!o.isMesh || o.isInstancedMesh || !a || n.has(g) || !(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute || a.count < 400) return; n.add(g);
    const s = a.array, t = new Int8Array(a.count * 4); for (let i = 0, j = 0, k = 0; i < a.count; i++, j += 3, k += 4) { const x = s[j], y = s[j + 1], z = s[j + 2], l = 127 / (Math.hypot(x, y, z) || 1); t[k] = Math.round(x * l); t[k + 1] = Math.round(y * l); t[k + 2] = Math.round(z * l); } g.setAttribute('normal', new THREE.BufferAttribute(t, 4, true)); });
}
