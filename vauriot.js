// Vauriot: pelti painuu osumakohdasta, lasi säröilee, valot, peilit ja kamerat rikkoutuvat, keula savuaa
import * as THREE from 'three';
import { clamp, rnd } from './maailma.js';
const V3 = THREE.Vector3, N = 6;

// ---------- lommot varjostimessa: maalipinnan muoto, naarmut ja paljas pelti ----------
export const vauUni = () => ({ vP: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, vD: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, vN: { value: 0 } });
export function lommoGL(s, u) {
  Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKx,vKy,vKz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKx=normalMatrix[0];vKy=normalMatrix[1];vKz=normalMatrix[2];');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vKx,vKy,vKz;uniform vec4 vP[${N}],vD[${N}];uniform int vN;float vaM;vec3 vaG;
float obn3(vec3 p){return (obn(p.xy)+obn(p.yz+17.)+obn(p.zx+5.))/3.;}
void vaurio(){vaM=0.;vaG=vec3(0.);if(vN==0)return;for(int i=0;i<${N};i++){if(i>=vN)break;vec3 e=vD[i].xyz,q=vOb-vP[i].xyz;float al=dot(q,e),r=vP[i].w*1.25;q-=e*al;if(abs(e.x)>.5)q.z*=.42;float u=dot(q,q)/(r*r);if(u<1.&&abs(al)<1.3){float w=1.-u,d=vD[i].w;vaM=max(vaM,w*min(1.,.35+d*4.));vaG-=q*(4.*d*w/(r*r))*2.;}}
if(vaM>0.){vec3 p=vOb*6.5;float c=obn3(p);vaG+=(vec3(obn3(p+vec3(.6,0.,0.)),obn3(p+vec3(0.,.6,0.)),obn3(p+vec3(0.,0.,.6)))-c)*3.4*vaM;}}`)
    .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(vaM>0.&&gl_FrontFacing){normal=normalize(normal+vKx*vaG.x+vKy*vaG.y+vKz*vaG.z);nonPerturbedNormal=normal;}')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vaM>0.)roughnessFactor=mix(roughnessFactor,.62,min(1.,vaM*1.3));')
    .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
vaurio();if(vaM>0.&&gl_FrontFacing){float l=vOb.x+vOb.z,yy=vOb.y+(obn(vec2(l*1.1,vOb.y*2.))-.5)*.5+l*.05,a=smoothstep(.68,.78,obn(vec2(yy*62.,l*2.6))*.6+obn(vec2(yy*170.,l*7.))*.4+vaM*.1)*smoothstep(.38,.62,obn(vec2(l*2.3+3.,vOb.y*4.))),b=smoothstep(.6,.67,obn(vec2(vOb.y*7.,l*6.))*.6+obn(vec2(vOb.y*23.,l*19.))*.4+(vaM-.6)*.35);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.41,.42),a*smoothstep(.1,.5,vaM)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.08,.075),b*smoothstep(.3,.8,vaM)*.8);diffuseColor.rgb*=1.-.28*vaM;}`);
}

