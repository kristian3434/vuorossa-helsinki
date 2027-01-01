// Bussin kuljettajan navigaattori, oma vaakamallinen laite: vasemmalla seuraavat pysäkit aikoineen, oikealla kartta ajosuuntaan, alla aikatauluero ja viisi nappia
const F = (g, w, k) => { g.font = `${w} ${k}px Barlow, Arial`; }, mahd = (g, t, w, k, lev) => { do F(g, w, k); while (g.measureText(t).width > lev && --k > 15); return k; };
const lyh = (g, t, lev) => { if (g.measureText(t).width <= lev) return t; while (t.length > 3 && g.measureText(t + '…').width > lev) t = t.slice(0, -1); return t.trimEnd() + '…'; };
const RIVI = 58, NW = 24, YLA = 78, ALA = 366, NAP = 430, KULTA = '#ffc61e', ZOOM = [['auto', 0], ['lähi', 1.15], ['kauko', .34]];
// näytön värit: tumma ja vaalea
const TUMMA = { p: '#101d27', y: '#0a141c', o: '#1b2f3d', t: '#ffffff', h: '#a9c0cd', k: '#172833', tie: '#516a79', rei: '#35b2ff', vi: 'rgba(255,255,255,.1)', n: '#223a4a', pun: '#ff8d80', vih: '#6fe3a3', ohi: '#6e8592', li: '#35b2ff' };
const VAALEA = { p: '#eef3f6', y: '#dbe5eb', o: '#cfe4f2', t: '#0f2230', h: '#47606f', k: '#d9e3e9', tie: '#ffffff', rei: '#0b78c8', vi: 'rgba(0,0,0,.1)', n: '#c3d2dc', pun: '#c0261a', vih: '#0d7a45', ohi: '#8a9ba6', li: '#0b78c8' };
export function teeNavi(n) {
  const c = n.c, W_ = n.w, H_ = n.h; let q = null, lista = false, kohta = 0, koht = 0, veto = null, raf = 0, koko = false, zi = 0, C = TUMMA, zo = .6;
  const seur = () => { const { P } = q.nv; return Math.min(P.b, P.palveltu === P.i && !P.ovi ? P.i + 1 : P.i); };
  const yl = () => Math.max(0, (q.nv.P.b - q.nv.P.a + 1) * RIVI - (ALA - YLA)), raja = v => Math.max(0, Math.min(yl(), v));
  const auki = v => { if (!q) return; if (v && !lista) kohta = koht = raja((seur() - q.nv.P.a - 1) * RIVI); lista = v; if (v) koko = false; piirra(q); };
  // alareunan napit: nimi, onko valittuna, mitä tapahtuu
  const napit = () => [[koko ? 'Jaettu' : 'Iso kartta', koko, () => { koko = !koko; lista = false; piirra(q); }], ['Pysäkit', lista, () => auki(!lista)], ['Zoomi ' + ZOOM[zi][0], false, () => { zi = (zi + 1) % 3; if (lista) auki(false); piirra(q); }], [C === TUMMA ? 'Vaalea' : 'Tumma', false, () => { C = C === TUMMA ? VAALEA : TUMMA; piirra(q); }], ['Kuulutus', false, () => document.getElementById('blai')?.click()]], NL = W_ / 5;
  const kelaa = d => { if (!q) return; if (!lista) auki(true); koht = raja(Math.round(koht / RIVI) * RIVI + d * RIVI * 3); liu(); };
  function liu() { if (raf) return; const f = () => { raf = 0; kohta += (koht - kohta) * .3; if (Math.abs(koht - kohta) < .6) kohta = koht; piirra(q); if (kohta !== koht && lista) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  // ---- kosketus ja hiiri: ruudun piste lasketaan takaisin näytön omiin koordinaatteihin ----
  const piste = e => { const m = n.e; if (!m) return null; const X = e.clientX, Y = e.clientY, a = m[0] - X * m[3], b = m[4] - X * m[7], u = X * m[15] - m[12], d = m[1] - Y * m[3], f = m[5] - Y * m[7], v = Y * m[15] - m[13], D = a * f - b * d; return Math.abs(D) < 1e-9 ? null : [(u * f - b * v) / D, (a * v - u * d) / D]; };
  c.style.pointerEvents = 'auto'; c.style.touchAction = 'none'; c.style.cursor = 'pointer';
  c.addEventListener('pointerdown', e => { const p = piste(e); if (!p || !q) return; e.preventDefault(); e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch { } veto = { y: p[1], k: kohta, x: p[0], y0: p[1], liik: 0 }; });
  c.addEventListener('pointermove', e => { if (!veto) return; const p = piste(e); if (!p) return; veto.liik = Math.max(veto.liik, Math.abs(p[1] - veto.y0)); if (veto.liik <= 8 || veto.y0 >= ALA || veto.y0 < YLA) return; if (!lista) { if (koko || veto.x > 396) return; auki(true); veto.k = kohta; veto.y0 = p[1]; } const ny = performance.now(), dt = Math.max(1, ny - (veto.t || ny - 16)); veto.v = (veto.v || 0) * .6 + .4 * ((veto.py ?? p[1]) - p[1]) / dt; veto.py = p[1]; veto.t = ny; kohta = koht = raja(veto.k + veto.y0 - p[1]); piirra(q); });
  c.addEventListener('pointerup', () => { const v = veto; veto = null; if (!v) return; if (lista && v.liik >= 14 && Math.abs(v.v || 0) > .15 && performance.now() - v.t < 90) { koht = raja(kohta + v.v * 260); liu(); } if (v.liik < 14) { if (v.y0 >= NAP - 4) napit()[Math.max(0, Math.min(4, v.x / NL | 0))][2](); else if (!lista && !koko && v.x < 396 && v.y0 > YLA && v.y0 < ALA) auki(true); } document.getElementById('kangas')?.focus?.(); });
  c.addEventListener('pointercancel', () => { veto = null; });
  c.addEventListener('wheel', e => { if (!q) return; e.preventDefault(); if (!lista) auki(true); koht = raja(koht + Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode ? 30 : 1)))); liu(); }, { passive: false });
  // ---- piirto ----
  const laatikko = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); }, aika = (P, klo, i) => klo(P.klo0 + (P.ajat[i] || 0));
  function piirra(q_) {
    q = q_; const g = n.g, { W, P, klo, katu } = q.nv, e = seur(); g.save(); g.textBaseline = 'middle'; g.fillStyle = C.p; g.fillRect(0, 0, W_, H_);
    if (lista) luettelo(g, W, P, klo); else { kartta(g, W, P, koko ? 0 : 396); if (!koko) tulevat(g, W, P, klo, e); }
    // yläpalkki: linja, määränpää ja katu, kello ja päivä
    g.fillStyle = C.y; g.fillRect(0, 0, W_, YLA); g.fillStyle = q.vari || '#007ac9'; laatikko(g, 12, 11, 92, 56, 14); g.fillStyle = '#fff'; g.textAlign = 'center'; mahd(g, q.linja, 700, 44, 80); g.fillText(q.linja, 58, 41);
    const S = Math.floor(P.klo0 + P.t), sek = String((S % 60 + 60) % 60).padStart(2, '0'), D = new Date(); g.textAlign = 'right'; g.fillStyle = C.t; F(g, 700, 40); g.fillText(klo(P.klo0 + P.t) + '.' + sek, W_ - 16, 30); g.fillStyle = C.h; F(g, 600, 25); g.fillText(D.getDate() + '.' + (D.getMonth() + 1) + '.', W_ - 16, 60);
    g.textAlign = 'left'; g.fillStyle = C.t; const pe = W.stopObj[P.b].n; mahd(g, pe, 700, 38, 400); g.fillText(pe, 120, 30); const ka = katu(P.s); if (ka) { g.fillStyle = C.h; mahd(g, ka, 600, 26, 400); g.fillText(ka, 120, 60); }
    // aikatauluero: bussi asteikolla, vasemmalla myöhässä ja oikealla etuajassa
    const v = q.ero, m = Math.abs(v) < 45 ? 0 : Math.max(1, Math.round(Math.abs(v) / 60)) * Math.sign(v), va = m > 0 ? C.pun : C.vih, y = (ALA + NAP) / 2; g.fillStyle = q.stop ? '#a31c14' : C.y; g.fillRect(0, ALA, W_, NAP - ALA);
    if (q.stop || q.hal || q.etuus) { const t = q.stop ? 'STOP, joku jää pois' : q.hal || q.etuus; g.fillStyle = q.stop ? '#fff' : q.hal ? C === TUMMA ? '#ffd04a' : '#8a5a00' : C.vih; mahd(g, t, 700, 34, 420); g.fillText(t, 16, y + 1); }
    else { const x0 = 40, x1 = 420, xm = (x0 + x1) / 2, x = Math.max(x0 + 24, Math.min(x1 - 24, xm - m * 22)); g.strokeStyle = C.n; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(x0, y + 17); g.lineTo(x1, y + 17); g.stroke(); g.fillStyle = C.h; for (let i = -7; i <= 7; i += 1) g.fillRect(xm + i * 22 - 1, y + 13, i ? 2 : 4, 8); g.fillStyle = va; laatikko(g, x - 27, y - 24, 54, 32, 7); for (const u of [-14, 14]) { g.beginPath(); g.arc(x + u, y + 9, 7, 0, 7); g.fill(); } g.fillStyle = C === TUMMA ? '#08121a' : '#fff'; g.textAlign = 'center'; F(g, 700, 27); g.fillText(m ? Math.abs(m) : '0', x, y - 7); }
    { const T = m ? Math.abs(m) + (m > 0 ? ' min myöhässä' : ' min etuajassa') : 'Ajallaan', s2 = q.stop ? '#fff' : va; g.textAlign = 'right'; g.fillStyle = s2; F(g, 700, 31); g.fillText(T, W_ - 16, y - 13); g.fillStyle = q.stop ? '#ffe1dd' : C.h; F(g, 600, 25); g.fillText(q.mat + (q.mat === 1 ? ' matkustaja' : ' matkustajaa'), W_ - 16, y + 17); }
    // napit
    g.textAlign = 'center'; napit().forEach(([t, on], i) => { g.fillStyle = on ? '#ffc61e' : C.n; laatikko(g, i * NL + 6, NAP + 6, NL - 12, H_ - NAP - 12, 16); g.fillStyle = on ? '#10202c' : C.t; mahd(g, t, 700, 30, NL - 24); g.fillText(t, (i + .5) * NL, (NAP + H_) / 2 + 1); });
    g.restore();
  }
  function kartta(g, W, P, x0) {
    const { kartta: ka, reitti } = q.nv, w = W_ - x0, h = ALA - YLA, xm = x0 + w / 2, ym = YLA + h * .76; zo += ((ZOOM[zi][1] || Math.max(.5, .95 - (q.v || 0) * .008)) - zo) * .12; if (ZOOM[zi][1]) zo = ZOOM[zi][1]; const z = zo;
    g.save(); g.beginPath(); g.rect(x0, YLA, w, h); g.clip(); g.fillStyle = C.k; g.fillRect(x0, YLA, w, h); g.save(); g.translate(xm, ym); g.scale(z, z); g.rotate(P.th); g.translate(-P.x, -P.z); g.lineCap = g.lineJoin = 'round'; if (ka) { g.strokeStyle = C.tie; g.lineWidth = Math.max(9, 5 / z); g.stroke(ka); } if (reitti) { g.strokeStyle = C.rei; g.lineWidth = Math.max(9, 7 / z); g.stroke(reitti); }
    const R_ = 420 / z, rr = Math.max(8, 8 / z), e = seur(); for (let i = P.a; i <= P.b; i++) { const s = W.stopObj[i]; if (Math.abs(s.kx - P.x) + Math.abs(s.kz - P.z) > R_ * 1.5) continue; g.beginPath(); g.arc(s.kx, s.kz, i === e ? rr * 1.4 : rr, 0, 7); g.fillStyle = i === e ? KULTA : '#fff'; g.fill(); g.lineWidth = rr * .35; g.strokeStyle = '#0a1f2e'; g.stroke(); } g.restore();
    // oma bussi: pyöreä merkki ja kärki ajosuuntaan
    g.fillStyle = '#ffc61e'; g.strokeStyle = '#10202c'; g.lineWidth = 4; g.beginPath(); g.arc(xm, ym, 17, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#10202c'; g.beginPath(); g.moveTo(xm, ym - 11); g.lineTo(xm + 9, ym + 7); g.lineTo(xm - 9, ym + 7); g.fill();
    g.restore();
  }
  // seuraava pysäkki isona ja neljä sitä seuraavaa, kellonajat oikealla
  function tulevat(g, W, P, klo, e) {
    const w = 396, my = q.ero > 45, X = 52, h0 = 96, rk = (ALA - YLA - h0) / 4; g.fillStyle = C.p; g.fillRect(0, YLA, w, ALA - YLA); g.fillStyle = C.o; g.fillRect(0, YLA, w, h0); const L = []; for (let i = e; i <= P.b && L.length < 5; i++) L.push(i); const yy = k => k ? YLA + h0 + (k - .5) * rk : YLA + 32;
    g.strokeStyle = C.li; g.lineWidth = 6; g.lineCap = 'butt'; g.beginPath(); g.moveTo(26, yy(0)); g.lineTo(26, L[L.length - 1] < P.b ? ALA : yy(L.length - 1)); g.stroke();
    L.forEach((i, k) => { const y = yy(k); g.fillStyle = k ? C.p : KULTA; g.strokeStyle = k ? C.li : '#10202c'; g.lineWidth = 4; g.beginPath(); g.arc(26, y, k ? 8 : 12, 0, 7); g.fill(); g.stroke(); const a = aika(P, klo, i), nm = W.stopObj[i].n; g.textAlign = 'right'; F(g, k ? 600 : 700, k ? 29 : 32); g.fillStyle = my && !k ? C.pun : k ? C.h : C.t; if (k) g.fillText(a, w - 12, y + 1); const lw = w - X - 14 - (k ? g.measureText(a).width + 10 : 0); g.textAlign = 'left'; g.fillStyle = C.t; mahd(g, nm, k ? 600 : 700, k ? 32 : 40, lw); g.fillText(lyh(g, nm, lw), X, y + 1);
      if (!k) { F(g, 700, 31); g.fillStyle = C === TUMMA ? KULTA : '#0b5f9e'; g.fillText(q.nv.met(W.stopObj[i].s - P.s), X, YLA + 74); g.textAlign = 'right'; g.fillStyle = my ? C.pun : C.t; g.fillText('klo ' + a, w - 12, YLA + 74); } });
    if (L.length < 5) { g.textAlign = 'left'; g.fillStyle = C.h; F(g, 600, 28); g.fillText('Päätepysäkki', X, yy(L.length) + 1); }
  }
  function luettelo(g, W, P, klo) {
    kohta = raja(kohta); koht = raja(koht); const e = seur(); g.save(); g.beginPath(); g.rect(0, YLA, W_, ALA - YLA); g.clip(); g.textBaseline = 'middle';
    for (let i = P.a; i <= P.b; i++) { const y = YLA + (i - P.a) * RIVI - kohta; if (y > ALA || y < YLA - RIVI) continue; const ohi = i < e, m = y + RIVI / 2; if (i === e) { g.fillStyle = C.o; g.fillRect(0, y, W_ - NW, RIVI); } g.fillStyle = C.vi; g.fillRect(56, y + RIVI - 1, W_ - NW - 56, 1);
      g.lineWidth = 8; g.strokeStyle = ohi ? C.ohi : C.li; g.beginPath(); g.moveTo(32, i === P.a ? m : y); g.lineTo(32, i === P.b ? m : y + RIVI); g.stroke(); g.fillStyle = i === e ? KULTA : ohi ? C.ohi : '#fff'; g.beginPath(); g.arc(32, m, i === e ? 13 : 10, 0, 7); g.fill();
      const k = klo(P.klo0 + (P.ajat[i] || 0)); g.textAlign = 'right'; F(g, 600, 32); g.fillStyle = ohi ? C.ohi : C.h; g.fillText(k, W_ - NW - 12, m + 1); g.textAlign = 'left'; g.fillStyle = ohi ? C.ohi : C.t; const w = W_ - 62 - NW - 12 - 88; mahd(g, W.stopObj[i].n, i === e ? 700 : 600, 37, w); g.fillText(lyh(g, W.stopObj[i].n, w), 62, m + 1); }
    // vierityspalkki
    if (yl()) { const h = ALA - YLA, p = h * h / (h + yl()); g.fillStyle = C.vi; g.fillRect(W_ - 13, YLA, 7, h); g.fillStyle = C.h; g.fillRect(W_ - 13, YLA + (h - p) * kohta / yl(), 7, p); } g.restore();
  }
  return { piirra, kelaa, vaihda: () => auki(!lista), nappi: i => napit()[i][2](), tila: () => ({ lista, koko, zi, kohta, koht, ylaraja: q ? yl() : 0 }) };
}
