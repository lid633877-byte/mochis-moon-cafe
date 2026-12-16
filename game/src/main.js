// Mochi's Moon Café — spot the difference.
// Compare the ORDER and SERVED panels, click every difference on either one.
// Six café scenes (5-10 differences, 47 in all), timer, streak, score,
// hints, a magnifier lens, pause, expert mode and badges.
// Everything is drawn in code and runs offline from static files.
import { LEVELS } from './levels.js';
import { drawScene, drawHero, star, INK, CREAM, MINT, CORAL, GOLD, VIOLET } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
const PANEL = { w: 580, h: 420, y: 152, leftX: 40, rightX: 660 };

// ---------- persistent progress ----------
const save = JSON.parse(localStorage.getItem('mochi-cafe') || '{"cleared":[],"badges":{},"best":{}}');
function persist() { localStorage.setItem('mochi-cafe', JSON.stringify(save)); }

// ---------- game state ----------
const state = {
  screen: 'title', // title | play | levelDone | cafeDone | timeUp
  level: 0, expert: false, practice: false,
  found: new Set(), foundAt: {}, timeLeft: 0, hints: 2, hintKey: null, hintUntil: 0,
  streak: 0, misses: 0, hintsUsed: 0, feedback: '', feedbackUntil: 0,
  particles: [], ripples: [], shake: 0, startedAt: 0, frozen: false,
  score: 0, paused: false, lensOn: true, mouse: null,
};
let buttons = [];

function startLevel(index, { expert = state.expert, practice = false } = {}) {
  const lv = LEVELS[index];
  state.level = index;
  state.expert = expert;
  state.practice = practice;
  state.found = new Set();
  state.foundAt = {};
  state.timeLeft = Math.round(lv.seconds * (expert ? 0.6 : 1));
  state.hints = expert ? 0 : 2;
  state.hintKey = null;
  state.streak = 0; state.misses = 0; state.hintsUsed = 0;
  state.score = 0; state.paused = false;
  state.feedback = expert ? 'EXPERT — no hints!' : 'Click every difference!';
  state.feedbackUntil = performance.now() + 2400;
  state.particles = []; state.ripples = [];
  state.screen = 'play';
  state.startedAt = performance.now();
}

function levelCleared() {
  const lv = LEVELS[state.level];
  if (!save.cleared.includes(state.level)) save.cleared.push(state.level);
  const badges = save.badges[state.level] ||= [];
  if (!badges.includes('Served')) badges.push('Served');
  if (state.misses === 0 && state.hintsUsed === 0 && !badges.includes('Sharp Eyes')) badges.push('Sharp Eyes');
  if (state.expert && state.misses === 0 && !badges.includes('Star Chef')) badges.push('Star Chef');
  if (!state.practice) state.score += Math.ceil(state.timeLeft) * 5; // time bonus
  const used = Math.round((performance.now() - state.startedAt) / 1000);
  if (!save.best[state.level] || used < save.best[state.level]) save.best[state.level] = used;
  persist();
  sfx.win();
  burst(640, 300, 90);
  state.screen = save.cleared.length >= LEVELS.length && state.level === LEVELS.length - 1
    ? 'cafeDone' : 'levelDone';
  void lv;
}

function burst(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 320;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140,
      life: 0.9 + Math.random() * 0.7, t: 0, r: 5 + Math.random() * 8,
      color: [GOLD, CORAL, MINT, VIOLET][i % 4] });
  }
}

// ---------- input ----------
function toGame(evt) {
  const r = canvas.getBoundingClientRect();
  return { x: (evt.clientX - r.left) * (W / r.width), y: (evt.clientY - r.top) * (H / r.height) };
}

canvas.addEventListener('pointerdown', (evt) => {
  const { x, y } = toGame(evt);
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.onClick(); return; }
  }
  if (state.screen !== 'play' || state.paused) return;
  for (const panelX of [PANEL.leftX, PANEL.rightX]) {
    const px = x - panelX, py = y - PANEL.y;
    if (px < 0 || px > PANEL.w || py < 0 || py > PANEL.h) continue;
    clickPanel(px, py, x, y);
    return;
  }
});

canvas.addEventListener('pointermove', (evt) => { state.mouse = toGame(evt); });
canvas.addEventListener('pointerleave', () => { state.mouse = null; });

