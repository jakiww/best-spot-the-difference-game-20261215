// The three pictures worth studying. Each painter draws one rich
// procedural scene into a 580x500 panel; `has(id)` is true only for
// the right-hand panel, where that difference is applied. Everything
// else reseeds identically, so the panels match except by design.

import { mulberry32, pick, range } from './rng.js';

const W = 580, H = 500;

function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function stars(ctx, rand, n, maxY = 190) {
  ctx.fillStyle = '#ffeec2';
  for (let i = 0; i < n; i++) {
    const x = rand() * W, y = rand() * maxY, r = range(rand, 0.8, 2.5);
    ctx.globalAlpha = range(rand, 0.35, 1);
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    if (r > 2.1) {  // a few stars sparkle with a cross glint
      ctx.strokeStyle = 'rgba(255,238,194,.55)'; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

function lantern(ctx, x, y, r, color) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 2.6);
  glow.addColorStop(0, color + 'aa'); glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 7); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(60,20,10,.45)'; ctx.lineWidth = 1.4;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * k) + 1.5, r, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(x - r * 0.4, y - r - 3, r * 0.8, 4);
  ctx.fillRect(x - r * 0.4, y + r - 1, r * 0.8, 4);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + r + 3); ctx.lineTo(x, y + r + 13); ctx.stroke();
}

function lanternString(ctx, x0, y0, x1, y1, sag, count, colors, swapIndex = -1, swapColor = null) {
  ctx.strokeStyle = 'rgba(20,12,40,.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    ctx.strokeStyle = 'rgba(20,12,40,.8)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 8); ctx.stroke();
    lantern(ctx, x, y + 24, 13, i === swapIndex && swapColor ? swapColor : colors[i % colors.length]);
  }
}

function stall(ctx, x, y, w, awningA, awningB, body) {
  // posts + counter + striped awning
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(x + 6, y, 8, 150); ctx.fillRect(x + w - 14, y, 8, 150);
  ctx.fillStyle = body;
  ctx.fillRect(x, y + 92, w, 58);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  for (let i = 1; i < 5; i++) ctx.fillRect(x + (w / 5) * i - 1, y + 92, 2, 58);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x - 4, y + 84, w + 8, 10);
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? awningA : awningB;
    const sx = x - 10 + ((w + 20) / stripes) * i;
    ctx.beginPath();
    ctx.moveTo(sx, y + 26); ctx.lineTo(sx + (w + 20) / stripes, y + 26);
    ctx.lineTo(sx + (w + 20) / stripes - 4, y - 16); ctx.lineTo(sx + 4, y - 16);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + (w + 20) / stripes / 2, y + 26, (w + 20) / stripes / 2, 0, Math.PI); ctx.fill();
  }
}

function jar(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y);
  ctx.quadraticCurveTo(x - 13 * s, y - 22 * s, x - 6 * s, y - 30 * s);
  ctx.lineTo(x + 6 * s, y - 30 * s);
  ctx.quadraticCurveTo(x + 13 * s, y - 22 * s, x + 9 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fillRect(x - 6 * s, y - 26 * s, 3.4 * s, 20 * s);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 7 * s, y - 34 * s, 14 * s, 5 * s);
}

function crate(ctx, x, y, s, fruit) {
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x, y, 54 * s, 36 * s);
  ctx.strokeStyle = '#5f3c1a'; ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(x, y, 54 * s, 36 * s);
  ctx.beginPath(); ctx.moveTo(x, y + 12 * s); ctx.lineTo(x + 54 * s, y + 12 * s);
  ctx.moveTo(x, y + 24 * s); ctx.lineTo(x + 54 * s, y + 24 * s); ctx.stroke();
  ctx.fillStyle = fruit;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(x + (9 + i * 9.5) * s, y - 3 * s, 6 * s, 0, 7); ctx.fill();
  }
}

function cat(ctx, x, y, s, color = '#2b2135') {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, 20 * s, 12 * s, 0, 0, 7); ctx.fill();      // body
  ctx.beginPath(); ctx.arc(x + 18 * s, y - 10 * s, 10 * s, 0, 7); ctx.fill();   // head
  for (const d of [-6, 5]) {                                                    // ears
    ctx.beginPath();
    ctx.moveTo(x + (18 + d) * s, y - 17 * s);
    ctx.lineTo(x + (21 + d) * s, y - 27 * s);
    ctx.lineTo(x + (25 + d) * s, y - 16 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = color; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath();                                                              // tail up
  ctx.moveTo(x - 18 * s, y - 4 * s);
  ctx.quadraticCurveTo(x - 32 * s, y - 22 * s, x - 24 * s, y - 36 * s);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x + 21 * s, y - 11 * s, 1.8 * s, 0, 7); ctx.fill(); // eye
}

