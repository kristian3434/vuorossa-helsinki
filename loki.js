// Vikaloki: tekniset tiedot (näytönohjain, grafiikan taso, virheet) pelin omaan yksityiseen tallennustilaan. Vain pelin omistaja näkee ne.
let db = null, haettu = false, ajastin = 0, kirjoittaa = null; const id = 'v' + Date.now(), rivit = [], tiedot = {}, alku = performance.now();
const hae = async () => { if (haettu) return db; haettu = true; try { db = await window.claude?.use?.('db'); } catch { db = null; } return db; };
const talleta = async () => { ajastin = 0; const d = await hae(); if (!d) return; try { await (kirjoittaa = d.doc('vika/' + id).set({ aika: new Date().toISOString(), tiedot: JSON.stringify(tiedot), rivit: rivit.slice(-120) })); } catch (e) { console.warn('Loki ei tallentunut', e); } };
export const tieto = o => Object.assign(tiedot, o);
export function kirjaa(t) { rivit.push(((performance.now() - alku) / 1000).toFixed(1) + ' ' + String(t).slice(0, 700)); if (!ajastin) ajastin = setTimeout(talleta, 700); }
// ennen raskasta vaihetta: odotetaan hetki, että loki ehtii talteen
export const nyt = () => Promise.race([talleta(), new Promise(q => setTimeout(q, 500))]);
export const kaikki = () => rivit;
addEventListener('error', e => kirjaa('sivu: ' + (e.error?.stack || e.message))); addEventListener('unhandledrejection', e => kirjaa('lupaus: ' + (e.reason?.stack || e.reason)));
