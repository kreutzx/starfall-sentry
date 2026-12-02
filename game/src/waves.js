// STARFALL SENTRY — the wave director. Turns a wave's roster from
// config.js into a timed spawn queue: weavers arrive in sine columns,
// divers streak in pairs, carriers lumber down the middle lanes, and a
// boss anchors every fourth wave. Past wave 12 the roster keeps growing.

import { ARENA, WAVES } from './config.js';
import { makeDrone } from './entities.js';

function rosterFor(waveNumber) {
  if (waveNumber <= WAVES.length) return WAVES[waveNumber - 1];
  const base = WAVES[WAVES.length - 1];
  const extra = waveNumber - WAVES.length;
  return {
    weavers: base.weavers + extra * 2,
    divers: base.divers + extra * 2,
    carriers: base.carriers + Math.floor(extra / 2),
    boss: waveNumber % 4 === 0,
  };
}

/** Build the spawn queue for a wave: [{ at, drone }] sorted by time. */
export function buildWave(waveNumber) {
  const roster = rosterFor(waveNumber);
  const queue = [];
  let t = 0.6;
  const lane = (i, n) => 90 + (ARENA.width - 180) * (n === 1 ? 0.5 : i / (n - 1));

  for (let i = 0; i < roster.weavers; i++) {
    queue.push({ at: t, drone: makeDrone('weaver', lane(i % 6, 6), -30, i * 0.37) });
    t += 0.55;
  }
  for (let i = 0; i < roster.divers; i++) {
    const x = 120 + ((i * 317) % (ARENA.width - 240));
    queue.push({ at: t, drone: makeDrone('diver', x, -24, i * 0.53) });
    t += 0.4;
  }
  for (let i = 0; i < roster.carriers; i++) {
    queue.push({ at: t, drone: makeDrone('carrier', lane(i, Math.max(1, roster.carriers)), -44, i * 0.71) });
    t += 1.1;
  }
  if (roster.boss) {
    queue.push({ at: t + 0.8, drone: makeDrone('boss', ARENA.width / 2, -80, 1) });
  }
  return queue.sort((a, b) => a.at - b.at);
}

/** Which power-up a destroyed carrier drops (deterministic rotation). */
export function dropFor(carrierCount) {
  const kinds = ['spread', 'shield', 'rapid', 'life'];
  return kinds[carrierCount % kinds.length];
}
