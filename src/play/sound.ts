let audio: AudioContext | null = null;

export const soundOn = () => !!audio;

export function toggleSound(): boolean {
  if (audio) {
    audio.close();
    audio = null;
  } else {
    audio = new AudioContext();
    sound(520, 780, 0.12);
  }
  return !!audio;
}

/** A short square-wave blip, like an old handheld. Silent until the player turns sound on. */
export function sound(from: number, to: number, seconds: number) {
  if (!audio) return;
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
  osc.type = 'square';
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
  gain.gain.setValueAtTime(0.04, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + seconds);
}
