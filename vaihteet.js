// Raitiotien vaihteet ja kiskoristeykset reitin varrelta. Etsitään kartan raiteista ennen kuin rinnakkaisia raiteita levitetään
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export function etsiVaihteet(d) {
  if (!d.ratikka || d.metro || d._va) return d._va || []; const p = d.path, R = new Map(), key = (x, y) => (Math.floor(x / 4) + 8192) * 16384 + Math.floor(y / 4) + 8192;
  for (const r of d.rails || []) for (let i = 1; i < r.length; i++) { const [ax, ay] = r[i - 1], [bx, by] = r[i], l = Math.hypot(bx - ax, by - ay); if (l < .01) continue; const n = Math.ceil(l / .5), dx = (bx - ax) / l, dy = (by - ay) / l; for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n, q = key(x, y); (R.get(q) || R.set(q, []).get(q)).push([x, y, dx, dy]); } }
  // reitti metrin välein
  const S = []; let s = 0, nx = 0; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = Math.hypot(bx - ax, by - ay); if (l < .001) continue; while (nx <= s + l) { const u = (nx - s) / l; S.push([ax + (bx - ax) * u, ay + (by - ay) * u]); nx++; } s += l; }
  const N = S.length, T = i => { const a = S[Math.max(0, i - 2)], b = S[Math.min(N - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // kullekin metrille viereisten samansuuntaisten raiteiden sivuetäisyydet (oikealle +) ja risteävät raiteet
  const A = [], X = []; for (let i = 0; i < N; i++) { const [x, y] = S[i], [tx, ty] = T(i), a = []; let xk = 0; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const q of R.get(key(x + u * 4, y + v * 4)) || []) { const ex = q[0] - x, ey = q[1] - y, f = ex * tx + ey * ty, e = ex * ty - ey * tx, c = Math.abs(q[2] * tx + q[3] * ty); if (Math.abs(f) > .6) continue; if (c > .86) { if (Math.abs(e) < 3.4) a.push(e); } else if (Math.abs(e) < .6 && c < .8) xk = Math.max(xk, 1 - c); } A.push(a.sort((m, n) => m - n)); X.push(xk); }
  const on = (i, a, b) => i >= 0 && i < N && A[i].some(e => e > a && e < b), out = [];
  for (const m of [-1, 1]) { const vali = (i, a, b) => m > 0 ? on(i, a, b) : on(i, -b, -a); let ed = -99;
    for (let i = 6; i < N - 14; i++) { // erkaneva: haara alkaa pelaajan raiteesta ja etääntyy
      if (!vali(i, .3, .75) || i - ed < 14) continue; const eteen = vali(i + 5, .7, 2.6) && (vali(i + 9, 1.3, 3.4) || vali(i + 7, 1.5, 3.4)), taakse = vali(i - 5, .7, 2.6) && (vali(i - 9, 1.3, 3.4) || vali(i - 7, 1.5, 3.4)), e0 = !vali(i - 5, .3, 3.3), t0 = !vali(i + 5, .3, 3.3);
      if (eteen && e0) { out.push({ s: i - 3, laji: 'vasta', m }); ed = i; } else if (taakse && t0) { out.push({ s: i + 3, laji: 'myota', m }); ed = i; } } }
  for (let i = 3; i < N - 3; i++) if (X[i] > .2 && X[i] >= X[i - 1] && X[i] > X[i + 1] && !out.some(o => o.laji === 'risti' && i - o.s < 7)) out.push({ s: i, laji: 'risti' });
  out.sort((a, b) => a.s - b.s); return d._va = out;
}

// ---------- vaihteet pelissä: asento, kääntö, lumi vaihteessa ja nopeus vaihteissa ja kiskoristeyksissä ----------
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), kul = a => Math.atan2(Math.sin(a), Math.cos(a));
let nuolet = null;
const nuoliM = () => nuolet ||= Object.fromEntries(['vasemmalle', 'suoraan', 'oikealle', 'liike'].map(n => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#07090b'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#f4f6f2'; const p = (x, y, r = 3.3) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (n === 'liike') for (let i = 0; i < 6; i++) p(12 + i * 8, 32); else { g.save(); g.translate(32, 32); g.rotate(n === 'vasemmalle' ? -Math.PI / 4 : n === 'oikealle' ? Math.PI / 4 : 0); for (let i = -2; i <= 3; i++) p(32 - 32, i * 8); for (const k of [-1, 1]) for (let i = 1; i < 3; i++) p(k * i * 7, -16 + i * 7); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return [n, new THREE.MeshBasicMaterial({ map: t })]; }));
const LIM = { vasta: 20, myota: 30, risti: 25 }, NIMI = { vasta: 'vaihteeseen', myota: 'vaihteeseen', risti: 'kiskoristeykseen' };
export function teeVaihteet() {
  let X = null, L = [], ed = 0, pu = null;
  const P = () => X.P(), itse = () => X.as.laite && !X.demo && (!P().robo || P().robo === 'testi');
  function rakenna(W) { // opastimet ja vaihdelaatikot kerran jokaiseen maailmaan
    if (W.vaG) return; const G = W.vaG = new THREE.Group(), [OX] = W.G.userData.o; W.G.add(G); W.vaL = []; const M = nuoliM(), laatta = [], runko = [], lumi = new THREE.MeshStandardMaterial({ color: '#dfe5ec', roughness: .9 });
    const laatikko = (w, h, d, x, y, z, th) => new THREE.BoxGeometry(w, h, d).rotateY(th).translate(x, y, z);
    for (const o of W.d._va || []) { const q = { ...W.at(o.s) }, v = { ...o, x: q.x, z: q.z, th: q.th }; W.vaL.push(v); if (o.laji === 'risti') continue;
      const y = W.yAt(q.x, q.z), P_ = (u, k) => { const a = W.at(o.s + u); return [a.x - a.dz * k, a.z + a.dx * k, a.th]; }; { const [x, z, th] = P_(o.laji === 'vasta' ? 1 : -1, 0); laatta.push(laatikko(.52, .02, .8, x, y + .012, z, th)); }
      if (o.laji !== 'vasta') continue; const oma = kul(W.at(o.s + 20).th - W.at(o.s - 2).th); v.oma = oma > .13 ? 'vasemmalle' : oma < -.13 ? 'oikealle' : 'suoraan'; const h = o.m > 0 ? 'oikealle' : 'vasemmalle'; v.muu = v.oma === 'suoraan' ? h : v.oma === h ? 'suoraan' : h;
      let paikka = null; for (const k of [2.05, 2.3, -2.05, -2.3, 2.7, -2.7, 3.2, -3.2]) { const [x, z] = P_(-3, k); if (W.cell(x, z) !== 0 || W.umpi?.(x, z) || W.talo?.(x, z) || W.raide?.(x, z) || W.esteet?.(x, z, e => Math.hypot(e[0] - x, e[1] - z) < .5 + e[2])) continue; paikka = [k, 2.25]; break; }
      const [k, h_] = paikka || [.95, 4.75], [x, z, th] = P_(-3, k), s = Math.sin(th), c = Math.cos(th); if (paikka) runko.push(new THREE.CylinderGeometry(.045, .055, h_ + .1, 10).translate(x, y + h_ / 2, z)); else runko.push(new THREE.CylinderGeometry(.018, .018, .85, 6).translate(x, y + h_ + .6, z));
      runko.push(laatikko(.44, .46, .16, x, y + h_ + .1, z, th)); const m = v.taulu = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36).rotateY(th), M.suoraan); m.position.set(x + s * .085, y + h_ + .1, z + c * .085); G.add(m);
      const g = v.kasa = new THREE.Group(); for (let i = 0; i < 9; i++) { const [a, b] = P_(i * .42 - 1.2, Math.sin(i * 2.4) * .5), e = new THREE.Mesh(new THREE.SphereGeometry(.2 + .11 * Math.abs(Math.sin(i * 3.1)), 9, 6), lumi); e.scale.y = .42; e.position.set(a, y + .02, b); e.receiveShadow = true; g.add(e); } g.visible = false; G.add(g); }
    const kok = (l, m) => { if (!l.length) return; const o = new THREE.Mesh(mergeGeometries(l), m); o.castShadow = true; o.receiveShadow = true; G.add(o); }; kok(laatta, new THREE.MeshStandardMaterial({ color: '#4b5054', roughness: .55, metalness: .6 })); kok(runko, new THREE.MeshStandardMaterial({ color: '#23282c', roughness: .55, metalness: .4 }));
  }
  const nayta = v => { if (v.taulu) v.taulu.material = nuoliM()[v.kaantyy > 0 ? 'liike' : v.ok ? v.oma : v.muu]; if (v.kasa) v.kasa.visible = !!v.lumi && X.talvi(); };
  const seuraava = () => { const s = P().s; for (const v of L) if (v.s > s - .5) return v; return null; };
  const vastaV = r => { const s = P().s; for (const v of L) { if (v.s < s - .3) continue; if (v.s - s > r) return null; if (v.laji === 'vasta' && !v.ok) return v; } return null; };
  const jarrut = () => Math.max(.4, Math.min(2.3, Math.min(P().pito || .3, P().pitoE || 1) * 9.81 * .72));
  function lopetaPuhdistus() { if (!pu) return; const I = P().ihm, i = I.indexOf(pu.p); if (i >= 0) I.splice(i, 1); pu.harja.removeFromParent(); pu = null; }
  return {
    alusta(x) { lopetaPuhdistus(); X = x; L = []; ed = 0; if (!x.ratikka) return; const W = x.W; rakenna(W); L = W.vaL; ed = P().s; const talvi = x.talvi(); for (const v of L) { v.kaantyy = 0; v.pakko = v.ohi = 0; v.ok = v.laji !== 'vasta' || !itse() || Math.random() < .6 || v.s - P().s < 60; v.lumi = v.laji === 'vasta' && talvi && itse() && Math.random() < (x.sohjo(v) > .4 ? .55 : .36); v.tukossa = 0; } /* peräkkäiset vaihteet kuuluvat samaan kulkutiehen: vain ensimmäinen voi olla väärin */ let e = null; for (const v of L) { if (v.laji === 'vasta') { if (e && v.s - e.s < 14) { v.ok = true; v.lumi = 0; } e = v; } nayta(v); } },
    lista: () => L, puhdistaa: () => !!pu,
    // yksi nappi: kääntää vaihteen tai alkaa puhdistaa sitä. Palauttaa true, jos vaihteelle oli asiaa
    paina() {
      if (!X?.ratikka || !itse()) return false; const v = vastaV(95), p = P(); if (!v || v.ok || v.kaantyy > 0 || pu) return !!pu; const d = v.s - p.s;
      if (v.lumi && !v.tukossa) { v.tukossa = 1; X.kumu(.25, 1.5); X.toast('Vaihde ei käänny, ' + (X.sohjo(v) > .4 ? 'sohjo' : 'lumi') + ' on tukkinut sen. Pysähdy sen eteen'); return true; }
      if (v.tukossa) { if (Math.abs(p.v) > .1) { X.toast('Pysäytä vaunu ensin vaihteen eteen'); return true; } if (d > 24) { X.toast('Aja lähemmäs vaihdetta'); return true; } if (p.ovi) { X.toast('Sulje ensin ovet'); return true; }
        const a = X.W.at(v.s + .2), h = X.ihm.uusi(a.x - a.dz * .62, a.z + a.dx * .62); Object.assign(h, { tila: 'tap', v: 0, y: .03, th: a.th + Math.PI / 2, ta: '#f2b705', yl_: 5, ho: '#20303c', la: null, he: false, sv: null, ase: 0, h: 1.02 }); p.ihm.push(h); const harja = new THREE.Group(), va = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, 1.35, 8).translate(0, .67, 0), new THREE.MeshStandardMaterial({ color: '#c79a5b', roughness: .7 })), pa = new THREE.Mesh(new THREE.BoxGeometry(.34, .09, .08), new THREE.MeshStandardMaterial({ color: '#b3261e', roughness: .8 })); harja.add(va, pa); harja.position.set(a.x - a.dz * .12, .06, a.z + a.dx * .12); harja.rotation.order = 'YXZ'; harja.rotation.y = a.th + Math.PI / 2; X.W.G.add(harja); pu = { v, t: 0, kesto: 5.5, p: h, harja, ba: harja.position.clone(), a, kT: 0 }; X.toast('Kuljettaja puhdistaa vaihteen'); return true; }
      v.kaantyy = 1.1; X.kumu(.2, 1.3); nayta(v); return true;
    },
    askel(dt) {
      if (!X?.ratikka || X.demo) return; const p = P(), v = vastaV(130), talvi = X.talvi();
      if (pu) { pu.t += dt; const u = pu, k = Math.sin(u.t * 7); u.harja.position.set(u.ba.x + u.a.dx * k * .3, .06, u.ba.z + u.a.dz * k * .3); u.harja.rotation.x = -.38 + k * .12; if ((u.kT -= dt) <= 0) { u.kT = .45; X.kumu(.08, 2.2); } if (u.t > u.kesto) { u.v.lumi = u.v.tukossa = 0; u.v.kaantyy = .9; X.kumu(.3, 1.2); X.pist('Vaihde puhdistettu ja käännetty', 60, 1); lopetaPuhdistus(); nayta(u.v); } }
      for (const q of L) if (q.kaantyy > 0 && (q.kaantyy -= dt) <= 0) { q.ok = true; q.kaantyy = 0; X.kumu(.35, 1.05); nayta(q); if (!p.robo) X.toast('Vaihde käännetty: ' + q.oma); }
      // testikuljettaja hoitaa vaihteet itse
      if (v && !v.ok && p.robo && !pu && !(v.kaantyy > 0)) { if (!itse()) { v.ok = true; nayta(v); } else if (v.s - p.s < 80 && (!v.tukossa || Math.abs(p.v) < .1 && v.s - p.s < 20)) this.paina(); }
      // vaunu ei aja väärin olevaan vaihteeseen: jarru menee itsestään päälle, kun jarrutusmatka alkaa loppua
      p.vaJ = 0; if (v && !v.ok && !(v.kaantyy > 0 && v.s - p.s > 4)) { const d = v.s - p.s, b = jarrut(); if (d < p.v * p.v / (2 * b) + 1.6 + p.v * .25) { p.vaJ = 1; if (!v.pakko && p.v > 1.5) { v.pakko = 1; X.toast('Vaihde on väärin, vaunu jarruttaa itse'); } } } if (pu) p.vaJ = 1;
      for (const q of L) if (q.s > ed && q.s <= p.s && p.s - ed < 30) { const kmh = p.v * 3.6, lim = LIM[q.laji] - (talvi && q.laji !== 'risti' ? 5 : 0), yli = kmh - lim;
        if (q.laji === 'vasta' && !q.ok) { q.ok = true; q.kaantyy = 0; nayta(q); p.v *= .55; X.kolina(.8); X.tarina(); X.pist('Vaunu liukui väärin olevaan vaihteeseen', -200, -8); }
        for (const t of X.telit()) { const w = t / Math.max(2.5, p.v); if (w < 6) { X.kumu(cl(.1 + kmh * .009, 0, .5), .85 + Math.random() * .2, w); if (q.laji === 'risti') X.kumu(cl(.08 + kmh * .008, 0, .45), 1.05, w + 1.1 / Math.max(2.5, p.v)); } }
        if (yli > 6 && !(p.robo && p.robo !== 'testi')) { const e = cl(yli / 22, 0, 1.5); X.pist('Liian kovaa ' + NIMI[q.laji], -Math.round(15 + 25 * e), -Math.round(2 + 5 * e)); X.kolina(.25 + e * .5); X.tarise(.5 + e * .3, .5, 160); if (e > .9) X.isku(e); } else if (kmh > 8) X.tarise(.12, .16, 60); }
      ed = p.s;
    },
    // testikuljettajan nopeus: hiljaa vaihteisiin, seis väärän vaihteen eteen
    nopeus(b) { if (!X?.ratikka) return 99; const p = P(); let n = 99; for (const v of L) { const d = v.s - p.s; if (d < -1) continue; if (d > 130) break; const l = (LIM[v.laji] - (X.talvi() ? 5 : 0)) / 3.6; n = Math.min(n, Math.sqrt(l * l + 2 * b * .8 * Math.max(0, d - 2))); if (v.laji === 'vasta' && !v.ok && d > 0) n = Math.min(n, d < 7 ? 0 : Math.sqrt(2 * b * .8 * Math.max(0, d - 6.5))); } if (pu) n = 0; return n; },
    vihje() {
      if (!X?.ratikka || X.demo) return ''; const p = P(); if (pu) return 'Vaihdetta puhdistetaan, odota'; const v = vastaV(95); if (v && !v.ok && itse()) { if (v.kaantyy > 0) return 'Vaihde kääntyy'; const d = Math.round(v.s - p.s); if (v.tukossa) return Math.abs(p.v) > .1 || d > 24 ? 'Vaihde on tukossa, pysähdy sen eteen' : 'Puhdista vaihde (B)'; return 'Vaihde näyttää ' + v.muu + ', reitti menee ' + v.oma + '. Käännä (B)'; }
      const b = jarrut(); for (const q of L) { const d = q.s - p.s; if (d < 0) continue; if (d > 90) break; const l = LIM[q.laji] - (X.talvi() && q.laji !== 'risti' ? 5 : 0), m = l / 3.6; if (p.v * 3.6 > l + 4 && d < (p.v * p.v - m * m) / (2 * b) + p.v * 1.6 + 6) return (q.laji === 'risti' ? 'Kiskoristeys edessä' : 'Vaihde edessä') + ', hiljennä ' + l + ' km/h'; } return '';
    },
  };
}
