// Lika ajoneuvojen pinnassa: kura, suola ja lumipöly kertyvät ajon, sään ja edellä ajavien mukaan. Yhteiset arvot varjostimille
import * as THREE from 'three';
const C = THREE.Color, cl = (x, a, b) => Math.min(b, Math.max(a, x));
export const OMA = { value: 0 }, MUU = { value: 0 }, OMAL = { value: 0 }, MUUL = { value: 0 }, SAVYU = { value: new C('#3a352d') }, VALUU = { value: 0 };
// lA = kuinka paljon likaa kohdassa on, lL = lumi. o = kohta korissa, n = pinnan suunta, u = likaisuus 0..1, w = lumi 0..1, s = ajoneuvon oma satunnaisuus
export const LIKA_GL = `uniform float uLi,uLiL,uLiV;uniform vec3 uLiS;
float lh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ln_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}
vec2 likaM(vec3 o,vec3 n,float u,float w,float s){vec2 q=abs(n.x)>.6?o.zy:o.xy;q+=s*13.;float a=ln_(q*vec2(.55,1.1)),f=.42*ln_(q*vec2(4.3,6.1)+3.)+.33*ln_(q*vec2(13.,17.)+9.)+.25*ln_(q*vec2(47.,55.)+1.),j=.6*ln_(vec2(q.x*11.,q.y*.7))+.4*ln_(vec2(q.x*29.,q.y*1.3)),pe=smoothstep(.35,.9,n.z),ke=smoothstep(.45,.95,-n.z);
 float ko=.55+u*(1.5+.7*a),al=pow(clamp(1.-(o.y-.25)/ko,0.,1.),1.15);float ta=pe*(1.-smoothstep(.9,4.6,o.y)*.7);float m=max(al,ta*.95);m=max(m*(1.-ke),ke*al*.75);
 m=m*(.66+.68*f)*(.86+.28*a)+.1*f*u;m*=mix(1.,.72+.5*j,.35+.65*uLiV);m=clamp(m*smoothstep(0.,.42,u)*(.5+.55*u),0.,.93);
 float yl=smoothstep(.62,.9,n.y),lu=max(yl*(.35+.9*f),pe*(1.-smoothstep(1.2,4.4,o.y)*.6)*.72*(.4+1.1*f));lu=max(lu,(1.-smoothstep(.25,.95,o.y))*(.35+1.*f)*.8);lu*=smoothstep(.18,.62,f*.7+w*.5);return vec2(m,clamp(lu*w*1.1,0.,.93));}
`;
const vali = { value: null };
// lisää lian mihin tahansa valaistuun materiaaliin. oma = kuljettajan ajoneuvo, inst = liikenteen autot (jokaisella oma likaisuus)
export function likaa(s, oma, inst, dy = 0, ulos = false, pyora = false) { // dy: osan oman nollan korkeus, ulos: vain ulkopinta (ovi)
  Object.assign(s.uniforms, { uLi: oma ? OMA : MUU, uLiL: oma ? OMAL : MUUL, uLiS: SAVYU, uLiV: VALUU });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLo,vLn;varying float vLs;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLo=position+vec3(0.,' + dy.toFixed(3) + ',0.);vLn=normal;vLs=0.;' + (inst ? '\n#ifdef USE_INSTANCING_COLOR\nvLs=fract(sin(dot(instanceColor,vec3(31.7,57.1,83.3)))*417.3);\n#endif' : ''));
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLo,vLn;varying float vLs;\n' + LIKA_GL).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
vec2 lk=gl_FrontFacing${ulos ? '&&vLn.x>-.3' : ''}?${pyora ? 'vec2(clamp(uLi*1.1,0.,.85)*(.35+.4*ln_(vLo.yz*9.)+.4*ln_(vLo.yz*31.+vLo.x*20.)),uLiL*.75*smoothstep(.45,.75,ln_(vLo.yz*14.+3.)*.6+ln_(vLo.yz*37.+vLo.x*20.)*.5))' : `likaM(vLo,vLn,clamp(uLi${inst ? '*(.6+.75*vLs)' : ''},0.,1.),uLiL,vLs)`}:vec2(0.);diffuseColor.rgb=mix(diffuseColor.rgb,uLiS*(.8+.4*ln_(vLo.zy*7.)),lk.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.95),lk.y);roughnessFactor=mix(roughnessFactor,.9,max(lk.x,lk.y));`)
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(lk.x,lk.y);').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-max(lk.x,lk.y);\n#endif');
}
// ikkunat ulkoa: lika tekee lasista himmeän. Tuulilasin pyyhkimet pitävät puhtaana
export function likaaLasi(s, oma, ulko, dy = 0) {
  Object.assign(s.uniforms, { uLi: oma ? OMA : MUU, uLiL: oma ? OMAL : MUUL, uLiS: SAVYU, uLiV: VALUU, uLiU: ulko });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLo,vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLo=position+vec3(0.,' + dy.toFixed(3) + ',0.);vLn=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLo,vLn;uniform float uLiU;\n' + LIKA_GL).replace('#include <dithering_fragment>', `#include <dithering_fragment>
