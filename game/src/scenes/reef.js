// Dive 1 — Coral Shallows. Bright water, a turtle commuter, and a reef
// that quietly rearranges itself between the two panels.
import {
  PANEL_W, PANEL_H, mulberry32, circle, ell, poly, rr, line, water, lightRays,
  bubbles, seaweed, rock, fish, starfish, shell, crab, coralBranch,
  fanCoral, anemone,
} from '../paint.js';

export const reef = {
  id: 'reef',
  name: 'Coral Shallows',
  sub: 'First light on the reef',
  depth: '12 m',
  find: 7,
  time: 150,
  accent: '#ffb454',
  diffs: [
    { id: 'clown', x: 150, y: 132, r: 34, label: 'Clownfish turned blue' },
    { id: 'turtle-spot', x: 392, y: 96, r: 36, label: 'Turtle grew a heart spot' },
    { id: 'pearl', x: 452, y: 352, r: 34, label: 'Clam opened on a pearl' },
    { id: 'star', x: 96, y: 366, r: 30, label: 'Starfish changed colour' },
    { id: 'crab-claw', x: 262, y: 368, r: 34, label: 'Crab is waving hello' },
    { id: 'fan', x: 508, y: 238, r: 38, label: 'Sea fan turned violet' },
    { id: 'anemone', x: 196, y: 316, r: 36, label: 'Anemone blushed pink' },
    { id: 'bottle', x: 338, y: 330, r: 30, label: 'A message bottle arrived' },
    { id: 'seahorse', x: 62, y: 238, r: 30, label: 'Seahorse vanished' },
    { id: 'sun', x: 486, y: 52, r: 34, label: 'Sun through the surface dimmed' },
  ],
  draw(p, alt, t) {
    water(p, [[0, '#7fd8e8'], [0.45, '#2fa8c4'], [1, '#17708f']]);
    // sun disc seen through the surface
    const sunA = alt('sun') ? 0.35 : 0.95;
    const sg = p.createRadialGradient(486, 40, 4, 486, 40, 86);
    sg.addColorStop(0, `rgba(255,250,205,${sunA})`);
    sg.addColorStop(0.35, `rgba(255,240,170,${sunA * 0.55})`);
    sg.addColorStop(1, 'rgba(255,240,170,0)');
    circle(p, 486, 40, 86, sg);
    lightRays(p, t);
    // distant reef silhouettes
    p.fillStyle = 'rgba(16,92,116,0.5)';
    poly(p, [[0, 412], [0, 300], [70, 262], [150, 306], [220, 412]]);
    poly(p, [[548, 412], [548, 286], [470, 250], [410, 318], [380, 412]]);
    // sand
    const sand = p.createLinearGradient(0, 322, 0, PANEL_H);
    sand.addColorStop(0, '#f2ddae');
    sand.addColorStop(1, '#ddb978');
    p.fillStyle = sand;
    p.beginPath();
    p.moveTo(0, 348);
    p.quadraticCurveTo(140, 326, 290, 342);
    p.quadraticCurveTo(430, 356, PANEL_W, 338);
    p.lineTo(PANEL_W, PANEL_H);
    p.lineTo(0, PANEL_H);
    p.closePath();
    p.fill();
    // sand ripples + pebbles
    const rnd = mulberry32(41);
    p.strokeStyle = 'rgba(180,140,80,0.35)';
    p.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = 356 + i * 7;
      p.beginPath();
      for (let x = 0; x <= PANEL_W; x += 24) {
        const yy = y + Math.sin(x * 0.05 + i * 2) * 2.4;
        if (x === 0) p.moveTo(x, yy); else p.lineTo(x, yy);
      }
      p.stroke();
    }
    for (let i = 0; i < 34; i++) {
      ell(p, rnd() * PANEL_W, 348 + rnd() * 58, 2 + rnd() * 4, 1.4 + rnd() * 2,
        rnd() > 0.5 ? 'rgba(190,150,90,0.6)' : 'rgba(255,244,210,0.7)');
    }
    // distant school of silvery fish arcing through the blue
    const schoolRnd = mulberry32(101);
    for (let i = 0; i < 16; i++) {
      const fx = 60 + i * 26 + schoolRnd() * 10;
      const fy = 196 + Math.sin(i * 0.55) * 26 + schoolRnd() * 12 + Math.sin(t * 1.4 + i) * 2;
      fish(p, fx, fy, 0.34, 1, 'rgba(190,230,245,0.55)', 'rgba(140,200,225,0.55)');
    }
    // caustic light dancing on the sand
    p.save();
    p.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) {
      const cxp = 30 + i * 46 + Math.sin(t * 0.9 + i * 1.8) * 8;
      ell(p, cxp, 372 + (i % 3) * 12, 20, 4.6, 'rgba(255,250,210,0.16)');
    }
    p.restore();
    // rocks + corals along the back
    rock(p, 66, 356, 150, 74, '#5d7d84', '#47646b');
    rock(p, 492, 362, 140, 88, '#5d7d84', '#47646b');
    coralBranch(p, 52, 330, 30, -Math.PI / 2 - 0.2, '#ff8a5c', 4, mulberry32(7));
    coralBranch(p, 96, 338, 24, -Math.PI / 2 + 0.25, '#ff6f91', 4, mulberry32(11));
    coralBranch(p, 470, 336, 26, -Math.PI / 2 - 0.15, '#ffb454', 4, mulberry32(13));
    // brain coral
    ell(p, 150, 352, 34, 20, '#c98bd9');
    p.strokeStyle = 'rgba(110,60,140,0.55)';
    p.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      p.beginPath();
      p.arc(150, 356, 8 + i * 7, Math.PI * 1.05, Math.PI * 1.95);
      p.stroke();
    }
    fanCoral(p, 508, 292, 56, alt('fan') ? '#b388ff' : '#ff7e67');
    fanCoral(p, 34, 300, 40, '#f4a261');
    // seaweed beds
    for (const [x, h] of [[118, 74], [132, 56], [318, 84], [334, 62], [420, 70], [24, 62]]) {
      seaweed(p, x, 366, h, '#2e9e6b', t);
      seaweed(p, x + 9, 368, h * 0.72, '#3fbf7f', t, 4);
    }
    anemone(p, 196, 330, 1.05, alt('anemone') ? '#ff8fab' : '#7bd88f',
      alt('anemone') ? '#ffd6e0' : '#d8ffd0', t);
    anemone(p, 402, 344, 0.8, '#ffa8c5', '#ffe3ee', t);
    // turtle cruising top-right
    const ty = 96 + Math.sin(t * 0.9) * 4;
    p.save();
    p.translate(392, ty);
    ell(p, -46, 14, 20, 8, '#4e9a6a', 0.6); // rear flipper
    ell(p, 30, 20, 24, 9, '#57ab74', 0.5); // front flipper
    ell(p, 0, 0, 52, 34, '#3f8f5f');
    ell(p, -2, -4, 44, 27, '#55b078');
    p.strokeStyle = 'rgba(24,80,48,0.6)';
    p.lineWidth = 2.2;
    for (const [sx, sy, sr] of [[-24, -10, 11], [2, -16, 12], [26, -6, 10], [-8, 8, 11], [18, 12, 8]]) {
      p.beginPath();
      p.arc(sx, sy, sr, 0, Math.PI * 2);
      p.stroke();
    }
    if (alt('turtle-spot')) {
      // a little heart where a plain scute ring was
      p.beginPath();
      p.moveTo(2, 2);
      p.bezierCurveTo(-12, -10, -4, -22, 2, -13);
      p.bezierCurveTo(8, -22, 16, -10, 2, 2);
      p.fillStyle = '#ff5d8f';
      p.fill();
    }
    circle(p, 58, -8, 14, '#57ab74');
    circle(p, 63, -11, 3, '#10222b');
    p.beginPath();
    p.arc(64, -4, 5, 0.2, 1.5);
    p.strokeStyle = '#2c6b44';
    p.lineWidth = 2;
    p.stroke();
    p.restore();
    // clownfish pair + friends
    const bob = Math.sin(t * 2.2) * 3;
    if (alt('clown')) fish(p, 150, 132 + bob, 1.15, 1, '#3a86ff', '#2b5fb3', '#ffffff');
    else fish(p, 150, 132 + bob, 1.15, 1, '#ff8c42', '#e56b1f', '#ffffff');
    fish(p, 104, 168 - bob, 0.85, 1, '#ff8c42', '#e56b1f', '#ffffff');
    fish(p, 196, 104 + bob * 0.6, 0.7, 1, '#ffd23f', '#e0a81e');
    fish(p, 250, 150 - bob, 0.62, -1, '#4cc9f0', '#2b7fb8');
    fish(p, 286, 118 + bob, 0.55, -1, '#4cc9f0', '#2b7fb8');
    fish(p, 84, 96 - bob * 0.5, 0.6, 1, '#f72585', '#b5179e');
    // seahorse by the left weed
    if (!alt('seahorse')) {
      p.save();
      p.translate(62, 238 + Math.sin(t * 1.6) * 3);
      p.strokeStyle = '#f4a261';
      p.lineWidth = 7;
      p.lineCap = 'round';
      p.beginPath();
      p.moveTo(0, -22);
      p.quadraticCurveTo(12, -6, 4, 10);
      p.quadraticCurveTo(-4, 24, 8, 28);
      p.stroke();
      circle(p, 2, -26, 8, '#f4a261');
      poly(p, [[8, -28], [22, -24], [8, -20]], '#e76f51');
      ell(p, -6, -8, 9, 5, 'rgba(255,209,102,0.85)', -0.7);
      circle(p, 4, -28, 2, '#10222b');
      p.restore();
    }
    // sand cast: starfish, crab, clam, bottle
    starfish(p, 96, 366, 24, alt('star') ? '#9b5de5' : '#ff7b54');
    starfish(p, 356, 384, 15, '#f15bb5');
    crab(p, 262, 374, 0.95, '#e4572e', alt('crab-claw'));
    shell(p, 452, 360, 1.15, '#e5989b', alt('pearl'));
    shell(p, 168, 388, 0.7, '#ffb4a2');
    if (alt('bottle')) {
      p.save();
      p.translate(338, 336);
      p.rotate(0.5);
      rr(p, -9, -20, 18, 40, 7, 'rgba(46,160,113,0.85)');
      rr(p, -4, -30, 8, 12, 3, 'rgba(46,160,113,0.9)');
      rr(p, -6, -8, 12, 18, 3, '#f6ead2');
      line(p, -3, -3, 3, -3, '#8a6d3b', 1.6);
      line(p, -3, 2, 3, 2, '#8a6d3b', 1.6);
      p.restore();
    }
    // foreground coral silhouettes framing the bottom corners
    coralBranch(p, 8, 420, 34, -Math.PI / 2 + 0.5, 'rgba(23,90,110,0.85)', 4, mulberry32(3));
    coralBranch(p, 542, 420, 32, -Math.PI / 2 - 0.5, 'rgba(23,90,110,0.85)', 4, mulberry32(4));
    bubbles(p, t, 99, 22);
  },
};