// ---------- muun liikenteen autot: keula, perä tai kylki painuu kasaan ----------
// vau = (keula + / perä -, kylki, auton puolikas pituus)
export function rypistyva(m) {
  if (m.userData.ryp) return m; m.userData.ryp = 1; const v = m.onBeforeCompile, k = m.customProgramCacheKey();
  m.onBeforeCompile = function (s, r) { v?.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 vau;float vh(vec3 p){return fract(sin(dot(floor(p*3.7),vec3(12.9,78.2,37.7)))*43758.5);}').replace('#include <begin_vertex>', `#include <begin_vertex>
if(vau.z>0.){float zz=position.z,xx=position.x,h=vh(position);if(vau.x>0.){float k=smoothstep(-vau.z+1.,-vau.z,zz);transformed.z+=k*vau.x*(.27+.17*h);transformed.y+=k*(1.-k)*vau.x*.75*smoothstep(.55,.8,position.y);transformed.x*=1.+k*vau.x*.07*(h-.3);}
if(vau.x<0.){float k=smoothstep(vau.z-.9,vau.z,zz);transformed.z+=k*vau.x*(.24+.15*h);transformed.y+=k*(1.-k)*-vau.x*.4*smoothstep(.6,.9,position.y);}
if(vau.y!=0.){float g=sign(vau.y),k=smoothstep(.45,.85,xx*g)*exp(-zz*zz*.55);transformed.x-=g*abs(vau.y)*k*(.2+.12*h);}}`);
    if (s.vertexShader.includes('#include <beginnormal_vertex>')) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
if(vau.z>0.){float k=vau.x>0.?smoothstep(-vau.z+1.5,-vau.z+.2,position.z)*vau.x:vau.x<0.?smoothstep(vau.z-1.3,vau.z-.2,position.z)*-vau.x:smoothstep(.45,.85,position.x*sign(vau.y))*exp(-position.z*position.z*.55)*abs(vau.y);objectNormal=normalize(objectNormal+k*.85*(vec3(vh(position),vh(position+3.),vh(position+7.))-.5));}`);
  };
  m.customProgramCacheKey = () => k + '|ryp'; return m;
}
export const vauAttr = (g, n) => { const h = new THREE.BufferGeometry(); h.index = g.index; for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.boundingSphere = g.boundingSphere; const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); a.setUsage(THREE.DynamicDrawUsage); h.setAttribute('vau', a); return h; };

