import { LEVELS, PW, PH } from './scenes.js';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const PANELS = [{ x: 36, y: 168 }, { x: 684, y: 168 }]; // PW=560, PH=500
const FONT = '"Trebuchet MS","Segoe UI",system-ui,sans-serif';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  level: 0, found: new Set(), mistakes: 0, hintsLeft: 3, score: 0,
  timeLeft: 0, playing: false, won: false, lost: false,
  hintIdx: -1, hintUntil: 0, wrong: null, toast: '', toastUntil: 0,
  cross: { panel: 0, x: PW / 2, y: PH / 2, show: false },
  muted: false, startedAt: 0, elapsed: 0, confetti: [],
};
let buttons = [];

/* ---------- tiny WebAudio synth ---------- */
let AC = null;
function tone(freq, dur = .12, type = 'sine', vol = .16, when = 0) {
  if (state.muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + when;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
  } catch { /* audio is optional */ }
}
const sfx = {
  found() { tone(880, .12, 'sine', .18); tone(1318, .18, 'sine', .16, .09); },
  wrong() { tone(196, .2, 'triangle', .18); tone(147, .26, 'triangle', .16, .1); },
  hint() { tone(1175, .14, 'sine', .14); tone(1568, .2, 'sine', .12, .1); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'triangle', .17, i * .13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, .32, 'triangle', .16, i * .18)); },
  click() { tone(660, .06, 'sine', .1); },
};

/* ---------- game flow ---------- */
function startLevel(i, keepScore = false) {
  state.level = i;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.timeLeft = LEVELS[i].time;
  state.playing = true; state.won = false; state.lost = false;
  state.hintIdx = -1; state.wrong = null; state.confetti = [];
  if (!keepScore) state.score = 0;
  state.startedAt = performance.now(); state.elapsed = 0;
  say(`Level ${i + 1}: ${LEVELS[i].name}. Find ${LEVELS[i].diffs.length} differences.`);
}
function say(t) { status.textContent = t; }
function toast(t, ms = 2600) { state.toast = t; state.toastUntil = performance.now() + ms; }

function guess(panel, lx, ly) {
  if (!state.playing || state.won || state.lost) return;
  const diffs = LEVELS[state.level].diffs;
  for (let i = 0; i < diffs.length; i++) {
    if (state.found.has(i)) continue;
    const d = diffs[i];
    const hit = Math.hypot(lx - d.x, ly - d.y) <= d.r ||
      (d.hx !== undefined && Math.hypot(lx - d.hx, ly - d.hy) <= d.hr);
    if (hit) {
      state.found.add(i);
      state.score += 100;
      if (state.hintIdx === i) state.hintIdx = -1;
      sfx.found();
      toast(`✓ ${d.label}  (+100)`);
      say(`Found: ${d.label}. ${diffs.length - state.found.size} remaining.`);
      if (state.found.size === diffs.length) winLevel();
      return;
    }
  }
  state.mistakes++;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.score = Math.max(0, state.score - 25);
  state.wrong = { panel, x: lx, y: ly, until: performance.now() + 650 };
  sfx.wrong();
  toast('✗ Not there — 5 seconds off the clock');
  say('Wrong guess. Five seconds deducted.');
  if (state.timeLeft <= 0) loseLevel();
}
function useHint() {
  if (!state.playing || state.won || state.lost) return;
  const left = LEVELS[state.level].diffs.map((d, i) => i).filter(i => !state.found.has(i));
  if (!left.length) return;
  if (state.hintsLeft <= 0) { toast('No hints left — trust your eyes!'); return; }
  state.hintsLeft--;
  state.score = Math.max(0, state.score - 50);
  state.hintIdx = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2400;
  sfx.hint();
  toast('Hint: watch the pulsing ring (−50)');
}
function winLevel() {
  state.won = true; state.playing = false;
  const bonus = Math.round(state.timeLeft) * 2;
  state.score += bonus;
  sfx.win();
  for (let i = 0; i < 130; i++) state.confetti.push({
    x: Math.random() * W, y: -20 - Math.random() * 260,
    vx: -40 + Math.random() * 80, vy: 90 + Math.random() * 150,
    r: 4 + Math.random() * 6, rot: Math.random() * 6.28, vr: -3 + Math.random() * 6,
    col: ['#ffd94d', '#ff7b9c', '#3fa7c4', '#8fce6e', '#c39bd3'][i % 5],
  });
  say(`Level complete. Score ${state.score}.`);
}
function loseLevel() {
  state.lost = true; state.playing = false;
  sfx.lose();
  say('Time is up.');
}

