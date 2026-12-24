// Katupinnat ja syksy: mitä pyörien alla on, miltä se näyttää ja kuinka paljon lehtiä kiskoilla on
import * as THREE from 'three';
import { JAA_GL, MUSTA_GL } from './talvi.js';
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), h1 = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, no1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i) * (1 - u) + h1(i + 1) * u; };
// kantakaupungin nupukivikatuja
const NUPU = /^(Aleksanterinkatu|Mariankatu|Snellmaninkatu|Liisankatu|Unioninkatu|Kruunuvuorenkatu|Linnankatu|Satamakatu|Merikasarminkatu|Eteläranta|Laivasillankatu|Tehtaankatu|Laivurinkatu|Fredrikinkatu|Bulevardi|Annankatu|Yrjönkatu|Kasarmikatu|Tarkk.ampujankatu|Punanotkonkatu|Mikonkatu|Keskuskatu|Siltasaarenkatu|Porthaninkatu|Viides linja|Toinen linja|Kaarlenkatu|Wallininkatu)$/;
// amp: tärinä 0..1, aani: vierintä-äänen voimakkuus, pito: kerroin kumipyörille
export const PINTA = { asfaltti: { n: 'Asfaltti', amp: .05, aani: 0, pito: 1 }, kulunut: { n: 'Paikattu asfaltti', amp: .3, aani: .12, pito: .97 }, nupu: { n: 'Nupukivi', amp: 1, aani: 1, pito: .84 }, silta: { n: 'Silta', amp: .12, aani: .1, pito: 1 }, rata: { n: 'Oma rata', amp: .16, aani: .08, pito: 1 }, sora: { n: 'Soratie', amp: .6, aani: .4, pito: .72 } };
const KOODI = ['asfaltti', 'kulunut', 'nupu', 'silta', 'rata', 'sora'];
export const PIN = { uPin: { value: null }, uPk: { value: new THREE.Vector4() }, uNup: { value: null }, uNupN: { value: null }, uSyk: { value: 0 }, uTalv: { value: 0 }, uMj: { value: 0 }, uSoh: { value: 0 } };

