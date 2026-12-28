// Kiinteät törmäykset: suorakaiteet eivät mene toistensa, seinien, pylväiden, puiden eikä ihmisten läpi
import { clamp } from './maailma.js';
const suunta = (x, z, th, l, w, o) => ({ x, z, dx: -Math.sin(th), dz: -Math.cos(th), l, w, o });
const LEV = { bussi: 1.24, paketti: .98, maasto: .93 };
const laat = a => suunta(a.x, a.z, a.th, a.L - .08, LEV[a.ty] || .88, a);
// pienin siirto, jolla a irtoaa b:stä: [nx, nz, syvyys]
export function irti(a, b, sivulle) {
  const X = a.x - b.x, Z = a.z - b.z, R = a.l + a.w + b.l + b.w; if (X * X + Z * Z > R * R) return null; let m = 1e9, nx = 0, nz = 0;
  for (let i = 0; i < 4; i++) { const q = i < 2 ? a : b, ax = i % 2 ? -q.dz : q.dx, az = i % 2 ? q.dx : q.dz, d = X * ax + Z * az, r = a.l * Math.abs(a.dx * ax + a.dz * az) + a.w * Math.abs(-a.dz * ax + a.dx * az) + b.l * Math.abs(b.dx * ax + b.dz * az) + b.w * Math.abs(-b.dz * ax + b.dx * az), p = r - Math.abs(d); if (p <= 0) return null; if (sivulle && i !== 1) continue; if (p < m - 1e-6) { m = p; const s = d < 0 ? -1 : 1; nx = ax * s; nz = az * s; } }
  return [nx, nz, m];
}
// ympyrä (puu, pylväs, ihminen) suorakaidetta vasten: ympyrän siirto ulos
export function ulos(b, x, z, r) { const X = x - b.x, Z = z - b.z, f = X * b.dx + Z * b.dz, s = -X * b.dz + Z * b.dx, F = b.l + r - Math.abs(f), S = b.w + r - Math.abs(s); if (F <= 0 || S <= 0) return null; return S < F ? [-b.dz * Math.sign(s || 1), b.dx * Math.sign(s || 1), S] : [b.dx * Math.sign(f || 1), b.dz * Math.sign(f || 1), F]; }

