// Renkaista nouseva vesisumu, kura ja lumipöly. Mitä kovempi vauhti ja märempi tie, sitä isompi pilvi
import * as THREE from 'three';
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), R = Math.random;
export function teeRoiskeet(S) {
  const N = 1500, X = new Float32Array(N * 3), V = new Float32Array(N * 3), D = new Float32Array(N * 4), I = new Float32Array(N * 4), g = new THREE.BufferGeometry(); // D: ikä, kesto, koko, kasvu; I: koko, peitto, laji, kierto
  g.setAttribute('position', new THREE.BufferAttribute(X, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('ro', new THREE.BufferAttribute(I, 4).setUsage(THREE.DynamicDrawUsage));
  const U = { ko: { value: 600 }, va: { value: new THREE.Color() }, ku: { value: new THREE.Color('#4a4034') }, yo: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: U, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'attribute vec4 ro;uniform float ko;varying vec3 q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=ro.x<=0.?0.:clamp(ro.x*ko/max(.3,-p.z),1.,420.);q=vec3(ro.y*smoothstep(.5,2.6,-p.z),ro.z,ro.w);}',
    fragmentShader: `varying vec3 q;uniform vec3 va,ku;uniform float yo;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 u=gl_PointCoord-.5;float r=length(u)*2.;if(r>1.)discard;float c=cos(q.z),s=sin(q.z);vec2 w=mat2(c,s,-s,c)*u;float a;vec3 v;
     if(q.y>1.5){a=smoothstep(1.,.55,r);v=q.y>2.5?va*1.05+.05:ku*(dot(va,vec3(.33))*1.5+.03);}else{float t=n(w*4.+q.z*3.)*.6+n(w*10.+q.z)*.4;a=smoothstep(1.,.1,r)*smoothstep(.2,.8,t+.28*(1.-r));v=q.y>.5?va*1.12+vec3(.05,.055,.065):va*.8+vec3(.015,.018,.022);}gl_FragColor=vec4(v,a*q.x);}` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; pts.visible = false; S.add(pts); let k = 0, elossa = 0;
  const uusi = (x, y, z, vx, vy, vz, kesto, koko, kasvu, peitto, laji) => { const i = k; k = (k + 1) % N; X[i * 3] = x; X[i * 3 + 1] = y; X[i * 3 + 2] = z; V[i * 3] = vx; V[i * 3 + 1] = vy; V[i * 3 + 2] = vz; D[i * 4] = 0; D[i * 4 + 1] = kesto; D[i * 4 + 2] = koko; D[i * 4 + 3] = kasvu; I[i * 4 + 1] = 0; I[i * 4 + 2] = laji; I[i * 4 + 3] = R() * 6.28; V[i * 3] += 0; I[i * 4] = 0; g.userData[i] = peitto; };
  // raitiovaunun pyörät: kiskourassa oleva vesi ja loska puristuvat terävinä viuhkoina sivuille, pakkaslumi pöllyää ilmavirrassa ja kiskolle kertynyt lumi ja jää murskaantuvat kappaleiksi
  function kisko(a, v, vo, o) {
    const s = R() < .5 ? -1 : 1, u = (R() - .5) * 1.9, x = a.x + a.dx * u - a.dz * s * .54, z = a.z + a.dz * u + a.dx * s * .54, y = (a.y || 0) + .05, si = s * (1.6 + R() * 3.6) * (.5 + .5 * Math.min(1.4, vo + .3)), e = v * (.15 + R() * .3), vx = a.dx * e - a.dz * si, vz = a.dz * e + a.dx * si, q = R();
    if (o.lumi) {
      if (q < .5 - .3 * o.sohjo) { const h = R() * 1.1, w = s * (1.15 + R() * .25), t = a.dx * v * (.45 + R() * .35), t2 = a.dz * v * (.45 + R() * .35); uusi(a.x + a.dx * u * 2 - a.dz * w, y + h * .5, a.z + a.dz * u * 2 + a.dx * w, t - a.dz * s * R() * .9, .3 + R() * .9, t2 + a.dx * s * R() * .9, 1.2 + R() * 1.2, .4 + R() * .45, 1.8 + vo, .15 + .2 * cl(vo, 0, 1), 1); }
      else if (R() < o.sohjo * .75) uusi(x, y, z, vx, .7 + R() * 1.7, vz, .4 + R() * .3, .04 + R() * .07, 0, .9, 2);
      else uusi(x, y, z, vx * .9, .9 + R() * 2, vz * .9, .45 + R() * .35, .03 + R() * R() * .11, 0, .95, 3);
    } else if (q < .68) { const ny = 1.3 + R() * 1.9, ke = .45 + R() * .35; for (let i = 0; i < 5; i++) { const h = 1.35 - i * .16 + R() * .06; uusi(x, y, z, a.dx * e - a.dz * si * h, ny * h, a.dz * e + a.dx * si * h, ke, .02 + R() * .035 + i * .004, .03, .75, 3); } } // terävä suihku: pisarajono samaan suuntaan
    else if (q < .76) uusi(x, y, z, vx, .5 + R() * 1.2, vz, .35 + R() * .25, .03 + R() * .035, 0, .8, 2);
    else uusi(x, y + .05, z, vx * .8, .9 + R() * 1.1, vz * .8, .5 + R() * .4, .3 + R() * .25, 1.9, .28 + .22 * cl(vo, 0, 1), 0);
  }
  // autot: [{ x, z, y, dx, dz (kulkusuunta), v, w (puolileveys), ta (taka-akselin etäisyys keskeltä taakse), et (etuakseli eteen), iso }]
  function paivita(dt, o) { // o: autot, marka, lumi, sohjo, kam (sijainti), laatu, vari, tuuli {x,z}, korkeus (näytön pikselit)
    const te = Math.max(o.marka, o.lumi ? .85 : 0); if (te > .12 && dt > 0) { const lk = [.4, .8, 1.15][o.laatu]; for (const a of o.autot) { const v = Math.abs(a.v); if (v < 3.2) { a.ref.roA = 0; continue; } const d = Math.hypot(a.x - o.kam.x, a.z - o.kam.z); if (d > 75) continue; const vo = cl((v - 3) / 10, 0, 1.5) ** 1.4 * te * a.iso; a.ref.roA = Math.min(9, (a.ref.roA || 0) + dt * vo * lk * (a.rai && !o.lumi ? 2.4 : 1) * (d > 40 ? 30 : 95));
      while (a.ref.roA >= 1) { a.ref.roA--; if (a.rai) { kisko(a, v, vo, o); continue; } const s = R() < .5 ? -1 : 1, taka = R() < .72, u = taka ? -a.ta - .35 : a.et - .4, x = a.x + a.dx * u - a.dz * s * a.w * (.8 + R() * .3), z = a.z + a.dz * u + a.dx * s * a.w * (.8 + R() * .3), y = (a.y || 0) + .12 + R() * .2, si = s * (.2 + R() * 1.1) * (taka ? .7 : 1.3), ve = v * (.35 + R() * .3);
        if (R() < (o.lumi ? .1 + .25 * o.sohjo : .2)) uusi(x, y, z, a.dx * v * .45 - a.dz * si * 1.6, 1.2 + R() * 2.2, a.dz * v * .45 + a.dx * si * 1.6, .45 + R() * .3, .035 + R() * .05, 0, .85, 2); // kura ja sohjo lentävät pisaroina
        else if (o.lumi) uusi(x, y + .1, z, a.dx * ve - a.dz * si, .5 + R() * 1.1, a.dz * ve + a.dx * si, 1.1 + R() * 1.1, .55 + R() * .45, 1.9 + vo * 1.2, .22 + .24 * cl(vo, 0, 1), 1); // lumipöly leijailee
        else uusi(x, y, z, a.dx * ve - a.dz * si, .7 + R() * 1.5, a.dz * ve + a.dx * si, .6 + R() * .7, .42 + R() * .4, 2 + vo * 1.3, .2 + .24 * cl(vo, 0, 1), 0); } } }
    if (!elossa && !(te > .12)) { pts.visible = false; return; } elossa = 0; const tx = (o.tuuli?.x || 0) * .3, tz = (o.tuuli?.z || 0) * .3;
    for (let i = 0; i < N; i++) { const q = i * 4, p = i * 3; if (D[q + 1] <= 0) continue; D[q] += dt; const u = D[q] / D[q + 1]; if (u >= 1) { D[q + 1] = 0; I[q] = 0; continue; } elossa++; const la = I[q + 2]; if (la > 1.5) V[p + 1] -= 9.8 * dt; else { const h = Math.exp(-dt * 1.9); V[p] = V[p] * h + tx * (1 - h); V[p + 2] = V[p + 2] * h + tz * (1 - h); V[p + 1] = V[p + 1] * Math.exp(-dt * 2.2) - (la > .5 ? .12 : .45) * dt; } X[p] += V[p] * dt; X[p + 1] = Math.max(.02, X[p + 1] + V[p + 1] * dt); X[p + 2] += V[p + 2] * dt; I[q] = D[q + 2] + D[q + 3] * Math.sqrt(u); I[q + 1] = g.userData[i] * Math.min(1, u * 7) * (1 - u) ** (la > 1.5 ? .4 : 1.3); I[q + 3] += dt * .5; }
    pts.visible = elossa > 0; U.ko.value = o.korkeus; U.va.value.copy(o.vari); g.attributes.position.needsUpdate = g.attributes.ro.needsUpdate = true;
  }
  return { paivita, tyhjaa() { D.fill(0); I.fill(0); pts.visible = false; elossa = 0; }, maara: () => elossa };
}
// kuinka paljon edellä ajava tai vastaantulija heittää kuljettajan tuulilasiin. Palauttaa { lasi 0..1.5, perassa 0..1 }
export function lasiin(P, autot, te, etu, puoli) {
  let l = 0, per = 0; if (te < .12) return { lasi: 0, perassa: 0 }; const fx = -Math.sin(P.th), fz = -Math.cos(P.th), va = Math.abs(P.v); for (const a of autot) { if (a.oma) continue; const dx = a.x - P.x, dz = a.z - P.z, f = dx * fx + dz * fz - etu, s = dx * -fz + dz * fx, v = Math.abs(a.v), su = a.dx * fx + a.dz * fz, k = cl((v - 3) / 10, 0, 1.5) ** 1.4 * te * a.iso;
    if (su > .5) { const e = f - a.ta - .8; if (e > 0 && e < 34 && Math.abs(s) < puoli + 1.4 + e * .04) { const q = k * Math.exp(-e / 11); l += q; per += q; } } else if (su < -.5 && f > -3 && f < 9 && Math.abs(s) < puoli + 3.6) l += k * 1.7 * cl((va + v) / 24, .3, 1.3); } return { lasi: Math.min(1.8, l), perassa: Math.min(1, per) };
}
