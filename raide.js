// Raitiokiskot, ajolangat, laiturit ja huomiolaatat
import * as THREE from 'three';
import { canvasTex, rnd, vari } from './maailma.js';
import { SOHJO_GL } from './talvi.js';
import { PIN } from './pinnat.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const DS = THREE.DoubleSide, PO = n => ({ polygonOffset: true, polygonOffsetFactor: n, polygonOffsetUnits: n });
const nauhat = () => ({ p: [], u: [] });
const nel = (b, a, c, e, f, u) => { b.p.push(...a, ...c, ...e, ...a, ...e, ...f); b.u.push(u[0], u[1], u[2], u[3], u[4], u[5], u[0], u[1], u[4], u[5], u[6], u[7]); };
const verkko = (b, ylos) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); if (ylos) { const n = new Float32Array(b.p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); } else g.computeVertexNormals(); return g; };

// ---------- ajolanka: ohut nauha, joka on aina vähintään pikselin levyinen eikä katkeile kauempana ----------
export function lankaM() {
  const m = new THREE.MeshBasicMaterial({ color: '#23282c', side: DS });
  m.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 q;\n' + s.vertexShader.replace('#include <project_vertex>', `
    vec4 mvPosition=modelViewMatrix*vec4(position,1.),mq=modelViewMatrix*vec4(q.xyz,1.);const float nz=-.25;
    if(mvPosition.z>nz&&mq.z<nz)mvPosition=mix(mq,mvPosition,(nz-mq.z)/(mvPosition.z-mq.z));else if(mq.z>nz&&mvPosition.z<nz)mq=mix(mvPosition,mq,(nz-mvPosition.z)/(mq.z-mvPosition.z));
    vec4 aa=projectionMatrix*mvPosition,bb=projectionMatrix*mq;float asp=projectionMatrix[1][1]/projectionMatrix[0][0];vec2 dd=bb.xy/bb.w-aa.xy/aa.w;dd.x*=asp;dd=length(dd)>1e-6?normalize(dd):vec2(1.,0.);
    float hh=max(abs(q.w)*projectionMatrix[1][1]/max(aa.w,.01),.0013)*sign(q.w);aa.xy+=vec2(-dd.y/asp,dd.x)*hh*aa.w;gl_Position=aa;`); };
  return m;
}
export function langat(L, m) { // L: [x0,y0,z0,x1,y1,z1,säde]...
  const n = L.length / 7, p = new Float32Array(n * 18), q = new Float32Array(n * 24); let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const o = i * 7, A = [L[o], L[o + 1], L[o + 2]], B = [L[o + 3], L[o + 4], L[o + 5]], r = L[o + 6]; for (const [X, Y, w] of [[A, B, r], [A, B, -r], [B, A, r], [A, B, r], [B, A, r], [B, A, -r]]) { p.set(X, a); a += 3; q.set(Y, b); q[b + 3] = w; b += 4; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 4)); return new THREE.Mesh(g, m);
}
// ---------- urakisko: sauma, ura ja kiiltävä kulkupinta ----------
export function raideM(M) {
  M.steel.color.set('#d9dcdf'); M.steel.roughness = .3; M.steel.metalness = .62; M.steel.side = DS;
  // kulkupinta: syksyllä puiden kohdalla pyörät jauhavat lehdistä tumman, liukkaan kalvon
  if (!M.kiskoR) { const m = M.kiskoR = M.steel.clone(); m.onBeforeCompile = s => { s.uniforms.uPin = PIN.uPin; s.uniforms.uPk = PIN.uPk; s.uniforms.uSyk = PIN.uSyk; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKi=(modelMatrix*vec4(position,1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uPin;uniform vec4 uPk;uniform float uSyk;varying vec2 vKi;float kaL=0.;').replace('#include <color_fragment>', '#include <color_fragment>\n{float d=texture2D(uPin,(vKi-uPk.xy)*uPk.zw).b*uSyk,n=fract(sin(dot(floor(vKi*vec2(5.,5.)),vec2(12.99,78.23)))*43758.5);kaL=smoothstep(.12,.5,d)*(.72+.28*n);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.036,.018)*(.7+.6*n),kaL*.94);}').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.24,kaL);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-kaL;'); }; m.customProgramCacheKey = () => 'kisko'; }
  // sohjo: harmaa märkä massa, joka pakkautuu kiskojen ympärille ja kasvaa sitä mukaa kuin lumi sulaa
  if (!M.sohjo) { const m = M.sohjo = new THREE.MeshStandardMaterial({ color: '#8b9199', roughness: .32, side: DS }); m.visible = false; m.onBeforeCompile = s => { s.uniforms.uSoh = PIN.uSoh; s.uniforms.uSoS = PIN.uSoS; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKi;varying float vRe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKi=position.xz;vRe=uv.x;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSoh;varying vec2 vKi;varying float vRe;' + SOHKO + 'float sh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y);}').replace('#include <color_fragment>', '#include <color_fragment>\n{float a=sn(vKi*1.1)*.4+sn(vKi*4.3)*.35+sn(vKi*13.)*.25,r=1.-abs(vRe*2.-1.);float sk=uSoh*sohjoN(vKi);if(sk<.05||a+r*.45<1.12-sk*.85)discard;diffuseColor.rgb*=.55+.75*sn(vKi*9.)*(.6+.4*r);}'); }; m.customProgramCacheKey = () => 'sohjo'; }
  M.ura ||= new THREE.MeshStandardMaterial({ color: '#0d0e10', roughness: .8, side: DS, ...PO(-3.5) });
  M.sauma ||= new THREE.MeshStandardMaterial({ color: '#4a4a4a', roughness: .92, side: DS, ...PO(-3) });
}
export function kiskoPala(T, ax, az, bx, bz, y0, y1) { // T: {s, u, k}
  const l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l, pala = (b, a, c, h) => { if (a > c) [a, c] = [c, a]; b.p.push(ax + nx * a, y0 + h, az + nz * a, ax + nx * c, y0 + h, az + nz * c, bx + nx * c, y1 + h, bz + nz * c, ax + nx * a, y0 + h, az + nz * a, bx + nx * c, y1 + h, bz + nz * c, bx + nx * a, y1 + h, bz + nz * a); b.u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); };
  for (const q of [-1, 1]) { /* raideleveys: kulkukiskojen sisäreunojen väli on tasan 1000 mm */ pala(T.s, q * .507 - .085, q * .507 + .085, -.004); pala(T.u, q * .454, q * .5, -.0015); pala(T.k, q * .5, q * .562, .001); pala(T.k, q * .44, q * .454, 0); if (T.h) { pala(T.h, q * .572, q * .882, .022); pala(T.h, q * .222, q * .432, .018); } }
}
const SOHKO = 'vec4 ph4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}float pno(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph4(i).x,ph4(i+vec2(1,0)).x,f.x),mix(ph4(i+vec2(0,1)).x,ph4(i+vec2(1,1)).x,f.x),f.y);}' + SOHJO_GL;
export function kiskot(T, add, M) { for (const [b, m] of [[T.s, M.sauma], [T.u, M.ura], [T.k, M.kiskoR], [T.h, M.sohjo]]) if (b) if (b.p.length) add(verkko(b, 1), m); }
export const kiskoT = () => ({ s: nauhat(), u: nauhat(), k: nauhat(), h: nauhat() });

// ---------- laiturien pinnat ----------
let K = null;
const kuvat = () => K ||= {
  // punertava graniittireunakivi
  graniitti: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#a28a7c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const c = ['#c8b0a2', '#7c675c', '#4c423d', '#d8c8bc', '#96776a'][i % 5]; g.fillStyle = c; g.globalAlpha = .55; g.fillRect(rnd(w), rnd(h), rnd(1, 3.4), rnd(1, 3.4)); } g.globalAlpha = 1; g.fillStyle = 'rgba(25,20,18,.75)'; g.fillRect(0, 0, 4, h); }),
  // tumma betonikivi puolen kiven limityksellä
  tiili: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#37332f'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const s = rnd(.82, 1.16); g.fillStyle = `rgb(${112 * s | 0},${101 * s | 0},${93 * s | 0})`; g.fillRect(x * 64 + (y % 2) * 32 + 1.5, y * 32 + 1.5, 61, 29); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x * 64 + (y % 2) * 32 + 1.5, y * 32 + 1.5, 61, 3); } for (let i = 0; i < 5000; i++) { const l = rnd() < .5 ? 0 : 255; g.fillStyle = `rgba(${l},${l},${l},.07)`; g.fillRect(rnd(w), rnd(h), 2, 2); } }),
  // vaalea betonilaatta 60 x 60
  laatta: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5d5a55'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const s = rnd(.92, 1.07); g.fillStyle = `rgb(${158 * s | 0},${153 * s | 0},${145 * s | 0})`; g.fillRect(x * 128 + 2, y * 128 + 2, 124, 124); } for (let i = 0; i < 9000; i++) { const l = rnd() < .5 ? 20 : 250; g.fillStyle = `rgba(${l},${l},${l},.1)`; g.fillRect(rnd(w), rnd(h), rnd(1, 3), rnd(1, 3)); } }),
  // valkoinen reunaraita pienistä kivistä
  valko: canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#6a6863'; g.fillRect(0, 0, w, h); for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { const s = rnd(.9, 1.03); g.fillStyle = `rgb(${228 * s | 0},${225 * s | 0},${216 * s | 0})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(40,36,30,.12)'; g.fillRect(rnd(w), rnd(h), rnd(1, 4), rnd(1, 3)); } }),
  // nystylaatta
  nysty: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c9c7c1'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = 'rgba(0,0,0,.33)'; g.beginPath(); g.arc(x * 32 + 18, y * 32 + 18, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x * 32 + 15.5, y * 32 + 15, 9, 0, 7); g.fill(); } g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }),
  // pysäkin kohdalla kiskojen väli on betonilaattaa
  kansi: canvasTex(512, 1024, (g, w, h) => { g.fillStyle = '#8d857a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = rnd(w), y = rnd(h), r = rnd(30, 120), q = g.createRadialGradient(x, y, 0, x, y, r), l = rnd() < .5 ? 0 : 255; q.addColorStop(0, `rgba(${l},${l},${l},.07)`); q.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 9000; i++) { const l = rnd() < .5 ? 20 : 240; g.fillStyle = `rgba(${l},${l},${l},.09)`; g.fillRect(rnd(w), rnd(h), 2, 2); } g.fillStyle = 'rgba(30,26,22,.6)'; g.fillRect(0, 0, w, 5); g.fillRect(0, h / 2, w, 4); }) };
const PINNAT = { lgran: 'graniitti', ltiili: 'tiili', llaatta: 'laatta', lvalko: 'valko', lnysty: 'nysty', lkansi: 'kansi' };
export function pintaM(M, n) { const x = M[n] ||= new THREE.MeshStandardMaterial({ map: kuvat()[PINNAT[n]], roughness: .88, side: DS, ...(n === 'lkansi' ? PO(-2) : {}) }); x.userData.kartta ||= x.map; return x; }
// lumi ja märkyys samoihin pintoihin
export function pinnatSaa(M, sn, w) { for (const [n, c] of [['nurmirata', '#e3e8ee'], ['sepeli', '#cfd4da']]) { const m = M[n]; if (!m) continue; m.userData.vari ||= m.color.getHexString(); m.userData.kuva_ ||= m.map; const k = sn && n === 'nurmirata' ? null : m.userData.kuva_; if (m.map !== k) { m.map = k; m.needsUpdate = true; } m.color.set(sn ? c : '#' + m.userData.vari); } for (const n in M) { const m = M[n], t = m?.userData?.talvi; if (typeof t !== 'string') continue; // luku on lumipinnan peitto, ei väri
    m.userData.kartta ||= m.map; const k = sn ? null : m.userData.kartta; if (m.map !== k) { m.map = k; m.needsUpdate = true; } m.color.set(sn ? t : w > .8 ? '#8f8d8a' : '#ffffff'); m.roughness = w > .8 ? .3 : .92; } for (const n in PINNAT) { const m = M[n]; if (!m) continue; const k = sn && n !== 'lgran' ? null : m.userData.kartta; if (m.map !== k) { m.map = k; m.needsUpdate = true; } m.color.set(sn ? (n === 'lgran' ? '#dfe3e8' : n === 'lkansi' ? '#d3d8de' : '#dfe4ea') : w > .8 ? '#8f8d8a' : '#ffffff'); m.roughness = w > .8 ? .4 : .88; } if (M.siltaV) { const m = M.siltaV; m.userData.kartta ||= m.map; const k = sn ? null : m.userData.kartta; if (m.map !== k) { m.map = k; m.needsUpdate = true; } m.color.set(sn ? '#dde2e8' : w > .8 ? '#8f8d8a' : '#ffffff'); m.roughness = w > .8 ? .35 : .9; } if (M.sauma) M.sauma.color.set(sn ? '#9ea3a8' : '#4a4a4a'); }

export function laituri(W, s, add, M, pika) {
  const P = (o, k, y) => [o.x - o.dz * k, y, o.z + o.dx * k], A = 1.42, B = 4.7, h = .25, b = {}, R = (n, a, c, s0, s1, k0, y0, k1, y1, su, sv, v0 = 0) => { const d = Math.hypot(k1 - k0, y1 - y0) / sv; nel(b[n] ||= nauhat(), P(a, k0, y0), P(a, k1, y1), P(c, k1, y1), P(c, k0, y0), [s0 / su, v0, s0 / su, v0 + d, s1 / su, v0 + d, s1 / su, v0]); };
  let a = { ...W.at(s - 30) }; const pää = (o, sg) => { const t = b.lgran ||= nauhat(); nel(t, P(o, A, -.1), P(o, B, -.1), P(o, B, h), P(o, A, h), [0, 0, 3, 0, 3, .9, 0, .9]); };
  pää(a); for (let u = -28; u <= 2; u += 2) { const c = { ...W.at(s + u) }, s0 = u - 2 + 30, s1 = u + 30;
    R('lgran', a, c, s0, s1, A, -.1, A, h, 1.2, .38); R('lgran', a, c, s0, s1, A, h, A + .3, h, 1.2, .38);
    if (pika) { R('lvalko', a, c, s0, s1, A + .3, h, A + .62, h, .64, .32); R('lnysty', a, c, s0, s1, A + .62, h, A + .92, h, .3, .3); R('llaatta', a, c, s0, s1, A + .92, h, B, h, 2.4, 2.4); }
    else { R('lvalko', a, c, s0, s1, A + .3, h, A + .58, h, .56, .28); R('ltiili', a, c, s0, s1, A + .58, h, B, h, 1.68, 1.68); }
    R('lgran', a, c, s0, s1, B, h, B, -.1, 1.2, .38); a = c; } pää(a);
  for (const n in b) add(verkko(b[n]), pintaM(M, n));
}
// huomiolaatat ja valkoinen reuna bussipysäkin reunakiveen; vain kohdat, jotka ovat varmasti jalkakäytävällä
export function bussireuna(W, t, add, M) {
  const b = { lnysty: nauhat() }, P = (o, k) => [o.x - o.dz * k, .137, o.z + o.dx * k], ok = o => !W.reitilla(o.x - o.dz * (t.k + .1), o.z + o.dx * (t.k + .1)) && W.cell(o.x - o.dz * (t.k + .5), o.z + o.dx * (t.k + .5)) !== 1; let a = { ...W.at(Math.max(0, t.s - 3)) };
  for (let u = -2; u <= 0; u++) { const c = { ...W.at(Math.max(0, t.s + u)) }; if (ok(a) && ok(c)) { const s0 = u + 2, s1 = u + 3; if (u > -2) nel(b.lnysty, P(a, t.k - .1), P(a, t.k + .5), P(c, t.k + .5), P(c, t.k - .1), [s0 / .3, 0, s0 / .3, 2, s1 / .3, 2, s1 / .3, 0]); } a = c; }
  for (const n in b) if (b[n].p.length) add(verkko(b[n], 1), pintaM(M, n));
}
