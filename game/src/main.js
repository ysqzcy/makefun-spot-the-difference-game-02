// Twin Tides — a spot-the-difference dive in five scenes.
// Two near-identical pictures side by side; the twin has quietly changed
// a handful of things. Click either panel where they disagree before the
// dive light runs out. Everything is painted in code: no image files,
// no network, one canvas.
import { SCENES } from './scenes/index.js';
import { PANEL_W, PANEL_H, mulberry32, circle, rr, line } from './paint.js';
import { SoundBank } from './audio.js';

const W = 1280;
const H = 720;
const PANELS = [
  { x: 30, y: 118 },
  { x: 702, y: 118 },
];
const FONT = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, -apple-system, sans-serif';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new SoundBank();

// Offscreen panel renders: the lens magnifies from these, markers draw over.
const panelCanvas = [0, 1].map(() => {
  const c = document.createElement('canvas');
  c.width = PANEL_W;
  c.height = PANEL_H;
  return c;
});

const params = new URLSearchParams(location.search);
const today = new Date();
const dailySeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
const SEED = Number(params.get('seed')) || dailySeed;

const game = {
  screen: 'menu', // menu | play | complete | timeout | results
  paused: false,
  level: 0,
  scene: SCENES[0],
  diffs: [], // active differences, with found flags and find order
  score: 0,
  scoreAtLevelStart: 0,
  levelScore: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  timeTotal: 0,
  stars: [0, 0, 0, 0, 0],
  message: '',
  messageUntil: 0,
  hintId: null,
  hintUntil: 0,
  wrongMark: null, // {panel, x, y, until}
  shakeUntil: 0,
  clearingAt: 0, // timestamp when the complete card appears
  lastFindAt: 0,
  mouse: { x: -100, y: -100, panel: -1, lx: 0, ly: 0 },
  reticle: { panel: 1, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lens: false,
  particles: [],
  popups: [],
  buttons: [],
  startedAt: 0,
  totalFound: 0,
};

let best = { score: 0, stars: [0, 0, 0, 0, 0] };
try {
  const saved = JSON.parse(localStorage.getItem('twintides-best') || 'null');
  if (saved && typeof saved.score === 'number') best = saved;
} catch { /* fresh diver */ }

function saveBest() {
  try { localStorage.setItem('twintides-best', JSON.stringify(best)); } catch { /* ignore */ }
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

/** Pick this dive's differences from the pool of ten, seeded by the day. */
function pickDiffs(scene, levelIdx) {
  const rnd = mulberry32(SEED * 31 + levelIdx * 1013 + 7);
  const pool = scene.diffs.map((d) => ({ ...d, found: false, order: 0 }));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, scene.find);
}

function startLevel(levelIdx, keepScore) {
  game.level = levelIdx;
  game.scene = SCENES[levelIdx];
  game.diffs = pickDiffs(game.scene, levelIdx);
  if (!keepScore) {
    game.score = 0;
    game.stars = [0, 0, 0, 0, 0];
    game.totalFound = 0;
    game.bestStreak = 0;
  }
  game.scoreAtLevelStart = game.score;
  game.levelScore = 0;
  game.streak = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.timeTotal = game.scene.time;
  game.timeLeft = game.scene.time;
  game.screen = 'play';
  game.paused = false;
  game.hintId = null;
  game.wrongMark = null;
  game.clearingAt = 0;
  game.particles = [];
  game.popups = [];
  game.message = `${game.scene.name} — find ${game.scene.find} differences`;
  game.messageUntil = performance.now() + 4200;
  announce(game.message);
  sound.splash();
}

function remaining() {
  return game.diffs.filter((d) => !d.found).length;
}

function burst(panel, x, y, color) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 34 + Math.random() * 78;
    game.particles.push({
      panel, x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 42,
      r: 1.6 + Math.random() * 3.4,
      born: performance.now(),
      life: 750 + Math.random() * 550,
      color,
    });
  }
}

function popup(panel, x, y, text, color) {
  game.popups.push({ panel, x, y, text, color, born: performance.now() });
}

