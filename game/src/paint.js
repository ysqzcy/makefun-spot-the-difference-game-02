// Twin Tides — shared painting kit.
// Every scene is drawn in code on a 548x412 panel. These helpers are the
// brushes: seeded randomness (so both twins share identical decoration),
// shapes, and the little sea creatures the five dives are populated with.

export const PANEL_W = 548;
export const PANEL_H = 412;

/** Deterministic PRNG so the original and its twin decorate identically. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function circle(p, x, y, r, fill) {
  p.beginPath();
  p.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { p.fillStyle = fill; p.fill(); }
}

export function ell(p, x, y, rx, ry, fill, rot = 0) {
  p.beginPath();
  p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { p.fillStyle = fill; p.fill(); }
}

export function poly(p, pts, fill) {
  p.beginPath();
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
  p.closePath();
  if (fill) { p.fillStyle = fill; p.fill(); }
}

export function rr(p, x, y, w, h, r, fill) {
  p.beginPath();
  p.roundRect(x, y, w, h, r);
  if (fill) { p.fillStyle = fill; p.fill(); }
}

export function line(p, x1, y1, x2, y2, stroke, width = 2, cap = 'round') {
  p.beginPath();
  p.moveTo(x1, y1);
  p.lineTo(x2, y2);
  p.strokeStyle = stroke;
  p.lineWidth = width;
  p.lineCap = cap;
  p.stroke();
}

/** Vertical water gradient filling the whole panel. */
export function water(p, stops) {
  const g = p.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  p.fillStyle = g;
  p.fillRect(0, 0, PANEL_W, PANEL_H);
}

/** Slanted god-rays from the surface, swaying very slightly with time. */
export function lightRays(p, t, color = 'rgba(255,246,200,0.13)', count = 5) {
  p.save();
  p.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) {
    const sway = Math.sin(t * 0.35 + i * 1.7) * 10;
    const x = 30 + i * 118 + sway;
    const w = 34 + (i % 3) * 16;
    const g = p.createLinearGradient(0, 0, 0, PANEL_H);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,246,200,0)');
    p.fillStyle = g;
    poly(p, [[x, -10], [x + w, -10], [x + w + 130, PANEL_H], [x + 96, PANEL_H]]);
  }
  p.restore();
}

/** Rising bubble columns; same seed and time in both panels, so twins match. */
export function bubbles(p, t, seed, count = 26, tint = 'rgba(220,245,255,') {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const bx = rnd() * PANEL_W;
    const speed = 14 + rnd() * 26;
    const r = 1.6 + rnd() * 4.2;
    const phase = rnd() * PANEL_H;
    const y = PANEL_H - ((phase + t * speed) % (PANEL_H + 24)) + 12;
    const x = bx + Math.sin(t * 1.6 + i * 2.3) * 3;
    p.beginPath();
    p.arc(x, y, r, 0, Math.PI * 2);
    p.strokeStyle = `${tint}0.5)`;
    p.lineWidth = 1.1;
    p.stroke();
    circle(p, x - r * 0.35, y - r * 0.35, Math.max(0.7, r * 0.28), `${tint}0.75)`);
  }
}

/** Drifting marine snow / plankton specks. */
export function plankton(p, t, seed, count = 70, color = 'rgba(200,230,255,0.5)') {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = (rnd() * PANEL_W + Math.sin(t * 0.4 + i) * 6 + PANEL_W) % PANEL_W;
    const y = (rnd() * PANEL_H + t * (2 + rnd() * 4)) % PANEL_H;
    circle(p, x, y, 0.8 + rnd() * 1.5, color);
  }
}

export function seaweed(p, x, baseY, h, color, t, lean = 0) {
  const sway = Math.sin(t * 1.1 + x * 0.05) * 7 + lean;
  p.beginPath();
  p.moveTo(x - 5, baseY);
  p.quadraticCurveTo(x - 9 + sway * 0.4, baseY - h * 0.55, x + sway, baseY - h);
  p.quadraticCurveTo(x + 9 + sway * 0.4, baseY - h * 0.5, x + 5, baseY);
  p.closePath();
  p.fillStyle = color;
  p.fill();
  p.beginPath();
  p.moveTo(x, baseY);
  p.quadraticCurveTo(x + sway * 0.5, baseY - h * 0.55, x + sway, baseY - h + 4);
  p.strokeStyle = 'rgba(255,255,255,0.18)';
  p.lineWidth = 1.6;
  p.stroke();
}

export function rock(p, x, y, w, h, color, shade) {
  poly(p, [
    [x - w / 2, y], [x - w * 0.34, y - h * 0.72], [x - w * 0.08, y - h],
    [x + w * 0.3, y - h * 0.82], [x + w / 2, y],
  ], color);
  poly(p, [
    [x - w * 0.08, y - h], [x + w * 0.3, y - h * 0.82], [x + w / 2, y], [x + w * 0.05, y],
  ], shade);
}

