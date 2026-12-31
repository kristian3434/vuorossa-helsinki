// Raitiovaunun kuljettajan pysäkkinäyttö ohjaamossa: seuraava pysäkki ja kolme sitä seuraavaa reittijanalla.
// Pikaratikassa nuolet kertovat, kummalla puolella ovet aukeavat. Perusvaunussa pysäkeillä ovat vaihtoyhteydet.
const METRO = /\(M\)|^(Rautatientori|Päärautatieasema|Kaisaniemenkatu|Hakaniemi|Kampintori|Simonkatu|Kalasatama\/Leonkatu)$/, JUNA = /^(Rautatientori|Päärautatieasema|Pasilan asema|Leppävaaran asema|Huopalahden asema|Oulunkylän asema)$/;
const RUNKO = ['15', '20', '30', '40', '200', '300', '400', '500', '510', '520', '530', '560', '570', '600'];
export const vaihdot = (n, linjat, oma) => [...METRO.test(n) ? ['Metro'] : [], ...JUNA.test(n) ? ['Juna'] : [], ...RUNKO.filter(l => l !== oma && linjat.has(l))];
const F = (g, p, k) => { g.font = `${p} ${k}px "Barlow Semi Condensed", Barlow, Arial`; }, mahd = (g, t, p, k, w) => { do F(g, p, k); while (g.measureText(t).width > w && --k > 12); };
const pillerit = (g, L, x, y, h, x1) => { for (const t of L) { F(g, 700, h * .78); const w = g.measureText(t).width + h * .5; if (x + w > x1) break; g.fillStyle = t === 'Juna' ? '#8c4799' : '#ca4000'; g.beginPath(); g.roundRect(x, y - h / 2, w, h, t === 'Metro' || t === 'Juna' ? h * .2 : h / 2); g.fill(); g.fillStyle = '#fff'; g.fillText(t, x + h * .25, y + h * .05); x += w + 7; } };
const nuoli = (g, x, y, k, s) => { g.save(); g.translate(x, y); g.scale(k * s, k); g.beginPath(); g.moveTo(1, 0); g.lineTo(.1, -.86); g.lineTo(.1, -.36); g.lineTo(-1, -.36); g.lineTo(-1, .36); g.lineTo(.1, .36); g.lineTo(.1, .86); g.fill(); g.restore(); };
export function vaunuPaate(g, q, ero) {
  const X = q.pika, L = q.sv || [], e = L[0] || { n: q.pys, vaihto: [] }, S = L.slice(1, 4), y0 = 236, y1 = X ? 444 : 512, r = (y1 - y0) / 3;
  g.fillStyle = '#0a1f2e'; g.fillRect(0, 0, 512, 576); g.fillStyle = q.vari; g.fillRect(0, 0, 512, 72); g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.textAlign = 'right'; F(g, 700, 52); g.fillText(q.klo, 496, 39); g.textAlign = 'left'; F(g, 700, 58); g.fillText(q.linja, 18, 39);
  g.fillStyle = '#16405c'; g.fillRect(0, 72, 512, y0 - 72); const T = q.loppu ? 'Päätepysäkki' : q.seis ? 'Pysäkki' : 'Seuraava pysäkki'; g.fillStyle = '#c5dcea'; F(g, 600, 30); g.fillText(T, 64, 98); const x = 64 + g.measureText(T).width + 14; if (!X) pillerit(g, e.vaihto || [], x, 98, 31, 506);
  g.fillStyle = '#fff'; mahd(g, e.n, 700, 58, X ? 400 : 440); g.fillText(e.n, 64, 147); F(g, 700, 36); g.fillStyle = '#ffc61e'; g.fillText(q.metri, 64, 204); { const x = 64 + g.measureText(q.metri).width + 18; g.fillStyle = q.ero > 45 ? '#ff9b8f' : '#74e8a6'; mahd(g, ero, 700, 34, 504 - x); g.fillText(ero, x, 204); }
  // reittijana
  g.fillStyle = '#4db8ff'; g.fillRect(28, 147, 8, (S.length ? y0 + r * (S.length - .5) : 147) - 147); if (q.lisaa) g.fillRect(28, y0 + r * 2.5, 8, r / 2);
  const piste = (y, on) => { g.beginPath(); g.arc(32, y, on ? 16 : 11, 0, 7); g.fillStyle = on ? '#ffc61e' : '#0a1f2e'; g.fill(); g.lineWidth = 6; g.strokeStyle = on ? '#fff' : '#4db8ff'; g.stroke(); }; piste(147, 1);
  S.forEach((p, i) => { const y = y0 + r * (i + .5), v = !X && p.vaihto?.length; piste(y, 0); g.fillStyle = '#fff'; mahd(g, p.n, 600, 42, X ? 360 : 420); g.fillText(p.n, 64, v ? y - 17 : y + 2); if (v) pillerit(g, p.vaihto, 64, y + 22, 32, 506); if (X) { const w = g.measureText(p.n).width; g.fillStyle = '#9fd4f5'; nuoli(g, 64 + w + 32, y, 17, p.puoli || 1); } });
  if (!S.length && !q.halli) { g.fillStyle = '#b9d6e8'; F(g, 600, 36); g.fillText('Linja päättyy tähän', 64, y0 + 40); }
  if (X) { const s = e.puoli || 1; g.fillStyle = q.ovi ? '#0a6b3c' : '#12344a'; g.fillRect(0, y1, 512, 68); g.fillStyle = '#fff'; nuoli(g, 54, y1 + 34, 30, s); F(g, 700, 40); g.fillText(s > 0 ? 'Ovet oikealla' : 'Ovet vasemmalla', 104, y1 + 36); }
  const t = q.stop ? 'STOP, joku jää pois' : q.hal || q.etuus || q.mat + ' matkustajaa'; g.fillStyle = q.stop ? '#b3201a' : '#143b57'; g.fillRect(0, 512, 512, 64); g.fillStyle = q.stop ? '#fff' : q.hal ? '#ffd04a' : q.etuus ? '#74e8a6' : '#d8e6ee'; mahd(g, t, 700, 36, 470); g.fillText(t, 18, 546);
}
