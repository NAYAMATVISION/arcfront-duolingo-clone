// Duolingo-style sound effects via Web Audio API — zero external files

let ctx: AudioContext | null = null;

async function ensureCtx(): Promise<AudioContext | null> {
  try {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

function scheduleTone(
  c: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType,
  gain: number,
  delay = 0,
  endFreq?: number
) {
  const startAt = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.connect(g);
  g.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + duration);
  }
  g.gain.setValueAtTime(0.0001, startAt);
  g.gain.linearRampToValueAtTime(gain, startAt + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.03);
}

/** Crisp short tactile click (600 Hz -> 300 Hz over 45ms) */
export async function playTapSound() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    scheduleTone(c, 600, 0.045, "sine", 0.14, 0, 300);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Bright, crisp ascending two-note bell chime (B4 -> E5) with triangle + sine harmonic */
export async function playCorrectSound() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    // Note 1: B4 (493.88 Hz)
    scheduleTone(c, 493.88, 0.14, "sine", 0.2, 0);
    scheduleTone(c, 493.88 * 2, 0.12, "triangle", 0.07, 0);
    // Note 2: E5 (659.25 Hz)
    scheduleTone(c, 659.25, 0.28, "sine", 0.24, 0.09);
    scheduleTone(c, 659.25 * 2, 0.22, "triangle", 0.08, 0.09);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Gentle low two-tone buzz (E3 -> C3 sawtooth/triangle blend) */
export async function playWrongSound() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    // E3 (164.81 Hz)
    scheduleTone(c, 164.81, 0.16, "triangle", 0.2, 0);
    scheduleTone(c, 164.81, 0.16, "sawtooth", 0.07, 0);
    // C3 (130.81 Hz)
    scheduleTone(c, 130.81, 0.26, "triangle", 0.22, 0.12);
    scheduleTone(c, 130.81, 0.26, "sawtooth", 0.08, 0.12);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Three-note ascending combo chime */
export async function playComboSound() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    scheduleTone(c, 523.25, 0.11, "sine", 0.16, 0);
    scheduleTone(c, 659.25, 0.11, "sine", 0.16, 0.09);
    scheduleTone(c, 783.99, 0.22, "sine", 0.2, 0.18);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Celebratory 4-note ascending fanfare (C5 -> E5 -> G5 -> C6) */
export async function playLessonCompleteSound() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    scheduleTone(c, 523.25, 0.14, "sine", 0.18, 0);     // C5
    scheduleTone(c, 659.25, 0.14, "sine", 0.18, 0.11);  // E5
    scheduleTone(c, 783.99, 0.14, "sine", 0.18, 0.22);  // G5
    scheduleTone(c, 1046.5, 0.45, "sine", 0.22, 0.34);  // C6
    scheduleTone(c, 1046.5, 0.4, "triangle", 0.08, 0.34);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}