/* ---------- drawing helpers ---------- */
function rr(x, y, w, h, r, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function text(t, x, y, size, col, align = 'left', weight = 700) {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y);
}
function button(id, x, y, w, h, label, col = '#3fa7c4', size = 19) {
  rr(x, y, w, h, h / 2, col);
  rr(x, y, w, h / 2, h / 2, 'rgba(255,255,255,.18)');
  text(label, x + w / 2, y + h / 2 + 1, size, '#fff', 'center', 800);
  buttons.push({ id, x, y, w, h });
}

function drawPanel(panelIdx, now) {
  const p = PANELS[panelIdx], lvl = LEVELS[state.level];
  // frame + shadow
  rr(p.x - 8, p.y - 8, PW + 16, PH + 16, 22, 'rgba(0,0,0,.35)');
  rr(p.x - 8, p.y - 8, PW + 16, PH + 16, 22, '#fdf6ec');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(p.x, p.y, PW, PH, 14); ctx.clip();
  ctx.translate(p.x, p.y);
  lvl.draw(ctx, panelIdx);
  // found markers on both panels
  for (const i of state.found) {
    const d = lvl.diffs[i];
    const pulse = 1 + Math.sin(now / 300 + i) * .04;
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 46) * pulse, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 46) * pulse + 4, 0, 6.29); ctx.stroke();
    const bx = d.x + Math.min(d.r, 46) * .72, by = d.y - Math.min(d.r, 46) * .72;
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(bx, by, 13, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5); ctx.stroke();
  }
  // hint ring
  if (state.hintIdx >= 0 && now < state.hintUntil && !state.found.has(state.hintIdx)) {
    const d = lvl.diffs[state.hintIdx];
    const r = 34 + Math.sin(now / 130) * 12;
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(d.x, d.y, r, now / 400, now / 400 + 6.29); ctx.stroke();
    ctx.setLineDash([]);
  }
  // wrong X
  if (state.wrong && state.wrong.panel === panelIdx && now < state.wrong.until) {
    const { x, y } = state.wrong;
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  // keyboard crosshair
  if (state.cross.show && state.cross.panel === panelIdx) {
    const { x, y } = state.cross;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#7c3aed';
    ctx.beginPath();
    ctx.moveTo(x - 32, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + 32, y);
    ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 10); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 32);
    ctx.stroke();
  }
  ctx.restore();
  rr(p.x + 12, p.y + 12, panelIdx === 0 ? 104 : 62, 26, 13, 'rgba(20,16,48,.55)');
  text(panelIdx === 0 ? 'ORIGINAL' : 'TWIN', p.x + 24, p.y + 26, 14, '#fff', 'left', 800);
}

