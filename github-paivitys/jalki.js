// Valon jälkikäsittely: nurkkien varjostus (AO), märän tien heijastukset, auringon hajonta sumussa
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { LASI_GL } from './tuulilasi.js';
import { TAIVAS_GL } from './ilmakeha.js';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const YHT = `varying vec2 u;uniform sampler2D tZ;uniform mat4 iP,P;uniform vec2 px;
vec3 pos(vec2 q){vec2 T=vec2(textureSize(tZ,0));q=(floor(q*T+.25)+.5)/T;float z=texture2D(tZ,q).x;vec4 p=iP*vec4(q*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 nor(vec3 p){vec3 a=pos(u+vec2(px.x,0.))-p,b=p-pos(u-vec2(px.x,0.)),c=pos(u+vec2(0.,px.y))-p,d=p-pos(u-vec2(0.,px.y));vec3 h=abs(a.z)<abs(b.z)?a:b,v=abs(c.z)<abs(d.z)?c:d;return normalize(cross(h,v));}`;
export class ValoPass extends Pass {
  constructor(cam) {
    super(); this.cam = cam; this.laatu = 2; this.marka = 0;
    this.ao = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    const y = { tZ: { value: null }, iP: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } };
    this.m1 = new THREE.ShaderMaterial({ uniforms: { ...y }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: YHT + `
      void main(){vec3 p=pos(u);float D=-p.z;if(D>150.){gl_FragColor=vec4(1.,D,0.,1.);return;}vec3 n=nor(p);float vi=max(.12,dot(n,normalize(-p)));
      float R=mix(.75,2.2,clamp(D/70.,0.,1.))*mix(.17,1.,smoothstep(1.3,3.6,D)),r=min(.12,R*P[1][1]*.5/D),rs=0.,s=0.;vec2 rk=mod(floor(gl_FragCoord.xy),4.);float a=(mod(rk.x*5.+rk.y*2.+mod(rk.x,2.)*rk.y,4.)*4.+mod(rk.x+rk.y*3.,4.)+.5)/16.*6.2832;
      for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,t=a+float(i)*2.39996;vec2 o=vec2(cos(t)*P[0][0]/P[1][1],sin(t))*r*f;vec3 v=pos(u+o)-p;float d=dot(v,v),k=max(0.,dot(v,n)-.014-D*.0022-sqrt(d)*.05/vi*.35);s+=k/(d+.045)*smoothstep(R*R*1.6,0.,d)*(.4+f);}
      float q=clamp(1.-s*.24*mix(.75,1.,clamp(D/20.,0.,1.)),0.,1.);gl_FragColor=vec4(mix(q,1.,smoothstep(90.,150.,D)),D,0.,1.);}` });
    this.m2 = new THREE.ShaderMaterial({ uniforms: { ...y, tD: { value: null }, tA: { value: null }, V: { value: new THREE.Matrix4() }, iV: { value: new THREE.Matrix4() }, pa: { value: new THREE.Vector2() }, aoK: { value: 1 }, ma: { value: 0 }, ves: { value: 0 }, w0: { value: 0 }, aur: { value: new THREE.Vector3() }, aurC: { value: new THREE.Color() }, sumu: { value: 0 }, t: { value: 0 }, tL: { value: null }, lK: { value: 1 }, lW: { value: 0 }, lF: { value: new THREE.Color() }, lS: { value: new THREE.Vector3(0, 1, 0) } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: YHT + TAIVAS_GL + `uniform vec3 lF,lS;
      uniform sampler2D tD,tA;uniform mat4 V,iV;` + LASI_GL + `uniform vec2 pa;uniform float aoK,ma,sumu,t,ves,w0;uniform vec3 aur,aurC;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      void main(){vec4 c=texture2D(tD,u);vec3 p=pos(u);float D=-p.z;bool sky=D>4000.;
      if(aoK>0.&&D<150.){float s=0.,w=0.;for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++){vec2 q=texture2D(tA,u+(vec2(float(x),float(y))-.5)*pa).rg;float k=exp(-abs(q.g-D)/(D*.02+.05));s+=q.r*k;w+=k;}float a=w>.01?s/w:1.;float l=dot(c.rgb,vec3(.3,.5,.2));c.rgb*=mix(1.,mix(pow(a,1.25),1.,smoothstep(1.2,2.5,l)),aoK);}
      if((ma>0.||ves>0.)&&c.a>.97&&D<mix(130.,420.,ves)){vec3 n=nor(p),wn=(iV*vec4(n,0.)).xyz,w=(iV*vec4(p,1.)).xyz;float me=ves*step(w.y,-1.9)*step(-4.2,w.y)*step(.5,wn.y);if(me>.5||ma>0.&&wn.y>.965&&D<130.&&(ma>.9||w.y<.45+w0)){float la=nn(w.xz*.33)*.6+nn(w.xz*1.1)*.4,lat=smoothstep(.42,.6,la-(1.-ma)*.17);
        vec2 rn=(vec2(nn(w.xz*9.+t*2.5),nn(w.xz*9.+37.-t*2.1))-.5)*mix(.09,.024,lat)*exp(-D*.055);if(me>.5){lat=1.;rn=(vec2(nn(w.xz*.9+t*.9)+nn(w.xz*3.1-t*1.3)*.5,nn(w.xz*.9+37.-t*.8)+nn(w.xz*3.1+11.+t*1.1)*.5)-.75)*.11*exp(-D*.006);}vec3 un=normalize((V*vec4(rn.x,1.,rn.y,0.)).xyz),vd=normalize(p),r=reflect(vd,un);float F=.05+.95*pow(1.-clamp(dot(-vd,un),0.,1.),4.);
        float st=.28+D*.012+me*.25,j=ig(gl_FragCoord.xy);vec3 q=p+r*st*j;vec3 hc=vec3(0.);float hk=0.;for(int i=0;i<26;i++){q+=r*st;st*=1.17;vec4 e=P*vec4(q,1.);vec2 s=e.xy/e.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||e.w<0.)break;float z=pos(s).z,d=z-q.z;if(d>0.&&d<st*1.7+.3){vec2 b=vec2(0.,px.y*(3.+D*.05));vec3 h0=texture2D(tD,s).rgb;hc=h0*.4+(pos(s+b).z<z*1.35-2.?h0:texture2D(tD,s+b).rgb)*.3+(pos(s-b).z<z*1.35-2.?h0:texture2D(tD,s-b).rgb)*.3;if(pos(s+px*1.5).z<z*1.5-6.||pos(s-px*1.5).z<z*1.5-6.)hc*=.45;hc=min(hc,vec3(mix(1.8,.42,smoothstep(12.,55.,D))));hk=smoothstep(0.,.08,s.y)*smoothstep(0.,.05,1.-abs(s.x*2.-1.)*.5-.5+.5)*(1.-float(i)/26.)*(me>.5?1.:1.-.8*smoothstep(35.,95.,D));break;}}
        c.rgb=mix(c.rgb,hc,clamp(F*hk*(me>.5?.95:mix(.5*ma*ma,1.,lat)*min(1.,ma*1.9)*1.25*(w.y<-.06?.08:1.)*(me>.5?1.:1.-.95*smoothstep(1.01,1.12,c.g/max(max(c.r,c.b),1e-3)))),0.,.85));}}
      // kaukaiset talot sulautuvat siihen taivaan väriin, joka niiden takana on, ja etäisyys syö sinistä valoa
      if(!sky&&lW>.01&&D>25.){vec3 wv=normalize((iV*vec4(p,0.)).xyz);float fa=1.-exp(-D*D*sumu*sumu);vec3 ta=ilmaV(normalize(vec3(wv.x,max(wv.y,0.)*.6+.035,wv.z)),lS);c.rgb*=mix(vec3(1.),exp(-D*vec3(.6e-4,1.1e-4,2.2e-4)),lW);c.rgb=max(c.rgb+(ta-lF)*fa*lW,0.);}
      if(!sky){vec3 vd=normalize(p);c.rgb+=aurC*pow(max(dot(vd,aur),0.),7.)*(1.-exp(-D*sumu*1.6))*.42;}
      vec2 k=u-.5;c.rgb*=1.-dot(k,k)*.32;if(!(c.r+c.g+c.b<4e3))c=vec4(texture2D(tD,u+px*3.).rgb,1.);if(!(c.r+c.g+c.b<4e3))c=vec4(.05,.05,.05,1.);float kk=max(c.r,max(c.g,c.b));if(kk>9.)c.rgb*=9./kk;float lm=1.;if(lOn>.5){float gz=lasiin(p).z;if(gz>0.&&(1.-gz)*length(p)>.15)lm=.5;}gl_FragColor=vec4(max(c.rgb,0.),lm);}` });
    this.fq = new FullScreenQuad(); this.y = y;
  }
  aseta(v, fog) { const u = this.m2.uniforms; this.marka = v.marka || 0; u.sumu.value = fog.density; u.aurC.value.copy(v.sun.color).multiplyScalar(v.sun.intensity * .22); u.aur.value.copy(v.dir).transformDirection(this.cam.matrixWorldInverse); u.t.value = performance.now() / 1000 % 1000; this.tunneli = !!v.tunneli; const q = v.ilma?.U; if (q) { u.tL.value = q.tL.value; u.lK.value = q.lK.value; u.lW.value = v.tunneli ? 0 : q.lW.value * (v.ilma.taso ?? 1); u.lF.value.copy(q.lF.value); u.lS.value.copy(v.dir); } }
  setSize(w, h) { this.w = w; this.h = h; this.ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }
  render(R, kirj, luku) {
    luku = this.maailma || luku; this.lasi?.(); const c = this.cam, y = this.y, u = this.m2.uniforms; y.tZ.value = luku.depthTexture; y.P.value.copy(c.projectionMatrix); y.iP.value.copy(c.projectionMatrixInverse); u.V.value.copy(c.matrixWorldInverse); u.iV.value.copy(c.matrixWorld);
    const ao = this.laatu > 1 && !this.riisu; if (ao) { y.px.value.set(1 / this.ao.width, 1 / this.ao.height); this.fq.material = this.m1; R.setRenderTarget(this.ao); this.fq.render(R); }
    y.px.value.set(1 / this.w, 1 / this.h); u.tD.value = luku.texture; u.tA.value = this.ao.texture; u.pa.value.set(1 / this.ao.width, 1 / this.ao.height); u.aoK.value = ao ? 1 : 0; u.ma.value = this.riisu || this.tunneli || this.kuiva || this.marka < .99 && !ao ? 0 : this.marka; u.ves.value = this.vesi && ao && !this.tunneli ? 1 : 0; this.fq.material = this.m2; R.setRenderTarget(this.renderToScreen ? null : kirj); this.fq.render(R);
  }
}

