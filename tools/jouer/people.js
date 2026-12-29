/* Les gens : dessinés au complet par ce fichier, inventés de la tête aux pieds.
   Une personne = un look (qui ne change pas) + un visage (des nombres qui
   glissent vers leur cible). L'unité de dessin est le rayon de la tête. */

/* les navigateurs d'avant 2023 ne savent pas arrondir un rectangle */
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
  const [a, b, c, d] = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.min(v, w / 2, h / 2));
  this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath();
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lum = c => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;

const NIGHT = [11, 16, 46];
const GLOW = [150, 205, 255];
const INK = [28, 17, 38];
/* une couleur vue la nuit, à la lueur d'un téléphone */
const atNight = c => { const l = lum(c); return mix([16 + l * 52, 24 + l * 74, 62 + l * 128], c, 0.1); };

const FACE = {
  yaw: 0, pitch: 0, tilt: 0, open: 1, gx: 0, gy: 0, raise: 0, worry: 0, cock: 0,
  smile: 0, mouth: 0, joy: 0, blush: 0, phone: 0, hand: 0, hop: 0,
};
const POSES = {
  phone:  { pitch: 0.95, open: 0.12, gy: 0.9, smile: -0.04, phone: 1 },
  listen: { raise: 0.45, open: 1.1, smile: -0.02 },
  doubt:  { raise: 0.25, cock: 0.95, open: 0.78, smile: -0.18, tilt: 0.1 },
  think:  { raise: -0.5, cock: 0.2, open: 0.56, smile: -0.25, gx: 0.5, gy: -0.5, tilt: -0.05 },
  yes:    { raise: 0.5, open: 1, smile: 0.85, mouth: 0.42, blush: 0.6 },
  no:     { raise: 0.1, cock: 1, open: 0.7, smile: 0.32, tilt: 0.09, blush: 0.2 },
  laugh:  { raise: 0.7, joy: 1, open: 0.5, smile: 1, mouth: 1, blush: 1, tilt: 0.08, pitch: -0.3 },
  gasp:   { raise: 1, open: 1.32, smile: -0.05, mouth: 0.72, worry: 0.3 },
  smile:  { raise: 0.25, open: 0.92, smile: 0.75, blush: 0.5 },
  honest: { raise: 0.2, open: 1.05, smile: 0.12 },
  liar:   { raise: 0.55, cock: 0.25, open: 0.86, smile: 0.5, worry: 0.6, blush: 0.75 },
  proud:  { raise: 0.5, open: 0.6, smile: 0.9, pitch: -0.25 },
};

/* ---------- les morceaux ---------- */
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(rx, 0.001), Math.max(ry, 0.001), a, 0, 7); };
const headPath = (g, L) => {
  const w = L.w || 0.92, j = L.jaw || 0.6, c = L.chin || 1.04;
  g.beginPath(); g.moveTo(0, -1.04);
  g.bezierCurveTo(w * 0.68, -1.04, w, -0.62, w, -0.06);
  g.bezierCurveTo(w, 0.46, j, c, 0, c);
  g.bezierCurveTo(-j, c, -w, 0.46, -w, -0.06);
  g.bezierCurveTo(-w, -0.62, -w * 0.68, -1.04, 0, -1.04); g.closePath();
};
const torsoPath = (g, L) => {
  const b = L.build || 1;
  g.beginPath(); g.moveTo(-0.36, 0.7);
  g.bezierCurveTo(-0.4, 1.28, -1.15 * b, 1.16, -1.42 * b, 1.78);
  g.bezierCurveTo(-1.62 * b, 2.3, -1.6 * b, 3.2, -1.62 * b, 4.4);
  g.lineTo(1.62 * b, 4.4);
  g.bezierCurveTo(1.6 * b, 3.2, 1.62 * b, 2.3, 1.42 * b, 1.78);
  g.bezierCurveTo(1.15 * b, 1.16, 0.4, 1.28, 0.36, 0.7); g.closePath();
};
const blobs = (g, list) => { g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };

const CURLS_BACK = [[-0.78, -0.72, 0.44], [-0.3, -1.12, 0.46], [0.3, -1.12, 0.46], [0.78, -0.72, 0.44], [-1.08, -0.2, 0.44], [1.08, -0.2, 0.44],
  [-1.2, 0.36, 0.45], [1.2, 0.36, 0.45], [-1.12, 0.9, 0.44], [1.12, 0.9, 0.44], [-0.86, 1.28, 0.4], [0.86, 1.28, 0.4], [0, -0.7, 0.9]];
