// Tiny WebAudio sound kit for Saffron Ledger: coin, card, hit and fanfare tones,
// synthesised live so the game ships no audio files and makes no network request.

let context = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(frequency, seconds, type = 'sine', gainValue = 0.08, when = 0) {
  if (muted) return;
  try {
    context = context || new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + when;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const soundCoin = () => { tone(1318, 0.12, 'triangle'); tone(1760, 0.18, 'triangle', 0.07, 0.07); };
export const soundCard = () => tone(520, 0.09, 'triangle', 0.06);
export const soundHit = () => tone(140, 0.16, 'sawtooth', 0.09);
export const soundChain = () => { tone(880, 0.1, 'sine'); tone(1174, 0.14, 'sine', 0.07, 0.08); };
export const soundFanfare = () => [523, 659, 784, 1046].forEach((note, i) => tone(note, 0.32, 'triangle', 0.09, i * 0.13));
export const soundDefeat = () => [392, 330, 262, 196].forEach((note, i) => tone(note, 0.36, 'sine', 0.09, i * 0.16));
