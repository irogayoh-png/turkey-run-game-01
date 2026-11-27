// Deterministic screenshot scenes: each stages the REAL game state —
// turkey, farmer, ovens, knives, HUD — then the normal renderer draws it.
// No pixels are faked: every shot is the game itself, at a fixed seed.
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_ESCAPED } from './render.js';

export function stageShot(name, s) {
  s.hazards.list = [];
  s.farmer.y = 504;
  s.world.corn = [];
  s.world.haystacks = [{ x: 880, y: 526, w: 110, h: 74 }];
  s.particles.list = [];
  if (name === 'play') {
    s.screen = SCREEN_PLAY; s.elapsed = 34; s.score = 1250; s.corn = 6; s.lives = 3;
    s.distanceM = 312; s.stage = s.stages[0];
    s.turkey.x = 320; s.turkey.y = 542; s.turkey.stamina = 72; s.turkey.hidden = false;
    s.farmer.x = 130; s.farmer.gap = 190; s.farmer.state = 'chase'; s.farmer.alert = 78; s.farmer.shout = 'Come back here, turkey!';
    s.hazards.list = [
      { kind: 'oven', x: 760, y: 508, w: 96, h: 92, heat: 1.2, passed: false },
      { kind: 'knife', x: 980, y: 300, w: 74, h: 20, vx: -560, vy: 60, spin: 0.6, passed: false },
      { kind: 'fence', x: 1080, y: 536, w: 34, h: 64, passed: false },
    ];
    s.world.corn = [
      { x: 560, y: 554, taken: false, bob: 0 }, { x: 612, y: 510, taken: false, bob: 1 },
      { x: 664, y: 554, taken: false, bob: 2 },
    ];
    s.alertText = '⚠ SPOTTED! The farmer is on your tail!';
    return SCREEN_PLAY;
  }
  if (name === 'rush') {
    s.screen = SCREEN_PLAY; s.elapsed = 96; s.score = 8450; s.corn = 21; s.lives = 1;
    s.distanceM = 962; s.stage = s.stages[2];
    s.turkey.x = 300; s.turkey.y = 542; s.turkey.stamina = 34; s.turkey.hidden = false;
    s.farmer.x = 190; s.farmer.gap = 110; s.farmer.state = 'corner'; s.farmer.alert = 100; s.farmer.shout = 'GOTCHA, DINNER!';
    s.hazards.list = [
      { kind: 'oven', x: 620, y: 508, w: 96, h: 92, heat: 2.1, passed: false },
      { kind: 'oven', x: 900, y: 508, w: 96, h: 92, heat: 0.7, passed: false },
      { kind: 'knife', x: 760, y: 260, w: 74, h: 20, vx: -640, vy: 60, spin: 1.4, passed: false },
      { kind: 'knife', x: 1120, y: 380, w: 74, h: 20, vx: -640, vy: -40, spin: 2.2, passed: false },
      { kind: 'trap', x: 1040, y: 582, w: 70, h: 18, passed: false },
    ];
    s.world.corn = [{ x: 540, y: 554, taken: false, bob: 0 }];
    s.alertText = '⚠ CORNERED! Dash (click) or hide in the hay!';
    return SCREEN_PLAY;
  }
  if (name === 'escaped') {
    s.screen = SCREEN_ESCAPED; s.elapsed = 128; s.score = 14200; s.corn = 28; s.lives = 2;
    s.distanceM = 1200; s.stage = s.stages[2]; s.best = 14200;
    s.turkey.x = 640; s.turkey.y = 542;
    s.farmer.x = 180; s.farmer.gap = 460; s.farmer.state = 'search'; s.farmer.shout = 'Where did that bird go…?';
    s.alertText = '';
    return SCREEN_ESCAPED;
  }
  // Default: the title cover, with a live farmyard behind it.
  s.screen = SCREEN_TITLE; s.elapsed = 12; s.score = 0; s.corn = 0; s.lives = 3;
  s.distanceM = 0; s.stage = s.stages[0];
  s.turkey.x = 320; s.turkey.y = 542;
  s.farmer.x = 130; s.farmer.gap = 190; s.farmer.state = 'chase'; s.farmer.shout = 'Come back here, turkey!';
  s.hazards.list = [{ kind: 'oven', x: 1140, y: 508, w: 96, h: 92, heat: 0.9, passed: false }];
  s.world.corn = [{ x: 560, y: 554, taken: false, bob: 0 }];
  s.alertText = '';
  return SCREEN_TITLE;
}