const CURLS_FRONT = [[-0.72, -0.62, 0.3], [-0.4, -0.86, 0.33], [0.02, -0.92, 0.33], [0.42, -0.86, 0.33], [0.74, -0.6, 0.29], [-0.18, -0.68, 0.22], [0.24, -0.7, 0.2]];
const AFRO = [[0, -0.75, 0.95], [-0.72, -0.62, 0.55], [0.72, -0.62, 0.55], [-0.95, -0.1, 0.46], [0.95, -0.1, 0.46], [-0.4, -1.2, 0.5], [0.4, -1.2, 0.5]];

function hairBack(g, L, C) {
  g.fillStyle = C.hair;
  if (L.hair === 'curly') { blobs(g, CURLS_BACK); g.fill(); }
  else if (L.hair === 'afro') { blobs(g, AFRO); g.fill(); }
  else if (L.hair === 'bob') {
    g.beginPath(); g.moveTo(0, -1.24); g.bezierCurveTo(0.86, -1.24, 1.2, -0.7, 1.16, 0);
    g.bezierCurveTo(1.14, 0.4, 1.22, 0.66, 1.12, 0.82); g.quadraticCurveTo(0.9, 0.94, 0.6, 0.84); g.lineTo(-0.6, 0.84);
    g.quadraticCurveTo(-0.9, 0.94, -1.12, 0.82); g.bezierCurveTo(-1.22, 0.66, -1.14, 0.4, -1.16, 0);
    g.bezierCurveTo(-1.2, -0.7, -0.86, -1.24, 0, -1.24); g.fill();
  } else if (L.hair === 'long') {
    g.beginPath(); g.moveTo(0, -1.2); g.bezierCurveTo(0.9, -1.2, 1.16, -0.6, 1.1, 0.1);
    g.bezierCurveTo(1.06, 0.9, 1.3, 1.5, 1.12, 2.1); g.lineTo(-1.12, 2.1);
    g.bezierCurveTo(-1.3, 1.5, -1.06, 0.9, -1.1, 0.1); g.bezierCurveTo(-1.16, -0.6, -0.9, -1.2, 0, -1.2); g.fill();
  } else if (L.hair === 'bun') { ell(g, 0.05, -1.36, 0.4, 0.36); g.fill(); ell(g, 0, -0.32, 0.98, 0.86); g.fill(); }
  else if (L.hair === 'pony') { ell(g, 0.98, 0.1, 0.32, 0.8, -0.25); g.fill(); ell(g, 0, -0.32, 0.98, 0.86); g.fill(); }
  else if (L.hair === 'tuque') { ell(g, 0, -0.02, 0.98, 0.5); g.fill(); }
  else if (L.hair === 'short') { ell(g, 0, -0.3, 0.99, 0.84); g.fill(); }
}

