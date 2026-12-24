// Yllättävät tilanteet: jalankulkija astuu eteen, auto lähtee parkista, edellä ajava jarruttaa, risteävä auto ei väistä
import * as THREE from 'three';
import { clamp, rnd } from './maailma.js';
const kul = a => Math.atan2(Math.sin(a), Math.cos(a));
export function teeYllatys() {
  let T = null, e = null, seur = 1e9, edel = '';
  const piste = (s, k) => { const q = T.W.at(s); return { x: q.x - q.dz * k, z: q.z + q.dx * k, th: q.th, dx: q.dx, dz: q.dz }; };
  // matka, jolla tarkkaavainen kuljettaja ehtii pysähtyä: reaktio, pito ja jarrujen teho
  const matka = P => { const b = Math.max(.55, Math.min((T.ratikka ? 2.9 : 6.4) * .8, Math.min(P.pito || .3, P.pitoE || 1) * 9.81 * .76)); return P.v * 1.35 + P.v * P.v / (2 * b) + 5; };
  const rauha = (s, P) => s < T.W.stopObj[P.b].s - 25 && !T.W.y(s) && !T.TAP.kay().some(q => q.s !== undefined && Math.abs(q.s - s) < 70) && !P.xr.some(x => Math.abs(x.s - s) < 14) && Math.abs(kul(T.W.at(s - 12).th - T.W.at(s + 12).th)) < .3;
  const reuna = (s, m) => { let k = 1; while (k < 13) { const p = piste(s, k * m), c = T.W.cell(p.x, p.z); if (c !== 1 && c !== 3) break; k += .4; } return k; };
  const LAJIT = {
    // kävelijä seisoo reunakivellä puhelin kädessä ja astuukin tielle
    jalka(P) {
      const D = matka(P); if (D > 95) return null;
      for (let i = 0; i < 14; i++) { const s = P.s + Math.max(D * 1.3, 58) + rnd(34), m = Math.random() < .68 ? 1 : -1; if (!rauha(s, P)) continue; const k = reuna(s, m), o = reuna(s, -m), p0 = piste(s, (k + .7) * m); if (k > 9.5 || o > 11 || k < 1.9 || T.W.cell(p0.x, p0.z) !== 0 || T.W.umpi?.(p0.x, p0.z)) continue; if (P.ihm.some(q => (q.x - p0.x) ** 2 + (q.z - p0.z) ** 2 < 1)) continue;
        const p = T.ihm.uusi(p0.x, p0.z); p.tila = 'tap'; p.v = 0; p.y = .15; p.th = p0.th + Math.PI / 2 * m + rnd(-.9, .9); P.ihm.push(p); const tapa = Math.random() < .55 ? 'juoksu' : 'haja', E = { laji: 'jalka', s, p, t: 0, vaihe: 'odotus', k: (k + .7) * m, loppuK: -(o + .8) * m, sp: tapa === 'juoksu' ? rnd(2.7, 3.4) : rnd(1.35, 1.6), tapa, v0: 0 };
        const meno = (kohde, sp, dt) => { const d = kohde - E.k; E.k += clamp(d, -sp * dt, sp * dt); const q = piste(E.s, E.k), hx = q.x - p.x, hz = q.z - p.z; p.x = q.x; p.z = q.z; p.v = sp; p.k += dt * sp * 4.6; if (hx * hx + hz * hz > 1e-8) p.th += kul(Math.atan2(-hx, -hz) - p.th) * Math.min(1, dt * 9); const c = T.W.cell(p.x, p.z) === 1; p.y += ((c ? .02 : .15) - p.y) * Math.min(1, dt * 10); return Math.abs(kohde - E.k) < .05; };
        E.askel = (dt, P) => { E.t += dt; const ds = E.s - P.s; if (p.pois || E.t > 60) return false;
          if (E.vaihe === 'odotus') { const v = P.v; if (ds < -3) return false; if (v < 2.2) return true; if (ds < matka(P) * 1.02) { if (ds < matka(P) * .74) return false; E.vaihe = 'tiella'; E.v0 = v; p.tie = true; E.akt = 1; } return true; }
          const la = E.k * m, edessa = ds > -1 && ds < 40;
          if (E.vaihe === 'tiella') { if (E.tapa === 'haja' && la < 1.6 && edessa && !E.huom) { E.huom = 1; E.seis = rnd(.5, 1.1); } if (E.huom && E.seis > 0) { E.seis -= dt; p.v = 0; p.th += kul(T.W.at(E.s).th + Math.PI - p.th) * Math.min(1, dt * 8); if (E.seis <= 0) E.sp = 3.4; } else if (meno(E.loppuK, E.hop > 0 ? 4.2 : E.sp, dt)) { E.vaihe = 'ohi'; p.tie = false; } E.hop = Math.max(0, (E.hop || 0) - dt); if (Math.abs(E.k) > 3.2 && la < 0) p.tie = false;
            if (!E.lahi && P.v > .9 && ds < 1.4 && ds > -1.5 && Math.abs(E.k) < 1.7) { E.lahi = 1; E.vaihe = 'hyppy'; E.hk = E.k >= 0 ? Math.min(3.1, E.k + 2.6) : Math.max(-3.1, E.k - 2.6); T.pist('Vaaratilanne, jalankulkija ehti juuri väistää', -300, -15); P.v *= .45; P.aT = 0; T.isku(); } if (ds < -1.5 && !E.lahi && !E.arv) { E.arv = 1; if (Math.abs(E.k) > 1.6 && !E.palk) { E.palk = 1; } } }
          else if (E.vaihe === 'hyppy') { if (meno(E.hk, 5.5, dt) && ds < -(P.pit || 12) - 2) { E.vaihe = 'tiella'; E.loppuK = E.k * m > 0 ? (k + .7) * m : -(o + .8) * m; p.tie = false; } }
          if (E.vaihe === 'ohi' && !E.lahi && !E.palk2) { E.palk2 = 1; if (P.v < E.v0 * .72 && ds > -2) T.pist('Reagoit ajoissa, jalankulkija ehti yli', 80, 2); }
          E.akt = E.vaihe === 'tiella' && edessa && Math.abs(E.k) < 4.5 ? 1 : 0; if (E.vaihe === 'ohi') { p.tila = 'kavely'; p.s = E.s; p.sd = -m; p.off = Math.abs(E.loppuK); p.dir = Math.random() < .5 ? 1 : -1; p.sp = 1.4; p.tie = false; return false; } return true; };
        E.loppu = () => { if (p.tila === 'tap') { p.tila = 'kavely'; p.s = E.s; p.sd = Math.sign(E.k) || 1; p.off = Math.max(Math.abs(E.k), k + .7); p.dir = 1; p.sp = 1.3; p.tie = false; } }; E.vih = 'Jalankulkija tiellä, jarruta!'; E.kohta = () => E.s; return E; }
      return null;
    },
    // koulun lähellä pallo pomppii kadulle ja lapsi juoksee perään. Lapseen ei voi osua: jos bussi ei hidasta ajoissa, hän hyppää takaisin jalkakäytävälle
    lapsi(P, kaikki) {
      const D = matka(P); if (D > 85 || P.aika === 'yo') return null; const ko = kaikki ? { s: P.s + D * 1.4 + 20, n: 'Koulu' } : (P.koulut || []).find(k => !P['lk' + k.i] && k.s - P.s > -40 && k.s - P.s < 210); if (!ko) return null;
      for (let i = 0; i < 16; i++) { const s = P.s + Math.max(D * 1.35, 46) + rnd(40), m = Math.random() < .75 ? 1 : -1; if (Math.abs(s - ko.s) < 9 || Math.abs(s - ko.s) > 170 || !rauha(s, P)) continue; const k = reuna(s, m), o = reuna(s, -m), p0 = piste(s, (k + 1.5) * m); if (k > 9.5 || o > 11 || k < 1.9 || T.W.cell(p0.x, p0.z) !== 0 || T.W.umpi?.(p0.x, p0.z)) continue; P['lk' + ko.i] = 1;
        const p = T.ihm.uusi(p0.x, p0.z, true); p.tila = 'tap'; p.v = 0; p.y = .15; p.th = p0.th + Math.PI / 2 * m; P.ihm.push(p); const pal = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), new THREE.MeshStandardMaterial({ color: ['#e23b2e', '#f4c21c', '#2f7fd0'][rnd(3) | 0], roughness: .5 })); pal.castShadow = true; T.W.G.add(pal);
        const E = { laji: 'lapsi', s, p, t: 0, vaihe: 'odotus', k: (k + 1.5) * m, pk: (k + .8) * m, pt: 0, v0: 0, vih: 'Koulu lähellä, lapsi juoksee kadulle. Jarruta!' }, pohja = x => { const q = piste(E.s, x); return [q, T.W.cell(q.x, q.z) === 1 ? .02 : .15]; };
        const pallo = () => { const [q, y] = pohja(E.pk); pal.position.set(q.x, y + .13 + Math.abs(Math.sin(E.pt * 5.2)) * .55 * Math.exp(-E.pt * .75), q.z); pal.rotation.x = E.pt * 5; pal.rotation.z = E.pt * 3; }; pallo();
        const meno = (kohde, sp, dt) => { const d = kohde - E.k; E.k += clamp(d, -sp * dt, sp * dt); const [q, y] = pohja(E.k), hx = q.x - p.x, hz = q.z - p.z; p.x = q.x; p.z = q.z; p.v = sp; p.k += dt * sp * 5.4; if (hx * hx + hz * hz > 1e-8) p.th += kul(Math.atan2(-hx, -hz) - p.th) * Math.min(1, dt * 11); p.y += (y - p.y) * Math.min(1, dt * 10); return Math.abs(kohde - E.k) < .05; };
        E.askel = (dt, P) => { E.t += dt; const ds = E.s - P.s, m_ = matka(P); if (p.pois || E.t > 70) return false;
          if (E.vaihe === 'odotus') { if (ds < -3) return false; if (P.v < 2) return true; if (ds < m_ * 1.12 + 5) { if (ds < m_ * .8) return false; E.vaihe = 'tiella'; E.v0 = P.v; E.akt = 1; p.tie = true; } return true; }
          E.pt += dt; if (E.pt < 3.2) E.pk += clamp(-(o - 1) * m - E.pk, -2.6 * dt, 2.6 * dt) * Math.exp(-E.pt * .5); pallo();
          if (E.vaihe === 'tiella') { if (E.pt < .55) return true; // pallo ensin, lapsi perässä
            const la = Math.abs(E.k), tulee = ds > -1 && ds < 60, b = Math.max(.5, Math.min((T.ratikka ? 2.9 : 6.4) * .8, (P.pito || .3) * 9.81 * .76)), pys = P.v * P.v / (2 * b) + 3.5;
            if (tulee && !E.sel && P.v > 1.2 && ds < pys && la > 1.2 && E.k * m > 0) { E.vaihe = 'takaisin'; if (P.v > E.v0 * .62) vaara(P); return true; } // ei ehdi pysähtyä: takaisin reunalle ennen kaistaa
            // jää kaistan reunaan, kunnes bussi selvästi hidastaa tai aikaa on reilusti
            if (tulee && P.v > 1.2 && la < 2.9 && E.k * m > 0 && !E.sel && P.v > E.v0 * .62 && ds / P.v < (la + 2.6) / 3.2 + 1.6) { p.v = 0; p.th += kul(T.W.at(E.s).th + Math.PI - p.th) * Math.min(1, dt * 8); return true; } if (la < 2.9) E.sel = 1;
            if (meno(-(o + 1.2) * m, 3.2, dt)) { E.vaihe = 'ohi'; p.tie = false; if (P.v < E.v0 * .6) T.pist('Hienosti jarrutettu, lapsi pääsi turvallisesti yli', 150, 4); } }
          else if (E.vaihe === 'takaisin') { if (meno((k + 1.8) * m, 5.2, dt)) { p.tie = false; p.v = 0; if (ds < -(P.pit || 12) - 6) return false; if (P.v < 1.2 && ds > 0) { E.sel = 1; E.vaihe = 'tiella'; p.tie = true; } } }
          E.akt = E.vaihe !== 'ohi' && ds > -1 && ds < 60 && Math.abs(E.k) < 7 ? 1 : 0; return E.vaihe !== 'ohi'; };
        const vaara = P => { if (E.lahi) return; E.lahi = 1; T.pist('Vaaratilanne koulun lähellä, lapsi ehti juuri pois alta', -400, -20); T.isku(); };
        E.loppu = () => { T.W.G.remove(pal); pal.geometry.dispose(); pal.material.dispose(); if (p.tila === 'tap') { p.tila = 'kavely'; p.s = E.s; p.sd = Math.sign(E.k) || 1; p.off = Math.max(Math.abs(E.k), 3); p.dir = 1; p.sp = 1.3; p.tie = false; } }; E.kohta = () => E.s; return E; }
      return null;
    },
    // pysäköity auto vilkuttaa ja lähtee eteen
    parkki(P) {
      const D = matka(P); if (P.v < 3 || D > 80) return null; const L = []; for (const r of T.LI.parkissa) { if (r.pois) continue; const dx = r.x - P.x, dz = r.z - P.z, f = dx * -Math.sin(P.th) + dz * -Math.cos(P.th); if (f < D * .85 || f > D + 34 || Math.abs(dx * Math.cos(P.th) - dz * Math.sin(P.th)) > 16) continue; L.push(r); } if (!L.length) return null;
      for (let i = 0; i < Math.min(8, L.length); i++) { const r = L[rnd(L.length) | 0]; let b = 1e9, s = 0; for (let u = P.s + D * .8; u < P.s + D + 40; u += 2) { const q = T.W.at(u), d = (q.x - r.x) ** 2 + (q.z - r.z) ** 2; if (d < b) { b = d; s = u; } } if (b > 81 || s - P.s < D || !rauha(s, P)) continue; const q = T.W.at(s); if (Math.cos(q.th - r.th) < .92 || (r.x - q.x) * -q.dz + (r.z - q.z) * q.dx < 1.8) continue; const a = T.LI.lahde(r, P); if (!a) continue;
        const E = { laji: 'parkki', s, a, t: 0, akt: 1, vih: 'Auto lähtee parkista, varo!' }; E.askel = (dt, P) => { E.t += dt; E.akt = E.t < 5 ? 1 : 0; return E.t < 7 && P.autot.includes(a); }; E.loppu = () => {}; return E; }
      return null;
    },
    // auto odottaa sivukadun päässä ja lähtee yllättäen eteen
    sivu(P) {
      const D = matka(P); if (D > 90) return null; const q = T.LI.sivulta(P, Math.max(D * 1.25, 52), Math.max(D * 1.25, 52) + 70); if (!q) return null; const { a, s } = q, E = { laji: 'sivu', s, a, t: 0, vaihe: 'odotus', vih: 'Auto ajaa eteen, jarruta!' };
      E.askel = (dt, P) => { E.t += dt; const ds = s - P.s, m = matka(P); if (!P.autot.includes(a) || E.t > 45) return false; if (E.vaihe === 'odotus') { if (ds < -4) { a.odota = 0; return false; } if (P.v < 2.5) return true; if (ds < m + 3) { if (ds < m * .75) { a.odota = ds > 0 ? 1 : 0; return ds > -4; } a.odota = 0; a.rohkea = 6; a.meno = 4; E.vaihe = 'eteen'; E.akt = 1; E.t2 = 0; } return true; } E.t2 += dt; E.akt = E.t2 < 4.5 && ds > -2 ? 1 : 0; return E.t2 < 7; };
      E.loppu = () => { a.odota = 0; }; return E;
    },
    // edellä ajava jarruttaa yllättäen
    akki(P) {
      if (P.v < 4) return null; const fx = -Math.sin(P.th), fz = -Math.cos(P.th), b = Math.max(.7, Math.min((T.ratikka ? 2.9 : 6.4) * .8, (P.pito || .3) * 9.81 * .76)); let c = null, m = 1e9;
      for (const a of P.autot) { const dx = a.x - P.x, dz = a.z - P.z, f = dx * fx + dz * fz, l = Math.abs(dx * -fz + dz * fx); if (f < 6 || f > 58 || l > 1.7 || a.v < 4 || a.dx * fx + a.dz * fz < .92 || a.haamu > 0) continue; if (f < m) { m = f; c = a; } } if (!c) return null;
      const vali = m - (T.ratikka ? 3 : 8.6) - c.L; if (vali < P.v * 1.25 + P.v * P.v / (2 * b) - c.v * c.v / 12 + 2.5) return null; c.hata = rnd(1.5, 2.6); const E = { laji: 'akki', a: c, t: 0, akt: 1, vih: 'Edellä ajava jarruttaa!' }; E.askel = dt => { E.t += dt; E.akt = c.hata > 0 ? 1 : 0; return E.t < 6; }; E.loppu = () => { c.hata = 0; }; return E;
    },
    // jakeluauto tai taksi seisoo kiskoilla tai kaistalla hätävilkut päällä. Soittokello tai odotus saa sen liikkeelle
    jakelu(P) {
      const D = matka(P); if (P.v < 3 || D > 95 || !T.LI.seisova) return null; const ty = Math.random() < .68 ? 'paketti' : 'farkku', q = T.LI.seisova(P, D * 1.25 + 12, D * 1.25 + 95, ty); if (!q) return null; const { a, s } = q; if (!rauha(s, P)) { P.autot.splice(P.autot.indexOf(a), 1); return null; } a.hataV = 1; if (ty === 'farkku') a.taksi = true;
      const k = reuna(s, 1), E = { laji: 'jakelu', s, a, t: 0, vaihe: 'seis', od: 0, v0: P.v, vih: T.ratikka ? 'Auto seisoo kiskoilla, pysähdy ja soita kelloa (H)' : 'Auto seisoo kaistalla, pysähdy ja anna äänimerkki (H)' }, p0 = piste(s + 1, k + 1.3); let p = null; if (k < 11 && T.W.cell(p0.x, p0.z) === 0 && !T.W.umpi?.(p0.x, p0.z)) { p = T.ihm.uusi(p0.x, p0.z); p.tila = 'tap'; p.v = 0; p.y = .15; p.th = p0.th + Math.PI / 2; p.la = null; P.ihm.push(p); E.k = k + 1.3; }
      E.kutsu = () => { if (E.vaihe === 'seis' && s - P.s < 60) { E.vaihe = 'kuski'; E.soi = 1; } };
      E.askel = (dt, P) => { E.t += dt; const ds = s - P.s; if (!P.autot.includes(a) || E.t > 90) return false; a.od = a.se = 0; E.akt = ds > 0 && ds < Math.max(45, matka(P) * 1.15) && E.vaihe !== 'lahti' ? 1 : 0; if (ds < -12) return false;
        if (E.vaihe === 'seis') { if (P.v < 1.2 && ds < 40 && (E.od += dt) > 9) E.vaihe = 'kuski'; }
        else if (E.vaihe === 'kuski') { let perilla = true; if (p) { const kohde = 1.35, d = kohde - E.k; E.k += clamp(d, -2.1 * dt, 2.1 * dt); const w = piste(s + 1, E.k), hx = w.x - p.x, hz = w.z - p.z; p.x = w.x; p.z = w.z; p.v = 2.1; p.tie = E.k < k; p.k += dt * 9.6; if (hx * hx + hz * hz > 1e-8) p.th += kul(Math.atan2(-hx, -hz) - p.th) * Math.min(1, dt * 9); const c = T.W.cell(p.x, p.z) === 1; p.y += ((c ? .02 : .15) - p.y) * Math.min(1, dt * 10); perilla = Math.abs(d) < .06; } if (perilla) { E.vaihe = 'lahto'; E.lt = 1.1; if (p) { const i = P.ihm.indexOf(p); if (i >= 0) P.ihm.splice(i, 1); p = null; } } }
        else if (E.vaihe === 'lahto') { if ((E.lt -= dt) <= 0) { E.vaihe = 'lahti'; a.odota = 0; a.hataV = 0; a.tor = 0; a.rohkea = 5; a.meno = 3; if (E.soi) T.pist('Soitit kelloa ajoissa, auto lähti pois edestä', 30, 1); E.lt = 5; } }
        else if ((E.lt -= dt) <= 0) return false; return true; };
      E.loppu = () => { a.odota = 0; a.hataV = 0; if (p) { p.tie = false; p.tila = 'kavely'; p.s = s; p.sd = 1; p.off = Math.max(E.k, k + .7); p.dir = 1; p.sp = 1.3; } }; return E;
    },
    // edellä ajava jää odottamaan vasemmalle kääntymistä ajouralle
    kaantyja(P) {
      if (P.v < 3) return null; const fx = -Math.sin(P.th), fz = -Math.cos(P.th), b = Math.max(.6, Math.min((T.ratikka ? 2.9 : 6.4) * .8, Math.min(P.pito || .3, P.pitoE || 1) * 9.81 * .76)); let c = null, m = 1e9; for (const a of P.autot) { const dx = a.x - P.x, dz = a.z - P.z, f = dx * fx + dz * fz, l = Math.abs(dx * -fz + dz * fx); if (f < 14 || f > 85 || l > 1.7 || a.ty === 'bussi' || a.dx * fx + a.dz * fz < .92 || a.haamu > 0 || a.odota) continue; if (f < m) { m = f; c = a; } } if (!c) return null;
      if (m - 8 - c.L < P.v * 1.6 + P.v * P.v / (2 * b) + 6) return null; c.hata = rnd(9, 13); c.vasV = 1; const E = { laji: 'kaantyja', a: c, t: 0, akt: 1, vih: 'Auto odottaa kääntymistä ' + (T.ratikka ? 'kiskoilla' : 'kaistalla') + ', pysähdy (H)' }; E.kutsu = () => { if (c.hata > 2.5) { c.hata = 2.2; E.soi = 1; } }; E.askel = dt => { E.t += dt; c.od = c.se = 0; E.akt = c.hata > 0 ? 1 : 0; return c.hata > 0 && P.autot.includes(c); }; E.loppu = () => { c.hata = 0; c.vasV = 0; c.meno = 3; if (E.soi) T.pist('Soitit kelloa ajoissa, auto lähti pois edestä', 20); }; return E;
    },
    // pyöräilijä tulee sivulta kadun yli
    pyora(P) {
      const D = matka(P); if (P.v < 4 || D > 90 || !T.PYO) return null;
      for (let i = 0; i < 16; i++) { const s = P.s + Math.max(D * 1.35, 56) + rnd(36), m = Math.random() < .7 ? 1 : -1; if (!rauha(s, P)) continue; const k = reuna(s, m), o = reuna(s, -m); if (k > 9.5 || o > 11 || k < 1.9) continue; let ok = true; for (let u = .4; u < 6.5; u += .8) for (const w of [m * (k + u), -m * (o + u * .5)]) { const q = piste(s, w); if (T.W.cell(q.x, q.z) !== 0 || T.W.umpi?.(q.x, q.z) || T.W.talo?.(q.x, q.z)) ok = false; } if (!ok) continue; const k0 = k + 6, sp = rnd(4, 5), c = T.PYO.risteava(s, m, k0), E = { laji: 'pyora', s, c, t: 0, vaihe: 'odotus', k: k0 * m, v0: P.v, vih: 'Pyöräilijä tulee eteen, jarruta!' };
        E.askel = (dt, P) => { E.t += dt; const ds = s - P.s, la = E.k * m, b = Math.max(.5, Math.min((T.ratikka ? 2.9 : 6.4) * .8, Math.min(P.pito || .3, P.pitoE || 1) * 9.81 * .76)), pys = P.v * P.v / (2 * b) + 3.5; if (E.t > 70 || ds < -26) return false;
          if (E.vaihe === 'odotus') { c.v = 0; if (ds < -2) return false; if (P.v < 2.5) return true; if (ds < matka(P) * 1.08 + P.v * .55) { if (ds < matka(P) * .8) return false; E.vaihe = 'tulee'; E.v0 = P.v; } return true; }
          if (E.vaihe === 'tulee') { E.akt = ds > -1 && la < k + 2.5 && la > -3 ? 1 : 0; const pysty = ds > 0 && ds < pys && la > 2.3 && P.v > 1.2 && P.v > E.v0 * .55; if (pysty && la < 3.4) { E.vaihe = 'jarrutti'; T.pist('Vaaratilanne, pyöräilijä ehti juuri jarruttaa', -150, -8); return true; } c.v += clamp(sp * (E.hop > 0 ? 1.4 : 1) - c.v, -5 * dt, 3.5 * dt); E.hop = Math.max(0, (E.hop || 0) - dt); if (Math.abs(la) < 1.7 && ds < 1.3 && ds > -1.5 && P.v > .9 && !E.lahi) { E.lahi = 1; T.pist('Vaaratilanne, pyöräilijä väisti viime hetkellä', -300, -15); P.v *= .45; P.aT = 0; T.isku(); E.k -= m * 1.8; } }
          else { c.v += clamp(0 - c.v, -7 * dt, 0); E.akt = 0; if (ds < -(P.pit || 14) - 2 || P.v < 1 && ds > 1) E.vaihe = 'tulee', E.v0 = 99; }
          E.k -= m * c.v * dt; c.k = E.k; c.s = s; if (la < -(o + 3)) { if (!E.lahi && P.v < E.v0 * .72 && ds > -2 && E.v0 < 90) T.pist('Reagoit ajoissa, pyöräilijä ehti yli', 80, 2); return false; } return true; };
        E.loppu = () => T.PYO.poista(c); return E; }
      return null;
    },
    // sivukadulta tuleva ei väistäkään
    kiila(P) {
      const D = matka(P), fx = -Math.sin(P.th), fz = -Math.cos(P.th); if (P.v < 4) return null;
      for (const a of P.autot) { const dx = a.x - P.x, dz = a.z - P.z, f = dx * fx + dz * fz; if (a.vais == null || a.pun || a.v > 4 || a.ty === 'bussi' || f < D + (T.ratikka ? 0 : 8) || f > D + 42 || Math.abs(a.dx * fx + a.dz * fz) > .75 || a.haamu > 0) continue; a.rohkea = 5; const E = { laji: 'kiila', a, t: 0, akt: 1, vih: 'Auto ei väistä, jarruta!' }; E.askel = dt => { E.t += dt; E.akt = E.t < 3.5 ? 1 : 0; return E.t < 6; }; E.loppu = () => { a.rohkea = 0; }; return E; }
      return null;
    }
  };
  const vali = () => [rnd(110, 190), rnd(28, 65), rnd(24, 55)][T.vilkas ?? 1];
  return {
    LAJIT, nyt: () => e, alusta(t) { e = null; T = t; seur = t.demo ? 1e9 : rnd(25, 50); edel = ''; },
    pakota(n, P, k) { if (e) e.loppu(); e = LAJIT[n](P, k); return e; },
    askel(dt, P) {
      if (!T || T.demo || P.metro) return; if (e) { let ok = false; try { ok = e.askel(dt, P); } catch (x) { console.error(x); } if (e.akt) P.hataT = 2.5; if (!ok) { e.loppu(); e = null; seur = vali(); } }
      P.hataT = Math.max(0, (P.hataT || 0) - dt); if (e || P.ovi || P.v < 2.5) return; if (!T.TAP.kay().some(q => q.nimi === 'halytys') && (P.lapN || 0) < 3 && Math.random() < dt * [.12, .5, .8][T.vilkas ?? 1]) { e = LAJIT.lapsi(P); if (e) { P.lapN = (P.lapN || 0) + 1; seur = Math.max(seur, 25); return; } } seur -= dt; if (seur > 0) return; if (T.TAP.kay().some(q => q.nimi === 'halytys')) { seur = 6; return; }
      const L = ['pyora', 'pyora', 'jakelu', 'jakelu', T.ratikka ? 'jakelu' : 'pyora', 'kaantyja', 'jalka', 'jalka', 'sivu', 'sivu', 'sivu', 'parkki', 'parkki', 'akki', 'akki', 'kiila'].filter(n => n !== edel).sort(() => Math.random() - .5); for (const n of L) { e = LAJIT[n](P); if (e) { edel = n; return; } } seur = 1.5;
    },
    soitto() { e?.kutsu?.(); if (e?.laji === 'pyora') e.hop = 1.5; if (e?.laji === 'lapsi' && e.vaihe === 'tiella' && !e.sel) e.vaihe = 'takaisin'; if (e?.laji === 'jalka' && e.vaihe === 'tiella') { e.seis = 0; e.huom = 1; e.hop = 2; } },
    vihje: () => e?.akt ? e.vih : '', este(P) { return (e?.laji === 'jalka' || e?.laji === 'lapsi' || e?.laji === 'pyora') && e.akt ? e.s - 4 : 1e9; }
  };
}
