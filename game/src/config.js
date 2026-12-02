// STARFALL SENTRY — tuning constants: arena, ship, weapons, waves, score.
// Everything the other modules need to agree on lives here, so balancing
// the game means editing this one file.

export const ARENA = { width: 1280, height: 720, hudHeight: 64 };

export const SHIP = {
  width: 54,
  height: 40,
  speed: 460, // px per second
  startLives: 3,
  fireCooldown: 0.16, // seconds between shots
  bulletSpeed: 640,
  invulnerableSeconds: 2,
};

export const SCORE = {
  weaver: 100,
  diver: 150,
  carrier: 250,
  boss: 2000,
  waveClearBonus: 500,
  powerup: 50,
};

// Drone kinds: how fast they fall, how they move, how tough they are.
export const DRONES = {
  weaver: { hp: 1, speed: 62, radius: 20, color: '#ff5d7a' },
  diver: { hp: 1, speed: 148, radius: 17, color: '#ffb84d' },
  carrier: { hp: 4, speed: 38, radius: 30, color: '#b78cff' },
  boss: { hp: 60, speed: 22, radius: 74, color: '#ff4d6d' },
};

// Twelve waves, then the pattern escalates forever. Each wave lists its
// formations; the wave director in waves.js turns them into spawn times.
export const WAVES = [
  { weavers: 6, divers: 0, carriers: 0 },
  { weavers: 8, divers: 2, carriers: 0 },
  { weavers: 8, divers: 4, carriers: 1 },
  { weavers: 6, divers: 4, carriers: 1, boss: true },
  { weavers: 10, divers: 6, carriers: 2 },
  { weavers: 12, divers: 6, carriers: 2 },
  { weavers: 10, divers: 9, carriers: 3 },
  { weavers: 8, divers: 8, carriers: 2, boss: true },
  { weavers: 14, divers: 10, carriers: 3 },
  { weavers: 16, divers: 12, carriers: 4 },
  { weavers: 12, divers: 12, carriers: 4 },
  { weavers: 10, divers: 10, carriers: 3, boss: true },
];

export const POWERUPS = ['spread', 'shield', 'life', 'rapid'];
export const POWERUP_SECONDS = 12;