function hairFront(g, L, C, sx, sy, back) {
  g.save(); g.translate(sx * 0.5, sy * 0.75); g.fillStyle = C.hair;
  if (back && L.hair !== 'tuque' && L.hair !== 'hijab' && L.hair !== 'bald') { ell(g, 0, -0.12, 0.96, 0.98); g.fill(); g.restore(); return; }
  if (L.hair === 'curly') { blobs(g, CURLS_FRONT); g.fill(); }
  else if (L.hair === 'afro') { g.beginPath(); g.moveTo(-0.94, -0.18); g.quadraticCurveTo(-0.7, -0.62, 0, -0.62); g.quadraticCurveTo(0.7, -0.62, 0.94, -0.18); g.bezierCurveTo(0.96, -0.9, 0.6, -1.2, 0, -1.2); g.bezierCurveTo(-0.6, -1.2, -0.96, -0.9, -0.94, -0.18); g.fill(); }
  else if (L.hair === 'bob') {
    g.beginPath(); g.moveTo(-1.02, 0.12); g.bezierCurveTo(-0.92, -0.2, -0.88, -0.3, -0.8, -0.36);
    g.quadraticCurveTo(0, -0.24, 0.8, -0.36); g.bezierCurveTo(0.88, -0.3, 0.92, -0.2, 1.02, 0.12);
    g.bezierCurveTo(1.14, -0.72, 0.7, -1.2, 0, -1.2); g.bezierCurveTo(-0.7, -1.2, -1.14, -0.72, -1.02, 0.12); g.fill();
    g.strokeStyle = C.hairLight; g.lineWidth = 0.055; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-0.58, -0.88); g.quadraticCurveTo(-0.2, -1.06, 0.2, -1.02); g.stroke();
  } else if (L.hair === 'long' || L.hair === 'pony' || L.hair === 'bun' || L.hair === 'short') {
    const p = L.part || 0;
    g.beginPath(); g.moveTo(-0.97, 0.02); g.bezierCurveTo(-0.88, -0.38, -0.62, -0.52 - p * 0.1, p * 0.4 - 0.1, -0.7);
    g.bezierCurveTo(0.5, -0.58, 0.88, -0.4, 0.97, 0.02); g.bezierCurveTo(1.06, -0.76, 0.66, -1.17, 0, -1.17);
    g.bezierCurveTo(-0.66, -1.17, -1.06, -0.76, -0.97, 0.02); g.fill();
  } else if (L.hair === 'tuque') {
    g.fillStyle = C.hat; g.beginPath(); g.moveTo(-1, -0.42); g.bezierCurveTo(-1.02, -1.2, -0.5, -1.62, 0, -1.62);
    g.bezierCurveTo(0.5, -1.62, 1.02, -1.2, 1, -0.42); g.closePath(); g.fill();
    g.strokeStyle = C.hatDark; g.lineWidth = 0.05; g.lineCap = 'round';
    for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(k * 1.25, -0.72); g.quadraticCurveTo(k * 1.15, -1.2, k * 0.55, -1.5); g.stroke(); }
    g.fillStyle = C.hatBand; g.beginPath(); g.roundRect(-1.1, -0.78, 2.2, 0.46, 0.2); g.fill();
    g.fillStyle = C.hatBand; ell(g, 0, -1.72, 0.27, 0.25); g.fill();
  }
  g.restore();
}

function hijab(g, C, sx, sy, back) {
  g.fillStyle = C.hair;
  g.beginPath(); g.moveTo(0, -1.26); g.bezierCurveTo(0.95, -1.26, 1.2, -0.6, 1.12, 0.1);
  g.bezierCurveTo(1.06, 0.7, 1.2, 1.1, 1.36, 1.62); g.quadraticCurveTo(0.7, 2.24, 0, 2.2); g.quadraticCurveTo(-0.7, 2.24, -1.36, 1.62);
  g.bezierCurveTo(-1.2, 1.1, -1.06, 0.7, -1.12, 0.1); g.bezierCurveTo(-1.2, -0.6, -0.95, -1.26, 0, -1.26); g.closePath();
  if (!back) { g.moveTo(sx * 0.7 + 0.76, sy * 0.5 + 0.02); g.ellipse(sx * 0.7, sy * 0.5 + 0.04, 0.76, 0.86, 0, 0, 7, true); }
  g.fill('evenodd');
  g.strokeStyle = C.hairDark; g.lineWidth = 0.06; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-0.7, 0.98); g.quadraticCurveTo(0, 1.55, 0.86, 1.06); g.stroke();
  g.beginPath(); g.moveTo(-0.9, 1.36); g.quadraticCurveTo(-0.1, 1.98, 0.9, 1.5); g.stroke();
}

/* le déguisement du jeu : lunettes, gros nez, moustache */
function disguise(g, x, y, k) {
  g.save(); g.translate(x, y - (1 - k) * 2.2); g.globalAlpha = clamp(k * 3); g.rotate((1 - k) * 0.7);
  g.strokeStyle = '#15101c'; g.lineWidth = 0.13; g.fillStyle = 'rgba(255,255,255,.35)';
  for (const s of [-1, 1]) { ell(g, s * 0.4, -0.04, 0.33, 0.31); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-0.72, -0.1); g.lineTo(-0.98, -0.18); g.moveTo(0.72, -0.1); g.lineTo(0.98, -0.18); g.stroke();
  g.fillStyle = '#15101c'; g.beginPath(); g.roundRect(-0.76, -0.62, 0.62, 0.17, 0.08); g.roundRect(0.14, -0.62, 0.62, 0.17, 0.08); g.fill();
  g.fillStyle = '#ff9d7a'; ell(g, 0, 0.22, 0.24, 0.3); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; ell(g, -0.07, 0.1, 0.06, 0.08); g.fill();
  g.fillStyle = '#15101c'; g.beginPath(); g.moveTo(0, 0.42); g.bezierCurveTo(0.3, 0.32, 0.6, 0.44, 0.78, 0.72);
  g.bezierCurveTo(0.5, 0.84, 0.2, 0.78, 0, 0.62); g.bezierCurveTo(-0.2, 0.78, -0.5, 0.84, -0.78, 0.72); g.bezierCurveTo(-0.6, 0.44, -0.3, 0.32, 0, 0.42); g.fill();
  g.restore();
}