/** A side-profile fish. dir = 1 faces right, -1 faces left. */
export function fish(p, x, y, s, dir, body, fin, stripe = null) {
  p.save();
  p.translate(x, y);
  p.scale(dir * s, s);
  // tail
  poly(p, [[-16, 0], [-30, -11], [-27, 0], [-30, 11]], fin);
  // body
  p.beginPath();
  p.moveTo(-18, 0);
  p.quadraticCurveTo(-4, -13, 12, -8);
  p.quadraticCurveTo(24, -3, 24, 0);
  p.quadraticCurveTo(24, 3, 12, 8);
  p.quadraticCurveTo(-4, 13, -18, 0);
  p.fillStyle = body;
  p.fill();
  if (stripe) {
    p.save();
    p.clip();
    p.fillStyle = stripe;
    p.fillRect(2, -14, 7, 28);
    p.fillRect(-12, -14, 5, 28);
    p.restore();
  }
  // dorsal + pectoral fins
  poly(p, [[-6, -9], [4, -17], [10, -8]], fin);
  ell(p, 2, 5, 8, 4, fin, 0.7);
  circle(p, 16, -2.5, 2.6, '#10222b');
  circle(p, 16.9, -3.4, 0.9, '#ffffff');
  p.restore();
}

export function starfish(p, x, y, r, color, dot = 'rgba(255,255,255,0.55)') {
  p.save();
  p.translate(x, y);
  p.rotate(-Math.PI / 2);
  p.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.48;
    const a = (i / 10) * Math.PI * 2;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) p.moveTo(px, py); else p.lineTo(px, py);
  }
  p.closePath();
  p.fillStyle = color;
  p.fill();
  p.rotate(Math.PI / 2);
  circle(p, 0, 0, r * 0.16, dot);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    circle(p, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.1, dot);
  }
  p.restore();
}

export function shell(p, x, y, s, color, open = false, pearl = '#fff6e8') {
  p.save();
  p.translate(x, y);
  p.scale(s, s);
  if (open) {
    // top valve lifted, pearl inside
    p.beginPath();
    p.moveTo(-20, 2);
    p.quadraticCurveTo(-22, -26, 2, -30);
    p.quadraticCurveTo(20, -26, 18, 0);
    p.quadraticCurveTo(0, -8, -20, 2);
    p.fillStyle = color;
    p.fill();
    ell(p, 0, 3, 19, 8, '#f3d9c8');
    const g = p.createRadialGradient(-3, -4, 1, 0, 0, 9);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, pearl);
    circle(p, 0, -1, 8, g);
  } else {
    p.beginPath();
    p.moveTo(-21, 4);
    p.quadraticCurveTo(-23, -18, 0, -21);
    p.quadraticCurveTo(23, -18, 21, 4);
    p.quadraticCurveTo(0, 12, -21, 4);
    p.fillStyle = color;
    p.fill();
    p.strokeStyle = 'rgba(90,40,60,0.35)';
    p.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) {
      p.beginPath();
      p.moveTo(i * 7, 6);
      p.quadraticCurveTo(i * 9, -8, i * 6, -18 + Math.abs(i) * 3);
      p.stroke();
    }
  }
  p.restore();
}

export function crab(p, x, y, s, color, clawUp = false) {
  p.save();
  p.translate(x, y);
  p.scale(s, s);
  p.strokeStyle = color;
  p.lineWidth = 3.4;
  p.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      p.beginPath();
      p.moveTo(side * 13, 4 + i * 2);
      p.quadraticCurveTo(side * 26, 2 + i * 5, side * 30, 12 + i * 3);
      p.stroke();
    }
  }
  ell(p, 0, 0, 19, 12, color);
  ell(p, 0, -3, 13, 7, 'rgba(255,255,255,0.22)');
  // claws
  for (const side of [-1, 1]) {
    const lift = clawUp && side === 1 ? -20 : -6;
    line(p, side * 14, -4, side * 26, lift, color, 4.5);
    circle(p, side * 29, lift - 3, 8, color);
    poly(p, [[side * 29, lift - 10], [side * 38, lift - 14], [side * 33, lift - 4]], color);
  }
  // eye stalks
  line(p, -6, -9, -7, -17, color, 2.4);
  line(p, 6, -9, 7, -17, color, 2.4);
  circle(p, -7, -18, 3, '#1c2430');
  circle(p, 7, -18, 3, '#1c2430');
  p.restore();
}