// ---------- pinnat ----------
let SIEMEN = 1; const sat = () => { SIEMEN = SIEMEN * 16807 % 2147483647; return SIEMEN / 2147483647; };
function kangas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function sarot(g, w, h, iskut, koko) { // [x, y, voima] 0..1
  g.lineCap = 'round'; for (const [ix, iy, v] of iskut) { const X = ix * w, Y = iy * h, R = koko * (.35 + v * .9), n = 9 + v * 12 | 0, S = [];
    for (let i = 0; i < n; i++) { let a = (i + sat() * .7) / n * 6.283, x = X, y = Y, L = R * (.45 + sat() * .75), p = [[x, y]]; for (let l = 0; l < L; l += 16) { a += (sat() - .5) * .13; x += Math.cos(a) * 16; y += Math.sin(a) * 16; p.push([x, y]); } S.push(p); }
    const veto = (p, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
    for (const p of S) { veto(p.map(q => [q[0] + 1.6, q[1] + 1.6]), 2.4, 'rgba(18,26,30,.5)'); veto(p, 1.7, 'rgba(236,244,247,.92)'); veto(p.slice(0, 1 + p.length * .4 | 0), 3, 'rgba(236,244,247,.7)'); }
    for (let r = 1; r < 2 + v * 7; r++) for (let i = 0; i < n; i++) { const a = S[i], b = S[(i + 1) % n], k = r * r * .34 + r * .7 | 0; if (a[k] && b[k] && sat() < .8) veto([a[k], [(a[k][0] + b[k][0]) / 2 + (X - a[k][0]) * .06, (a[k][1] + b[k][1]) / 2 + (Y - a[k][1]) * .06], b[k]], 1.3, 'rgba(228,238,242,.75)'); }
    const G = g.createRadialGradient(X, Y, 0, X, Y, 26 + v * 40); G.addColorStop(0, 'rgba(240,247,250,.95)'); G.addColorStop(.35, 'rgba(230,240,244,.5)'); G.addColorStop(1, 'rgba(230,240,244,0)'); g.fillStyle = G; g.beginPath(); g.arc(X, Y, 26 + v * 40, 0, 7); g.fill(); }
}
const savuKuva = () => kangas(128, 128, g => { for (let i = 0; i < 26; i++) { const x = 64 + (Math.random() - .5) * 54, y = 64 + (Math.random() - .5) * 54, r = 14 + Math.random() * 24, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.17)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });

const PAINO = { rakennus: [1.5, 1.15, .72], auto: [.95, .78, .6], parkki: [.8, .72, .5], pylväs: [1.15, .8, .34], puu: [1.3, .85, .42], kivi: [1.3, .55, .45], suisto: [1.1, .5, .7], raapaisu: [.4, .8, .5] }; // voima, korkeus, säde

export function teeVauriot(S, { LASI, toast }) {
  let bus = null, K = 100, D = [], alkup = new Map(), osat = {}, lisat = [], isk = [], saro = null, huu = null, savu = [], savuT = null, siruja = null, sT = 9, voi = true;
  const nolla = () => ({ valo: { '-1': 0, 1: 0 }, peili: { '-1': 0, 1: 0 }, lasi: 0, poltin: 0 });
  const runko = () => bus?.body, keulaZ = () => bus.tuuli ? bus.tuuli.f(0, 1.0) : -4, taka = () => bus.niv ? 1.7 : bus.ratikka ? bus.osat[0].L / 2 : 3.4, LEV = () => bus.metro ? 1.6 : bus.ratikka ? 1.2 : 1.26;
  const maalit = () => { const o = []; runko()?.traverse(x => { const u = x.material?.userData?.vau; if (u && !o.includes(u)) o.push(u); }); return o; };

  function palauta() { // ehjä ajoneuvo
    for (const [g, a] of alkup) { g.attributes.position.array.set(a); g.attributes.position.needsUpdate = true; } alkup.clear(); if (bus) for (const u of maalit()) u.vN.value = 0;
    for (const x of lisat) { x.removeFromParent(); x.geometry?.dispose(); x.material?.dispose?.(); } lisat = []; if (saro) { saro.removeFromParent(); saro.geometry.dispose(); saro.material.map.dispose(); saro.material.dispose(); saro = null; }
    D = []; isk = []; osat = nolla(); K = 100; if (bus?.spot) { bus.spot.position.x = 0; }
  }
  function aseta(b) { if (bus !== b) { alkup.clear(); lisat = []; saro = null; if (huu) { huu.removeFromParent(); huu.geometry.dispose(); huu = null; } } bus = b; palauta(); for (const s of savu) s.visible = false; if (siruja) siruja.visible = false; }

  // pinnan verteksit painuvat sisään
  function paina(p, d, r, syv) {
    const q = new V3(), e = d; runko().traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.vauOhi || o.renderOrder > 4) return; for (let x = o; x && x !== runko(); x = x.parent) if (x === bus.cab || x.position.lengthSq() || x.rotation.x || x.rotation.y || x.rotation.z) return;
      const g = o.geometry, P = g.attributes.position; let muu = 0; if (!P || P.isInterleavedBufferAttribute) return; const A = P.array;
      for (let i = 0; i < P.count; i++) { q.set(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]).sub(p); const al = q.dot(e); if (Math.abs(al) > 1.1) continue; q.addScaledVector(e, -al); if (Math.abs(e.x) > .5) q.z *= .42; const u = q.lengthSq() / (r * r); if (u >= 1) continue;
        if (!muu) { muu = 1; if (!alkup.has(g)) alkup.set(g, A.slice()); } const w = (1 - u) * (1 - u), k = syv * w * (.8 + .4 * Math.sin(q.x * 13 + q.y * 9 + q.z * 11)); A[i * 3] += e.x * k; A[i * 3 + 1] += e.y * k - syv * w * .12; A[i * 3 + 2] += e.z * k; }
      if (muu) P.needsUpdate = true; });
  }
  function lyhty(s) { // linssi irtoaa kotelostaan
    if (osat.valo[s]) return; osat.valo[s] = 1; runko().traverse(o => { if (!o.isMesh || o.material !== bus.l.head) return; const P = o.geometry.attributes.position, A = P.array; if (!alkup.has(o.geometry)) alkup.set(o.geometry, A.slice()); for (let i = 0; i < P.count; i++) if (A[i * 3] * s > .02) A[i * 3 + 2] += .3; P.needsUpdate = true; });
  }
  function peili(s) { if (osat.peili[s]) return; osat.peili[s] = 1;
    for (const p of bus.peilit || []) { if (!p.m || p.sisa) continue; const x = p.kohta ? p.kohta.x : p.m.position.x; if (x * s < 0) continue; const a = p.m.geometry.parameters, kam = !!p.kohta, t = kangas(256, 256, (g, w, h) => { if (kam) { g.fillStyle = '#05080a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const l = Math.random() * 70 | 0; g.fillStyle = `rgb(${l},${l + 4},${l + 6})`; g.fillRect(Math.random() * w, Math.random() * h, 5, 1.5); } g.fillStyle = '#ffb000'; g.font = '700 30px Barlow, Arial'; g.textAlign = 'center'; g.fillText('EI KUVAA', w / 2, h / 2); } else sarot(g, w, h, [[.35 + Math.random() * .3, .4 + Math.random() * .25, .8]], 190); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(a.width, a.height), new THREE.MeshBasicMaterial({ map: t, transparent: !kam })); m.position.z = .006; m.userData.vauOhi = 1; p.m.add(m); lisat.push(m); } }
  function lasi(x, y, v) { // tuulilasin säröt, lisääntyvät iskuista
    const g0 = LASI.pinta?.(); if (!g0) return; osat.lasi = Math.min(3, osat.lasi + (v > .75 ? 2 : 1)); isk.push([x, y, v]); if (isk.length > 4) isk.shift();
    const t = kangas(1024, 512, (g, w, h) => { SIEMEN = 77; sarot(g, w, h, isk, 330); if (osat.lasi > 2) { g.strokeStyle = 'rgba(232,240,244,.5)'; g.lineWidth = 1; for (let i = 0; i < 420; i++) { const X = isk[0][0] * w + (sat() - .5) * 620, Y = h * (1 - 0) * sat(); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + (sat() - .5) * 60, Y + (sat() - .5) * 60); g.stroke(); } } });
    if (!saro) { saro = new THREE.Mesh(g0, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); saro.position.z = -.012; saro.renderOrder = 7; saro.userData.vauOhi = 1; saro.frustumCulled = false; runko().add(saro); } else g0.dispose(); saro.material.map?.dispose(); saro.material.map = t; saro.material.needsUpdate = true;
  }
  function sirut(p, n, vx, vz) { // lasin ja muovin palat lentävät tielle
    if (!siruja) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.05, 0, 0, .06, 0, .02, .01, .015, .07, -.05, 0, 0, .01, .015, .07, .06, 0, .02], 3)); g.computeVertexNormals(); siruja = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .25, side: THREE.DoubleSide }), 60); siruja.frustumCulled = false; siruja.o = []; S.add(siruja); }
    const c = new THREE.Color(), L = ['#dfe8ea', '#c8d4d8', '#17191b', '#22262a', '#b9c6ca', '#a8551a']; siruja.o = []; for (let i = 0; i < 60; i++) siruja.o.push(i < n ? { p: new V3(p.x + rnd(-.5, .5), p.y + rnd(-.3, .3), p.z + rnd(-.5, .5)), v: new V3(vx * rnd(.2, 1) + rnd(-2.4, 2.4), rnd(.5, 3.4), vz * rnd(.2, 1) + rnd(-2.4, 2.4)), r: rnd(6), w: rnd(-9, 9), k: rnd(.3, .95) } : null);
    siruja.o.forEach((o, i) => siruja.setColorAt(i, c.set(L[i % L.length]))); siruja.instanceColor.needsUpdate = true; sT = 0; siruja.visible = true; siruja.maa = p.maa || 0;
  }
  const m4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), eu = new THREE.Euler(), sk = new V3(), w1 = new V3();
  // o: { v m/s, laji, x, z maailman piste tai puuttuu, sivu -1..1, P }
  function isku(o) {
    if (!bus || !voi) return null; const [vo, y0, r0] = PAINO[o.laji] || PAINO.auto, kisko = bus.ratikka, v = o.v, taakse = o.taakse; bus.G.updateMatrixWorld(true); const kz = keulaZ(), lev = LEV(); let sivu = o.sivu ?? rnd(-.7, .7), z = kz, kylki = 0;
    if (o.x !== undefined) { w1.set(o.x, 0, o.z); runko().worldToLocal(w1); sivu = clamp(w1.x / lev, -1, 1); if (w1.z > kz + .75) { kylki = Math.sign(w1.x) || 1; z = clamp(w1.z, kz + .8, taka()); } }
    if (taakse) { kylki = 0; }
    const teho = v * vo * (kisko ? .72 : 1), hav = clamp(teho * teho * .42 * (kylki ? .5 : 1), .6, 72); K = Math.max(0, K - hav); if (o.P) o.P.lok.vaurio = Math.max(o.P.lok.vaurio || 0, Math.round(100 - K));
    const syv = clamp(teho * .034 + .015, .03, .36), r = r0 * (1 + clamp(teho * .035, 0, .5)), y = y0 + (bus.metro ? .55 : 0), X = sivu * (lev - .22), p = kylki ? new V3(kylki * lev, y, z) : new V3(X, y, bus.tuuli.f(X, y)), e = kylki ? new V3(-kylki, 0, 0) : new V3(0, 0, 1);
    if (!taakse) { paina(p, e, r, syv); D.push([p, e, r, syv]); if (D.length > N) D.shift(); for (const u of maalit()) { D.forEach(([a, b, c, d], i) => { u.vP.value[i].set(a.x, a.y, a.z, c); u.vD.value[i].set(b.x, b.y, b.z, d); }); u.vN.value = D.length; } }
    const s = sivu < 0 ? -1 : 1, uusi = []; if (!kylki && !taakse) { if (teho > 3.4 && Math.abs(sivu) > .25 || teho > 8) { if (!osat.valo[s]) uusi.push((s < 0 ? 'vasen' : 'oikea') + ' ajovalo'); lyhty(s); if (teho > 9) lyhty(-s); } if (teho > 5.2 || o.laji === 'rakennus' && teho > 4) { if (!osat.lasi) uusi.push('tuulilasi'); lasi(clamp(.5 + sivu * .32 + rnd(-.05, .05), .1, .9), rnd(.45, .75), clamp(teho / 11, .3, 1)); } }
    if ((Math.abs(sivu) > .72 || kylki) && teho > 2.6 && z < kz + 2.4) { if (!osat.peili[s]) uusi.push(bus.ratikka ? 'peilikamera' : 'peili'); peili(s); }
    if (teho > 2) { const q = kylki ? new V3(kylki * (lev + .1), y, z) : new V3(X, y, kz - .15); runko().localToWorld(q); q.maa = o.P?.y || 0; const th = o.P?.th || 0; sirut(q, Math.min(60, 8 + teho * 5 | 0), -Math.sin(th) * v * .6, -Math.cos(th) * v * .6); }
    if (uusi.length && toast) toast('Rikki meni ' + uusi.join(' ja '), 0); return { hav, uusi };
  }
  // osuma toiseen autoon: missä kohdassa sen koria pelaaja on
  function auto(a, L, v, x, z) { const dx = a.dx ?? -Math.sin(a.th), dz = a.dz ?? -Math.cos(a.th), X = x - a.x, Z = z - a.z, f = X * dx + Z * dz, s = -X * dz + Z * dx, m = clamp(v * .095, .12, 1); a.vau ??= [0, 0]; if (Math.abs(f) / L > Math.abs(s) / .9 * .55) a.vau[0] = clamp(a.vau[0] + Math.sign(f) * m, -1, 1); else a.vau[1] = clamp(a.vau[1] + Math.sign(s) * m, -1, 1); }

  function paivita(dt, P, o) { // o: yo, v, ulkona (kamera), pese
    if (!bus) return; const l = osat.valo, a = l[-1] || osat.poltin === -1, b = l[1] || osat.poltin === 1; if (bus.spot && (a || b)) { bus.spot.intensity *= a && b ? 0 : .52; bus.spot.position.x = a && b ? 0 : a ? .8 : -.8; bus.spot.target.position.x = bus.spot.position.x * 1.3; if (a && b) bus.l.head.emissiveIntensity = .02; } else if (bus.spot) bus.spot.position.x = 0;
    const kirk = .1 + (1 - o.yo) * .9; if (saro) saro.material.color.setScalar(kirk);
    if (huu || o.huuru > .01) { if (!huu) { const g = LASI.pinta?.(); if (g) { huu = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, map: kangas(256, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.98)'); q.addColorStop(.75, 'rgba(255,255,255,.93)'); q.addColorStop(1, 'rgba(255,255,255,.6)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; for (const m of [0, 1]) { const e = c.createLinearGradient(m ? w : 0, 0, m ? w * .84 : w * .16, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(0, 0, w, h); } }) })); huu.position.z = -.07; huu.renderOrder = 6; huu.userData.vauOhi = 1; huu.frustumCulled = false; runko().add(huu); } } if (huu) { huu.visible = o.huuru > .01 && !o.ulkona; huu.material.opacity = clamp(o.huuru, 0, 1) * .72; huu.material.color.setRGB(.66, .7, .72).multiplyScalar(kirk); } }
    // savu ja höyry
    const m = Math.max(K < 32 ? clamp((36 - K) / 26, .3, 1) : 0, o.hoyry || 0); if (m > 0 && !savu.length) { savuT = savuKuva(); for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: savuT, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.t = 9; S.add(s); savu.push(s); } }
    if (savu.length) { let uusia = 0; savu.T = (savu.T || 0) + dt * m * 11; if (savu.T > 1) { uusia = savu.T | 0; savu.T -= uusia; } const musta = (o.hoyry || 0) < .1; for (const s of savu) { s.t += dt; if (s.t > s.max || !(s.max > 0)) { s.visible = false; if (uusia > 0 && m > 0) { uusia--; s.t = 0; s.max = rnd(1.6, 2.9); const y = bus.metro ? 1.3 : .85; w1.set(rnd(-.7, .7), y, keulaZ() - .28); bus.G.updateMatrixWorld(); runko().localToWorld(w1); s.position.copy(w1); s.vx = -Math.sin(P.th) * P.v * .55 + rnd(-.25, .25); s.vz = -Math.cos(P.th) * P.v * .55 + rnd(-.25, .25); s.vy = rnd(.8, 1.5); s.material.rotation = rnd(6); s.visible = true; s.sav = musta ? rnd(.16, .34) : rnd(.85, 1); } continue; }
      const u = s.t / s.max; s.position.x += s.vx * dt; s.position.y += s.vy * dt; s.position.z += s.vz * dt; s.vx *= 1 - dt; s.vz *= 1 - dt; s.scale.setScalar(.7 + u * 3); s.material.opacity = 1 * Math.min(1, u * 6) * (1 - u) * (o.ulkona ? 1 : .6); s.material.color.setScalar(s.sav * (.12 + (1 - o.yo) * .88)); } }
    if (siruja?.visible && sT < 40) { sT += dt; if (sT < 2.2) { siruja.o.forEach((q, i) => { if (!q) { m4.makeScale(0, 0, 0); siruja.setMatrixAt(i, m4); return; } const y = siruja.maa + .03; if (q.p.y > y || q.v.y > 0) { q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt); q.r += q.w * dt; if (q.p.y < y) { q.p.y = y; q.v.y = q.v.y < -2 ? -q.v.y * .25 : 0; q.v.x *= .5; q.v.z *= .5; } } m4.compose(q.p, qu.setFromEuler(eu.set(q.p.y > y ? q.r : 0, q.r, 0)), sk.setScalar(q.k)); siruja.setMatrixAt(i, m4); }); siruja.instanceMatrix.needsUpdate = true; } } else if (siruja) siruja.visible = false;
  }
  return {
    aseta, isku, auto, paivita, korjaa() { palauta(); for (const s of savu) s.max = Math.min(s.max || 0, s.t + .5); }, get kunto() { return K; }, set kunto(v) { K = v; }, get osat() { return osat; }, poltin(s) { osat.poltin = s; }, sallittu(v) { voi = v; },
    // vaikutus ajoon
    get teho() { return K > 55 ? 1 : K > 32 ? .8 : K > 12 ? .55 : K > 0 ? .3 : 0; }, get jarru() { return K > 40 ? 1 : K > 15 ? .85 : .7; }, get vmax() { return K > 32 ? 99 : K > 12 ? 11.2 : K > 0 ? 5.6 : 0; }
  };
}
