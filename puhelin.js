// puhelin: muistia on selaimessa vähän, joten kuvat tehdään puolikkaina. Oma ajoneuvo tehdään täysin kuvin (tarkasti)
export const PUH = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600; let TARKKA = false; export const tarkasti = q => { TARKKA = q; };
export function pieneksi(c) { if (!PUH || TARKKA || Math.max(c.width, c.height) <= 512) return c; const p = document.createElement('canvas'), k = .5; p.width = c.width * k; p.height = c.height * k; const g = p.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, p.width, p.height); g.scale(k, k); c.width = c.height = 0; return p; }
// kaupungin normaalit kahdeksan bitin lukuina: kolmannes muodoista pois sekä keskusmuistista että näytönohjaimesta
export function tiivistaNormaalit(G, THREE) {
  if (!PUH) return; const n = new Set(); G.traverse(o => { const g = o.geometry, a = g?.attributes.normal; if (!o.isMesh || o.isInstancedMesh || !a || n.has(g) || !(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute || a.count < 400) return; n.add(g);
    const s = a.array, t = new Int8Array(a.count * 4); for (let i = 0, j = 0, k = 0; i < a.count; i++, j += 3, k += 4) { const x = s[j], y = s[j + 1], z = s[j + 2], l = 127 / (Math.hypot(x, y, z) || 1); t[k] = Math.round(x * l); t[k + 1] = Math.round(y * l); t[k + 2] = Math.round(z * l); } g.setAttribute('normal', new THREE.BufferAttribute(t, 4, true)); });
}
