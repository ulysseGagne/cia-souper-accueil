/* Le jeu : trois manches, puis la salle. Une seule horloge (T), une seule caméra,
   et l'histoire écrite de haut en bas dans jouer(). */
const $ = s => document.querySelector(s), doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('#salle'), g = cv.getContext('2d', { alpha: false }), tel = $('#tel'), ecran = $('#ecran'), zone = $('#bulles'), entete = $('header'), fin = $('#fin'), titre2 = $('#scene2'), dit = $('#dit');
const P = {}, cinq = PLACES.map(k => (P[k] = makePerson(CAST[k].name, CAST[k].look)));
let W = 0, H = 0, D = 1, qualite = 1, T = 0, vitesse = 1, etat = 'debut', cote = false, telTop = 0, partiA = 0, clavier = false, presse = false;
let attentes = [], plusTard = [], bulles = [], clic = null, devine = null, menteurs = [], lues = 0, echos = [], dernier = -1;
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const large = () => room.narrow > 0.72;

/* ---------- l'horloge : attendre, plus tard, et un toucher pour aller plus vite ---------- */
const wait = ms => new Promise(ok => attentes.push({ a: T + ms / 1000, ok }));
const apres = (ms, fn) => plusTard.push({ a: T + ms / 1000, fn });
function sonner() {
  const vite = presse && attentes.length; presse = false;
  if (plusTard.length) { const go = plusTard.filter(x => vite || T >= x.a); if (go.length) { plusTard = plusTard.filter(x => !go.includes(x)); go.forEach(x => x.fn()); } }
  if (attentes.length) { const go = attentes.filter(x => vite || T >= x.a); if (go.length) { attentes = attentes.filter(x => !go.includes(x)); go.forEach(x => x.ok()); } }
}

