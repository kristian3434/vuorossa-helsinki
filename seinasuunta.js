// Talojen seinät: sama seinä koostuu monesta kolmiosta, joiden suunta heittää pyöristyksen verran. Ikkunat lasketaan suunnasta, joten samalla suoralla olevat kolmiot saavat yhteisen suunnan
const VARA = .055;
export function tasaaSeinat(g, rek) {
  const L = g.attributes.aL.array, Y = g.attributes.position.array, X = g.attributes.aA.array, N = g.attributes.normal.array, n = Y.length / 3;
  for (let i = 0; i < n;) {
    let j = i + 3; while (j < n && X[j * 4 + 1] === X[i * 4 + 1] && X[j * 4 + 2] === X[i * 4 + 2]) j += 3; // yksi rakennus
    const S = []; for (let k = i; k < j; k += 3) { if (Math.abs(N[k * 3 + 1]) > .8) continue; let b = -1, p = 0; for (let e = 0; e < 3; e++) { const a = k + e, c = k + (e + 1) % 3, l = Math.hypot(L[c * 2] - L[a * 2], L[c * 2 + 1] - L[a * 2 + 1]); if (l > b) { b = l; p = e; } }
      if (b < .02) continue; const a = k + p, c = k + (p + 1) % 3, o = k + (p + 2) % 3, ax = L[a * 2], az = L[a * 2 + 1], bx = L[c * 2], bz = L[c * 2 + 1]; if (Math.abs((L[o * 2] - ax) * (bz - az) - (L[o * 2 + 1] - az) * (bx - ax)) / b > VARA) continue; // katto
      const y = [Y[k * 3 + 1], Y[k * 3 + 4], Y[k * 3 + 7]]; if (Math.max(...y) - Math.min(...y) < .25) continue; S.push({ k, l: b, ax, az, bx, bz }); }
    S.sort((a, b) => b.l - a.l); const R = [];
    // suora kasvaa pisimmästä seinänpalasta: mukaan otetaan samalla suoralla olevat vierekkäiset palat
    const ero = (r, x, z) => Math.abs((x - r.ax) * r.dz - (z - r.az) * r.dx), sij = (r, x, z) => (x - r.ax) * r.dx + (z - r.az) * r.dz;
    const laske = r => { r.l = Math.hypot(r.bx - r.ax, r.bz - r.az); r.dx = (r.bx - r.ax) / r.l; r.dz = (r.bz - r.az) / r.l; };
    const sopii = (r, s) => { const e = Math.max(ero(r, s.ax, s.az), ero(r, s.bx, s.bz)); if (e > VARA) return 9; const u = sij(r, s.ax, s.az), v = sij(r, s.bx, s.bz); return Math.max(u, v) < -1.5 || Math.min(u, v) > r.l + 1.5 ? 9 : e; };
    const liita = (r, s) => { const P = [[r.ax, r.az], [r.bx, r.bz], [s.ax, s.az], [s.bx, s.bz]].map(p => [sij(r, ...p), p]).sort((a, b) => a[0] - b[0]), a = P[0][1], b = P[3][1]; [r.ax, r.az] = a; [r.bx, r.bz] = b; laske(r); };
    for (const s of S) { let b = null, e = VARA; for (const r of R) { const q = sopii(r, s); if (q < e) { e = q; b = r; } } if (b) { b.t.push(s.k); liita(b, s); } else { const r = { ...s, t: [s.k] }; laske(r); R.push(r); } }
    for (let muutos = true; muutos;) { muutos = false; R.sort((a, b) => b.l - a.l); for (let a = 0; a < R.length; a++) for (let b = a + 1; b < R.length; b++) if (sopii(R[a], R[b]) < 9) { R[a].t.push(...R[b].t); liita(R[a], R[b]); R.splice(b--, 1); muutos = true; } }
    for (const r of R) for (const k of r.t) { const s = -r.dz * N[k * 3] + r.dx * N[k * 3 + 2] < 0 ? -1 : 1; for (let q = 0; q < 3; q++) { const o = (k + q) * 3; N[o] = -r.dz * s; N[o + 1] = 0; N[o + 2] = r.dx * s; } }
    if (rek) { const a = avain(Y[i * 3] - L[i * 2], Y[i * 3 + 2] - L[i * 2 + 1]); rek.set(a, (rek.get(a) || []).concat(R)); }
    i = j;
  }
  g.attributes.normal.needsUpdate = true; return g;
}
const avain = (x, z) => Math.round(x * 5) + '_' + Math.round(z * 5);
// seinien koristeet (kyltit, markiisit, parvekkeet) samalle suoralle kuin ikkunat
export function kohdistaSeinat(seinat, rek) {
  for (const e of seinat) { const ox = e[9], oz = e[10]; let R = null; for (const d of [0, .1, -.1]) for (const f of [0, .1, -.1]) R ||= rek.get(avain(ox + d, oz + f)); if (!R) continue; let b = null, m = VARA * 1.6;
    for (const r of R) { const f = (x, z) => Math.abs((x - ox - r.ax) * r.dz - (z - oz - r.az) * r.dx), q = Math.max(f(e[0], e[1]), f(e[2], e[3])); if (q < m) { const u = (e[0] - ox - r.ax) * r.dx + (e[1] - oz - r.az) * r.dz; if (u < -2 || u > r.l + 2) continue; m = q; b = r; } }
    if (b) e.push(e[0], e[1], e[2], e[3]); // alkuperäiset päät: kauppojen nimet ja värit arvotaan niistä, joten ne pysyvät samoina
    if (b) for (const k of [0, 2]) { const u = (e[k] - ox - b.ax) * b.dx + (e[k + 1] - oz - b.az) * b.dz; e[k] = ox + b.ax + b.dx * u; e[k + 1] = oz + b.az + b.dz * u; } }
}
