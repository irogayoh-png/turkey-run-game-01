// Hazards: glowing ovens, flying carving knives, fences and traps.
// One job: spawn them ahead of the turkey, move them, and test hits.
import { GROUND_Y } from './config.js';
import { range, chance } from './random.js';

export function createHazards() { return { list: [], knifeTimer: 1.2, nextSpawnX: 900 }; }

export function spawnHazardSet(h, rng, stage, distanceM) {
  const x = h.nextSpawnX;
  const roll = rng();
  if (stage.id === 3 || roll < 0.42) {
    h.list.push({ kind: 'oven', x, y: GROUND_Y - 92, w: 96, h: 92, heat: 0, passed: false });
  } else if (roll < 0.72) {
    h.list.push({ kind: 'fence', x, y: GROUND_Y - 64, w: 34, h: 64, passed: false });
  } else {
    h.list.push({ kind: 'trap', x, y: GROUND_Y - 18, w: 70, h: 18, passed: false });
  }
  if (stage.id >= 2 && chance(rng, 0.5)) {
    h.list.push({ kind: 'oven', x: x + 190, y: GROUND_Y - 92, w: 96, h: 92, heat: 0, passed: false });
  }
  h.nextSpawnX = x + stage.hazardGap + range(rng, 0, 140);
  return h;
}

export function updateHazards(h, rng, dt, scroll, stage, turkey) {
  h.knifeTimer -= dt;
  if (h.knifeTimer <= 0) {
    h.knifeTimer = stage.knifeRate + range(rng, -0.3, 0.5);
    h.list.push({
      kind: 'knife', x: turkey.x + 700 + range(rng, 0, 200), y: 190 + range(rng, 0, 260),
      w: 74, h: 20, vx: -420 - stage.id * 30, vy: 60, spin: 0, passed: false,
    });
  }
  for (const z of h.list) {
    z.heat = (z.heat || 0) + dt;
    if (z.kind === 'knife') { z.x += z.vx * dt; z.y += z.vy * dt; z.spin += dt * 9; if (z.y > 560) z.vy = -Math.abs(z.vy); }
    else z.x -= scroll * dt;
    // Near miss: a knife that whistles past without touching scores a bonus.
    if (!z.passed && z.x + z.w < turkey.x) {
      z.passed = true;
      if (z.kind === 'knife' && Math.abs(z.y - turkey.y) < 90) return 'nearMiss';
    }
  }
  h.list = h.list.filter((z) => z.x > -220 && z.x < 2200);
  return null;
}

export function hazardHit(h, turkey) {
  if (turkey.invulnerable > 0 || turkey.hidden) return null;
  const tc = { x: turkey.x + 12, y: turkey.y + 10, w: turkey.w - 24, h: turkey.h - 14 };
  for (const z of h.list) {
    // Forgiving hitboxes: shrink every hazard by 12 px a side and 10 px on top.
    const zx = z.x + 12, zw = z.w - 24, zy = z.y + 10, zh = z.h - 10;
    const overlap = tc.x < zx + zw && tc.x + tc.w > zx && tc.y < zy + zh && tc.y + tc.h > zy;
    if (overlap) return z;
  }
  return null;
}
