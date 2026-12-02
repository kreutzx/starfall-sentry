// STARFALL SENTRY — all drawing. Canvas 2D only, procedural shapes (no
// image assets): the sentry ship is a layered chevron with an engine
// flame, drones are faceted hulls in their kind's colour, and the HUD is
// the arcade contract — score across the top, wave at the left, lives
// counted as ship icons at the right, boss health as a bar under it.

import { ARENA, DRONES } from './config.js';

const FONT = '"Segoe UI", system-ui, sans-serif';

function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function drawBackground(ctx, stars) {
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  grad.addColorStop(0, '#070b1a');
  grad.addColorStop(0.6, '#0a1030');
  grad.addColorStop(1, '#12082b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  for (const star of stars) {
    ctx.globalAlpha = 0.25 + star.layer * 0.22;
    ctx.fillStyle = '#cfe4ff';
    ctx.fillRect(star.x, star.y, star.r, star.r);
  }
  ctx.globalAlpha = 1;
}

export function drawShip(ctx, ship, now) {
  if (!ship.alive) return;
  if (ship.invulnerable > 0 && Math.floor(now * 12) % 2 === 0) return; // blink
  const { x, y } = ship;
  // engine flame
  const flame = 12 + Math.sin(now * 31) * 4;
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 18);
  ctx.lineTo(x, y + 18 + flame);
  ctx.lineTo(x + 7, y + 18);
  ctx.closePath();
  ctx.fill();
  // hull
  const hull = ctx.createLinearGradient(x, y - 22, x, y + 20);
  hull.addColorStop(0, '#9fd8ff');
  hull.addColorStop(0.5, '#3d8bff');
  hull.addColorStop(1, '#1c4fd0');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(x, y - 24);
  ctx.lineTo(x + 10, y - 2);
  ctx.lineTo(x + 27, y + 14);
  ctx.lineTo(x + 12, y + 18);
  ctx.lineTo(x - 12, y + 18);
  ctx.lineTo(x - 27, y + 14);
  ctx.lineTo(x - 10, y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eaf7ff';
  ctx.beginPath();
  ctx.arc(x, y - 4, 5, 0, Math.PI * 2);
  ctx.fill();
  if (ship.shield) {
    ctx.strokeStyle = 'rgba(110, 240, 200, .8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawDrone(ctx, drone) {
  const spec = DRONES[drone.kind];
  const { x, y, radius: r } = drone;
  ctx.save();
  ctx.translate(x, y);
  if (drone.kind === 'weaver') {
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.lineTo(r, -r * 0.6);
    ctx.lineTo(0, -r * 0.25);
    ctx.lineTo(-r, -r * 0.6);
    ctx.closePath();
    ctx.fill();
  } else if (drone.kind === 'diver') {
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.moveTo(0, r + 4);
    ctx.lineTo(r * 0.7, -r);
    ctx.lineTo(-r * 0.7, -r);
    ctx.closePath();
    ctx.fill();
  } else if (drone.kind === 'carrier') {
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1650';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else { // boss: a wide dreadnought with turret pods
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.moveTo(-r, -r * 0.3);
    ctx.lineTo(-r * 0.4, -r * 0.75);
    ctx.lineTo(r * 0.4, -r * 0.75);
    ctx.lineTo(r, -r * 0.3);
    ctx.lineTo(r * 0.55, r * 0.6);
    ctx.lineTo(-r * 0.55, r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a1030';
    for (const px of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.arc(px * r, r * 0.25, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9ec';
    ctx.beginPath();
    ctx.arc(0, -r * 0.3, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // damage bar on the tough kinds
  if ((drone.kind === 'carrier' || drone.kind === 'boss') && drone.hp < drone.maxHp) {
    const w = drone.kind === 'boss' ? 150 : 52;
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(x - w / 2, y - r - 14, w, 5);
    ctx.fillStyle = '#6ef0c8';
    ctx.fillRect(x - w / 2, y - r - 14, w * (drone.hp / drone.maxHp), 5);
  }
}

export function drawBullet(ctx, bullet) {
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(bullet.x - 2.5, bullet.y - 10, 5, 14);
  ctx.fillStyle = 'rgba(255, 224, 102, .35)';
  ctx.fillRect(bullet.x - 5, bullet.y - 6, 10, 8);
}

const POWERUP_STYLE = {
  spread: { color: '#6ef0c8', label: 'S' },
  shield: { color: '#7ad0ff', label: 'O' },
  rapid: { color: '#ffd76a', label: 'R' },
  life: { color: '#ff8fa3', label: '+' },
};

export function drawPowerup(ctx, powerup, now) {
  const style = POWERUP_STYLE[powerup.kind];
  const pulse = 1 + Math.sin(now * 6) * 0.12;
  ctx.save();
  ctx.translate(powerup.x, powerup.y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = style.color;
  ctx.beginPath();
  ctx.arc(0, 0, powerup.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a1030';
  ctx.font = `800 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(style.label, 0, 1);
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5);
  }
  ctx.globalAlpha = 1;
}

/** The arcade HUD: wave left, score centre, lives right, all on one bar. */
export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(4, 8, 22, .82)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.hudHeight);
  ctx.fillStyle = '#274b8f';
  ctx.fillRect(0, ARENA.hudHeight - 2, ARENA.width, 2);
  text(ctx, `WAVE ${state.wave}`, 26, 32, 24, '#7ad0ff');
  text(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, ARENA.width / 2, 32, 28, '#ffffff', 'center');
  text(ctx, `HI ${state.highScore.toLocaleString('en-US')}`, ARENA.width / 2 + 190, 32, 16, '#8fa8d8', 'left', 600);
  // lives as little ship icons in the top-right corner
  for (let i = 0; i < state.lives; i++) {
    const x = ARENA.width - 34 - i * 34;
    ctx.fillStyle = '#3d8bff';
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x + 9, 40);
    ctx.lineTo(x - 9, 40);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, 'LIVES', ARENA.width - 26, 54, 11, '#8fa8d8', 'right', 600);
  if (state.bossHp) {
    const w = 420;
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    ctx.fillRect(ARENA.width / 2 - w / 2, ARENA.hudHeight + 8, w, 8);
    ctx.fillStyle = '#ff4d6d';
    ctx.fillRect(ARENA.width / 2 - w / 2, ARENA.hudHeight + 8, w * state.bossHp.frac, 8);
    text(ctx, 'DREADNOUGHT', ARENA.width / 2, ARENA.hudHeight + 28, 12, '#ff8fa3', 'center', 600);
  }
}

export function drawTitle(ctx, state) {
  text(ctx, 'STARFALL', ARENA.width / 2, 218, 92, '#9fd8ff', 'center', 800);
  text(ctx, 'SENTRY', ARENA.width / 2, 292, 92, '#ffd76a', 'center', 800);
  text(ctx, 'Hold the line against the falling swarm — 12 waves, a dreadnought every fourth.', ARENA.width / 2, 356, 20, '#cfe4ff', 'center', 500);
  text(ctx, 'Move: WASD / arrows / mouse · Fire: hold SPACE or mouse · P pauses', ARENA.width / 2, 420, 18, '#8fa8d8', 'center', 500);
  text(ctx, 'Carriers drop power-ups: S spread · O shield · R rapid · + life', ARENA.width / 2, 452, 18, '#8fa8d8', 'center', 500);
  if (Math.floor(state.now * 2) % 2 === 0) {
    text(ctx, 'PRESS ENTER OR CLICK TO LAUNCH', ARENA.width / 2, 540, 26, '#6ef0c8', 'center', 800);
  }
  text(ctx, `HIGH SCORE ${state.highScore.toLocaleString('en-US')}`, ARENA.width / 2, 610, 18, '#8fa8d8', 'center', 600);
}

export function drawWaveBanner(ctx, state) {
  text(ctx, `WAVE ${state.wave}`, ARENA.width / 2, 300, 64, '#ffffff', 'center', 800);
  text(ctx, state.wave % 4 === 0 ? 'DREADNOUGHT APPROACHING' : 'INCOMING SWARM', ARENA.width / 2, 356, 22, '#ff8fa3', 'center', 700);
}

export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(3, 5, 14, .66)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  text(ctx, 'GAME OVER', ARENA.width / 2, 240, 84, '#ff5d7a', 'center', 800);
  text(ctx, `FINAL SCORE ${state.score.toLocaleString('en-US')}`, ARENA.width / 2, 336, 36, '#ffffff', 'center', 800);
  text(ctx, `You held the line for ${state.wave} wave${state.wave === 1 ? '' : 's'}`, ARENA.width / 2, 388, 22, '#cfe4ff', 'center', 500);
  if (state.score >= state.highScore && state.score > 0) {
    text(ctx, 'NEW HIGH SCORE!', ARENA.width / 2, 428, 22, '#ffd76a', 'center', 800);
  }
  if (Math.floor(state.now * 2) % 2 === 0) {
    text(ctx, 'PRESS ENTER TO PLAY AGAIN', ARENA.width / 2, 510, 24, '#6ef0c8', 'center', 800);
  }
}