function draw(now) {
  buttons = [];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241b4d'); g.addColorStop(.55, '#372a6b'); g.addColorStop(1, '#1b1440');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // decorative dots
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  for (let i = 0; i < 60; i++) {
    ctx.beginPath();
    ctx.arc((i * 173) % W, (i * 97) % H, 1.8, 0, 6.29); ctx.fill();
  }
  // title
  text('DOUBLE TAKE', 36, 46, 44, '#ffd94d', 'left', 900);
  text('spot the difference', 38, 84, 21, '#cfc6f5', 'left', 600);
  const lvl = LEVELS[state.level];
  text(`LEVEL ${state.level + 1} · ${lvl.name.toUpperCase()}`, 640, 42, 24, '#fff', 'center', 900);
  // level pips
  LEVELS.forEach((l, i) => {
    const x = 640 + (i - 1) * 118;
    rr(x - 52, 62, 104, 34, 17, i === state.level ? '#ff7b9c' : 'rgba(255,255,255,.14)');
    text(`${i + 1}  ${l.name.split(' ')[0]}`, x, 80, 16, '#fff', 'center', 800);
    buttons.push({ id: 'level' + i, x: x - 52, y: 62, w: 104, h: 34 });
  });
  // HUD right: timer, score
  const t = Math.max(0, Math.ceil(state.timeLeft));
  const mm = String(Math.floor(t / 60)), ss = String(t % 60).padStart(2, '0');
  rr(1052, 22, 192, 52, 16, state.timeLeft <= 20 && state.playing ? '#b91c1c' : 'rgba(0,0,0,.32)');
  text(`⏱ ${mm}:${ss}`, 1148, 49, 30, '#fff', 'center', 900);
  text(`SCORE ${state.score}`, 1148, 92, 19, '#ffd94d', 'center', 800);
  // progress: found dots + remaining counter
  const total = lvl.diffs.length, found = state.found.size, remain = total - found;
  text(`FOUND ${found} / ${total}`, 36, 126, 20, '#fff', 'left', 900);
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < found ? '#22c55e' : 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.arc(196 + i * 30, 126, 10, 0, 6.29); ctx.fill();
    if (i < found) text('✓', 196 + i * 30, 127, 13, '#fff', 'center', 900);
  }
  rr(1052, 112, 192, 40, 20, remain ? '#ff7b9c' : '#22c55e');
  text(remain ? `${remain} TO FIND` : 'ALL FOUND!', 1148, 133, 20, '#fff', 'center', 900);
  text(`Mistakes ${state.mistakes}  ·  wrong click = −5s`, 640, 126, 17, '#cfc6f5', 'center', 600);

  drawPanel(0, now);
  drawPanel(1, now);
  // VS badge between panels
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(640, 418, 30, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  text('VS', 640, 419, 22, '#372a6b', 'center', 900);

  // bottom bar
  button('hint', 36, 706, 210, 52, `💡 Hint × ${state.hintsLeft}`, '#f2a65a');
  button('restart', 262, 706, 170, 52, '↻ Restart', '#5a6b9a');
  button('mute', 448, 706, 150, 52, state.muted ? '🔇 Sound off' : '🔊 Sound on', '#5a6b9a', 17);
  text('Click a difference in either picture · Arrows + Enter also work · H = hint', 1244, 733, 17, '#cfc6f5', 'right', 600);

  // toast
  if (now < state.toastUntil && state.toast) {
    ctx.font = `800 21px ${FONT}`;
    const w = ctx.measureText(state.toast).width + 44;
    rr(640 - w / 2, 654, w, 42, 21, 'rgba(20,16,48,.92)');
    text(state.toast, 640, 676, 21, '#ffe9a3', 'center', 800);
  }

  // confetti
  for (const p of state.confetti) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.col; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
    ctx.restore();
  }

  // end overlays
  if (state.won || state.lost) {
    ctx.fillStyle = 'rgba(15,10,40,.62)'; ctx.fillRect(0, 0, W, H);
    rr(390, 238, 500, 310, 28, '#fdf6ec');
    if (state.won) {
      text('🎉 LEVEL COMPLETE!', 640, 300, 38, '#372a6b', 'center', 900);
      text(`All ${total} differences found in ${lvl.name}!`, 640, 344, 20, '#5a5470', 'center', 600);
      text(`Time left ${mm}:${ss}   ·   Mistakes ${state.mistakes}`, 640, 382, 20, '#5a5470', 'center', 700);
      text(`SCORE  ${state.score}`, 640, 428, 34, '#e8483f', 'center', 900);
      if (state.level < LEVELS.length - 1) button('next', 500, 468, 280, 56, 'Next level →', '#22c55e', 22);
      else button('again', 500, 468, 280, 56, 'Play again ↻', '#22c55e', 22);
    } else {
      text('⏰ TIME UP!', 640, 300, 40, '#372a6b', 'center', 900);
      text(`${remain} difference${remain === 1 ? '' : 's'} still hiding in ${lvl.name}.`, 640, 346, 20, '#5a5470', 'center', 600);
      text(`SCORE  ${state.score}`, 640, 400, 32, '#e8483f', 'center', 900);
      button('retry', 500, 468, 280, 56, 'Try again ↻', '#ff7b9c', 22);
    }
  }
}

