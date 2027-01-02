// Näppäinmerkinnät nappeihin ja ilmoitusten paikka: vasen reuna, oikea reuna tai keskellä
const $ = i => document.getElementById(i);
const NAPIT = { bpap: '9', btauko: 'P', bkam: 'C', bpal: 'R', bkello: 'H', btorvi: '7', bvalo: 'L', bohj: 'O', bsis: '5', bkul: 'nolla', bsin: 'G', bpuo: '8', bkis: 'B', bpyy: 'V', bpes: '9', blas: 'J', blip: 'K', ilmaM: 'M', ilmaP: 'U', btalvi: '6', bhuol: 'Y', bkuul: 'Z', blai: 'I', bradio: 'N', bkoko: 'Ä', vv: 'Q', vo: 'E', laiteKu: 'Z', laiteX: 'I', talviX: '6', jatkav: 'P' };
for (const [i, k] of Object.entries(NAPIT)) { const b = $(i); if (b) { b.dataset.n = k; b.setAttribute('aria-keyshortcuts', k === 'nolla' ? '0' : k); } }
addEventListener('keydown', e => { if (e.key?.toLowerCase() === 'ä' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !$('hud').hidden && !$('bkoko').hidden) $('bkoko').click(); });
const alue = document.createElement('div'); alue.id = 'ilmot'; alue.hidden = true; $('hud').insertBefore(alue, $('ohjaus')); let tila = 0;
export function ilmoAsetus(as) {
  document.body.classList.toggle('nappain', !!as.napn); tila = as.ilmo; alue.hidden = !tila; alue.dataset.p = tila === 2 ? 'oikea' : 'vasen';
  if (tila) alue.append($('btoimi'), $('vihje'), $('toastit')); else { $('hud').insertBefore($('toastit'), $('ohjaus')); $('hud').insertBefore($('btoimi'), $('pist2')); $('hud').insertBefore($('vihje'), $('pist2')); }
  ilmoPaikka();
}
// etsii reunasta vapaan kohdan, ettei ilmoitus mene korttien, nappien tai liikenteenohjauksen päälle
const ESTEET = ['ylos', 'kart', 'pbtn', 'pist2', 'mitt', 'vika', 'ohjaus', 'laite', 'talvi', 'komm', 'ratti', 'jarru', 'kaasu', 'kisko', 'nop', 'raja', 'ovi', 'vv', 'vo', 'reuna'];
let vx = -1, vy = -1;
const KOOT = ['', 'tiivis', 'tiivis vain', 'tiivis vain kapea']; // ahtaassa paikassa näkyy vähemmän ilmoituksia kerralla
export function ilmoPaikka() {
  if (!tila || $('hud').hidden) return; const W = innerWidth, H = innerHeight, R = document.body.classList.contains('mob') ? 12 : 16, A = 8, oikea = tila === 2 && W > 560; if (!alue.offsetWidth) return; alue.dataset.p = oikea ? 'oikea' : 'vasen';
  // puhelin vaakasuunnassa: vihje kolmen napin viereen ylös, ellei paneeli ole auki
  if (document.body.classList.contains('mob') && W > H && !['vika', 'ohjaus', 'laite', 'talvi', 'komm'].some(i => $(i)?.offsetWidth)) { const q = $('blisaa').getBoundingClientRect(), x = Math.round(q.right + 10), y = Math.round(q.top + 3); alue.className = 'tiivis'; if (x !== vx || y !== vy) { vx = x; vy = y; alue.style.left = x + 'px'; alue.style.top = y + 'px'; } return; }
  const E = []; for (const i of ESTEET) { const r = $(i)?.getBoundingClientRect(); if (r?.width > 1 && r.height > 1) E.push(r); }
  const mob = document.body.classList.contains('mob'), alku = mob ? $('btauko').getBoundingClientRect().bottom + A : Math.min(150, H * .3), ys = [alku, ...E.map(r => r.bottom + A)].filter(y => y > 60).sort((a, b) => a - b); let par = null;
  for (const [n, k] of KOOT.entries()) { alue.className = k; const w = alue.offsetWidth, h = Math.max(alue.offsetHeight, n ? 40 : 96), reuna = x => oikea ? W - R - w - x : x - R;
    const xs = [oikea ? W - R - w : R, ...E.flatMap(r => [r.left - A - w, r.right + A])].filter(x => x >= R - 1 && x + w <= W - R + 1 && (n === 3 || (oikea ? x + w / 2 >= W / 2 : x + w / 2 <= W / 2))).sort((a, b) => reuna(a) - reuna(b));
    for (const x of xs) { const y = ys.find(y => y + h <= H - R && !E.some(r => r.left < x + w + A - 1 && r.right > x - A + 1 && r.top < y + h + A - 1 && r.bottom > y - A + 1)); if (y !== undefined) { par = [x, y]; break; } } if (par) break; }
  par ||= [R, alku]; const [x, y] = par.map(Math.round); if (x !== vx || y !== vy) { vx = x; vy = y; alue.style.left = x + 'px'; alue.style.top = y + 'px'; }
}
// jos napit eivät mahdu yhteen pystyriviin, ne menevät kahteen
const rivita = () => { const p = $('pbtn'); if (!$('hud').hidden) p.classList.toggle('kaksi', 250 + [...p.children].filter(b => b.offsetWidth).length * 52 > innerHeight); };
setInterval(() => { rivita(); ilmoPaikka(); }, 200); addEventListener('resize', ilmoPaikka);