/** Branching staghorn coral, grown recursively from a seed. */
export function coralBranch(p, x, y, len, angle, color, depth, rnd) {
  if (depth === 0 || len < 4) {
    circle(p, x, y, 3.2, color);
    return;
  }
  const x2 = x + Math.cos(angle) * len;
  const y2 = y + Math.sin(angle) * len;
  line(p, x, y, x2, y2, color, Math.max(2, depth * 1.9));
  circle(p, x2, y2, Math.max(1.8, depth * 1.15), color);
  coralBranch(p, x2, y2, len * 0.74, angle - 0.34 - rnd() * 0.22, color, depth - 1, rnd);
  coralBranch(p, x2, y2, len * 0.78, angle + 0.3 + rnd() * 0.24, color, depth - 1, rnd);
  if (rnd() > 0.55) coralBranch(p, x2, y2, len * 0.6, angle + (rnd() - 0.5) * 0.3, color, depth - 2, rnd);
}

export function fanCoral(p, x, y, r, color) {
  p.save();
  p.translate(x, y);
  p.beginPath();
  p.moveTo(0, 0);
  p.arc(0, 0, r, Math.PI * 1.08, Math.PI * 1.92);
  p.closePath();
  p.fillStyle = color;
  p.globalAlpha = 0.55;
  p.fill();
  p.globalAlpha = 1;
  p.strokeStyle = color;
  p.lineWidth = 1.3;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1.1 + i * 0.1);
    line(p, 0, 0, Math.cos(a) * r, Math.sin(a) * r, color, 1.2);
  }
  for (let ring = 0.35; ring < 1; ring += 0.22) {
    p.beginPath();
    p.arc(0, 0, r * ring, Math.PI * 1.08, Math.PI * 1.92);
    p.stroke();
  }
  p.restore();
}

export function anemone(p, x, y, s, color, tip, t) {
  ell(p, x, y + 6 * s, 20 * s, 9 * s, color);
  const rnd = mulberry32(Math.round(x * 7 + y));
  for (let i = 0; i < 26; i++) {
    const a = Math.PI + (i / 25) * Math.PI;
    const len = (20 + rnd() * 14) * s;
    const sway = Math.sin(t * 1.8 + i * 1.3) * 3 * s;
    const tx = x + Math.cos(a) * len * 0.9 + sway;
    const ty = y + Math.sin(a) * len * 0.72;
    p.beginPath();
    p.moveTo(x + Math.cos(a) * 8 * s, y);
    p.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.5, tx, ty);
    p.strokeStyle = color;
    p.lineWidth = 3.4 * s;
    p.lineCap = 'round';
    p.stroke();
    circle(p, tx, ty, 2.6 * s, tip);
  }
}

export function jelly(p, x, y, s, hue, t, glow = true) {
  const pulse = 1 + Math.sin(t * 2 + x * 0.04) * 0.06;
  p.save();
  p.translate(x, y);
  p.scale(s * pulse, s / pulse);
  if (glow) {
    const g = p.createRadialGradient(0, 0, 4, 0, 0, 52);
    g.addColorStop(0, hue.replace('A', '0.4'));
    g.addColorStop(1, hue.replace('A', '0'));
    circle(p, 0, 0, 52, g);
  }
  // tentacles
  p.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    p.beginPath();
    p.moveTo(i * 6, 8);
    const wave = Math.sin(t * 2.4 + i * 1.4 + x) * 6;
    p.bezierCurveTo(i * 7 + wave, 30, i * 5 - wave, 48, i * 6 + wave * 0.6, 68);
    p.strokeStyle = hue.replace('A', '0.55');
    p.lineWidth = 2.4;
    p.stroke();
  }
  // bell
  p.beginPath();
  p.moveTo(-26, 10);
  p.quadraticCurveTo(-28, -22, 0, -26);
  p.quadraticCurveTo(28, -22, 26, 10);
  p.quadraticCurveTo(13, 4, 0, 10);
  p.quadraticCurveTo(-13, 4, -26, 10);
  p.fillStyle = hue.replace('A', '0.78');
  p.fill();
  ell(p, -8, -13, 9, 5, 'rgba(255,255,255,0.5)', -0.5);
  circle(p, 0, -4, 7, hue.replace('A', '0.9'));
  p.restore();
}

export function crystal(p, x, y, h, w, color, light) {
  poly(p, [[x - w, y], [x - w * 0.55, y - h * 0.72], [x, y - h], [x + w * 0.6, y - h * 0.66], [x + w, y]], color);
  poly(p, [[x, y - h], [x + w * 0.6, y - h * 0.66], [x + w, y], [x, y]], light);
  line(p, x, y - h, x, y, 'rgba(255,255,255,0.45)', 1.4);
}

export function glowDot(p, x, y, r, color) {
  const g = p.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  circle(p, x, y, r, g);
}