/* ---------- une personne ---------- */
function colorsOf(p) {
  const key = Math.round(p.life * 24); if (p._ck === key) return p._c;
  const t = key / 24, L = p.look, at = h => { const c = typeof h === 'string' ? rgb(h) : h; return css(mix(atNight(c), c, t)); };
  const dark = (h, k) => mix(rgb(h), INK, k), warm = (h, k) => { const c = rgb(h); return [c[0] * (1 - k * 0.55), c[1] * (1 - k), c[2] * (1 - k * 0.95)]; }, light = (h, k) => mix(rgb(h), [255, 255, 255], k);
  p._ck = key;
  return p._c = {
    skin: at(L.skin), skinDark: at(warm(L.skin, 0.17)), skinLine: at(dark(L.skin, 0.42)), lip: at(dark(L.skin, 0.62)),
    hair: at(L.hairColor), hairDark: at(dark(L.hairColor, 0.3)), hairLight: at(light(L.hairColor, 0.28)), brow: at(dark(L.brow || L.hairColor, 0.35)),
    top: at(L.top), topDark: at(dark(L.top, 0.2)), topLight: at(light(L.top, 0.42)), trim: at(L.trim || '#fff3df'),
    hat: at(L.hat || '#e2483d'), hatDark: at(dark(L.hat || '#e2483d', 0.22)), hatBand: at(L.band || '#fff3df'),
    white: css(mix([92, 116, 178], [255, 255, 255], t)), ink: css(mix([10, 12, 34], INK, t)), blush: `rgba(255,84,84,${0.3 * t})`,
  };
}

const glowShape = L => { if (L._glow) return L._glow; const b = L.build || 1, P = new Path2D(); P.ellipse(0, 0.12, L.hair === 'hijab' ? 1.12 : 0.96, 1.16, 0, 0, 7); P.moveTo(-0.36, 1); P.bezierCurveTo(-0.4, 1.28, -1.15 * b, 1.16, -1.42 * b, 1.78); P.bezierCurveTo(-1.62 * b, 2.3, -1.6 * b, 3.2, -1.62 * b, 4.4); P.lineTo(1.62 * b, 4.4); P.bezierCurveTo(1.6 * b, 3.2, 1.62 * b, 2.3, 1.42 * b, 1.78); P.bezierCurveTo(1.15 * b, 1.16, 0.4, 1.28, 0.36, 1); P.closePath(); return L._glow = P; };

