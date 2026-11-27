// Particles: feathers, embers, sparks and corn sparkles. One job: small
// bursts that make a hit, a pickup or a narrow escape feel immediate.
export function createParticles() { return { list: [] }; }

export function burst(p, x, y, kind, n) {
  for (let i = 0; i < (n || 12); i++) {
    const a = Math.random() * Math.PI * 2; const sp = 60 + Math.random() * 220;
    p.list.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.5 + Math.random() * 0.5, maxLife: 1, kind, size: 3 + Math.random() * 6,
    });
  }
}
export function feathers(p, x, y) { burst(p, x, y, 'feather', 16); }
export function embers(p, x, y) { burst(p, x, y, 'ember', 8); }
export function sparkle(p, x, y) { burst(p, x, y, 'sparkle', 10); }

export function updateParticles(p, dt) {
  for (const q of p.list) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; q.life -= dt; }
  p.list = p.list.filter((q) => q.life > 0);
  return p;
}