// Elokuvallinen viimeistely: filmin sävykäyrä, jaettu sävytys, auringonsäteet, valojuovat, reunahämärä ja rae
const SAVYT = { // wb, varjot, valot, kylläisyys, kontrasti, valotus, säteet, juovat, hehku
  aamu: [[1.04, 1, .95], [.40, .50, .63], [.63, .53, .39], 1.06, .22, 1.0, .55, .5, .36], paiva: [[1.025, 1, .965], [.41, .52, .59], [.59, .52, .42], 1.1, .24, 1.0, .35, .25, .26],
  ilta: [[1.02, 1, .965], [.38, .49, .63], [.61, .54, .40], 1.12, .24, 1.06, .7, .7, .42], yo: [[.96, 1, 1.05], [.38, .50, .66], [.64, .53, .41], 1.08, .2, .74, 0, 1, .42] };
export class ElokuvaPass extends Pass {
  constructor(cam, bloom) {
    super(); this.cam = cam; this.bloom = bloom; this.v = new THREE.Vector3(); this.nyt = null; this.fq = new FullScreenQuad(this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VS, uniforms: { tD: { value: null }, wb: { value: new THREE.Vector3(1, 1, 1) }, va: { value: new THREE.Vector3(.5, .5, .5) }, hi: { value: new THREE.Vector3(.5, .5, .5) }, ky: { value: 1 }, ko: { value: .2 }, ex: { value: 1 }, sa: { value: 0 }, ju: { value: 0 }, au: { value: new THREE.Vector3() }, aC: { value: new THREE.Color() }, as: { value: 1 }, t: { value: 0 }, no: { value: 0 } }, fragmentShader: `varying vec2 u;uniform sampler2D tD;uniform vec3 wb,va,hi,au,aC;uniform float no,ky,ko,ex,sa,ju,as,t;
      float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 film(vec3 x){x*=.98;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 k=u-.5;float r2=dot(k*vec2(1.,.8),k);vec2 ca=k*r2*.0075;vec3 c=vec3(texture2D(tD,u-ca).r,texture2D(tD,u).g,texture2D(tD,u+ca).b);float j=ig(gl_FragCoord.xy);
      if(no>.002){float nk=no*smoothstep(.05,.26,r2);if(nk>.0008){vec3 s=c;for(int i=1;i<7;i++)s+=min(texture2D(tD,u-k*nk*(float(i)-j)*.34).rgb,vec3(6.));c=s/7.;}}
      if(sa>.01){vec2 d=(au.xy-u)/18.;vec2 q=u+d*j;float w=1.,s=0.;for(int i=0;i<18;i++){vec3 e=texture2D(tD,clamp(q,.001,.999)).rgb;s+=min(max(dot(e,vec3(.3,.55,.15))-1.05,0.),3.)*w*smoothstep(.36,.08,length((q-au.xy)*vec2(as,1.)));w*=.94;q+=d;}c+=aC*s*sa*.045*smoothstep(1.3,.1,length((u-au.xy)*vec2(as,1.)));}
      if(ju>.01){vec3 s=vec3(0.);for(int i=-7;i<=7;i++){float o=(float(i)+j-.5)*.016;vec3 e=texture2D(tD,vec2(u.x+o,u.y)).rgb;s+=min(max(e-2.2,0.),4.)*exp(-abs(o)*22.);}c+=dot(s,vec3(.33))*vec3(.35,.6,1.)*ju*.016;}
      c*=wb*ex;{float L0=max(dot(c,vec3(.2126,.7152,.0722)),1e-4);vec3 f1=film(c),f2=c*(film(vec3(L0)).r/L0);f2=mix(f2,vec3(1.),smoothstep(.8,2.2,max(f2.r,max(f2.g,f2.b)))*smoothstep(.85,2.4,L0)*.6);c=clamp(mix(f1,f2,.75),0.,1.);}float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,ky);{float l2=dot(c,vec3(.2126,.7152,.0722));c*=mix(1.,l2*(3.-2.*l2),ko*.8);}
      l=dot(c,vec3(.2126,.7152,.0722));c+=(va-.5)*pow(1.-l,2.5)*.26*smoothstep(0.,.12,l+.03)+(hi-.5)*l*(1.-l*.55)*.3;
      c*=1.-smoothstep(.12,.62,r2)*.34;c=max(c,0.);c=mix(c,pow(c,vec3(.86)),.45*(1.-smoothstep(0.,.35,l)));c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
      c+=(hh(gl_FragCoord.xy+fract(t)*vec2(311.,173.))-.5)*(.034-.018*l);gl_FragColor=vec4(clamp(c,0.,1.),1.);}` }));
  }
  aseta(aika, saa, v, dt = .016) { // sävyt liukuvat, kun valo vaihtuu (tunneli, sää)
    const A = SAVYT[aika] || SAVYT.paiva, u = this.m.uniforms, harmaa = saa !== 'selkea' && saa !== 'kostea' && saa !== 'syksy', tu = v.tunneli, a = this.nyt && (this.nyt.avain === aika + saa || v.liuku > 0) ? Math.min(1, dt * (v.liuku > 0 ? .14 : 2)) : 1, L = (p, x) => p + (x - p) * a, V = (p, x) => p.set(L(p.x, x[0]), L(p.y, x[1]), L(p.z, x[2])); this.nyt = { avain: aika + saa };
    V(u.wb.value, tu ? [1, 1, 1] : harmaa ? [A[0][0] - .05, 1, A[0][2] + .045] : A[0]); V(u.va.value, tu ? [.44, .51, .57] : A[1]); V(u.hi.value, tu ? [.55, .52, .45] : A[2]); u.ky.value = L(u.ky.value, tu ? 1.05 : A[3] - (harmaa ? .1 : 0)); u.ko.value = L(u.ko.value, A[4]); u.ex.value = L(u.ex.value, tu ? 1.05 : A[5]); u.ju.value = L(u.ju.value, tu ? .4 : A[7]);
    const s = this.v.copy(v.dir).multiplyScalar(1000).add(this.cam.position).project(this.cam), e = s.z < 1 && Math.abs(s.x) < 1.7 && Math.abs(s.y) < 1.9 ? (1 - Math.max(0, Math.max(Math.abs(s.x) - 1, Math.abs(s.y) - 1)) / .7) : 0; u.au.value.set(s.x * .5 + .5, s.y * .5 + .5, 0); u.sa.value = tu || harmaa ? 0 : A[6] * Math.max(0, Math.min(1, e)); u.aC.value.copy(v.sun.color); u.as.value = this.cam.aspect; u.t.value = performance.now() / 1000 % 97; this.bloom.strength = L(this.bloom.strength, A[8]); this.bloom.radius = .68; this.bloom.threshold = 1.15;
  }
  render(R, kirj, luku) { this.m.uniforms.tD.value = luku.texture; R.setRenderTarget(this.renderToScreen ? null : kirj); this.fq.render(R); }
}
