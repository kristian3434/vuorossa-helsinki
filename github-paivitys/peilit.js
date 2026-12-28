// Taustapeilit: jokainen peili on oma kamerakuvansa taaksepäin, piirretään vuorotellen ohjaamonäkymässä
import * as THREE from 'three';
export function teePeilit(R, S) {
  const cam = new THREE.PerspectiveCamera(30, 1, .25, 120), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(); let n = 0;
  const alusta = p => { if (p.rt) return; const w = p.px || 224, h = Math.round(w * p.h / p.w); p.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 2 }); p.m.material.dispose(); p.m.material = new THREE.MeshBasicMaterial({ map: p.rt.texture, color: p.savy || '#e6eaec' }); const kl = m => { const u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }; if (!p.suora) kl(p.m); if (p.mon) { p.mon.material.dispose(); p.mon.material = new THREE.MeshBasicMaterial({ map: p.rt.texture }); kl(p.mon); } };
  return {
    paivita(bus, piiloon, kaikki) { // piiloon: kappaleet, jotka eivät saa näkyä peilissä
      const P = bus.peilit || []; if (!P.length) return; n++; const au = R.shadowMap.autoUpdate, tm = R.getRenderTarget(), vis = []; R.shadowMap.autoUpdate = false;
      for (const o of piiloon) if (o) { vis.push([o, o.visible]); o.visible = false; } for (const p of P) { vis.push([p.m, p.m.visible]); }
      const PK = P.filter(p => !p.harva), PH = P.filter(p => p.harva), nyt = PH.length && n % 5 === 4 ? PH[(n / 5 | 0) % PH.length] : PK[n % PK.length]; P.forEach(p => { if (!kaikki && p !== nyt || p.pois) return; /* matkustamon kamerat päivittyvät harvemmin */ alusta(p); p.m.getWorldPosition(v); p.m.getWorldQuaternion(q); for (const x of P) x.m.visible = false; const c = bus.cab.visible; if (!p.sisa) bus.cab.visible = false; bus.peilikuva?.(true, p);
        cam.fov = p.fov; cam.aspect = p.w / p.h; cam.updateProjectionMatrix(); const y = p.pohja.getWorldQuaternion(q); cam.quaternion.copy(y).multiply(new THREE.Quaternion().setFromEuler(e.set(p.kallo || 0, Math.PI + (p.yaw || 0), 0, 'YXZ'))); if (p.kohta) cam.position.copy(p.pohja.localToWorld(v.copy(p.kohta))); else cam.position.copy(v).add(new THREE.Vector3(p.dx || 0, p.dy || 0, p.dz ?? .12).applyQuaternion(y));
        R.setRenderTarget(p.rt); R.clear(); R.render(S, cam); bus.cab.visible = c; bus.peilikuva?.(false, p); });
      for (const [o, x] of vis) o.visible = x; R.setRenderTarget(tm); R.shadowMap.autoUpdate = au;
    },
    vapauta(bus) { for (const p of bus?.peilit || []) { p.rt?.dispose(); p.rt = null; } }
  };
}
