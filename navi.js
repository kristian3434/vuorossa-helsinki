// Bussin kuljettajan navigaattori: tumma kartta koko ruudulla, sen päällä linja ja pysäkit alhaalta ylös, aikatauluero vaunujen janalla ja siniset painikkeet. Ei valmistajan merkkejä.
const F = (g, w, k) => { g.font = `${w} ${k}px Barlow, Arial`; }, mahd = (g, t, w, k, lev) => { do F(g, w, k); while (g.measureText(t).width > lev && --k > 15); return k; };
const lyh = (g, t, lev) => { if (g.measureText(t).width <= lev) return t; while (t.length > 3 && g.measureText(t + '…').width > lev) t = t.slice(0, -1); return t.trimEnd() + '…'; };
const RIVI = 56, NW = 24, YLA = 104, ALA = 352, NAP = 408, SIN = '#1b57d6', SIN2 = '#1676cf', PUNA = '#e5173f', ZOOM = [['auto', 0], ['lähi', 1.15], ['kauko', .34]];
// näytön värit: yö ja päivä
const TUMMA = { k: '#3a4247', tie: '#3f93ab', rei: '#f4e65c', p: '126,136,150', t: '#ffffff', h: '#dfe5ea', ohi: '#8f989f', y: 'rgba(70,80,86,.72)', al: '#59636d', jana: '#aab4bc', lista: '#4a535b', ero: '#ff4a68', ok: '#8df0b4' };
const VAALEA = { k: '#dfe6e6', tie: '#86bccb', rei: '#e0a800', p: '236,241,245', t: '#16232c', h: '#3a4b57', ohi: '#8b979f', y: 'rgba(246,249,250,.86)', al: '#c9d2d9', jana: '#70808b', lista: '#e9eef1', ero: '#c8102e', ok: '#0c7a42' };
export function teeNavi(n) {
  const c = n.c, W_ = n.w, H_ = n.h; let q = null, lista = false, kohta = 0, koht = 0, veto = null, raf = 0, koko = false, zi = 0, C = TUMMA, zo = .6;
  const seur = () => { const { P } = q.nv; return Math.min(P.b, P.palveltu === P.i && !P.ovi ? P.i + 1 : P.i); };
  const yl = () => Math.max(0, (q.nv.P.b - q.nv.P.a + 1) * RIVI - (ALA - YLA)), raja = v => Math.max(0, Math.min(yl(), v));
  let lepo = 0; const laaja = () => lista === 2;
  const auki = v => { if (!q) return; if (v && !lista) kohta = koht = raja((seur() - q.nv.P.a) * RIVI); lista = +v; lepo = performance.now(); if (v) koko = false; piirra(q); };
  // painikkeet: [x, y, leveys, korkeus, kuvake, toiminto, valittuna]
  const paina = i => document.getElementById(i)?.click();
  const napit = () => [[430, 22, 70, 68, 'lista', () => auki(laaja() ? 0 : 2), laaja()], [724, 22, 64, 68, 'koko', () => { koko = !koko; lista = false; piirra(q); }, koko], [14, 418, 68, 70, 'valikko', () => paina('btauko')],
    [508, 418, 68, 70, 'sulje', () => { if (lista || koko) { lista = koko = false; } else koko = true; piirra(q); }], [580, 418, 68, 70, 'eikyytiin', () => paina('blai')], [652, 418, 68, 70, 'zoomi', () => { zi = (zi + 1) % 3; if (lista) auki(false); piirra(q); }, zi > 0], [724, 418, 68, 70, 'valo', () => { C = C === TUMMA ? VAALEA : TUMMA; piirra(q); }, C === VAALEA]];
  const osuma = (x, y) => napit().find(([a, b, w, h]) => x >= a - 4 && x <= a + w + 4 && y >= b - 10 && y <= b + h + 12);
  const kelaa = d => { if (!q) return; if (!lista) auki(1); lepo = performance.now(); koht = raja(Math.round(koht / RIVI) * RIVI + d * RIVI * 3); liu(); };
  function liu() { if (raf) return; const f = () => { raf = 0; kohta += (koht - kohta) * .3; if (Math.abs(koht - kohta) < .6) kohta = koht; piirra(q); if (kohta !== koht && lista) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  // ---- kosketus ja hiiri: ruudun piste lasketaan takaisin näytön omiin koordinaatteihin ----
  const piste = e => { const m = n.e; if (!m) return null; const X = e.clientX, Y = e.clientY, a = m[0] - X * m[3], b = m[4] - X * m[7], u = X * m[15] - m[12], d = m[1] - Y * m[3], f = m[5] - Y * m[7], v = Y * m[15] - m[13], D = a * f - b * d; return Math.abs(D) < 1e-9 ? null : [(u * f - b * v) / D, (a * v - u * d) / D]; };
  c.style.pointerEvents = 'auto'; c.style.touchAction = 'none'; c.style.cursor = 'pointer';
  c.addEventListener('pointerdown', e => { const p = piste(e); if (!p || !q) return; e.preventDefault(); e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch { } veto = { y: p[1], k: kohta, x: p[0], y0: p[1], liik: 0 }; });
  c.addEventListener('pointermove', e => { if (!veto) return; const p = piste(e); if (!p) return; veto.liik = Math.max(veto.liik, Math.abs(p[1] - veto.y0)); if (veto.liik <= 8 || veto.y0 >= ALA || veto.y0 < YLA) return; if (!lista) { if (koko || veto.x > 430) return; auki(1); veto.k = kohta; veto.y0 = p[1]; } const ny = performance.now(), dt = Math.max(1, ny - (veto.t || ny - 16)); veto.v = (veto.v || 0) * .6 + .4 * (p[1] - (veto.py ?? p[1])) / dt; veto.py = p[1]; veto.t = ny; lepo = ny; kohta = koht = raja(veto.k + p[1] - veto.y0); piirra(q); });
  c.addEventListener('pointerup', () => { const v = veto; veto = null; if (!v) return; if (lista && v.liik >= 14 && Math.abs(v.v || 0) > .15 && performance.now() - v.t < 90) { koht = raja(kohta + v.v * 260); liu(); } if (v.liik < 14) { const o = osuma(v.x, v.y0); if (o) o[5](); else if (lista === 1 && v.y0 > YLA && v.y0 < ALA) auki(0); else if (!lista && !koko && v.x < 430 && v.y0 > YLA && v.y0 < ALA) auki(1); } document.getElementById('kangas')?.focus?.(); });
  c.addEventListener('pointercancel', () => { veto = null; });
  c.addEventListener('wheel', e => { if (!q) return; e.preventDefault(); if (!lista) auki(1); lepo = performance.now(); koht = raja(koht - Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode ? 30 : 1)))); liu(); }, { passive: false });
  // ---- piirto ----
  const laatikko = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); }, kaks = t => String(t).replace('.', ':'), aika = (P, klo, i) => kaks(klo(P.klo0 + (P.ajat[i] || 0)));
  const KUV = { // valkoiset kuvakkeet, keskipiste 0,0 ja säde noin 20
    lista(g) { for (const y of [-12, 0, 12]) { g.fillRect(-21, y - 3, 6, 6); g.fillRect(-10, y - 3, 31, 6); } },
    koko(g) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(a * 21, b * 21); g.lineTo(a * 8, b * 21); g.lineTo(a * 21, b * 8); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(a * 17, b * 17); g.lineTo(a * 8, b * 8); g.stroke(); } },
    valikko(g) { for (const x of [-20, -5.5, 9]) for (const y of [-20, -5.5, 9]) g.fillRect(x, y, 11, 11); },
    sulje(g) { g.lineWidth = 6; g.beginPath(); g.moveTo(-14, -14); g.lineTo(14, 14); g.moveTo(14, -14); g.lineTo(-14, 14); g.stroke(); },
    eikyytiin(g) { g.beginPath(); g.arc(0, -12, 5, 0, 7); g.fill(); laatikko(g, -6, -6, 12, 14, 3); g.fillRect(-5, 6, 4, 13); g.fillRect(1, 6, 4, 13); g.lineWidth = 3.5; g.beginPath(); g.moveTo(5, -3); g.lineTo(12, -13); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.moveTo(-17, -17); g.lineTo(17, 17); g.stroke(); },
    zoomi(g) { g.lineWidth = 5; g.beginPath(); g.arc(-4, -4, 14, 0, 7); g.moveTo(7, 7); g.lineTo(20, 20); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(-11, -4); g.lineTo(3, -4); if (ZOOM[zi][0] !== 'kauko') { g.moveTo(-4, -11); g.lineTo(-4, 3); } g.stroke(); },
    valo(g) { g.fillStyle = '#eef3f8'; laatikko(g, -25, -25, 50, 50, 7); g.fillStyle = g.strokeStyle = SIN2; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 10, -Math.PI / 2, Math.PI / 2); g.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.arc(Math.cos(a) * 18, Math.sin(a) * 18, 2.4, 0, 7); g.fill(); } } };
  const nappi = (g, [x, y, w, h, k, , on]) => { g.fillStyle = on ? '#4b93ff' : y > 300 ? SIN2 : SIN; laatikko(g, x, y, w, h, 7); g.save(); g.translate(x + w / 2, y + h / 2); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'butt'; KUV[k](g); g.restore(); };
  const vaunu = (g, x, y, c, t) => { g.fillStyle = c; laatikko(g, x - 35, y - 19, 70, 31, 5); for (const u of [-21, 15, 25]) { g.beginPath(); g.arc(x + u, y + 12, 6, 0, 7); g.fill(); } if (t) { g.fillStyle = '#fff'; g.textAlign = 'center'; F(g, 700, 29); g.fillText(t, x, y - 2); } };
  const karki = (g, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -17); g.lineTo(15, 14); g.lineTo(0, 7); g.lineTo(-15, 14); g.closePath(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#1b4fc4'; g.fill(); g.restore(); };
  function piirra(q_) {
    q = q_; const g = n.g, { W, P, klo, katu } = q.nv, e = seur(); g.save(); g.textBaseline = 'middle'; if (lista === 1 && !veto && !raf && performance.now() - lepo > 15000) lista = 0; /* palaa itse seuraamaan matkaa */ if (laaja()) { g.fillStyle = C.lista; g.fillRect(0, 0, W_, H_); luettelo(g, W, P, W_); } else { kartta(g, W, P); if (lista) { pohja(g, .78); luettelo(g, W, P, 430); } else if (!koko) { pohja(g, .62); pysakit(g, W, P, klo, e); } }
    // ylhäällä linja, määränpää, katu ja perilletuloaika
    const pe = W.stopObj[P.b].n, ka = katu(P.s) || ''; g.fillStyle = C.y; laatikko(g, 12, 14, 408, 84, 6); g.fillStyle = q.vari || SIN; laatikko(g, 20, 18, 74, 50, 6); g.fillStyle = '#fff'; g.textAlign = 'center'; mahd(g, q.linja, 700, 38, 64); g.fillText(q.linja, 57, 45); g.fillStyle = C.t; F(g, 600, 27); g.fillText(aika(P, klo, P.b), 57, 84);
    g.textAlign = 'left'; mahd(g, pe, 700, 37, 306); g.fillText(lyh(g, pe, 306), 106, 39); if (ka) { mahd(g, ka, 500, 31, 306); g.fillText(lyh(g, ka, 306), 106, 76); }
    // ajosuunta samaan riviin painikkeiden kanssa
    g.fillStyle = SIN; laatikko(g, 652, 22, 64, 68, 7); g.fillStyle = '#fff'; g.textAlign = 'center'; F(g, 700, 58); g.fillText((q.vai || 'D')[0], 684, 59);
    // aikatauluero: oma vaunu janalla, vasemmalla myöhässä ja oikealla etuajassa
    const v = q.ero, m = Math.abs(v) < 45 ? 0 : Math.max(1, Math.round(Math.abs(v) / 60)) * Math.sign(v), y = 378; g.fillStyle = q.stop ? '#b3142f' : C.al; g.fillRect(0, ALA, W_, H_ - ALA); if (q.stop) { g.fillStyle = C.al; g.fillRect(0, NAP, W_, H_ - NAP); }
    if (q.stop || q.hal || q.etuus) { const t = q.stop ? 'STOP, joku jää pois' : q.hal || q.etuus; g.textAlign = 'center'; g.fillStyle = q.stop ? '#fff' : q.hal ? C === TUMMA ? '#ffe06a' : '#7a4b00' : C.ok; mahd(g, t, 700, 35, W_ - 40); g.fillText(t, W_ / 2, y + 1); }
    else { const xm = 400, x = Math.max(190, Math.min(610, xm - m * 26)); g.strokeStyle = C.jana; g.lineWidth = 3; g.beginPath(); g.moveTo(96, y + 18); g.lineTo(704, y + 18); g.stroke(); g.fillStyle = C.jana; for (let i = -8; i <= 8; i++) g.fillRect(xm + i * 26 - 1, y + 10, i ? 2 : 4, 16); vaunu(g, 50, y, '#f1efe8'); vaunu(g, 750, y, '#f1efe8'); vaunu(g, x, y, m > 0 ? PUNA : '#168a4c', m ? Math.abs(m) : '0');
      const T = m ? m > 0 ? 'myöhässä' : 'etuajassa' : 'ajallaan'; g.textAlign = x < 420 ? 'left' : 'right'; g.fillStyle = C.t; F(g, 600, 27); g.fillText(T, x + (x < 420 ? 48 : -48), y - 6); }
    // alhaalla päivä, kello ja matkustajat
    const S = Math.floor(P.klo0 + P.t), sek = String((S % 60 + 60) % 60).padStart(2, '0'), D = new Date(); g.textAlign = 'left'; g.fillStyle = C.h; F(g, 500, 28); g.fillText(D.getDate() + '.' + (D.getMonth() + 1) + '.', 96, 434); g.fillStyle = C.t; F(g, 700, 38); g.fillText(kaks(klo(P.klo0 + P.t)) + ':' + sek, 96, 469);
    g.textAlign = 'right'; g.fillStyle = C.t; F(g, 700, 38); g.fillText(q.mat, 490, 434); g.fillStyle = C.h; F(g, 500, 26); g.fillText(q.mat === 1 ? 'matkustaja' : 'matkustajaa', 490, 469);
    for (const b of napit()) nappi(g, b); g.restore();
  }
  function kartta(g, W, P) {
    const { kartta: ka, reitti } = q.nv, xm = koko ? W_ / 2 : 566, ym = koko ? 300 : 292; zo += ((ZOOM[zi][1] || Math.max(.5, .95 - (q.v || 0) * .008)) - zo) * .12; if (ZOOM[zi][1]) zo = ZOOM[zi][1]; const z = zo;
    g.save(); g.beginPath(); g.rect(0, 0, W_, ALA); g.clip(); g.fillStyle = C.k; g.fillRect(0, 0, W_, ALA); g.save(); g.translate(xm, ym); g.scale(z, z); g.rotate(P.th); g.translate(-P.x, -P.z); g.lineCap = g.lineJoin = 'round'; if (ka) { g.strokeStyle = C.tie; g.lineWidth = Math.max(10, 9 / z); g.stroke(ka); } if (reitti) { g.strokeStyle = C.rei; g.lineWidth = Math.max(4.5, 6 / z); g.stroke(reitti); }
    const R_ = 520 / z, rr = Math.max(6, 7 / z), e = seur(); for (let i = P.a; i <= P.b; i++) { const s = W.stopObj[i]; if (Math.abs(s.kx - P.x) + Math.abs(s.kz - P.z) > R_ * 1.5) continue; g.beginPath(); g.arc(s.kx, s.kz, i === e ? rr * 1.7 : rr, 0, 7); g.fillStyle = i === e ? PUNA : '#fff'; g.fill(); g.lineWidth = rr * .35; g.strokeStyle = i === e ? '#fff' : '#22313a'; g.stroke(); } g.restore();
    karki(g, xm, ym, 1.15); g.restore();
  }
  function pohja(g, a) { const q0 = g.createLinearGradient(0, 0, 470, 0); q0.addColorStop(0, `rgba(${C.p},${a})`); q0.addColorStop(.72, `rgba(${C.p},${a - .1})`); q0.addColorStop(1, `rgba(${C.p},0)`); g.fillStyle = q0; g.fillRect(0, 0, 470, ALA); }
  // seuraava pysäkki alimpana ja neljä sitä seuraavaa sen yläpuolella
  function pysakit(g, W, P, klo, e) {
    const my = q.ero > 45, X = 78, h = 53, L = []; for (let i = e; i <= P.b && L.length < 4; i++) L.push(i); const yy = k => 302 - (k ? 10 : 0) - k * h; g.strokeStyle = C === TUMMA ? '#20282d' : '#5d6c76'; g.lineWidth = 3; g.beginPath(); g.moveTo(46, ALA); g.lineTo(46, L[L.length - 1] < P.b ? 104 : yy(L.length - 1)); g.stroke();
    L.forEach((i, k) => { const y = yy(k); if (k) { g.fillStyle = C === TUMMA ? '#20282d' : '#5d6c76'; g.beginPath(); g.arc(46, y, 8, 0, 7); g.fill(); } else karki(g, 46, y, .95); const a = aika(P, klo, i) + (my && !k ? ' !' : ''), nm = W.stopObj[i].n; F(g, k ? 600 : 700, 31); const la = 78; g.fillStyle = k ? C.t : my ? C.ero : C.t; g.textAlign = 'left'; g.fillText(a, 418 - la, y + 1); F(g, k ? 500 : 700, k ? 32 : 35); g.fillText(lyh(g, nm, 418 - la - X - 10), X, y + 1); if (!k) { F(g, 600, 27); g.fillStyle = C.t; g.fillText(q.nv.met(W.stopObj[i].s - P.s), X, y + 33); } });
  }
  function luettelo(g, W, P, LE) {
    const { klo } = q.nv; kohta = raja(kohta); koht = raja(koht); const e = seur(); g.save(); g.beginPath(); g.rect(0, YLA, LE, ALA - YLA); g.clip(); g.textBaseline = 'middle'; const vi = C === TUMMA ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)', li = C === TUMMA ? '#20282d' : '#5d6c76';
    for (let i = P.a; i <= P.b; i++) { const y = ALA - (i - P.a + 1) * RIVI + kohta; if (y > ALA || y < YLA - RIVI) continue; const ohi = i < e, m = y + RIVI / 2, my = i === e && q.ero > 45; if (i === e) { g.fillStyle = vi; g.fillRect(0, y, LE - NW, RIVI); } g.fillStyle = vi; g.fillRect(70, y + RIVI - 1, LE - NW - 70, 1);
      g.lineWidth = 3; g.strokeStyle = li; g.beginPath(); g.moveTo(40, i === P.b ? m : y); g.lineTo(40, i === P.a ? m : y + RIVI); g.stroke(); if (i === e) karki(g, 40, m, .95); else { g.fillStyle = ohi ? C.ohi : li; g.beginPath(); g.arc(40, m, 9, 0, 7); g.fill(); }
      g.textAlign = 'right'; F(g, 600, LE < W_ ? 31 : 34); g.fillStyle = my ? C.ero : ohi ? C.ohi : C.t; g.fillText(aika(P, klo, i), LE - NW - 12, m + 1); g.textAlign = 'left'; const w = LE - 76 - NW - 12 - 92; LE < W_ ? F(g, i === e ? 700 : 500, 32) : mahd(g, W.stopObj[i].n, i === e ? 700 : 500, 38, w); g.fillText(lyh(g, W.stopObj[i].n, w), 76, m + 1); }
    if (yl()) { const h = ALA - YLA, p = h * h / (h + yl()); g.fillStyle = vi; g.fillRect(LE - 13, YLA, 7, h); g.fillStyle = C.h; g.fillRect(LE - 13, ALA - p - (h - p) * kohta / yl(), 7, p); } g.restore();
  }
  return { piirra, kelaa, vaihda: () => auki(lista ? 0 : 2), nappi: i => napit()[i][5](), tila: () => ({ lista, koko, zi, kohta, koht, ylaraja: q ? yl() : 0 }) };
}
