// Gobble Dash — tuning, stages and text. One job: every number and label
// the rest of the game reads, so balancing never hides inside game logic.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const ESCAPE_DISTANCE_M = 1200;
export const START_LIVES = 3;

export const TURKEY = {
  w: 64, h: 58, runSpeed: 265, sprintSpeed: 395, accel: 2400,
  jumpSpeed: 640, gravity: 1750, maxStamina: 100, sprintDrain: 34,
  staminaRegen: 22, dashSpeed: 620, dashCost: 22, dashTime: 0.22,
};

export const FARMER = {
  w: 74, h: 96, chaseSpeed: 218, searchSpeed: 120, cornerSpeed: 262,
  catchDistance: 52, spotRange: 430, loseRange: 560,
};

// Stages grow harder: farmyard, then barn, then the kitchen itself.
export const STAGES = [
  { id: 1, name: 'STAGE 1 — FARMYARD', fromM: 0, toM: 400, sky: '#f7b267', ground: '#8a5a2b',
    hazardGap: 430, knifeRate: 3.4, farmerBoost: 0, blurb: 'Dawn on the farm. Run before the farmer wakes!' },
  { id: 2, name: 'STAGE 2 — THE BARN', fromM: 400, toM: 800, sky: '#e07a4a', ground: '#6e4423',
    hazardGap: 370, knifeRate: 2.8, farmerBoost: 18, blurb: 'Through the barn — hay to hide in, fences to jump!' },
  { id: 3, name: 'STAGE 3 — THE KITCHEN', fromM: 800, toM: 1200, sky: '#c94f3d', ground: '#4a2c1e',
    hazardGap: 310, knifeRate: 2.2, farmerBoost: 36, blurb: 'The kitchen! Ovens glow, knives fly — escape!' },
];

export const SCORE = { perMetre: 10, corn: 50, nearMiss: 25, hideBonus: 40, stageBonus: 300 };

export const HELP_LINES = [
  'Move: A / D or Arrow keys — Jump: W / Up / Space',
  'Sprint: hold Shift (stamina) — Dash: click the mouse',
  'Hide: press S / Down inside a haystack when the farmer is near',
  'Dodge ovens and carving knives. Outrun the farmer to 1200 m!',
];
