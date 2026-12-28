// Auringon rata, pehmenevät varjon reunat ja kevyet varjot matalalle grafiikalle
import * as THREE from 'three';
// ---------- auringon paikka Helsingissä ----------
const LAT = 60.17 * Math.PI / 180, SL = Math.sin(LAT), CL = Math.cos(LAT), R_ = Math.PI / 180;
// kausi: deklinaatio ja auringon keskipäivä kellossa (tammikuun loppupuoli talviajassa, lokakuun puoliväli kesäajassa)
const KAUSI = { talvi: { d: -20.1, k: 12.52 }, syksy: { d: -9, k: 13.1 } };
const korkeus = (d, H) => Math.asin(Math.sin(d * R_) * SL + Math.cos(d * R_) * CL * Math.cos(H * R_)) / R_;
const suunta = (d, H) => (Math.atan2(Math.sin(H * R_), Math.cos(H * R_) * SL - Math.tan(d * R_) * CL) / R_ + 180 + 360) % 360;
const muisti = new Map();
// kesä: valaistuksen oma lähtökohta (az, alt, klo) sijoitetaan oikealle radalle. Talvella ja syksyllä käytetään oikeaa kalenterirataa; jos aurinko olisi
// aamulla tai illalla horisontin alla, vuoro alkaa auringonnoususta tai päättyy auringonlaskuun
function rata(aika, A, kausi) {
  const av = aika + kausi; if (muisti.has(av)) return muisti.get(av); const q = KAUSI[kausi]; let o;
  if (!q) { const a = A.alt * R_, z = A.az * R_, d = Math.asin(Math.sin(a) * SL + Math.cos(a) * CL * Math.cos(z)) / R_, H = Math.atan2(-Math.sin(z) * Math.cos(a), Math.sin(a) * CL - Math.cos(a) * SL * Math.cos(z)) / R_; o = { d, H }; }
  else { let H = (A.klo - q.k) * 15; const raja = H < 0 ? 3.2 : 4.6; if (korkeus(q.d, H) < raja) { const s = Math.sign(H); H = Math.abs(H); while (H > 0 && korkeus(q.d, H) < raja) H -= .25; H *= s; } o = { d: q.d, H }; }
  muisti.set(av, o); return o;
}
export function aurinko(aika, A, kausi, klo, ulos) { // klo tunteina, palauttaa korkeuden asteina
  let az = A.az, alt = A.alt; if (A.yo < .9) { const o = rata(aika, A, kausi); let e = klo == null ? 0 : klo - A.klo; if (e < -12) e += 24; if (e > 12) e -= 24; const H = o.H + Math.max(-4, Math.min(5, e)) * 15; alt = Math.max(2.6, korkeus(o.d, H)); az = suunta(o.d, H); }
  const a = az * R_, k = alt * R_; ulos.set(Math.sin(a) * Math.cos(k), Math.sin(k), -Math.cos(a) * Math.cos(k)); return alt;
}
// ---------- pehmenevä reuna: mitä kauempana varjon heittäjä on, sitä leveämpi puolivarjo ----------
{ const C = THREE.ShaderChunk, a = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', b = '#elif defined( SHADOWMAP_TYPE_VSM )', f = 'float getShadow(', z = 'shadowCoord.z += shadowBias;'; let s = C.shadowmap_pars_fragment;
  if ([a, b, f, z].every(x => s.split(x).length === 2)) {
    const i = s.indexOf(a) + a.length, j = s.indexOf(b);
    s = s.slice(0, i) + '\nif ( shadowRadius > 2.0 ) { shadow = aurinkoVarjo( shadowMap, shadowMapSize, shadowRadius, shadowCoord.xyz, vaTaso ); } else {\n' + s.slice(i, j) + '\n}\n' + s.slice(j);
    s = s.replace(z, z + `
  vec2 vaTaso = vec2( 0. ); if ( shadowRadius > 2.0 ) { vec3 vX = dFdx( shadowCoord.xyz ), vY = dFdy( shadowCoord.xyz ); float vD = vX.x * vY.y - vX.y * vY.x; if ( abs( vD ) > 1e-14 ) vaTaso = vec2( vY.y * vX.z - vX.y * vY.z, vX.x * vY.z - vY.x * vX.z ) / vD; float vP = length( vaTaso ) * 14. / shadowMapSize.x; if ( vP > .055 ) vaTaso *= .055 / vP; }`);
    s = s.replace(f, `float aurinkoVarjo( sampler2D m, vec2 koko, float R, vec3 c, vec2 g ) {
    vec2 t = 1. / koko; float a = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.2831853, n = 0., s = 0., v = 0.;
    for ( int i = 0; i < 9; i ++ ) { float k = a + float( i ) * 2.399963; vec2 o = vec2( cos( k ), sin( k ) ) * sqrt( ( float( i ) + .3 ) / 9. ) * 12. * t; float d = unpackRGBAToDepth( texture2D( m, c.xy + o ) ), q = c.z + dot( g, o ); if ( d < q ) { s += q - d; n += 1.; } }
    float r = n > .5 ? clamp( s / n * R, 0., 14. ) : 0.;
    if ( n < .5 ) { v = 1.; }
    else if ( r < 2.2 ) { vec2 u = c.xy * koko - .5, p = floor( u ), f = u - p; for ( int y = -1; y < 3; y ++ ) for ( int x = -1; x < 3; x ++ ) { vec2 o = ( p + vec2( x, y ) + .5 ) * t - c.xy; float w = ( x < 0 ? 1. - f.x : x > 1 ? f.x : 1. ) * ( y < 0 ? 1. - f.y : y > 1 ? f.y : 1. ); v += w * step( c.z + dot( g, o ), unpackRGBAToDepth( texture2D( m, c.xy + o ) ) ); } v /= 9.; }
    else { for ( int i = 0; i < 18; i ++ ) { float k = a + float( i ) * 2.399963; vec2 o = vec2( cos( k ), sin( k ) ) * sqrt( ( float( i ) + .5 ) / 18. ) * r * t; v += step( c.z + dot( g, o ), unpackRGBAToDepth( texture2D( m, c.xy + o ) ) ); } v /= 18.; }
    vec2 e = abs( c.xy - .5 ) * 2.; return mix( v, 1., smoothstep( .86, 1., max( e.x, e.y ) ) );
  }
  ` + f); C.shadowmap_pars_fragment = s;
  } }
