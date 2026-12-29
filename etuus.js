// Liikennevaloetuus: ajoneuvo tunnistetaan sen lähestyessä risteystä, ja valo-ohjaus saa pyynnön itsestään.
// Myöhässä kulkeva vuoro saa vahvan etuuden, ajallaan kulkeva tavallisen ja etuajassa kulkeva heikon.
const KIERTO = 38, TUNNISTUS = 170, PITO = 14.5; // valokierto: 0–17 oma vihreä, 17–20 keltainen, 20–22 kaikille punainen, 22–33 risteävän vihreä, 33–36 sen keltainen, 36–38 kaikille punainen
export const VOIMA = { heikko: { k: 1.5, pit: 2, n: 'heikko, olet etuajassa' }, tavallinen: { k: 3, pit: 6, n: 'tavallinen' }, vahva: { k: 6, pit: 12, n: 'vahva, olet myöhässä' } };
let S = new Map(), Q = null, X = null;
export const siirto = g => S.get(g) || 0;
export function alku(x) { X = x; S = new Map(); Q = null; }
export const lopeta = () => { Q = null; X = null; };
const vaihe = (g, T) => { const p = (T + g * 11 + siirto(g)) % KIERTO; return p < 0 ? p + KIERTO : p; };
const luokka = er => er > 60 ? 'vahva' : er < -60 ? 'heikko' : 'tavallinen';
// matka seuraaviin valoihin ja se, onko niitä ennen vielä palvelematon pysäkki
function edessa(P, W) { const g = W.sig[P.sg]; if (!g) return null; const d = g.s - P.s; if (d < -1) return null; const st = W.stopObj[P.i]; return { g, d, pys: !!st && P.palveltu !== P.i && st.s < g.s + 2 && st.s > P.s - 10 && !X.ohi(), ovi: !!P.ovi }; }
export function askel(dt, P, W, T) {
  if (!X) return; if (X.kulkijat) for (const g of X.kulkijat()) { const p = vaihe(g, T); if (p >= 31) S.set(g, siirto(g) - dt); } // suojatiellä kävelevä ehtii yli ennen oman suunnan vihreää
  const e = edessa(P, W); if (Q && (!e || Q.i !== P.sg)) Q = null; if (!e) return;
  if (!Q && e.d < TUNNISTUS && !e.pys && !e.ovi) Q = { i: P.sg, g: e.g.g, v: luokka(P.er || 0), pit: 0 }; if (!Q) return; Q.v = luokka(P.er || 0); // aikataulutilanne tarkistetaan koko ajan
  const v = VOIMA[Q.v], p = vaihe(Q.g, T);
  if (p >= 22 && p < 33 && !X.kulkijat?.().has(Q.g)) S.set(Q.g, siirto(Q.g) + Math.min(dt * (v.k - 1), 33 - p)); // risteävän suunnan vihreä lyhenee, keltainen ja suoja-ajat pysyvät
  else if (p >= PITO && p < 17 && Q.pit < v.pit && e.d > -1) { S.set(Q.g, siirto(Q.g) - dt); Q.pit += dt; Q.pitenee = true; return; } // palava vihreä pitenee
  Q.pitenee = false;
}
// sekunnit oman suunnan vihreään
export function odotus() { if (!Q || !X) return 0; const p = vaihe(Q.g, X.T()); if (p < 17) return 0; const k = VOIMA[Q.v].k; return p < 22 ? 22 - p + 11 / k + 5 : p < 33 ? (33 - p) / k + 5 : KIERTO - p; }
export const paalla = () => !!Q;
export const nyt = () => Q && { voima: Q.v, pitenee: !!Q.pitenee, pit: Q.pit, i: Q.i };
export const lyhyt = () => !Q ? '' : Q.v === 'vahva' ? 'Valoetuus vahva' : Q.v === 'heikko' ? 'Valoetuus heikko' : 'Valoetuus';
