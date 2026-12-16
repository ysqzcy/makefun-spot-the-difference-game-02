// Dive 3 — Jellyfish Trench. Near-dark water lit by the animals themselves:
// bells, lures and one very patient anglerfish.
import {
  PANEL_W, PANEL_H, mulberry32, circle, ell, poly, line, water, bubbles,
  plankton, rock, jelly, glowDot, fish,
} from '../paint.js';

export const trench = {
  id: 'trench',
  name: 'Jellyfish Trench',
  sub: 'Lanterns of the deep',
  depth: '210 m',
  find: 8,
  time: 165,
  accent: '#c77dff',
  diffs: [
    { id: 'big-jelly', x: 150, y: 130, r: 42, label: 'Great jelly turned rose' },
    { id: 'angler', x: 420, y: 318, r: 40, label: "Anglerfish's lure went out" },
    { id: 'squid', x: 330, y: 108, r: 36, label: 'Squid blinked away' },
    { id: 'eel', x: 96, y: 330, r: 36, label: 'Moray eel ducked home' },
    { id: 'hatchet', x: 262, y: 216, r: 30, label: 'Hatchetfish lost its lights' },
    { id: 'coral-glow', x: 486, y: 356, r: 34, label: 'Glow coral bloomed gold' },
    { id: 'moon-jelly', x: 492, y: 168, r: 34, label: 'Moon jelly doubled' },
    { id: 'shrimp', x: 196, y: 282, r: 30, label: 'Cleaner shrimp arrived' },
    { id: 'ring', x: 76, y: 84, r: 30, label: 'A bubble ring appeared' },
    { id: 'star-glow', x: 330, y: 372, r: 30, label: 'Basket star lit up' },
  ],
  draw(p, alt, t) {
    water(p, [[0, '#1b2a5e'], [0.55, '#101c42'], [1, '#070d26']]);
    plankton(p, t, 31, 90, 'rgba(170,210,255,0.55)');
    // trench walls
    poly(p, [[0, 412], [0, 120], [38, 190], [24, 280], [64, 412]], '#0d1738');
    poly(p, [[548, 412], [548, 96], [512, 180], [530, 286], [492, 412]], '#0d1738');
    poly(p, [[0, 412], [0, 210], [22, 300], [44, 412]], '#13204c');
    poly(p, [[548, 412], [548, 200], [528, 310], [508, 412]], '#13204c');
    // floor
    poly(p, [[0, 412], [0, 384], [150, 368], [330, 380], [470, 366], [548, 382], [548, 412]], '#0a1430');
    rock(p, 96, 398, 150, 52, '#16265a', '#0f1c44');
    rock(p, 486, 400, 130, 62, '#16265a', '#0f1c44');
    rock(p, 300, 406, 170, 40, '#131f4a', '#0d183c');
    // faint light shafts from far above
    p.save();
    p.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const x = 130 + i * 150 + Math.sin(t * 0.3 + i * 2) * 8;
      const g = p.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, 'rgba(140,190,255,0.10)');
      g.addColorStop(1, 'rgba(140,190,255,0)');
      p.fillStyle = g;
      poly(p, [[x, -8], [x + 44, -8], [x + 96, 300], [x + 40, 300]]);
    }
    p.restore();
    // the great jelly, centrepiece
    jelly(p, 150, 128 + Math.sin(t * 0.8) * 5, 1.5,
      alt('big-jelly') ? 'rgba(255,110,170,A)' : 'rgba(140,170,255,A)', t);
    jelly(p, 452, 118 + Math.sin(t * 0.9 + 2) * 4, 0.95, 'rgba(190,240,255,A)', t);
    if (alt('moon-jelly')) {
      jelly(p, 492, 168 + Math.sin(t * 1.1) * 4, 0.62, 'rgba(190,240,255,A)', t);
    }
    jelly(p, 262, 84 + Math.sin(t * 0.7 + 4) * 4, 0.66, 'rgba(199,125,255,A)', t);
    jelly(p, 84, 236 + Math.sin(t * 0.85 + 1) * 4, 0.58, 'rgba(255,170,220,A)', t);
    jelly(p, 508, 262 + Math.sin(t * 0.75 + 3) * 4, 0.5, 'rgba(140,255,220,A)', t);
    // squid, if it has not blinked away
    if (!alt('squid')) {
      p.save();
      p.translate(330, 104 + Math.sin(t * 1.4) * 4);
      p.rotate(0.5);
      glowDot(p, 0, 0, 46, 'rgba(255,150,90,0.25)');
      poly(p, [[0, -40], [16, -8], [12, 18], [-12, 18], [-16, -8]], '#ff9e6b');
      poly(p, [[0, -40], [16, -8], [0, 2]], '#ffb98a');
      poly(p, [[-14, -22], [-30, -34], [-16, -6]], '#f4845f');
      poly(p, [[14, -22], [30, -34], [16, -6]], '#f4845f');
      p.strokeStyle = '#ff9e6b';
      p.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        p.beginPath();
        p.moveTo(i * 5, 18);
        p.quadraticCurveTo(i * 8 + Math.sin(t * 3 + i) * 4, 36, i * 6, 50);
        p.lineWidth = 4;
        p.stroke();
      }
      circle(p, -7, 8, 4.6, '#ffffff');
      circle(p, 7, 8, 4.6, '#ffffff');
      circle(p, -7, 9, 2.4, '#1c2430');
      circle(p, 7, 9, 2.4, '#1c2430');
      for (const [sx, sy] of [[-6, -20], [5, -28], [0, -10]]) circle(p, sx, sy, 2.6, 'rgba(190,70,40,0.55)');
      p.restore();
    }
    // hatchetfish with its row of photophores
    p.save();
    p.translate(262, 216 + Math.sin(t * 1.8) * 3);
    ell(p, 0, 0, 30, 17, '#8fb8d8');
    ell(p, -2, 6, 24, 10, '#c9e4f5');
    poly(p, [[26, 0], [42, -12], [40, 12]], '#6f9cc4');
    poly(p, [[-8, -14], [6, -24], [12, -13]], '#6f9cc4');
    circle(p, -18, -4, 5, '#ffffff');
    circle(p, -19, -4, 2.8, '#10222b');
    if (!alt('hatchet')) {
      for (let i = 0; i < 6; i++) {
        glowDot(p, -20 + i * 9, 12, 8, 'rgba(140,255,235,0.8)');
        circle(p, -20 + i * 9, 12, 2.2, '#d8fff6');
      }
    }
    p.restore();
    fish(p, 150, 262 + Math.sin(t * 2) * 3, 0.55, 1, '#5e7fb8', '#42598a');
    fish(p, 392, 196 - Math.sin(t * 2.2) * 3, 0.5, -1, '#7a6fc0', '#574e96');
    // cleaner shrimp on a ledge
    if (alt('shrimp')) {
      p.save();
      p.translate(196, 286);
      glowDot(p, 0, 0, 30, 'rgba(255,120,120,0.3)');
      p.strokeStyle = '#ff7b7b';
      p.lineWidth = 5;
      p.lineCap = 'round';
      p.beginPath();
      p.moveTo(-16, 8);
      p.quadraticCurveTo(0, -8, 16, -2);
      p.stroke();
      for (let i = 0; i < 4; i++) line(p, -8 + i * 7, 4, -12 + i * 7, 14, '#ff9e9e', 2.2);
      line(p, 16, -2, 34, -14, '#ffd6d6', 1.8);
      line(p, 16, -2, 36, -4, '#ffd6d6', 1.8);
      circle(p, 17, -4, 3, '#1c2430');
      p.restore();
    }
    // moray eel in its hole
    ell(p, 96, 344, 40, 22, '#050a1e');
    if (!alt('eel')) {
      p.save();
      p.translate(96, 330);
      p.strokeStyle = '#3fae7a';
      p.lineWidth = 17;
      p.lineCap = 'round';
      p.beginPath();
      p.moveTo(-6, 22);
      p.quadraticCurveTo(-14, -6, 4 + Math.sin(t * 1.5) * 3, -24);
      p.stroke();
      p.strokeStyle = 'rgba(20,90,60,0.6)';
      p.lineWidth = 4;
      p.beginPath();
      p.moveTo(-12, 12);
      p.quadraticCurveTo(-16, -4, -2, -20);
      p.stroke();
      ell(p, 8 + Math.sin(t * 1.5) * 3, -28, 13, 9, '#3fae7a', -0.3);
      poly(p, [[16, -24], [30, -18], [15, -14]], '#359668');
      for (let i = 0; i < 4; i++) poly(p, [[18 + i * 3, -20], [20 + i * 3, -15], [22 + i * 3, -20]], '#ffffff');
      circle(p, 8, -32, 2.6, '#ffe27a');
      p.restore();
    }
    // anglerfish, lure lit or dark
    p.save();
    p.translate(420, 322 + Math.sin(t * 0.9) * 3);
    const lit = !alt('angler');
    if (lit) glowDot(p, -52, -52, 40, 'rgba(160,255,240,0.75)');
    ell(p, 0, 0, 46, 34, '#4a3a6b');
    ell(p, -8, 10, 34, 20, '#5d4a85');
    poly(p, [[40, 0], [68, -20], [64, 22]], '#3a2d57');
    poly(p, [[-6, -30], [14, -46], [24, -28]], '#3a2d57');
    ell(p, 6, 16, 16, 8, '#3a2d57', 0.6);
    // huge mouth + needle teeth
    p.beginPath();
    p.moveTo(-44, 6);
    p.quadraticCurveTo(-30, 26, 2, 24);
    p.quadraticCurveTo(-26, 12, -44, 6);
    p.fillStyle = '#241a3d';
    p.fill();
    for (let i = 0; i < 6; i++) {
      poly(p, [[-40 + i * 7, 10 + Math.sin(i) * 3], [-37 + i * 7, 22], [-34 + i * 7, 10]], '#e8f4ff');
    }
    circle(p, -24, -14, 5, '#ffe27a');
    circle(p, -25, -14, 2.6, '#1c2430');
    // lure stalk
    p.beginPath();
    p.moveTo(-16, -30);
    p.quadraticCurveTo(-44, -58, -52, -50);
    p.strokeStyle = '#4a3a6b';
    p.lineWidth = 4;
    p.stroke();
    circle(p, -52, -50, lit ? 7 : 5, lit ? '#c8fff2' : '#5a6a7a');
    if (lit) circle(p, -54, -52, 2.4, '#ffffff');
    p.restore();
    // glow coral + basket star on the floor
    const coralCol = alt('coral-glow') ? '#ffd23f' : '#7a5fd0';
    glowDot(p, 486, 356, 44, alt('coral-glow') ? 'rgba(255,210,63,0.4)' : 'rgba(140,110,255,0.3)');
    const rnd = mulberry32(19);
    for (let i = 0; i < 12; i++) {
      const x = 462 + rnd() * 48;
      const h = 16 + rnd() * 30;
      line(p, x, 384, x + (rnd() - 0.5) * 14, 384 - h, coralCol, 4);
      circle(p, x + (rnd() - 0.5) * 14, 384 - h, 3.6, coralCol);
    }
    // basket star: curling arms, lit in the twin
    const starCol = alt('star-glow') ? '#8affd1' : '#4a5a8a';
    if (alt('star-glow')) glowDot(p, 330, 374, 40, 'rgba(120,255,200,0.4)');
    p.strokeStyle = starCol;
    p.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + i * 0.13);
      p.beginPath();
      p.moveTo(330, 386);
      p.quadraticCurveTo(
        330 + Math.cos(a) * 26, 386 - Math.sin(a) * 26,
        330 + Math.cos(a) * 38, 386 - Math.sin(a) * 34 + 8,
      );
      p.lineWidth = 4.4;
      p.stroke();
    }
    circle(p, 330, 386, 8, starCol);
    // bubble ring, only in the twin
    if (alt('ring')) {
      p.save();
      p.translate(76, 84);
      p.rotate(-0.25);
      p.beginPath();
      p.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
      p.strokeStyle = 'rgba(210,245,255,0.85)';
      p.lineWidth = 4;
      p.stroke();
      p.beginPath();
      p.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
      p.strokeStyle = 'rgba(255,255,255,0.5)';
      p.lineWidth = 1.6;
      p.stroke();
      p.restore();
    }
    bubbles(p, t, 61, 14, 'rgba(180,220,255,');
  },
};
