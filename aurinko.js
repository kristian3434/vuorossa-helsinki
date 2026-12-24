// Matala aurinko häikäisee ohjaamossa. Häikäisy mitataan kuvasta auringon kohdalta, joten talo, puu tai aurinkolippa poistaa sen oikeasti
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function teeHaikaisy(cam, R) {
  const v = new THREE.Vector3(), o = { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; let a = new THREE.WebGLRenderTarget(1, 1, o), b = new THREE.WebGLRenderTarget(1, 1, o); const luku = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }), pala = new Uint8Array(4);
  const H = { arvo: 0, el: 0, az: 0, nakyy: 0 }; let T = 0, kesken = false;
  const sm = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader });
  class Haikaisy extends Pass {
    constructor() {
      super(); this.enabled = false; this.fq = new FullScreenQuad();
      this.mitta = sm({ tD: { value: null }, tE: { value: null }, au: { value: new THREE.Vector3() }, as: { value: 1 }, k: { value: .1 } }, `varying vec2 u;uniform sampler2D tD,tE;uniform vec3 au;uniform float as,k;void main(){float s=0.;for(int i=0;i<24;i++){float f=(float(i)+.5)/24.,t=float(i)*2.39996;vec2 q=au.xy+vec2(cos(t)/as,sin(t))*sqrt(f)*.017;vec3 c=texture2D(tD,clamp(q,.001,.999)).rgb;s+=smoothstep(1.8,5.,dot(c,vec3(.3,.55,.15)));}s=smoothstep(.02,.5,s/24.)*au.z;float e=texture2D(tE,vec2(.5)).r;if(!(e>=0.&&e<2.))e=0.;gl_FragColor=vec4(mix(e,s,s<e?min(1.,k*1.6):k),0.,0.,1.);}`);
      this.kopio = sm({ tD: { value: null } }, 'varying vec2 u;uniform sampler2D tD;void main(){gl_FragColor=vec4(texture2D(tD,vec2(.5)).rrr,1.);}');
      this.loppu = sm({ tD: { value: null }, tE: { value: null }, au: { value: new THREE.Vector3() }, aC: { value: new THREE.Color() }, as: { value: 1 } }, `varying vec2 u;uniform sampler2D tD,tE;uniform vec3 au,aC;uniform float as;void main(){vec4 c=texture2D(tD,u);float h=texture2D(tE,vec2(.5)).r;if(h>.003){vec2 d=(u-au.xy)*vec2(as,1.);float r=length(d),t=atan(d.y,d.x),s=pow(abs(sin(t*3.+.4)),18.)*.5+pow(abs(sin(t*7.+1.3)),30.)*.3;float g=2.6*exp(-r*7.)+.62*exp(-r*2.1)+.14+s*exp(-r*4.)*1.1;c.rgb=c.rgb*(1.-.3*h)+aC*g*h;}gl_FragColor=vec4(c.rgb,1.);}`);
    }
    setSize(w, h) { this.as = w / h; }
    render(r, kirj, lu) {
      const F = this.fq, m = this.mitta.uniforms, l = this.loppu.uniforms, vanha = r.getRenderTarget(); m.tD.value = lu.texture; m.tE.value = a.texture; m.as.value = l.as.value = this.as; F.material = this.mitta; r.setRenderTarget(b); F.render(r); [a, b] = [b, a];
      l.tD.value = lu.texture; l.tE.value = a.texture; l.au.value.copy(m.au.value); F.material = this.loppu; r.setRenderTarget(this.renderToScreen ? null : kirj); F.render(r);
      if (!kesken && T > .3 && r.readRenderTargetPixelsAsync) { T = 0; kesken = true; this.kopio.uniforms.tD.value = a.texture; F.material = this.kopio; r.setRenderTarget(luku); F.render(r); r.readRenderTargetPixelsAsync(luku, 0, 0, 1, 1, pala).then(() => { H.arvo = pala[0] / 255; }).catch(() => {}).finally(() => { kesken = false; }); }
      r.setRenderTarget(vanha);
    }
  }
  H.pass = new Haikaisy();
  // valot: suunta ja väri, on: ohjaamonäkymä kirkkaalla säällä, th: ajoneuvon suunta
  H.paivita = (dt, valot, on, th) => {
    T += dt; const d = valot.dir; H.el = Math.asin(Math.max(-1, Math.min(1, d.y))); let q = Math.atan2(-d.x, -d.z) - th; H.az = Math.atan2(Math.sin(q), Math.cos(q)); // az > 0: aurinko vasemmalla
    if (!on || valot.tunneli) { H.pass.enabled = false; H.arvo = 0; H.nakyy = 0; return; }
    v.copy(d).multiplyScalar(1000).add(cam.position).project(cam); const e = v.z < 1 && Math.abs(H.az) < 1.4 ? Math.max(0, 1 - Math.max(0, Math.max(Math.abs(v.x), Math.abs(v.y)) - .93) / .07) : 0, u = H.pass.mitta.uniforms;
    u.au.value.set(v.x * .5 + .5, v.y * .5 + .5, e); u.k.value = Math.min(1, dt * 7); H.nakyy = e; if (!e && H.arvo < .01) { H.pass.enabled = false; H.arvo = 0; return; } H.pass.enabled = true;
    const c = H.pass.loppu.uniforms.aC.value.copy(valot.sun.color); c.multiplyScalar(1 / Math.max(.2, Math.max(c.r, c.g, c.b)));
  };
  return H;
}
