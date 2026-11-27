// The world: farmyard, barn and kitchen, with haystacks to hide in and
// corn to collect. One job: the scrolling scenery and the pickups in it.
import { GROUND_Y, VIEW_W } from './config.js';
import { range, chance } from './random.js';

export function createWorld(rng) {
  const world = { distanceM: 0, scrollX: 0, haystacks: [], corn: [], decor: [] };
  for (let i = 0; i < 14; i++) {
    world.decor.push({ x: i * 320 + range(rng, 0, 120), kind: i % 3 === 0 ? 'tree' : i % 3 === 1 ? 'pumpkin' : 'fencePost' });
  }
  return world;
}

export function stageFor(distanceM, stages) {
  return stages.find((s) => distanceM >= s.fromM && distanceM < s.toM) || stages[stages.length - 1];
}

export function updateWorld(world, rng, dt, scroll, distanceM) {
  world.distanceM = distanceM;
  world.scrollX += scroll * dt;
  for (const d of world.decor) {
    d.x -= scroll * dt * 0.6;
    if (d.x < -120) { d.x = VIEW_W + range(rng, 40, 260); d.kind = chance(rng, 0.4) ? 'pumpkin' : chance(rng, 0.5) ? 'tree' : 'fencePost'; }
  }
  // Keep one haystack and a trail of corn a little ahead of the turkey.
  const lastHay = world.haystacks[world.haystacks.length - 1];
  if (!lastHay || lastHay.x < 700) {
    const x = (lastHay ? lastHay.x : 900) + 620 + range(rng, 0, 260);
    world.haystacks.push({ x, y: GROUND_Y - 74, w: 110, h: 74 });
    for (let i = 0; i < 3; i++) world.corn.push({ x: x + 180 + i * 52, y: GROUND_Y - 46 - (i % 2) * 44, taken: false, bob: range(rng, 0, 6) });
  }
  for (const h of world.haystacks) h.x -= scroll * dt;
  for (const c of world.corn) { c.x -= scroll * dt; c.bob += dt * 3; }
  world.haystacks = world.haystacks.filter((h) => h.x > -200);
  world.corn = world.corn.filter((c) => c.x > -60 && !c.taken);
  return world;
}

export function collectCorn(world, turkey) {
  let got = 0;
  for (const c of world.corn) {
    if (!c.taken && Math.abs((c.x + 14) - (turkey.x + turkey.w / 2)) < 44 && Math.abs((c.y + 14) - (turkey.y + turkey.h / 2)) < 52) {
      c.taken = true; got++;
    }
  }
  return got;
}