const LEHTI = `
uniform sampler2D uPin;uniform vec4 uPk;uniform float uSyk,uTalv,uMj,uSoh;varying vec2 vPi;
vec4 ph4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
float pno(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph4(i).x,ph4(i+vec2(1,0)).x,f.x),mix(ph4(i+vec2(0,1)).x,ph4(i+vec2(1,1)).x,f.x),f.y);}
vec3 lehtiVari(float h){return h<.34?vec3(.62,.36,.05):h<.6?vec3(.5,.19,.035):h<.78?vec3(.34,.075,.03):h<.9?vec3(.26,.14,.05):vec3(.33,.33,.07);}
// lumi: kinokset, tallattu pinta ja rae; kirkas valo taittuu pehmeästi eikä pala puhki
float lumN=1.,jaaK=0.;
${JAA_GL}${MUSTA_GL}vec3 jaaV(vec2 p,float e){float ha=smoothstep(.035,.0,abs(pno(p*1.1+19.)-.5));return mix(vec3(.15,.2,.26),vec3(.3,.37,.45),pno(p*1.6)*.75+e*.25)+ha*vec3(.17,.18,.19);}
float lumiK(vec2 p){return pno(p*.42)*.62+pno(p*1.9+5.)*.26+pno(p*7.3+9.)*.12;}
vec3 lumiVal(vec3 c){float m=max(c.r,max(c.g,c.b));return m<=.42?c:c*((.42+.33*(1.-exp(-(m-.42)/.72)))/m);}
void lehdet(inout vec3 c,float d){if(d<.02)return;float px=max(length(dFdx(vPi)),length(dFdy(vPi))),lah=smoothstep(.11,.03,px);vec3 ka=vec3(.36,.19,.055);float kasa=pno(vPi*.55)*.45+pno(vPi*.17+7.)*.35+pno(vPi*1.9)*.2,pe=clamp(d*(.15+kasa*1.45),0.,1.);vec3 o=mix(c,ka*(.62+.75*pno(vPi*1.3+3.)),pe*.62);
 if(lah>0.){vec3 r=mix(c,ka*.6,pe*.3);for(int k=0;k<5;k++){float s=.15+float(k)*.017;vec2 q=vPi/s+float(k)*13.7,i=floor(q);vec4 h=ph4(i+float(k)*31.);if(h.x>pe*.92)continue;vec2 f=q-i-.5-(h.yz-.5)*.36;float a=h.w*6.283,ca=cos(a),sa=sin(a);f=mat2(ca,-sa,sa,ca)*f;float w=.2*(1.-smoothstep(-.1,.42,abs(f.y)))+.015*sin(f.y*42.);if(abs(f.x)<w&&abs(f.y)<.4){vec3 v=lehtiVari(fract(h.x*17.3+h.w))*(.75+.5*h.y);r=mix(v,v*.62,smoothstep(.022,.0,abs(f.x)));}}o=mix(o,r,lah);}c=o;}
`;
// lisää materiaaliin lehdet ja kadulle nupukivet sekä paikat
export function pintaan(m, tie) {
  const ed = m.onBeforeCompile, av = 'pj' + (tie ? 1 : m.userData.reuna ? 2 : m.userData.talvi ? 3 + m.userData.talvi : 0) + '_' + (m.customProgramCacheKey?.() ?? '');
  m.onBeforeCompile = (s, r) => {
    ed?.call(m, s, r); Object.assign(s.uniforms, PIN); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPi=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LEHTI + (tie ? 'uniform sampler2D uNup,uNupN;float pKn;' : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec4 pn=texture2D(uPin,(vPi-uPk.xy)*uPk.zw);${tie ? `pKn=smoothstep(.38,.62,pn.r)*(1.-.8*uTalv);{vec3 kv=texture2D(uNup,vPi/2.6).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,kv*diffuse*1.75,pKn);float ku=smoothstep(.4,.6,pn.g)*(1.-pKn)*(1.-uTalv);vec2 pc=floor(vPi/vec2(3.7,2.6)),pf=fract(vPi/vec2(3.7,2.6));vec4 ph=ph4(pc);vec2 re=min(pf,1.-pf)*vec2(3.7,2.6);float pa=step(.62,ph.x)*smoothstep(.1+ph.y*.5,.16+ph.y*.5,min(re.x,re.y));diffuseColor.rgb*=mix(1.,mix(1.06,.76+.14*ph.z,pa),ku);float so=smoothstep(.6,.4,pn.a)*(1.-uTalv);vec3 sv=mix(vec3(.2,.168,.125),vec3(.31,.268,.21),pno(vPi*.8)*.6+pno(vPi*4.)*.4)*(.8+.4*ph4(floor(vPi*28.)).x);diffuseColor.rgb=mix(diffuseColor.rgb,sv,so);}` : m.userData.reuna ? `{float so=smoothstep(.6,.4,pn.a)*(1.-uTalv);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.15,.1),vec3(.25,.215,.16),pno(vPi*1.7)),so*.92);}` : ''}
${tie || m.userData.talvi ? `if(uTalv>.5){float lp=max(length(dFdx(vPi)),length(dFdy(vPi))),ka=smoothstep(.35,.05,lp),a=pno(vPi*.13+8.),b=pno(vPi*.8+3.),e=mix(.5,pno(vPi*4.3),ka),k=mix(.5,ph4(floor(vPi*30.)).x,smoothstep(.05,.012,lp)),oh=smoothstep(.16,.36,a*.6+b*.28+e*.12);vec3 lu=vec3(.60,.64,.70)*(.82+.16*a+.13*b+.1*e)*(.94+.12*k);diffuseColor.rgb=mix(diffuseColor.rgb*.6,lu,mix(${m.userData.talvi || '.8'},1.,oh));jaaK=jaaN(vPi)*${tie ? '1.' : '.8'};diffuseColor.rgb=mix(diffuseColor.rgb,jaaV(vPi,e),jaaK*.9);if(uSoh>.01){float so_=clamp(uSoh*1.25-.25+(a*.5+b*.35+e*.3-.55)*.9,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.265,.29)*(.62+.5*e+.35*b),so_*.86);jaaK=max(jaaK*(1.-.5*uSoh),so_*(.35+.6*smoothstep(.45,.75,pno(vPi*1.7+21.))));}}` : `if(uTalv>.5){float lp=max(length(dFdx(vPi)),length(dFdy(vPi))),n1=pno(vPi*.16+3.),n2=pno(vPi*.9),n3=mix(.5,pno(vPi*5.5),smoothstep(.35,.05,lp)),n4=mix(.5,ph4(floor(vPi*34.)).x,smoothstep(.05,.012,lp));diffuseColor.rgb*=(.7+.16*n1+.12*n2+.08*n3)*(.95+.1*n4);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.9,.95,1.04),smoothstep(.62,.32,n2));lumN=.82+.1*n1+.09*n2+.05*n3+.04*n4;}`}
${tie ? 'if(uMj>.01&&uTalv<.5){float mj=mustaN(vPi)*uMj;diffuseColor.rgb*=1.-.3*mj;jaaK=max(jaaK,mj*.8);}' : ''}
lehdet(diffuseColor.rgb,(${tie ? '.035+pn.b*.6' : '.09+pn.b*.9'})*uSyk);`);
    if (tie) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,max(roughnessFactor,.34),pKn);').replace('#include <lights_physical_fragment>', 'if(pKn>.01){vec3 kn=texture2D(uNupN,vPi/2.6).xyz*2.-1.;vec3 kw=normalize((viewMatrix*vec4(normalize(vec3(kn.x*1.1,1.,-kn.y*1.1)),0.)).xyz);normal=normalize(mix(normal,kw,pKn*.85));}\n#include <lights_physical_fragment>');
    s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.09,jaaK);');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', 'if(uTalv>.5){float lp=max(length(dFdx(vPi)),length(dFdy(vPi))),lk=smoothstep(.4,.04,lp);if(lk>.01){float e=.07,h0=lumiK(vPi),hx=lumiK(vPi+vec2(e,0.)),hz=lumiK(vPi+vec2(0.,e));vec3 kw=normalize((viewMatrix*vec4(normalize(vec3((h0-hx)/e*.3,1.,(h0-hz)/e*.3)),0.)).xyz);normal=normalize(mix(normal,kw,lk*(1.-jaaK)*smoothstep(.6,.9,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz))));}}\n#include <lights_physical_fragment>');
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if(uTalv>.5)outgoingLight=lumiVal(outgoingLight)*lumN;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => av + m.type + (m.map ? 1 : 0); m.needsUpdate = true; return m;
}
// ruska: lehtipuut keltaisiksi ja punaisiksi, männyt ja kuuset pysyvät vihreinä
export function ruskaan(m, avain, kaikki) {
  const ed = m.onBeforeCompile, ek = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { ed?.call(m, s, r); s.uniforms.uSyk = PIN.uSyk; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRu=0.;\n#ifdef USE_INSTANCING\nvRu=fract(sin(dot(floor(instanceMatrix[3].xz*2.),vec2(12.9898,78.233)))*43758.5453);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSyk;varying float vRu;').replace('#include <color_fragment>', `#include <color_fragment>\nif(uSyk>.01){float ls=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 rv=vRu<.42?vec3(2.35,1.42,.16):vRu<.66?vec3(2.4,.92,.1):vRu<.8?vec3(2.1,.42,.12):vRu<.92?vec3(1.5,1.15,.3):vec3(1.1,1.35,.35);float rk=1.;\n#if ${kaikki ? 0 : 1} && defined(USE_INSTANCING_COLOR)\nrk=smoothstep(.36,.26,vColor.b/max(vColor.g,.001));\n#endif\ndiffuseColor.rgb=mix(diffuseColor.rgb,rv*ls,uSyk*rk*.93);diffuseColor.a*=1.-uSyk*rk*.16;}`); };
  m.customProgramCacheKey = () => 'ru' + avain + (ek ? ek() : ''); m.needsUpdate = true; return m;
}

// ---------- pinta ja lehdet reitin varrella ----------
export function tee(W, d, nupuT, nupuN) {
  const N = Math.ceil(W.len / 2) + 1, koodi = new Uint8Array(N), leh = new Float32Array(N), [OX, OY] = W.G.userData.o, K = W.kartta, { w, h, c, x0, z0 } = K, F = new Uint8Array(w * h * 4), SO = new Uint8Array(d.maa?.so ? w * h : 0), ra = !!d.ratikka, metro = !!d.metro; PIN.uNup.value = nupuT; PIN.uNupN.value = nupuN;
  let i = 0; for (let n = 0; n < N; n++) { const s = n * 2; while (i < d.info.length - 1 && d.info[i + 1][0] <= s) i++; const k = d.info[i]?.[1] || '', q = W.at(s); let t = 0;
    if (metro) t = 4; else if (W.y(s) > .6 || /silta$/.test(k)) t = 3; else if (ra && W.cell(q.x, q.z) !== 1 && W.cell(q.x + q.dz * 2, q.z - q.dx * 2) !== 1) t = 4; else if (NUPU.test(k) && !(d.id === '24' || d.id === 24)) t = 2; else if (!ra && no1(s / 210 + (+d.id || 5) * 3.7) > .66) t = 1; if (d.maa?.so?.some(q => s >= q[0] && s < q[1])) t = 5; koodi[n] = t;
    if (t === 5) { const R = Math.ceil(11 / c), a = (q.x - x0) / c, b = (q.z - z0) / c; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const X = Math.round(a + x - .5), Y = Math.round(b + y - .5); if (X >= 0 && Y >= 0 && X < w && Y < h) SO[Y * w + X] = 1; } }
    if (t === 1 || t === 2) { const R = 3, a = (q.x - x0) / c, b = (q.z - z0) / c; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const X = Math.round(a + x - .5), Y = Math.round(b + y - .5); if (X < 0 || Y < 0 || X >= w || Y >= h || (X + .5 - a) ** 2 + (Y + .5 - b) ** 2 > 9.5) continue; F[(Y * w + X) * 4 + (t === 2 ? 0 : 1)] = 255; } } }
  // lehdet kertyvät lehtipuiden alle ja ympärille, metsän reunaan ja puistoihin
  const L = new Float32Array(w * h), lisaa = (x, z, r, v) => { const a = (x - x0) / c - .5, b = (z - z0) / c - .5, R = Math.ceil(r / c); for (let y = -R; y <= R; y++) for (let u = -R; u <= R; u++) { const X = Math.round(a) + u, Y = Math.round(b) + y; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const e = Math.hypot(X - a, Y - b) * c / r; if (e < 1) L[Y * w + X] += v * (1 - e * e); } };
  for (const t of d.tr || []) if (t[2] < 2) lisaa(t[0] - OX, -(t[1] - OY), 13, .5); const mt = W.maaTex?.image.data; if (mt) for (let n = 0; n < w * h; n++) L[n] += mt[n * 4] / 255 * .75; for (let n = 0; n < w * h; n++) { const x = n % w, y = n / w | 0; F[n * 4 + 2] = 255 * cl(L[n] * (.55 + .9 * no1(x * .31 + no1(y * .27) * 9)), 0, 1); F[n * 4 + 3] = SO[n] ? 0 : 255; }
  const tx = W.pinTex = new THREE.DataTexture(F, w, h, THREE.RGBAFormat); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true; PIN.uPin.value = tx; PIN.uPk.value.set(x0, z0, 1 / (w * c), 1 / (h * c));
  for (let n = 0; n < N; n++) { const q = W.at(n * 2), X = (q.x - x0) / c | 0, Y = (q.z - z0) / c | 0; leh[n] = X >= 0 && Y >= 0 && X < w && Y < h ? F[(Y * w + X) * 4 + 2] / 255 : 0; } for (let k = 0; k < 2; k++) for (let n = 1; n < N - 1; n++) leh[n] = leh[n] * .5 + (leh[n - 1] + leh[n + 1]) * .25;
  // bussi ylittää raitiotiekiskot: kiskot omana ruudukkona
  const kis = new Set(), kk = (x, z) => Math.floor(x * 2) * 65536 + Math.floor(z * 2); if (!ra) for (const r of d.rails || []) for (let q = 1; q < r.length; q++) { const [ax, ay] = r[q - 1], [bx, by] = r[q], l = Math.hypot(bx - ax, by - ay) || 1, n = Math.ceil(l * 2.5), ex = -(by - ay) / l * .5, ey = (bx - ax) / l * .5; for (let u = 0; u <= n; u++) for (const e of [-1, 1]) kis.add(kk(ax + (bx - ax) * u / n + ex * e - OX, -(ay + (by - ay) * u / n + ey * e - OY))); }
  W.kiskolla = (x, z) => kis.has(kk(x, z)); W.pinta = s => PINTA[KOODI[koodi[cl(Math.round(s / 2), 0, N - 1)]]]; W.pintaK = s => KOODI[koodi[cl(Math.round(s / 2), 0, N - 1)]]; W.lehdet = s => leh[cl(Math.round(s / 2), 0, N - 1)];
  const dis = W.dispose; W.dispose = () => { dis?.(); tx.dispose(); };
}