function sign(ctx, x, y, w, text, bg, fg) {
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x, y, w, 40, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 21);
}

function crowd(ctx, rand, y, n, dark) {
  // Market-goers as rim-lit silhouettes: dark bodies, but a warm edge
  // from the stall lamps so the foreground reads at thumbnail size
  // instead of sinking into the ground.
  for (let i = 0; i < n; i++) {
    const x = 14 + rand() * (W - 28);
    const h = range(rand, 34, 56);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(x, y - h, 8.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x - 10, y - h + 7, 20, h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,201,60,.38)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y - h, 8.5, -2.5, -0.5); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 10, y - h + 14); ctx.lineTo(x - 10, y - 4);
    ctx.stroke();
  }
}

function ground(ctx, y, color, rand) {
  ctx.fillStyle = color; ctx.fillRect(0, y, W, H - y);
  // warm pools of lamplight on the cobbles, brighter near the stalls
  for (let i = 0; i < 46; i++) {
    const py = y + 8 + rand() * (H - y - 14);
    ctx.fillStyle = `rgba(255,220,160,${0.16 - (py - y) / (H - y) * 0.09})`;
    ctx.beginPath();
    ctx.ellipse(rand() * W, py, range(rand, 12, 38), 3.4, 0, 0, 7);
    ctx.fill();
  }
}

// ---------------------------------------------------------------- level 1
function paintMarket(ctx, has) {
  const rand = mulberry32(1101);
  sky(ctx, '#1c1445', '#4a2a6b');
  stars(ctx, rand, 90);
  // moon: full on the left, crescent on the right (difference)
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(505, 62, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(210,170,90,.5)';
  ctx.beginPath(); ctx.arc(494, 52, 6, 0, 7); ctx.arc(516, 74, 4.4, 0, 7); ctx.fill();
  if (has('moon')) {
    ctx.fillStyle = '#241a52';
    ctx.beginPath(); ctx.arc(521, 54, 26, 0, 7); ctx.fill();
  }
  // rooftops silhouette
  ctx.fillStyle = '#2a1c52';
  ctx.beginPath();
  ctx.moveTo(0, 210); ctx.lineTo(70, 168); ctx.lineTo(150, 210); ctx.lineTo(240, 160);
  ctx.lineTo(330, 210); ctx.lineTo(430, 172); ctx.lineTo(580, 216); ctx.lineTo(580, 500);
  ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();
  // lantern strings; the middle lantern changes colour (difference)
  lanternString(ctx, -6, 66, 300, 44, 66, 6, ['#e64545', '#ffc93c', '#ff8c42']);
  lanternString(ctx, 280, 40, 586, 74, 60, 6, ['#ff8c42', '#e64545', '#ffc93c'],
    has('lantern') ? 2 : -1, '#2ec4b6');
  ground(ctx, 408, '#33204f', rand);
  // left stall: tea
  stall(ctx, 34, 252, 210, '#e64545', '#fff1d6', '#7a3b2e');
  sign(ctx, 84, 196, 110, has('sign') ? 'PIE' : 'TEA', '#fff1d6', '#7a3b2e');
  jar(ctx, 72, 336, 1, '#2ec4b6');
  if (!has('jar')) jar(ctx, 118, 336, 1.15, '#e64545');   // a jar vanishes
  jar(ctx, 164, 336, 0.92, '#ffc93c');
  jar(ctx, 206, 336, 1.05, '#9b5de5');
  crate(ctx, 52, 420, 1, '#ff8c42');
  crate(ctx, 128, 428, 0.9, '#e64545');
  // right stall: fruit
  stall(ctx, 336, 252, 210, '#2ec4b6', '#fff1d6', '#274156');
  sign(ctx, 392, 196, 98, 'FRUIT', '#fff1d6', '#274156');
  crate(ctx, 356, 306, 0.92, '#ffc93c');
  crate(ctx, 424, 306, 0.92, '#7bc950');
  crate(ctx, 486, 306, 0.92, '#e64545');
  crate(ctx, 386, 424, 1, '#9b5de5');
  // cat on a crate, gone on the right (difference)
  crate(ctx, 468, 428, 0.95, '#ff8c42');
  if (!has('cat')) cat(ctx, 492, 414, 1);
  crowd(ctx, rand, 492, 9, 'rgba(16,9,36,.55)');
}

// ---------------------------------------------------------------- level 2
function boat(ctx, x, y, s, hull, sail, flagColor) {
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(x - 62 * s, y); ctx.lineTo(x + 62 * s, y);
  ctx.lineTo(x + 44 * s, y + 26 * s); ctx.lineTo(x - 44 * s, y + 26 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x - 62 * s, y, 124 * s, 5 * s);
  ctx.strokeStyle = '#4a2c17'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 104 * s); ctx.stroke();
  // rigging from the masthead down to bow and stern
  ctx.strokeStyle = 'rgba(43,33,53,.65)'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(x, y - 102 * s); ctx.lineTo(x + 58 * s, y - 2 * s);
  ctx.moveTo(x, y - 102 * s); ctx.lineTo(x - 58 * s, y - 2 * s);
  ctx.moveTo(x, y - 78 * s); ctx.lineTo(x + 40 * s, y - 2 * s);
  ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(x + 4 * s, y - 100 * s); ctx.lineTo(x + 4 * s, y - 8 * s);
  ctx.lineTo(x + 52 * s, y - 8 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 92 * s); ctx.lineTo(x - 4 * s, y - 8 * s);
  ctx.lineTo(x - 42 * s, y - 8 * s); ctx.closePath(); ctx.fill();
  if (flagColor) {
    ctx.fillStyle = flagColor;
    ctx.beginPath();
    ctx.moveTo(x, y - 104 * s); ctx.lineTo(x + 26 * s, y - 97 * s); ctx.lineTo(x, y - 90 * s);
    ctx.closePath(); ctx.fill();
  }
}

