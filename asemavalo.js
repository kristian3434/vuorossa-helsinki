// Metroasemien valaistus: laiturin valorivit valaisevat lattian, seinät, junan ja ihmiset samalla valolla
import * as THREE from 'three';
const N = 8, A = new Float32Array(N * 4).fill(1e-9), B = new Float32Array(N * 4).fill(1e-9), C = new Float32Array(8).fill(1e-9), J = new Float32Array(24).fill(1e-9), U = THREE.ShaderLib.physical.uniforms;
U.asA = { value: A }; U.asB = { value: B }; U.asC = { value: C }; U.asJ = { value: J };
THREE.ShaderChunk.lights_physical_pars_fragment += `
#ifdef STANDARD
uniform vec4 asA[${N}];uniform vec4 asB[${N}];uniform vec4 asC[2];uniform vec4 asJ[6];
// A: valorivin keskilinjan pala (x0,z0,x1,z1), B: (rivin etäisyys keskeltä, korkeus, voima, aseman leveys), C: väri ja yleisvalo, J: vaunut (x,z,suunta,puolipituus)
void asemaValo(vec3 vp,vec3 vn,float ro,vec3 f0,out vec3 E,out vec3 S){
  E=vec3(0.);S=vec3(0.);
  mat3 iv=transpose(mat3(viewMatrix));vec3 p=cameraPosition-iv*vp,n=normalize(iv*vn),V=normalize(iv*vp);
  float bd=1e9;int bi=-1;vec2 bt=vec2(1.,0.),bq=vec2(0.);float bu=0.;
  for(int i=0;i<${N};i++){if(asB[i].z<.001)continue;vec2 a=asA[i].xy,d=asA[i].zw-a;float t=clamp(dot(p.xz-a,d)/dot(d,d),0.,1.);vec2 q=a+d*t;float e=distance(p.xz,q);if(e<bd){bd=e;bi=i;bt=normalize(d);bq=q;}}
  if(bi<0||bd>40.)return;
  vec4 b=asB[bi];vec2 r=p.xz-bq,sv=vec2(-bt.y,bt.x);float la=dot(r,sv),al=abs(dot(r,bt));
  float w=exp(-max(0.,al-1.)*.13)*(1.-smoothstep(b.w,b.w+3.,abs(la)));if(w<.004)return;
  vec4 c=asC[bi<${N / 2}?0:1];
  float sisa=0.;for(int i=0;i<6;i++){if(asJ[i].w<.1)continue;vec2 d=p.xz-asJ[i].xy;float s=sin(asJ[i].z),k=cos(asJ[i].z);if(abs(d.x*k-d.y*s)<1.5&&abs(d.x*s+d.y*k)<asJ[i].w&&p.y>b.y-3.9&&p.y<b.y-.98)sisa=1.;}
  vec3 nn=vec3(dot(n.xz,sv),n.y,dot(n.xz,bt));float I=0.;vec3 R=reflect(-V,n);vec3 rr=vec3(dot(R.xz,sv),R.y,0.);float sp=0.,le=.16+ro*ro*2.4;
  for(int m=-1;m<=1;m+=2){vec2 L=vec2(float(m)*b.x-la,b.y-p.y);float l=length(L);L/=max(l,.01);float em=smoothstep(-.05,.4,L.y);
    I+=em*(max(0.,dot(nn.xy,L)*.8+.2)*(1.-.25*abs(nn.z))+.1*abs(nn.z))/(.45+l*.42);
    if(rr.y>.02){float h=la+rr.x*max(b.y-p.y,0.)/rr.y-float(m)*b.x;sp+=em*step(p.y,b.y)*exp(-h*h/(le*le))*.3/(le*(1.+max(b.y-p.y,0.)/rr.y*.08));}}
  float ymp=c.w*(.72-.12*n.y+.2*max(0.,-n.y));
  vec3 fr=f0+(1.-f0)*pow(1.-max(dot(n,V),0.),5.)*(1.-ro);
  E=c.rgb*b.z*w*(I+ymp)*(1.-.72*sisa);S=c.rgb*b.z*w*sp*fr*(1.-sisa);
}
#endif
`;
THREE.ShaderChunk.lights_fragment_begin += `
#if defined(STANDARD) && defined(RE_IndirectDiffuse)
{vec3 aE,aS;asemaValo(vViewPosition,geometryNormal,material.roughness,material.specularColor,aE,aS);irradiance+=aE*PI;reflectedLight.directSpecular+=aS;}
#endif
`;
const V0 = new THREE.Color('#ffefd8');
// valitsee kaksi lähintä asemaa; yo 0–1 määrää, paljonko lamput näkyvät ulkoasemilla päivänvalossa
export function asemaValot(W, s, yo, vaunut) {
  const R = W?.asemaR; let on = false;
  if (R?.length) {
    const l = R.map(q => [Math.max(q.a - s, s - q.b, 0), q]).filter(q => q[0] < 260 && q[1].v).sort((a, b) => a[0] - b[0]).slice(0, 2).map(q => q[1]).sort((a, b) => a.a - b.a);
    for (let i = 0; i < 2; i++) { const q = l[i], I = q ? q.v.I * (q.maan ? 1 : q.v.kat ? .3 + .7 * yo : .15 + .85 * yo) : 0; for (let j = 0; j < 4; j++) { const k = i * 16 + j * 4; if (q) { on = true; for (let u = 0; u < 4; u++) A[k + u] = q.v.p[j][u] || 1e-9; B[k] = q.v.r; B[k + 1] = q.v.y; B[k + 3] = q.v.w; } B[k + 2] = I || 1e-9; if (!q) B[k + 3] = 1e-9; } if (q) { C[i * 4] = q.v.c.r; C[i * 4 + 1] = q.v.c.g; C[i * 4 + 2] = q.v.c.b; C[i * 4 + 3] = q.v.a; } }
  } else for (let k = 2; k < N * 4; k += 4) B[k] = B[k + 1] = 1e-9;
  for (let i = 0; i < 6; i++) { const v = on && vaunut?.[i]; J[i * 4 + 3] = v ? v[3] : 1e-9; if (v) { J[i * 4] = v[0]; J[i * 4 + 1] = v[1]; J[i * 4 + 2] = v[2]; } }
  return on;
}
export const savy = c => V0.clone().lerp(new THREE.Color(c), .5);
export const asemaU = { asA: { value: A }, asB: { value: B } }; // sade ja lumi eivät putoa aseman katon läpi
