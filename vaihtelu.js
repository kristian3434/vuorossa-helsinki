// Vaihteleva sää: sää muuttuu matkan varrella pehmeästi. Kesäsää ja talvisää vaihtelevat omissa ryhmissään,
// jotta lumi ei ilmesty tai katoa kesken matkan
const rnd = (a, b) => a + Math.random() * (b - a), ota = l => l[Math.random() * l.length | 0];
const SEUR = {
  vaihteleva: { selkea: ['pilvi'], pilvi: ['sade', 'sade', 'sade', 'selkea', 'sumu'], sade: ['kostea', 'kostea', 'sade'], kostea: ['selkea', 'selkea', 'pilvi', 'sade'], sumu: ['selkea', 'pilvi'] },
  vaihtelevat: { talvi: ['lumi'], lumi: ['talvi', 'talvi', 'lumi'] },
};
const ALKU = { vaihteleva: ['selkea', 'pilvi', 'pilvi', 'sumu', 'kostea', 'sade'], vaihtelevat: ['talvi', 'talvi', 'lumi'] };
const T = { selkea: 'Pilvet väistyvät ja aurinko tulee esiin', selkea_y: 'Pilvet väistyvät ja taivas selkenee', pilvi: 'Taivas menee pilveen', sumu: 'Sumu nousee, näkyvyys heikkenee', kostea: 'Sade lakkaa, tie on vielä märkä', sade0: 'Alkaa tihkua, tie muuttuu liukkaaksi', sade1: 'Alkaa sataa kovaa, tie muuttuu liukkaaksi', sadeU: 'Sade alkaa uudelleen', sadeE: 'Sade heikkenee', sadeY: 'Sade yltyy', lumi0: 'Alkaa sataa hiljalleen lunta', lumi1: 'Alkaa pyryttää, näkyvyys heikkenee', lumiE: 'Lumisade heikkenee', lumiY: 'Lumisade sakenee', talvi: 'Lumisade lakkaa ja taivas selkenee' };
const Q = {}; let S = null; // Q: kunkin ryhmän tämänhetkinen sää, S: ajossa olevan vuoron tila
export const onko = v => v in SEUR;
const sataa = s => s === 'sade' || s === 'lumi';
const voima = () => Math.random() < .5 ? rnd(.32, .5) : rnd(.85, 1);
export const nyt = v => onko(v) ? (Q[v] ||= uusi(v)).saa : v;
const uusi = v => { const saa = ota(ALKU[v]); return { saa, m: sataa(saa) ? voima() : 0 }; };
export const arvo = v => { if (onko(v)) Q[v] = uusi(v); };
export const maara = v => onko(v) ? Q[v]?.m ?? 0 : 1;
export function alku(v) { S = onko(v) ? { v, t: rnd(45, 80), siirto: null } : null; }
export function askel(dt, x) { // x: P, W, valot, toast, ulkona
  if (!S) return; const q = Q[S.v], P = x.P;
  if (S.siirto) { const u = S.siirto; u.t += dt; const k = Math.min(1, u.t / u.kesto); x.valot.siirry(k, dt);
    // sateen loppuessa sade harvenee ensin, alkaessa taivas tummuu ensin
    const loppuu = !sataa(u.b), mk = Math.min(1, Math.max(0, loppuu ? k / .45 : (k - .3) / .6)); x.valot.maaraan(u.b === 'lumi' || u.a === 'lumi' ? 'lumi' : 'sade', u.m0 + (u.m1 - u.m0) * mk);
    if (P.saa !== u.b && (loppuu ? mk >= .97 || !sataa(u.a) && k > .4 : mk > .04)) { P.saa = q.saa = u.b; }
    if (k >= 1) { q.saa = P.saa = u.b; q.m = u.m1; S.siirto = null; S.t = rnd(70, 150); } return; }
  if ((S.t -= dt) > 0 || !x.ulkona) return;
  const a = q.saa; let b = ota(SEUR[S.v][a]); if (b === 'sumu' && P.aika === 'paiva') b = 'sade'; let m1 = sataa(b) ? voima() : 0; if (a === b && Math.abs(m1 - q.m) < .25) m1 = q.m > .7 ? .4 : 1;
  const nimi = a === b ? b + (m1 > q.m ? 'Y' : 'E') : a === 'kostea' && b === 'sade' ? 'sadeU' : sataa(b) ? b + (m1 > .7 ? 1 : 0) : b === 'selkea' && P.valo === 'yo' ? 'selkea_y' : b;
  S.siirto = { a, b, t: 0, kesto: a === b ? 14 : rnd(28, 38), m0: q.m, m1 }; if (a !== b) x.valot.vaihda(x.W, P.valo || P.aika, b, S.siirto.kesto); x.toast(T[nimi]);
}
export const tila = () => S && { ...S, nyt: Q[S.v] };