function guess(panel, lx, ly) {
  if (game.screen !== 'play' || game.paused || game.clearingAt) return;
  sound.unlock();
  const now = performance.now();
  // nearest unfound difference within reach
  let hit = null;
  let hitDist = Infinity;
  for (const d of game.diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - lx, d.y - ly);
    if (dist <= d.r + 16 && dist < hitDist) { hit = d; hitDist = dist; }
  }
  if (!hit) {
    // clicking an already-found ring is free; anything else costs
    const already = game.diffs.some((d) => d.found && Math.hypot(d.x - lx, d.y - ly) <= d.r + 10);
    if (already) return;
    game.mistakes += 1;
    game.streak = 0;
    game.score = Math.max(0, game.score - 50);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongMark = { panel, x: lx, y: ly, until: now + 750 };
    game.shakeUntil = now + 320;
    game.message = 'Nothing changed there — −50 and −5 seconds';
    game.messageUntil = now + 2400;
    popup(panel, lx, ly - 18, '−50', '#ff7b7b');
    sound.wrong();
    announce(game.message);
    if (game.timeLeft <= 0) timeOut();
    return;
  }
  hit.found = true;
  hit.order = game.diffs.filter((d) => d.found).length;
  game.totalFound += 1;
  const gained = 100 + game.streak * 25;
  game.score += gained;
  game.levelScore += gained;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.lastFindAt = now;
  game.message = hit.label;
  game.messageUntil = now + 3400;
  if (game.hintId === hit.id) game.hintId = null;
  burst(panel, hit.x, hit.y, game.scene.accent);
  burst(1 - panel, hit.x, hit.y, '#7bf1d3');
  popup(panel, hit.x, hit.y - hit.r - 8, `+${gained}`, '#ffe9a3');
  sound.find(game.streak - 1);
  announce(`${hit.label}. ${remaining()} still hidden.`);
  if (remaining() === 0) {
    const bonus = Math.round(game.timeLeft) * 2;
    game.score += bonus;
    game.levelScore += bonus;
    game.clearingAt = now + 1100;
    game.message = `Dive complete — time bonus +${bonus}`;
    game.messageUntil = now + 4000;
  }
}

function useHint() {
  if (game.screen !== 'play' || game.paused || game.clearingAt) return;
  sound.unlock();
  if (game.hintsLeft <= 0) {
    game.message = 'No hints left on this dive';
    game.messageUntil = performance.now() + 2200;
    return;
  }
  const hidden = game.diffs.filter((d) => !d.found);
  if (!hidden.length) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 40);
  game.hintId = pick.id;
  game.hintUntil = performance.now() + 2800;
  game.message = 'Something glimmers… (−40)';
  game.messageUntil = performance.now() + 2400;
  sound.hint();
}

function starsFor() {
  const faults = game.mistakes + game.hintsUsed;
  if (faults <= 1) return 3;
  if (faults <= 4) return 2;
  return 1;
}

function finishLevel() {
  const stars = starsFor();
  game.stars[game.level] = Math.max(game.stars[game.level], stars);
  best.stars[game.level] = Math.max(best.stars[game.level] || 0, stars);
  saveBest();
  game.screen = game.level === SCENES.length - 1 ? 'results' : 'complete';
  if (game.screen === 'results') {
    if (game.score > best.score) { best.score = game.score; saveBest(); }
    for (let i = 0; i < 90; i++) {
      game.particles.push({
        panel: -1,
        x: Math.random() * W,
        y: H + Math.random() * 60,
        vx: (Math.random() - 0.5) * 30,
        vy: -(60 + Math.random() * 130),
        r: 2 + Math.random() * 5,
        born: performance.now(),
        life: 2600 + Math.random() * 1600,
        color: ['#7bf1d3', '#ffd23f', '#ff8fab', '#4cc9f0'][i % 4],
      });
    }
  }
  sound.fanfare(stars);
  announce(game.screen === 'results' ? 'All five dives complete.' : `${game.scene.name} complete.`);
}

function timeOut() {
  game.screen = 'timeout';
  sound.wrong();
  announce('The dive light ran out.');
}

// ---------------------------------------------------------------- drawing

function panelAt(mx, my) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (mx >= p.x && mx < p.x + PANEL_W && my >= p.y && my < p.y + PANEL_H) {
      return { panel: i, lx: mx - p.x, ly: my - p.y };
    }
  }
  return null;
}

function renderPanels(t) {
  for (let i = 0; i < 2; i++) {
    const p = panelCanvas[i].getContext('2d');
    const active = new Set(game.diffs.map((d) => d.id));
    const alt = (id) => i === 1 && active.has(id);
    game.scene.draw(p, alt, t);
  }
}

