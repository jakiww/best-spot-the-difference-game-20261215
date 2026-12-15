// Everything the player sees: the header with the big counter and
// timer bar, the two picture panels, gold rings on found differences,
// the pulsing hint ring, and the menu / pause / win / lose overlays.

import { STAGE, PANEL_LEFT, PANEL_RIGHT, COLORS, RULES } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}

export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE.h);
  g.addColorStop(0, COLORS.night); g.addColorStop(1, COLORS.nightDeep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, STAGE.w, STAGE.h);
}

export function drawHeader(ctx, state) {
  const { level, found, timeLeft, score, hintsLeft, hintCooldown } = state;
  ctx.textBaseline = 'middle';
  // title + level name
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Lantern Market', 40, 34);
  ctx.fillStyle = '#cfc4ee';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText(`Level ${state.levelIndex + 1} · ${level.name}`, 40, 66);
  // the counter, big enough to read at thumbnail size; the number
  // still to find is gold so the eye lands on what is left to do
  const remain = level.diffs.length - found.size;
  ctx.font = 'bold 40px system-ui, sans-serif';
  const head = `${found.size} of ${level.diffs.length} found · `;
  const tail = `${remain} remain`;
  const headW = ctx.measureText(head).width;
  const tailW = ctx.measureText(tail).width;
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(head, STAGE.w / 2 - (headW + tailW) / 2, 36);
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(tail, STAGE.w / 2 - (headW + tailW) / 2 + headW, 36);
  ctx.textAlign = 'center';
  // find pips
  const pipW = 26, totalW = level.diffs.length * pipW;
  for (let i = 0; i < level.diffs.length; i++) {
    const x = STAGE.w / 2 - totalW / 2 + i * pipW + pipW / 2;
    ctx.beginPath(); ctx.arc(x, 72, 8, 0, 7);
    if (i < found.size) { ctx.fillStyle = COLORS.gold; ctx.fill(); }
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.4; ctx.stroke();
  }
  // score + hints, right side
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.paper;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`Score ${score}`, STAGE.w - 40, 32);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = hintCooldown > 0 ? '#8d82b8' : '#cfc4ee';
  const hintText = hintsLeft > 0
    ? (hintCooldown > 0 ? `Hint ready in ${Math.ceil(hintCooldown)}s` : `Hint (H) · ${hintsLeft} left`)
    : 'No hints left';
  ctx.fillText(hintText, STAGE.w - 40, 64);
  // timer bar: drains, turns red and pulses in the urgent window;
  // a tick every 30 seconds makes the pressure readable at a glance
  const frac = Math.max(0, timeLeft / level.time);
  const urgent = timeLeft <= RULES.urgentSeconds;
  ctx.fillStyle = 'rgba(255,246,227,.16)';
  rr(ctx, 40, 96, STAGE.w - 80, 20, 10); ctx.fill();
  const pulse = urgent ? 0.75 + 0.25 * Math.sin(state.now * 9) : 1;
  ctx.fillStyle = urgent ? `rgba(230,69,69,${pulse})` : COLORS.teal;
  if (frac > 0) { rr(ctx, 40, 96, (STAGE.w - 80) * frac, 20, 10); ctx.fill(); }
  ctx.fillStyle = 'rgba(23,15,51,.55)';
  for (let s = 30; s < level.time; s += 30) {
    ctx.fillRect(40 + (STAGE.w - 80) * (s / level.time) - 1, 98, 2, 16);
  }
  // the clock rides the bar; in the urgent window it turns red,
  // grows, and sits on a dark pill so the pressure reads in a still
  const mm = Math.floor(timeLeft / 60), ss = String(Math.floor(timeLeft % 60)).padStart(2, '0');
  ctx.textAlign = 'center';
  if (urgent) {
    ctx.fillStyle = 'rgba(23,15,51,.88)';
    rr(ctx, STAGE.w / 2 - 46, 92, 92, 28, 14); ctx.fill();
    ctx.strokeStyle = `rgba(230,69,69,${pulse})`; ctx.lineWidth = 2.4;
    rr(ctx, STAGE.w / 2 - 46, 92, 92, 28, 14); ctx.stroke();
    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 21px system-ui, sans-serif';
  } else {
    ctx.fillStyle = COLORS.paper;
    ctx.font = 'bold 16px system-ui, sans-serif';
  }
  ctx.fillText(`${mm}:${ss}`, STAGE.w / 2, 107);
  // footer help, yielding the strip to the find toast while it is up
  const toastUp = state.lastFind
    && state.now - (state.lastFindAt ?? -99) <= RULES.toastSeconds;
  if (!toastUp) {
    ctx.fillStyle = '#9a8fc4';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Click a difference in either picture · wrong click −5s · H hint · P pause · R restart · M mute', STAGE.w / 2, 688);
  }
}