function drawPerson(g, p, X, Y, R, opt = {}) {
  const L = p.look, F = p.face, C = colorsOf(p), fine = R > 17, back = !!opt.back;
  const sx = F.yaw * 0.36, sy = F.pitch * 0.27, turn = 1 - Math.abs(F.yaw) * 0.24;
  g.save(); g.translate(X, Y + F.hop * R); g.scale(R, R * (opt.squash || 1)); g.lineCap = g.lineJoin = 'round';
  const headAt = () => { g.translate(F.yaw * 0.08, F.pitch * 0.16); g.rotate(F.tilt); };

  /* derrière la tête, puis le corps */
  g.save(); headAt(); g.translate(-sx * 0.35, 0); if (L.hair !== 'hijab') hairBack(g, L, C); g.restore();
  g.fillStyle = C.skinDark; g.beginPath(); g.roundRect(-0.33, 0.5, 0.66, 0.95, 0.2); g.fill();
  g.fillStyle = C.top; torsoPath(g, L); g.fill();
  if (fine) {
    if (L.wear === 'deer') knit(g, C, L); else if (L.wear === 'plaid') plaid(g, C, L);
    else if (L.wear === 'hood') { g.strokeStyle = C.topDark; g.lineWidth = 0.34; g.beginPath(); g.arc(0, 0.84, 0.62, 0.32, 2.82); g.stroke(); g.strokeStyle = C.trim; g.lineWidth = 0.07; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.22, 1.5); g.lineTo(s * 0.26, 2.1); g.stroke(); } }
  }
  if (L.wear === 'turtle') { g.fillStyle = C.topDark; g.beginPath(); g.roundRect(-0.46, 0.84, 0.92, 0.54, 0.18); g.fill(); }
  /* le côté à l'ombre */
  if (fine) { g.save(); torsoPath(g, L); g.clip(); g.fillStyle = 'rgba(20,10,45,.13)'; ell(g, 1.75 * (L.build || 1), 3.2, 1.05, 2.2); g.fill(); g.restore(); }

  /* la tête */
  g.save(); headAt();
  if (L.hair !== 'hijab' && !back) { g.fillStyle = C.skinDark; for (const s of [-1, 1]) if (s * F.yaw < 0.55) { ell(g, s * 0.93 - sx * 0.45, 0.06 + sy * 0.4, 0.17, 0.24); g.fill(); } }
  g.fillStyle = C.skin; headPath(g, L); g.fill();
  if (fine) { g.save(); headPath(g, L); g.clip(); g.fillStyle = C.skinDark; g.globalAlpha = 0.75; ell(g, 1.12 + sx * 0.5, 0.25, 0.52, 1.25); g.fill(); g.restore(); }
  if (!back) {
    if (L.beard) { g.fillStyle = C.hair; g.beginPath(); g.moveTo(-0.95, -0.05); g.bezierCurveTo(-0.84, 0.3, -0.62 + sx, 0.2 + sy, -0.36 + sx, 0.3 + sy); g.quadraticCurveTo(sx, 0.2 + sy, 0.36 + sx, 0.3 + sy); g.bezierCurveTo(0.62 + sx, 0.2 + sy, 0.84, 0.3, 0.95, -0.05); g.bezierCurveTo(1.04, 0.9, 0.62, 1.5, sx * 0.4, 1.52); g.bezierCurveTo(-0.62, 1.5, -1.04, 0.9, -0.95, -0.05); g.fill(); }
    face(g, p, C, sx, sy, turn, fine);
  }
  if (L.hair === 'hijab') hijab(g, C, sx, sy, back); else hairFront(g, L, C, sx, sy, back);
  if (!back && L.glasses) { g.strokeStyle = C.ink; g.lineWidth = 0.075; for (const s of [-1, 1]) { ell(g, sx + s * 0.37 * turn, -0.02 + sy, 0.29 * turn, 0.27); g.stroke(); } g.beginPath(); g.moveTo(sx - 0.09, -0.04 + sy); g.lineTo(sx + 0.09, -0.04 + sy); g.stroke(); }
  if (p.disguise > 0.01 && !back) disguise(g, sx, sy, p.disguise);
  g.restore();

  /* la lueur du téléphone, sur le visage et sur le corps */
  const glow = F.phone * (1 - p.life * 0.92);
  if (glow > 0.02 && !back) {
    g.save(); if (R > 10) g.clip(glowShape(L));
    const h = g.createRadialGradient(0, 2.1, 0.1, 0, 1.7, 2.5); h.addColorStop(0, css(GLOW, 0.72 * glow)); h.addColorStop(0.5, css(GLOW, 0.36 * glow)); h.addColorStop(1, css(GLOW, 0));
    g.globalCompositeOperation = 'lighter'; g.fillStyle = h; g.fillRect(-3, -1.4, 6, 6); g.restore();
  }
  arms(g, p, C, fine, back);
  if (fine && !back && L.tag !== false) tag(g, p);
  g.restore();
}