export function teeTormays() {
  let W = null; const seina = (x, z) => { const c = W.cell(x, z); return c === 2 || c === 3; };
  const osuuSeinaan = b => { for (const [f, s] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]]) if (seina(b.x + b.dx * b.l * f - b.dz * b.w * s, b.z + b.dz * b.l * f + b.dx * b.w * s)) return true; return false; };
  // ajoneuvon korin osat: bussin etu- ja takavaunu tai raitiovaunun nivelet
  function osat(P, bus, rt) { if (!rt) { const L = [suunta(P.x - Math.sin(P.th) * 2.62, P.z - Math.cos(P.th) * 2.62, P.th, 6.02, 1.24, P)]; if (bus.niv && P.th2 != null) { const hx = P.x + Math.sin(P.th) * 1.75, hz = P.z + Math.cos(P.th) * 1.75; L.push(suunta(hx + Math.sin(P.th2) * 4.6, hz + Math.cos(P.th2) * 4.6, P.th2, 3.9, 1.22, P)); } return L; } return jono(u => W.at(P.s - u), bus.pit, P); }
  function jono(f, pit, o) { const L = []; const n = Math.ceil(pit / 4), h = pit / n; let a = { ...f(.1) }; for (let i = 1; i <= n; i++) { const b = { ...f(i * h) }, dx = a.x - b.x, dz = a.z - b.z, l = Math.hypot(dx, dz) || 1; L.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, dx: dx / l, dz: dz / l, l: l / 2, w: 1.2, o }); a = b; } return L; }
  // osuuko pelaajan kori kiinteään esteeseen (puu, pylväs, onnettomuusauto)
  // raitiovaunu kulkee kiskoillaan, joten pylväät ja puut eivät voi pysäyttää sitä (linjan 12 pitkä vaunu jäi lähtöpysäkillä perästään kiinni)
  const osui = { k: null };
  function kiintea(P, o, tap, kisko) { osui.k = null; for (const b of o) { const e = !kisko && W.esteet && [-1, 0, 1].map(k => W.esteet(b.x + b.dx * k * b.l * .8, b.z + b.dz * k * b.l * .8, q => !q[4] && ulos(b, q[0], q[1], q[2]))).find(Boolean); if (e) { osui.k = [e[0], e[1]]; return e[3] || 'puu'; } for (const t of tap) if (irti(b, t)) { osui.k = [t.x, t.z]; return 'auto'; } } return null; }
  // autot erilleen; raskaat = pelaajan ja vastaantulevien vaunujen osat, kiinteät = tapahtumien ajoneuvot
  function erota(P, dt, raskaat, kiinteat) {
    const A = P.autot.filter(a => !(a.haamu > 0)), tulos = { osuma: null, kiila: 0 }, B = new Map();
    for (const a of A) { a.ox ??= 0; a.oz ??= 0; a.oth ??= 0; a.tor = Math.max(0, (a.tor || 0) - dt); const k = Math.min(1, a.v * dt * .16); a.ox -= a.ox * k; a.oz -= a.oz * k; a.oth -= a.oth * Math.min(1, a.v * dt * .25); if (Math.abs(a.ox) + Math.abs(a.oz) < .01) a.ox = a.oz = 0; a.x += a.ox; a.z += a.oz; a.th += a.oth; const b = laat(a); b.near = (a.x - P.x) ** 2 + (a.z - P.z) ** 2 < 40000; B.set(a, b); }
    const siirra = (a, b, nx, nz, d, kaanto) => { const x = b.x, z = b.z, ennen = osuuSeinaan(b); b.x += nx * d; b.z += nz * d; if (!ennen && osuuSeinaan(b)) { b.x = x; b.z = z; return false; } a.x += nx * d; a.z += nz * d; a.ox += nx * d; a.oz += nz * d; if (kaanto) { const t = clamp(kaanto, -.05, .05); if (Math.abs(a.oth + t) < 1.2) { a.oth += t; a.th += t; b.dx = -Math.sin(a.th); b.dz = -Math.cos(a.th); } } return true; };
    for (let kierros = 0; kierros < 3; kierros++) {
      for (const [a, b] of B) { if (!b.near) continue;
        for (const h of raskaat) { const m = irti(b, h); if (!m) continue; const pel = h.o === P, v = Math.abs(h.o?.v || 0), px = h.x - b.x, pz = h.z - b.z, vaanto = (px * m[1] - pz * m[0]) / 16 * Math.min(1, v * .3); // työntö pyöräyttää autoa
          if (!siirra(a, b, m[0], m[1], m[2] + .004, vaanto) && pel) tulos.kiila = Math.max(tulos.kiila, m[2]); const paalle = -(m[0] * a.dx + m[1] * a.dz) > .3, oma = pel ? (m[0] * h.dx + m[1] * h.dz) * (P.v || 0) : 0, toisen = pel ? -(m[0] * a.dx + m[1] * a.dz) * (a.v || 0) : 0; if (v > .6) { a.tor = Math.max(a.tor, 3.4); } if (paalle || v > .6) a.v = 0; if (pel && v > .15 && (!tulos.osuma || tulos.osuma.syv < m[2])) tulos.osuma = { a, syv: m[2], eteen: m[0] * h.dx + m[1] * h.dz, nx: m[0], nz: m[1], syy: toisen > Math.max(.6, oma + .4) ? 'auto' : 'oma', kova: Math.max(oma, 0) + Math.max(toisen, 0), uusi: (P.t - (a.osT ?? -99)) > 4 }; if (pel) a.osT = P.t; }
        for (const h of kiinteat) { const m = irti(b, h); if (m) { siirra(a, b, m[0], m[1], m[2] + .004, 0); if (-(m[0] * a.dx + m[1] * a.dz) > .3) a.v = 0; } } }
      const L = [...B]; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a, p] = L[i], [c, q] = L[j]; if ((p.x - q.x) ** 2 + (p.z - q.z) ** 2 > (p.l + q.l + 2.4) ** 2) continue; const jumi = a.meno > 0 || c.meno > 0, m = irti(p, q, jumi) || (jumi ? null : null); if (!m) continue; const ea = (q.x - p.x) * p.dx + (q.z - p.z) * p.dz > 0, ec = (p.x - q.x) * q.dx + (p.z - q.z) * q.dz > 0; if (!jumi) { if (ea && !kierros) a.v = Math.min(a.v, c.v * .6); if (ec && !kierros) c.v = Math.min(c.v, a.v * .6); }
        const d = m[2] / 2 + .002, u = siirra(a, p, m[0], m[1], d, 0), w = siirra(c, q, -m[0], -m[1], d, 0); if (!u && w) siirra(c, q, -m[0], -m[1], d, 0); else if (u && !w) siirra(a, p, m[0], m[1], d, 0); }
    }
    return tulos;
  }
  function ihmiset(P, raskaat) { if (P.metro) return; const L = [...raskaat]; const O = L.length; for (const a of P.autot) if ((a.x - P.x) ** 2 + (a.z - P.z) ** 2 < 6400) L.push(laat(a)); for (const p of P.ihm) { if (p.tyo) continue; const ovella = p.tila === 'sisaan' || p.tila === 'pois' && P.ovi; for (let i = ovella ? O : 0; i < L.length; i++) { const b = L[i]; if (Math.abs(p.x - b.x) + Math.abs(p.z - b.z) > 11) continue; const m = ulos(b, p.x, p.z, .3); if (m) { p.x += m[0] * m[2]; p.z += m[1] * m[2]; } } } }
  return { aseta(w) { W = w; }, osat, jono, kiintea, osui, erota, ihmiset };
}