/* ---------- la caméra ---------- */
const PRES = { x: 0, y: 1.66, z: -3.15, pitch: 0.05 };
const region = () => ({ w: W - (cote && etat !== 'salle' ? tel.offsetWidth + 16 : 0) });
function viser(c, pts) { const s = { ...cam }; Object.assign(cam, { ox: 0, oy: 0, f: 1 }, c); const r = pts.map(p => project(...p)); Object.assign(cam, s); return r; }
/* ce qui reste à la salle, à la fin : la carte prend le bas, ou la droite si le téléphone est couché */
function place() { const c = !fin.classList.contains('cache'); return { w: W - (c && cote ? fin.offsetWidth + 16 : 0), haut: titre2.offsetHeight + 12, bas: H - (c && !cote ? fin.offsetHeight + 6 : 0) }; }
function cible() {
  if (etat === 'salle') {
    const { w, haut, bas } = place(), forme = (bas - haut) / w, u = large() ? clamp((forme - 0.38) / 0.2) : clamp((forme - 0.62) / 0.7), pts = [];
    const c = large() ? { x: 0, y: 6.7 + 2 * u, z: -9.6, pitch: 0.44 + 0.09 * u } : { x: 0, y: 5.7 + 3.7 * u, z: -10 - 0.5 * u, pitch: 0.37 + 0.15 * u };
    for (const t of room.tables) pts.push([t.x - t.rx - 0.5, 1.3, t.z], [t.x + t.rx + 0.5, 1.3, t.z], [t.x, 0.3, t.z - 1.3], [t.x, 1.75, t.z + 1]);
    pts.push([0, HEAD_Y - 4.7 * HEAD, room.you.z]); /* « Vous », sur le dossier, reste visible */
    const q = viser(c, pts), xs = q.map(p => p.x), ys = q.map(p => p.y), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const f = Math.min((w * (large() ? 1.03 : 1.22 + 0.36 * u)) / (Math.max(...xs) - Math.min(...xs)), (bas - haut) / (y1 - y0));
    return { ...c, f, ox: w / 2, oy: (haut + bas) / 2 - ((y0 + y1) / 2) * f };
  }
  const r = region(), n = room.narrow, f = Math.min(r.w * (1.5 - (n - 0.5) * 1.56), H * 1.3), [loin, nappe] = viser({ ...PRES, f }, [[0, HEAD_Y, 0.98], [0, TABLE_Y, -0.3]]);
  const debut = etat === 'debut', vu = !entete.classList.contains('parti'), haut = debut ? (vu ? entete.offsetHeight + 2 : 24) : large() ? 88 : 108, bas = cote ? H : telTop;
  const tete = haut + HEAD * loin.k * 1.62, libre = bas - tete - (nappe.y - loin.y) - (debut ? 0 : 50);
  return { ...PRES, f, ox: r.w / 2, oy: tete + Math.max(0, libre * (debut ? 0.5 : 0.34)) - loin.y };
}
let mv = null;
function bougeCam(d) { const a = cible(); if (!d || doux) { Object.assign(cam, a); mv = null; } else mv = { de: { ...cam }, a, t: 0, d }; }
function camera(dt) {
  if (mv) { mv.t += dt; const u = clamp(mv.t / mv.d), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; for (const k in mv.a) cam[k] = mv.de[k] + (mv.a[k] - mv.de[k]) * e; if (u >= 1) mv = null; }
  room.you.show = clamp((-cam.z - 3.5) / 1.3); room.titre += ((etat === 'salle' ? titre2.offsetHeight : 0) - room.titre) * Math.min(1, dt * 3);
}
function mesurer() {
  W = innerWidth; H = innerHeight; cote = W > H * 1.25 && H < 520; document.body.classList.toggle('cote', cote); document.body.classList.toggle('grand', W >= 760 && H >= 640); document.body.style.setProperty('--cote', cote ? '342px' : '0px');
  D = Math.max(1, Math.min(devicePixelRatio || 1, 2) * qualite); cv.width = Math.round(W * D); cv.height = Math.round(H * D); view = { w: W, h: H };
  const n = Math.round(clamp(Math.min(region().w / 900, W / H / 1.05), 0.5, 1) * 20) / 20; /* écran étroit ou tout en hauteur : la table se resserre */
  if (n !== room.narrow || !room.tables.length) { const servi = room.tables[0] ? room.tables[0].foodTo : 0; buildRoom(n, cinq); allumer(lues, true); if (servi) room.tables.forEach(t => (t.food = t.foodTo = 1)); }
  telTop = cote ? H : H - tel.offsetHeight; bougeCam(0); bulles.forEach(taille);
}
/* les k tables les plus proches se parlent */
function allumer(k, net) {
  lues = k; const o = [...room.tables].sort((a, b) => a.far - b.far);
  o.forEach((t, i) => { t.lifeTo = i < k ? 1 : 0; if (net) { t.life = t.lifeTo; if (t.i) for (const p of room.people) if (p.table === t) p.life = p.lifeTo = t.lifeTo; } });
}

