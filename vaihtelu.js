// Vaihteleva sää: sää muuttuu matkan varrella pehmeästi. Jokaisessa ryhmässä lumi joko on maassa koko ajan tai ei ollenkaan,
// jotta se ei ilmesty tai katoa kesken matkan. Lämpötila, musta jää ja sohjo muuttuvat säätilan mukana
const rnd = (a, b) => a + Math.random() * (b - a), ota = l => l[Math.random() * l.length | 0];
// säätilat, joilla on oma pito tai ulkonäkö: saa = näkyvä perussää, T = ulkolämpö, mj = musta jää, soh = sohjo, jaa = lisää jäätä
const TILA = {
  syyssade: { saa: 'syksy', sade: 1, muoto: { wet: 1, cloud: 1, sunK: .3, tint: '#96a0a8', fog: .002 } },
  mustajaa: { saa: 'kostea', T: -4, mj: 1 }, jaasade: { saa: 'sade', T: -1, mj: .85, sade: 1 }, suoja: { saa: 'kostea', T: 3 }, suojasade: { saa: 'sade', T: 3, sade: 1 },
  jaatyva: { saa: 'talvi', T: -7, soh: 0, jaa: 1 }, // sohjo ei ole oma säänsä: sitä on laikkuina aina, kun lunta on maassa (TALVI.sohjo), paitsi kovassa pakkasessa
};
const SEUR = {
  vaihteleva: { selkea: ['pilvi'], pilvi: ['sade', 'sade', 'sade', 'selkea', 'sumu'], sade: ['kostea', 'kostea', 'sade'], kostea: ['selkea', 'selkea', 'pilvi', 'sade'], sumu: ['selkea', 'pilvi'] },
  vaihtelevas: { syksy: ['syyssade'], syyssade: ['syksy', 'syksy', 'syyssade'] },
  vaihtelevan: { suojasade: ['mustajaa', 'mustajaa', 'jaasade'], suoja: ['mustajaa', 'suojasade'], mustajaa: ['suojasade', 'suojasade', 'suoja', 'jaasade'], jaasade: ['mustajaa', 'suojasade'] },
  vaihtelevat: { talvi: ['lumi', 'lumi', 'jaatyva'], lumi: ['talvi', 'talvi', 'lumi', 'jaatyva'], jaatyva: ['lumi', 'lumi', 'talvi'] },
  mustajaa: {},
};
const ALKU = { vaihteleva: ['selkea', 'pilvi', 'pilvi', 'sumu', 'kostea', 'sade'], vaihtelevas: ['syksy', 'syksy', 'syyssade'], vaihtelevan: ['suojasade', 'suoja', 'mustajaa'], vaihtelevat: ['talvi', 'talvi', 'lumi'], mustajaa: ['mustajaa'] };
SEUR.sohjo = SEUR.vaihtelevat; ALKU.sohjo = ALKU.vaihtelevat; // aiemmin arvotut uran vuorot
const T = { selkea: 'Pilvet väistyvät ja aurinko tulee esiin', selkea_y: 'Pilvet väistyvät ja taivas selkenee', pilvi: 'Taivas menee pilveen', sumu: 'Sumu nousee, näkyvyys heikkenee', kostea: 'Sade lakkaa, tie on vielä märkä', sade0: 'Alkaa tihkua, tie muuttuu liukkaaksi', sade1: 'Alkaa sataa kovaa, tie muuttuu liukkaaksi', sadeU: 'Sade alkaa uudelleen', sadeE: 'Sade heikkenee', sadeY: 'Sade yltyy', lumi: 'Alkaa sataa lunta', lumi0: 'Alkaa sataa hiljalleen lunta', lumi1: 'Alkaa pyryttää, näkyvyys heikkenee', lumiE: 'Lumisade heikkenee', lumiY: 'Lumisade sakenee', talvi: 'Taivas selkenee, lunta on maassa',
  syksy: 'Sade lakkaa, lehdet jäävät märiksi', syyssade0: 'Alkaa tihkua, märät lehdet ovat liukkaita', syyssade1: 'Alkaa sataa, märät lehdet ovat liukkaita', syyssadeE: 'Sade heikkenee', syyssadeY: 'Sade yltyy',
  mustajaa: 'Lämpötila laskee pakkaselle, märkä tie jäätyy', jaasade: 'Jäätävää sadetta, tie jäätyy nopeasti', suoja: 'Lämpötila nousee plussalle, jää sulaa', suojasade: 'Lämpenee ja alkaa sataa vettä, jää sulaa', jaatyva: 'Pakkanen kiristyy, tie ja kiskot jäätyvät' };
