// Vaunun ajoääni oikeista nauhoituksista: ääni seuraa nopeutta. Lyhyet, toisiinsa kohdistetut palat luetaan
// siitä kohdasta kiihdytys- tai jarrutusnauhaa, jossa nauhoitettu vaunu kulki samaa vauhtia.
const PITUUS = .36, VALI = .18;
const AJOT = {
  metro: { seis: ['meSeis', .15, 2.9], kiihd: ['meKiihd', [[.25, 0], [2.1, 1.4], [4, 2.8], [7.1, 5.1], [9.5, 6.9], [13.5, 9.5], [17.5, 11.9], [21.5, 14], [25.5, 15.8], [27.5, 16.7]]], jarru: ['meJarru', [[22.2, .1], [20.2, 2], [18.4, 4], [16.7, 5.6], [14.2, 8], [11.2, 10.9], [8.2, 13.7], [5.2, 16], [2.2, 18.2], [.3, 19.3]]], ajo: 'meAjo', vm: 19, raja: 16.4, rajaJ: 19.2, alue: [16.4, 20], tasaa: 1, g: 1 },
  ratikka: { seis: ['raSeis', .2, 3.4], kiihd: ['raKiihd', [[.4, 0], [1.6, 1.5], [3.1, 4], [4.6, 6.5], [6.1, 9], [8.1, 10.5], [11.7, 11.5]]], jarru: ['raJarru', [[11.8, .3], [9.6, 3], [7.1, 6], [4.1, 8], [.4, 10]]], ajo: 'raAjo', vm: 11.5, raja: 10, g: 1 },
};
const kohta = (T, v) => { if (v <= T[0][1]) return T[0][0]; for (let i = 1; i < T.length; i++) if (v <= T[i][1]) { const [a, x] = T[i - 1], [b, y] = T[i]; return a + (b - a) * (v - x) / (y - x); } return T[T.length - 1][0]; };
export function teeVaunuaani(c, B, ulos) {
  const g = c.createGain(); g.gain.value = 0; g.connect(ulos); const N = 64, YL = new Float32Array(N); for (let i = 0; i < N; i++) YL[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1));
  let seur = 0, ed = null, suunta = 1, ajoP = .3, ajoS = 1, va = 0, ro = 0;
  // kohina ei summaudu kuten sävel: häivytyskäyrä korjataan sen mukaan, kuinka hyvin peräkkäiset palat vastaavat toisiaan
  const KAYRAT = Array.from({ length: 11 }, (_, k) => YL.map(h => h / Math.sqrt(h * h + (1 - h) ** 2 + 2 * k / 10 * h * (1 - h))));
  // siirretään palan alkua niin, että aallot osuvat edellisen palan jatkoksi
  const kohdista = (b, t) => { if (!ed) return t; const r = b.sampleRate, A = ed.d, D = b.getChannelData(0), a0 = Math.round((ed.t + VALI * ed.n) * ed.r), W = Math.round(r * .035), H = Math.round(r * .012), t0 = Math.round(t * r); if (a0 < 0 || a0 + W >= A.length || t0 - H < 0 || t0 + H + W >= D.length) return t;
    let paras = -1e9, p = 0; const sovi = h => { let s = 0, e = 1e-6; for (let i = 0; i < W; i += 4) { const x = D[t0 + h + i]; s += x * A[a0 + i]; e += x * x; } return s / Math.sqrt(e); }; for (let h = -H; h <= H; h += 4) { const s = sovi(h); if (s > paras) { paras = s; p = h; } } for (let h = p - 3; h <= p + 3; h++) if (t0 + h >= 0) { const s = sovi(h); if (s > paras) { paras = s; p = h; } } { let s = 0, e = 1e-9, f = 1e-9; for (let i = 0; i < W; i += 2) { const x = D[t0 + p + i], y = A[a0 + i]; s += x * y; e += x * x; f += y * y; } ro += (Math.max(0, s / Math.sqrt(e * f)) - ro) * .5; } return (t0 + p) / r; };
  return {
    solmu: g,
    paivita(tyyppi, v, a, voima) { // kutsutaan joka ruudulla
      const M = AJOT[tyyppi], n0 = c.currentTime; g.gain.setTargetAtTime(voima * M.g, n0, .12); if (voima <= 0) { seur = 0; ed = null; return; } if (seur < n0) { seur = n0 + .03; ed = null; } va += (a - va) * .12;
      while (seur < n0 + .26) {
        let n, t, rate = 1; if (va < -.12) suunta = -1; else if (va > .04) suunta = 1; const R = () => Math.random();
        if (v < .22) { const [m, x, y] = M.seis; n = m; t = x + R() * (y - x); }
        else if (M.alue && v >= (suunta < 0 ? M.rajaJ : M.raja)) { // tasainen ajo: kuljetaan nauhalla edestakaisin kohdassa, joka vastaa vauhtia
          n = M.ajo; const L = B[n].b.duration - PITUUS * 1.3 - .1, k = 2.3 + (L - 4.6) * Math.min(1, Math.max(0, (v - M.alue[0]) / (M.alue[1] - M.alue[0]))); rate = Math.min(1.16, Math.max(.95, (v / M.vm) ** .7)); ajoP += VALI * rate * ajoS; if (ajoP > k + 2.2) ajoS = -1; else if (ajoP < k - 2.2) ajoS = 1; ajoP = Math.min(L, Math.max(.05, ajoP)); t = ajoP; }
        else if (!M.alue && v >= M.raja) { n = M.ajo; const L = B[n].b.duration; ajoP += VALI; if (ajoP > L - PITUUS * 1.4 - .1) ajoP = .2 + R(); t = ajoP; rate = Math.min(1.22, Math.max(.94, (v / M.vm) ** .7)); }
        else { const [m, T] = suunta > 0 ? M.kiihd : M.jarru; n = m; t = kohta(T, v); if (Math.abs(va) < .25) t += (R() - .5) * .5; }
        const b = B[n].b; t = Math.min(Math.max(.02, t), b.duration - PITUUS * rate - .03); t = Math.max(0, kohdista(b, t)); if (n === M.ajo) ajoP = t;
        const s = c.createBufferSource(), e = c.createGain(); s.buffer = b; s.playbackRate.value = rate; e.gain.value = 0; e.gain.setValueCurveAtTime(M.tasaa ? KAYRAT[Math.round(ro * 6)] : YL, seur, PITUUS); s.connect(e).connect(g); s.start(seur, t, PITUUS * rate + .02); s.stop(seur + PITUUS + .01);
        ed = { d: b.getChannelData(0), t, n: rate, r: b.sampleRate }; seur += VALI;
      }
    } };
}

