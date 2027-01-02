// Museovaunun ajoääni: suoraan hammastetun vaihteen ulina seuraa pyörimisnopeutta (67 hammasta, pyörä 80 cm), päälle moottorin murina ja korin jytinä
export function teeVanhaAani(c, ulos) {
  const g = c.createGain(), lp = c.createBiquadFilter(); g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 900; g.connect(lp).connect(ulos);
  const os = (t, a) => { const o = c.createOscillator(), q = c.createGain(); o.type = t; o.frequency.value = 20; q.gain.value = a; o.connect(q).connect(g); o.start(); return { f: o.frequency, g: q.gain }; };
  const ham = os('triangle', 0), ham2 = os('sine', 0), ham3 = os('triangle', 0), moot = os('sawtooth', 0);
  const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let e = 0; for (let i = 0; i < d.length; i++) { e = e * .97 + (Math.random() * 2 - 1) * .03; d[i] = e * 6; } for (let i = 0; i < 2000; i++) d[i] = d[i] * i / 2000 + d[d.length - 2000 + i] * (1 - i / 2000); n.buffer = b; n.loop = true; n.loopEnd = (d.length - 2000) / c.sampleRate; const nb = c.createBiquadFilter(), ng = c.createGain(); nb.type = 'bandpass'; nb.frequency.value = 130; nb.Q.value = .8; ng.gain.value = 0; n.connect(nb).connect(ng).connect(ulos); n.start();
  return { paivita(q, on, v) {
    const T = c.currentTime, s = (p, x, t = .08) => p.setTargetAtTime(x, T, t), a = q.vanha ? on : 0, h = 26.7 * v, k = Math.min(1, (q.virta || 0) / 90), l = Math.min(1, v / 1.5);
    s(g.gain, a * (q.sisalla ? .95 : .75), .12); s(lp.frequency, q.sisalla ? 850 : 1700, .2); s(ham.f, Math.max(20, h)); s(ham2.f, Math.max(20, h * 2.01)); s(ham3.f, Math.max(20, h * .995 + 3)); s(moot.f, Math.max(20, h / 4.5 + 12)); // kaksi vaihdetta käy hieman eri tahtiin
    s(ham.g, l * (.035 + .075 * k + Math.min(.05, v * .005))); s(ham2.g, l * (.01 + .03 * k)); s(ham3.g, l * (.025 + .05 * k)); s(moot.g, .035 * k); s(nb.frequency, 90 + v * 16); s(ng.gain, a * Math.min(.5, v * .055) * (q.sisalla ? 1 : .7), .12);
  } };
}
