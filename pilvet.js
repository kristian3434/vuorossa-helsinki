// Tilavuuspilvet: valonsäde kulkee kolmiulotteisen pilvikerroksen läpi. Koko taivas piirretään taustakuvaan pala kerrallaan, joten pilvet eivät hidasta peliä
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const N = 64; let KOH = null;
// toistuva 3D-kohina: r = pilven muoto (Perlin ja solukohina), g = reunojen hienorakenne
function kohina3() {
  if (KOH) return KOH; let s = 1234567; const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, D = new Uint8Array(N * N * N * 2);
  const solu = n => { const P = new Float32Array(n * n * n * 3); for (let i = 0; i < P.length; i++) P[i] = R(); return (x, y, z) => { x *= n; y *= n; z *= n; const X = x | 0, Y = y | 0, Z = z | 0; let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const i = (((Z + c + n) % n) * n * n + ((Y + b + n) % n) * n + (X + a + n) % n) * 3, dx = X + a + P[i] - x, dy = Y + b + P[i + 1] - y, dz = Z + c + P[i + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } return 1 - Math.min(1, Math.sqrt(m)); }; };
  const hila = n => { const P = new Float32Array(n * n * n); for (let i = 0; i < P.length; i++) P[i] = R(); const f = t => t * t * t * (t * (t * 6 - 15) + 10); return (x, y, z) => { x *= n; y *= n; z *= n; const X = x | 0, Y = y | 0, Z = z | 0, u = f(x - X), v = f(y - Y), w = f(z - Z), g = (a, b, c) => P[((Z + c) % n) * n * n + ((Y + b) % n) * n + (X + a) % n], l = (a, b, t) => a + (b - a) * t; return l(l(l(g(0, 0, 0), g(1, 0, 0), u), l(g(0, 1, 0), g(1, 1, 0), u), v), l(l(g(0, 0, 1), g(1, 0, 1), u), l(g(0, 1, 1), g(1, 1, 1), u), v), w); }; };
  const s1 = solu(4), s2 = solu(8), s3 = solu(16), h1 = hila(4), h2 = hila(8), h3 = hila(16); let i = 0; for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = x / N, b = y / N, c = z / N, p = h1(a, b, c) * .55 + h2(a, b, c) * .3 + h3(a, b, c) * .15, w1 = s1(a, b, c), w2 = s2(a, b, c), w3 = s3(a, b, c), wf = w1 * .625 + w2 * .25 + w3 * .125; D[i++] = Math.max(0, Math.min(255, ((p - (1 - wf) * .62) / (1 - (1 - wf) * .62) * 1.25 + .12) * 255)); D[i++] = Math.min(255, (w2 * .55 + w3 * .45) * 255); }
  { const H = new Float64Array(257); for (let k = 0; k < D.length; k += 2) H[D[k] + 1]++; for (let k = 1; k < 257; k++) H[k] += H[k - 1]; const n = D.length / 2; for (let k = 0; k < D.length; k += 2) D[k] = Math.round((H[D[k]] + H[D[k] + 1]) / 2 / n * 255); } // tasainen jakauma: peitto vastaa säätä
  const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return KOH = t;
}
export function teePilvet(R) {
  let koe = false, PW = 2048, PH = 512; const OSIA = 32, U = { tP0: { value: null }, tP1: { value: null }, pK: { value: 1 }, pW: { value: 0 } }; let T = null, m = null, fq = null, osa = 0, kello = 0, vaihe = 0;
  const luo = () => { koe = window.__testi && !window.__pilviTaysi; if (koe) { PW = 512; PH = 128; } T = [0, 1, 2].map(() => { const t = new THREE.WebGLRenderTarget(PW, PH, { type: THREE.HalfFloatType, depthBuffer: false }); t.texture.wrapS = THREE.RepeatWrapping; return t; }); fq = new FullScreenQuad(m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tK: { value: kohina3() }, t: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, pe: { value: .4 }, tu: { value: new THREE.Vector2(.012, .004) } }, vertexShader: 'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;precision highp sampler3D;in vec2 u;out vec4 ulos;uniform sampler3D tK;uniform float t,pe;uniform vec3 sun;uniform vec2 tu;
    const float A=1.15,Y=2.95,G=6360.;
    float ti(vec3 p,float h,bool tarkka){vec3 q=vec3(p.x+tu.x*t,p.y,p.z+tu.y*t);float paik=texture(tK,vec3(q.xz*.021,.37)).r*.6+texture(tK,vec3(q.zx*.047+.3,.71)).r*.4;
      float ko=clamp(pe+(paik-.5)*.8,0.,1.);float yl=mix(.17,1.,smoothstep(.3,1.05,pe*.75+ko*.35));if(h>yl)return 0.;float pys=smoothstep(0.,.05,h)*smoothstep(yl,yl*.4,h);float b=texture(tK,q*vec3(.17,.16,.17)).r*pys;float d=clamp((b-(1.-ko))/max(ko,.08),0.,1.);d=clamp(d+max(pe-1.,0.)*1.5*pys,0.,1.);if(d<=0.)return 0.;
      if(tarkka){float e=texture(tK,q*vec3(.83,.95,.83)+vec3(0.,t*.0016,0.)).g;e=mix(1.-e,e,clamp(h*5.,0.,1.));d=clamp((d-e*.46*(1.-d*.55))/(1.-e*.46),0.,1.);}return d;}
    float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){float el=u.y*u.y*1.5708,az=u.x*6.2831853,se=sin(el);vec3 v=vec3(cos(az)*cos(el),se,sin(az)*cos(el));float b=G*se,t0=-b+sqrt(b*b+2.*G*A+A*A),t1=-b+sqrt(b*b+2.*G*Y+Y*Y);
      if(el<.012||t0>75.){ulos=vec4(0.,0.,1.,1.);return;}
      float L=min(t1-t0,13.);const int S=${koe ? 26 : 56};float ds=L/float(S),x=t0+ds*(.25+.5*ig(gl_FragCoord.xy)),T=1.,li=0.,am=0.,et=0.,ep=0.;vec3 s=normalize(vec3(sun.x,max(sun.y,.055),sun.z));float mu=dot(v,s);
      float hg=mix(.1194*.75/pow(1.25+1.*(-mu)*.98,1.5)*.9,.0796*.96/pow(1.04+.4*mu,1.5),.45)*7.5;hg=min(hg,2.6);
      for(int i=0;i<S;i++){if(T<.012)break;vec3 p=v*x;float r=sqrt(x*x+2.*x*b+G*G)-G,h=(r-A)/(Y-A);float d=ti(p,h,true);
        if(d>.002){float o=0.,k=.09;vec3 q=p;for(int j=0;j<5;j++){q+=s*k;o+=ti(q,h+(dot(s,vec3(0.,1.,0.))*(k*float(j+1)))/(Y-A),j<2)*k;k*=1.65;}
          float sg=d*13.,a=exp(-sg*ds),be=exp(-o*13.),ms=exp(-o*13.*.24)*.42,pu=mix(1.,1.-exp(-d*9.),.55*clamp(.5-.5*mu,0.,1.)+.15);float w=T*(1.-a);li+=w*(be*hg+ms)*pu;am+=w*(.38+.62*clamp(h,0.,1.));et+=w*x;ep+=w;T*=a;}
        x+=ds;}
      float D=ep>0.?et/ep:0.;ulos=vec4(li,am,T,exp(-D/34.));}` })); };
  const piirra = (t, i, n) => { const tm = R.getRenderTarget(), ac = R.autoClear, w = PW / n; R.autoClear = false; t.scissorTest = true; t.scissor.set(i * w, 0, w, PH); t.viewport.set(0, 0, PW, PH); R.setRenderTarget(t); fq.material = m; fq.render(R); R.setRenderTarget(tm); R.autoClear = ac; t.scissorTest = false; };
  const aseta = (dir, pe, tuuli) => { m.uniforms.sun.value.copy(dir); m.uniforms.pe.value = pe; m.uniforms.t.value = kello; if (tuuli) m.uniforms.tu.value.copy(tuuli); };
  return { U, kohde: () => T[1], get paalla() { return U.pW.value > 0; },
    // koko taivas kerralla: latausruudussa ja sään vaihtuessa
    heti(dir, pe) { if (!T) luo(); aseta(dir, pe); for (let i = 0; i < 4; i++) piirra(T[1], i, 4); U.tP0.value = U.tP1.value = T[1].texture; U.pK.value = 1; U.pW.value = 1; osa = 0; vaihe = 1; },
    pois() { U.pW.value = 0; if (T) { for (const t of T) t.dispose(); fq.dispose(); m.dispose(); T = null; U.tP0.value = U.tP1.value = null; } },
    // joka ruudulla yksi kaistale uutta kuvaa; valmis kuva häivytetään vanhan päälle
    paivita(dt, dir, pe) { if (!T || !U.pW.value) return; kello += dt; if (vaihe) { U.pK.value = Math.min(1, U.pK.value + dt * 1.6); if (U.pK.value >= 1) { vaihe = 0; osa = 0; U.tP0.value = T[1].texture; } return; } if (!osa) aseta(dir, pe); piirra(T[2], osa++, OSIA); if (osa >= OSIA) { const a = T[0]; T[0] = T[1]; T[1] = T[2]; T[2] = a; U.tP0.value = T[0].texture; U.tP1.value = T[1].texture; U.pK.value = 0; vaihe = 1; } } };
}
export const PILVI_GL = `uniform sampler2D tP0,tP1;uniform float pK,pW;
vec4 pilviV(vec3 v){float e=sqrt(asin(clamp(v.y,0.,1.))/1.5708),a=atan(v.z,v.x)/6.2831853;vec2 q=vec2(a<0.?a+1.:a,max(e,.004));return mix(textureLod(tP0,q,0.),textureLod(tP1,q,0.),pK);}`;
