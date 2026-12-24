// Raitiovaunun ja metron sähkö: 750 voltin tasavirta. Jännite painuu kiihdytyksessä ja kaukana syöttöasemasta, nousee kun jarrutus palauttaa virtaa
import * as THREE from 'three';
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), h1 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const NIMELLIS = 750, YLIN = 900, ALIN = 500;
export function teeSahko(scene) {
  let X = null, Q = null, sp = null, erot = [];
  function valokaari() { if (sp) return sp; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(200,228,255,.95)'); r.addColorStop(.5, 'rgba(90,150,255,.35)'); r.addColorStop(1, 'rgba(60,110,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.material.color.setScalar(4); sp.visible = false; scene.add(sp); return sp; }
  return {
    alusta(x) { X = x; Q = null; valokaari().visible = false; if (!x.kaytossa) return; Q = { palautus: 0, kulutus: 0, U: 750, I: 0, isku: 0, kT: 0, tar: 0, ed: x.P().s, siemen: (x.id.charCodeAt(0) * 7 + x.id.length * 13) % 97 }; erot = []; for (let s = 260 + h1(Q.siemen) * 300, i = 0; s < x.len - 80; s += 620 + h1(Q.siemen + ++i) * 380) erot.push(s); },
    lammita: valokaari,
    tila: () => Q, erottimet: () => erot,
    // osuus täydestä vetotehosta: liian matala jännite rajoittaa tehoa, erottimen kohdalla veto katkeaa hetkeksi
    teho: () => Q ? (Q.isku > 0 ? .15 : cl((Q.U - 480) / 140, .35, 1)) : 1,
    valot: () => Q && Q.isku > 0 ? .35 : 1,
    askel(dt, m) { // m: veto ja sähköjarru m/s², massa kg, lämmitysporras, muiden vaunujen määrä
      if (!Q) return; const p = X.P(), v = Math.abs(p.v), d = Math.abs(((p.s + Q.siemen * 9) % (X.metro ? 2400 : 1400)) / (X.metro ? 1200 : 700) - 1), R = X.metro ? .008 + .008 * d : .018 + .05 * d;
      const apu = (X.metro ? 110e3 : 14e3) + m.lampo * (X.metro ? 40e3 : 9e3), Pv = m.massa * m.veto * v / .88 + (v < 1 ? m.massa * m.veto * .6 : 0), Pj = m.massa * Math.min(m.jarru, 1.5) * v * .74 * cl((v - 1.2) / 2, 0, 1); let I = (Pv + apu - Pj) / Math.max(420, Q.U); I = cl(I, X.metro ? -3200 : -560, X.metro ? 4600 : 980); if (Q.isku > 0) I = 0;
      { const e = dt / 3.6e6, o = Pj > 0 ? Math.min(Pj, apu + Math.max(0, (YLIN - 20 - Q.U) / 40) * Pj) : 0; Q.palautus += o * e; Q.kulutus += (Pv + apu) * e; } /* jarrutusenergia lämmittää ensin matkustamoa, loput menevät ajojohtoon */ Q.I += (I - Q.I) * Math.min(1, dt * 6); const muut = (X.metro ? 8 : 9) * m.muut * (.6 + .4 * Math.sin(p.t * .21 + Q.siemen)), U = cl(754 - Q.I * R * (Q.I < 0 ? 1.7 : 1) - muut + Math.sin(p.t * 1.7) * 2.2, ALIN, YLIN); Q.U += (U - Q.U) * Math.min(1, dt * 7); Q.isku = Math.max(0, Q.isku - dt); Q.min = Math.min(Q.min ?? 750, Q.U); Q.max = Math.max(Q.max ?? 750, Q.U);
      // jakson erotin ajojohdossa: vedolla ajettaessa syntyy valokaari
      if (!X.metro) for (const s of erot) if (Q.ed < s && p.s >= s) { if (Q.I > 140) { Q.isku = .16; this.valahda(1); X.kumu(.28, 2.1); } } Q.ed = p.s;
      // huurre ajolangassa: virroitin kipinöi pakkasella
      if (!X.metro && X.pakkasta() && v > 2.5 && Math.abs(Q.I) > 60 && (Q.kT -= dt) <= 0) { Q.kT = .25 + Math.random() * (Math.random() < .3 ? .4 : 3.4); this.valahda(.35 + Math.random() * .5); if (Math.random() < .4) X.kumu(.06, 3); }
    },
    valahda(k) { Q.kv = k; Q.kvT = .05 + Math.random() * .07; },
    piirra(dt, kohta) { if (!sp) return; if (!Q || !(Q.kvT > 0) || !kohta) { sp.visible = false; return; } Q.kvT -= dt; sp.visible = true; sp.position.copy(kohta); sp.scale.setScalar((1 + Math.random() * 1.2) * Q.kv * 1.5); sp.material.rotation = Math.random() * 6; },
  };
}
