// Vastakkaiset raitiotieraiteet: kartassa raiteet ovat paikoin niin lähekkäin, että vaunut menisivät toistensa läpi.
// Viereinen raide siirretään riittävän kauas pelaajan raiteesta, risteyksissä ja vaihteissa raiteet saavat yhtyä.
export const SILTA = 4.5; const VALI = 2.95, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function levitaRaiteet(d) {
  if (d.metro || !d.op || d._levea) return; d._levea = 1;
  const p = d.path, H = new Map(), key = (x, y) => (Math.floor(x / 6) + 8192) * 16384 + Math.floor(y / 6) + 8192;
  for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = Math.hypot(bx - ax, by - ay), n = Math.ceil(l / 5) || 1, S = new Set(); for (let k = 0; k <= n; k++) S.add(key(ax + (bx - ax) * k / n, ay + (by - ay) * k / n)); for (const k of S) (H.get(k) || H.set(k, []).get(k)).push(i); }
  // Kruunusilloilla raiteiden väli on tasainen koko sillan matkan
  const KS = (d.br || []).some(b => b[3] === 2) ? d.br : [], S0 = [0]; for (let i = 1; i < p.length; i++) S0.push(S0[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const sillalla = s => { for (const b of KS) if (s > b[0] - 34 && s < b[1] + 34) return sm(0, 32, Math.min(s - b[0] + 34, b[1] + 34 - s)); return 0; };
  const siirra = (x, y, tx, ty) => { // lähin kohta pelaajan raiteella
    let b = KS.length ? 40 : 12, r = null; const seen = new Set(); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of H.get(key(x + i * 6, y + j * 6)) || []) { if (seen.has(k)) continue; seen.add(k); const [ax, ay] = p[k - 1], ex = p[k][0] - ax, ey = p[k][1] - ay, L = ex * ex + ey * ey || 1, t = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / L)), qx = ax + ex * t, qy = ay + ey * t, e = (x - qx) ** 2 + (y - qy) ** 2; if (e < b) { b = e; r = [qx, qy, ex / Math.sqrt(L), ey / Math.sqrt(L), S0[k - 1] + Math.sqrt(L) * t]; } }
    if (!r) return null; const e = Math.sqrt(b), wb = e > 1.2 && Math.abs(tx * r[2] + ty * r[3]) > .9 ? sillalla(r[4]) : 0; if (wb > 0) { const u = (Math.max(e, VALI) * (1 - wb) + SILTA * wb) / e; return [r[0] + (x - r[0]) * u, r[1] + (y - r[1]) * u]; } if (e >= VALI || e < .55) return null; const c = Math.abs(tx * r[2] + ty * r[3]); const w = sm(.55, 1.35, e) * sm(.8, .95, c); return w > .001 ? [x + (x - r[0]) / e * (VALI - e) * w, y + (y - r[1]) / e * (VALI - e) * w] : null;
  };
  const viiva = q => { let jo = 0; const T = []; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.ceil(l / 4)), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; for (let k = i > 1 ? 1 : 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, s = siirra(x, y, tx, ty); if (s) jo = 1; T.push(s || [x, y]); } } if (!jo) return q;
    for (let u = 0; u < 2; u++) { const o = T.map(t => [...t]); for (let i = 1; i < T.length - 1; i++) { if (o[i].k) continue; T[i][0] = o[i][0] * .5 + (o[i - 1][0] + o[i + 1][0]) * .25; T[i][1] = o[i][1] * .5 + (o[i - 1][1] + o[i + 1][1]) * .25; } } return T; };
  for (const o of d.op) o.p = viiva(o.p); d.rails = (d.rails || []).map(viiva);
}