function face(g, p, C, sx, sy, turn, fine) {
  const F = p.face, ex = 0.37 * turn, ey = -0.03 + sy, blink = p.blink ? 0.06 : 1;
  if (fine && F.blush > 0.03) { g.fillStyle = C.blush; g.globalAlpha = F.blush; for (const s of [-1, 1]) { ell(g, sx + s * 0.55 * turn, 0.34 + sy, 0.2, 0.13); g.fill(); } g.globalAlpha = 1; }
  for (const s of [-1, 1]) {
    const x = sx + s * ex, near = s * F.yaw < 0 ? 1 : 1 - Math.abs(F.yaw) * 0.18, o = clamp(F.open * blink, 0, 1.4);
    const shut = Math.max(F.joy, o < 0.2 ? 1 : 0);
    if (fine && F.phone > 0.4 && F.joy < 0.5 && F.open < 0.45) { /* le regard baissé vers le téléphone : la paupière à mi-chemin, l'iris dessous */
      const rx = 0.185 * near, y = ey + 0.03, bas = p.blink ? 0.02 : 0.15;
      g.save(); g.beginPath(); g.moveTo(x - rx, y); g.quadraticCurveTo(x, y + bas * 2, x + rx, y); g.closePath(); g.clip();
      g.fillStyle = C.white; g.fillRect(x - 0.2, y - 0.02, 0.4, 0.3); g.fillStyle = C.ink; ell(g, x + F.gx * 0.05 + F.yaw * 0.04, y + 0.05, 0.1, 0.1); g.fill(); g.restore();
      g.fillStyle = C.skinDark; g.beginPath(); g.moveTo(x - rx, y); g.quadraticCurveTo(x, y - 0.29, x + rx, y); g.quadraticCurveTo(x, y + 0.05, x - rx, y); g.fill();
      g.strokeStyle = C.ink; g.lineWidth = 0.08; g.beginPath(); g.moveTo(x - rx - 0.01, y - 0.01); g.quadraticCurveTo(x, y + 0.05, x + rx + 0.01, y - 0.01); g.stroke();
      if (p.look.lashes) { g.lineWidth = 0.055; g.beginPath(); g.moveTo(x + s * rx, y); g.lineTo(x + s * (rx + 0.1), y + 0.07); g.stroke(); }
    } else if (shut > 0.5) { /* paupières baissées, ou yeux qui rient */
      g.strokeStyle = C.ink; g.lineWidth = fine ? 0.085 : 0.12; g.beginPath();
      if (F.joy > 0.5) { g.moveTo(x - 0.17 * near, ey + 0.05); g.quadraticCurveTo(x, ey - 0.2, x + 0.17 * near, ey + 0.05); } else { g.moveTo(x - 0.17 * near, ey - 0.02); g.quadraticCurveTo(x, ey + 0.13, x + 0.17 * near, ey - 0.02); }
      g.stroke();
    } else {
      const ry = 0.2 * o, rx = 0.17 * near;
      g.fillStyle = C.white; ell(g, x, ey, rx, ry); g.fill();
      g.save(); ell(g, x, ey, rx, ry); g.clip();
      g.fillStyle = C.ink; ell(g, x + F.gx * 0.08 + F.yaw * 0.03, ey + F.gy * 0.07, 0.105, 0.115); g.fill();
      if (fine) { g.fillStyle = 'rgba(255,255,255,.9)'; ell(g, x + F.gx * 0.08 + 0.035, ey + F.gy * 0.07 - 0.04, 0.03, 0.03); g.fill(); }
      g.restore();
      g.strokeStyle = C.ink; g.lineWidth = 0.075; g.beginPath(); g.ellipse(x, ey, rx + 0.02, ry + 0.01, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      if (p.look.lashes && fine) { g.lineWidth = 0.055; g.beginPath(); g.moveTo(x + s * rx, ey - ry * 0.45); g.lineTo(x + s * (rx + 0.1), ey - ry * 0.45 - 0.09); g.stroke(); }
    }
    /* le sourcil dit presque tout */
    const up = F.raise * 0.13 + (s > 0 ? F.cock * 0.2 : -F.cock * 0.07), by = ey - 0.36 - up, sl = F.worry * 0.1 - Math.min(0, F.raise) * -0.12;
    g.strokeStyle = C.brow; g.lineWidth = p.look.browW || 0.1; g.beginPath(); g.moveTo(x - 0.2 * near, by + (s > 0 ? -sl : sl) * 1.0 + 0.02); g.quadraticCurveTo(x, by - 0.07, x + 0.2 * near, by + (s > 0 ? sl : -sl) * 1.0 + 0.02); g.stroke();
  }
  /* nez, bouche */
  const nx = sx * 1.4, ny = 0.2 + sy * 1.1; g.strokeStyle = C.skinLine; g.lineWidth = 0.075; g.beginPath();
  const d = F.yaw >= 0 ? 1 : -1; g.moveTo(nx - 0.01 * d, ny - 0.16); g.quadraticCurveTo(nx + 0.17 * d, ny + 0.06, nx - 0.03 * d, ny + 0.1); g.stroke();
  const mx = sx * 1.1, my = 0.55 + sy * 0.95, w = 0.25 + Math.max(0, F.smile) * 0.13 - F.mouth * 0.05 * (F.smile < 0.2 ? 1.6 : 0), k = F.smile * 0.17, m = F.mouth;
  if (m > 0.08) {
    g.fillStyle = C.lip; g.beginPath();
    if (F.smile > 0.25) { g.moveTo(mx - w, my - k * 0.55); g.quadraticCurveTo(mx, my - k * 0.2, mx + w, my - k * 0.55); g.bezierCurveTo(mx + w * 0.9, my + 0.16 + m * 0.3, mx - w * 0.9, my + 0.16 + m * 0.3, mx - w, my - k * 0.55); }
    else g.ellipse(mx, my + 0.02, w * (0.62 + 0.1 * m), 0.05 + m * 0.2, 0, 0, 7);
    g.fill();
    if (fine && F.smile > 0.25) { g.save(); g.clip(); g.fillStyle = C.white; g.beginPath(); g.roundRect(mx - w, my - k * 0.9, w * 2, 0.13, 0.05); g.fill(); g.fillStyle = 'rgba(255,110,110,.85)'; ell(g, mx, my + 0.16 + m * 0.2, w * 0.55, 0.1); g.fill(); g.restore(); }
  } else { g.strokeStyle = C.lip; g.lineWidth = 0.085; g.beginPath(); g.moveTo(mx - w, my - k * 0.6); g.quadraticCurveTo(mx + F.cock * 0.06, my + k * 1.15, mx + w, my - k * 0.6 - F.cock * 0.05); g.stroke(); }
  if (p.sweat > 0.02 && fine) { const q = p.sweat; g.fillStyle = `rgba(150,220,255,${0.95 * Math.min(1, q * 3)})`; g.beginPath(); const dx = sx + 0.72, dy = -0.42 + sy + q * 0.35; g.moveTo(dx, dy - 0.17); g.quadraticCurveTo(dx + 0.13, dy + 0.04, dx, dy + 0.09); g.quadraticCurveTo(dx - 0.13, dy + 0.04, dx, dy - 0.17); g.fill(); }
}

function arms(g, p, C, fine, back) {
  const F = p.face, b = p.look.build || 1, h = F.phone; if (back) return;
  /* deux avant-bras qui tiennent un téléphone, ou une main qui parle */
  if (h > 0.03) {
    const y = 2.35 + (1 - h) * 1.9; g.strokeStyle = C.topDark; g.lineWidth = 0.56;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 1.36 * b, 3.1 + (1 - h)); g.quadraticCurveTo(s * 1.1 * b, y + 0.95, s * 0.46, y + 0.42); g.stroke(); }
    g.fillStyle = p.life > 0.5 ? '#1d1730' : '#0a0e26'; g.beginPath(); g.roundRect(-0.36, y - 0.42, 0.72, 1.16, 0.12); g.fill();
    g.strokeStyle = css(GLOW, 0.95 * (1 - p.life * 0.8)); g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.3, y - 0.42); g.lineTo(0.3, y - 0.42); g.stroke();
    if (fine) { g.fillStyle = 'rgba(150,190,255,.35)'; ell(g, -0.18, y - 0.22, 0.07, 0.07); g.fill(); }
    g.fillStyle = C.skin; for (const s of [-1, 1]) { ell(g, s * 0.38, y + 0.34, 0.2, 0.25, s * 0.3); g.fill(); }
  }
  if (F.hand > 0.03) {
    const q = F.hand, s = p.look.side || 1, y = 3.7 - q * 1.75; g.strokeStyle = C.topDark; g.lineWidth = 0.56; g.beginPath(); g.moveTo(s * 1.42 * b, 3.4); g.quadraticCurveTo(s * 1.86 * b, 3.1, s * 1.62 * b, y + 0.5); g.stroke();
    g.fillStyle = C.skin; ell(g, s * 1.6 * b, y + 0.12, 0.25, 0.3); g.fill(); g.strokeStyle = C.skin; g.lineWidth = 0.13;
    for (const [dx, dy] of [[-0.2, -0.3], [-0.05, -0.38], [0.1, -0.36], [0.23, -0.24]]) { g.beginPath(); g.moveTo(s * 1.6 * b + dx * 0.6, y + 0.05); g.lineTo(s * 1.6 * b + dx, y + 0.02 + dy); g.stroke(); }
  }
}

