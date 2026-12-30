// Nivel: ontto haitaripalje, joka taipuu vaununosien välissä, sekä lattialevy, katto ja kulkuaukon karmit. Käytävä jatkuu päästä päähän
import * as THREE from 'three';
const C = (h, k = 1) => { const c = new THREE.Color(h); return [c.r * k, c.g * k, c.b * k]; };
const kaariviiva = (w, y0, y1, r, m = 5) => { const p = []; for (const [cx, cy, a] of [[w - r, y1 - r, 0], [-w + r, y1 - r, 1], [-w + r, y0 + r, 2], [w - r, y0 + r, 3]]) for (let i = 0; i <= m; i++) { const q = (a + i / m) * Math.PI / 2; p.push([cx + r * Math.cos(q), cy + r * Math.sin(q), Math.cos(q), Math.sin(q)]); } p.push(p[0]); return p; };
let laskuri = 0;
// o: w,y0,y1,r = palkeen ulkomitat; a,l,k = aukon puolileveys, lattia ja yläreuna; zA,zB = päätyjen paikat omissa osissaan; ketA,ketB = ryhmät ulommasta sisempään; valo = sisavalossa
export function teeNivel(o) {
  const P = [], V = [], ix = [], taite = o.taite || 5, d = o.d || .06, n = taite * 4;
  const pinta = (rivit, sar, f, ulos) => { const b = P.length / 4, m = sar; for (let j = 0; j < rivit; j++) for (let i = 0; i < m; i++) { const [x, y, dz, u, c] = f(j, i); P.push(x, y, dz, u); V.push(...c); }
    const L = o.zB - o.zA, pt = q => new THREE.Vector3(P[(b + q) * 4], P[(b + q) * 4 + 1], P[(b + q) * 4 + 2] + P[(b + q) * 4 + 3] * o.vali), a = pt(0), e = pt(1).sub(a), g = pt(m).sub(a), kaanna = e.cross(g).dot(new THREE.Vector3(...ulos)) < 0;
    for (let j = 0; j < rivit - 1; j++) for (let i = 0; i < m - 1; i++) { const p = b + j * m + i, q = p + 1, r = p + m, s = r + 1; kaanna ? ix.push(p, r, q, q, r, s) : ix.push(p, q, r, q, s, r); } };
  // palje: etupinta ulospäin, takapinta matkustamoon
  const K = kaariviiva(o.w, o.y0, o.y1, o.r), va = C(o.vari || '#5a6165'); pinta(n + 1, K.length, (j, i) => { const s = .5 - .5 * Math.cos(j / 4 * Math.PI * 2), q = K[i], e = -d * (1 - s), kk = .55 + .45 * s; return [q[0] + q[2] * e, q[1] + q[3] * e, 0, j / n, va.map(x => x * kk)]; }, [1, 0, 0]);
  // lattialevy uurteineen ja kumireunat
  const lt = C(o.latta || '#70777b'), ku = C('#17191b'), y = o.l + .012, a = o.a + .06, kaista = (u0, z0, u1, z1, c) => pinta(2, 2, (j, i) => [i ? a : -a, y, j ? z1 : z0, j ? u1 : u0, c], [0, -1, 0]);
  kaista(0, -.1, 0, .012, ku); for (let i = 0; i < 9; i++) { const u = i / 9; kaista(u, i ? 0 : .012, u + .085, 0, lt); kaista(u + .085, 0, (i + 1) / 9, i === 8 ? -.012 : 0, lt.map(x => x * .5)); } kaista(1, -.012, 1, .1, ku);
  const kt = C(o.katto || '#b9b7af'); pinta(7, 2, (j, i) => [i ? o.a - .1 : -o.a + .1, o.k + .035, 0, j / 6, kt], [0, 1, 0]);
  // karmit kulkuaukon ympärillä kummassakin päässä
  const A = kaariviiva(o.a, o.l - .03, o.k, .16), kr = C(o.karmi || '#8d9498'); for (const [u, s] of [[0, -1], [1, 1]]) { pinta(2, A.length, (j, i) => [A[i][0], A[i][1], j ? s * .07 : -s * .02, u, kr], [1, 0, 0]); pinta(2, A.length, (j, i) => [A[i][0] + A[i][2] * j * .055, A[i][1] + A[i][3] * j * .055, s * .07, u, kr], [0, 0, -s]); }
  const g = new THREE.BufferGeometry(), N = P.length / 4, pos = new THREE.BufferAttribute(new Float32Array(N * 3), 3); g.setAttribute('position', pos); g.setAttribute('color', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(ix);
  const M = new THREE.Matrix4().makeTranslation(0, 0, o.zA + o.vali - o.zB), IA = new THREE.Matrix4(), B = new THREE.Matrix4(), van = new Float32Array(16);
  const taivuta = () => { const e = M.elements, t = pos.array; for (let i = 0, q = 0, r = 0; i < N; i++, q += 4, r += 3) { const x = P[q], y = P[q + 1], u = P[q + 3], v = 1 - u, z = o.zB + P[q + 2]; if (u === 0) { t[r] = x; t[r + 1] = y; t[r + 2] = o.zA + P[q + 2]; continue; }
      t[r] = v * x + u * (e[0] * x + e[4] * y + e[8] * z + e[12]); t[r + 1] = v * y + u * (e[1] * x + e[5] * y + e[9] * z + e[13]); const w = v * (o.zA + P[q + 2]) + u * (e[2] * x + e[6] * y + e[10] * z + e[14]); t[r + 2] = u < 1 ? Math.max(w, o.zA + .05 * u) : w; } pos.needsUpdate = true; };
  taivuta(); g.computeVertexNormals(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.8, o.zA + o.vali / 2), 3.2);
  const m = o.valo(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide })), vanha = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { vanha(s, r); s.fragmentShader = s.fragmentShader.replace('*uSisa*uSk*', '*uSisa*uSk*(gl_FrontFacing?0.:1.)*'); }; m.customProgramCacheKey = () => 'nivelpalje'; // sisävalo osuu vain matkustamon puolelle
  const x = new THREE.Mesh(g, m), G = new THREE.Group(); x.castShadow = x.receiveShadow = true; x.name = 'nivel' + laskuri++; G.add(x); o.ketA.at(-1).add(G);
  return { G, paivita() { IA.identity(); for (const q of o.ketA) { q.updateMatrix(); IA.multiply(q.matrix); } B.identity(); for (const q of o.ketB) { q.updateMatrix(); B.multiply(q.matrix); } M.copy(IA.invert()).multiply(B); let ero = 0; for (let i = 0; i < 16; i++) ero = Math.max(ero, Math.abs(M.elements[i] - van[i])); if (ero < 3e-4) return; van.set(M.elements); taivuta(); } };
}
