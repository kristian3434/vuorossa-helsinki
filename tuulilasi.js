// Kylmällä lasi jäätyy reunoista alkaen, ja lämmitys sulattaa sen alhaalta ylöspäin.
// Tuulilasi: sade ja lumi kertyvät lasiin ohjaamonäkymässä, pyyhkimet pyyhkivät oman kaarensa puhtaaksi
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const NX = 192, NY = 96, LX = 3.4, VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const M4 = THREE.Matrix4, V4 = THREE.Vector4;

// lasin pinta korin koordinaateissa: z = a + b*h + c*h^2 + d*x^2 + e*x^4, h = y - ym
export const LASI_U = () => ({ iL: { value: new M4() }, lA: { value: new V4() }, lE: { value: 0 }, lR: { value: new V4() }, lOn: { value: 0 } });
export const LASI_GL = `uniform mat4 iL;uniform vec4 lA,lR;uniform float lE,lOn;
float lz(vec2 q){float h=clamp(q.y,lR.x-.3,lR.y+.3)-(lR.x+lR.y)*.5,x=min(abs(q.x),lR.z),x2=x*x;return lA.x+lA.y*h+lA.z*h*h+lA.w*x2+lE*x2*x2;}
vec3 lasiin(vec3 d){vec3 o=(iL*vec4(0.,0.,0.,1.)).xyz,r=(iL*vec4(d,0.)).xyz;if(r.z>-1e-4)return vec3(0.,0.,-1.);float t=(lA.x-o.z)/r.z;for(int i=0;i<4;i++)t=(lz(o.xy+r.xy*t)-o.z)/r.z;vec2 q=o.xy+r.xy*t;return abs(q.x)<lR.z&&q.y>lR.x&&q.y<lR.y?vec3(q,t):vec3(q,-1.);}
`;
const VESI = `uniform sampler2D tW;uniform float vl,lumi;uniform vec3 kuV;
vec4 h4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h4(i).x,h4(i+vec2(1,0)).x,f.x),mix(h4(i+vec2(0,1)).x,h4(i+vec2(1,1)).x,f.x),f.y);}
void pisara(vec2 g,float s,float a,float e,inout vec2 n,inout float c){vec2 q=g/s+e*17.3,i=floor(q),f=q-i-.5;vec4 h=h4(i+e*31.);float k=smoothstep(h.z*.8+.02,h.z*.8+.24,a),r=(.17+.23*h.w*h.w)*k;if(r<.02)return;vec2 d=(f-(h.xy-.5)*2.*(.47-r))/r;d.y=d.y*.86+.1*d.x*(h.x-.5);float z=dot(d,d);if(z<1.){float w=smoothstep(1.,.72,z);n=mix(n,d*(.4+z*.75),w);c=max(c,w);}}
void valuma(vec2 g,float a,float e,inout vec2 n,inout float c){float W=.085;vec2 q=vec2(g.x/W+e*7.7,0.);float i=floor(q.x);vec4 h=h4(vec2(i,e*13.));float k=smoothstep(.22+h.x*.3,.5+h.x*.35,a);if(k<.02)return;float L=.45+h.y*.5,y=(g.y+vl*(.6+h.z)+h.w*9.)/L,j=floor(y),fy=fract(y);vec4 b=h4(vec2(i+j*3.1,j+e*5.));
 float m=(sin(g.y*23.+b.x*20.)*.5+sin(g.y*51.+b.y*20.)*.25)*.0055,x=(q.x-i-.5)*W-(b.z-.5)*W*.5-m,r=(.0075+.005*b.w)*k,yy=(fy-.12)*L;vec2 d=vec2(x,yy)/vec2(r,r*1.45);float z=dot(d,d);
 if(z<1.){float w=smoothstep(1.,.7,z);n=mix(n,d*(.4+z*.75),w);c=max(c,w);}else if(yy>0.){float t=yy/(L*.8),r2=r*mix(.62,.2,t);if(t<1.&&abs(x)<r2){float w=smoothstep(1.,.6,abs(x)/r2)*(1.-t)*.8;n=mix(n,vec2(x/r2*.8,0.),w);c=max(c,w);}}}
float maara(vec2 g){vec2 q=vec2(g.x/${LX.toFixed(2)}+.5,(g.y-lR.x)/(lR.y-lR.x))+(vec2(nn(g*38.),nn(g*38.+5.))-.5)*mix(vec2(.006,.012),vec2(.0026,.0055),lumi),e=vec2(.75/${NX}.,.75/${NY}.);float a=(texture2D(tW,q+e).r+texture2D(tW,q-e).r+texture2D(tW,q+vec2(e.x,-e.y)).r+texture2D(tW,q+vec2(-e.x,e.y)).r)*.25;return a*smoothstep(0.,.13,lR.z-abs(g.x))*smoothstep(0.,.07,g.y-lR.x);}
float jaaM(vec2 g){vec2 q=vec2(g.x/${LX.toFixed(2)}+.5,(g.y-lR.x)/(lR.y-lR.x)),e=vec2(.8/${NX}.,.8/${NY}.);return (texture2D(tW,q+e).g+texture2D(tW,q-e).g+texture2D(tW,q+vec2(e.x,-e.y)).g+texture2D(tW,q+vec2(-e.x,e.y)).g)*.25;}
// kura: ohut kalvo, roiskeiden täplät ja valuneet juovat
float kuraM(vec2 g){vec2 q=vec2(g.x/${LX.toFixed(2)}+.5,(g.y-lR.x)/(lR.y-lR.x)),e=vec2(.8/${NX}.,.8/${NY}.);if(abs(g.x)>lR.z||g.y<lR.x||g.y>lR.y)return 0.;float k=(texture2D(tW,q+e).b+texture2D(tW,q-e).b+texture2D(tW,q+vec2(e.x,-e.y)).b+texture2D(tW,q+vec2(-e.x,e.y)).b)*.25;if(k<.006)return 0.;
 float a=nn(g*3.4+2.),b=nn(g*13.+5.),d=nn(g*160.+8.),j=nn(vec2(g.x*38.,g.y*2.2)),t=0.;
 for(int o=0;o<3;o++){float m=o==0?17.:o==1?41.:92.;vec2 p=g*m+float(o)*7.3,i=floor(p),f=fract(p)-.5;vec2 h=vec2(h4(i+3.1).x,h4(i+8.7).x);float r=h4(i+17.3).x,sz=(.08+.3*r*r)*(o==0?.6:1.);vec2 e=f-(h-.5)*.55;e.y*=.82+.25*h.x;float c=smoothstep(sz,sz*.45,length(e)+(d-.5)*.05);t=max(t,c*step(h4(i+29.9).x,k*(o==0?.3:.62)+.02)*(.45+.45*h.y));}
 return clamp(k*(.16+.42*a+.16*b+.16*j)+t*min(1.,k*2.6),0.,.94);}
// jääkukat: haarautuvat kiteet taitetusta kohinasta
float kukat(vec2 g){vec2 p=g*7.;p+=vec2(nn(g*3.1),nn(g*3.1+9.))*2.6;float s=0.,w=.5;for(int i=0;i<4;i++){float r=1.-abs(nn(p)*2.-1.);s+=w*r*r*r;p=mat2(1.62,1.18,-1.18,1.62)*p+3.7;w*=.56;}return s;}
float kide(vec2 g){float s=0.;for(int k=0;k<3;k++){float f=k==0?15.:k==1?34.:78.,a=.45+float(k)*1.25;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*g*f;q.y*=.32;q+=(vec2(nn(g*f*.35),nn(g*f*.35+5.))-.5)*1.5;float r=1.-abs(nn(q)*2.-1.);s+=pow(r,5.)*(k==0?.42:k==1?.34:.24);}return s;}
float nq(vec2 p){p=mat2(.8,.6,-.6,.8)*p;vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h4(i).x,h4(i+vec2(1,0)).x,f.x),mix(h4(i+vec2(0,1)).x,h4(i+vec2(1,1)).x,f.x),f.y);}
float kumpu(vec2 g){return .7*nq(g*2.6+3.)+.3*nq(g.yx*5.7+4.);}
float paksuus(vec2 g,float a){return a*1.25-(.5*nq(g*5.5)+.32*nq(g.yx*11.+4.)+.18*nq(g*23.+8.))*.84;}
float hiutale(vec2 g,float a){float q=nn(g*26.)*.42+nn(g*71.+9.)*.36+nn(g*190.+3.)*.22;float t=1.02-a*1.02;return smoothstep(t-.02,t+.13,q)*smoothstep(0.,.05,a);}
`;