function knit(g, C, L) { /* chandail à caribou */
  g.save(); torsoPath(g, L); g.clip(); g.fillStyle = C.trim; g.fillRect(-2, 2.36, 4, 0.08); g.fillRect(-2, 3.5, 4, 0.1);
  for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(i * 0.22 - 0.07, 2.62); g.lineTo(i * 0.22, 2.5); g.lineTo(i * 0.22 + 0.07, 2.62); g.closePath(); g.fill(); }
  for (const s of [-1, 1]) { g.save(); g.translate(s * 0.72, 3.14); g.scale(s, 1); g.beginPath(); g.roundRect(-0.27, -0.1, 0.46, 0.2, 0.08); g.rect(-0.24, 0.05, 0.06, 0.28); g.rect(-0.12, 0.05, 0.06, 0.28); g.rect(0.03, 0.05, 0.06, 0.28); g.rect(0.12, 0.05, 0.06, 0.28); g.roundRect(-0.4, -0.24, 0.2, 0.14, 0.05); g.fill();
    g.strokeStyle = C.trim; g.lineWidth = 0.045; g.beginPath(); g.moveTo(-0.27, -0.22); g.lineTo(-0.2, -0.44); g.lineTo(-0.08, -0.5); g.moveTo(-0.21, -0.38); g.lineTo(-0.32, -0.5); g.stroke(); g.restore(); }
  g.restore();
}
function plaid(g, C, L) {
  g.save(); torsoPath(g, L); g.clip(); g.fillStyle = C.topDark; for (let i = -4; i <= 4; i++) g.fillRect(i * 0.56 - 0.12, 0.8, 0.24, 4); for (let i = 0; i < 6; i++) g.fillRect(-3, 1.2 + i * 0.56, 6, 0.22);
  g.strokeStyle = C.trim; g.globalAlpha = 0.5; g.lineWidth = 0.035; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 0.56 + 0.28, 0.8); g.lineTo(i * 0.56 + 0.28, 5); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = C.trim; g.beginPath(); g.moveTo(-0.36, 0.95); g.lineTo(0, 1.62); g.lineTo(0.36, 0.95); g.closePath(); g.fill(); g.restore();
}
/* l'étiquette « Bonjour », vide tant que la personne n'a pas parlé */
function tag(g, p) {
  const t = p.life, q = p.named || 0; g.save(); g.translate(0, 1.98 + p.face.phone * 1.6); g.rotate(-0.035); g.scale(0.92, 0.92); g.globalAlpha = 1 - p.face.phone * 0.9;
  g.fillStyle = css(mix([70, 92, 150], [255, 255, 255], t)); g.beginPath(); g.roundRect(-0.82, -0.36, 1.64, 0.78, 0.09); g.fill();
  g.fillStyle = css(mix([48, 66, 124], [226, 72, 61], t)); g.beginPath(); g.roundRect(-0.82, -0.36, 1.64, 0.2, [0.09, 0.09, 0, 0]); g.fill();
  if (q > 0.01) { g.beginPath(); g.rect(-0.8, -0.2, 1.6 * q, 0.7); g.clip(); g.fillStyle = '#1c1126'; g.font = '700 0.4px "Shantell Sans", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(p.name).width; g.scale(Math.min(1, 1.46 / w), 1); g.fillText(p.name, 0, 0.14); }
  g.restore();
}

/* ---------- le visage glisse vers sa pose ---------- */
function makePerson(name, look, life = 0) { return { name, look, life, lifeTo: life, face: { ...FACE, ...POSES.phone }, to: { ...FACE, ...POSES.phone }, disguise: 0, disguiseTo: 0, named: 0, namedTo: 0, sweat: 0, sweatTo: 0, seed: Math.random() * 100, blink: false }; }
function pose(p, name, extra) { const turn = { yaw: p.to.yaw, gx: p.to.gx, gy: 0 }; p.poseName = name; p.to = { ...FACE, ...turn, ...POSES[name], ...extra }; if (name === 'phone' && !(extra && 'gx' in extra)) p.to.gx = 0; }
function stepPerson(p, dt, t) {
  const F = p.face, k = 1 - Math.exp(-dt * 11);
  for (const n in F) F[n] += (p.to[n] - F[n]) * (n === 'phone' ? 1 - Math.exp(-dt * 6) : k);
  p.life += (p.lifeTo - p.life) * (1 - Math.exp(-dt * 4)); p.disguise += (p.disguiseTo - p.disguise) * (1 - Math.exp(-dt * 13));
  p.named += clamp(p.namedTo - p.named, -dt * 2.4, dt * 2.4); p.sweat += (p.sweatTo - p.sweat) * (1 - Math.exp(-dt * 1.5));
  p.blink = (t * 0.37 + p.seed) % 1.6 < 0.045;
}
