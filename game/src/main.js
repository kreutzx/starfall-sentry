// STARFALL SENTRY — the game itself: state, the frame loop, collisions,
// scoring and the screens (title, wave banner, playing, game over).
// Modules: config (tuning), input (keys/mouse), audio (synth sfx),
// entities (the moving things), waves (the spawn director), render
// (all drawing), shots (screenshot staging for the maker).

import { ARENA, POWERUP_SECONDS, SCORE, SHIP } from './config.js';
import { bindInput, input, wasPressed, clearPresses } from './input.js';
import { sfx, startMusic, stopMusic } from './audio.js';
import { burst, makeBullet, makePowerup, makeShip, makeStarfield, stepDrone, stepStars } from './entities.js';
import { buildWave, dropFor } from './waves.js';
import { drawBackground, drawBullet, drawDrone, drawGameOver, drawHud, drawParticles, drawPowerup, drawShip, drawTitle, drawWaveBanner } from './render.js';
import { shotScene, stageScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  mode: 'title', // title | banner | playing | gameover | shot
  now: 0,
  wave: 1,
  score: 0,
  highScore: 0,
  lives: SHIP.startLives,
  ship: makeShip(),
  bullets: [],
  drones: [],
  powerups: [],
  particles: [],
  stars: makeStarfield(20261201, 130),
  spawnQueue: [],
  waveTime: 0,
  bannerUntil: 0,
  carriersDown: 0,
  bossHp: null,
};

function resetRun() {
  state.wave = 1;
  state.score = 0;
  state.lives = SHIP.startLives;
  state.ship = makeShip();
  state.bullets = [];
  state.drones = [];
  state.powerups = [];
  state.particles = [];
  state.carriersDown = 0;
  state.bossHp = null;
  startWave(1);
}

function startWave(n) {
  state.wave = n;
  state.spawnQueue = buildWave(n);
  state.waveTime = 0;
  state.mode = 'banner';
  state.bannerUntil = state.now + 1.6;
  state.bossHp = null;
}

function fireGuns() {
  const ship = state.ship;
  const rapid = state.now < ship.rapidUntil;
  if (ship.cooldown > 0) return;
  ship.cooldown = rapid ? SHIP.fireCooldown * 0.55 : SHIP.fireCooldown;
  state.bullets.push(makeBullet(ship.x, ship.y - 26, 0));
  if (state.now < ship.spreadUntil) {
    state.bullets.push(makeBullet(ship.x - 14, ship.y - 18, -70));
    state.bullets.push(makeBullet(ship.x + 14, ship.y - 18, 70));
  }
  sfx.shoot();
}

function hurtShip() {
  const ship = state.ship;
  if (ship.invulnerable > 0) return;
  if (ship.shield) {
    ship.shield = false;
    ship.invulnerable = 1;
    sfx.hit();
    return;
  }
  state.lives -= 1;
  burst(state.particles, ship.x, ship.y, '#3d8bff', 22);
  sfx.bigExplosion();
  if (state.lives <= 0) {
    ship.alive = false;
    state.mode = 'gameover';
    state.highScore = Math.max(state.highScore, state.score);
    sfx.gameOver();
    stopMusic();
  } else {
    ship.invulnerable = SHIP.invulnerableSeconds;
    ship.spreadUntil = -1;
    ship.rapidUntil = -1;
  }
}

function killDrone(drone) {
  drone.dead = true;
  state.score += SCORE[drone.kind] ?? 100;
  burst(state.particles, drone.x, drone.y, drone.kind === 'boss' ? '#ff4d6d' : '#ffb84d', drone.kind === 'boss' ? 46 : 12);
  if (drone.kind === 'boss') {
    sfx.bigExplosion();
    state.bossHp = null;
  } else {
    sfx.explosion();
  }
  if (drone.kind === 'carrier') {
    state.carriersDown += 1;
    state.powerups.push(makePowerup(dropFor(state.carriersDown), drone.x, drone.y));
  }
}

function applyPowerup(kind) {
  const ship = state.ship;
  state.score += SCORE.powerup;
  sfx.powerup();
  if (kind === 'spread') ship.spreadUntil = state.now + POWERUP_SECONDS;
  else if (kind === 'rapid') ship.rapidUntil = state.now + POWERUP_SECONDS;
  else if (kind === 'shield') ship.shield = true;
  else if (kind === 'life') state.lives = Math.min(5, state.lives + 1);
}

