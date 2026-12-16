// Dive 4 — The Smoker Gardens. Hydrothermal chimneys, tube-worm meadows
// and yeti crabs farming bacteria in the shimmer.
import {
  PANEL_W, PANEL_H, mulberry32, circle, ell, poly, line, water, bubbles,
  plankton, crab, glowDot, fish,
} from '../paint.js';

export const vents = {
  id: 'vents',
  name: 'The Smoker Gardens',
  sub: 'Life without sunlight',
  depth: '2,400 m',
  find: 9,
  time: 180,
  accent: '#ff8c42',
  diffs: [
    { id: 'smoker', x: 150, y: 150, r: 40, label: 'Black smoker turned white' },
    { id: 'worms', x: 300, y: 348, r: 38, label: 'Tube worms bloomed blue' },
    { id: 'yeti', x: 452, y: 352, r: 36, label: 'Yeti crab raised both claws' },
    { id: 'vent-fish', x: 386, y: 190, r: 32, label: 'Vent fish doubled' },
    { id: 'mussels', x: 84, y: 360, r: 34, label: 'Mussel bed opened up' },
    { id: 'lava', x: 262, y: 392, r: 36, label: 'Lava crack cooled dark' },
    { id: 'shrimp-swarm', x: 470, y: 120, r: 34, label: 'Shrimp swarm scattered' },
    { id: 'chimney-tip', x: 368, y: 150, r: 32, label: 'Chimney grew a new spire' },
    { id: 'octopus-deep', x: 196, y: 262, r: 36, label: 'Dumbo octopus flapped by' },
    { id: 'crystals', x: 512, y: 300, r: 32, label: 'Sulfur crystals sparkled' },
  ],
  draw(p, alt, t) {
    water(p, [[0, '#141a2e'], [0.6, '#0c1020'], [1, '#060812']]);
    plankton(p, t, 43, 50, 'rgba(200,190,170,0.4)');
    // basalt floor, pillow lavas
    poly(p, [[0, 412], [0, 356], [140, 340], [320, 352], [470, 338], [548, 354], [548, 412]], '#1a1d2b');
    const rnd = mulberry32(23);
    for (let i = 0; i < 16; i++) {
      const x = rnd() * PANEL_W;
      const y = 352 + rnd() * 52;
      ell(p, x, y, 18 + rnd() * 30, 8 + rnd() * 9, i % 2 ? '#22263a' : '#191c2c');
      p.beginPath();
      p.ellipse(x, y - 3, 14 + rnd() * 22, 5 + rnd() * 6, 0, Math.PI, Math.PI * 2);
      p.strokeStyle = 'rgba(255,140,66,0.14)';
      p.lineWidth = 2;
      p.stroke();
    }
    // lava crack across the foreground
    const lavaHot = !alt('lava');
    if (lavaHot) glowDot(p, 262, 394, 90, 'rgba(255,90,30,0.35)');
    p.beginPath();
    p.moveTo(150, 404);
    p.lineTo(212, 392);
    p.lineTo(262, 398);
    p.lineTo(318, 388);
    p.lineTo(378, 398);
    p.strokeStyle = lavaHot ? '#ff6b1a' : '#3a3f52';
    p.lineWidth = 7;
    p.lineJoin = 'round';
    p.stroke();
    if (lavaHot) {
      p.strokeStyle = '#ffd23f';
      p.lineWidth = 2.6;
      p.stroke();
    }
    // ---- chimneys
    const chimney = (x, baseY, h, w, seed) => {
      const r = mulberry32(seed);
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const yy = baseY - (h * i) / 6;
        const ww = w * (1 - i * 0.1) * (0.82 + r() * 0.36);
        pts.push([x - ww, yy]);
      }
      for (let i = 6; i >= 0; i--) {
        const yy = baseY - (h * i) / 6;
        const ww = w * (1 - i * 0.1) * (0.82 + r() * 0.36);
        pts.push([x + ww, yy]);
      }
      poly(p, pts, '#2b2f42');
      // mineral crust bands
      for (let i = 1; i < 6; i++) {
        const yy = baseY - (h * i) / 6;
        line(p, x - w * 0.8, yy, x + w * 0.8, yy - 3, i % 2 ? 'rgba(255,170,80,0.35)' : 'rgba(190,200,220,0.25)', 3);
      }
      ell(p, x, baseY - h, w * 0.62, 7, '#10121e');
      ell(p, x, baseY - h, w * 0.4, 4.4, 'rgba(255,120,40,0.75)');
    };
    // smoke plume helper: billowing particles, black or white
    const plume = (x, y, white, seed, big = 1) => {
      const r = mulberry32(seed);
      for (let i = 0; i < 34; i++) {
        const phase = (r() + t * 0.14 * (0.7 + r() * 0.6)) % 1;
        const py = y - phase * 190 * big;
        const px = x + Math.sin(phase * 7 + seed) * 16 * phase + phase * 34;
        const rad = (7 + phase * 30) * big;
        const a = 0.5 * (1 - phase);
        circle(p, px, py, rad, white
          ? `rgba(225,232,240,${a})`
          : `rgba(16,16,24,${a + 0.12})`);
      }
    };
    plume(150, 168, alt('smoker'), 5, 1.15);
    chimney(150, 368, 198, 40, 5);
    plume(330, 116, false, 9, 0.85);
    chimney(330, 356, 238, 30, 9);
    if (alt('chimney-tip')) {
      // a fresh spire beside the tall chimney, already smoking
      plume(368, 150, false, 15, 0.5);
      chimney(368, 352, 196, 15, 15);
    }
    plume(64, 250, false, 21, 0.6);
    chimney(64, 378, 124, 26, 21);
    // shimmer + glow at the main vent mouth
    glowDot(p, 150, 170, 54, 'rgba(255,110,40,0.4)');
    glowDot(p, 330, 118, 40, 'rgba(255,110,40,0.32)');
    // ---- tube worm meadow
    const wormTip = alt('worms') ? '#4cc9f0' : '#e63946';
    const wormRnd = mulberry32(37);
    for (let i = 0; i < 44; i++) {
      const x = 238 + wormRnd() * 128;
      const baseY = 368 + wormRnd() * 22;
      const h = 26 + wormRnd() * 40;
      const sway = Math.sin(t * 1.6 + x * 0.2) * 3;
      p.beginPath();
      p.moveTo(x, baseY);
      p.quadraticCurveTo(x + sway * 0.5, baseY - h * 0.6, x + sway, baseY - h);
      p.strokeStyle = '#e8e3d5';
      p.lineWidth = 4.6;
      p.lineCap = 'round';
      p.stroke();
      circle(p, x + sway, baseY - h - 3, 5.2, wormTip);
      circle(p, x + sway - 1.6, baseY - h - 5, 1.8, 'rgba(255,255,255,0.7)');
    }
    // second, smaller worm patch (never changes: the control group)
    for (let i = 0; i < 18; i++) {
      const x = 96 + wormRnd() * 66;
      const baseY = 384 + wormRnd() * 16;
      const h = 18 + wormRnd() * 26;
      line(p, x, baseY, x + Math.sin(t * 1.6 + x) * 2, baseY - h, '#e8e3d5', 4);
      circle(p, x, baseY - h - 3, 4.4, '#e63946');
    }
    // mussel bed
    for (let i = 0; i < 14; i++) {
      const x = 44 + (i % 7) * 15 + (i > 6 ? 7 : 0);
      const y = 362 + Math.floor(i / 7) * 15;
      p.save();
      p.translate(x, y);
      p.rotate(-0.5 + (i % 3) * 0.3);
      if (alt('mussels')) {
        ell(p, -4, 0, 10, 5, '#2b3a55', -0.5);
        ell(p, 4, 0, 10, 5, '#3d5170', 0.5);
        ell(p, 0, 0, 6, 3.4, '#ffb4a2');
      } else {
        ell(p, 0, 0, 11, 5.6, '#2b3a55');
        line(p, -9, 0, 9, 0, 'rgba(160,190,230,0.5)', 1.6);
      }
      p.restore();
    }
    // yeti crab, hairy arms up or down
    p.save();
    p.translate(452, 360);
    ell(p, 0, 16, 30, 8, 'rgba(0,0,0,0.4)');
    p.strokeStyle = '#e8e0cc';
    p.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        p.beginPath();
        p.moveTo(side * 14, 6 + i * 3);
        p.quadraticCurveTo(side * 30, 8 + i * 5, side * 36, 18 + i * 3);
        p.lineWidth = 5;
        p.stroke();
      }
      // the famous hairy claws
      const lift = alt('yeti') ? -34 : -8;
      p.beginPath();
      p.moveTo(side * 12, -2);
      p.quadraticCurveTo(side * 30, lift * 0.6, side * 34, lift);
      p.lineWidth = 9;
      p.stroke();
      // hair tufts
      p.strokeStyle = 'rgba(255,250,235,0.85)';
      p.lineWidth = 1.8;
      for (let i = 0; i < 7; i++) {
        const hx = side * (20 + i * 2.2);
        const hy = lift * (0.4 + i * 0.09);
        line(p, hx, hy, hx + side * 5, hy - 6, 'rgba(255,250,235,0.8)', 1.8);
      }
      p.strokeStyle = '#e8e0cc';
      circle(p, side * 35, lift - 3, 8, '#f2ead8');
    }
    ell(p, 0, 2, 21, 14, '#f2ead8');
    ell(p, 0, -3, 14, 8, '#fffaf0');
    circle(p, -6, -8, 2.6, '#1c2430');
    circle(p, 6, -8, 2.6, '#1c2430');
    p.restore();
    crab(p, 150, 392, 0.62, '#c9a86a', false);
    // vent fish (eelpouts) nosing the shimmer
    const vf = (x, y, s, dir) => fish(p, x, y + Math.sin(t * 2 + x) * 3, s, dir, '#d8cfc0', '#b3a68e');
    vf(386, 190, 0.95, -1);
    if (alt('vent-fish')) vf(420, 228, 0.8, -1);
    vf(238, 140, 0.6, 1);
    // shrimp swarm over the right chimney field
    const shrimpRnd = mulberry32(51);
    const scattered = alt('shrimp-swarm');
    for (let i = 0; i < 26; i++) {
      const a = shrimpRnd() * Math.PI * 2;
      const rad = scattered ? 30 + shrimpRnd() * 78 : shrimpRnd() * 34;
      const x = 470 + Math.cos(a) * rad + Math.sin(t * 2.4 + i * 1.7) * 4;
      const y = 120 + Math.sin(a) * rad * 0.62 + Math.cos(t * 2 + i) * 3;
      p.save();
      p.translate(x, y);
      p.rotate(a + Math.PI / 2);
      p.strokeStyle = 'rgba(255,205,190,0.9)';
      p.lineWidth = 2.6;
      p.lineCap = 'round';
      p.beginPath();
      p.moveTo(0, -5);
      p.quadraticCurveTo(4, 0, 0, 6);
      p.stroke();
      p.restore();
    }
    // dumbo octopus flapping past, twin only
    if (alt('octopus-deep')) {
      p.save();
      p.translate(196, 256 + Math.sin(t * 1.8) * 5);
      glowDot(p, 0, 0, 44, 'rgba(255,170,200,0.3)');
      ell(p, -24, -16, 15, 8, '#f2a7bb', -0.7 + Math.sin(t * 6) * 0.25);
      ell(p, 24, -16, 15, 8, '#f2a7bb', 0.7 - Math.sin(t * 6) * 0.25);
      ell(p, 0, 0, 24, 27, '#f7c3d0');
      ell(p, -7, -12, 10, 7, 'rgba(255,255,255,0.5)', -0.4);
      circle(p, -9, 2, 4.2, '#1c2430');
      circle(p, 9, 2, 4.2, '#1c2430');
      p.strokeStyle = '#f2a7bb';
      p.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        p.beginPath();
        p.moveTo(i * 8, 22);
        p.quadraticCurveTo(i * 10, 36, i * 8 + Math.sin(t * 3 + i) * 4, 46);
        p.lineWidth = 7;
        p.stroke();
      }
      p.restore();
    }
    // sulfur crystals, sparkling in the twin
    const cry = alt('crystals');
    if (cry) glowDot(p, 512, 306, 40, 'rgba(255,220,90,0.45)');
    for (const [x, h, w] of [[496, 34, 9], [512, 48, 11], [528, 30, 8]]) {
      poly(p, [[x - w, 338], [x, 338 - h], [x + w, 338]], cry ? '#ffd23f' : '#8a7a3a');
      poly(p, [[x, 338 - h], [x + w, 338], [x, 338]], cry ? '#ffe98a' : '#a08c46');
    }
    if (cry) {
      for (const [sx, sy] of [[500, 292], [522, 282], [512, 268]]) {
        line(p, sx - 6, sy, sx + 6, sy, '#fff6c8', 2.2);
        line(p, sx, sy - 6, sx, sy + 6, '#fff6c8', 2.2);
      }
    }
    bubbles(p, t, 83, 12, 'rgba(255,220,190,');
  },
};
