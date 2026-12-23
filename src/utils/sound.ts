let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return null;
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

/** Warm marimba/bell chime note with harmonic shimmer */
function playChimeNote(
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.16
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(5200, freq * 4.5), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(1200, freq * 1.8), now + duration);
  filter.connect(ctx.destination);

  // Fundamental (warm woody triangle)
  const osc1 = ctx.createOscillator();
  const g1 = ctx.createGain();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq * 0.995, now);
  osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.012);
  g1.gain.setValueAtTime(0.0001, now);
  g1.gain.linearRampToValueAtTime(volume, now + 0.006);
  g1.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc1.connect(g1);
  g1.connect(filter);
  osc1.start(now);
  osc1.stop(now + duration + 0.04);

  // Pure bell overtone (octave shimmer)
  const osc2 = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);
  g2.gain.setValueAtTime(0.0001, now);
  g2.gain.linearRampToValueAtTime(volume * 0.28, now + 0.004);
  g2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);
  osc2.connect(g2);
  g2.connect(filter);
  osc2.start(now);
  osc2.stop(now + duration * 0.6 + 0.03);

  // Crisp pluck transient (brief 3rd harmonic)
  const osc3 = ctx.createOscillator();
  const g3 = ctx.createGain();
  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(freq * 3, now);
  g3.gain.setValueAtTime(0.0001, now);
  g3.gain.linearRampToValueAtTime(volume * 0.14, now + 0.003);
  g3.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
  osc3.connect(g3);
  g3.connect(filter);
  osc3.start(now);
  osc3.stop(now + 0.06);
}

/** Rounded, playful low buzzer note (filtered dual-voice downward glide) */
function playBuzzerNote(
  startFreq: number,
  endFreq: number,
  startOffset: number,
  duration: number,
  volume = 0.13
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(760, now);
  filter.frequency.exponentialRampToValueAtTime(240, now + duration);
  filter.Q.setValueAtTime(2.2, now);
  filter.connect(ctx.destination);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(volume, now + 0.01);
  env.gain.setValueAtTime(volume * 0.85, now + duration * 0.4);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  env.connect(filter);

  // Warm slightly detuned sawtooth + lower body triangle
  const saw = ctx.createOscillator();
  saw.type = 'sawtooth';
  saw.frequency.setValueAtTime(startFreq, now);
  saw.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.9);
  saw.connect(env);
  saw.start(now);
  saw.stop(now + duration + 0.04);

  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(startFreq * 0.5, now);
  sub.frequency.exponentialRampToValueAtTime(endFreq * 0.5, now + duration * 0.9);
  subGain.gain.setValueAtTime(0.65, now);
  sub.connect(subGain);
  subGain.connect(env);
  sub.start(now);
  sub.stop(now + duration + 0.04);
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  playTone(540, 0, 0.05, 'triangle', 0.055);
}

/** Bouncy, joyful ascending "da-DING!" chime inspired by gamified learning apps */
export function playCorrectSound(enabled: boolean, combo = 1) {
  if (!enabled) return;
  // Musical semitone rise on streaks (max +5 semitones so it always sounds pleasant)
  const semitones = Math.min(Math.max(0, combo - 1), 5);
  const ratio = Math.pow(2, semitones / 12);

  if (combo >= 3) {
    // Celebratory 3-note rising chime for streak combos
    playChimeNote(587.33 * ratio, 0, 0.14, 0.14); // D5
    playChimeNote(739.99 * ratio, 0.068, 0.16, 0.15); // F#5
    playChimeNote(880.0 * ratio, 0.135, 0.38, 0.18); // A5
    playTone(1760.0 * ratio, 0.14, 0.24, 'sine', 0.035); // subtle sparkle
  } else {
    // Crisp iconic two-note rising "ba-DING!" (F#5 → B5 / C6 feel)
    playChimeNote(587.33 * ratio, 0, 0.14, 0.15); // D5
    playChimeNote(880.0 * ratio, 0.075, 0.36, 0.18); // A5 (bright fifth)
    playTone(1760.0 * ratio, 0.08, 0.22, 'sine', 0.03); // gentle bell sparkle
  }
}

/** Friendly, soft two-beat descending "buh-BUM" wrong-answer sound */
export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playBuzzerNote(208, 175, 0, 0.14, 0.14); // quick low bump
  playBuzzerNote(175, 131, 0.115, 0.26, 0.16); // soft descending womp
}

export function playCompleteSound(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playChimeNote(n, idx * 0.09, idx === notes.length - 1 ? 0.45 : 0.18, 0.16);
  });
}

export function playChestSound(enabled: boolean) {
  if (!enabled) return;
  playChimeNote(587.33, 0, 0.14, 0.13);
  playChimeNote(739.99, 0.08, 0.16, 0.13);
  playChimeNote(880, 0.16, 0.18, 0.14);
  playChimeNote(1174.66, 0.24, 0.36, 0.16);
}

export function playPurchaseSound(enabled: boolean) {
  if (!enabled) return;
  playChimeNote(698.46, 0, 0.12, 0.13);
  playChimeNote(1046.5, 0.085, 0.26, 0.15);
}

export function playStreakSound(enabled: boolean) {
  if (!enabled) return;
  const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
  notes.forEach((n, idx) => {
    playChimeNote(n, idx * 0.075, idx === notes.length - 1 ? 0.5 : 0.2, 0.16);
  });
  playTone(1174.66, 0.36, 0.42, 'sine', 0.06);
}
