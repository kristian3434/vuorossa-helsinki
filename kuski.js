// Bussin kuljettaja auttamassa: nousu penkiltä, ohjaamon ovi, kävely keskiovelle, rampin kääntö ja pyörätuolin työntö
import * as THREE from 'three';
import { clamp } from './maailma.js';
const V3 = THREE.Vector3, H = Math.PI / 2, su = u => (u = clamp(u, 0, 1), u * u * (3 - 2 * u));
const kulma = a => { a = (a + Math.PI) % (2 * Math.PI); return (a < 0 ? a + 2 * Math.PI : a) - Math.PI; };
const PENKKI = [-.62, -7.05], OVI = { x: 0, z: -7.48, r: .96 };
const loppuun = (k, f) => { const a = { x: k.x, z: k.z, th: k.th, ist: k.ist }; return u => f(su(u), a, u); };
const vie = (a, b, u) => a + (b - a) * u;
// työvaiheet: m = kävele pisteeseen, t = ajastettu liike, ovi = ohjaamon ovi auki tai kiinni, od = odota ovea
export const kuskiUlos = o => [
  { t: .5, f: (k, u, a) => { k.th = vie(a.th, -.7, u); } },
  { t: .8, f: (k, u, a) => { k.ist = 1 - u; k.th = vie(a.th, -H, u); k.x = vie(a.x, -.23, u); k.z = vie(a.z, -6.95, u); } },
  { t: .35, f: (k, u) => { k.kahva = u; } }, { ovi: 1 },
  { t: .55, f: (k, u) => { k.kahva = 1; } }, { t: .25, f: (k, u) => { k.kahva = 1 - u; } },
  { m: [.27, -6.74] }, { m: [.265, -6.46], v: 1 }, { m: [.02, -6.08], v: 1.1 }, { ovi: 0 }, { m: [-.02, -5.3] }, { m: [0, o.z - .8] }, { m: [.7, o.z - .36] }, { m: [o.xs + .28, o.z - .36] }, { m: [o.xs + .6, o.z - .7], loppu: 1 }, { t: .4, f: (k, u, a) => { k.th = a.th + kulma(Math.PI - a.th) * u; } }];
export const kuskiSisaan = o => [
  { m: [o.xs + .4, o.z - .4] }, { m: [.7, o.z - .36] }, { m: [0, o.z - .8] }, { m: [-.02, -5.3] }, { m: [.02, -6.02], loppu: 1 }, { t: .3, f: (k, u) => { k.kahva = u; } }, { ovi: 1 }, { t: .25, f: (k, u) => { k.kahva = 1 - u; } }, { od: .8 },
  { m: [.265, -6.44], v: 1 }, { m: [.27, -6.72], v: 1 }, { m: [-.23, -6.94], loppu: 1 }, { ovi: 0 }, { t: .35, f: (k, u, a) => { k.th = a.th + kulma(-H - a.th) * u; } }, { od: 0 },
  { t: .85, f: (k, u, a) => { k.ist = u; k.th = vie(a.th, -.5, u); k.x = vie(a.x, PENKKI[0], u); k.z = vie(a.z, PENKKI[1], u); } }, { t: .4, f: (k, u, a) => { k.th = vie(a.th, 0, u); } }];