function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d2f47');
  g.addColorStop(0.55, '#092238');
  g.addColorStop(1, '#051626');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const bgRnd = mulberry32(1234);
  for (let i = 0; i < 42; i++) {
    const bx = bgRnd() * W;
    const speed = 10 + bgRnd() * 22;
    const r = 1.4 + bgRnd() * 3.6;
    const y = H - ((bgRnd() * H + t * speed) % (H + 20)) + 10;
    ctx.beginPath();
    ctx.arc(bx + Math.sin(t * 1.4 + i * 2.1) * 3, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(150,215,245,0.32)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

function text(str, x, y, { size = 16, color = '#eaf6fb', font = SANS, weight = 400, align = 'left', spacing = 0 } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function addButton(id, x, y, w, h, label, action, { primary = false, small = false } = {}) {
  game.buttons.push({ id, x, y, w, h, action });
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = hover ? 16 : 8;
  ctx.shadowOffsetY = 3;
  rr(ctx, x, y, w, h, h / 2, primary
    ? (hover ? '#ffc65c' : '#ffb454')
    : (hover ? 'rgba(64,130,165,0.95)' : 'rgba(24,68,94,0.92)'));
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.strokeStyle = primary ? 'rgba(255,240,200,0.8)' : 'rgba(140,210,240,0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, {
    size: small ? 13.5 : 16,
    color: primary ? '#3a2405' : '#eaf6fb',
    weight: 700,
    align: 'center',
  });
}

function drawHeader(now) {
  // logo: two overlapping moons, the twins
  circle(ctx, 52, 46, 17, '#2ec4b6');
  ctx.globalAlpha = 0.88;
  circle(ctx, 72, 46, 17, '#ffd23f');
  ctx.globalAlpha = 1;
  text('TWIN TIDES', 102, 38, { size: 27, font: FONT, weight: 700, color: '#fdf6e3', spacing: 2 });
  text('a spot-the-difference dive', 103, 64, { size: 13.5, color: '#9fd3e8', font: FONT });
  // centre: current dive
  if (game.screen !== 'menu') {
    text(`DIVE ${game.level + 1} OF 5 · ${game.scene.depth.toUpperCase()}`, W / 2, 30,
      { size: 12.5, color: '#8fc7de', weight: 700, align: 'center', spacing: 2.4 });
    text(game.scene.name, W / 2, 58, { size: 27, font: FONT, weight: 700, color: '#fdf6e3', align: 'center' });
    text(game.scene.sub, W / 2, 84, { size: 13.5, color: '#9fd3e8', font: FONT, align: 'center' });
  }
  // right: score + clock
  text('SCORE', 1032, 28, { size: 11.5, color: '#8fc7de', weight: 700, align: 'right', spacing: 2 });
  text(String(game.score), 1032, 54, { size: 27, weight: 800, color: '#ffe9a3', align: 'right' });
  if (game.streak >= 2) {
    text(`streak ×${game.streak}`, 1032, 80, { size: 13, color: '#ffb454', weight: 700, align: 'right' });
  }
  const secs = Math.max(0, Math.ceil(game.timeLeft));
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  const low = game.screen === 'play' && game.timeLeft < 30;
  const pulse = low && Math.sin(now / 160) > 0;
  text('DIVE LIGHT', 1244, 28, { size: 11.5, color: '#8fc7de', weight: 700, align: 'right', spacing: 2 });
  text(`${mm}:${ss}`, 1244, 54, {
    size: 27, weight: 800, align: 'right',
    color: low ? (pulse ? '#ff6b6b' : '#ffb3b3') : '#eaf6fb',
  });
  // time bar
  const frac = game.timeTotal ? Math.max(0, game.timeLeft / game.timeTotal) : 0;
  rr(ctx, 1092, 74, 152, 7, 3.5, 'rgba(255,255,255,0.14)');
  if (frac > 0) rr(ctx, 1092, 74, 152 * frac, 7, 3.5, low ? '#ff6b6b' : '#2ec4b6');
}

function drawPanels(now, t) {
  const shake = now < game.shakeUntil ? Math.sin(now / 18) * 3.2 : 0;
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    const sx = p.x + (game.wrongMark && game.wrongMark.panel === i ? shake : 0);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    rr(ctx, sx, p.y, PANEL_W, PANEL_H, 18, '#000');
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, p.y, PANEL_W, PANEL_H, 18);
    ctx.clip();
    ctx.drawImage(panelCanvas[i], sx, p.y);
    drawMarkers(i, sx, p.y, now);
    if (game.lens) drawLens(i, sx, p.y);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(sx, p.y, PANEL_W, PANEL_H, 18);
    ctx.strokeStyle = i === 0 ? 'rgba(46,196,182,0.65)' : 'rgba(255,210,63,0.65)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // panel tag
    const tag = i === 0 ? 'ORIGINAL' : 'THE TWIN';
    ctx.font = `700 12px ${SANS}`;
    const tw = ctx.measureText(tag).width + 26;
    rr(ctx, sx + 14, p.y + 14, tw, 26, 13, 'rgba(4,24,38,0.72)');
    circle(ctx, sx + 28, p.y + 27, 5, i === 0 ? '#2ec4b6' : '#ffd23f');
    text(tag, sx + 40, p.y + 28, { size: 12, weight: 700, color: '#eaf6fb', spacing: 1.6 });
  }
}