function updatePlaying(dt) {
  const ship = state.ship;
  state.waveTime += dt;
  // spawn
  while (state.spawnQueue.length && state.spawnQueue[0].at <= state.waveTime) {
    const { drone } = state.spawnQueue.shift();
    state.drones.push(drone);
    if (drone.kind === 'boss') state.bossHp = { frac: 1 };
  }
  // steer
  const move = SHIP.speed * dt;
  if (input.left) ship.x -= move;
  if (input.right) ship.x += move;
  if (input.up) ship.y -= move;
  if (input.down) ship.y += move;
  if (input.mouseX !== null) ship.x += (input.mouseX - ship.x) * Math.min(1, dt * 14);
  ship.x = Math.max(30, Math.min(ARENA.width - 30, ship.x));
  ship.y = Math.max(ARENA.hudHeight + 40, Math.min(ARENA.height - 34, ship.y));
  ship.cooldown -= dt;
  ship.invulnerable = Math.max(0, ship.invulnerable - dt);
  if (input.firing) fireGuns();
  // bullets
  for (const b of state.bullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y < -16 || b.x < -16 || b.x > ARENA.width + 16) b.dead = true;
  }
  // drones + collisions
  for (const d of state.drones) {
    stepDrone(d, dt, ship.x);
    if (d.dead) continue;
    for (const b of state.bullets) {
      if (b.dead) continue;
      const dx = b.x - d.x;
      const dy = b.y - d.y;
      if (dx * dx + dy * dy < d.radius * d.radius) {
        b.dead = true;
        d.hp -= 1;
        if (d.hp <= 0) killDrone(d);
        break;
      }
    }
    if (d.dead) continue;
    if (d.kind === 'boss') state.bossHp = { frac: Math.max(0, d.hp / d.maxHp) };
    const dx = ship.x - d.x;
    const dy = ship.y - d.y;
    if (dx * dx + dy * dy < (d.radius + 24) * (d.radius + 24)) {
      killDrone(d);
      hurtShip();
    } else if (d.y > ARENA.height - 8) {
      d.dead = true; // a drone that lands costs a life
      hurtShip();
    }
  }
  // power-ups
  for (const p of state.powerups) {
    p.y += p.vy * dt;
    if (p.y > ARENA.height + 20) p.dead = true;
    const dx = ship.x - p.x;
    const dy = ship.y - p.y;
    if (dx * dx + dy * dy < (p.radius + 26) * (p.radius + 26)) {
      p.dead = true;
      applyPowerup(p.kind);
    }
  }
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.age >= p.life) p.dead = true;
  }
  state.bullets = state.bullets.filter((b) => !b.dead);
  state.drones = state.drones.filter((d) => !d.dead);
  state.powerups = state.powerups.filter((p) => !p.dead);
  state.particles = state.particles.filter((p) => !p.dead);
  // wave clear
  if (!state.spawnQueue.length && !state.drones.length && state.mode === 'playing') {
    state.score += SCORE.waveClearBonus;
    sfx.waveClear();
    startWave(state.wave + 1);
  }
}

function draw() {
  drawBackground(ctx, state.stars);
  if (state.mode === 'title') {
    drawTitle(ctx, state);
    return;
  }
  for (const d of state.drones) drawDrone(ctx, d);
  for (const p of state.powerups) drawPowerup(ctx, p, state.now);
  for (const b of state.bullets) drawBullet(ctx, b);
  drawParticles(ctx, state.particles);
  drawShip(ctx, state.ship, state.now);
  drawHud(ctx, state);
  if (state.mode === 'banner') drawWaveBanner(ctx, state);
  if (state.mode === 'gameover') drawGameOver(ctx, state);
}

let lastTime = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  state.now += dt;
  stepStars(state.stars, dt);
  if (state.mode === 'title') {
    if (wasPressed('confirm') || wasPressed('firing')) {
      resetRun();
      startMusic();
    }
  } else if (state.mode === 'banner') {
    if (state.now >= state.bannerUntil) state.mode = 'playing';
  } else if (state.mode === 'playing') {
    if (wasPressed('pause')) state.mode = 'title';
    else updatePlaying(dt);
  } else if (state.mode === 'gameover') {
    if (wasPressed('confirm')) {
      state.mode = 'title';
      state.ship = makeShip();
    }
  }
  clearPresses();
  draw();
  requestAnimationFrame(frame);
}

// Screenshot mode: stage one scene, draw it once, and say so in the title.
const scene = shotScene();
bindInput(canvas);
if (scene) {
  stageScene(state, scene);
  draw();
  document.title = `shot-ready:${scene}`;
} else {
  requestAnimationFrame(frame);
}