/* ---------- le téléphone ---------- */
/* ce qui vient d'apparaître sous un doigt pressé n'est pas encore un choix */
let montre = 0; const tropTot = s => T - montre < s;
function masque() { const c = document.createElement('canvas'), x = (c.width = 132, c.height = 132, c.getContext('2d')); x.scale(52, 52); x.translate(1.27, 1.16); disguise(x, 0, 0, 1); return c; }
const noeud = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = fr(x); return e; };
const COCHE = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.8 8.3 15 16 5.6"/></svg>', CROIX = COCHE.replace(/d="[^"]*"/, 'd="M5 5l10 10M15 5 5 15"');
function telephone(o) {
  const avant = tel.getBoundingClientRect().top; ecran.className = 'g-' + (o.genre || 'rien'); ecran.replaceChildren();
  if (o.role) { const r = noeud('p', 'role'); if (o.masque) r.append(masque()); r.append(fr(o.role)); ecran.append(r); }
  if (o.q) ecran.append(noeud('p', 'q', o.q)); if (o.aide) ecran.append(noeud('p', o.choix ? 'aide' : 'aide seul', o.aide));
  if (o.votes) { const v = noeud('div', 'votes'); v.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 5; i++) v.append(noeud('i')); ecran.append(v); o.votes.forEach((x, i) => cocher(i, x)); }
  if (o.choix) { const c = noeud('div', 'choix'); o.choix.forEach((t, i) => { const b = noeud('button', '', t); b.type = 'button'; b.onclick = () => { if (clic && !tropTot(0.5)) { const f = clic; clic = null; f({ i, de: b.getBoundingClientRect() }); } }; c.append(b); }); ecran.append(c); if (clavier) c.firstChild.focus({ preventScroll: true }); }
  montre = T; ecran.classList.add('change'); tel.getAnimations().forEach(a => a.cancel()); telTop = cote ? H : H - tel.offsetHeight;
  const dy = avant - tel.getBoundingClientRect().top; if (!doux && Math.abs(dy) > 2 && avant < H + 400) tel.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.3,1.2,.5,1)' });
  bougeCam(0.7);
}
function cocher(i, v) { const e = ecran.querySelectorAll('.votes i')[i]; if (e) { e.className = v ? 'oui' : 'non'; e.innerHTML = v ? COCHE : CROIX; } }
const demande = o => { telephone(o); return new Promise(ok => (clic = ok)); };