function drawMarkers(panel, ox, oy, now) {
  // hover ghost: where you point on one panel, a ghost ring mirrors it
  if (game.screen === 'play' && !game.paused && game.mouse.panel >= 0 && !game.lens) {
    const ghost = game.mouse.panel === panel;
    ctx.beginPath();
    ctx.arc(ox + game.mouse.lx, oy + game.mouse.ly, ghost ? 17 : 13, 0, Math.PI * 2);
    ctx.strokeStyle = ghost ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash(ghost ? [] : [5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, ox + game.mouse.lx, oy + game.mouse.ly, 2.2, 'rgba(255,255,255,0.9)');
  }
  // keyboard reticle
  if (game.reticle.visible && game.reticle.panel === panel && game.screen === 'play') {
    const { x, y } = game.reticle;
    ctx.beginPath();
    ctx.arc(ox + x, oy + y, 20, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    line(ctx, ox + x - 28, oy + y, ox + x - 12, oy + y, '#ffd23f', 2.4);
    line(ctx, ox + x + 12, oy + y, ox + x + 28, oy + y, '#ffd23f', 2.4);
    line(ctx, ox + x, oy + y - 28, ox + x, oy + y - 12, '#ffd23f', 2.4);
    line(ctx, ox + x, oy + y + 12, ox + x, oy + y + 28, '#ffd23f', 2.4);
  }
  // hint glimmer
  if (game.hintId && now < game.hintUntil) {
    const d = game.diffs.find((dd) => dd.id === game.hintId);
    if (d && !d.found) {
      const phase = (now % 900) / 900;
      for (let k = 0; k < 2; k++) {
        const ph = (phase + k * 0.5) % 1;
        ctx.beginPath();
        ctx.arc(ox + d.x, oy + d.y, 14 + ph * 52, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,233,163,${0.85 * (1 - ph)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      circle(ctx, ox + d.x, oy + d.y, 4, 'rgba(255,233,163,0.95)');
    }
  }
  // found rings, numbered, on both panels
  for (const d of game.diffs) {
    if (!d.found) continue;
    const recent = now - game.lastFindAt < 900 && d.order === game.diffs.filter((x) => x.found).length;
    const r = d.r + (recent ? Math.sin((now - game.lastFindAt) / 90) * 3.4 : 0);
    ctx.beginPath();
    ctx.arc(ox + d.x, oy + d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(6,40,40,0.55)';
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ox + d.x, oy + d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#2effc4';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    // number badge at the ring's shoulder
    const bx = ox + d.x + r * 0.72;
    const by = oy + d.y - r * 0.72;
    circle(ctx, bx, by, 12.5, '#0a3d34');
    ctx.beginPath();
    ctx.arc(bx, by, 12.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#2effc4';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(String(d.order), bx, by + 1, { size: 13.5, weight: 800, color: '#d8fff2', align: 'center' });
  }
  // wrong-click cross
  if (game.wrongMark && game.wrongMark.panel === panel && now < game.wrongMark.until) {
    const { x, y } = game.wrongMark;
    const a = Math.min(1, (game.wrongMark.until - now) / 300);
    ctx.strokeStyle = `rgba(255,90,90,${a})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    line(ctx, ox + x - 13, oy + y - 13, ox + x + 13, oy + y + 13, ctx.strokeStyle, 5);
    line(ctx, ox + x + 13, oy + y - 13, ox + x - 13, oy + y + 13, ctx.strokeStyle, 5);
  }
  // particles + popups for this panel
  for (const pt of game.particles) {
    if (pt.panel !== panel) continue;
    const age = (now - pt.born) / 1000;
    const x = ox + pt.x + pt.vx * age;
    const y = oy + pt.y + pt.vy * age + 60 * age * age;
    const a = Math.max(0, 1 - (now - pt.born) / pt.life);
    ctx.globalAlpha = a;
    circle(ctx, x, y, pt.r, pt.color);
    ctx.globalAlpha = 1;
  }
  for (const pp of game.popups) {
    if (pp.panel !== panel) continue;
    const age = (now - pp.born) / 1000;
    const a = Math.max(0, 1 - age / 1.15);
    ctx.globalAlpha = a;
    text(pp.text, ox + pp.x, oy + pp.y - age * 44, { size: 21, weight: 800, color: pp.color, align: 'center' });
    ctx.globalAlpha = 1;
  }
}

function drawLens(panel, ox, oy) {
  const focus = game.reticle.visible && game.reticle.panel === panel
    ? game.reticle
    : (game.mouse.panel === panel ? { x: game.mouse.lx, y: game.mouse.ly } : null);
  if (!focus) return;
  const R = 82;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ox + focus.x, oy + focus.y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    panelCanvas[panel],
    focus.x - R / zoom, focus.y - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
    ox + focus.x - R, oy + focus.y - R, 2 * R, 2 * R,
  );
  ctx.restore();
  ctx.beginPath();
  ctx.arc(ox + focus.x, oy + focus.y, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  circle(ctx, ox + focus.x, oy + focus.y, 2.6, '#ffd23f');
  rr(ctx, ox + focus.x - 26, oy + focus.y + R - 12, 52, 22, 11, 'rgba(4,24,38,0.85)');
  text('1.9×', ox + focus.x, oy + focus.y + R, { size: 13, weight: 800, color: '#ffd23f', align: 'center' });
}

function drawCentreColumn(now) {
  const cx = W / 2;
  const left = remaining();
  // counter medallion
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  circle(ctx, cx, 208, 52, 'rgba(8,44,66,0.95)');
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, 208, 52, 0, Math.PI * 2);
  ctx.strokeStyle = game.scene.accent;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // progress arc
  const total = game.diffs.length || 1;
  const doneFrac = (total - left) / total;
  ctx.beginPath();
  ctx.arc(cx, 208, 45, -Math.PI / 2, -Math.PI / 2 + doneFrac * Math.PI * 2);
  ctx.strokeStyle = '#2effc4';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  text(String(left), cx, 200, { size: 44, weight: 800, color: '#fdf6e3', align: 'center', font: FONT });
  text(left === 1 ? 'still hidden' : 'still hidden', cx, 232, { size: 12, color: '#9fd3e8', align: 'center' });
  text(`${total - left} of ${total} found`, cx, 282, { size: 13.5, color: '#cfeaf5', weight: 700, align: 'center' });
  // progress dots
  const dotY = 306;
  const span = Math.min(96, total * 15);
  game.diffs.forEach((d, i) => {
    const x = cx - span / 2 + (total === 1 ? span / 2 : (i / (total - 1)) * span);
    circle(ctx, x, dotY, d.found ? 5.4 : 4.2, d.found ? '#2effc4' : 'rgba(255,255,255,0.28)');
  });
  addButton('hint', cx - 52, 336, 104, 40, `Hint · ${game.hintsLeft}`, useHint);
  addButton('lens', cx - 52, 388, 104, 40, game.lens ? 'Lens on' : 'Lens · Z', () => { game.lens = !game.lens; sound.click(); });
  addButton('pause', cx - 52, 440, 104, 40, game.paused ? 'Resume' : 'Pause', () => {
    game.paused = !game.paused;
    sound.click();
  });
  addButton('menu', cx - 52, 492, 104, 36, 'Menu', () => { game.screen = 'menu'; sound.click(); }, { small: true });
}

function drawBottom(now) {
  // message line
  if (now < game.messageUntil && game.message) {
    text(game.message, W / 2, 556, { size: 19, font: FONT, weight: 700, color: '#ffe9a3', align: 'center' });
  } else {
    text('Click either picture where the twins disagree', W / 2, 556,
      { size: 16, color: '#8fc7de', font: FONT, align: 'center' });
  }
  // checklist chips: what you have found, named
  const found = game.diffs.filter((d) => d.found).sort((a, b) => a.order - b.order);
  const chips = found.map((d) => ({ label: `${d.order} · ${d.label}`, done: true }));
  const left = remaining();
  if (left > 0) chips.push({ label: `…and ${left} more hiding`, done: false });
  ctx.font = `600 13.5px ${SANS}`;
  const widths = chips.map((c) => ctx.measureText(c.label).width + 30);
  const totalW = widths.reduce((a, b) => a + b, 0) + (chips.length - 1) * 8;
  let x = Math.max(24, (W - totalW) / 2);
  const y = 586;
  if (totalW <= W - 48) {
    chips.forEach((chip, i) => {
      rr(ctx, x, y, widths[i], 30, 15, chip.done ? 'rgba(14,80,66,0.9)' : 'rgba(20,52,74,0.85)');
      ctx.beginPath();
      ctx.roundRect(x, y, widths[i], 30, 15);
      ctx.strokeStyle = chip.done ? 'rgba(46,255,196,0.55)' : 'rgba(140,210,240,0.35)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      text(chip.label, x + widths[i] / 2, y + 16, {
        size: 13.5, weight: 600, align: 'center',
        color: chip.done ? '#d8fff2' : '#9fd3e8',
      });
      x += widths[i] + 8;
    });
  } else {
    // too many to fit: two centred rows
    const mid = Math.ceil(chips.length / 2);
    [chips.slice(0, mid), chips.slice(mid)].forEach((row, r) => {
      const rowW = row.map((c) => ctx.measureText(c.label).width + 30);
      let rx = (W - (rowW.reduce((a, b) => a + b, 0) + (row.length - 1) * 8)) / 2;
      row.forEach((chip, i) => {
        rr(ctx, rx, y + r * 38 - 14, rowW[i], 30, 15, chip.done ? 'rgba(14,80,66,0.9)' : 'rgba(20,52,74,0.85)');
        text(chip.label, rx + rowW[i] / 2, y + r * 38 + 2, {
          size: 13.5, weight: 600, align: 'center',
          color: chip.done ? '#d8fff2' : '#9fd3e8',
        });
        rx += rowW[i] + 8;
      });
    });
  }
  text('Arrows / WASD move · Tab switch picture · Enter guess · H hint · Z lens · R restart · M mute · Esc pause',
    W / 2, 690, { size: 13, color: '#6fa8c2', align: 'center' });
}

function starRow(cx, y, stars, size = 26) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2 + 12);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 === 0 ? size : size * 0.47;
      const a = (k / 10) * Math.PI * 2;
      if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = i < stars ? '#ffd23f' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (i < stars) {
      ctx.strokeStyle = 'rgba(255,244,200,0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(3,16,28,0.62)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  rr(ctx, x, y, w, h, 24, 'rgba(9,42,64,0.97)');
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.strokeStyle = 'rgba(140,210,240,0.5)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  return { x, y };
}

function drawComplete() {
  const { y } = overlayCard(560, 420);
  const cx = W / 2;
  text(`${game.scene.name} — complete`, cx, y + 52, { size: 29, font: FONT, weight: 700, color: '#fdf6e3', align: 'center' });
  starRow(cx, y + 112, starsFor(), 27);
  const rows = [
    ['Differences found', `${game.diffs.length} of ${game.diffs.length}`],
    ['Dive light left', `${Math.ceil(game.timeLeft)}s  (+${Math.round(game.timeLeft) * 2})`],
    ['Mistakes · hints', `${game.mistakes} · ${game.hintsUsed}`],
    ['Dive score', String(game.levelScore)],
    ['Total score', String(game.score)],
  ];
  rows.forEach(([k, v], i) => {
    text(k, cx - 190, y + 168 + i * 30, { size: 15.5, color: '#9fd3e8' });
    text(v, cx + 190, y + 168 + i * 30, { size: 15.5, weight: 700, color: '#eaf6fb', align: 'right' });
  });
  addButton('next', cx - 196, y + 336, 188, 48, `Next dive →`, () => startLevel(game.level + 1, true), { primary: true });
  addButton('replay', cx + 8, y + 336, 188, 48, 'Replay dive', () => {
    game.score = game.scoreAtLevelStart;
    startLevel(game.level, true);
  });
}

function drawTimeout() {
  const { y } = overlayCard(520, 330);
  const cx = W / 2;
  text('The dive light ran out', cx, y + 58, { size: 29, font: FONT, weight: 700, color: '#fdf6e3', align: 'center' });
  text(`${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${game.scene.name}.`,
    cx, y + 102, { size: 16.5, color: '#cfeaf5', align: 'center' });
  text('Wrong clicks cost 5 seconds — hunt with the ghost ring,', cx, y + 140, { size: 14.5, color: '#9fd3e8', align: 'center' });
  text('and spend a hint before the light gets low.', cx, y + 164, { size: 14.5, color: '#9fd3e8', align: 'center' });
  addButton('retry', cx - 196, y + 216, 188, 48, 'Dive again', () => {
    game.score = game.scoreAtLevelStart;
    startLevel(game.level, true);
  }, { primary: true });
  addButton('menu2', cx + 8, y + 216, 188, 48, 'Menu', () => { game.screen = 'menu'; });
}

function drawResults(now) {
  const { y } = overlayCard(620, 500);
  const cx = W / 2;
  text('The whole atlas, dived', cx, y + 50, { size: 31, font: FONT, weight: 700, color: '#fdf6e3', align: 'center' });
  text('Five scenes, every twin caught out', cx, y + 84, { size: 15, color: '#9fd3e8', font: FONT, align: 'center' });
  SCENES.forEach((scene, i) => {
    const ry = y + 128 + i * 44;
    text(`${i + 1}. ${scene.name}`, cx - 240, ry, { size: 16.5, color: '#eaf6fb', font: FONT });
    text(scene.depth, cx + 60, ry, { size: 13.5, color: '#8fc7de', align: 'right' });
    // mini stars
    for (let s = 0; s < 3; s++) {
      const sx = cx + 108 + s * 34;
      ctx.save();
      ctx.translate(sx, ry);
      ctx.rotate(-Math.PI / 2);
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const rad = k % 2 === 0 ? 13 : 6.2;
        const a = (k / 10) * Math.PI * 2;
        if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = s < game.stars[i] ? '#ffd23f' : 'rgba(255,255,255,0.16)';
      ctx.fill();
      ctx.restore();
    }
  });
  const totalStars = game.stars.reduce((a, b) => a + b, 0);
  text(`Final score  ${game.score}`, cx, y + 372, { size: 26, weight: 800, color: '#ffe9a3', align: 'center' });
  text(`${totalStars} of 15 stars · best streak ×${game.bestStreak} · best score ${best.score}`,
    cx, y + 404, { size: 14.5, color: '#9fd3e8', align: 'center' });
  addButton('again', cx - 196, y + 430, 188, 48, 'Dive again', () => startLevel(0, false), { primary: true });
  addButton('menu3', cx + 8, y + 430, 188, 48, 'Menu', () => { game.screen = 'menu'; });
  // celebratory bubbles over everything
  for (const pt of game.particles) {
    if (pt.panel !== -1) continue;
    const age = (now - pt.born) / 1000;
    const a = Math.max(0, 1 - (now - pt.born) / pt.life);
    ctx.globalAlpha = a * 0.85;
    circle(ctx, pt.x + pt.vx * age, pt.y + pt.vy * age, pt.r, pt.color);
    ctx.globalAlpha = 1;
  }
}

const menuThumbs = [];

function drawMenu(t) {
  const cx = W / 2;
  circle(ctx, cx - 30, 92, 26, '#2ec4b6');
  ctx.globalAlpha = 0.88;
  circle(ctx, cx + 2, 92, 26, '#ffd23f');
  ctx.globalAlpha = 1;
  text('TWIN TIDES', cx, 158, { size: 58, font: FONT, weight: 700, color: '#fdf6e3', align: 'center', spacing: 4 });
  text('Two pictures, almost twins. Five dives down, small things have quietly changed —',
    cx, 198, { size: 16.5, color: '#cfeaf5', font: FONT, align: 'center' });
  text('a clownfish turned blue, a lure went dark, a frog found a crown. Catch them all.',
    cx, 222, { size: 16.5, color: '#cfeaf5', font: FONT, align: 'center' });
  // dive cards with live mini renders
  const cardW = 228;
  const gap = 16;
  const startX = cx - (cardW * 5 + gap * 4) / 2;
  SCENES.forEach((scene, i) => {
    const x = startX + i * (cardW + gap);
    const y = 258;
    game.buttons.push({ id: `dive-${i}`, x, y, w: cardW, h: 238, action: () => startLevel(i, false) });
    const hover = game.mouse.x >= x && game.mouse.x <= x + cardW && game.mouse.y >= y && game.mouse.y <= y + 238;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = hover ? 24 : 12;
    ctx.shadowOffsetY = hover ? 10 : 5;
    rr(ctx, x, y + (hover ? -4 : 0), cardW, 238, 18, 'rgba(9,42,64,0.95)');
    ctx.restore();
    // thumbnail: the scene painted once, small
    if (!menuThumbs[i]) {
      const thumb = document.createElement('canvas');
      thumb.width = PANEL_W;
      thumb.height = PANEL_H;
      scene.draw(thumb.getContext('2d'), () => false, 8);
      menuThumbs[i] = thumb;
    }
    const thumb = menuThumbs[i];
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 10, y + 10 + (hover ? -4 : 0), cardW - 20, 150, 12);
    ctx.clip();
    ctx.drawImage(thumb, x + 10, y + 10 + (hover ? -4 : 0), cardW - 20, 150);
    ctx.restore();
    const ty = y + (hover ? -4 : 0);
    text(`${i + 1} · ${scene.depth}`, x + 16, ty + 182, { size: 12, weight: 700, color: scene.accent, spacing: 1.4 });
    text(scene.name, x + 16, ty + 204, { size: 16.5, font: FONT, weight: 700, color: '#fdf6e3' });
    text(`find ${scene.find}`, x + cardW - 16, ty + 226, { size: 13, color: '#9fd3e8', align: 'right' });
    const earned = Math.max(game.stars[i], best.stars[i] || 0);
    for (let s = 0; s < 3; s++) {
      circle(ctx, x + 22 + s * 20, ty + 226, 5.4, s < earned ? '#ffd23f' : 'rgba(255,255,255,0.2)');
    }
  });
  addButton('play', cx - 130, 528, 260, 56, 'Begin the dive', () => startLevel(0, false), { primary: true });
  text('Click either picture where the twins disagree · wrong clicks cost −50 and −5s · 3 hints per dive',
    cx, 616, { size: 14.5, color: '#9fd3e8', align: 'center' });
  text('Keyboard: arrows / WASD + Enter to guess · Tab switch picture · H hint · Z lens · M mute',
    cx, 642, { size: 14, color: '#6fa8c2', align: 'center' });
  if (best.score > 0) {
    text(`Best score ${best.score}`, cx, 676, { size: 14.5, weight: 700, color: '#ffe9a3', align: 'center' });
  }
}

function drawPaused() {
  const { y } = overlayCard(440, 300);
  const cx = W / 2;
  text('Holding position', cx, y + 56, { size: 28, font: FONT, weight: 700, color: '#fdf6e3', align: 'center' });
  text('The twins wait. The light is paused.', cx, y + 94, { size: 15, color: '#9fd3e8', align: 'center' });
  addButton('resume', cx - 110, y + 128, 220, 48, 'Resume dive', () => { game.paused = false; }, { primary: true });
  addButton('restart', cx - 110, y + 188, 220, 44, 'Restart dive', () => {
    game.score = game.scoreAtLevelStart;
    startLevel(game.level, true);
  });
}

// ------------------------------------------------------------------ loop

let lastFrame = performance.now();
let lastTickSecond = -1;

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  game.buttons = [];

  if (game.screen === 'play' && !game.paused && !game.clearingAt) {
    game.timeLeft -= dt;
    const secs = Math.ceil(game.timeLeft);
    if (secs <= 10 && secs > 0 && secs !== lastTickSecond) {
      lastTickSecond = secs;
      sound.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      timeOut();
    }
  }
  if (game.clearingAt && now >= game.clearingAt) {
    game.clearingAt = 0;
    finishLevel();
  }
  game.particles = game.particles.filter((pt) => now - pt.born < pt.life);
  game.popups = game.popups.filter((pp) => now - pp.born < 1200);

  drawBackground(t);
  if (game.screen === 'menu') {
    drawMenu(t);
  } else {
    renderPanels(t);
    drawHeader(now);
    drawPanels(now, t);
    drawCentreColumn(now);
    drawBottom(now);
    if (game.screen === 'complete') drawComplete();
    if (game.screen === 'timeout') drawTimeout();
    if (game.screen === 'results') drawResults(now);
    if (game.paused && game.screen === 'play') drawPaused();
  }
  requestAnimationFrame(frame);
}

// ----------------------------------------------------------------- input

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toLogical(event);
  game.mouse.x = x;
  game.mouse.y = y;
  const hit = panelAt(x, y);
  if (hit) {
    game.mouse.panel = hit.panel;
    game.mouse.lx = hit.lx;
    game.mouse.ly = hit.ly;
  } else {
    game.mouse.panel = -1;
  }
});

canvas.addEventListener('pointerdown', (event) => {
  sound.unlock();
  const { x, y } = toLogical(event);
  game.mouse.x = x;
  game.mouse.y = y;
  // buttons first, topmost last drawn wins
  for (let i = game.buttons.length - 1; i >= 0; i--) {
    const b = game.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      sound.click();
      b.action();
      return;
    }
  }
  const hit = panelAt(x, y);
  if (hit && game.screen === 'play') {
    game.reticle.visible = false;
    guess(hit.panel, hit.lx, hit.ly);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  sound.unlock();
  if (key === 'Tab') event.preventDefault();
  if (game.screen === 'menu') {
    if (key === 'Enter' || key === ' ') { event.preventDefault(); startLevel(0, false); }
    const n = Number(key);
    if (n >= 1 && n <= 5) startLevel(n - 1, false);
    return;
  }
  if (game.screen === 'complete' && (key === 'Enter' || key === ' ')) {
    event.preventDefault();
    startLevel(game.level + 1, true);
    return;
  }
  if (game.screen === 'results' && (key === 'Enter' || key === ' ')) {
    event.preventDefault();
    startLevel(0, false);
    return;
  }
  if (game.screen === 'timeout' && (key === 'Enter' || key === ' ')) {
    event.preventDefault();
    game.score = game.scoreAtLevelStart;
    startLevel(game.level, true);
    return;
  }
  if (game.screen !== 'play') return;
  const step = event.shiftKey ? 4 : 15;
  const r = game.reticle;
  switch (key) {
    case 'ArrowLeft': case 'a': case 'A': r.x = Math.max(8, r.x - step); r.visible = true; event.preventDefault(); break;
    case 'ArrowRight': case 'd': case 'D': r.x = Math.min(PANEL_W - 8, r.x + step); r.visible = true; event.preventDefault(); break;
    case 'ArrowUp': case 'w': case 'W': r.y = Math.max(8, r.y - step); r.visible = true; event.preventDefault(); break;
    case 'ArrowDown': case 's': case 'S': r.y = Math.min(PANEL_H - 8, r.y + step); r.visible = true; event.preventDefault(); break;
    case 'Tab': r.panel = 1 - r.panel; r.visible = true; break;
    case 'Enter': case ' ':
      event.preventDefault();
      if (!game.paused) guess(r.panel, r.x, r.y);
      break;
    case 'h': case 'H': useHint(); break;
    case 'z': case 'Z': game.lens = !game.lens; break;
    case 'm': case 'M': {
      const muted = sound.toggleMute();
      game.message = muted ? 'Sound off' : 'Sound on';
      game.messageUntil = performance.now() + 1600;
      break;
    }
    case 'r': case 'R':
      game.score = game.scoreAtLevelStart;
      startLevel(game.level, true);
      break;
    case 'Escape':
      if (game.paused) game.paused = false;
      else game.paused = true;
      break;
    default: break;
  }
});

// ------------------------------------------------------- staged screenshots
// ?shot=reef|wreck|trench|grotto|results&seed=7 frames a mid-hunt moment,
// the same states shots.json names. Normal play never passes these.
function stageShot(name) {
  const stage = (levelIdx, finds, score, timeFrac) => {
    startLevel(levelIdx, false);
    game.score = score;
    game.levelScore = score;
    game.diffs.slice(0, finds).forEach((d, i) => { d.found = true; d.order = i + 1; });
    game.totalFound = finds;
    game.streak = 3;
    game.timeLeft = game.timeTotal * timeFrac;
    game.message = game.diffs[finds - 1].label;
    game.messageUntil = performance.now() + 60000;
    game.lastFindAt = performance.now() - 2000;
  };
  if (name === 'reef') stage(0, 4, 525, 0.72);
  else if (name === 'wreck') stage(1, 4, 1180, 0.64);
  else if (name === 'trench') stage(2, 5, 1960, 0.58);
  else if (name === 'grotto') stage(4, 6, 3120, 0.52);
  else if (name === 'results') {
    startLevel(4, false);
    game.diffs.forEach((d, i) => { d.found = true; d.order = i + 1; });
    game.stars = [3, 2, 3, 2, 3];
    game.score = 4380;
    game.bestStreak = 9;
    game.timeLeft = 74;
    game.screen = 'results';
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);

// Hooks for the maker's play-test harness (read-only state + geometry).
window.__twintides = {
  snapshot: () => ({
    screen: game.screen,
    level: game.level,
    scene: game.scene.id,
    found: game.diffs.filter((d) => d.found).length,
    total: game.diffs.length,
    remaining: remaining(),
    score: game.score,
    mistakes: game.mistakes,
    hintsLeft: game.hintsLeft,
    streak: game.streak,
    stars: [...game.stars],
    timeLeft: Math.round(game.timeLeft),
  }),
  buttonPos: (id) => {
    const b = game.buttons.find((bb) => bb.id === id);
    return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null;
  },
  diffScreenPos: (index, panel = 1) => {
    const d = game.diffs[index];
    if (!d) return null;
    return {
      x: PANELS[panel].x + d.x,
      y: PANELS[panel].y + d.y,
      id: d.id,
      found: d.found,
    };
  },
};

requestAnimationFrame(frame);
