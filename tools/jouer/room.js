/* La salle : 15 tables, 95 personnes, une seule caméra. Tout est en mètres,
   x vers la droite, y vers le haut, z vers le fond. Notre table est à (0, 0). */

const rand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const HEAD = 0.215, HEAD_Y = 1.24, TABLE_Y = 0.76;
const SUN = [255, 184, 77], SUN2 = [246, 146, 58];

const SKINS = ['#ffd9c4', '#f6c2a4', '#f3c39a', '#d99a6c', '#b87a4c', '#8a5534', '#6d3f28'];
const HAIRS = ['#1d1420', '#231a33', '#4a2a1c', '#7a4524', '#a4652f', '#d9a441', '#d9572b', '#8c8796'];
const TOPS = ['#ef4136', '#f2a71b', '#1f7a63', '#25366f', '#8d2f5b', '#2f9fb0', '#fff1d6', '#5b3fa0', '#e87ba0', '#3c3246'];
const CUTS = ['short', 'short', 'long', 'long', 'bob', 'pony', 'bun', 'curly', 'afro', 'short', 'hijab', 'tuque'];

const room = { tables: [], people: [], bubbles: [], life: 0, narrow: 1, zBack: 14, titre: 0 };
const cam = { x: 0, y: 1.66, z: -3.15, pitch: 0.05, f: 900, ox: 0, oy: 0 };
let view = { w: 800, h: 600 };

function project(x, y, z) {
  const dy = y - cam.y, dz = z - cam.z, c = Math.cos(cam.pitch), s = Math.sin(cam.pitch);
  const depth = Math.max(0.35, dz * c - dy * s), up = dy * c + dz * s, k = cam.f / depth;
  return { x: cam.ox + (x - cam.x) * k, y: cam.oy - up * k, k, depth };
}

function stranger(r) {
  const cut = CUTS[r() * CUTS.length | 0], hc = cut === 'hijab' ? TOPS[r() * 6 | 0] : HAIRS[r() * HAIRS.length | 0];
  const skin = SKINS[r() * SKINS.length | 0], dark = lum(rgb(skin)) < 0.55;
  return { skin, hair: cut, hairColor: cut === 'hijab' ? hc : dark ? HAIRS[r() * 3 | 0] : hc, brow: '#2a1b2c', top: TOPS[r() * TOPS.length | 0], hat: TOPS[r() * 6 | 0],
    glasses: r() < 0.24, beard: cut !== 'hijab' && cut !== 'long' && cut !== 'pony' && cut !== 'bob' && r() < 0.22, build: 0.94 + r() * 0.16, jaw: 0.52 + r() * 0.16, side: r() < 0.5 ? -1 : 1, tag: false, wear: r() < 0.3 ? 'hood' : '' };
}

/* n = la largeur de la table, de 0,5 (téléphone debout) à 1 (ordinateur) */
function buildRoom(narrow, five) {
  const r = rand(4021), n = narrow, wide = n > 0.72; room.narrow = n; room.tables = []; room.people = []; room.bubbles = [];
  const spots = wide
    ? [[0, 0], [-4.7, 0.2], [4.7, 0.2], [-2.5, 3.5], [2.5, 3.5], [-7.2, 3.6], [7.2, 3.6], [0, 6.8], [-4.8, 6.9], [4.8, 6.9], [-9.6, 10.3], [9.6, 10.3], [-4.9, 10.2], [4.9, 10.2], [0, 10.2]]
    : [[0, 0], [-2.7, 0.7], [2.7, 0.7], [0.1, 3.5], [-2.6, 4.2], [2.75, 4.1], [-0.1, 7], [-2.8, 7.6], [2.65, 7.6], [0.1, 10.5], [-2.65, 11], [2.8, 11.1], [-0.1, 14], [-2.75, 14.4], [2.7, 14.5]];
  room.zBack = Math.max(...spots.map(s => s[1])) + 2.6;
  const big = [2, 5, 8, 9, 13]; // cinq tables de 7, dix de 6 : 95 personnes
  spots.forEach(([x, z], i) => {
    const T = { i, x, z, rx: 1.24 * n + 0.1, rz: 0.72, life: 0, lifeTo: 0, food: 0, foodTo: 0, far: Math.hypot(x, z * 0.8) }; room.tables.push(T);
    const seats = i ? [[-0.88, 0.86], [0, 0.98], [0.88, 0.86], [-1.5, -0.08], [1.5, -0.08], ...(big.includes(i) ? [[-0.5, -0.98], [0.5, -0.98]] : [[0, -0.98]])] : [[-1.5, -0.12], [-0.9, 0.8], [0, 0.98], [0.9, 0.8], [1.5, -0.12]];
    seats.forEach(([sx, sz], j) => {
      const p = i ? makePerson('', stranger(r)) : five[j], side = Math.abs(sx) > 1.2;
      p.x = x + sx * (side ? n * 0.92 + 0.06 : n); p.z = z + sz + (i ? (r() - 0.5) * 0.12 : 0); p.table = T; p.seat = j; p.back = sz < -0.5; p.rest = side ? -Math.sign(sx) * 0.55 : 0;
      p.size = i ? 0.94 + r() * 0.12 : 1; p.next = r() * 2; p.seed = r() * 100; if (i) { pose(p, 'phone'); p.to.yaw = p.rest * 0.6; p.face = { ...p.to }; }
      room.people.push(p);
    });
  });
  room.you = { x: 0, z: -1.02, back: true, table: room.tables[0], size: 1, show: 0, look: { skin: '#e9b48f', hair: 'short', hairColor: '#3a2a3f', top: '#ff5a3c', tag: false, side: 1 } };
  Object.assign(room.you, makePerson('Vous', room.you.look, 1), { x: 0, z: -1.02, back: true, table: room.tables[0], size: 1 }); pose(room.you, 'smile'); room.you.show = 0;
}