// ---------- matala grafiikka: pehmeä laikku auringon suuntaan ----------
export function teeKevyet(scene) {
  const kuva = (w, h, piirra) => { const e = document.createElement('canvas'); e.width = w; e.height = h; piirra(e.getContext('2d')); return new THREE.CanvasTexture(e); };
  // pehmennys lasketaan itse: iPhonen selain ei tue piirtopinnan sumennusta
  const pehmea = (w, h, f) => kuva(w, h, g => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.data[(y * w + x) * 4 + 3] = 255 * Math.max(0, Math.min(1, f((x + .5) / w, (y + .5) / h))); g.putImageData(d, 0, 0); }), sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const kt = pehmea(64, 64, (x, y) => sm(0, .3, x) * sm(0, .3, 1 - x) * sm(0, .24, y) * sm(0, .24, 1 - y));
  const it = pehmea(32, 128, (x, y) => { const u = Math.abs(x - .5) * 2, vart = (1 - sm(.3, .72, u)) * sm(.13, .22, y) * (1 - sm(.96, 1, y)), paa = 1 - sm(.55, 1.25, Math.hypot(u / .34, (y - .1) / .07)); return Math.max(vart, paa) * (.4 + .6 * y); });
  const tee = (map, n) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), n); // syvyys lasketaan hieman lähemmäs kameraa, jotta varjo näkyy myös korokkeiden ja reunakivien päällä
    m.material.onBeforeCompile = h => { h.vertexShader = h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = projectionMatrix * vec4( mvPosition.xyz * .97, 1. ); gl_Position.z = q.z / q.w * gl_Position.w; }'); };
    m.count = 0; m.frustumCulled = false; m.visible = false; m.renderOrder = 1; scene.add(m); return m; };
  const K = tee(kt, 90), I = tee(it, 90), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const pane = (M, x, y, z, th, w, l) => { if (M.count >= 90) return; m.compose(p.set(x, y + .16, z), q.setFromAxisAngle(Y, th), s.set(w, 1, l)); M.setMatrixAt(M.count++, m); };
  return { K, I, paivita(on, dir, voima, laatikot, ihmiset, cam) {
    K.visible = I.visible = on && voima > .04; if (!K.visible) return; K.count = I.count = 0; K.material.opacity = .66 * voima; I.material.opacity = .66 * voima; const v = Math.hypot(dir.x, dir.z) || 1, ux = -dir.x / v, uz = -dir.z / v, c = v / Math.max(.04, dir.y);
    for (const [x, y, z, th, w, l, h] of laatikot) { const d = Math.min(h * c, h * 1.6), ox = ux * d, oz = uz * d, a = Math.abs(ox * Math.cos(th) - oz * Math.sin(th)), b = Math.abs(ox * Math.sin(th) + oz * Math.cos(th)); pane(K, x + ox / 2, y, z + oz / 2, th, (w + a) * 1.45, (l + b) * 1.3); }
    const kul = Math.atan2(ux, uz) + Math.PI; for (const o of ihmiset) { if (o.ih === undefined || (o.x - cam.x) ** 2 + (o.z - cam.z) ** 2 > 3600) continue; const l = Math.min(1.72 * (o.h || 1) * c, 4.2) + .25; pane(I, o.x + ux * (l / 2 - .12), o.y || 0, o.z + uz * (l / 2 - .12), kul, .8, l); }
    K.instanceMatrix.needsUpdate = I.instanceMatrix.needsUpdate = true;
  } };
}
