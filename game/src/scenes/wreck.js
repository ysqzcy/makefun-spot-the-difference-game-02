// Dive 2 — The Sunken Galleon. A pirate wreck colonised by the reef:
// portholes glow, an octopus keeps the treasure, something moves in the rigging.
import {
  PANEL_W, PANEL_H, mulberry32, circle, ell, poly, rr, line, water,
  lightRays, bubbles, seaweed, rock, fish, starfish, shell, crab, anemone,
} from '../paint.js';

export const wreck = {
  id: 'wreck',
  name: 'The Sunken Galleon',
  sub: 'Dead men tell no tales',
  depth: '38 m',
  find: 8,
  time: 165,
  accent: '#ffd23f',
  diffs: [
    { id: 'porthole', x: 180, y: 270, r: 30, label: 'A porthole went dark' },
    { id: 'flag', x: 322, y: 52, r: 32, label: 'The flag changed its mark' },
    { id: 'octopus', x: 448, y: 330, r: 38, label: 'Octopus turned teal' },
    { id: 'chest', x: 120, y: 356, r: 36, label: 'Treasure chest sprang open' },
    { id: 'anchor', x: 66, y: 300, r: 34, label: 'Anchor lost its rope' },
    { id: 'cannon', x: 314, y: 378, r: 34, label: 'Cannonball pile shrank' },
    { id: 'sail', x: 300, y: 186, r: 38, label: 'Sail tear mended itself' },
    { id: 'wheel', x: 452, y: 210, r: 34, label: "Ship's wheel spun round" },
    { id: 'parrot', x: 238, y: 150, r: 30, label: 'A parrot fish moved in' },
    { id: 'lantern', x: 500, y: 96, r: 30, label: 'Stern lantern lit itself' },
  ],
  draw(p, alt, t) {
    water(p, [[0, '#3d8fa8'], [0.5, '#1d5f7a'], [1, '#0e3a52']]);
    lightRays(p, t, 'rgba(210,240,255,0.10)', 4);
    // far wreck ribs silhouette
    p.strokeStyle = 'rgba(10,44,62,0.65)';
    p.lineWidth = 9;
    for (let i = 0; i < 5; i++) {
      p.beginPath();
      p.arc(70 + i * 26, 420, 120 - i * 8, Math.PI * 1.25, Math.PI * 1.72);
      p.stroke();
    }
    // seabed
    const sand = p.createLinearGradient(0, 340, 0, PANEL_H);
    sand.addColorStop(0, '#c9b183');
    sand.addColorStop(1, '#9a7f55');
    p.fillStyle = sand;
    p.beginPath();
    p.moveTo(0, 366);
    p.quadraticCurveTo(200, 346, 380, 360);
    p.quadraticCurveTo(480, 368, PANEL_W, 358);
    p.lineTo(PANEL_W, PANEL_H);
    p.lineTo(0, PANEL_H);
    p.closePath();
    p.fill();
    const rnd = mulberry32(53);
    for (let i = 0; i < 40; i++) {
      ell(p, rnd() * PANEL_W, 360 + rnd() * 48, 2 + rnd() * 5, 1.5 + rnd() * 2,
        'rgba(120,95,60,0.5)');
    }
    rock(p, 520, 386, 110, 56, '#3d5a63', '#2c454e');
    rock(p, 26, 392, 90, 44, '#3d5a63', '#2c454e');
    for (const [x, h] of [[44, 66], [500, 78], [516, 54], [150, 48]]) {
      seaweed(p, x, 388, h, '#1f7a55', t);
    }
    // ---- hull, tilted where she settled
    p.save();
    p.translate(276, 268);
    p.rotate(-0.045);
    const hull = p.createLinearGradient(0, -70, 0, 90);
    hull.addColorStop(0, '#7a4a2b');
    hull.addColorStop(1, '#4a2c17');
    p.beginPath();
    p.moveTo(-216, -58);
    p.quadraticCurveTo(-226, 30, -160, 74);
    p.quadraticCurveTo(0, 104, 168, 72);
    p.quadraticCurveTo(222, 40, 214, -66);
    p.lineTo(150, -52);
    p.quadraticCurveTo(0, -34, -150, -48);
    p.closePath();
    p.fillStyle = hull;
    p.fill();
    // planking
    p.save();
    p.clip();
    p.strokeStyle = 'rgba(30,16,8,0.55)';
    p.lineWidth = 2.4;
    for (let y = -44; y < 96; y += 17) line(p, -230, y, 230, y + 6, 'rgba(30,16,8,0.5)', 2.4);
    // algae wash
    const alg = p.createLinearGradient(0, 10, 0, 100);
    alg.addColorStop(0, 'rgba(46,150,110,0)');
    alg.addColorStop(1, 'rgba(46,150,110,0.5)');
    p.fillStyle = alg;
    p.fillRect(-230, 0, 460, 110);
    p.restore();
    // gold trim + stern castle
    line(p, -212, -50, 212, -58, '#c9973f', 5);
    rr(p, 128, -118, 88, 62, 8, '#6b3f22');
    rr(p, 128, -118, 88, 14, 7, '#8a5a30');
    for (let i = 0; i < 3; i++) {
      rr(p, 140 + i * 26, -96, 17, 24, 4, '#20333d');
      p.strokeStyle = '#c9973f';
      p.lineWidth = 2;
      p.strokeRect(140 + i * 26, -96, 17, 24);
    }
    // portholes: four lit, one is the liar
    const ports = [-168, -96, -24, 48, 118];
    ports.forEach((px, i) => {
      const dark = alt('porthole') && i === 1; // x=210 world
      circle(p, px, 2, 15, '#2c1a0e');
      circle(p, px, 2, 11.5, dark ? '#16242e' : '#ffd98a');
      if (!dark) circle(p, px - 3, -2, 4, 'rgba(255,255,255,0.75)');
      p.beginPath();
      p.arc(px, 2, 15, 0, Math.PI * 2);
      p.strokeStyle = '#c9973f';
      p.lineWidth = 3;
      p.stroke();
    });
    // bowsprit + figurehead
    line(p, -206, -56, -262, -104, '#5d3a1f', 7);
    circle(p, -214, -66, 11, '#c9973f');
    poly(p, [[-224, -58], [-238, -38], [-210, -46]], '#c9973f');
    p.restore();
    // ---- masts, rigging, tattered sail
    line(p, 300, 236, 300, 44, '#5d3a1f', 8);
    line(p, 398, 224, 404, 96, '#5d3a1f', 6);
    line(p, 238, 96, 362, 96, '#5d3a1f', 5);
    line(p, 356, 138, 452, 138, '#5d3a1f', 4.5);
    p.strokeStyle = 'rgba(220,230,235,0.5)';
    p.lineWidth = 1.6;
    for (const [x1, y1, x2, y2] of [[300, 48, 84, 210], [300, 48, 486, 196], [300, 96, 398, 100], [404, 100, 500, 210], [238, 96, 140, 214]]) {
      line(p, x1, y1, x2, y2, 'rgba(220,230,235,0.45)', 1.6);
    }
    // main sail (torn, unless the twin mended it)
    p.beginPath();
    p.moveTo(244, 100);
    p.quadraticCurveTo(300, 118, 356, 100);
    p.quadraticCurveTo(350, 168, 330, 196);
    if (alt('sail')) {
      p.quadraticCurveTo(300, 208, 272, 196);
    } else {
      p.lineTo(314, 178);
      p.lineTo(300, 202);
      p.lineTo(286, 172);
      p.lineTo(272, 196);
    }
    p.quadraticCurveTo(250, 160, 244, 100);
    p.fillStyle = 'rgba(232,220,192,0.92)';
    p.fill();
    p.strokeStyle = 'rgba(140,115,80,0.6)';
    p.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      p.beginPath();
      p.moveTo(244 + i * 28, 104);
      p.quadraticCurveTo(248 + i * 28, 150, 246 + i * 26, 192);
      p.stroke();
    }
    // fore sail scrap
    poly(p, [[360, 142], [448, 142], [436, 196], [404, 178], [388, 200], [368, 184]],
      'rgba(214,198,168,0.85)');
    // flag: skull, or a heart in the twin
    const wave = Math.sin(t * 3) * 3;
    p.beginPath();
    p.moveTo(300, 44);
    p.quadraticCurveTo(322, 38 + wave, 344, 46 + wave);
    p.quadraticCurveTo(322, 56 + wave, 300, 62);
    p.closePath();
    p.fillStyle = '#1c2430';
    p.fill();
    if (alt('flag')) {
      p.beginPath();
      p.moveTo(321, 58);
      p.bezierCurveTo(308, 48, 314, 40, 321, 47);
      p.bezierCurveTo(328, 40, 334, 48, 321, 58);
      p.fillStyle = '#ff5d8f';
      p.fill();
    } else {
      circle(p, 321, 50 + wave * 0.4, 6.5, '#f2ead8');
      circle(p, 318.5, 49 + wave * 0.4, 1.8, '#1c2430');
      circle(p, 323.5, 49 + wave * 0.4, 1.8, '#1c2430');
      line(p, 314, 59 + wave * 0.4, 328, 55 + wave * 0.4, '#f2ead8', 2.4);
      line(p, 314, 55 + wave * 0.4, 328, 59 + wave * 0.4, '#f2ead8', 2.4);
    }
    // ship's wheel on the stern deck
    p.save();
    p.translate(452, 210);
    p.rotate(alt('wheel') ? 0.7 : 0);
    p.beginPath();
    p.arc(0, 0, 21, 0, Math.PI * 2);
    p.strokeStyle = '#8a5a30';
    p.lineWidth = 5;
    p.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(p, Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * 27, Math.sin(a) * 27, '#8a5a30', 4);
      circle(p, Math.cos(a) * 28, Math.sin(a) * 28, 3.4, '#c9973f');
    }
    circle(p, 0, 0, 6, '#c9973f');
    p.restore();
    line(p, 452, 231, 452, 248, '#5d3a1f', 6);
    // stern lantern
    const lit = alt('lantern');
    if (lit) {
      const g = p.createRadialGradient(500, 96, 2, 500, 96, 44);
      g.addColorStop(0, 'rgba(255,225,140,0.85)');
      g.addColorStop(1, 'rgba(255,225,140,0)');
      circle(p, 500, 96, 44, g);
    }
    line(p, 492, 70, 500, 84, '#3a2a18', 3);
    rr(p, 491, 84, 18, 24, 4, lit ? '#ffe9a3' : '#33505e');
    p.strokeStyle = '#c9973f';
    p.lineWidth = 2.4;
    p.strokeRect(491, 84, 18, 24);
    // anchor leaning on the bow
    p.save();
    p.translate(66, 306);
    p.rotate(0.32);
    line(p, 0, -44, 0, 34, '#607d8b', 7);
    line(p, -20, -34, 20, -34, '#607d8b', 6);
    p.beginPath();
    p.arc(0, 6, 30, Math.PI * 0.15, Math.PI * 0.85);
    p.strokeStyle = '#607d8b';
    p.lineWidth = 7;
    p.stroke();
    poly(p, [[-32, 22], [-44, 34], [-24, 36]], '#607d8b');
    poly(p, [[32, 22], [44, 34], [24, 36]], '#607d8b');
    circle(p, 0, -50, 8, 'rgba(0,0,0,0)');
    p.beginPath();
    p.arc(0, -50, 8, 0, Math.PI * 2);
    p.strokeStyle = '#37474f';
    p.lineWidth = 4;
    p.stroke();
    p.restore();
    if (!alt('anchor')) {
      p.beginPath();
      p.moveTo(52, 262);
      p.quadraticCurveTo(30, 300, 44, 344);
      p.quadraticCurveTo(52, 368, 78, 372);
      p.strokeStyle = '#b09a72';
      p.lineWidth = 4;
      p.setLineDash([7, 5]);
      p.stroke();
      p.setLineDash([]);
    }
    // treasure chest
    p.save();
    p.translate(120, 362);
    if (alt('chest')) {
      const g = p.createRadialGradient(0, -16, 2, 0, -16, 52);
      g.addColorStop(0, 'rgba(255,220,110,0.8)');
      g.addColorStop(1, 'rgba(255,220,110,0)');
      circle(p, 0, -16, 52, g);
      p.save();
      p.translate(-30, -14);
      p.rotate(-0.85);
      rr(p, 0, -16, 62, 18, 8, '#6b3f22');
      p.restore();
      ell(p, 0, -14, 30, 10, '#ffd23f');
      for (const [gx, gy] of [[-16, -18], [2, -22], [18, -17], [-6, -14]]) circle(p, gx, gy, 5, '#ffe27a');
    } else {
      p.beginPath();
      p.arc(0, -12, 31, Math.PI, 0);
      p.closePath();
      p.fillStyle = '#6b3f22';
      p.fill();
    }
    rr(p, -32, -14, 64, 30, 5, '#7a4a2b');
    line(p, -32, -2, 32, -2, 'rgba(30,16,8,0.6)', 2.4);
    rr(p, -6, -16, 12, 20, 3, '#c9973f');
    circle(p, 0, -8, 3.4, '#3a2a18');
    p.restore();
    // cannon + balls
    p.save();
    p.translate(330, 360);
    poly(p, [[-34, 8], [30, -6], [34, 4], [-28, 16]], '#263238');
    circle(p, 34, -1, 8, '#263238');
    circle(p, -18, 18, 10, '#5d3a1f');
    circle(p, 14, 18, 10, '#5d3a1f');
    p.restore();
    const balls = alt('cannon') ? 2 : 5;
    const ballPos = [[296, 384], [314, 386], [332, 384], [305, 372], [323, 372]];
    for (let i = 0; i < balls; i++) {
      circle(p, ballPos[i][0], ballPos[i][1], 9, '#37474f');
      circle(p, ballPos[i][0] - 3, ballPos[i][1] - 3, 2.6, 'rgba(255,255,255,0.5)');
    }
    // octopus guarding the stern sand
    const octo = alt('octopus') ? '#2ec4b6' : '#c65d8f';
    p.save();
    p.translate(448, 338);
    p.strokeStyle = octo;
    p.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      const curl = Math.sin(t * 1.7 + i * 1.2) * 5;
      p.beginPath();
      p.moveTo(Math.cos(a) * 16, 12);
      p.quadraticCurveTo(Math.cos(a) * 34, 26, Math.cos(a) * 42 + curl, 38);
      p.lineWidth = 8;
      p.stroke();
      circle(p, Math.cos(a) * 42 + curl, 38, 4.4, octo);
    }
    ell(p, 0, -8, 27, 30, octo);
    ell(p, -8, -22, 12, 9, 'rgba(255,255,255,0.3)', -0.4);
    circle(p, -10, -6, 4.6, '#ffffff');
    circle(p, 10, -6, 4.6, '#ffffff');
    circle(p, -10, -5, 2.4, '#1c2430');
    circle(p, 10, -5, 2.4, '#1c2430');
    p.beginPath();
    p.arc(0, 4, 7, 0.25, Math.PI - 0.25);
    p.strokeStyle = 'rgba(60,20,40,0.7)';
    p.lineWidth = 2.4;
    p.stroke();
    for (const [sx, sy] of [[-16, -26], [14, -30], [4, -36]]) {
      circle(p, sx, sy, 3.4, 'rgba(255,255,255,0.45)');
    }
    p.restore();
    // reef life reclaiming the wreck
    anemone(p, 176, 336, 0.8, '#ff8fab', '#ffd6e0', t);
    starfish(p, 238, 386, 15, '#ff9f45');
    shell(p, 392, 390, 0.75, '#e5989b');
    crab(p, 196, 388, 0.7, '#d64541', false);
    const bob = Math.sin(t * 2) * 3;
    fish(p, 120, 120 + bob, 0.8, 1, '#4cc9f0', '#2b7fb8');
    fish(p, 160, 92 - bob, 0.62, 1, '#ffd23f', '#e0a81e');
    fish(p, 472, 150 + bob, 0.7, -1, '#f72585', '#b5179e');
    if (alt('parrot')) fish(p, 238, 150 + bob, 1.0, 1, '#06d6a0', '#04936e', '#ffd23f');
    bubbles(p, t, 77, 20);
  },
};