/* où regarder : vers quelqu'un, ou vers vous (null) */
function lookAt(p, q, more = 1) {
  const dx = q ? q.x - p.x : -p.x * 0.55, near = q ? Math.abs(p.z - q.z) < 0.6 : 0;
  p.to.yaw = clamp((dx / (0.9 * room.narrow + 0.2)) * (q ? 0.62 : 0.34) * more, -1, 1); p.to.gx = clamp(p.to.yaw * 1.1, -1, 1); if (q) p.to.pitch = near ? 0 : p.to.pitch;
}

function drawTable(g, T) {
  const pts = [], n = 36, low = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push(project(T.x + Math.cos(a) * T.rx, TABLE_Y, T.z + Math.sin(a) * T.rz)); }
  for (let i = 0; i <= n / 2; i++) { const a = Math.PI + (i / (n / 2)) * Math.PI; low.push(project(T.x + Math.cos(a) * T.rx * 0.98, TABLE_Y - 0.5, T.z + Math.sin(a) * T.rz * 0.98)); }
  const L = T.life, cloth = css(mix([24, 34, 84], [255, 246, 228], L)), drop = css(mix([15, 21, 58], [232, 199, 160], L)), edge = css(mix([48, 66, 140], [255, 255, 255], L));
  g.fillStyle = drop; g.beginPath(); const front = pts.slice(n / 2).concat(pts[0]); front.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); for (let i = low.length - 1; i >= 0; i--) g.lineTo(low[i].x, low[i].y); g.closePath(); g.fill();
  g.fillStyle = cloth; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.fill(); g.strokeStyle = edge; g.lineWidth = Math.max(0.6, pts[0].k * 0.006); g.stroke();
  /* des verres, et la poutine */
  const c = project(T.x, TABLE_Y, T.z), k = c.k;
  if (k > 26) for (const [gx, gz, h] of T.i ? [[-0.55, 0.2, 1], [0.5, -0.1, 0.8]] : [[-0.72, 0.3, 1], [-0.3, 0.44, 0.85], [0.42, 0.42, 1], [0.82, 0.12, 0.8], [-0.9, -0.12, 0.9]]) {
    const q = project(T.x + gx * T.rx, TABLE_Y, T.z + gz * T.rz), w = 0.052 * q.k, hh = 0.15 * q.k * h;
    g.fillStyle = css(mix([90, 128, 210], [255, 255, 255], L), 0.5); g.beginPath(); g.moveTo(q.x - w * 1.1, q.y - hh); g.lineTo(q.x + w * 1.1, q.y - hh); g.lineTo(q.x + w * 0.85, q.y); g.lineTo(q.x - w * 0.85, q.y); g.fill();
    g.fillStyle = css(mix([70, 100, 190], h === 1 ? [255, 160, 60] : [214, 70, 70], L), 0.75); g.beginPath(); g.moveTo(q.x - w, q.y - hh * 0.62); g.lineTo(q.x + w, q.y - hh * 0.62); g.lineTo(q.x + w * 0.85, q.y); g.lineTo(q.x - w * 0.85, q.y); g.fill();
  }
  if (T.food > 0.02 && k > 20) {
    const q = project(T.x + (T.i ? 0.05 : 0.04) * T.rx, TABLE_Y, T.z - (T.i ? 0.02 : 0.26)), s = (T.i ? 0.24 : 0.2) * q.k * T.food, night = 1 - L, m = (a, b) => css(mix(a, b, L)); g.save(); g.translate(q.x, q.y - (1 - T.food) * s * 3); g.scale(s, s);
    g.fillStyle = m([60, 78, 150], [255, 206, 92]); const fr = rand(77); for (let i = 0; i < 17; i++) { const a = -0.9 + fr() * 1.8; g.save(); g.translate(a * 0.62, -0.34 - fr() * 0.12); g.rotate(a * 0.7 + (fr() - 0.5)); g.beginPath(); g.roundRect(-0.07, -0.36, 0.14, 0.52, 0.04); g.fill(); g.restore(); }
    g.fillStyle = m([42, 52, 110], [126, 66, 32]); g.beginPath(); g.ellipse(0, -0.42, 0.62, 0.17, 0, 0, 7); g.fill(); g.fillStyle = m([110, 134, 200], [255, 250, 235]); for (const [a, b] of [[-0.4, -0.5], [-0.1, -0.58], [0.22, -0.52], [0.42, -0.44], [0.04, -0.42]]) { g.beginPath(); g.ellipse(a, b, 0.12, 0.09, a, 0, 7); g.fill(); }
    g.fillStyle = m([52, 66, 130], [226, 72, 61]); g.beginPath(); g.moveTo(-0.95, -0.36); g.quadraticCurveTo(0, -0.12, 0.95, -0.36); g.lineTo(0.62, 0.12); g.quadraticCurveTo(0, 0.24, -0.62, 0.12); g.closePath(); g.fill(); g.restore();
  }
}