const Q = {}; let S = null; // Q: kunkin ryhmän tämänhetkinen sää, S: ajossa olevan vuoron tila
export const ehto = { T: undefined, mj: 0, soh: 1, jaa: 0 };
export const onko = v => v in SEUR;
const perus = t => TILA[t]?.saa || t, laji = t => t === 'lumi' ? 'lumi' : t === 'sade' || TILA[t]?.sade ? 'sade' : '';
const voima = () => Math.random() < .5 ? rnd(.32, .5) : rnd(.85, 1);
const uusi = v => { const t = ota(ALKU[v]); return { t, m: laji(t) ? voima() : 0 }; };
export const nyt = v => onko(v) ? perus((Q[v] ||= uusi(v)).t) : v;
export const muoto = v => onko(v) ? TILA[Q[v]?.t]?.muoto : undefined;
export const arvo = v => { if (onko(v)) Q[v] = uusi(v); };
export const maarat = v => { const q = Q[v], l = q && laji(q.t); return { sade: l === 'sade' ? q.m : 0, lumi: l === 'lumi' ? q.m : 0 }; };
const kohde = t => TILA[t] || {};
let auto_ = null; const LUMI_ = { lumi: 1, talvi: 1 }, AUTOSAA = ['selkea', 'pilvi', 'sumu', 'kostea', 'sade'], autoEhto = () => { const n = auto_(); return { T: n.T, mj: n.mj, soh: n.T !== undefined && n.T < -6 ? 0 : 1 }; };
export function alku(v, auto) { auto_ = v === 'auto' && auto || null; if (auto_) { const n = auto_(); Q.auto = { t: n.saa, m: laji(n.saa) ? n.voima : 0 }; S = { v: 'auto', t: 20, siirto: null }; const k = autoEhto(); ehto.T = k.T; ehto.mj = k.mj; ehto.soh = k.soh; ehto.jaa = 0; return; } S = onko(v) ? { v, t: v === 'vaihtelevan' ? rnd(30, 50) : rnd(45, 80), siirto: null } : null; const k = S ? kohde((Q[v] ||= uusi(v)).t) : {}; ehto.T = k.T; ehto.mj = k.mj || 0; ehto.soh = k.soh ?? 1; ehto.jaa = k.jaa || 0; }
export function lopeta() { S = auto_ = null; ehto.T = undefined; ehto.mj = ehto.jaa = 0; ehto.soh = 1; }
export function askel(dt, x) { // x: P, W, valot, toast, ulkona
  if (!S) return; const q = Q[S.v], P = x.P, nopea = S.v === 'vaihtelevan'; { const k = auto_ ? autoEhto() : kohde(S.siirto ? S.siirto.b : q.t), l = (n, s) => { const b = k[n] ?? (n === 'soh' ? 1 : 0); ehto[n] += Math.max(-dt / s, Math.min(dt / s, b - ehto[n])); }; l('mj', (k.mj || 0) > ehto.mj ? 16 : 22); l('soh', 45); l('jaa', 25); if (k.T === undefined) ehto.T = undefined; else ehto.T = ehto.T === undefined ? k.T : ehto.T + (k.T - ehto.T) * Math.min(1, dt / 14); }
  if (S.siirto) { const u = S.siirto; u.t += dt; const k = Math.min(1, u.t / u.kesto), la = laji(u.a), lb = laji(u.b), r = (a, b) => Math.min(1, Math.max(0, (k - a) / (b - a))); if (u.kuva) x.valot.siirry(k, dt);
    // sateen loppuessa sade harvenee ensin, alkaessa taivas tummuu ensin
    let vaihto; if (la && la === lb) { x.valot.maaraan(la, u.m0 + (u.m1 - u.m0) * k); vaihto = k > .5; } else { if (la) x.valot.maaraan(la, u.m0 * (1 - r(0, .45))); if (lb) x.valot.maaraan(lb, u.m1 * r(la ? .45 : .3, .9)); vaihto = lb ? k > (la ? .48 : .33) : la ? k > .44 : k > .4; }
    if (vaihto) P.saa = perus(u.b);
    if (k >= 1) { q.t = u.b; P.saa = perus(u.b); q.m = u.m1; S.siirto = null; S.t = auto_ ? 15 : nopea ? rnd(40, 80) : rnd(70, 150); } return; }
  let L = auto_ ? null : SEUR[S.v][q.t], mA; if (!auto_ && !L || (S.t -= dt) > 0 || !x.ulkona) return;
  if (auto_) { S.t = 15; const n = auto_(); mA = laji(n.saa) ? n.voima : 0; if (n.saa === q.t && Math.abs(mA - q.m) < .2 || !(LUMI_[n.saa] ? LUMI_[q.t] : AUTOSAA.includes(n.saa) && AUTOSAA.includes(q.t))) return; L = [n.saa]; } // oikea sää muuttui: lumi ei ilmesty eikä katoa kesken matkan
  const a = q.t; let b = ota(L); if (!auto_ && b === 'sumu' && P.aika === 'paiva') b = 'sade'; let m1 = auto_ ? mA : laji(b) ? voima() : 0; if (!auto_ && a === b && Math.abs(m1 - q.m) < .25) m1 = q.m > .7 ? .4 : 1;
  const n = a === b ? b + (m1 > q.m ? 'Y' : 'E') : a === 'kostea' && b === 'sade' ? 'sadeU' : T[b + '0'] ? b + (m1 > .7 ? 1 : 0) : b === 'selkea' && P.valo === 'yo' ? 'selkea_y' : b, kuva = perus(a) !== perus(b) || TILA[a]?.muoto !== TILA[b]?.muoto;
  S.siirto = { a, b, t: 0, kesto: a === b ? 14 : nopea ? rnd(16, 24) : rnd(28, 38), m0: q.m, m1, kuva }; if (kuva) x.valot.vaihda(x.W, P.valo || P.aika, perus(b), S.siirto.kesto, TILA[b]?.muoto || {}); x.toast(T[n]);
}
export const tila = () => S && { ...S, nyt: Q[S.v] };
export const pakota = t => { if (S) { Q[S.v].t = t; alku(S.v); } }; // testejä varten