// Bussi: moottorin kierrosluku on mitattu nauhoituksesta, ja jokainen pala valitaan kohdasta, jossa oikea moottori kävi samaa kierroslukua
export const buTaajuus = rpm => rpm < 1080 ? 30 + Math.max(0, rpm - 600) / 480 * 13 : 43 + Math.min(900, rpm - 1080) / 780 * 21;
export function teeBussiaani(c, B, ulos) {
  const g = c.createGain(); g.gain.value = 0; g.connect(ulos); const N = 64, YL = new Float32Array(N); for (let i = 0; i < N; i++) YL[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1));
  const tie = c.createBufferSource(), tg = c.createGain(); tie.buffer = B.buTie.b; tie.loop = true; tie.loopStart = .1; tie.loopEnd = Math.min(tie.buffer.duration, .1 + B.buTie.l); tg.gain.value = 0; tie.connect(tg).connect(ulos); tie.start(0, .5);
  let seur = 0, ed = null, tila = '', p = .3, ka = 0, tila_ = 0;
  const kohdista = (b, t) => { if (!ed) return t; const r = b.sampleRate, A = ed.d, D = b.getChannelData(0), a0 = Math.round((ed.t + VALI * ed.n) * ed.r), W = Math.round(r * .055), H = Math.round(r * .018), t0 = Math.round(t * r); if (a0 < 0 || a0 + W >= A.length || t0 - H < 0 || t0 + H + W >= D.length) return t;
    let paras = -1e9, q = 0; const sovi = h => { let s = 0, e = 1e-6; for (let i = 0; i < W; i += 6) { const x = D[t0 + h + i]; s += x * A[a0 + i]; e += x * x; } return s / Math.sqrt(e); }; for (let h = -H; h <= H; h += 6) { const s = sovi(h); if (s > paras) { paras = s; q = h; } } for (let h = q - 5; h <= q + 5; h++) if (t0 + h >= 0) { const s = sovi(h); if (s > paras) { paras = s; q = h; } } return (t0 + q) / r; };
  const etsi = (T, f) => { // jatketaan eteenpäin niin kauan kuin kierrokset täsmäävät, muuten hypätään sopivaan kohtaan
    const j = p + VALI; for (const [t, x] of T) if (Math.abs(t - j) < .06 && Math.abs(x / f - 1) < .05) return [j, x]; let L = T.filter(([, x]) => Math.abs(x / f - 1) < .025); if (L.length < 4) L = [...T].sort((a, b) => Math.abs(a[1] - f) - Math.abs(b[1] - f)).slice(0, 8); return L[Math.random() * L.length | 0]; };
  return {
    paivita(rpm, kaasu, v, voima, sahko) {
      const n0 = c.currentTime; g.gain.setTargetAtTime(sahko ? 0 : voima, n0, .12); tg.gain.setTargetAtTime(voima * Math.min(1.15, (v / 13) ** 1.25 * (sahko ? 1.1 : .95)), n0, .15); if (voima <= 0 || sahko) { seur = 0; ed = null; return; } if (seur < n0) { seur = n0 + .03; ed = null; } ka += (kaasu - ka) * .15; const f = buTaajuus(rpm);
      while (seur < n0 + .26) {
        const uusi = f < 33.5 && ka < .3 ? 'buTyhja' : (tila === 'buLasti' ? ka > .18 : ka > .34) ? 'buLasti' : 'buRulla'; let t, x = 30; if (uusi === 'buTyhja') { t = tila === uusi ? p + VALI : .2 + Math.random() * 4; if (t > B[uusi].b.duration - .5) t = .2; } else { if (tila !== uusi) p = -9; [t, x] = etsi(B[uusi].T, f); } tila = uusi;
        const b = B[uusi].b, rate = Math.min(1.16, Math.max(.84, uusi === 'buTyhja' ? f / 30 : f / x)); t = Math.min(Math.max(.02, t), b.duration - PITUUS * rate - .03); t = Math.max(0, kohdista(b, t)); p = t;
        const s = c.createBufferSource(), e = c.createGain(), v0 = uusi === 'buLasti' ? .62 + .38 * ka : uusi === 'buTyhja' ? 1 : .85; s.buffer = b; s.playbackRate.value = rate; e.gain.value = 0; e.gain.setValueCurveAtTime(YL.map(q => q * v0), seur, PITUUS); s.connect(e).connect(g); s.start(seur, t, PITUUS * rate + .02); s.stop(seur + PITUUS + .01);
        ed = { d: b.getChannelData(0), t, n: rate, r: b.sampleRate }; seur += VALI;
      }
    } };
}
