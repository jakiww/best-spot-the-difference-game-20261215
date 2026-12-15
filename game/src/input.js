// Pointer and keyboard input, translated into stage coordinates so
// the game logic never deals with CSS pixels or devicePixelRatio.

import { STAGE } from './config.js';

export function attachInput(canvas, handlers) {
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE.w,
      y: ((event.clientY - rect.top) / rect.height) * STAGE.h,
    };
  }
  canvas.addEventListener('pointerdown', (event) => {
    const p = toStage(event);
    handlers.onTap(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toStage(event);
    handlers.onHover(p.x, p.y);
  });
  // a right-click is a study click, never a browser menu over the art
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;  // holding H must not burn every hint
    const key = event.key.toLowerCase();
    if (['h', 'p', 'r', 'm', 'escape', 'enter', ' ', '1', '2', '3'].includes(key)) {
      event.preventDefault();
      handlers.onKey(key);
    }
  });
}
