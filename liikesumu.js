// Liike-epäterävyys: ohi ajavat ajoneuvot sumenevat oman nopeutensa mukaan ja katu kameran liikkeen mukaan. Oma ajoneuvo ja ohjaamo pysyvät terävinä
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const N = 14, NF = 5, V4 = THREE.Vector4, V3 = THREE.Vector3;
export class LiikePass extends Pass {
  constructor(cam, kohde) {
    super(); this.cam = cam; this.kohde = kohde; this.enabled = false; this.VP = new THREE.Matrix4(); this.ed = new THREE.Matrix4(); this.edP = new V3(); this.edQ = new THREE.Quaternion(); this.on = false; const l = (n, f) => Array.from({ length: n }, f);
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tD: { value: null }, tZ: { value: null }, iP: { value: new THREE.Matrix4() }, iV: { value: new THREE.Matrix4() }, ed: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() }, n: { value: 0 }, nf: { value: 0 }, A: { value: l(N, () => new V4()) }, B: { value: l(N, () => new V4()) }, oma: { value: l(N, () => 0) }, F: { value: l(NF, () => new V4()) }, G: { value: l(NF, () => new V4()) }, gy: { value: 0 }, dt: { value: .016 }, kM: { value: 0 }, kA: { value: 0 }, lahi: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D tD,tZ;uniform mat4 iP,iV,ed;uniform vec2 res;uniform int n,nf;uniform vec4 A[${N}],B[${N}],F[${NF}],G[${NF}];uniform float oma[${N}];uniform float gy,dt,kM,kA,lahi;
      float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      vec4 paik(vec2 q){float z=texture2D(tZ,q).x;vec4 p=iP*vec4(q*2.-1.,z*2.-1.,1.);p/=p.w;return vec4((iV*vec4(p.xyz,1.)).xyz,-p.z);}
      int kuka(vec3 w){if(w.y<gy+.07||w.y>gy+4.5)return -1;for(int i=0;i<${N};i++){if(i>=n)break;vec2 d=w.xz-A[i].xy;if(abs(dot(d,A[i].zw))<B[i].x+.16&&abs(dot(d,vec2(-A[i].w,A[i].z)))<B[i].y+.16)return i;}return -1;}
      vec2 nop(vec3 w,int i){vec3 o=w;float k=kM;if(i>=0){for(int j=0;j<${N};j++)if(j==i){o.xz-=B[j].zw*dt;k=oma[j]>.5?0.:kA;break;}}if(k<=0.)return vec2(0.);vec4 q=ed*vec4(o,1.);if(q.w<.05)return vec2(0.);vec2 v=(u-(q.xy/q.w*.5+.5))*k;float l=length(v);return l>.055?v*.055/l:v;}
      void main(){vec4 c=texture2D(tD,u);vec4 p=paik(u);gl_FragColor=c;if(p.w<lahi)return;int me=kuka(p.xyz);vec2 v=nop(p.xyz,me);float j=ig(gl_FragCoord.xy);
        if(length(v*res)>1.2){vec3 s=c.rgb;float w=1.;for(int i=0;i<9;i++){vec2 q=u+v*((float(i)+j)/9.-.5);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec4 e=paik(q);if(e.w<lahi||kuka(e.xyz)!=me)continue;s+=min(texture2D(tD,q).rgb,vec3(8.));w+=1.;}c.rgb=s/w;}
        for(int f=0;f<${NF};f++){if(f>=nf)break;vec4 b=F[f];if(u.x<b.x||u.y<b.y||u.x>b.z||u.y>b.w)continue;int id=int(G[f].z+.5);if(p.w<G[f].w-3.&&me!=id)continue;vec3 s=vec3(0.),t=vec3(0.);float h=0.,o=0.;for(int i=0;i<10;i++){vec2 q=u+G[f].xy*((float(i)+j)/10.-.5);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec4 e=paik(q);if(e.w<lahi)continue;vec3 x=min(texture2D(tD,q).rgb,vec3(8.));if(kuka(e.xyz)==id){s+=x;h+=1.;}else{t+=x;o+=1.;}}
          if(h<.5)continue;float k=h/max(h+o,1.);if(me==id){if(o>.5)c.rgb=mix(t/o,s/h,k);}else c.rgb=mix(c.rgb,s/h,k);}
        gl_FragColor=vec4(c.rgb,c.a);}` });
    this.fq = new FullScreenQuad(this.m); this.v = new V3(); this.q = new THREE.Quaternion(); this.vp = new THREE.Matrix4();
  }
  setSize(w, h) { this.m.uniforms.res.value.set(w, h); }
  // laatikot: [{x, z, dx, dz, l, w, vx, vz, oma}], sis = ohjaamonäkymä, poikki = kuvakulma vaihtui
  aseta(laatikot, dt, sis, gy, poikki, paalla) {
    const c = this.cam, U = this.m.uniforms; c.updateMatrixWorld(); this.vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); c.getWorldPosition(this.v); c.getWorldQuaternion(this.q); const hyppy = poikki || !this.on || dt < .002 || this.v.distanceTo(this.edP) > 45 * dt + .6 || this.q.angleTo(this.edQ) > 4 * dt + .06;
    U.ed.value.copy(this.ed); this.ed.copy(this.vp); this.edP.copy(this.v); this.edQ.copy(this.q); this.on = paalla; this.enabled = paalla && !hyppy; if (!this.enabled) return;
    const suljin = 1 / 60 / dt; U.dt.value = dt; U.gy.value = gy; U.kM.value = (sis ? .28 : .7) * suljin; U.kA.value = (sis ? .9 : 1.15) * suljin; U.lahi.value = sis ? 2.7 : 0; U.iP.value.copy(c.projectionMatrixInverse); U.iV.value.copy(c.matrixWorld); let n = 0, f = 0;
    for (const b of laatikot) { if (n >= N) break; U.A.value[n].set(b.x, b.z, b.dx, b.dz); U.B.value[n].set(b.l, b.w, b.vx, b.vz); U.oma.value[n] = b.oma ? 1 : 0;
      if (!b.oma && f < NF && Math.hypot(b.vx, b.vz) > .8) { let x0 = 9, y0 = 9, x1 = -9, y1 = -9, D = 1e9, ok = true; for (let i = 0; i < 8; i++) { const s = i & 1 ? 1 : -1, t = i & 2 ? 1 : -1; this.v.set(b.x + b.dx * b.l * s - b.dz * b.w * t, gy + (i & 4 ? b.k || 1.8 : 0), b.z + b.dz * b.l * s + b.dx * b.w * t); const e = this.vp.elements, w = e[3] * this.v.x + e[7] * this.v.y + e[11] * this.v.z + e[15]; if (w < .4) { ok = false; continue; } D = Math.min(D, w); this.v.applyMatrix4(this.vp); const X = this.v.x * .5 + .5, Y = this.v.y * .5 + .5; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
        if (x1 > -.05 && x0 < 1.05 && y1 > 0 && y0 < 1 && x1 > x0) { this.v.set(b.x, gy + .9, b.z).applyMatrix4(this.vp); const X = this.v.x, Y = this.v.y; this.v.set(b.x - b.vx * dt, gy + .9, b.z - b.vz * dt).applyMatrix4(U.ed.value); let vx = (X - this.v.x) * .5 * U.kA.value, vy = (Y - this.v.y) * .5 * U.kA.value; const l = Math.hypot(vx, vy); if (l > .055) { vx *= .055 / l; vy *= .055 / l; } if (ok && Math.hypot(vx * U.res.value.x, vy * U.res.value.y) > 2.5) { const mx = Math.abs(vx) * .5 + .002, my = Math.abs(vy) * .5 + .002; U.F.value[f].set(x0 - mx, y0 - my, x1 + mx, y1 + my); U.G.value[f].set(vx, vy, n, D); f++; } } }
      n++; }
    U.n.value = n; U.nf.value = f;
  }
  render(R, kirj, luku) { this.m.uniforms.tD.value = luku.texture; this.m.uniforms.tZ.value = this.kohde.depthTexture; R.setRenderTarget(this.renderToScreen ? null : kirj); this.fq.render(R); }
}
// lähimmät ajoneuvot kameran ympäriltä; oman ajoneuvon osat ensin
export function liikeLaatikot(P, bus, cam, ratikka, autotL) {
  const l = []; if (P.osat) for (const o of P.osat) l.push({ x: o.x, z: o.z, dx: o.dx, dz: o.dz, l: o.l + .5, w: o.w + .35, vx: 0, vz: 0, oma: 1 }); else for (const o of bus.osat || []) { const t = o.G.rotation.y; l.push({ x: o.G.position.x, z: o.G.position.z, dx: -Math.sin(t), dz: -Math.cos(t), l: o.L / 2 + .6, w: 1.7, vx: 0, vz: 0, oma: 1 }); }
  const e = o => (o.x - cam.position.x) ** 2 + (o.z - cam.position.z) ** 2, m = []; for (const a of P.autot) { if (a.haamu > 0 || a.dx === undefined || e(a) > 6400) continue; const t = a.th, dx = -Math.sin(t), dz = -Math.cos(t); m.push([e(a), { x: a.x, z: a.z, dx, dz, l: a.L, w: a.ty === 'bussi' ? 1.25 : .92, vx: dx * a.v, vz: dz * a.v, k: a.ty === 'bussi' ? 3.1 : a.ty === 'paketti' ? 2.3 : 1.6 }]); }
  for (const o of P.raskaat || []) { if (o.o === P || !o.o || e(o) > 6400) continue; const v = Math.abs(o.o.v || 0); m.push([e(o), { x: o.x, z: o.z, dx: o.dx, dz: o.dz, l: o.l + .2, w: o.w + .12, vx: o.dx * v, vz: o.dz * v, k: 3.7 }]); }
  m.sort((a, b) => a[0] - b[0]); for (const q of m) { if (l.length >= 14) break; l.push(q[1]); } return l;
}