/* une ampoule par table, sur trois fils */
function drawLights(g, t) {
  const n = room.narrow > 0.72 ? 9.8 : 4.2, N = 15;
  for (let w = 0; w < 3; w++) {
    const z = [2.1, 6.4, 11][w] * (room.zBack / 13), P = i => { const u = i / (N - 1) * 2 - 1, sag = 1 - Math.pow(((i / (N - 1)) * 3 % 1) * 2 - 1, 2); return project(u * n, 3.25 - sag * 0.32, z); };
    const bord = room.titre, fil = g.createLinearGradient(0, bord, 0, bord + 34); fil.addColorStop(0, bord ? 'rgba(8,10,30,0)' : 'rgba(8,10,30,.55)'); fil.addColorStop(1, 'rgba(8,10,30,.55)'); g.strokeStyle = fil; g.lineWidth = 1; /* rien derrière le titre de la fin */ g.beginPath(); for (let i = 0; i < N; i++) { const p = P(i); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke();
    for (let i = 0; i < N; i++) { const p = P(i), T = room.tables[(i * 4 + w * 5) % 15], on = clamp(T.life * (0.86 + 0.14 * Math.sin(t * 3 + i * 7))), r = Math.max(1.4, 0.055 * p.k); g.globalAlpha = bord > 1 ? clamp((p.y - bord) / 34) : 1; if (!g.globalAlpha) continue;
      if (on > 0.05) { const h = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 5); h.addColorStop(0, `rgba(255,236,170,${0.75 * on})`); h.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = h; g.fillRect(p.x - r * 5, p.y - r * 5, r * 10, r * 10); }
      g.fillStyle = css(mix([40, 54, 110], [255, 247, 214], on)); g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
}

function drawRoom(g, t) {
  const { w, h } = view, L = room.life, base = project(0, 0, room.zBack), hz = clamp(base.y, -50, h);
  /* mur et plancher : la nuit, puis le jour de la salle */
  let sky = g.createLinearGradient(0, 0, 0, Math.max(1, hz)); sky.addColorStop(0, css(mix([9, 13, 40], [84, 28, 84], L))); sky.addColorStop(0.5, css(mix([14, 20, 57], [196, 70, 74], L))); sky.addColorStop(1, css(mix([19, 27, 74], [255, 178, 92], L))); g.fillStyle = sky; g.fillRect(0, 0, w, hz + 1);
  sky = g.createLinearGradient(0, hz, 0, h); sky.addColorStop(0, css(mix([15, 22, 62], [251, 172, 84], L))); sky.addColorStop(1, css(mix([7, 10, 32], [236, 128, 56], L))); g.fillStyle = sky; g.fillRect(0, hz, w, h - hz);
  /* la chaleur autour de chaque table qui parle */
  for (const T of room.tables) if (T.life > 0.01) {
    const c = project(T.x, 1.0, T.z), r = 3.1 * c.k * (0.55 + 0.45 * T.life) * (room.narrow > 0.72 ? 1 : 0.78), a = T.life * (1 - L * 0.88); if (c.x + r < 0 || c.x - r > w) continue;
    g.save(); g.translate(c.x, c.y); g.scale(1, 0.82); const q = g.createRadialGradient(0, 0, r * 0.12, 0, 0, r); q.addColorStop(0, css(SUN, a)); q.addColorStop(0.55, css(SUN2, 0.75 * a)); q.addColorStop(1, css(SUN2, 0)); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
  }
  drawLights(g, t);
  const items = room.tables.map(T => ({ d: project(T.x, 0, T.z).depth, T })); for (const p of room.people) items.push({ d: project(p.x, 0, p.z).depth, p }); if (room.you.show > 0.01) items.push({ d: project(room.you.x, 0, room.you.z).depth, p: room.you });
  items.sort((a, b) => b.d - a.d);
  for (const { T, p, d } of items) {
    if (d < 0.9) continue; if (T) { drawTable(g, T); continue; }
    const q = project(p.x, HEAD_Y, p.z), Rr = HEAD * q.k * p.size; p.sx = q.x; p.sy = q.y; p.sr = Rr; if (q.x < -Rr * 2.5 || q.x > w + Rr * 2.5 || q.y > h + Rr * 2) continue;
    if (p.rest && Rr > 7) { const ch = css(mix([13, 18, 50], [150, 70, 34], p.table.life)); g.fillStyle = ch; g.beginPath(); g.roundRect(q.x - Rr * 1.3, q.y + Rr * 4.1, Rr * 2.6, Rr * 0.5, Rr * 0.2); g.rect(q.x - Rr * 1.05, q.y + Rr * 4.4, Rr * 0.22, Rr * 1.5); g.rect(q.x + Rr * 0.83, q.y + Rr * 4.4, Rr * 0.22, Rr * 1.5); g.fill(); }
    if (p === room.you) g.globalAlpha = p.show; drawPerson(g, p, q.x, q.y, Rr, { back: p.back }); g.globalAlpha = 1;
    if (p.back && Rr > 5) { const b = Rr; g.fillStyle = css(mix([13, 18, 50], [150, 70, 34], p.table.life), p === room.you ? p.show : 1); g.beginPath(); g.roundRect(q.x - b * 1.15, q.y + b * 2.35, b * 2.3, b * 2.2, b * 0.35); g.fill();
      if (p === room.you) { g.fillStyle = `rgba(255,255,255,${p.show})`; g.font = `800 ${b * 0.92}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Vous', q.x, q.y + b * 3.42); } }
  }
}

/* la salle vit toute seule : chacun s'occupe de son téléphone, ou de ses voisins */
function stepRoom(dt, t) {
  room.life = 0; for (const T of room.tables) { T.life += (T.lifeTo - T.life) * (1 - Math.exp(-dt * 2.6)); T.food += (T.foodTo - T.food) * (1 - Math.exp(-dt * 7)); room.life += T.life / 15; }
  room.life = Math.pow(room.life, 2.2); stepPerson(room.you, dt, t);
  for (const p of room.people) {
    if (p.table.i || room.auto) {
      if (p.table.i) p.lifeTo = p.table.lifeTo; if ((p.next -= dt) < 0) {
        p.next = 0.7 + Math.random() * 2.2;
        if (p.table.lifeTo > 0.5) { const m = room.people.filter(q => q.table === p.table && q !== p), q = m[Math.random() * m.length | 0]; pose(p, ['laugh', 'smile', 'yes', 'no', 'gasp', 'laugh', 'smile'][Math.random() * 7 | 0]); lookAt(p, q); if (Math.random() < 0.3) p.to.hand = 1; }
        else { pose(p, 'phone'); p.to.yaw = p.rest * 0.6 + (Math.random() - 0.5) * 0.16; }
      }
    }
    stepPerson(p, dt, t);
    if (p.life > 0.5) { const m = p.poseName === 'laugh' ? 0.09 * Math.abs(Math.sin(t * 9 + p.seed)) : 0; p.face.hop += (-m - p.face.hop) * 0.4; } else p.face.hop = 0.012 * Math.sin(t * 1.7 + p.seed);
  }
}
