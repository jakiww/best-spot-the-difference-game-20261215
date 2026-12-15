// Lantern Market — game conductor. Owns the state machine (menu,
// play, pause, win, lose), the timer, find/miss/hint rules and the
// deterministic ?shot= staging used for the entry screenshots.

import { STAGE, PANEL_LEFT, PANEL_RIGHT, RULES } from './config.js';
import { LEVELS } from './scenes.js';
import { drawBackdrop, drawHeader, drawPanels, drawToast, drawOverlay } from './render.js';
import { attachInput } from './input.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = STAGE.w;
canvas.height = STAGE.h;

const state = {
  screen: 'menu',
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  foundAt: {},
  timeLeft: LEVELS[0].time,
  score: 0,
  hintsLeft: RULES.hintsPerLevel,
  hintCooldown: 0,
  hint: null,
  shake: 0,
  missFlash: null,
  lastFind: '',
  lastFindAt: -99,
  combo: 0,
  comboUntil: 0,
  hover: -1,
  buttons: [],
  now: 0,
  frozen: false,
};

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function menuButtons() {
  return LEVELS.map((level, i) => ({
    x: STAGE.w / 2 - 300, y: 292 + i * 104, w: 600, h: 84,
    label: `Level ${i + 1} · ${level.name}`,
    sub: `${level.diffs.length} differences · ${Math.floor(level.time / 60)}:${String(level.time % 60).padStart(2, '0')} on the clock`,
    action: () => startLevel(i),
  }));
}

function overlayButtons() {
  const mk = (label, action, dx = 0) => ({
    x: STAGE.w / 2 - 170 + dx, y: 430, w: 340, h: 66, label, sub: '', action,
  });
  if (state.screen === 'pause') {
    return [
      { ...mk('Resume', () => { state.screen = 'play'; }, -190), w: 340 },
      { ...mk('Restart level', () => startLevel(state.levelIndex), 190), w: 340 },
    ];
  }
  if (state.screen === 'win') {
    const next = state.levelIndex + 1;
    return next < LEVELS.length
      ? [mk(`Next: ${LEVELS[next].name}`, () => startLevel(next), -190),
         mk('Back to menu', toMenu, 190)]
      : [mk('Play again', () => startLevel(0), -190), mk('Back to menu', toMenu, 190)];
  }
  if (state.screen === 'lose') {
    return [mk('Try again', () => startLevel(state.levelIndex), -190),
            mk('Back to menu', toMenu, 190)];
  }
  return [];
}

function refreshButtons() {
  state.buttons = state.screen === 'menu' ? menuButtons() : overlayButtons();
}

function toMenu() {
  state.screen = 'menu';
  refreshButtons();
  announce('Lantern Market menu. Choose a level.');
}

function startLevel(index) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.found = new Set();
  state.foundAt = {};
  state.timeLeft = state.level.time;
  state.hintsLeft = RULES.hintsPerLevel;
  state.hintCooldown = 0;
  state.hint = null;
  state.shake = 0;
  state.missFlash = null;
  state.combo = 0;
  state.comboUntil = 0;
  state.lastFind = '';
  state.lastFindAt = -99;
  state.screen = 'play';
  refreshButtons();
  announce(`${state.level.name}: find ${state.level.diffs.length} differences.`);
}

function panelAt(x, y) {
  for (const [panel, right] of [[PANEL_LEFT, false], [PANEL_RIGHT, true]]) {
    if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
      return { right, x: x - panel.x, y: y - panel.y };
    }
  }
  return null;
}

function tapPanel(x, y) {
  const hit = panelAt(x, y);
  if (!hit) return;
  const diff = state.level.diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r,
  );
  if (diff) {
    state.found.add(diff.id);
    state.foundAt[diff.id] = state.now;
    // chained finds inside the combo window raise the chime pitch;
    // a slow, careful find starts the chain again
    state.combo = state.now <= state.comboUntil ? state.combo + 1 : 1;
    state.comboUntil = state.now + RULES.comboWindowSeconds;
    state.score += RULES.pointsPerFind;
    state.lastFind = diff.what;
    state.lastFindAt = state.now;
    if (state.hint && state.hint.id === diff.id) state.hint = null;
    sfx.find(state.combo);
    announce(`Found: ${diff.what}. ${state.level.diffs.length - state.found.size} remain.`);
    if (state.found.size === state.level.diffs.length) {
      state.score += Math.floor(state.timeLeft) * RULES.pointsPerSecondLeft;
      state.screen = 'win';
      refreshButtons();
      sfx.win();
      announce(`Level cleared. Score ${state.score}.`);
    }
  } else {
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - RULES.missPenaltySeconds);
    state.shake = 1;
    state.missFlash = { x: hit.x, y: hit.y, right: hit.right, at: state.now };
    sfx.miss();
    announce(`Not a difference. Minus ${RULES.missPenaltySeconds} seconds.`);
  }
}