/* ---------- loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (state.playing && !shot) {
    state.timeLeft -= dt;
    state.elapsed += dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; loseLevel(); }
  }
  for (const p of state.confetti) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.y > H + 30) { p.y = -20; p.x = Math.random() * W; }
  }
  draw(now);
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  const s = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * s) / 2, oy = (r.height - H * s) / 2;
  return { x: (e.clientX - r.left - ox) / s, y: (e.clientY - r.top - oy) / s };
}
canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toLogical(e);
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      sfx.click();
      if (b.id === 'hint') useHint();
      else if (b.id === 'restart' || b.id === 'retry') startLevel(state.level);
      else if (b.id === 'mute') state.muted = !state.muted;
      else if (b.id === 'next') startLevel(state.level + 1, true);
      else if (b.id === 'again') startLevel(0);
      else if (b.id.startsWith('level')) startLevel(Number(b.id.slice(5)));
      return;
    }
  }
  PANELS.forEach((p, i) => {
    if (x >= p.x && x <= p.x + PW && y >= p.y && y <= p.y + PH) guess(i, x - p.x, y - p.y);
  });
});
window.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 40 : 16;
  const c = state.cross;
  if (e.key.startsWith('Arrow')) {
    c.show = true; e.preventDefault();
    if (e.key === 'ArrowLeft') c.x = Math.max(0, c.x - step);
    if (e.key === 'ArrowRight') c.x = Math.min(PW, c.x + step);
    if (e.key === 'ArrowUp') c.y = Math.max(0, c.y - step);
    if (e.key === 'ArrowDown') c.y = Math.min(PH, c.y + step);
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault(); guess(c.panel, c.x, c.y);
  } else if (e.key === 'Tab') {
    e.preventDefault(); c.show = true; c.panel = 1 - c.panel;
  } else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'r' || e.key === 'R') startLevel(state.level);
  else if (e.key === 'm' || e.key === 'M') state.muted = !state.muted;
  else if (['1', '2', '3'].includes(e.key)) startLevel(Number(e.key) - 1);
});

/* ---------- sizing ---------- */
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  const s = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(s, 0, 0, s, (canvas.width - W * s) / 2, (canvas.height - H * s) / 2);
}
window.addEventListener('resize', resize);
resize();

/* ---------- boot / screenshot states ---------- */
if (shot === 'harbor') { startLevel(0); [5, 8, 3].forEach(i => state.found.add(i)); state.score = 300; state.timeLeft = 104; toast('✓ The sail turned pink  (+100)', 1e9); }
else if (shot === 'cabin') { startLevel(1); [2, 4, 6, 8].forEach(i => state.found.add(i)); state.score = 650; state.timeLeft = 87; state.mistakes = 1; toast('✓ The deer lost an antler  (+100)', 1e9); }
else if (shot === 'market') { startLevel(2); [1, 7, 8].forEach(i => state.found.add(i)); state.score = 900; state.timeLeft = 132; state.hintIdx = 2; state.hintUntil = performance.now() + 1e9; }
else if (shot === 'win') { startLevel(2); LEVELS[2].diffs.forEach((d, i) => state.found.add(i)); state.timeLeft = 64; state.score = 1250; winLevel(); }
else startLevel(0);
requestAnimationFrame(frame);

// exposed for automated checks
window.__doubleTake = { state, guess, startLevel, LEVELS };