function paintHarbor(ctx, has) {
  const rand = mulberry32(2202);
  sky(ctx, '#3a2a6b', '#e8734a');
  stars(ctx, rand, 34, 120);
  // dusk cloud bands catching the last light, identical in both
  // panels so the upper sky carries mood without hiding a difference
  const band = (x, y, w, color) => {
    ctx.fillStyle = color;
    for (const [dx, dy, rx] of [[0, 0, w / 2], [-w / 3, 5, w / 3.4], [w / 3, 4, w / 3.8]]) {
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, rx, 9, 0, 0, 7); ctx.fill();
    }
  };
  band(150, 52, 240, 'rgba(122,74,123,.55)');
  band(430, 36, 260, 'rgba(90,58,120,.5)');
  band(300, 96, 300, 'rgba(232,115,74,.34)');
  band(96, 138, 190, 'rgba(255,150,90,.30)');
  band(492, 118, 200, 'rgba(160,84,110,.38)');
  band(250, 176, 340, 'rgba(255,170,100,.22)');
  // far shore lights pricking the horizon on the left
  for (let i = 0; i < 16; i++) {
    const lx = 18 + i * 21 + (i % 3) * 4;
    ctx.fillStyle = 'rgba(255,220,150,.85)';
    ctx.beginPath(); ctx.arc(lx, 282 - (i % 4), 1.9, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,205,140,.28)';
    ctx.fillRect(lx - 1, 288, 2, 9);
  }
  // one distant sail on the horizon, a dark silhouette with a lamp
  ctx.fillStyle = 'rgba(44,33,84,.9)';
  ctx.beginPath();
  ctx.moveTo(330, 284); ctx.lineTo(330, 244); ctx.lineTo(352, 284);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(326, 284); ctx.lineTo(326, 254); ctx.lineTo(310, 284);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(306, 284, 52, 5);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(330, 242, 2.6, 0, 7); ctx.fill();
  // low sun; smaller and paler on the right (difference)
  const sunR = has('sun') ? 26 : 36;
  const glow = ctx.createRadialGradient(128, 252, 4, 128, 252, 130);
  glow.addColorStop(0, 'rgba(255,190,90,.85)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 110, 300, 300);
  ctx.fillStyle = has('sun') ? '#ffb37a' : '#ffd166';
  ctx.beginPath(); ctx.arc(128, 252, sunR, 0, 7); ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 286, 0, H);
  sea.addColorStop(0, '#7a4a7b'); sea.addColorStop(0.25, '#3d3a75'); sea.addColorStop(1, '#23204f');
  ctx.fillStyle = sea; ctx.fillRect(0, 286, W, H - 286);
  ctx.strokeStyle = 'rgba(255,205,140,.5)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = rand() * W, y = 296 + rand() * 150, len = 12 + rand() * 34;
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // distant headland + lighthouse; its lamp goes dark (difference)
  ctx.fillStyle = '#2c2154';
  ctx.beginPath();
  ctx.moveTo(392, 290); ctx.quadraticCurveTo(470, 226, 580, 252);
  ctx.lineTo(580, 292); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4ead8'; ctx.fillRect(500, 168, 26, 84);
  ctx.fillStyle = '#e64545';
  ctx.fillRect(500, 186, 26, 15); ctx.fillRect(500, 216, 26, 15);
  ctx.fillStyle = '#33254d'; ctx.fillRect(496, 156, 34, 13);
  if (!has('lamp')) {
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath(); ctx.arc(513, 162, 6.5, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,226,122,.20)';
    ctx.beginPath();
    ctx.moveTo(513, 162); ctx.lineTo(392, 128); ctx.lineTo(392, 206);
    ctx.closePath(); ctx.fill();
  }
  // gulls; one extra on the right (difference)
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 2.6;
  const gulls = [[210, 92], [262, 70], [318, 104], [368, 78]];
  if (has('gull')) gulls.push([238, 128]);
  for (const [gx, gy] of gulls) {
    ctx.beginPath();
    ctx.arc(gx - 9, gy, 9, Math.PI * 1.12, Math.PI * 1.88);
    ctx.arc(gx + 9, gy, 9, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  // a smaller, farther flock high on the right, same in both panels
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = 'rgba(43,33,53,.75)';
  for (const [gx, gy] of [[428, 74], [462, 56], [492, 82], [398, 52]]) {
    ctx.beginPath();
    ctx.arc(gx - 6, gy, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.arc(gx + 6, gy, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  // boats: big sail changes stripe colour, small boat loses its flag
  boat(ctx, 196, 352, 1.18, '#8a3b2e', has('sail') ? '#2ec4b6' : '#fff1d6', '#e64545');
  boat(ctx, 428, 404, 0.82, '#274156', '#ffd9a0', has('flag') ? null : '#ffc93c');
  boat(ctx, 84, 430, 0.6, '#5b3a8a', '#e8defc', '#2ec4b6');
  // hull reflections shimmering under each boat
  ctx.fillStyle = 'rgba(255,205,140,.16)';
  for (const [rx, ry, rw] of [[196, 392, 120], [428, 436, 84], [84, 452, 62]]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, rw / 2, 5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(rx, ry + 11, rw / 3, 3.6, 0, 0, 7); ctx.fill();
  }
  // dock foreground with barrels; one barrel changes colour, rope coil vanishes
  ctx.fillStyle = '#4a3060'; ctx.fillRect(0, 452, W, 48);
  ctx.fillStyle = 'rgba(255,220,160,.14)'; ctx.fillRect(0, 452, W, 4);
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  for (let i = 0; i < 9; i++) ctx.fillRect(i * 68 + 30, 452, 3, 48);
  const barrel = (x, color) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, 408, 34, 46, 9); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(x, 419, 34, 4); ctx.fillRect(x, 439, 34, 4);
  };
  barrel(300, '#8a5a2b');
  barrel(340, has('barrel') ? '#2ec4b6' : '#a06a35');
  barrel(522, '#8a5a2b');
  if (!has('rope')) {
    ctx.strokeStyle = '#d9b380'; ctx.lineWidth = 5;
    for (const r of [17, 12, 7]) {
      ctx.beginPath(); ctx.ellipse(452, 446, r, r * 0.42, 0, 0, 7); ctx.stroke();
    }
  }
  lantern(ctx, 556, 392, 12, '#ffc93c');
  ctx.strokeStyle = '#241a45'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(556, 452); ctx.lineTo(556, 380); ctx.stroke();
}

// ---------------------------------------------------------------- level 3
function tree(ctx, x, y, s, leaf, fruitColor) {
  ctx.fillStyle = '#5a3a20';
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, y); ctx.lineTo(x - 3 * s, y - 74 * s);
  ctx.lineTo(x + 3 * s, y - 74 * s); ctx.lineTo(x + 7 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = leaf;
  for (const [dx, dy, r] of [[0, -108, 44], [-36, -84, 32], [36, -84, 32], [0, -72, 36]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = fruitColor;
  const rand = mulberry32(x * 7 + 13);
  for (let i = 0; i < 11; i++) {
    ctx.beginPath();
    ctx.arc(x + (rand() - 0.5) * 84 * s, y - (66 + rand() * 66) * s, 4.6 * s, 0, 7);
    ctx.fill();
  }
}

function flowerBed(ctx, rand, x, y, w, palette, swapAt = -1, swapColor = null) {
  ctx.fillStyle = '#3e7a3a';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, 17, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const fx = x + 8 + rand() * (w - 16);
    const fy = y - 4 - rand() * 15;
    ctx.strokeStyle = '#2f6130'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx, y + 4); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = i === swapAt && swapColor ? swapColor : pick(rand, palette);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.6, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, 7); ctx.fill();
  }
}

function paintGarden(ctx, has) {
  const rand = mulberry32(3303);
  sky(ctx, '#8fd0e8', '#eaf7d8');
  // sun with rays; one ray set shorter is too subtle — clouds instead:
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(66, 62, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(66 + Math.cos(a) * 40, 62 + Math.sin(a) * 40);
    ctx.lineTo(66 + Math.cos(a) * 54, 62 + Math.sin(a) * 54);
    ctx.stroke();
  }
  const cloud = (x, y, s) => {
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    for (const [dx, dy, r] of [[0, 0, 24], [-24, 6, 17], [24, 6, 18], [0, 9, 20]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
    }
  };
  cloud(210, 66, 1); cloud(408, 48, 0.8);
  if (!has('cloud')) cloud(520, 92, 0.72);            // a cloud drifts away
  // rolling hills
  ctx.fillStyle = '#8fce6e';
  ctx.beginPath(); ctx.ellipse(120, 330, 300, 130, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#79bd58';
  ctx.beginPath(); ctx.ellipse(480, 348, 320, 140, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6ab04c'; ctx.fillRect(0, 356, W, H - 356);
  // bunting between the trees; middle flag changes colour
  tree(ctx, 84, 372, 1.05, '#3e8a4a', '#e64545');
  tree(ctx, 500, 372, 1.05, '#357a42', has('apples') ? '#ffc93c' : '#e64545');
  ctx.strokeStyle = 'rgba(70,50,30,.75)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(96, 252); ctx.quadraticCurveTo(292, 322, 488, 252); ctx.stroke();
  const flagCols = ['#e64545', '#ffc93c', '#2ec4b6', '#ff8c42', '#9b5de5'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 292 + t * t * 488;
    const y = (1 - t) * (1 - t) * 252 + 2 * (1 - t) * t * 322 + t * t * 252;
    ctx.fillStyle = i === 5 && has('bunting') ? '#2b6cb0' : flagCols[i % flagCols.length];
    ctx.beginPath();
    ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 24);
    ctx.closePath(); ctx.fill();
  }
  // kite; its tail bows vanish on the right
  ctx.fillStyle = '#e64545';
  ctx.beginPath();
  ctx.moveTo(330, 84); ctx.lineTo(362, 122); ctx.lineTo(330, 168); ctx.lineTo(298, 122);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.moveTo(330, 84); ctx.lineTo(362, 122); ctx.lineTo(330, 122);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,30,.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(330, 168); ctx.quadraticCurveTo(306, 216, 332, 258);
  ctx.stroke();
  if (!has('kite')) {
    ctx.fillStyle = '#2ec4b6';
    for (const [bx, by] of [[320, 196], [318, 228]]) {
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx - 11, by - 6); ctx.lineTo(bx - 11, by + 6);
      ctx.moveTo(bx, by); ctx.lineTo(bx + 11, by - 6); ctx.lineTo(bx + 11, by + 6);
      ctx.fill();
    }
  }
  // picnic blanket + basket; cushion colour, sandwich count
  ctx.fillStyle = '#fff6e3'; ctx.fillRect(196, 428, 190, 56);
  ctx.fillStyle = '#e64545';
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
    if ((i + j) % 2 === 0) ctx.fillRect(196 + i * 38, 428 + j * 28, 38, 28);
  }
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.roundRect(262, 398, 58, 36, 6); ctx.fill();
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(291, 400, 20, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = has('cushion') ? '#2ec4b6' : '#9b5de5';
  ctx.beginPath(); ctx.roundRect(210, 438, 42, 30, 9); ctx.fill();
  ctx.fillStyle = '#f7dc9a';
  const sandwiches = has('sandwich') ? 2 : 3;
  for (let i = 0; i < sandwiches; i++) {
    ctx.beginPath();
    ctx.moveTo(332 + i * 20, 462); ctx.lineTo(346 + i * 20, 462); ctx.lineTo(339 + i * 20, 448);
    ctx.closePath(); ctx.fill();
  }
  // flower beds; one flower in the left bed turns blue
  flowerBed(ctx, mulberry32(41), 16, 468, 158, ['#e64545', '#ff8fab', '#ffc93c'],
    has('flower') ? 7 : -1, '#3a86ff');
  flowerBed(ctx, mulberry32(42), 404, 468, 160, ['#9b5de5', '#ff8c42', '#fff1d6']);
  // watering can + butterfly + mushroom + bee
  if (!has('can')) {
    ctx.fillStyle = '#2b6cb0';
    ctx.beginPath(); ctx.roundRect(428, 396, 34, 28, 5); ctx.fill();
    ctx.strokeStyle = '#2b6cb0'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(428, 404); ctx.lineTo(406, 392); ctx.stroke();
    ctx.beginPath(); ctx.arc(445, 396, 13, Math.PI, 0); ctx.stroke();
  }
  if (!has('butterfly')) {
    ctx.fillStyle = '#ff8fab';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(150 + d * 11, 300, 12, 8, d * 0.6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(150 + d * 9, 314, 9, 6.4, -d * 0.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#33254d';
    ctx.beginPath(); ctx.ellipse(150, 307, 3.4, 11, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#fff1d6'; ctx.fillRect(96, 402, 10, 16);
  ctx.fillStyle = has('mushroom') ? '#2ec4b6' : '#e64545';
  ctx.beginPath(); ctx.arc(101, 402, 17, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff6e3';
  for (const [dx, dy] of [[-8, -7], [5, -11], [10, -4]]) {
    ctx.beginPath(); ctx.arc(101 + dx, 402 + dy, 3, 0, 7); ctx.fill();
  }
  {
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath(); ctx.ellipse(452, 318, 11, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#33254d';
    ctx.fillRect(448, 311, 4, 14); ctx.fillRect(455, 312, 3.4, 12);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.ellipse(450, 306, 8, 4.6, -0.5, 0, 7); ctx.fill();
  }
  cat(ctx, 540, 452, 0.85, '#4a3a5a');
}

export const LEVELS = [
  {
    name: 'Night Market', time: 150, paint: paintMarket,
    diffs: [
      { id: 'moon', x: 505, y: 62, r: 40, what: 'The moon turned into a crescent' },
      { id: 'lantern', x: 408, y: 116, r: 36, what: 'A lantern changed colour' },
      { id: 'sign', x: 139, y: 216, r: 44, what: 'The tea sign now says PIE' },
      { id: 'jar', x: 118, y: 318, r: 36, what: 'A jar vanished from the counter' },
      { id: 'cat', x: 492, y: 400, r: 42, what: 'The cat slipped away' },
    ],
  },
  {
    name: 'Harbor at Dusk', time: 180, paint: paintHarbor,
    diffs: [
      { id: 'sun', x: 128, y: 252, r: 46, what: 'The sun shrank and paled' },
      { id: 'lamp', x: 513, y: 162, r: 36, what: 'The lighthouse lamp went dark' },
      { id: 'gull', x: 238, y: 128, r: 34, what: 'An extra gull joined the flock' },
      { id: 'sail', x: 228, y: 300, r: 48, what: 'The big sail changed colour' },
      { id: 'flag', x: 438, y: 330, r: 36, what: 'The small boat lost its flag' },
      { id: 'barrel', x: 357, y: 431, r: 36, what: 'A barrel turned teal' },
      { id: 'rope', x: 452, y: 446, r: 34, what: 'The rope coil is gone' },
    ],
  },
  {
    name: 'Garden Festival', time: 240, paint: paintGarden,
    diffs: [
      { id: 'cloud', x: 520, y: 92, r: 44, what: 'A cloud drifted away' },
      { id: 'bunting', x: 292, y: 298, r: 34, what: 'The middle bunting flag changed' },
      { id: 'kite', x: 319, y: 212, r: 40, what: 'The kite lost its tail bows' },
      { id: 'apples', x: 500, y: 282, r: 52, what: 'The apples turned golden' },
      { id: 'flower', x: 95, y: 452, r: 40, what: 'One flower turned blue' },
      { id: 'cushion', x: 231, y: 453, r: 36, what: 'The cushion changed colour' },
      { id: 'sandwich', x: 359, y: 455, r: 36, what: 'A sandwich was eaten' },
      { id: 'can', x: 432, y: 406, r: 38, what: 'The watering can is gone' },
      { id: 'butterfly', x: 150, y: 307, r: 34, what: 'The butterfly fluttered off' },
      { id: 'mushroom', x: 101, y: 396, r: 34, what: 'The mushroom cap changed colour' },
    ],
  },
];
