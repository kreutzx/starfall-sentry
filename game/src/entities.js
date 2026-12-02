// STARFALL SENTRY — the moving things: the player's sentry ship, its
// bullets, the three drone kinds plus the boss, drifting power-ups and
// explosion particles. Entities are plain objects; update functions move
// them, render.js draws them, main.js owns the lists.

import { ARENA, DRONES, SHIP } from './config.js';

let nextId = 1;

export function makeShip() {
  return {
    x: ARENA.width / 2,
    y: ARENA.height - 84,
    cooldown: 0,
    invulnerable: 0,
    spreadUntil: -1, // elapsed-time deadlines for timed power-ups
    rapidUntil: -1,
    shield: false,
    alive: true,
  };
}

export function makeBullet(x, y, vx) {
  return { id: nextId++, x, y, vx, vy: -SHIP.bulletSpeed, dead: false };
}

export function makeDrone(kind, x, y, seed) {
  const spec = DRONES[kind];
  return {
    id: nextId++,
    kind,
    x, y,
    hp: spec.hp,
    maxHp: spec.hp,
    radius: spec.radius,
    phase: seed * Math.PI * 2, // weavers swing on a sine of their phase
    age: 0,
    dead: false,
  };
}

export function makePowerup(kind, x, y) {
  return { id: nextId++, kind, x, y, vy: 74, radius: 15, dead: false };
}

export function makeParticle(x, y, color) {
  const angle = Math.random() * Math.PI * 2;
  const speed = 60 + Math.random() * 260;
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0.45 + Math.random() * 0.4,
    age: 0,
    color,
    dead: false,
  };
}

export function burst(particles, x, y, color, count) {
  for (let i = 0; i < count; i++) particles.push(makeParticle(x, y, color));
}

/** Move one drone for dt seconds. Weavers sine across the arena, divers
 *  lean toward the ship, carriers plod straight, the boss strafes. */
export function stepDrone(drone, dt, shipX) {
  const spec = DRONES[drone.kind];
  drone.age += dt;
  drone.y += spec.speed * dt;
  if (drone.kind === 'weaver') {
    drone.x += Math.sin(drone.age * 2.4 + drone.phase) * 130 * dt;
  } else if (drone.kind === 'diver') {
    drone.x += Math.sign(shipX - drone.x) * 46 * dt;
    drone.y += Math.sin(drone.age * 6) * 12 * dt;
  } else if (drone.kind === 'boss') {
    drone.x += Math.sin(drone.age * 0.7) * 90 * dt;
    drone.y = Math.min(drone.y, 150); // the boss holds the top line
  }
  if (drone.y - drone.radius > ARENA.height + 30) drone.dead = true;
}

/** A field of parallax stars, regenerated identically for a given seed. */
export function makeStarfield(seed, count) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({ x: rand() * ARENA.width, y: rand() * ARENA.height, layer: 1 + Math.floor(rand() * 3), r: rand() * 1.6 + 0.4 });
  }
  return stars;
}

export function stepStars(stars, dt) {
  for (const star of stars) {
    star.y += star.layer * 14 * dt;
    if (star.y > ARENA.height) { star.y = 0; }
  }
}
