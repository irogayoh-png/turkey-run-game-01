// The turkey: movement, jumping, sprinting, dashing and hiding.
// One job: the player's body and its choices — nothing here draws or scores.
import { TURKEY, GROUND_Y } from './config.js';

export function createTurkey() {
  return {
    x: 320, y: GROUND_Y - TURKEY.h, vx: 0, vy: 0, w: TURKEY.w, h: TURKEY.h,
    onGround: true, hidden: false, stamina: TURKEY.maxStamina,
    dashTimer: 0, dashCooldown: 0, invulnerable: 0, runPhase: 0, facing: 1,
  };
}

export function updateTurkey(t, input, dt, audio, world) {
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  // Read the key set directly: real key events and the playtest hook both
  // write the same set, so the turkey answers either one.
  const left = input.keys.has('a') || input.keys.has('ArrowLeft');
  const right = input.keys.has('d') || input.keys.has('ArrowRight');
  const moving = left || right;
  const sprinting = (input.keys.has('Shift') || input.sprint) && t.stamina > 1 && moving;
  let target = 0;
  if (left) target = -(sprinting ? TURKEY.sprintSpeed : TURKEY.runSpeed);
  if (right) target = (sprinting ? TURKEY.sprintSpeed : TURKEY.runSpeed);
  // A turkey that never moves gets caught: the world scrolls forward, so the
  // player must keep running right to stay ahead of the farmer.
  if (!moving) target = TURKEY.runSpeed * 0.55;
  if (t.hidden) target = 0;
  if (sprinting && (input.left || input.right)) t.stamina = Math.max(0, t.stamina - TURKEY.sprintDrain * dt);
  else t.stamina = Math.min(TURKEY.maxStamina, t.stamina + TURKEY.staminaRegen * dt);
  if (input.consumeDash() && t.dashCooldown <= 0 && t.stamina >= TURKEY.dashCost && !t.hidden) {
    t.dashTimer = TURKEY.dashTime; t.dashCooldown = 0.9;
    t.stamina -= TURKEY.dashCost; audio.dash();
  }
  if (t.dashTimer > 0) { t.dashTimer -= dt; t.vx = TURKEY.dashSpeed; }
  else {
    const diff = target - t.vx;
    const step = Math.max(-TURKEY.accel * dt, Math.min(TURKEY.accel * dt, diff));
    t.vx += step;
  }
  if (input.consumeJump() && t.onGround && !t.hidden) { t.vy = -TURKEY.jumpSpeed; t.onGround = false; audio.jump(); }
  t.vy += TURKEY.gravity * dt;
  t.x += t.vx * dt; t.y += t.vy * dt;
  if (t.y >= GROUND_Y - t.h) { t.y = GROUND_Y - t.h; t.vy = 0; t.onGround = true; }
  if (t.x < 40) t.x = 40;
  if (t.x > 900) t.x = 900;
  t.runPhase += Math.abs(t.vx) * dt * 0.045;
  // Hiding only works inside a haystack, and only while standing still-ish.
  const hay = world.haystacks.find((h) => Math.abs((t.x + t.w / 2) - (h.x + h.w / 2)) < h.w / 2 + 20 && t.onGround);
  const wantHide = (input.keys.has('s') || input.keys.has('ArrowDown') || input.hide) && hay && Math.abs(t.vx) < 120;
  if (wantHide && !t.hidden) audio.hide();
  t.hidden = !!wantHide;
  t.hideSpot = hay || null;
  return t;
}

export function turkeyCenter(t) { return { x: t.x + t.w / 2, y: t.y + t.h / 2 }; }
