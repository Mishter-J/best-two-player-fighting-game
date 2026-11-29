// Sound synthesis: short WebAudio blips made from oscillators and
// filtered noise. No audio files, no network — everything is generated.

let audioContext = null;

export function unlockAudio() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  }
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

function tone(freqFrom, freqTo, seconds, type, volume) {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(now);
  osc.stop(now + seconds);
}

function noiseBurst(seconds, volume, filterFreq) {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const length = Math.max(1, Math.floor(audioContext.sampleRate * seconds));
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  source.connect(filter).connect(gain).connect(audioContext.destination);
  source.start(now);
}

export function playSwingSound(moveKey) {
  if (moveKey === 'heavy') noiseBurst(0.16, 0.12, 900);
  else noiseBurst(0.09, 0.08, 1600);
}

export function playHitSound(moveKey) {
  tone(moveKey === 'heavy' ? 160 : 220, 60, 0.14, 'square', 0.16);
  noiseBurst(0.1, 0.14, 2400);
}

export function playBlockSound() {
  tone(520, 340, 0.08, 'triangle', 0.12);
}

export function playProjectileSound() {
  tone(300, 900, 0.18, 'sawtooth', 0.07);
}

export function playRoundSound(kind) {
  if (kind === 'fight') {
    tone(440, 440, 0.1, 'square', 0.1);
    setTimeout(() => tone(660, 660, 0.16, 'square', 0.1), 110);
  } else if (kind === 'ko') {
    tone(300, 50, 0.5, 'square', 0.18);
  } else if (kind === 'win') {
    tone(523, 523, 0.12, 'triangle', 0.12);
    setTimeout(() => tone(659, 659, 0.12, 'triangle', 0.12), 130);
    setTimeout(() => tone(784, 784, 0.24, 'triangle', 0.12), 260);
  }
}