function clickPanel(px, py, screenX, screenY) {
  const lv = LEVELS[state.level];
  let best = null, bestDist = Infinity;
  for (const diff of lv.diffs) {
    if (state.found.has(diff.key)) continue;
    // Some differences move (the mug handle jumps sides): either spot counts.
    let dist = Math.hypot(px - diff.x, py - diff.y);
    if (diff.altX !== undefined) {
      dist = Math.min(dist, Math.hypot(px - diff.altX, py - diff.altY));
    }
    if (dist <= diff.r + 16 && dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best) {
    state.found.add(best.key);
    state.foundAt[best.key] = performance.now();
    state.streak += 1;
    state.score += 100 + 20 * (state.streak - 1); // streaks pay more
    if (state.hintKey === best.key) state.hintKey = null;
    sfx.found(state.streak);
    burst(screenX, screenY, 22);
    state.feedback = ['Got it!', 'Sharp eyes!', 'Yes!', 'Mochi approves!'][state.streak % 4];
    state.feedbackUntil = performance.now() + 1600;
    if (state.found.size >= lv.diffs.length) levelCleared();
  } else {
    state.misses += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.shake = 7;
    if (!state.practice) state.timeLeft = Math.max(0, state.timeLeft - (state.expert ? 5 : 3));
    sfx.miss();
    state.ripples.push({ x: screenX, y: screenY, t: 0 });
    state.feedback = state.practice ? 'Not there — keep looking!' : `Miss! −${state.expert ? 5 : 3}s`;
    state.feedbackUntil = performance.now() + 1600;
  }
}

function useHint() {
  if (state.screen !== 'play' || state.hints <= 0) return;
  const left = LEVELS[state.level].diffs.filter((d) => !state.found.has(d.key));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hints -= 1; state.hintsUsed += 1;
  state.hintKey = pick.key;
  state.hintUntil = performance.now() + 2600;
  sfx.hint();
}

window.addEventListener('keydown', (evt) => {
  const k = evt.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'r' && state.screen === 'play') startLevel(state.level);
  else if (k === 'p' && state.screen === 'play') state.paused = !state.paused;
  else if (k === 'm') state.lensOn = !state.lensOn;
  else if (k === 'escape') state.screen = 'title';
  else if (k === ' ' || k === 'enter') {
    if (state.screen === 'title') startLevel(Math.min(save.cleared.length, LEVELS.length - 1));
    else if (state.screen === 'levelDone') startLevel(Math.min(state.level + 1, LEVELS.length - 1));
  } else if (/^[1-6]$/.test(k) && state.screen === 'title') {
    const i = Number(k) - 1;
    if (i <= save.cleared.length) startLevel(i);
  }
});

// ---------- drawing helpers ----------
function text(str, x, y, size, color = CREAM, align = 'center', weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function pill(x, y, w, h, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
}
function button(x, y, w, h, label, fill, onClick, size = 30) {
  pill(x, y, w, h, fill);
  text(label, x + w / 2, y + h / 2 + 1, size, INK);
  buttons.push({ x, y, w, h, onClick: () => { sfx.click(); onClick(); } });
}
function backdrop(now) {
  ctx.fillStyle = '#231638';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    const tw = 0.5 + 0.5 * Math.sin(now / 700 + i * 1.7);
    ctx.globalAlpha = 0.25 + tw * 0.55;
    star(ctx, x, y, 4 + (i % 3) * 2.5, i % 4 ? CREAM : GOLD);
  }
  ctx.globalAlpha = 1;
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function drawPanels(now) {
  const lv = LEVELS[state.level];
  for (const [panelX, params, label] of [[PANEL.leftX, lv.a, 'ORDER'], [PANEL.rightX, lv.b, 'SERVED']]) {
    ctx.save();
    ctx.translate(panelX, PANEL.y);
    drawScene(ctx, lv, params, label);
    // Found rings on both panels, popping in with an overshoot ease.
    for (const diff of lv.diffs) {
      if (!state.found.has(diff.key)) continue;
      const age = Math.min(1, (now - (state.foundAt[diff.key] || 0)) / 320);
      const scale = 1 + 0.55 * Math.sin(age * Math.PI) * (1 - age);
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, Math.min(diff.r, 44) * scale, 0, Math.PI * 2);
      ctx.lineWidth = 8; ctx.strokeStyle = GOLD; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.arc(diff.x, diff.y, Math.min(diff.r, 44) * scale + 5, 0, Math.PI * 2); ctx.stroke();
    }
    // Hint pulse.
    if (state.hintKey && now < state.hintUntil) {
      const diff = lv.diffs.find((d) => d.key === state.hintKey);
      const pulse = 1 + 0.18 * Math.sin(now / 130);
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, 66 * pulse, 0, Math.PI * 2);
      ctx.lineWidth = 8; ctx.strokeStyle = CORAL;
      ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(panelX, PANEL.y, PANEL.w, PANEL.h, 24);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  }
}

