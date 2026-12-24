// Koulut pysäkkien lähellä. Osoitteet: Helsingin kaupungin äänestyspaikkaluettelo ja koululuettelo
export const KOULUT = {
  'Kapteeninkatu': 'Tehtaankadun ala-asteen koulu', 'Eiran sairaala': 'Tehtaankadun ala-asteen koulu', 'Kaisaniemenkatu': 'Kaisaniemen ala-asteen koulu', 'Kampintori': 'Ressun peruskoulu', 'Crusellinsilta': 'Crusellin peruskoulu', 'Välimerenkatu': 'Jätkäsaaren peruskoulu', 'Huutokonttori': 'Jätkäsaaren peruskoulu',
  'Liisanpuistikko': 'Kruununhaan yläasteen koulu', 'Kansallisarkisto': 'Kruununhaan yläasteen koulu', 'Karhupuisto': 'Kallion ala-asteen koulu', 'Kallion virastotalo': 'Kallion ala-asteen koulu', 'Fleminginkatu': 'Aleksis Kiven peruskoulu', 'Sturenkatu': 'Åshöjdens grundskola', 'Alppila': 'Alppilan lukio', 'Vallilan kirjasto': 'Vallilan ala-asteen koulu', 'Mäkelänrinne': 'Mäkelänrinteen lukio',
  'Töölön kirjasto': 'Töölön ala-asteen koulu', 'Taivallahti': 'Taivallahden peruskoulu', 'Apollonkatu': 'Taivallahden peruskoulu', 'Jalavatie': 'Meilahden ala-asteen koulu', 'Tilkka': 'Pikku Huopalahden ala-asteen koulu', 'Asemapäällikönkatu': 'Pasilan peruskoulu', 'Laajalahden aukio': 'Munkkiniemen yhteiskoulu', 'Tiilimäki': 'Munkkiniemen yhteiskoulu', 'Munkkivuori': 'Munkkivuoren ala-asteen koulu', 'Porintie': 'Munkkivuoren ala-asteen koulu',
  'Polariksenkatu': 'Kalasataman peruskoulu', 'Kulosaari/Itäväylä': 'Kulosaaren ala-asteen koulu', 'Haakoninlahdenpuisto': 'Kruunuvuorenrannan koulu', 'Yliskylänkulma': 'Laajasalon peruskoulu',
  'Arabiankatu': 'Arabian peruskoulu', 'Kaironkatu': 'Arabian peruskoulu', 'Olympiakylä': 'Käpylän peruskoulu', 'Kimmontie': 'Käpylän peruskoulu', 'Metsolantie': 'Kottby grundskola', 'Antti Korpin tie': 'Koskelan ala-asteen koulu', 'Kestikuja': 'Oulunkylän ala-aste, Veräjälaakso', 'Maunula': 'Maunulan ala-asteen koulu', 'Oulunkylän keskusta': 'Oulunkylän ala-asteen koulu',
  'Takomotie': 'Strömbergin ala-asteen koulu', 'Riihipellontie': 'Konalan ala-asteen koulu', 'Kantelettarentie': 'Kannelmäen peruskoulu', 'Näyttelijäntie': 'Pohjois-Haagan ala-asteen koulu',
  'Latokartano': 'Latokartanon peruskoulu', 'Agronominkatu': 'Latokartanon peruskoulu', 'Viikin normaalikoulu': 'Viikin normaalikoulu', 'Pihlajiston ostosk.': 'Pihlajiston ala-asteen koulu', 'Pihlajamäentie': 'Pihlajamäen ala-asteen koulu', 'Pukinmäen asema': 'Pukinmäenkaaren peruskoulu', 'Kukkaniityntie': 'Botby grundskola', 'Myllypuron jäähalli': 'Itäkeskuksen peruskoulu', 'Alakiventie 5': 'Myllypuron peruskoulu'
};
const SOLMU = /\(M\)|asema|Rautatientori|Kamppi|Hakaniemi|Lasipalatsi|Ylioppilastalo|Messukeskus|sairaala|Oulunkylän keskusta|Pitäjänmä/;
export const solmu = n => SOLMU.test(n);
export const LIIK = { aamu: { m: 1.75, autot: 1.4, tyhja: .3, lapset: 1 }, paiva: { m: 1, autot: 1, tyhja: .5, lapset: .4 }, ilta: { m: 1.6, autot: 1.45, tyhja: .34, lapset: .6 }, yo: { m: .5, autot: .6, tyhja: .68, lapset: 0 } };
const R = Math.random;
// matkustajien määrä pysäkeillä kellonajan, solmukohtien ja koulujen mukaan. Palauttaa odottajat ja lasten määränpäät
export function kysynta(st, a, b, aika, o) { // o: {ratikka, metro, bussi, ruuhka}
  const L = LIIK[aika] || LIIK.paiva, odot = st.map((q, i) => { if (i < a || i >= b) return 0; const s = solmu(q.n); if (o.bussi && i > a && !s && R() < L.tyhja * (o.ratikka ? .9 : 1) * (o.ruuhka ? .25 : 1)) return 0; return Math.round((1 + R() * (s ? 11 : 5) * (o.metro ? 2.4 : o.ratikka ? 1.6 : 1) * (o.ruuhka ? 2.1 : 1)) * (.55 + .45 * L.m) * (R() < .5 ? 1 : L.m ** .5)) | 0; }), lapset = {}, koulut = [];
  // hiljaisempia pysäkkejä on joka vuorolla: vähintään osuus muista kuin solmupysäkeistä jää tyhjäksi
  if (o.bussi && !o.ruuhka) { const v = st.map((q, i) => i).filter(i => i > a && i < b && !solmu(st[i].n)), k = Math.round(v.length * L.tyhja * .85); let n = v.filter(i => !odot[i]).length; for (const i of v.sort(() => R() - .5)) { if (n >= k) break; if (odot[i]) { odot[i] = 0; n++; } } }
  if (o.metro || !L.lapset) return { odot, lapset, koulut };
  st.forEach((q, j) => { if (!KOULUT[q.n]) return; koulut.push({ i: j, n: KOULUT[q.n], s: q.s }); if (R() > .35 + L.lapset * .65) return;
    const lisaa = (i, k) => { if (i < a || i >= b || k <= i || k > b) return; odot[i]++; (lapset[i] ||= []).push(k); };
    if (aika === 'aamu') for (let i = Math.max(a, j - 7); i < j; i++) { if (R() < .5) continue; for (let n = 1 + (R() * 2.6 | 0); n > 0; n--) lisaa(i, j); } // kouluun
    else for (let n = Math.round((2 + R() * 5) * L.lapset * 1.5); n > 0; n--) lisaa(j, Math.min(b, j + 2 + (R() * 6 | 0))); }); // koulusta ja harrastuksista kotiin
  return { odot, lapset, koulut };
}
// montako jää pois seuraavalla pysäkillä; bussissa välillä ei kukaan
export function jaajat(P, st, nimi, o) { if (st === P.b) return P.mat; const L = LIIK[P.aika] || LIIK.paiva, l = Math.min(P.mat, P.lapA[st] || 0), s = solmu(nimi); if (o.bussi && !s && R() < (P.odot[st] ? L.tyhja * .7 : L.tyhja * .4 + .52) * (P.ruuhka ? .5 : 1)) return l; const mu = P.mat - l; return l + Math.min(mu, (R() * Math.min(P.ruuhka ? P.tila * .28 : 8, mu * .4 + 1) * (s ? 1.7 : 1) * (.6 + .4 * L.m)) | 0); }
