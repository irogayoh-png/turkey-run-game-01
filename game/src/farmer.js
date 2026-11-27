// Farmer Gus: the chaser. One job: chase, search and corner the turkey.
// He is slower than a sprinting turkey but faster than a dawdling one, so
// standing still is a losing strategy and hiding is a real choice.
import { FARMER } from './config.js';

export function createFarmer() {
  return {
    x: 90, y: 504, w: FARMER.w, h: FARMER.h, state: 'chase', // chase | search | corner
    alert: 0, searchTimer: 0, cornerTimer: 0, stepPhase: 0, shout: '',
    gap: 230, // pixels between turkey centre and farmer centre; THE chase.
  };
}

export function updateFarmer(f, turkey, dt, stage, audio) {
  // Gap-based chase: the farmer gains when the turkey dawdles and loses
  // ground when it sprints. Standing still (vx ~146) loses ~70 px/s, so
  // idling is caught in a few seconds; sprinting (vx 395) gains ~175 px/s.
  const wasState = f.state;
  if (turkey.invulnerable > 0) {
    // Breathing room after a hit: the farmer hesitates, so one mistake
    // does not chain straight into the next catch.
    f.state = 'chase'; f.gap = Math.min(420, f.gap + 45 * dt);
    f.alert = Math.max(18, f.alert - 10 * dt);
  } else if (turkey.hidden) {
    // He lost the trail: he searches the haystacks, giving the turkey air.
    f.state = 'search'; f.searchTimer += dt;
    f.gap = Math.min(420, f.gap + 55 * dt);
    f.alert = Math.max(0, f.alert - 22 * dt);
    if (f.searchTimer > 2.4) { f.state = 'chase'; f.searchTimer = 0; f.alert = 35; }
  } else if (f.gap < 190) {
    // Close in: he corners, cutting off the escape route.
    f.state = 'corner'; f.cornerTimer += dt;
    f.gap += (turkey.vx - (FARMER.cornerSpeed + stage.farmerBoost)) * dt;
    f.alert = Math.min(100, f.alert + 55 * dt);
    if (f.cornerTimer > 1.6) { f.cornerTimer = 0; f.state = 'chase'; }
  } else {
    f.state = 'chase';
    const speed = FARMER.chaseSpeed + stage.farmerBoost + (f.gap > FARMER.loseRange ? 26 : 0);
    f.gap += (turkey.vx - speed) * dt;
    f.alert = Math.max(18, Math.min(100, f.alert + (f.gap < FARMER.spotRange ? 12 : -8) * dt));
  }
  f.gap = Math.max(46, Math.min(620, f.gap));
  f.x = (turkey.x + turkey.w / 2) - f.gap - f.w / 2;
  if (f.state !== wasState && f.state === 'corner') { f.shout = 'GOTCHA, DINNER!'; audio.alarm(); }
  if (f.state === 'search') f.shout = 'Where did that bird go…?';
  if (f.state === 'chase') f.shout = 'Come back here, turkey!';
  f.stepPhase += dt * 9;
  f.y = 600 - f.h;
  return f.gap;
}

export function farmerCatches(f, turkey) {
  if (turkey.hidden || turkey.invulnerable > 0) return false;
  return Math.abs((turkey.x + turkey.w / 2) - (f.x + f.w / 2)) < FARMER.catchDistance
    && Math.abs(turkey.y - f.y) < 70;
}