// Magnifier lens: follows the mouse over either panel at 1.75x (M toggles).
function drawLens() {
  if (!state.lensOn || !state.mouse || state.paused) return;
  const { x, y } = state.mouse;
  const panelX = x >= PANEL.rightX ? PANEL.rightX : PANEL.leftX;
  if (x < panelX || x > panelX + PANEL.w || y < PANEL.y || y > PANEL.y + PANEL.h) return;
  const lv = LEVELS[state.level];
  const params = panelX === PANEL.leftX ? lv.a : lv.b;
  const label = panelX === PANEL.leftX ? 'ORDER' : 'SERVED';
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 80, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(1.75, 1.75); ctx.translate(-x, -y);
  ctx.translate(panelX, PANEL.y);
  drawScene(ctx, lv, params, label);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 54, y + 54); ctx.lineTo(x + 98, y + 98); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 54, y + 54); ctx.lineTo(x + 98, y + 98); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 80, 0, Math.PI * 2);
  ctx.lineWidth = 9; ctx.strokeStyle = GOLD; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 86, 0, Math.PI * 2);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
}

function drawPlay(now) {
  const lv = LEVELS[state.level];
  const total = lv.diffs.length, found = state.found.size;
  text("MOCHI'S MOON CAFÉ", 40, 48, 38, CREAM, 'left');
  // Level dots.
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 520 + i * 52;
    ctx.beginPath(); ctx.arc(x, 46, 21, 0, Math.PI * 2);
    ctx.fillStyle = i === state.level ? GOLD : save.cleared.includes(i) ? MINT : '#4a3577';
    ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    text(String(i + 1), x, 48, 24, INK);
  }
  button(1038, 20, 56, 52, state.paused ? '▶' : '❚❚', '#4a3577',
    () => { state.paused = !state.paused; }, 22);
  if (state.expert) { pill(1106, 20, 134, 52, CORAL); text('EXPERT', 1173, 47, 26, INK); }
  else button(1106, 20, 134, 52, 'MENU', VIOLET, () => { state.screen = 'title'; }, 26);

  text(`LEVEL ${state.level + 1} · ${lv.name.toUpperCase()}`, 40, 116, 29, GOLD, 'left');
  pill(520, 92, 184, 48, CREAM);
  text(`FOUND ${found}/${total}`, 612, 117, 27, INK);
  const urgent = !state.practice && state.timeLeft <= 15;
  pill(712, 92, 112, 48, urgent ? CORAL : CREAM);
  text(state.practice ? 'FREE' : fmtTime(state.timeLeft), 768, 117, 27, INK);
  pill(832, 92, 154, 48, state.streak >= 3 ? GOLD : '#4a3577');
  text(`STREAK ${state.streak}`, 909, 117, 27, state.streak >= 3 ? INK : CREAM);
  pill(994, 92, 206, 48, MINT);
  text(`SCORE ${state.score}`, 1097, 117, 27, INK);

  drawPanels(now);
  drawLens();

  // Progress pips + feedback + hint.
  for (let i = 0; i < total; i++) {
    const x = 60 + i * 47;
    ctx.beginPath(); ctx.arc(x, 632, 21, 0, Math.PI * 2);
    ctx.fillStyle = i < found ? GOLD : '#4a3577';
    ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    if (i < found) text('✓', x, 634, 26, INK);
  }
  text(`${total - found} LEFT`, 60 + total * 47 + 10, 632, 28, CREAM, 'left');
  if (now < state.feedbackUntil) text(state.feedback, 845, 632, 32, GOLD);
  if (state.hints > 0) button(1020, 598, 220, 68, `HINT ×${state.hints}`, CORAL, useHint, 32);
  else { pill(1020, 598, 220, 68, '#4a3577'); text(state.expert ? 'NO HINTS' : 'HINT ×0', 1130, 633, 30, CREAM); }
  button(40, 676, 150, 36, isMuted() ? 'SOUND OFF' : 'SOUND ON', '#4a3577',
    () => setMuted(!isMuted()), 19);
  text('H hint · M magnifier · P pause · R restart · Esc menu', 1240, 694, 20, '#9d8bc7', 'right', 700);
  if (state.paused) {
    ctx.fillStyle = 'rgba(20,10,40,0.66)';
    ctx.fillRect(0, 0, W, H);
    text('PAUSED', 640, 320, 64, GOLD);
    button(520, 372, 240, 72, 'RESUME ▶', CORAL, () => { state.paused = false; }, 32);
  }
}

