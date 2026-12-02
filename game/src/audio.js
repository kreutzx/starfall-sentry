// STARFALL SENTRY — synthesized sound: no audio files, every effect is a
// small WebAudio oscillator envelope, and a two-oscillator bass loop
// stands in for music. Browsers require a user gesture before audio, so
// the context is created lazily on the first confirm press.

let ctx = null;
let musicTimer = null;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function blip(freqFrom, freqTo, seconds, type, volume) {
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t + seconds);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds);
}

export const sfx = {
  shoot() { blip(880, 220, 0.09, 'square', 0.05); },
  explosion() { blip(220, 40, 0.28, 'sawtooth', 0.16); },
  bigExplosion() { blip(160, 28, 0.6, 'sawtooth', 0.24); },
  hit() { blip(320, 90, 0.16, 'triangle', 0.18); },
  powerup() { blip(520, 1040, 0.18, 'sine', 0.14); },
  waveClear() { blip(440, 880, 0.3, 'sine', 0.12); },
  gameOver() { blip(392, 98, 0.9, 'triangle', 0.16); },
};

/** A slow pulsing bass arpeggio under the action; stops on game over. */
export function startMusic() {
  const ac = ensureContext();
  if (!ac || musicTimer) return;
  const notes = [55, 55, 82.4, 55, 65.4, 55, 98, 73.4];
  let step = 0;
  musicTimer = setInterval(() => {
    blip(notes[step % notes.length], notes[step % notes.length], 0.22, 'triangle', 0.07);
    step += 1;
  }, 240);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}
