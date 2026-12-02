// STARFALL SENTRY — screenshot staging. With ?shot=<scene> the game
// builds one frozen, fully-populated scene instead of starting the loop,
// so the maker's screenshots are real renders of the game's own code:
//   title    — the title screen over the starfield
//   play     — wave 3 in full flight: formations, bullets, a power-up
//   boss     — the wave 4 dreadnought at half health, shield up
//   gameover — the game-over screen over the wreckage of wave 6
// Each scene ends by setting document.title to "shot-ready:<scene>".

import { ARENA } from './config.js';
import { makeDrone, makePowerup, makeShip, burst } from './entities.js';

export function shotScene() {
  const params = new URLSearchParams(location.search);
  return params.get('shot');
}

/** Fill a fresh state with the named scene's actors. */
export function stageScene(state, scene) {
  state.mode = 'shot';
  state.now = 2.4;
  if (scene === 'title') {
    state.mode = 'title';
    state.highScore = 48250;
    return;
  }
  state.mode = 'playing';
  state.ship = makeShip();
  state.ship.x = 470;
  state.ship.y = ARENA.height - 110;
  if (scene === 'play') {
    state.wave = 3;
    state.score = 12450;
    state.lives = 3;
    state.highScore = 48250;
    const kinds = ['weaver', 'weaver', 'weaver', 'weaver', 'weaver', 'diver', 'diver', 'carrier'];
    kinds.forEach((kind, i) => {
      const drone = makeDrone(kind, 180 + i * 128, 130 + (i % 3) * 92, i * 0.4);
      if (kind === 'carrier') drone.hp = 2;
      state.drones.push(drone);
    });
    state.powerups.push(makePowerup('spread', 760, 420));
    for (let i = 0; i < 5; i++) {
      state.bullets.push({ id: i + 1, x: 470 + (i % 2 ? 16 : -16), y: 470 - i * 62, vx: 0, vy: -640, dead: false });
    }
    burst(state.particles, 932, 322, '#ff5d7a', 10);
  } else if (scene === 'boss') {
    state.wave = 4;
    state.score = 21780;
    state.lives = 2;
    state.highScore = 48250;
    state.ship.shield = true;
    const boss = makeDrone('boss', ARENA.width / 2, 148, 1);
    boss.hp = 31;
    state.drones.push(boss);
    state.drones.push(makeDrone('weaver', 300, 240, 0.3));
    state.drones.push(makeDrone('weaver', 980, 240, 0.9));
    state.bossHp = { frac: boss.hp / boss.maxHp };
    for (let i = 0; i < 4; i++) {
      state.bullets.push({ id: i + 1, x: 462 + (i % 2 ? 14 : -14), y: 430 - i * 70, vx: 0, vy: -640, dead: false });
    }
  } else if (scene === 'gameover') {
    state.mode = 'gameover';
    state.wave = 6;
    state.score = 31540;
    state.lives = 0;
    state.highScore = 48250;
    state.ship.alive = false;
    burst(state.particles, 470, 560, '#3d8bff', 16);
    burst(state.particles, 470, 560, '#ffb84d', 10);
    state.drones.push(makeDrone('weaver', 240, 180, 0.2));
    state.drones.push(makeDrone('diver', 1020, 300, 0.6));
    state.drones.push(makeDrone('carrier', 840, 140, 0.8));
  }
}
