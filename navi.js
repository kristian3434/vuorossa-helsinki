// Bussin kuljettajan navigaattori: kartta ajosuuntaan, seuraava käännös, seuraava pysäkki ja kolme sitä seuraavaa sekä pysäkkilista, jota voi kelata
const F = (g, w, k) => { g.font = `${w} ${k}px Barlow, Arial`; }, mahd = (g, t, w, k, lev) => { do F(g, w, k); while (g.measureText(t).width > lev && --k > 15); return k; };
const lyh = (g, t, lev) => { if (g.measureText(t).width <= lev) return t; while (t.length > 3 && g.measureText(t + '…').width > lev) t = t.slice(0, -1); return t.trimEnd() + '…'; };
const RIVI = 70, NW = 74, YLA = 62, ALA = 552, KULTA = '#ffc61e';
export function teeNavi(n) {
  const c = n.c, W_ = n.w, H_ = n.h; let q = null, lista = false, kohta = 0, koht = 0, veto = null, raf = 0;
  const seur = () => { const { P } = q.nv; return Math.min(P.b, P.palveltu === P.i && !P.ovi ? P.i + 1 : P.i); };
  const yl = () => Math.max(0, (q.nv.P.b - q.nv.P.a + 1) * RIVI - (ALA - YLA)), raja = v => Math.max(0, Math.min(yl(), v));
  const auki = v => { if (!q) return; if (v && !lista) kohta = koht = raja((seur() - q.nv.P.a - 1) * RIVI); lista = v; piirra(q); };
  const kelaa = d => { if (!q) return; if (!lista) auki(true); koht = raja(Math.round(koht / RIVI) * RIVI + d * RIVI * 3); liu(); };
  function liu() { if (raf) return; const f = () => { raf = 0; kohta += (koht - kohta) * .3; if (Math.abs(koht - kohta) < .6) kohta = koht; piirra(q); if (kohta !== koht && lista) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  // ---- kosketus ja hiiri: ruudun piste lasketaan takaisin näytön omiin koordinaatteihin ----
  const piste = e => { const m = n.e; if (!m) return null; const X = e.clientX, Y = e.clientY, a = m[0] - X * m[3], b = m[4] - X * m[7], u = X * m[15] - m[12], d = m[1] - Y * m[3], f = m[5] - Y * m[7], v = Y * m[15] - m[13], D = a * f - b * d; return Math.abs(D) < 1e-9 ? null : [(u * f - b * v) / D, (a * v - u * d) / D]; };
  c.style.pointerEvents = 'auto'; c.style.touchAction = 'none'; c.style.cursor = 'pointer';
  c.addEventListener('pointerdown', e => { const p = piste(e); if (!p || !q) return; e.preventDefault(); e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch { } veto = { y: p[1], k: kohta, x: p[0], y0: p[1], liik: 0 }; });
  c.addEventListener('pointermove', e => { if (!veto) return; const p = piste(e); if (!p) return; veto.liik = Math.max(veto.liik, Math.abs(p[1] - veto.y0)); if (lista && veto.y0 < ALA && veto.liik > 8) { kohta = koht = raja(veto.k + veto.y0 - p[1]); piirra(q); } });
  c.addEventListener('pointerup', () => { const v = veto; veto = null; if (!v) return; if (v.liik < 14) { if (v.y0 >= ALA) auki(v.x > W_ / 2); else if (lista && v.x > W_ - NW && v.y0 > YLA) kelaa(v.y0 < (YLA + ALA) / 2 ? -1 : 1); } document.getElementById('kangas')?.focus?.(); });
  c.addEventListener('pointercancel', () => { veto = null; });
  c.addEventListener('wheel', e => { if (!q) return; e.preventDefault(); if (!lista) auki(true); koht = raja(koht + Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode ? 30 : 1)))); liu(); }, { passive: false });
  // ---- piirto ----
  function piirra(q_) {
    q = q_; const g = n.g, { W, P, klo } = q.nv;
    g.save(); g.fillStyle = '#0a1f2e'; g.fillRect(0, 0, W_, H_); lista ? luettelo(g, W, P, klo) : navi(g, W, P);
    g.fillStyle = q.vari || '#007ac9'; g.fillRect(0, 0, W_, YLA); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; F(g, 700, 50); g.fillText(q.linja, 16, 33); g.textAlign = 'right'; g.fillText(q.klo, W_ - 16, 33);
    // välilehdet
    g.fillStyle = '#061520'; g.fillRect(0, ALA, W_, H_ - ALA); g.textAlign = 'center'; ['Kartta', 'Pysäkit'].forEach((t, i) => { const on = !!i === lista, x = i * W_ / 2 + 6, w = W_ / 2 - 12; g.fillStyle = on ? '#2a7fb4' : '#13303f'; g.beginPath(); g.roundRect ? g.roundRect(x, ALA + 8, w, H_ - ALA - 16, 12) : g.rect(x, ALA + 8, w, H_ - ALA - 16); g.fill(); g.fillStyle = on ? '#fff' : '#a9c0cd'; F(g, 700, 40); g.fillText(t, x + w / 2, (ALA + H_) / 2 + 2); });
    g.restore();
  }
  function navi(g, W, P) {
    const { kartta, reitti, katu, met } = q.nv, kh = 190, z = .72; g.save(); g.beginPath(); g.rect(0, YLA, W_, kh); g.clip(); g.fillStyle = '#16303f'; g.fillRect(0, YLA, W_, kh);
    g.translate(W_ / 2, YLA + kh * .8); g.scale(z, z); g.rotate(P.th); g.translate(-P.x, -P.z); g.lineCap = g.lineJoin = 'round'; if (kartta) { g.strokeStyle = '#4b6472'; g.lineWidth = 11; g.stroke(kartta); } if (reitti) { g.strokeStyle = '#38b6ff'; g.lineWidth = 10; g.stroke(reitti); }
    for (let i = P.a; i <= P.b; i++) { const s = W.stopObj[i]; if (Math.abs(s.kx - P.x) + Math.abs(s.kz - P.z) > 620) continue; g.beginPath(); g.arc(s.kx, s.kz, i === seur() ? 13 : 9, 0, 7); g.fillStyle = i === seur() ? KULTA : '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#0a1f2e'; g.stroke(); } g.restore();
    { const x = W_ / 2, y = YLA + kh * .8; g.fillStyle = '#fff'; g.strokeStyle = '#0a1f2e'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + 14, y + 15); g.lineTo(x, y + 7); g.lineTo(x - 14, y + 15); g.closePath(); g.stroke(); g.fill(); }
    // seuraava käännös
    g.textBaseline = 'middle'; const t = W.d.turns.find(t => t[0] > P.s - 4); { const d = t ? t[0] - P.s : 1e9, T = d < 1500 ? met(d) : 'Suoraan', kt = d < 1500 ? katu(t[0] + 25) : katu(P.s); F(g, 700, 36); const w1 = g.measureText(T).width; if (kt) mahd(g, kt, 600, 26, 250); const w = Math.max(w1, kt ? g.measureText(kt).width : 0) + 74; g.fillStyle = 'rgba(6,21,32,.88)'; g.fillRect(0, YLA, w, kt ? 74 : 50); g.textAlign = 'left'; g.fillStyle = '#fff'; F(g, 700, 36); g.fillText(T, 62, YLA + 25); if (kt) { mahd(g, kt, 600, 26, 250); g.fillStyle = '#b9d6e8'; g.fillText(kt, 62, YLA + 56); }
      const s = d < 1500 ? Math.sign(t[1]) : 0, x = 31, y = YLA + (kt ? 37 : 25); g.strokeStyle = g.fillStyle = d < 120 ? KULTA : '#fff'; g.lineWidth = 7; g.lineJoin = 'round'; g.lineCap = 'butt'; g.beginPath(); if (s) { g.moveTo(x - s * 9, y + 20); g.lineTo(x - s * 9, y - 6); g.lineTo(x + s * 5, y - 6); g.stroke(); g.beginPath(); g.moveTo(x + s * 21, y - 6); g.lineTo(x + s * 4, y - 19); g.lineTo(x + s * 4, y + 7); g.fill(); } else { g.moveTo(x, y + 20); g.lineTo(x, y - 4); g.stroke(); g.beginPath(); g.moveTo(x, y - 21); g.lineTo(x - 13, y - 3); g.lineTo(x + 13, y - 3); g.fill(); } }
    // seuraava pysäkki ja kolme sitä seuraavaa
    const e = seur(), y0 = YLA + kh; g.textAlign = 'left'; g.fillStyle = '#143b57'; g.fillRect(0, y0, W_, 100); g.fillStyle = '#fff'; mahd(g, W.stopObj[e].n, 700, 48, W_ - 32); g.fillText(W.stopObj[e].n, 16, y0 + 32); F(g, 700, 36); g.fillStyle = KULTA; g.fillText(met(W.stopObj[e].s - P.s), 16, y0 + 76); { const v = q.ero, T = Math.abs(v) < 45 ? 'Ajallaan' : Math.max(1, Math.round(Math.abs(v) / 60)) + (v > 0 ? ' min myöhässä' : ' min etuajassa'); g.textAlign = 'right'; g.fillStyle = v > 45 ? '#ff9b8f' : '#74e8a6'; mahd(g, T, 700, 34, 330); g.fillText(T, W_ - 16, y0 + 76); }
    const y1 = y0 + 100, rk = 50, L = []; for (let i = e + 1; i <= P.b && L.length < 3; i++) L.push(i); g.strokeStyle = '#38b6ff'; g.lineWidth = 7; g.beginPath(); if (L.length) { g.moveTo(30, y1); g.lineTo(30, y1 + (L.length - .5) * rk); g.stroke(); }
    L.forEach((i, k) => { const y = y1 + (k + .5) * rk + 1, m = met(W.stopObj[i].s - P.s); g.fillStyle = '#0a1f2e'; g.lineWidth = 5; g.beginPath(); g.arc(30, y, 9, 0, 7); g.fill(); g.stroke(); g.textAlign = 'right'; F(g, 600, 30); g.fillStyle = '#b9d6e8'; g.fillText(m, W_ - 16, y + 1); const w = W_ - 88 - g.measureText(m).width; g.textAlign = 'left'; g.fillStyle = '#fff'; mahd(g, W.stopObj[i].n, 600, 36, w); g.fillText(W.stopObj[i].n, 54, y + 1); });
    g.textAlign = 'left'; if (!L.length) { g.fillStyle = '#b9d6e8'; F(g, 600, 36); g.fillText('Päätepysäkki', 16, y1 + 27); }
    const t2 = q.stop ? 'STOP, joku jää pois' : q.hal || q.etuus || q.mat + ' matkustajaa', y2 = y1 + 3 * rk; g.fillStyle = q.stop ? '#a31c14' : '#0f2c40'; g.fillRect(0, y2, W_, ALA - y2); g.fillStyle = q.stop ? '#fff' : q.hal ? '#ffd04a' : q.etuus ? '#74e8a6' : '#d8e2ea'; mahd(g, t2, 700, 34, W_ - 32); g.fillText(t2, 16, (y2 + ALA) / 2 + 1);
  }
  function luettelo(g, W, P, klo) {
    kohta = raja(kohta); koht = raja(koht); const e = seur(); g.save(); g.beginPath(); g.rect(0, YLA, W_, ALA - YLA); g.clip(); g.textBaseline = 'middle';
    for (let i = P.a; i <= P.b; i++) { const y = YLA + (i - P.a) * RIVI - kohta; if (y > ALA || y < YLA - RIVI) continue; const ohi = i < e, m = y + RIVI / 2; if (i === e) { g.fillStyle = '#1d4a68'; g.fillRect(0, y, W_ - NW, RIVI); } g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(56, y + RIVI - 1, W_ - NW - 56, 1);
      g.lineWidth = 8; g.strokeStyle = ohi ? '#46606f' : '#38b6ff'; g.beginPath(); g.moveTo(32, i === P.a ? m : y); g.lineTo(32, i === P.b ? m : y + RIVI); g.stroke(); g.fillStyle = i === e ? KULTA : ohi ? '#46606f' : '#fff'; g.beginPath(); g.arc(32, m, i === e ? 13 : 10, 0, 7); g.fill();
      const k = klo(P.klo0 + (P.ajat[i] || 0)); g.textAlign = 'right'; F(g, 600, 32); g.fillStyle = ohi ? '#7f95a2' : '#b9d6e8'; g.fillText(k, W_ - NW - 12, m + 1); g.textAlign = 'left'; g.fillStyle = ohi ? '#93a7b3' : '#fff'; const w = W_ - 62 - NW - 12 - 88; mahd(g, W.stopObj[i].n, i === e ? 700 : 600, 37, w); g.fillText(lyh(g, W.stopObj[i].n, w), 62, m + 1); }
    // kelausnuolet ja vierityspalkki
    g.fillStyle = '#061520'; g.fillRect(W_ - NW, YLA, NW, ALA - YLA); const kk = (YLA + ALA) / 2; for (const s of [-1, 1]) { const on = s < 0 ? kohta > 1 : kohta < yl() - 1, x = W_ - NW + 14, y = s < 0 ? YLA + 8 : kk + 4, h = kk - YLA - 12, m = x + 26, v = y + h / 2; g.globalAlpha = on ? 1 : .35; g.fillStyle = '#1d4a68'; g.beginPath(); g.roundRect ? g.roundRect(x, y, 52, h, 12) : g.rect(x, y, 52, h); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(m, v + s * 15); g.lineTo(m - 18, v - s * 11); g.lineTo(m + 18, v - s * 11); g.fill(); g.globalAlpha = 1; }
    if (yl()) { const h = ALA - YLA, p = h * h / (h + yl()); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(W_ - NW + 3, YLA + (h - p) * kohta / yl(), 6, p); } g.restore();
  }
  return { piirra, kelaa, vaihda: () => auki(!lista), tila: () => ({ lista, kohta, koht, ylaraja: q ? yl() : 0 }) };
}
