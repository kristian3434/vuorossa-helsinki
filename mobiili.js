// Puhelimen näkymä: paneelien paikat, lyhyt aikataulutieto ja mittari reunakiveen
const $ = i => document.getElementById(i), px = (n, v) => { v = Math.round(v); if (px[n] !== v) { px[n] = v; document.body.style.setProperty(n, v + 'px'); } };
export const MOB = matchMedia('(pointer:coarse) and (orientation:portrait) and (max-width:560px),(pointer:coarse) and (orientation:landscape) and (max-height:520px)');
const sulje = () => { if ($('pbtn').classList.contains('auki')) $('blisaa').click(); };
// valikko sulkeutuu, kun siitä avattiin paneeli tai pelaaja koskettaa kaasua, jarrua tai rattia
for (const i of ['blai', 'btalvi', 'btauko', 'bhuol', 'bkam']) $(i).addEventListener('click', () => { if (MOB.matches) sulje(); });
for (const i of ['kaasu', 'jarru', 'ratti', 'kangas']) $(i).addEventListener('pointerdown', () => { if (MOB.matches) sulje(); });
function paikat() {
  document.body.classList.toggle('mob', MOB.matches); if (!MOB.matches || $('hud').hidden) return;
  px('--m1', $('ylos').getBoundingClientRect().bottom); px('--m2', $('btauko').getBoundingClientRect().bottom); px('--m3', $('pist2').getBoundingClientRect().bottom);
  // piste kolmen pisteen napissa: valikossa on nappi, jota tarvitaan nyt
  $('blisaa').classList.toggle('tarve', !!document.querySelector('#pbtn :is(.kutsu,.vaara):not([hidden])'));
}
setInterval(paikat, 200); MOB.addEventListener('change', paikat); paikat();
export const lyhytEro = e => { const s = Math.round(Math.abs(e)); return (s < 1 ? '' : e > 0 ? '+' : '−') + (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
// etuoven kulman etäisyys pysäkin reunakiveen, cm
export function reunaan(P, W, ETU) {
  const t = W.d.stops[P.i], k = t?.k; if (!(k > 1)) return null; const f = ETU - 1, fx = -Math.sin(P.th), fz = -Math.cos(P.th), X = P.x + fx * f - fz * 1.275, Z = P.z + fz * f + fx * 1.275, o = W.at(P.s - 1); return (k - ((X - o.x) * -o.dz + (Z - o.z) * o.dx)) * 100;
}
export function mobHud(P, W, { raiteilla, d, ETU }) {
  if (!MOB.matches) return; const e = $('reuna'), cm = raiteilla || P.kaanto || d > 85 || d < -9 || P.sivu > 6 ? null : reunaan(P, W, ETU); e.hidden = cm === null; if (cm === null) return;
  $('reunaT').textContent = cm > 400 ? 'yli 4 m' : cm > 199 ? (cm / 100).toFixed(1).replace('.', ',') + ' m' : Math.max(0, Math.round(cm)) + ' cm'; $('reunaP').style.left = Math.max(0, Math.min(100, 100 - cm / 2)) + '%'; e.className = cm < 8 ? 'liian' : cm <= 60 ? 'ok' : '';
}