export function drawPanels(ctx, state) {
  const { level, found, shake, hint, now } = state;
  const shakeX = shake > 0 ? Math.sin(now * 70) * 7 * shake : 0;
  for (const [panel, isRight] of [[PANEL_LEFT, false], [PANEL_RIGHT, true]]) {
    ctx.save();
    ctx.translate(shakeX, 0);
    // frame
    ctx.fillStyle = '#0f0a26';
    rr(ctx, panel.x - 6, panel.y - 6, panel.w + 12, panel.h + 12, 14); ctx.fill();
    ctx.strokeStyle = COLORS.goldDeep; ctx.lineWidth = 3;
    rr(ctx, panel.x - 6, panel.y - 6, panel.w + 12, panel.h + 12, 14); ctx.stroke();
    ctx.save();
    rr(ctx, panel.x, panel.y, panel.w, panel.h, 9); ctx.clip();
    ctx.translate(panel.x, panel.y);
    level.paint(ctx, (id) => isRight && level.diffs.some((d) => d.id === id));
    // gold rings on found differences, mirrored on both panels
    for (const d of level.diffs) {
      if (!found.has(d.id)) continue;
      const age = now - (state.foundAt[d.id] ?? 0);
      const pop = age < 0.35 ? 1 + 0.45 * (1 - age / 0.35) : 1;
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 5;
      ctx.shadowColor = 'rgba(255,201,60,.9)'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pop, 0, 7); ctx.stroke();
      ctx.shadowBlur = 0;
      // thin paper inner edge so the ring survives thumbnail shrink
      ctx.strokeStyle = 'rgba(255,246,227,.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pop - 3.4, 0, 7); ctx.stroke();
      ctx.fillStyle = COLORS.gold;
      ctx.beginPath(); ctx.arc(d.x + d.r * 0.58, d.y - d.r * 0.58, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(d.x + d.r * 0.58 - 5, d.y - d.r * 0.58);
      ctx.lineTo(d.x + d.r * 0.58 - 1.4, d.y - d.r * 0.58 + 4);
      ctx.lineTo(d.x + d.r * 0.58 + 5.4, d.y - d.r * 0.58 - 4.4);
      ctx.stroke();
    }
    // hint ring pulses around one unfound difference, labelled so it
    // never reads as just another gold find ring
    if (hint && now < hint.until) {
      const d = level.diffs.find((v) => v.id === hint.id);
      if (d) {
        const pulse = 1 + 0.1 * Math.sin(now * 7);
        ctx.strokeStyle = COLORS.hint; ctx.lineWidth = 4.5;
        ctx.shadowColor = 'rgba(255,143,171,.8)'; ctx.shadowBlur = 10;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 1.15 * pulse, 0, 7); ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
        const labelY = Math.max(16, d.y - d.r * 1.15 * pulse - 14);
        ctx.fillStyle = COLORS.hint;
        rr(ctx, d.x - 27, labelY - 11, 54, 22, 11); ctx.fill();
        ctx.fillStyle = COLORS.ink;
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('HINT', d.x, labelY + 1);
      }
    }
    // miss flash
    if (state.missFlash && now - state.missFlash.at < 0.45
        && state.missFlash.right === isRight) {
      const m = state.missFlash;
      ctx.strokeStyle = COLORS.red; ctx.lineWidth = 5; ctx.lineCap = 'round';
      const r = 15;
      ctx.beginPath();
      ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r);
      ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r);
      ctx.stroke();
      ctx.fillStyle = COLORS.red;
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('−5s', m.x, m.y - 30);
    }
    ctx.restore();
    ctx.restore();
  }
  // "ORIGINAL" / "CHANGED" tags so the pair reads instantly
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [panel, label] of [[PANEL_LEFT, 'ORIGINAL'], [PANEL_RIGHT, 'CHANGED']]) {
    ctx.fillStyle = 'rgba(15,10,38,.78)';
    rr(ctx, panel.x + panel.w / 2 - 62, panel.y + 10, 124, 27, 13); ctx.fill();
    ctx.fillStyle = COLORS.paper;
    ctx.fillText(label, panel.x + panel.w / 2, panel.y + 24);
  }
}