function drawTitle(now) {
  ctx.save();
  ctx.translate(-40, 96);
  ctx.scale(1.28, 1.28);
  drawHero(ctx, LEVELS[5].a, 0.5 + 0.5 * Math.sin(now / 480));
  ctx.restore();
  text("MOCHI'S", 880, 128, 92, GOLD);
  text('MOON CAFÉ', 880, 222, 92, CREAM);
  text('Spot 5–10 differences!', 880, 292, 40, MINT);
  text('ORDER vs SERVED — click what changed', 880, 340, 27, '#cfc2ee', 'center', 700);
  const next = Math.min(save.cleared.length, LEVELS.length - 1);
  button(720, 380, 320, 84, save.cleared.length ? `PLAY LEVEL ${next + 1}` : 'PLAY', CORAL,
    () => startLevel(next), 38);
  // Level select with badges.
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 606 + i * 92, unlocked = i <= save.cleared.length;
    ctx.beginPath(); ctx.arc(x, 536, 38, 0, Math.PI * 2);
    ctx.fillStyle = save.cleared.includes(i) ? MINT : unlocked ? GOLD : '#4a3577';
    ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    text(unlocked ? String(i + 1) : '🔒', x, 538, unlocked ? 36 : 28, INK);
    const badges = (save.badges[i] || []).length;
    for (let bIdx = 0; bIdx < badges; bIdx++) star(ctx, x - 18 + bIdx * 18, 592, 9, GOLD);
    if (unlocked) buttons.push({ x: x - 38, y: 498, w: 76, h: 76,
      onClick: () => { sfx.click(); startLevel(i); } });
  }
  text('6 scenes · 47 differences · magnifier lens · expert mode', 880, 704, 20, '#9d8bc7', 'center', 700);
  const expertUnlocked = save.cleared.length >= LEVELS.length;
  button(660, 620, 440, 62, expertUnlocked ? 'PLAY EXPERT' : 'EXPERT 🔒 CLEAR ALL 6',
    expertUnlocked ? GOLD : '#4a3577',
    () => { if (expertUnlocked) startLevel(0, { expert: true }); }, 27);
}

function overlayPanel(title, lines, titleColor = GOLD) {
  ctx.fillStyle = 'rgba(20,10,40,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.beginPath(); ctx.roundRect(340, 150, 600, 420, 32);
  ctx.fillStyle = '#3b2566'; ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  text(title, 640, 228, 56, titleColor);
  lines.forEach((line, i) => text(line, 640, 300 + i * 46, 30, CREAM, 'center', 800));
}

function drawLevelDone() {
  drawPlay(performance.now());
  const badges = save.badges[state.level] || [];
  overlayPanel('LEVEL SERVED!', [
    `${LEVELS[state.level].name} complete — score ${state.score}, ${state.misses} misses`,
    badges.length ? `Badges: ${badges.join(' · ')}` : '',
    save.best[state.level] ? `Best time ${fmtTime(save.best[state.level])}` : '',
  ]);
  button(400, 452, 220, 70, 'REPLAY', VIOLET, () => startLevel(state.level), 30);
  button(660, 452, 220, 70, 'NEXT ▶', CORAL,
    () => startLevel(Math.min(state.level + 1, LEVELS.length - 1)), 30);
}

function drawTimeUp() {
  drawPlay(performance.now());
  overlayPanel("TIME'S UP!", [
    `You found ${state.found.size} of ${LEVELS[state.level].diffs.length}`,
    'Mochi believes in you. Try again!',
  ], CORAL);
  button(370, 452, 240, 70, 'RETRY', CORAL, () => startLevel(state.level), 30);
  button(650, 452, 260, 70, 'PRACTICE', MINT,
    () => startLevel(state.level, { expert: false, practice: true }), 30);
}