function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0 || state.hintCooldown > 0) return;
  const remaining = state.level.diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  // prefer a difference whose hint ring clears every gold find ring,
  // so the two signals never tangle; fall back to any remaining one
  const clear = remaining.filter((d) => state.level.diffs.every(
    (f) => !state.found.has(f.id)
      || Math.hypot(d.x - f.x, d.y - f.y) > d.r * 1.45 + f.r * 0.82,
  ));
  const pool = clear.length ? clear : remaining;
  const diff = pool[Math.floor(Math.random() * pool.length)];
  state.hintsLeft -= 1;
  state.hintCooldown = RULES.hintCooldownSeconds;
  state.hint = { id: diff.id, until: state.now + 3.2 };
  state.score = Math.max(0, state.score - RULES.hintCostPoints);
  sfx.hint();
  announce('Hint: look inside the pulsing ring.');
}

attachInput(canvas, {
  onTap(x, y) {
    if (state.screen === 'play') { tapPanel(x, y); return; }
    const button = state.buttons.find(
      (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
    );
    if (button) { sfx.click(); button.action(); }
  },
  onHover(x, y) {
    state.hover = state.buttons.findIndex(
      (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
    );
    canvas.style.cursor = state.screen === 'play' || state.hover >= 0 ? 'pointer' : 'default';
  },
  onKey(key) {
    if (key === 'm') { announce(toggleMute() ? 'Sound off.' : 'Sound on.'); return; }
    if (key === 'h') useHint();
    if (key === 'p' || key === 'escape') {
      if (state.screen === 'play') { state.screen = 'pause'; refreshButtons(); }
      else if (state.screen === 'pause') { state.screen = 'play'; refreshButtons(); }
    }
    if (key === 'r' && state.screen !== 'menu') startLevel(state.levelIndex);
    if ((key === 'enter' || key === ' ') && state.screen !== 'play' && state.buttons[0]) {
      state.buttons[0].action();
    }
    // 1 / 2 / 3 jump straight into a level from the menu
    if (state.screen === 'menu' && ['1', '2', '3'].includes(key)) {
      sfx.click();
      startLevel(Number(key) - 1);
    }
  },
});

// ---- deterministic screenshot staging: ?shot=cover|level2|level3|menu&seed=N
function stageShot(name) {
  state.frozen = true;
  if (name === 'menu') { toMenu(); state.now = 1; return; }
  if (name === 'level2') {
    // the urgent frame: under 20 seconds the bar runs red and pulses
    // and the clock itself turns red — time pressure, shown not told.
    // now is picked so the pulse sits at its brightest in a still.
    startLevel(1);
    state.score = 500;
    state.timeLeft = 14;
    for (const id of ['sun', 'sail', 'barrel']) {
      state.found.add(id); state.foundAt[id] = 0;
    }
    state.lastFind = 'A barrel turned teal';
    state.lastFindAt = 0.2;
    state.now = 0.87;
    return;
  }
  if (name === 'level3') {
    // the third set mid-game: 6 of 10 found, and the hint ring up on
    // the kite — clear of every gold ring — with its cooldown ticking
    // in the header, so hints visibly behave instead of revealing all
    startLevel(2);
    state.score = 760;
    state.timeLeft = 132;
    for (const id of ['cloud', 'bunting', 'apples', 'cushion', 'mushroom', 'sandwich']) {
      state.found.add(id); state.foundAt[id] = 0;
    }
    state.hintsLeft = 2;
    state.hintCooldown = 9;
    state.hint = { id: 'kite', until: 99 };
    state.lastFind = 'The mushroom cap changed colour';
    state.lastFindAt = 1.4;
    state.now = 2;
    return;
  }
  startLevel(0);
  state.score = 300;
  state.timeLeft = 104;
  for (const id of ['moon', 'sign', 'cat']) {
    state.found.add(id); state.foundAt[id] = 0;
  }
  state.lastFind = 'The cat slipped away';
  state.lastFindAt = 1.4;
  state.now = 2;
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot);
else toMenu();

window.__spot = {
  state,
  startLevel,
  tapPanel,
  useHint,
  diffScreenPos(id, right = true) {
    const panel = right ? PANEL_RIGHT : PANEL_LEFT;
    const d = state.level.diffs.find((v) => v.id === id);
    return d ? { x: panel.x + d.x, y: panel.y + d.y } : null;
  },
};

let last = performance.now();
let lastTickSecond = -1;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (!state.frozen) {
    state.now += dt;
    if (state.screen === 'play') {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      state.hintCooldown = Math.max(0, state.hintCooldown - dt);
      state.shake = Math.max(0, state.shake - dt * 3.2);
      const whole = Math.ceil(state.timeLeft);
      if (whole <= 10 && whole !== lastTickSecond && whole > 0) {
        lastTickSecond = whole;
        sfx.tick();
      }
      if (state.timeLeft <= 0) {
        state.screen = 'lose';
        refreshButtons();
        sfx.lose();
        announce('Time ran out.');
      }
    }
  }
  drawBackdrop(ctx);
  if (state.screen !== 'menu') {
    drawHeader(ctx, state);
    drawPanels(ctx, state);
  } else {
    // menu keeps a dimmed market behind the title
    drawPanels(ctx, state);
  }
  drawToast(ctx, state);
  drawOverlay(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
