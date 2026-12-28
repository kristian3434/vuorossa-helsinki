// Metron todelliset nopeusrajoitukset.
// Lähteet: Pääkaupunkiseudun Kaupunkiliikenne Oy (yleensä 80 km/h, keskustan tunnelissa 70 km/h) ja Suomen Raitiotieseura, Helsingin metron
// turvalaitteet (Ruoholahti–Sörnäinen 70, Vuosaaren ja Mellunmäen tulo laituriraiteelle 60, kääntöraiteet ja varikko 20).
const siisti = n => String(n).replace(/ \(M\)$/, ''), LAITURI = 97, TULO = 500;
export function oikeatRajat(d) {
  if (!d.metro || d._oikeat || !d.info?.length) return; d._oikeat = 1; const I = d.info, st = d.stops, s = n => st.find(t => siisti(t.n) === n)?.s;
  let L = 0; for (let i = 1; i < d.path.length; i++) L += Math.hypot(d.path[i][0] - d.path[i - 1][0], d.path[i][1] - d.path[i - 1][1]);
  const alue = []; // [alku, loppu, rajoitus]
  { const a = s('Ruoholahti'), b = s('Sörnäinen'); if (a !== undefined && b !== undefined) alue.push([Math.min(a, b) - LAITURI, Math.max(a, b), 70]); else if (b !== undefined && st.at(-1).s === b) alue.push([0, b, 70]); }
  { const t = st.at(-1); if (/^(Vuosaari|Mellunmäki)$/.test(siisti(t.n))) alue.push([t.s - LAITURI - TULO, t.s + 9, 60]); }
  I.forEach((q, i) => { if (q[2] <= 35) alue.push([q[0], I[i + 1]?.[0] ?? L + 99, 20]); }); // varikko ja kääntöraide
  const R = [...new Set([...I.map(q => q[0]), ...alue.flatMap(q => [Math.max(0, q[0]), q[1]])])].filter(x => x <= L).sort((a, b) => a - b), U = [];
  for (const x of R) { const nimi = I.filter(q => q[0] <= x + .01).at(-1)?.[1] ?? '', v = Math.min(80, ...alue.filter(q => x >= q[0] - .01 && x < q[1] - .01).map(q => q[2])), e = U.at(-1); if (!e || e[1] !== nimi || e[2] !== v) U.push([x, nimi, v]); } d.info = U;
}