// The find toast: names what you just spotted, so a mark lands with
// words as well as a ring. Fades out over RULES.toastSeconds.
export function drawToast(ctx, state) {
  if (state.screen !== 'play' || !state.lastFind) return;
  const age = state.now - (state.lastFindAt ?? -99);
  if (age < 0 || age > RULES.toastSeconds) return;
  const alpha = age > RULES.toastSeconds - 0.6
    ? (RULES.toastSeconds - age) / 0.6 : 1;
  const rise = Math.min(1, age / 0.25);
  const y = 664 - 10 * rise;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 21px system-ui, sans-serif';
  const text = `✓ Found: ${state.lastFind}`;
  const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = COLORS.panel;
  rr(ctx, STAGE.w / 2 - w / 2, y - 21, w, 42, 21); ctx.fill();
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.2;
  rr(ctx, STAGE.w / 2 - w / 2, y - 21, w, 42, 21); ctx.stroke();
  ctx.fillStyle = COLORS.paper;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, STAGE.w / 2, y + 1);
  ctx.restore();
}

export function drawOverlay(ctx, state) {
  const { screen, level, score } = state;
  if (screen === 'play') return;
  ctx.fillStyle = 'rgba(16,10,38,.72)';
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (screen === 'menu') {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 76px Georgia, serif';
    ctx.fillText('Lantern Market', STAGE.w / 2, 168);
    ctx.fillStyle = COLORS.paper;
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Spot the difference — two pictures, a handful of quiet changes.', STAGE.w / 2, 232);
    state.buttons.forEach((b, i) => {
      const hover = state.hover === i;
      ctx.fillStyle = hover ? COLORS.gold : COLORS.panel;
      rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.6;
      rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
      ctx.fillStyle = hover ? COLORS.ink : COLORS.paper;
      ctx.font = 'bold 25px system-ui, sans-serif';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 - 12);
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillStyle = hover ? '#5a4310' : '#cfc4ee';
      ctx.fillText(b.sub, b.x + b.w / 2, b.y + b.h / 2 + 20);
    });
    ctx.fillStyle = '#9a8fc4';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Click a difference in either picture. Wrong clicks cost 5 seconds. Hints are precious.', STAGE.w / 2, 640);
    return;
  }
  const titles = {
    pause: ['Paused', 'The lanterns wait for you.'],
    win: ['Every difference found!', `${level.name} cleared · Score ${score}`],
    lose: ['Time ran out', `${state.found.size} of ${level.diffs.length} found in ${level.name} · Score ${score}`],
  };
  const [title, sub] = titles[screen];
  ctx.fillStyle = screen === 'lose' ? '#ff9d9d' : COLORS.gold;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(title, STAGE.w / 2, 268);
  ctx.fillStyle = COLORS.paper;
  ctx.font = '23px system-ui, sans-serif';
  ctx.fillText(sub, STAGE.w / 2, 330);
  if (screen === 'win' && state.lastFind) {
    ctx.fillStyle = '#cfc4ee';
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText(`Last one: ${state.lastFind}`, STAGE.w / 2, 368);
  }
  state.buttons.forEach((b, i) => {
    const hover = state.hover === i;
    ctx.fillStyle = hover ? COLORS.gold : COLORS.panel;
    rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.6;
    rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
    ctx.fillStyle = hover ? COLORS.ink : COLORS.paper;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
  });
}
