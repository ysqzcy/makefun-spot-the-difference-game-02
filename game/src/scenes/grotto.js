// Dive 5 — The Crystal Grotto. A flooded cave at the end of the line:
// a waterfall, a rowboat, fireflies and a ceiling of amethyst.
import {
  PANEL_W, PANEL_H, mulberry32, circle, ell, poly, rr, line,
  bubbles, rock, crystal, glowDot, fish,
} from '../paint.js';

export const grotto = {
  id: 'grotto',
  name: 'The Crystal Grotto',
  sub: 'Where the river sleeps',
  depth: 'below the hill',
  find: 10,
  time: 195,
  accent: '#7bf1d3',
  diffs: [
    { id: 'waterfall', x: 104, y: 170, r: 38, label: 'Waterfall ran gold' },
    { id: 'boat-lantern', x: 262, y: 272, r: 34, label: 'Boat lantern went out' },
    { id: 'crystal-big', x: 462, y: 330, r: 38, label: 'Great crystal turned teal' },
    { id: 'stalactite', x: 252, y: 88, r: 34, label: 'A stalactite grew longer' },
    { id: 'fireflies', x: 420, y: 130, r: 36, label: 'Fireflies formed a heart' },
    { id: 'koi', x: 196, y: 356, r: 34, label: 'Koi swapped its colours' },
    { id: 'mushrooms', x: 64, y: 330, r: 34, label: 'Mushrooms lit violet' },
    { id: 'moon-hole', x: 372, y: 56, r: 34, label: 'Moon through the roof hole' },
    { id: 'frog', x: 288, y: 368, r: 30, label: 'Frog found a crown' },
    { id: 'reflection', x: 374, y: 344, r: 32, label: 'Reflection lost its sparkle' },
  ],
  draw(p, alt, t) {
    // cave air + far wall
    const air = p.createLinearGradient(0, 0, 0, PANEL_H);
    air.addColorStop(0, '#1d2b4f');
    air.addColorStop(0.62, '#16233f');
    air.addColorStop(1, '#0d1830');
    p.fillStyle = air;
    p.fillRect(0, 0, PANEL_W, PANEL_H);
    // hole in the roof with moonlight (or the moon itself)
    glowDot(p, 372, 52, 90, 'rgba(200,225,255,0.35)');
    ell(p, 372, 44, 58, 24, '#0a1226');
    if (alt('moon-hole')) {
      circle(p, 372, 44, 17, '#f6f1d8');
      circle(p, 365, 39, 4, '#ddd5b8');
      circle(p, 378, 50, 3, '#ddd5b8');
    } else {
      for (const [sx, sy] of [[348, 36], [392, 34], [366, 54], [398, 50]]) {
        circle(p, sx, sy, 1.8, '#eaf4ff');
      }
    }
    // moonbeam
    p.save();
    p.globalCompositeOperation = 'lighter';
    const beam = p.createLinearGradient(0, 40, 0, 330);
    beam.addColorStop(0, 'rgba(190,220,255,0.20)');
    beam.addColorStop(1, 'rgba(190,220,255,0)');
    p.fillStyle = beam;
    poly(p, [[330, 52], [414, 52], [452, 330], [296, 330]]);
    p.restore();
    // cave ceiling + stalactites
    poly(p, [[0, 0], [548, 0], [548, 58], [470, 34], [430, 66], [300, 40], [180, 64], [90, 38], [0, 70]],
      '#101c38');
    const stal = (x, len, w) => {
      poly(p, [[x - w, 30], [x + w, 30], [x, 30 + len]], '#1c2c52');
      poly(p, [[x, 30 + len], [x + w, 30], [x, 30]], '#243763');
      circle(p, x, 34 + len, 2.4, 'rgba(190,225,255,0.8)');
    };
    stal(56, 66, 15);
    stal(150, 44, 11);
    stal(252, alt('stalactite') ? 116 : 56, 15);
    stal(468, 72, 16);
    stal(522, 48, 11);
    // crystal clusters growing from the ceiling
    crystal(p, 196, 66, 40, 9, '#9b5de5', '#c39bf2');
    crystal(p, 214, 60, 28, 7, '#7b4bc4', '#a87fe0');
    crystal(p, 430, 62, 34, 8, '#00c2a8', '#5fe3cf');
    // side walls
    poly(p, [[0, 412], [0, 60], [34, 150], [20, 260], [48, 412]], '#12203f');
    poly(p, [[548, 412], [548, 54], [516, 160], [532, 272], [504, 412]], '#12203f');
    // waterfall from a crack in the left wall
    const fallsGold = alt('waterfall');
    const wf = p.createLinearGradient(0, 70, 0, 320);
    if (fallsGold) {
      wf.addColorStop(0, 'rgba(255,214,110,0.95)');
      wf.addColorStop(1, 'rgba(255,170,60,0.75)');
    } else {
      wf.addColorStop(0, 'rgba(170,225,255,0.95)');
      wf.addColorStop(1, 'rgba(110,190,240,0.7)');
    }
    p.fillStyle = wf;
    p.beginPath();
    p.moveTo(84, 72);
    p.quadraticCurveTo(96, 190, 92, 318);
    p.lineTo(122, 318);
    p.quadraticCurveTo(118, 190, 126, 72);
    p.closePath();
    p.fill();
    // falling streaks
    p.strokeStyle = fallsGold ? 'rgba(255,244,200,0.8)' : 'rgba(255,255,255,0.75)';
    p.lineWidth = 2.2;
    const frnd = mulberry32(29);
    for (let i = 0; i < 9; i++) {
      const x = 90 + frnd() * 30;
      const y = 80 + ((frnd() * 240 + t * 150) % 240);
      line(p, x, y, x, y + 20, p.strokeStyle, 2.2);
    }
    ell(p, 106, 66, 30, 12, '#1c2c52');
    // ---- the underground lake
    const lake = p.createLinearGradient(0, 312, 0, PANEL_H);
    lake.addColorStop(0, '#1d4e6e');
    lake.addColorStop(1, '#0d2c46');
    p.fillStyle = lake;
    p.fillRect(0, 318, PANEL_W, PANEL_H - 318);
    line(p, 0, 318, PANEL_W, 318, 'rgba(190,230,255,0.5)', 2);
    // moonbeam pool + sparkles (the twin loses them)
    ell(p, 374, 344, 84, 16, 'rgba(190,225,255,0.20)');
    if (!alt('reflection')) {
      const srnd = mulberry32(67);
      for (let i = 0; i < 26; i++) {
        const x = 300 + srnd() * 150;
        const y = 326 + srnd() * 44;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + i * 1.9));
        line(p, x - 5 * tw, y, x + 5 * tw, y, `rgba(230,246,255,${0.75 * tw})`, 2);
      }
      // waterfall sparkle path
      for (let i = 0; i < 12; i++) {
        const x = 76 + srnd() * 62;
        const y = 326 + srnd() * 40;
        circle(p, x, y, 1.8, 'rgba(220,245,255,0.7)');
      }
    }
    // foam where the falls land
    for (let i = 0; i < 8; i++) {
      const x = 84 + i * 7 + Math.sin(t * 3 + i * 2) * 2;
      ell(p, x, 322 + (i % 3) * 3, 7, 3.4, 'rgba(240,250,255,0.75)');
    }
    // rocky shore right + crystal garden
    rock(p, 486, 412, 170, 92, '#1a2a4e', '#12203c');
    rock(p, 60, 412, 150, 66, '#1a2a4e', '#12203c');
    const bigCol = alt('crystal-big') ? '#00c2a8' : '#9b5de5';
    const bigLight = alt('crystal-big') ? '#5fe3cf' : '#c39bf2';
    glowDot(p, 462, 330, 58, alt('crystal-big') ? 'rgba(0,220,190,0.35)' : 'rgba(170,110,255,0.35)');
    crystal(p, 462, 372, 84, 17, bigCol, bigLight);
    crystal(p, 432, 376, 52, 12, bigCol, bigLight);
    crystal(p, 492, 378, 58, 13, '#7b4bc4', '#a87fe0');
    crystal(p, 512, 382, 36, 9, '#00c2a8', '#5fe3cf');
    // glowing mushrooms on the left shore
    const mush = alt('mushrooms') ? '#c77dff' : '#5fd3c4';
    if (alt('mushrooms')) glowDot(p, 64, 332, 42, 'rgba(199,125,255,0.4)');
    for (const [x, y, s] of [[44, 344, 1], [66, 352, 1.3], [88, 346, 0.85], [58, 362, 0.7]]) {
      rr(p, x - 3 * s, y, 6 * s, 14 * s, 3 * s, '#e8e3d5');
      p.beginPath();
      p.arc(x, y + 2 * s, 11 * s, Math.PI, 0);
      p.closePath();
      p.fillStyle = mush;
      p.fill();
      circle(p, x - 4 * s, y - 4 * s, 2 * s, 'rgba(255,255,255,0.75)');
      circle(p, x + 4 * s, y - 6 * s, 1.6 * s, 'rgba(255,255,255,0.75)');
    }
    // rowboat with a lantern, moored mid-lake
    const bobY = Math.sin(t * 1.3) * 2.4;
    p.save();
    p.translate(318, 312 + bobY);
    p.rotate(Math.sin(t * 1.3) * 0.02);
    // reflection smear
    ell(p, 0, 34, 62, 8, 'rgba(120,180,230,0.18)');
    poly(p, [[-64, 0], [64, 0], [44, 26], [-42, 26]], '#7a4a2b');
    poly(p, [[-64, 0], [64, 0], [58, 9], [-58, 9]], '#96603a');
    line(p, -58, 14, 52, 14, 'rgba(40,22,10,0.55)', 2.4);
    rr(p, -34, -8, 26, 8, 3, '#a9713f');
    rr(p, 14, -8, 26, 8, 3, '#a9713f');
    // oar shipped over the side
    line(p, 30, -4, 74, 16, '#8a5a30', 4.5);
    ell(p, 78, 18, 9, 4.6, '#a9713f', 0.5);
    // lantern on a stern post
    line(p, -56, 0, -56, -30, '#5d3a1f', 4);
    const lit = !alt('boat-lantern');
    if (lit) glowDot(p, -56, -40, 40, 'rgba(255,205,110,0.75)');
    rr(p, -64, -52, 16, 22, 4, lit ? '#ffe9a3' : '#33505e');
    p.strokeStyle = '#3a2a18';
    p.lineWidth = 2.4;
    p.strokeRect(-64, -52, 16, 22);
    poly(p, [[-66, -52], [-56, -60], [-46, -52]], '#3a2a18');
    // a cat passenger, unimpressed
    p.save();
    p.translate(2, -14);
    ell(p, 0, 6, 13, 10, '#2b3245');
    circle(p, 0, -6, 9, '#2b3245');
    poly(p, [[-8, -12], [-6, -20], [-1, -13]], '#2b3245');
    poly(p, [[8, -12], [6, -20], [1, -13]], '#2b3245');
    circle(p, -3.4, -6, 1.7, '#ffd23f');
    circle(p, 3.4, -6, 1.7, '#ffd23f');
    p.beginPath();
    p.moveTo(12, 10);
    p.quadraticCurveTo(24, 4, 22, -8 + Math.sin(t * 2) * 2);
    p.strokeStyle = '#2b3245';
    p.lineWidth = 4.4;
    p.lineCap = 'round';
    p.stroke();
    p.restore();
    p.restore();
    // koi under the surface
    const koiBody = alt('koi') ? '#f6f1e8' : '#ff8c42';
    const koiPatch = alt('koi') ? '#ff8c42' : '#f6f1e8';
    p.save();
    p.translate(196, 360 + Math.sin(t * 1.6) * 2);
    p.globalAlpha = 0.92;
    ell(p, 0, 0, 30, 11, koiBody);
    poly(p, [[-28, 0], [-46, -12], [-42, 0], [-46, 12]], koiPatch);
    ell(p, 8, -3, 12, 7, koiPatch);
    ell(p, -12, 4, 9, 5.4, koiPatch);
    circle(p, 22, -3, 2.6, '#10222b');
    p.restore();
    fish(p, 120, 386, 0.55, 1, 'rgba(140,200,240,0.8)', 'rgba(90,150,200,0.8)');
    // frog on a lily pad, crowned in the twin
    ell(p, 288, 384, 30, 9, '#2e9e6b');
    poly(p, [[288, 384], [314, 378], [316, 388]], '#1d4e6e');
    circle(p, 268, 380, 3.4, '#ff8fab');
    p.save();
    p.translate(288, 370);
    ell(p, 0, 6, 15, 10, '#57cc7a');
    circle(p, -7, -4, 5.4, '#57cc7a');
    circle(p, 7, -4, 5.4, '#57cc7a');
    circle(p, -7, -5, 2.8, '#ffffff');
    circle(p, 7, -5, 2.8, '#ffffff');
    circle(p, -7, -5, 1.5, '#10222b');
    circle(p, 7, -5, 1.5, '#10222b');
    p.beginPath();
    p.arc(0, 6, 7, 0.3, Math.PI - 0.3);
    p.strokeStyle = '#2c7a44';
    p.lineWidth = 2.2;
    p.stroke();
    if (alt('frog')) {
      poly(p, [[-10, -12], [-10, -22], [-4, -15], [0, -24], [4, -15], [10, -22], [10, -12]], '#ffd23f');
      circle(p, 0, -16, 2.2, '#f72585');
    }
    p.restore();
    // fireflies: a drifting cloud, or a heart in the twin
    const frnd2 = mulberry32(71);
    for (let i = 0; i < 16; i++) {
      let x;
      let y;
      if (alt('fireflies')) {
        const a = (i / 16) * Math.PI * 2;
        // heart curve
        x = 420 + 16 * Math.pow(Math.sin(a), 3) * 1.9;
        y = 128 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 1.9;
      } else {
        x = 380 + frnd2() * 110 + Math.sin(t * 1.2 + i * 2.1) * 9;
        y = 92 + frnd2() * 84 + Math.cos(t * 1.5 + i * 1.6) * 7;
      }
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + i * 1.7));
      glowDot(p, x, y, 11, `rgba(255,240,160,${0.55 * tw})`);
      circle(p, x, y, 2.3, `rgba(255,250,205,${tw})`);
    }
    // a few more fireflies near the falls (both panels)
    for (let i = 0; i < 6; i++) {
      const x = 150 + frnd2() * 90 + Math.sin(t + i * 2.4) * 8;
      const y = 130 + frnd2() * 110 + Math.cos(t * 1.3 + i) * 6;
      glowDot(p, x, y, 9, 'rgba(190,255,210,0.4)');
      circle(p, x, y, 1.9, 'rgba(230,255,240,0.9)');
    }
    bubbles(p, t, 97, 8, 'rgba(200,240,255,');
  },
};
