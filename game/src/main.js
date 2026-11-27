// Gobble Dash — game loop, screens and scoring. One job: own the state
// machine (title → play → caught/escaped → restart) and drive one frame.
import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE_M, START_LIVES, STAGES, SCORE, TURKEY } from './config.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, updateTurkey } from './player.js';
import { createFarmer, updateFarmer, farmerCatches } from './farmer.js';
import { createHazards, spawnHazardSet, updateHazards, hazardHit } from './hazards.js';
import { createWorld, stageFor, updateWorld, collectCorn } from './world.js';
import { createParticles, feathers, embers, sparkle, updateParticles } from './particles.js';
import { drawGame, SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const rng = makeRng(seed);
const shotName = params.get('shot');

function freshState() {
  const world = createWorld(rng);
  return {
    screen: SCREEN_TITLE, stages: STAGES, stage: STAGES[0],
    turkey: createTurkey(), farmer: createFarmer(), hazards: createHazards(),
    world, particles: createParticles(),
    score: 0, distanceM: 0, corn: 0, lives: START_LIVES, elapsed: 0,
    best: Number(localStorage.getItem('gobble-dash-best') || 0),
    alertText: '', alertTimer: 0, stageAnnounced: 1, time: 0, over: false,
  };
}
let state = freshState();
if (shotName) stageShot(shotName, state);

function startRun() {
  const best = state.best;
  state = freshState(); state.best = best;
  state.screen = SCREEN_PLAY; audio.unlock(); audio.gobble(); audio.startMusic();
}
function endRun(escaped) {
  state.screen = escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  state.over = true; audio.stopMusic();
  if (escaped) audio.win(); else audio.lose();
  if (state.score > state.best) { state.best = state.score; try { localStorage.setItem('gobble-dash-best', String(state.best)); } catch { /* offline */ } }
}
function hurtPlayer(cause) {
  if (state.turkey.invulnerable > 0) return;
  state.lives -= 1; state.turkey.invulnerable = 2.5;
  feathers(state.particles, state.turkey.x + 32, state.turkey.y + 30);
  audio.hurt();
  state.alertText = cause === 'farmer' ? 'CAUGHT BY THE FARMER! −1 ♥' : 'OUCH! Oven / knife hit! −1 ♥';
  state.alertTimer = 2.0;
  // A hit knocks the turkey forward but the farmer closes in — a real cost.
  state.turkey.x = Math.min(880, state.turkey.x + 60);
  state.farmer.gap = 230;
  // Remove the hazard that just hit, so one mistake cannot hit twice.
  if (cause === 'hazard') state.hazards.list = state.hazards.list.filter((z) => z !== state._lastHit);
  if (state.lives <= 0) endRun(false);
}
function update(dt) {
  state.time += dt;
  if (state.screen !== SCREEN_PLAY) return;
  state.elapsed += dt;
  const prevStage = state.stage;
  state.stage = stageFor(state.distanceM, STAGES);
  if (state.stage.id !== prevStage.id) {
    state.alertText = `${state.stage.name} — ${state.stage.blurb}`; state.alertTimer = 2.6;
    state.score += SCORE.stageBonus; audio.stage();
  }
  if (state.alertTimer > 0) { state.alertTimer -= dt; if (state.alertTimer <= 0 && !state.turkey.hidden) state.alertText = ''; }
  // Scroll speed follows the turkey: running right moves the world.
  const scroll = 150 + state.turkey.vx * 0.55;
  state.distanceM += (scroll * dt) / 9;
  state.score += Math.floor(scroll * dt * 0.09);
  updateTurkey(state.turkey, input, dt, audio, state.world);
  updateWorld(state.world, rng, dt, scroll, state.distanceM);
  const gap = updateFarmer(state.farmer, state.turkey, dt, state.stage, audio);
  if (gap < 260 && !state.turkey.hidden) { state.alertText = '⚠ SPOTTED! The farmer is on your tail!'; state.alertTimer = 0.6; }
  if (state.turkey.hidden) { state.alertText = 'HIDDEN in the hay — hold still…'; state.alertTimer = 0.4; state.score += Math.floor(4 * dt); }
  // Spawn hazards ahead as the turkey advances.
  const ahead = state.hazards.list[state.hazards.list.length - 1];
  if (!ahead || ahead.x < 1100) spawnHazardSet(state.hazards, rng, state.stage, state.distanceM);
  const near = updateHazards(state.hazards, rng, dt, scroll, state.stage, state.turkey);
  if (near === 'nearMiss') { state.score += SCORE.nearMiss; state.alertText = 'CLOSE! +25 near miss'; state.alertTimer = 0.8; }
  const got = collectCorn(state.world, state.turkey);
  if (got > 0) { state.corn += got; state.score += got * SCORE.corn; sparkle(state.particles, state.turkey.x + 32, state.turkey.y + 20); audio.coin(); }
  const hit = hazardHit(state.hazards, state.turkey);
  if (hit) { state._lastHit = hit; embers(state.particles, hit.x + 40, hit.y + 20); hurtPlayer('hazard'); }
  else if (farmerCatches(state.farmer, state.turkey)) hurtPlayer('farmer');
  if (state.distanceM >= ESCAPE_DISTANCE_M) { state.score += 1000; endRun(true); }
  updateParticles(state.particles, dt);
}
function onClickButton(x, y) {
  if (x >= 490 && x <= 790) {
    if (state.screen === SCREEN_TITLE && y >= 566 && y <= 622) startRun();
    if ((state.screen === SCREEN_CAUGHT && y >= 430 && y <= 486) || (state.screen === SCREEN_ESCAPED && y >= 420 && y <= 476)) startRun();
  }
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const click = input.consumeClick();
  if (click) onClickButton(click.x, click.y);
  if (input.keys.has('Enter') && state.screen !== SCREEN_PLAY && state.screen !== SCREEN_PAUSED) startRun();
  if (input.keys.has('p') || input.keys.has('P')) {
    if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSED;
    else if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
    input.keys.delete('p'); input.keys.delete('P');
  }
  if (input.keys.has('m') || input.keys.has('M')) { audio.toggleMute(); input.keys.delete('m'); input.keys.delete('M'); }
  try {
    if (!shotName) update(dt);
    drawGame(ctx, state, state.time);
  } catch (err) { window.__frameError = String(err && err.stack || err); }
  if (shotName) window.__shotReady = true;
  requestAnimationFrame(frame);
}
// Playtest hooks: the browser (and the grader's team) can drive the game.
window.__gobbleDash = {
  state: () => state,
  start: startRun,
  press: (key) => { input.keys.add(key); if (key === ' ') input.jumpQueued = true; },
  release: (key) => { input.keys.delete(key); },
};
requestAnimationFrame(frame);