/* ---------- les bulles ---------- */
const LIRE = s => 580 + s.length * 34;
function bulle(p, texte, { genre = '', tag = 'div', col = 0 } = {}) {
  const el = noeud(tag, `b ${genre}${p ? '' : ' moi'}${col ? ' col' : ''}`), b = { el, p, col, texte: fr(texte) }; el.append(noeud('span', '', texte), noeud('i')); if (tag === 'button') { el.type = 'button'; el.setAttribute('aria-label', fr(`${p.name} : ${texte}`)); }
  zone.append(el); bulles.push(b); taille(b); placer(b);
  if (!col) for (const a of [...bulles]) if (a !== b && a.p && !(a.x + a.w + 6 < b.x || b.x + b.w + 6 < a.x || a.y + a.h + 16 < b.y || b.y + b.h + 16 < a.y)) enlever(a);
  dit.textContent = fr(`${p ? p.name : 'Vous'} : ${texte}`); return b;
}
const grandeur = () => (W >= 760 && H >= 640 ? clamp(H / 800, 1, 1.35) : 1), colonne = () => Math.min(262 * grandeur(), (region().w - 32) / 3);
function taille(b) {
  const s = b.el.style, c = getComputedStyle(b.el), marge = parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) + 1, max = b.col ? colonne() : Math.min((b.p ? 262 : 340) * grandeur(), region().w * (b.p ? 0.66 : 0.86));
  /* des phrases courtes gardent chacune leur ligne, si toutes y tiennent */
  g.font = `${c.fontWeight} ${c.fontSize} "Shantell Sans", cursive`; const tient = t => g.measureText(t).width + marge < max, lignes = [];
  for (const p of b.texte.match(/[^.?!]+[.?!]*/g)) { const d = lignes.length - 1; if (d >= 0 && tient(lignes[d] + p)) lignes[d] += p; else lignes.push(p.trim()); }
  b.el.firstChild.textContent = lignes.every(tient) ? lignes.join('\n') : b.texte; s.width = ''; s.maxWidth = max + 'px';
  /* une bulle sur deux lignes n'est pas plus large que son texte (k : elle est en train d'apparaître) */
  const r = document.createRange(); r.selectNodeContents(b.el.firstChild); const l = [...r.getClientRects()], k = b.el.getBoundingClientRect().width / b.el.offsetWidth || 1;
  if (l.length) s.width = Math.ceil((Math.max(...l.map(x => x.right)) - Math.min(...l.map(x => x.left))) / k + marge) + 'px'; b.w = b.el.offsetWidth; b.h = b.el.offsetHeight;
}
function placer(b) {
  const r = b.p || !cote ? region() : { w: W }; let x = cote ? tel.offsetLeft + tel.offsetWidth / 2 : W / 2, y = (cote ? H - tel.offsetHeight : telTop) - 16, q = x;
  if (b.p) { q = x = b.p.sx; y = b.p.sy - b.p.sr * (b.p.look.hair === 'bun' || b.p.look.hair === 'tuque' ? 1.72 : 1.42) - 10; const e = colonne() / 2 + 8 + b.w / 2; if (b.col === 1) x = Math.min(x, r.w / 2 - e); if (b.col === 3) x = Math.max(x, r.w / 2 + e); }
  b.x = clamp(x - b.w / 2, 8, r.w - b.w - 8); b.y = Math.max(8, y - b.h); b.el.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`; b.el.style.setProperty('--q', clamp(q - b.x, 22, b.w - 22) + 'px');
}
function enlever(b) { bulles = bulles.filter(x => x !== b); b.el.classList.remove('pret'); b.el.classList.add('part'); setTimeout(() => b.el.remove(), 220); }
const taire = () => bulles.forEach(enlever);
function moi(texte, genre, de) {
  const b = bulle(null, texte, { genre }); if (doux) return; const x = de.left + de.width / 2 - (b.x + b.w / 2), y = de.top + de.height / 2 - (b.y + b.h / 2);
  b.el.animate([{ translate: `${x}px ${y}px`, scale: 1 }, { translate: `${x * 0.3}px ${y * 0.3 - 34}px`, scale: 1.12, offset: 0.55 }, { translate: '0 0', scale: 1 }], { duration: 480, easing: 'ease-out' });
}

/* ---------- les cinq ---------- */
const ecoute = q => cinq.forEach(p => p !== q && lookAt(p, q));
const tous = (nom, fn) => cinq.forEach((p, i) => { pose(p, typeof nom === 'function' ? nom(p, i) : nom); if (fn) fn(p, i); });
const regardez = () => cinq.forEach((p, i) => apres(140 + (i * 3 % 5) * 85, () => { pose(p, 'listen'); lookAt(p, null); }));
async function parle(p, texte, ms) { bulle(p, texte); await wait(ms || LIRE(texte)); }
async function suite(s) { for (const [k, t, vers] of s) { const p = P[k]; ecoute(p); pose(p, 'yes'); lookAt(p, P[vers]); pose(P[vers], 'smile'); lookAt(P[vers], p); await parle(p, t); } }
/* un tour de table : chacun réfléchit, décide, se nomme et répond ; les ronds du téléphone suivent les places, de gauche à droite */
async function tour(avis) {
  const v = []; let n = 0;
  for (const k of TOUR) {
    const p = P[k], i = PLACES.indexOf(k), [oui, texte] = avis(k); pose(p, 'think'); lookAt(p, null); await wait(n++ ? 240 : 380);
    v[i] = oui; cocher(i, oui); p.vote = oui ? 1 : -1; p.voteT = T; p.lifeTo = p.namedTo = 1; pose(p, oui ? 'yes' : 'no'); lookAt(p, null); room.tables[0].lifeTo = Math.max(room.tables[0].lifeTo, n / 5);
    cinq.forEach(q => { if (q !== p && q.poseName === 'listen' && q.lifeTo) pose(q, 'smile'); }); ecoute(p); await parle(p, texte);
  }
  return v;
}

/* ---------- l'histoire ---------- */
async function jouer() {
  /* 1. vous mentez */
  let r = await demande({ genre: 'faux', masque: 1, role: M1.role, q: M1.q, aide: M1.aide, choix: M1.choix.map(c => c.dit) });
  const mensonge = M1.choix[r.i], cru = {}; partiA = T; etat = 'table'; entete.classList.add('parti'); echos = mensonge.echo;
  telephone({ genre: 'faux', masque: 1, role: 'Qui vous croit?', votes: [] }); moi(mensonge.dit, 'faux', r.de); regardez(); await wait(1750);
  let v = await tour(k => { cru[k] = mensonge.votes[k][0]; return mensonge.votes[k]; }); const n1 = v.filter(Boolean).length;
  telephone({ genre: 'faux', masque: 1, role: vousCroient(n1), votes: v }); tous('smile', p => lookAt(p, null)); await wait(1700);
  taire(); cinq.forEach(p => (p.voteFin = T)); telephone({ genre: 'vrai', role: 'La vérité', q: M1.vrai }); tous('gasp', p => lookAt(p, null)); await wait(1150);
  tous(p => (p.vote > 0 ? 'laugh' : 'proud')); lookAt(P.ousmane, P.maelle); lookAt(P.leandre, P.salma); await wait(LIRE(M1.vrai) - 1000);
  allumer(3); await suite(M1.suite);

  /* 2. ils mentent */
  taire(); cinq.forEach(p => (p.vote = 0)); tous('smile', p => lookAt(p, null)); telephone({ masque: 1, role: M2.role, q: M2.q, aide: M2.aide }); await wait(2500);
  const trio = [Math.random() < 0.5 ? P.maelle : P.ousmane, P.adele, P.salma]; let h; do h = Math.random() * 3 | 0; while (h === dernier); dernier = h;
  const faux = melange(M2.faux), dits = trio.map((p, i) => (i === h ? M2.vrai : faux.pop())), bs = [];
  for (let i = 0; i < 3; i++) { const p = trio[i]; pose(p, i === h ? 'honest' : 'liar'); lookAt(p, null); if (i !== h) { menteurs.push(p); p.sweatTo = 0.7; p.tic = 0.3; } bs.push(bulle(p, dits[i], { tag: 'button', col: i + 1 })); await wait(900 + dits[i].length * 26); }
  const c = await new Promise(ok => { devine = { trio, ok }; montre = T; bs.forEach((b, i) => { b.el.classList.add('pret'); b.el.onclick = () => choisir(i); }); if (clavier) bs[0].el.focus({ preventScroll: true }); const d = devine; apres(9000, () => { if (devine === d) menteurs.forEach(p => { p.sweatTo = 1; p.disguiseTo = 0.45; }); }); });
  const bien = c === h; menteurs = []; document.body.style.cursor = '';
  bs.forEach((b, i) => { b.el.disabled = true; b.el.classList.remove('pret'); b.el.classList.add(i === h ? 'vrai' : 'faux'); });
  tous(p => (p === trio[h] ? (bien ? 'yes' : 'proud') : 'laugh')); trio.forEach((p, i) => { p.sweatTo = 0; if (i !== h) p.disguiseTo = 1; });
  telephone({ genre: bien ? 'vrai' : 'faux', role: bien ? M2.bon : M2.rate, q: M2.fait }); allumer(7); await wait(2500);
  const malin = trio[bien ? (h ? 0 : 2) : c], cle = PLACES[cinq.indexOf(malin)]; taire(); pose(malin, 'proud'); lookAt(malin, null); ecoute(malin); await parle(malin, (bien ? M2.perd : M2.gagne)[cle]);
  trio.forEach(p => (p.disguiseTo = 0)); await suite(M2.suite);

  /* 3. vous dites vrai */
  taire(); room.auto = true; r = await demande({ genre: 'vrai', role: M3.role, q: M3.q, aide: M3.aide, choix: M3.choix.map(c => c.dit) });
  room.auto = false; const vrai = M3.choix[r.i]; telephone({ genre: 'vrai', role: 'Qui vous croit?', votes: [] }); moi(vrai.dit, 'vrai', r.de); regardez(); await wait(1500);
  v = await tour(k => (k === 'leandre' ? vrai.leandre : [cru[k] ? 0 : 1, M3.votes[k][cru[k] ? 0 : 1]])); const n3 = v.filter(Boolean).length;
  telephone({ genre: 'vrai', role: vousCroient(n3), votes: v }); tous(p => (p.vote > 0 ? 'smile' : 'no'), p => lookAt(p, null)); await wait(1700);
  taire(); cinq.forEach(p => (p.voteFin = T)); telephone({ genre: 'vrai', role: 'La vérité', q: M3.vrai }); tous(p => (p.vote > 0 ? 'proud' : 'gasp'), p => lookAt(p, null)); await wait(1300); tous(p => (p.vote > 0 ? 'proud' : 'laugh')); await wait(LIRE(M3.vrai) - 1200);
  cinq.forEach(p => (p.vote = 0)); await suite(M3.suite);

  /* la salle : on recule, et tout le monde se parle */
  taire(); tous('laugh'); etat = 'salle'; room.auto = true; tel.classList.add('loin'); dit.textContent = '';
  titre2.textContent = `${FIN.quand(T - partiA)}, personne ne se parlait.`; fin.querySelector('.vous').replaceChildren(...FIN.vous(n1, n3).flatMap(x => [noeud('span', '', x), ' '])); bougeCam(5);
  for (let i = 8; i <= 15; i++) apres(900 + (i - 8) * 380, () => allumer(i)); [...room.tables].sort((a, b) => a.far - b.far).forEach((t, i) => apres(1500 + i * 260, () => (t.foodTo = 1)));
  await wait(2100); titre2.classList.add('la'); await wait(3900); fin.classList.remove('cache'); fin.querySelector('nav').style.pointerEvents = 'none'; apres(600, () => (fin.querySelector('nav').style.pointerEvents = '')); titre2.classList.add('pousse'); room.bubbles = []; mur = 0.8; bougeCam(0.9); if (clavier) fin.querySelector('.vous').focus({ preventScroll: true });
}
function choisir(i) { if (devine && !tropTot(0.35)) { const d = devine; devine = null; d.ok(i); } }
function commencer(encore) {
  attentes = []; plusTard = []; clic = devine = null; menteurs = []; taire(); room.bubbles = []; room.auto = false; etat = 'debut';
  cinq.forEach(p => { p.lifeTo = p.namedTo = p.disguiseTo = p.sweatTo = p.vote = 0; pose(p, 'phone'); lookAt(p, null, 0); p.to.yaw = p.rest * 0.4; });
  room.tables.forEach(t => (t.foodTo = 0)); allumer(0); fin.classList.add('cache'); titre2.classList.remove('la', 'pousse'); tel.classList.remove('loin'); jouer(); bougeCam(encore ? 1.6 : 0);
}

/* ---------- ce qui bouge tout seul ---------- */
let oeil = 1.6, mur = 0;
function vivre(dt) {
  if (etat === 'debut' && (oeil -= dt) < 0) { /* un regard, vite baissé */
    oeil = 2.2 + Math.random() * 1.8; const i = Math.random() * 5 | 0, p = cinq[i], q = Math.random() < 0.5 ? null : cinq[i + (i < 4 ? 1 : -1)], lever = (a, b) => { pose(a, 'listen', { phone: 1, pitch: 0.1, raise: 0.2 }); lookAt(a, b); }, baisser = a => { if (etat === 'debut' && a.poseName === 'listen') { pose(a, 'phone'); a.to.yaw = a.rest * 0.4; } };
    lever(p, q); if (q) apres(520, () => etat === 'debut' && lever(q, p)); apres(1150, () => { baisser(p); if (q) baisser(q); });
  }
  for (const p of menteurs) if ((p.tic -= dt) < 0) { p.tic = 0.45 + Math.random() * 0.9; p.to.gx = Math.random() < 0.72 ? (Math.random() < 0.5 ? -1 : 1) : 0; p.to.gy = Math.random() < 0.4 ? -0.6 : 0.1; p.to.smile = 0.3 + Math.random() * 0.55; }
  room.bubbles = room.bubbles.filter(b => T < b.t + b.d);
  if (etat === 'salle' && (mur -= dt) < 0) {
    mur = large() ? 0.26 : 0.4; const { w, haut, bas } = place(); if (room.bubbles.length >= Math.min(large() ? 9 : 5, Math.max(2, Math.round((w * (bas - haut)) / 26000)))) return;
    const x = replique(), o = room.people.filter(p => { if (p.back || p.life < 0.6 || p.sx < 30 || p.sx > w - 30 || p.sy > bas - 8) return false; const a = boite(p, x); return a.y > haut + 2 && room.bubbles.every(b => !touche(a, boite(b.p, b.x))); });
    if (o.length) { const p = o[Math.random() * o.length | 0]; p.to.hand = Math.random() < 0.4 ? 1 : 0; room.bubbles.push({ p, t: T, d: 1.7 + Math.random() * 0.9, x }); }
  }
}
/* ce qui se dit dans la salle : votre mensonge circule, jamais deux fois en même temps */
function replique() {
  for (let i = 0; i < 9; i++) { if (!echos.reste || !echos.reste.length) echos.reste = melange([...echos, ...echos, ...SALLE]); const x = fr(echos.reste.pop()); if (room.bubbles.every(b => b.x !== x)) return x; } return fr(SALLE[1]);
}
/* à la fin, toucher quelqu'un le fait parler, et sa table se tourne vers lui */
function proche(x, y) { let m = null, d = 1.7; for (const p of room.people) if (!p.back && p.life > 0.6) { const u = Math.hypot((x - p.sx) / p.sr, (y - p.sy - p.sr) / (p.sr * 1.7)); if (u < d) { d = u; m = p; } } return m; }
function faireParler(p) {
  const x = replique(), a = boite(p, x); room.bubbles = room.bubbles.filter(b => b.p !== p && !touche(a, boite(b.p, b.x))); room.bubbles.push({ p, t: T, d: 2.2, x });
  for (const q of room.people) if (q.table === p.table) { pose(q, q === p ? 'yes' : 'laugh'); lookAt(q, q === p ? null : p); q.next = 1.6 + Math.random(); } p.to.hand = 1;
}
/* qui y croit, au-dessus de chaque tête ; ça s'efface quand la vérité sort */
function badges() {
  for (const p of cinq) if (p.vote && etat === 'table') {
    const u = clamp((T - p.voteT) / 0.24), f = p.voteFin > p.voteT ? 1 - clamp((T - p.voteFin) / 0.18) : 1; if (!f) continue;
    const r = Math.max(12, p.sr * 0.4) * (doux ? 1 : u + Math.sin(u * Math.PI) * 0.35) * f, x = Math.min(p.sx + p.sr * 1.05, region().w - r * 1.25), y = p.sy - p.sr * 0.92, oui = p.vote > 0;
    g.fillStyle = oui ? '#fff' : '#1c1126'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = r * 0.13; g.strokeStyle = oui ? '#1c1126' : '#fff'; g.stroke(); g.lineWidth = r * 0.26; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (oui) { g.moveTo(x - r * 0.42, y + r * 0.05); g.lineTo(x - r * 0.1, y + r * 0.38); g.lineTo(x + r * 0.45, y - r * 0.34); } else { g.moveTo(x - r * 0.34, y - r * 0.34); g.lineTo(x + r * 0.34, y + r * 0.34); g.moveTo(x + r * 0.34, y - r * 0.34); g.lineTo(x - r * 0.34, y + r * 0.34); } g.stroke();
  }
}
/* une petite bulle, dessinée dans la salle : sa place, puis son dessin */
function boite(p, texte) { const s = clamp(p.sr * 0.72, 10.5, 19), h = s * 1.75; g.font = `700 ${s}px "Shantell Sans", cursive`; const w = g.measureText(texte).width + s * 1.1; return { s, w, h, x: clamp(p.sx - w / 2, 6, W - 6 - w), y: p.sy - p.sr * 1.35 - s * 0.45 - h }; }
const touche = (a, b) => a.x < b.x + b.w + 5 && b.x < a.x + a.w + 5 && a.y < b.y + b.h + 3 && b.y < a.y + a.h + 3;
function petite(p, texte, k) {
  const { s, w, h, x, y } = boite(p, texte), bas = y + h + s * 0.45; g.save(); g.translate(p.sx, bas); g.scale(k, k); g.translate(-p.sx, -bas); g.fillStyle = '#fff';
  g.beginPath(); g.roundRect(x, y, w, h, s * 0.75); g.moveTo(p.sx - s * 0.4, bas - s * 0.5); g.lineTo(p.sx, bas); g.lineTo(p.sx + s * 0.4, bas - s * 0.5); g.fill();
  g.fillStyle = '#1c1126'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texte, x + w / 2, y + h / 2 + s * 0.05); g.restore();
}
function dessiner() {
  g.setTransform(D, 0, 0, D, 0, 0); drawRoom(g, T); badges();
  for (const b of room.bubbles) { const a = T - b.t, k = doux ? 1 : Math.min(1, a / 0.16, (b.t + b.d - T) / 0.16); if (k > 0.05) petite(b.p, b.x, k); }
  bulles.forEach(placer);
}
let av = 0, cout = 6, vues = 0;
function pas(dt) { T += dt; sonner(); camera(dt); vivre(dt); stepRoom(dt, T); }
function tic(ms) {
  requestAnimationFrame(tic); const dt = Math.min(0.05, Math.max(0, (ms - av) / 1000)) * vitesse, a = performance.now(); av = ms; pas(dt); dessiner();
  cout += (performance.now() - a - cout) * 0.04; if (++vues > 90 && cout > 13 && qualite > 0.55) { qualite *= 0.8; vues = 0; mesurer(); } /* un appareil lent : moins de points, même vitesse */
}

/* ---------- les gestes ---------- */
const qui = (x, y) => { let m = -1, d = 9; devine.trio.forEach((p, i) => { const u = Math.abs(x - p.sx) / p.sr; if (u < 1.75 && u < d && y > p.sy - p.sr * 1.7 && y < p.sy + p.sr * 3.8) { d = u; m = i; } }); return m; };
/* un toucher fait avancer l'histoire, sauf le deuxième d'un double toucher : ce qui vient d'arriver resterait inaperçu */
const plusVite = () => { if (!clic && etat !== 'debut' && !tropTot(0.35)) presse = true; };
addEventListener('pointerdown', e => {
  clavier = false; if (e.target.closest('button,a,#fin')) return;
  if (devine) { const i = qui(e.clientX, e.clientY); if (i >= 0) choisir(i); return; }
  const p = etat === 'salle' && proche(e.clientX, e.clientY); if (p) faireParler(p); else plusVite();
});
addEventListener('pointermove', e => { if (devine || etat === 'salle') document.body.style.cursor = (devine ? qui(e.clientX, e.clientY) >= 0 : proche(e.clientX, e.clientY)) ? 'pointer' : ''; });
addEventListener('keydown', e => { clavier = true; if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !e.target.closest('button,a') && !devine) plusVite(); });
addEventListener('resize', mesurer);
// Un navigateur d'avant « overflow: clip » peut faire défiler la page vers ce qui est rangé dessous : on la remet en place.
document.body.addEventListener('scroll', () => { document.body.scrollTop = 0; });
$('#rejouer').onclick = () => commencer(true);
mesurer(); commencer(); requestAnimationFrame(t => { av = t; tic(t); }); document.fonts.ready.then(mesurer);
