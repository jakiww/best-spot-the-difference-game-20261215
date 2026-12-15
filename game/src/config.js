// Lantern Market — shared layout, timing and scoring constants.
// The canvas is a fixed 1280x720 stage; the two picture panels sit
// side by side under a header that carries the counter and timer.

export const STAGE = { w: 1280, h: 720 };
export const PANEL = { w: 580, h: 500, y: 148 };
export const PANEL_LEFT = { x: 40, y: PANEL.y, w: PANEL.w, h: PANEL.h };
export const PANEL_RIGHT = { x: 660, y: PANEL.y, w: PANEL.w, h: PANEL.h };

export const RULES = {
  missPenaltySeconds: 5,     // a wrong click costs time, never a life
  hintCooldownSeconds: 12,   // hints behave: limited, and they cool down
  hintsPerLevel: 3,
  pointsPerFind: 100,
  pointsPerSecondLeft: 2,
  hintCostPoints: 40,
  urgentSeconds: 20,         // timer bar turns red and pulses below this
  comboWindowSeconds: 8,     // finds chained inside this window raise pitch
  toastSeconds: 2.6,         // how long the "Found: ..." toast stays up
};

export const COLORS = {
  ink: '#1d1430',
  paper: '#fff6e3',
  gold: '#ffc93c',
  goldDeep: '#e89b1c',
  red: '#e64545',
  teal: '#2ec4b6',
  night: '#241a45',
  nightDeep: '#170f33',
  hint: '#ff8fab',           // dashed hint ring, distinct from gold finds
  panel: 'rgba(29,20,48,.90)', // near-opaque card over the dimmed scene
};