export function teeTuulilasi(jalki, S) {
  const vesi = new Float32Array(NX * NY), jaa = new Float32Array(NX * NY), jaaR = new Float32Array(NX * NY), kura = new Float32Array(NX * NY), kasvu = new Float32Array(NX * NY), lepo = new Uint8Array(NX * NY), data = new Uint8Array(NX * NY * 4), tW = new THREE.DataTexture(data, NX, NY, THREE.RGBAFormat, THREE.UnsignedByteType); tW.minFilter = tW.magFilter = THREE.LinearFilter; tW.unpackAlignment = 1;
  for (let i = 0; i < kasvu.length; i++) kasvu[i] = Math.random(); for (let k = 0; k < 5; k++) { const o = kasvu.slice(); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let s = 0, m = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= NX || y >= NY) continue; s += o[y * NX + x]; m++; } kasvu[j * NX + i] = s / m; } } for (let i = 0; i < kasvu.length; i++) kasvu[i] = 1 + Math.max(-.28, Math.min(.28, (kasvu[i] - .5) * 3.6)); // pehmeät erot, ei rakeita
  const LU = LASI_U(), VU = { tW: { value: tW }, vl: { value: 0 }, lumi: { value: 0 }, kuV: { value: new THREE.Color('#40382c') } }; Object.assign(jalki.m2.uniforms, LU);
  let suurinK = 0, pesu = 0, lampo = 0, jaaS = 0, bus = null, tl = null, pyy = [], suurin = 0, kulmat = [], verkko = null;

  // ---------- jälkikäsittely ----------
  class Lasi extends Pass {
    constructor() {
      super(); this.enabled = false; const o = { depthBuffer: false, type: THREE.HalfFloatType }; this.a = new THREE.WebGLRenderTarget(4, 4, o); this.b = new THREE.WebGLRenderTarget(4, 4, o); this.fq = new FullScreenQuad();
      const sm = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader });
      this.pien = sm({ tD: { value: null }, px: { value: new THREE.Vector2() } }, `varying vec2 u;uniform sampler2D tD;uniform vec2 px;void main(){vec4 s=vec4(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec4 c=texture2D(tD,u+(vec2(float(x),float(y))-1.5)*.25*px);float m=step(c.a,.75);s+=vec4(min(c.rgb,vec3(7.))*m,m);}gl_FragColor=s/16.;}`);
      this.sum = sm({ tD: { value: null }, px: { value: new THREE.Vector2() } }, `varying vec2 u;uniform sampler2D tD;uniform vec2 px;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float f=float(i),k=exp(-f*f*.075);s+=texture2D(tD,u+px*f*1.15)*k;w+=k;}gl_FragColor=s/w;}`);
      this.loppu = sm({ tD: { value: null }, tB: { value: null }, iP: { value: new M4() }, as: { value: 1 }, ...LU, ...VU }, `varying vec2 u;uniform sampler2D tD,tB;uniform mat4 iP;uniform float as;` + LASI_GL + VESI + `
        vec3 B(vec2 q){vec4 c=texture2D(tB,clamp(q,.002,.998));return c.rgb/max(c.a,.02);}
        vec3 T(vec2 q){vec4 c=texture2D(tD,q);return c.a<.75?c.rgb:texture2D(tD,u).rgb;}
        void paa(){vec4 c=texture2D(tD,u);if(c.a>.75){gl_FragColor=vec4(c.rgb,1.);return;}vec4 v=iP*vec4(u*2.-1.,.5,1.);vec2 g=lasiin(v.xyz/v.w).xy;float a=maara(g),J=jaaM(g);if(a<.006&&J<.01){gl_FragColor=vec4(c.rgb,1.);return;}
        vec2 A=vec2(1./as,1.);vec3 laaja=(B(u)+B(u+vec2(.13,.05)*A)+B(u+vec2(-.12,.08)*A)+B(u+vec2(.05,-.12)*A)+B(u+vec2(-.06,-.1)*A)+B(u+vec2(.0,.2)*A))/6.;
        float l=dot(laaja,vec3(.3,.5,.2));
        if(J>.01){float ku=kide(g),re=.5+(nn(g*5.1+5.)-.5)*.34+(nn(g*13.)-.5)*.22-(ku-.25)*.55,k=smoothstep(re*.8,re*.8+.2,J*1.12),ohut=smoothstep(0.,.35,J);vec2 t=(vec2(nn(g*60.),nn(g*60.+7.))-.5)*.03*k*A;vec3 him=mix(T(u+t*.6),B(u+t),clamp(k*1.1,0.,.96)),va=vec3(.90,.97,1.07)*(l*.78+.016);float kid=smoothstep(.3,.62,ku)*k;c.rgb=mix(him,va,k*(.34+.3*J));c.rgb+=va*kid*.5+vec3(.9,.97,1.05)*l*.07*ohut*(1.-k);}
        if(lumi>.5){float l0=0.;for(int i=0;i<10;i++){float f=float(i);l0+=dot(min(B(vec2(fract(f*.618+.1),.18+.07*f)),vec3(1.2)),vec3(.3,.5,.2));}l0*=.1;float ly=0.;for(int i=0;i<5;i++)ly+=dot(min(B(vec2(.12+.19*float(i),u.y)),vec3(1.2)),vec3(.3,.5,.2));l=mix(l0,ly*.2,.35);if(a<.006){gl_FragColor=vec4(c.rgb,1.);return;}vec2 n=vec2(0.);float k=0.;pisara(g,.02,a*1.3,1.,n,k);pisara(g,.036,a*1.1,2.,n,k);float h=paksuus(g,a)+(nn(g*44.+9.)-.5)*.09*(1.-smoothstep(.1,.4,a)),e=.016,h0=kumpu(g),hx=h0-kumpu(g+vec2(e,0.)),hy=h0-kumpu(g+vec2(0.,e)),s=smoothstep(0.,.17,h),va=clamp(.5-hx*2.2+hy*3.4,0.,1.);vec3 mk=mix(c.rgb,B(u),min(.5,a*.8));vec3 lu=vec3(.92,.97,1.05)*(l*1.25+.045)*mix(.86,1.12,va)*mix(1.1,.96,smoothstep(.0,1.,a*1.2-h0*.7));vec3 hi=vec3(.95,.99,1.05)*(l*1.3+.05)*(.92+.22*n.y);c.rgb=mix(mk,hi,k*.82*(1.-s));c.rgb=mix(c.rgb,lu,s*.95);gl_FragColor=vec4(c.rgb,1.);return;}
        if(a<.006){gl_FragColor=vec4(c.rgb,1.);return;}
        vec2 n=vec2(0.);float k=0.;pisara(g,.014,a*.95,1.,n,k);pisara(g,.027,a,2.,n,k);pisara(g,.05,a*.85,3.,n,k);valuma(g,a,1.,n,k);valuma(g+.04,a*.9,2.,n,k);
        float b=smoothstep(.42,.95,a),f=smoothstep(.55,1.,a);vec2 q=vec2(g.x*13.,g.y*6.+vl*5.),q2=vec2(g.x*34.,g.y*17.+vl*13.);float e=.35;vec2 w=vec2(nn(q+vec2(e,0.))-nn(q-vec2(e,0.)),nn(q+vec2(0.,e))-nn(q-vec2(0.,e)))+.6*vec2(nn(q2+vec2(e,0.))-nn(q2-vec2(e,0.)),nn(q2+vec2(0.,e))-nn(q2-vec2(0.,e)));
        vec3 t=T(u+w*A*.075*b),bl=B(u+w*A*.16*b);vec3 r=mix(t,bl,clamp(a*.35+b*.9,0.,1.));
        vec3 p=B(u-n*A*.13+w*A*.05);p*=.86+.42*smoothstep(-.2,1.,n.y)-.3*smoothstep(.2,1.1,-n.y);p+=laaja*.12*smoothstep(.55,.9,-n.x*.5+n.y*.7);r=mix(r,p,k*.93);
        vec3 h=laaja*(.8+(w.y-w.x*.5)*.55);r=mix(r,h,f*.84);gl_FragColor=vec4(max(r,0.),1.);}
        void main(){paa();if(texture2D(tD,u).a>.75)return;vec4 v=iP*vec4(u*2.-1.,.5,1.);float k=kuraM(lasiin(v.xyz/v.w).xy);if(k<.004)return;vec3 bl=B(u);float l=dot(min(bl,vec3(2.)),vec3(.3,.5,.2));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(bl*.5,kuV*(l*1.35+.02),.72),k);}`);
    }
    setSize(w, h) { this.w = w; this.h = h; const H = 132, W = Math.max(16, Math.round(H * w / h)); this.a.setSize(W, H); this.b.setSize(W, H); }
    render(R, kirj, luku) {
      const F = this.fq, t = R.getRenderTarget(); this.pien.uniforms.tD.value = luku.texture; this.pien.uniforms.px.value.set(1 / this.a.width, 1 / this.a.height); F.material = this.pien; R.setRenderTarget(this.a); F.render(R);
      F.material = this.sum; for (const [x, y, l, k] of [[1, 0, this.a, this.b], [0, 1, this.b, this.a]]) { this.sum.uniforms.tD.value = l.texture; this.sum.uniforms.px.value.set(x / this.a.width, y / this.a.height); R.setRenderTarget(k); F.render(R); }
      const u = this.loppu.uniforms; u.tD.value = luku.texture; u.tB.value = this.a.texture; u.iP.value.copy(jalki.cam.projectionMatrixInverse); u.as.value = this.w / this.h; F.material = this.loppu; R.setRenderTarget(this.renderToScreen ? null : kirj); F.render(R); R.setRenderTarget(t);
    }
  }
  const pass = new Lasi();

  // ---------- kevyt laatu: sama vesi läpinäkyvänä pintana ----------
  const kevyt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { ...LU, ...VU, vr: { value: new THREE.Color() } }, vertexShader: 'varying vec2 g;void main(){g=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 g;uniform vec3 vr;' + LASI_GL + VESI + `
    void paa(){float a=maara(g),J=jaaM(g);if(a<.006&&J<.01){gl_FragColor=vec4(0.);return;}if(J>a){float ku=kukat(g),re=nn(g*2.3+5.)*.6+ku*.3,k=smoothstep(re*.8,re*.8+.34,J*1.12);gl_FragColor=vec4(mix(vr,vec3(1.),.4)*(.85+.3*ku),k*(.72+.2*J));return;}if(lumi>.5){vec2 n=vec2(0.);float k=0.;pisara(g,.02,a*1.3,1.,n,k);pisara(g,.036,a*1.1,2.,n,k);float h=paksuus(g,a)+(nn(g*44.+9.)-.5)*.09*(1.-smoothstep(.1,.4,a)),e=.016,h0=kumpu(g),va=clamp(.5+(kumpu(g+vec2(e,0.))-h0)*2.2-(kumpu(g+vec2(0.,e))-h0)*3.4,0.,1.),s=smoothstep(0.,.17,h),l=dot(vr,vec3(.3,.5,.2))*1.15+.05;gl_FragColor=vec4(vec3(.92,.97,1.05)*l*mix(mix(.86,1.12,va)*mix(1.1,.96,smoothstep(0.,1.,a*1.2-h0*.7)),1.05,k*(1.-s)),max(s*.965,k*.82));return;}vec2 n=vec2(0.);float k=0.;pisara(g,.02,a,2.,n,k);pisara(g,.05,a*.85,3.,n,k);valuma(g,a,1.,n,k);float f=smoothstep(.4,1.,a),w=nn(vec2(g.x*13.,g.y*6.+vl*5.));gl_FragColor=vec4(vr*(.72+.4*w+.35*n.y*k),max(k*.55,f*.96));}
    void main(){paa();vec4 A=gl_FragColor;float k=kuraM(g),o=k+A.a*(1.-k);if(o<.004)discard;gl_FragColor=vec4(mix(A.rgb,kuV*(dot(vr,vec3(.3,.5,.2))*1.2+.02),k/o),o);}` });

  function aseta(b) { // uusi ajoneuvo tai uusi vuoro
    if (verkko) { verkko.removeFromParent(); verkko.geometry.dispose(); verkko = null; }
    bus = b; tl = b?.tuuli || null; vesi.fill(0); jaa.fill(0); kura.fill(0); suurinK = 0; pesu = 0; lepo.fill(0); lampo = 0; jaaS = 0; suurin = 0; pass.enabled = false; LU.lOn.value = 0; if (!tl) return;
    const { y0, y1, w, f } = tl, ym = (y0 + y1) / 2, N = Array.from({ length: 5 }, () => new Float64Array(6)); // pienin neliösumma
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 8; j++) { const x = w * .97 * i / 12, y = y0 + (y1 - y0) * j / 8, h = y - ym, q = [1, h, h * h, x * x, x ** 4, f(x, y)]; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) N[r][c] += q[r] * q[c]; }
    for (let i = 0; i < 5; i++) { let p = i; for (let r = i + 1; r < 5; r++) if (Math.abs(N[r][i]) > Math.abs(N[p][i])) p = r; [N[i], N[p]] = [N[p], N[i]]; for (let r = 0; r < 5; r++) if (r !== i) { const k = N[r][i] / N[i][i]; for (let c = i; c < 6; c++) N[r][c] -= k * N[i][c]; } }
    const k = N.map((r, i) => r[5] / r[i]); LU.lA.value.set(...k.slice(0, 4)); LU.lE.value = k[4]; LU.lR.value.set(y0, y1, w, 0);
    const z = (x, y) => { const h = y - ym; return k[0] + k[1] * h + k[2] * h * h + k[3] * x * x + k[4] * x ** 4; }, G = new THREE.PlaneGeometry(2 * w, y1 - y0, 24, 8), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + ym; p.setXYZ(i, x, y, z(x, y) + .035); }
    // jäätyminen alkaa reunoista ja kulmista, keskelle se ehtii viimeisenä
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = ((i + .5) / NX - .5) * LX / w, y = (j + .5) / NY, r = Math.min(1, Math.max(Math.abs(x) ** 3, Math.abs(y * 2 - 1) ** 3)); jaaR[j * NX + i] = Math.abs(x) > 1 ? 0 : .3 + .7 * r; }
    verkko = new THREE.Mesh(G, kevyt); verkko.visible = false; verkko.renderOrder = 6; verkko.frustumCulled = false; b.body.add(verkko);
    pyy = (b.pyyh || []).map(g => { const { x: gx, y: gy } = g.position, co = Math.cos(g.rotation.x), [r0, r1] = g.userData.r, pa = g.userData.panto, ku = new Float32Array(NX * NY).fill(99), ka = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const dx = ((i + .5) / NX - .5) * LX - gx, dy = (y0 + (y1 - y0) * (j + .5) / NY - gy) / co, r = Math.hypot(dx, dy); if (pa) { const q = dx / pa.R; if (Math.abs(q) < 1 && Math.abs(dy - pa.R * Math.sqrt(1 - q * q)) < pa.L / 2) { ku[j * NX + i] = -Math.asin(q); ka[j * NX + i] = .012 + .05 * (Math.sin(dy * 90) > .93 ? 1 : 0); } continue; } if (r > r0 && r < r1) { ku[j * NX + i] = Math.atan2(-dx, dy); ka[j * NX + i] = .012 + .05 * (Math.sin(r * 90) > .93 ? 1 : 0); } } if (g.userData.lepo) for (let i = 0; i < NX * NY; i++) { const q = Math.min(1, Math.max(0, (Math.abs(ku[i] - g.userData.a) - .1) / .14)); jaaR[i] *= q * q * (3 - 2 * q); if (q < .5) lepo[i] = 1; } return { g, ku, ka, pa }; }); // lämmitetty lepoalue ei jäädy kulmat = pyy.map(p => p.g.rotation.z);
  }

  function paivita(dt, o) { // o: sade, lumi (0/1), kylma, lammitys, v, ohjaamo, laatu, vari
    if (!tl) return; lampo = Math.min(1, Math.max(0, lampo + (o.lammitys ? dt / 9 : -dt / 22)));
    const n = NX * NY, kv = o.kylma ? dt / 62 * (o.lumi ? 1.25 : 1) * Math.max(0, 1 - lampo * 2.4) : 0, su = dt * (o.kylma ? Math.max(0, lampo - .3) / 9 : .08); if (kv > 0 || su > 0 && jaaS > 0) { jaaS = 0; for (let j = 0, i = 0; j < NY; j++) { const al = 1.7 - 1.15 * j / NY; for (let k = 0; k < NX; k++, i++) { let q = jaa[i] + kv * jaaR[i] * (.4 + .6 * jaaR[i]) - su * al; const m = jaaR[i] * .55 + .45; q = q < 0 ? 0 : q > m && kv > 0 ? Math.max(m, jaa[i]) : q; jaa[i] = q; if (q > jaaS) jaaS = q; } } }
    const lh = o.lumi ? 1 - .5 * lampo : 1; const tulee = lh * o.sade ? o.sade * dt / 19 * (1 + Math.min(1, Math.abs(o.v) / 16) * .5) : o.lumi ? o.lumi * dt / 26 * (1 + Math.min(1, Math.abs(o.v) / 16) * .5) : -dt / 45;
    if (tulee > 0 || suurin > 0) { suurin = 0; for (let i = 0; i < n; i++) { let q = vesi[i] + tulee * kasvu[i]; if (o.lumi && lampo > .5 && q > .14) q -= dt * lampo / 13; if (o.lumi && lepo[i] && q > .1) q = .1; q = q < 0 ? 0 : q > 1 ? 1 : q; vesi[i] = q; if (q > suurin) suurin = q; } }
    // edellä ajavan heittämä vesi, sohjo ja kura
    if (o.kuV) VU.kuV.value.copy(o.kuV); const ro = o.roiske || 0; if (ro > .01 || o.polya) { const w = ro * dt * (o.lumi || o.kylma ? .16 : .24), k = ro * dt * .042 + (o.polya || 0) * dt; suurinK = 0; for (let i = 0; i < n; i++) { const e = kasvu[i]; if (w) vesi[i] = Math.min(1, vesi[i] + w * e); const q = Math.min(1, kura[i] + k * (e * 2 - 1)); kura[i] = q > 0 ? q : 0; if (vesi[i] > suurin) suurin = vesi[i]; if (kura[i] > suurinK) suurinK = kura[i]; } }
    if (pesu > 0) { const pv = pyy.filter(p => p.pa); if (pv.length) { /* suuttimet varressa: neste suihkuaa sulan radalle */ pesu -= dt; for (const p of pv) { const b = p.g.rotation.z, ku = p.ku; for (let i = 0; i < n; i++) { const d = Math.abs(ku[i] - b); if (d < .2) vesi[i] = Math.max(vesi[i], .7 * (1 - d / .2) + kasvu[i] * .12); } } } else { pesu -= dt; const y = tl.y1 - tl.y0; for (let j = 0, i = 0; j < NY; j++) for (let k = 0; k < NX; k++, i++) { const x = ((k + .5) / NX - .5) * LX, a = Math.min(1, Math.abs(Math.abs(x) - .5) * 1.3), h = .28 + .5 * (1 - a) - j / NY; if (h > 0) vesi[i] = Math.max(vesi[i], Math.min(.85, h * 2.2 + kasvu[i] * .2 - .1)); } } suurin = 1; if (o.kylma && lampo < .25) { for (let i = 0; i < n; i++) if (vesi[i] > .3 && jaaR[i] > .02) jaa[i] = Math.min(.8, jaa[i] + dt * .16); jaaS = Math.max(jaaS, .3); } }
    const tahma = o.kylma && o.lumi ? .13 * (1 - Math.min(1, lampo * 1.6)) : 0; /* kylmä lasi: sulka jättää lumesta juovia */
    pyy.forEach((p, j) => { const a = kulmat[j], b = p.g.rotation.z; kulmat[j] = b; if (Math.abs(a - b) < 1e-4) return; const l = Math.min(a, b) - .015, h = Math.max(a, b) + .015, { ku, ka } = p; for (let i = 0; i < n; i++) if (ku[i] >= l && ku[i] <= h) { if (kura[i] > .004) kura[i] *= vesi[i] > .055 ? .5 + ka[i] * 3 : .94; if (vesi[i] > ka[i] + tahma) vesi[i] = ka[i] + tahma; } }); if (o.sade > .2 && suurinK > .01) for (let i = 0; i < n; i++) kura[i] *= 1 - dt * o.sade * .004;
    VU.vl.value = (VU.vl.value + dt * (.13 - Math.min(.3, Math.abs(o.v) * .016))) % 400; VU.lumi.value = o.lumi || (!o.sade && VU.lumi.value) ? 1 : 0;
    const nakyy = o.ohjaamo && (suurin > .004 || jaaS > .004 || suurinK > .006); pass.enabled = nakyy && o.laatu > 0; LU.lOn.value = pass.enabled ? 1 : 0; verkko.visible = nakyy && o.laatu === 0; if (verkko.visible) kevyt.uniforms.vr.value.copy(o.vari);
    if (nakyy) { for (let i = 0; i < n; i++) { data[i * 4] = vesi[i] * 255; data[i * 4 + 1] = jaa[i] * 255; data[i * 4 + 2] = kura[i] * 255; } tW.needsUpdate = true; }
  }
  // kuinka peitossa kuljettajan katseen kohta on, 0..1
  function peitto(J) { const vesi_ = J === 2 ? kura : J ? jaa : vesi; if (!tl) return 0; let s = 0, m = 0; const sx = tl.silma || 0; for (let j = 0; j < NY; j += 3) for (let i = 0; i < NX; i += 3) { const x = ((i + .5) / NX - .5) * LX, y = tl.y0 + (tl.y1 - tl.y0) * j / NY; if (Math.abs(x - sx) < .4 && y > 1.45 + (tl.nosto || 0) && y < 2.1 + (tl.nosto || 0)) { s += vesi_[j * NX + i]; m++; } } return m ? s / m : 0; }
  jalki.lasi = () => { if (LU.lOn.value) LU.iL.value.copy(bus.body.matrixWorld).invert().multiply(jalki.cam.matrixWorld); };
  return { pass, aseta, paivita, peitto, jaassa: () => peitto(1), kurassa: () => peitto(2), pese: () => { pesu = pyy.some(p => p.pa) ? 2.4 : 1.5; }, kuraa: k => { for (let i = 0; i < kura.length; i++) kura[i] = Math.max(0, Math.min(1, k * (kasvu[i] * 1.4 - .4))); suurinK = k; }, alkuJaa: k => { for (let i = 0; i < jaa.length; i++) jaa[i] = Math.max(0, jaaR[i] * k - .12); jaaS = k; }, lampo: () => lampo, pinta: () => verkko?.geometry.clone() };
}