export function uusiKuski(p, o) { Object.assign(p, { kO: new V3(), kV: new V3(), kOw: 0, kVw: 0, ist: 1, kum: 0 }); return { p, x: PENKKI[0], z: PENKKI[1], th: 0, ist: 1, kum: 0, vx: 0, vz: 0, kahva: 0, vai: kuskiUlos(o) }; }
// palauttaa true, kun vaiheet on tehty. api: { ohO, ovi(v), kork(x) }
export function kuskiAskel(k, dt, o, P, api) {
  let v = k.vai[0], jaa = dt, kavely = false;
  while (v) {
    if (v.ovi !== undefined) { api.ovi(v.ovi); k.vai.shift(); v = k.vai[0]; continue; }
    if (v.od !== undefined) { if (v.od ? api.ohO >= v.od : api.ohO <= .02) { k.vai.shift(); v = k.vai[0]; continue; } break; }
    if (v.t) { k.f ||= loppuun(k, (u, a) => k.vai[0].f(k, u, a)); k.t = (k.t || 0) + jaa; k.f(k.t / v.t); if (k.t >= v.t) { jaa = k.t - v.t; k.t = 0; k.f = null; k.vai.shift(); v = k.vai[0]; continue; } break; }
    const dx = v.m[0] - k.x, dz = v.m[1] - k.z, l = Math.hypot(dx, dz); if (l < (v.loppu ? .035 : .17)) { k.vai.shift(); if (v.loppu) k.vx = k.vz = 0; v = k.vai[0]; continue; }
    const sp = Math.min(v.v || 1.4, v.loppu ? .28 + l * 2.6 : 9), q = Math.min(1, dt * (v.loppu && l < .4 ? 14 : 7)); k.vx += (dx / l * sp - k.vx) * q; k.vz += (dz / l * sp - k.vz) * q; const m = Math.hypot(k.vx, k.vz) * dt; if (m > l) { k.x = v.m[0]; k.z = v.m[1]; } else { k.x += k.vx * dt; k.z += k.vz * dt; } kavely = true; break;
  }
  const p = k.p, n = Math.hypot(k.vx, k.vz); if (kavely) { if (n > .12) k.th += kulma(Math.atan2(-k.vx, -k.vz) - k.th) * Math.min(1, dt * 9); p.v = n; p.k += dt * (1.6 + n * 3.7); } else { k.vx = k.vz = 0; if (!k.tyo) p.v = 0; }
  return !v;
}
const A = new V3();
// asento ja paikka maailmassa. Kädet: kahva = ohjaamon ovi, ramppi = levyn reuna, tuoli = työntökahvat
export function kuskiPaikka(k, dt, o, P, api) {
  const p = k.p, c = Math.cos(P.th), s = Math.sin(P.th), W = (x, y, z, v) => v.set(P.x + x * c + z * s, y, P.z - x * s + z * c), kor = o.g.position.y + o.p.position.y; let y = k.x > o.xs + .06 ? api.kork ? api.kork(k.x) + kor : api.maa : kor + o.lat; y += .115 * k.ist;
  p.y = k.alku ? p.y + (y - p.y) * Math.min(1, dt * 10) : y; k.alku = 1; W(k.x, 0, k.z, A); p.x = A.x; p.z = A.z; p.th = P.th + k.th; p.ist = k.ist;
  let wo = 0, wv = 0, ku = 0; p.katse = null;
  if (k.kahva > .01) { const a = 1.42 * su(api.ohO); W(OVI.x + Math.sin(a) * OVI.r - Math.cos(a) * .05, kor + 1.1, OVI.z + Math.cos(a) * OVI.r, p.kO); wo = k.kahva; ku = .1 * k.kahva; }
  else if (api.ramppi) { const { a, w } = api.ramppi, R = (r, v) => W(o.xs - .03 + Math.cos(a) * r, kor + o.lat + Math.sin(a) * r + .02, o.z - .44, v), h = o.lat + Math.sin(a) * .62; R(.74, p.kO); R(.5, p.kV); wo = wv = w; ku = w * clamp((1.12 - h) / .82, .06, 1.12); }
  else if (api.tuoli) { const g = api.tuoli; for (const [q, v] of [[1, p.kO], [-1, p.kV]]) { v.set(q * .22, .97, .4); g.localToWorld(v); } wo = wv = k.ote || 0; ku = .1 * wo; }
  const e = Math.min(1, dt * 9); p.kOw += (wo - p.kOw) * e; p.kVw += (wv - p.kVw) * e; p.kum += (ku - p.kum) * Math.min(1, dt * 7);
  if (api.katso) p.katse = clamp(kulma(Math.atan2(-(api.katso.x - p.x), -(api.katso.z - p.z)) - p.th), -1, 1);
}
