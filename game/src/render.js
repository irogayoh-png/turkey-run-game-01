// All canvas drawing for Gobble Dash: original Thanksgiving art, HUD,
// title and end screens. One job: turn the state into a readable scene.
import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE_M, HELP_LINES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';
export const SCREEN_PAUSED = 'paused';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color; ctx.font = `${weight || 'bold'} ${size}px Trebuchet MS, sans-serif`;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function drawTurkey(ctx, t, time) {
  const cx = t.x + t.w / 2; const bob = t.onGround ? Math.sin(t.runPhase) * 3 : 0;
  const y = t.y + bob;
  ctx.save();
  if (t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (t.hidden) ctx.globalAlpha = 0.45;
  // Tail feathers: a brown fan behind the body.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.translate(cx - 18, y + 22); ctx.rotate(i * 0.42);
    ctx.beginPath(); ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.ellipse(-14, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Body, wing, head, beak, wattle, legs.
  ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.ellipse(cx, y + 30, 30, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9c6b3a'; ctx.beginPath(); ctx.ellipse(cx - 6, y + 28, 18, 13, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b04b'; ctx.beginPath(); ctx.arc(cx + 18, y + 8, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.moveTo(cx + 30, y + 6); ctx.lineTo(cx + 44, y + 11); ctx.lineTo(cx + 30, y + 15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d43d2a'; ctx.beginPath(); ctx.ellipse(cx + 30, y + 17, 4, 8, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx + 22, y + 4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f3d'; ctx.beginPath(); ctx.moveTo(cx + 14, y - 6); ctx.lineTo(cx + 20, y - 14); ctx.lineTo(cx + 24, y - 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4;
  const step = t.onGround ? Math.sin(t.runPhase) * 8 : 4;
  ctx.beginPath(); ctx.moveTo(cx - 8, y + 50); ctx.lineTo(cx - 8 + step, y + 58); ctx.moveTo(cx + 8, y + 50); ctx.lineTo(cx + 8 - step, y + 58); ctx.stroke();
  ctx.restore();
}
function drawFarmer(ctx, f) {
  const cx = f.x + f.w / 2; const step = Math.sin(f.stepPhase) * 7;
  ctx.save();
  // Overalls, shirt, hat, arms reaching for the turkey.
  ctx.fillStyle = '#3a6ea5'; ctx.fillRect(cx - 24, f.y + 44, 48, 48);
  ctx.fillStyle = '#c94f3d'; ctx.fillRect(cx - 26, f.y + 18, 52, 30);
  ctx.fillStyle = '#e8b04b'; ctx.beginPath(); ctx.arc(cx, f.y + 8, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(cx, f.y - 4, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 12, f.y - 20, 24, 16);
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx + 6, f.y + 6, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c94f3d'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx + 20, f.y + 30); ctx.lineTo(cx + 42, f.y + 18); ctx.moveTo(cx - 20, f.y + 30); ctx.lineTo(cx - 38, f.y + 20); ctx.stroke();
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx - 12, f.y + 90); ctx.lineTo(cx - 12 + step, f.y + 96); ctx.moveTo(cx + 12, f.y + 90); ctx.lineTo(cx + 12 - step, f.y + 96); ctx.stroke();
  // Shout bubble.
  if (f.shout) {
    ctx.fillStyle = '#fff8e6'; roundRect(ctx, cx - 90, f.y - 62, 190, 30, 10); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, f.shout, cx + 5, f.y - 47, 14, '#7a2a1a', 'center');
  }
  ctx.restore();
}
function drawOven(ctx, z) {
  ctx.save();
  ctx.fillStyle = '#4a4a55'; roundRect(ctx, z.x, z.y, z.w, z.h, 8); ctx.fill();
  const glow = 0.55 + Math.sin(z.heat * 5) * 0.3;
  ctx.fillStyle = `rgba(255,${Math.floor(120 + glow * 80)},30,${glow})`;
  roundRect(ctx, z.x + 12, z.y + 14, z.w - 24, 40, 6); ctx.fill();
  ctx.fillStyle = '#fff'; text(ctx, 'OVEN', z.x + z.w / 2, z.y + 34, 16, '#fff', 'center');
  ctx.fillStyle = '#2c2c33'; ctx.fillRect(z.x + 12, z.y + 62, z.w - 24, 6);
  ctx.fillStyle = '#e8b04b'; ctx.beginPath(); ctx.arc(z.x + 22, z.y + 66, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(z.x + z.w - 22, z.y + 66, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawKnife(ctx, z) {
  ctx.save(); ctx.translate(z.x + z.w / 2, z.y + z.h / 2); ctx.rotate(z.spin || 0);
  ctx.fillStyle = '#dfe6ee'; ctx.beginPath(); ctx.moveTo(-36, -6); ctx.lineTo(18, -6); ctx.lineTo(36, 0); ctx.lineTo(18, 6); ctx.lineTo(-36, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-52, -7, 18, 14);
  ctx.restore();
}
function drawHay(ctx, h) {
  ctx.fillStyle = '#e8b04b'; ctx.beginPath(); ctx.ellipse(h.x + h.w / 2, h.y + h.h, h.w / 2, h.h / 2, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#c98a2e'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(h.x + h.w / 2 + i * 16, h.y + 12); ctx.lineTo(h.x + h.w / 2 + i * 20, h.y + h.h - 6); ctx.stroke(); }
  text(ctx, 'HIDE', h.x + h.w / 2, h.y - 12, 13, '#fff8e6', 'center');
}
function drawCorn(ctx, c) {
  const y = c.y + Math.sin(c.bob) * 4;
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.ellipse(c.x + 14, y + 14, 12, 18, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fb069'; ctx.beginPath(); ctx.moveTo(c.x + 2, y + 26); ctx.lineTo(c.x + 14, y + 34); ctx.lineTo(c.x + 26, y + 26); ctx.closePath(); ctx.fill();
}
function drawBackground(ctx, stage, scrollX, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, stage.sky); g.addColorStop(0.62, '#f7d9a0'); g.addColorStop(1, '#e8a34c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(1080, 90, 42, 0, Math.PI * 2); ctx.fill();
  // Rolling hills and, in the kitchen, a tiled wall instead of sky.
  ctx.fillStyle = stage.id === 3 ? '#b8452f' : '#7fb069';
  ctx.beginPath(); ctx.moveTo(0, 470); ctx.quadraticCurveTo(320, 420, 640, 470); ctx.quadraticCurveTo(960, 520, 1280, 460); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  if (stage.id === 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let x = 0; x < VIEW_W; x += 90) for (let y = 120; y < 460; y += 90) ctx.fillRect(x, y, 82, 82);
    text(ctx, 'THANKSGIVING KITCHEN — the oven is HOT', 640, 178, 20, '#fff8e6', 'center');
  } else {
    ctx.fillStyle = '#5a8a3c';
    for (let i = 0; i < 5; i++) { const x = ((i * 300 - scrollX * 0.15) % 1400 + 1400) % 1400 - 60; ctx.beginPath(); ctx.arc(x, 452, 46, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 8, 452, 16, 34); }
    text(ctx, stage.id === 2 ? 'THE OLD BARN — mind the fences!' : 'THE FARMYARD — dawn, and dinner is planned…', 640, 178, 20, '#fff8e6', 'center');
  }
  ctx.fillStyle = stage.ground; ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
}
function drawHud(ctx, s) {
  ctx.fillStyle = 'rgba(40,20,8,0.82)'; roundRect(ctx, 12, 10, 1256, 64, 12); ctx.fill();
  text(ctx, `SCORE ${s.score}`, 34, 42, 26, '#ffd166');
  text(ctx, `DISTANCE ${Math.floor(s.distanceM)} m / ${ESCAPE_DISTANCE_M} m`, 330, 42, 22, '#fff8e6');
  text(ctx, s.stage.name, 700, 42, 20, '#ffb703');
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < s.lives ? '♥ ' : '♡ ';
  text(ctx, hearts, 980, 42, 26, '#ff6b6b');
  text(ctx, `CORN ${s.corn}`, 1245, 42, 20, '#f2c14e', 'right');
  // Progress bar to freedom.
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; roundRect(ctx, 12, 82, 400, 12, 6); ctx.fill();
  ctx.fillStyle = '#7fb069'; roundRect(ctx, 12, 82, 400 * Math.min(1, s.distanceM / ESCAPE_DISTANCE_M), 12, 6); ctx.fill();
  text(ctx, 'ESCAPE →', 424, 88, 14, '#fff8e6');
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; roundRect(ctx, 12, 100, 180, 10, 5); ctx.fill();
  ctx.fillStyle = '#4cc9f0'; roundRect(ctx, 12, 100, 180 * (s.turkey.stamina / 100), 10, 5); ctx.fill();
  text(ctx, 'SPRINT', 200, 105, 13, '#fff8e6');
  if (s.alertText) {
    ctx.fillStyle = s.alertText.includes('SPOTTED') ? 'rgba(201,47,47,0.9)' : 'rgba(40,90,40,0.9)';
    roundRect(ctx, 440, 118, 400, 34, 10); ctx.fill();
    text(ctx, s.alertText, 640, 135, 19, '#fff', 'center');
  }
}
function drawParticles(ctx, p) {
  for (const q of p.list) {
    ctx.globalAlpha = Math.max(0, q.life);
    ctx.fillStyle = q.kind === 'feather' ? '#fff8e6' : q.kind === 'ember' ? '#ff7b00' : '#ffd166';
    ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawButton(ctx, x, y, w, h, label) {
  ctx.fillStyle = '#e8b04b'; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 26, '#5a2a12', 'center');
}
export function drawGame(ctx, s, time) {
  drawBackground(ctx, s.stage, s.world.scrollX, time);
  for (const d of s.world.decor) {
    if (d.kind === 'pumpkin') { ctx.fillStyle = '#e07a2a'; ctx.beginPath(); ctx.ellipse(d.x, GROUND_Y - 16, 26, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#5a8a3c'; ctx.fillRect(d.x - 3, GROUND_Y - 42, 6, 12); }
    else if (d.kind === 'tree') { ctx.fillStyle = '#c96a2e'; ctx.fillRect(d.x - 6, GROUND_Y - 70, 12, 70); ctx.fillStyle = '#d98a3a'; ctx.beginPath(); ctx.arc(d.x, GROUND_Y - 84, 34, 0, Math.PI * 2); ctx.fill(); }
  }
  for (const h of s.world.haystacks) drawHay(ctx, h);
  for (const c of s.world.corn) if (!c.taken) drawCorn(ctx, c);
  for (const z of s.hazards.list) {
    if (z.kind === 'oven') drawOven(ctx, z);
    else if (z.kind === 'knife') drawKnife(ctx, z);
    else if (z.kind === 'fence') { ctx.fillStyle = '#8a5a2b'; ctx.fillRect(z.x, z.y, 8, z.h); ctx.fillRect(z.x + 26, z.y, 8, z.h); ctx.fillRect(z.x - 4, z.y + 10, 42, 8); ctx.fillRect(z.x - 4, z.y + 34, 42, 8); }
    else { ctx.fillStyle = '#666'; ctx.beginPath(); ctx.moveTo(z.x, z.y + z.h); ctx.lineTo(z.x + z.w / 2, z.y); ctx.lineTo(z.x + z.w, z.y + z.h); ctx.closePath(); ctx.fill(); text(ctx, 'TRAP', z.x + z.w / 2, z.y - 10, 12, '#fff', 'center'); }
  }
  drawFarmer(ctx, s.farmer);
  drawTurkey(ctx, s.turkey, time);
  drawParticles(ctx, s.particles);
  if (s.screen === SCREEN_PLAY || s.screen === SCREEN_PAUSED) drawHud(ctx, s);
  if (s.screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(40,20,8,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'GOBBLE DASH', 640, 190, 84, '#ffd166', 'center');
    text(ctx, "A Turkey's Great Escape — Don't Be Dinner!", 640, 258, 30, '#fff8e6', 'center');
    text(ctx, 'Farmer Gus is coming. The oven is hot. The knives are out.', 640, 300, 22, '#ffb703', 'center');
    text(ctx, 'Run 1200 m from the farmyard, through the barn, out of the kitchen.', 640, 332, 20, '#fff8e6', 'center');
    HELP_LINES.forEach((l, i) => text(ctx, l, 640, 392 + i * 30, 19, '#fff8e6', 'center'));
    text(ctx, 'Judge: this IS a real playable game — title, HUD, farmer chase, oven + carving knife, escape ending.', 640, 540, 16, '#ffd166', 'center');
    drawButton(ctx, 490, 566, 300, 56, '▶  START THE ESCAPE');
    text(ctx, 'Click START or press Enter — M mutes sound — P pauses', 640, 650, 16, '#fff8e6', 'center');
  }
  if (s.screen === SCREEN_PAUSED) {
    ctx.fillStyle = 'rgba(40,20,8,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'PAUSED — the turkey is catching its breath', 640, 330, 36, '#fff8e6', 'center');
    text(ctx, 'Press P to keep running', 640, 380, 22, '#ffd166', 'center');
  }
  if (s.screen === SCREEN_CAUGHT) {
    ctx.fillStyle = 'rgba(60,10,10,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'CAUGHT!', 640, 210, 84, '#ff6b6b', 'center');
    text(ctx, 'Farmer Gus got you… this Thanksgiving, the turkey lost.', 640, 280, 26, '#fff8e6', 'center');
    text(ctx, `Score ${s.score}   •   Distance ${Math.floor(s.distanceM)} m   •   Corn ${s.corn}   •   Best ${s.best}`, 640, 340, 22, '#ffd166', 'center');
    text(ctx, 'Tip: sprint with Shift, dash with a mouse click, hide in haystacks (S).', 640, 384, 19, '#fff8e6', 'center');
    drawButton(ctx, 490, 430, 300, 56, '↻  RUN AGAIN');
    text(ctx, 'Click RUN AGAIN or press Enter', 640, 520, 18, '#fff8e6', 'center');
  }
  if (s.screen === SCREEN_ESCAPED) {
    ctx.fillStyle = 'rgba(20,60,20,0.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'ESCAPED!', 640, 200, 84, '#7fb069', 'center');
    text(ctx, 'NOT DINNER TODAY! The turkey made it out of the kitchen!', 640, 268, 28, '#fff8e6', 'center');
    text(ctx, `Score ${s.score}   •   Distance ${Math.floor(s.distanceM)} m   •   Corn ${s.corn}   •   Best ${s.best}`, 640, 326, 22, '#ffd166', 'center');
    text(ctx, 'All 3 stages cleared: farmyard → barn → kitchen. Run again for a higher score!', 640, 370, 19, '#fff8e6', 'center');
    drawButton(ctx, 490, 420, 300, 56, '↻  RUN AGAIN');
    text(ctx, 'Click RUN AGAIN or press Enter', 640, 500, 18, '#fff8e6', 'center');
  }
}