function drawCafeDone(now) {
  ctx.save();
  ctx.translate(-58, 110);
  ctx.scale(1.22, 1.22);
  drawHero(ctx, LEVELS[5].a, 0.5 + 0.5 * Math.sin(now / 420));
  ctx.restore();
  text('CAFÉ COMPLETE!', 880, 150, 72, GOLD);
  text('6/6 LEVELS CLEARED', 880, 222, 40, MINT);
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 616 + i * 90;
    ctx.beginPath(); ctx.arc(x, 322, 38, 0, Math.PI * 2);
    ctx.fillStyle = MINT; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    text('✓', x, 324, 40, INK);
    const badges = (save.badges[i] || []).length;
    for (let bIdx = 0; bIdx < badges; bIdx++) star(ctx, x - 20 + bIdx * 20, 384, 12, GOLD);
  }
  const totalDiffs = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
  text(`${totalDiffs} differences · magnifier lens · expert mode`, 880, 436, 27, '#cfc2ee', 'center', 700);
  text('Badges: Served · Sharp Eyes · Star Chef', 880, 478, 27, '#cfc2ee', 'center', 700);
  button(660, 516, 300, 72, 'PLAY EXPERT', GOLD, () => startLevel(0, { expert: true }), 34);
  button(660, 602, 300, 62, 'REPLAY LEVELS', CORAL, () => { state.screen = 'title'; }, 29);
}

// ---------- screenshot staging (?shot=cover|play|expert|complete) ----------
// Cover is gameplay, not the title: two panels, found rings spread over the
// scene, several differences still unfound, counter and magnifier visible.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  state.frozen = true;
  const stage = (keys, feedback) => {
    for (const key of keys) {
      state.found.add(key); state.foundAt[key] = performance.now() - 1000;
    }
    state.feedback = feedback; state.feedbackUntil = Infinity;
  };
  if (shot === 'cover') {
    startLevel(3); // Saturn Sundae
    state.timeLeft = 72; state.streak = 3; state.score = 1450;
    stage(['bunting', 'eye', 'waferStripe'], 'Sharp eyes!');
    state.mouse = { x: PANEL.leftX + 290, y: PANEL.y + 300 }; // lens on the sundae
  } else if (shot === 'play') {
    startLevel(2); // Comet Cocoa
    state.timeLeft = 58; state.streak = 4; state.score = 980; state.hints = 1;
    stage(['mittColor', 'jar', 'steam', 'plant'], 'Got it!');
    state.hintKey = 'scarf'; state.hintUntil = Infinity; // hint pulse on show
  } else if (shot === 'expert') {
    startLevel(5, { expert: true }); // Midnight Feast
    state.timeLeft = 19; state.streak = 4; state.score = 2210;
    stage(['hat', 'eye', 'balloon', 'utensil'], 'Hurry!');
  } else if (shot === 'complete') {
    save.cleared = [0, 1, 2, 3, 4, 5];
    save.badges = { 0: ['Served', 'Sharp Eyes'], 1: ['Served'], 2: ['Served', 'Sharp Eyes'],
      3: ['Served'], 4: ['Served'], 5: ['Served', 'Sharp Eyes', 'Star Chef'] };
    state.screen = 'cafeDone';
  } else {
    save.cleared = [0, 1];
    save.badges = { 0: ['Served', 'Sharp Eyes'], 1: ['Served'] };
    state.screen = 'title';
  }
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.screen === 'play' && !state.practice && !state.frozen && !state.paused) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; state.screen = 'timeUp'; sfx.lose(); }
  }
  buttons = [];
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    state.shake = Math.max(0, state.shake - dt * 46);
  }
  backdrop(now);
  if (state.screen === 'title') drawTitle(now);
  else if (state.screen === 'play') drawPlay(now);
  else if (state.screen === 'levelDone') drawLevelDone();
  else if (state.screen === 'timeUp') drawTimeUp();
  else if (state.screen === 'cafeDone') drawCafeDone(now);
  ctx.restore();

  // Particles and miss ripples above everything.
  state.particles = state.particles.filter((p) => (p.t += dt) < p.life);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
    ctx.globalAlpha = 1 - p.t / p.life;
    star(ctx, p.x, p.y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  state.ripples = state.ripples.filter((r) => (r.t += dt) < 0.45);
  for (const r of state.ripples) {
    ctx.beginPath(); ctx.arc(r.x, r.y, 12 + r.t * 90, 0, Math.PI * 2);
    ctx.lineWidth = 6; ctx.strokeStyle = CORAL;
    ctx.globalAlpha = 1 - r.t / 0.45; ctx.stroke(); ctx.globalAlpha = 1;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks: let automated play verify real game state.
window.__mochi = { state, startLevel, LEVELS };