#ifndef FLIP_SIDED
if(gl_FrontFacing&&vLn.z>-.55&&uLiU>.5){vec2 lk=likaM(vLo,vLn,uLi,uLiL*.6,0.);float k=lk.x*.82+uLi*.05;vec3 va=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.0025));vec3 v=mix(uLiS,vec3(.86,.9,.95),lk.y)*va;k=max(k,lk.y);gl_FragColor=vec4(mix(gl_FragColor.rgb,v,k/max(k+gl_FragColor.a*(1.-k),.01)),k+gl_FragColor.a*(1.-k));}
#endif`);
}
const KURA = new C('#4c3d27'), SUOLA = new C('#8b8b86'), t_ = new C();
let taso = 0, lumi = 0, muu = 0, muuL = 0, eka = true;
// alku: edellisen päivän lika riippuu säästä
export function aloita(saa, huono) { taso = huono ? .16 + Math.random() * .12 : .05 + Math.random() * .05; lumi = 0; muu = -1; eka = true; }
// o: { v, marka 0..1, lumi (talvi) 0/1, sohjo 0..1, sade 0..1, lumisade 0..1, perassa 0..1.5, metro, raide }
export function askel(dt, o) {
  const va = Math.min(1.4, Math.abs(o.v) / 13), tie = Math.max(o.marka * .8, o.lumi ? .75 + .6 * o.sohjo : 0), k = o.metro ? .1 : o.raide ? .55 : 1;
  taso = cl(taso + dt * k * (va * (tie / 380 + .00006) + o.perassa * tie / 260) - dt * o.sade * (1 - va * .7) / 1500 * (taso > .35 ? 1 : 0), 0, 1); lumi = cl(lumi + dt * k * (o.lumisade * (va > .15 ? .4 + va : .7) / 160 + (o.lumi ? va * .5 / 300 + o.perassa / 130 : 0)) - dt * (o.lumi || o.lumisade ? (va > .8 ? lumi / 260 : 0) : 1 / 45), 0, 1);
  const m = o.metro ? 0 : Math.min(.95, .1 + tie * .72), l = o.metro ? 0 : Math.min(.9, o.lumi * .35 + o.lumisade * .5); if (muu < 0) { muu = m; muuL = l; } muu += cl(m - muu, -dt / 90, dt / 60); muuL += cl(l - muuL, -dt / 40, dt / 60);
  OMA.value = taso; OMAL.value = lumi; MUU.value = muu; MUUL.value = muuL; t_.copy(KURA).lerp(SUOLA, o.lumi ? .8 : 0); if (eka) SAVYU.value.copy(t_); else SAVYU.value.lerp(t_, Math.min(1, dt * .2)); eka = false; VALUU.value += ((o.sade > .1 ? 1 : 0) - VALUU.value) * Math.min(1, dt * .3);
}
export const tila = () => ({ taso, lumi, muu, muuL }), pese = (k = 1) => { taso *= 1 - k; lumi *= 1 - k; }, pakota = (t, l = 0) => { taso = t; lumi = l; };
