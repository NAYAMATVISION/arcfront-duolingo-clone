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
  endFreq?: number,
  destination?: AudioNode
) {
  const startAt = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.connect(g);
  g.connect(destination ?? c.destination);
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
    scheduleTone(c, 493.88, 0.14, "sine", 0.2, 0);
    scheduleTone(c, 493.88 * 2, 0.12, "triangle", 0.07, 0);
    scheduleTone(c, 659.25, 0.28, "sine", 0.24, 0.09);
    scheduleTone(c, 659.25 * 2, 0.22, "triangle", 0.08, 0.09);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Unmistakable descending two-tone bonk/buzz (E3 164.81Hz -> Bb2 116.54Hz with low-pass filter, ~280ms) */
export async function playWrongSound() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520, c.currentTime);
    filter.Q.setValueAtTime(1.2, c.currentTime);
    filter.connect(c.destination);

    // Tone 1: E3 (164.81 Hz)
    scheduleTone(c, 164.81, 0.13, "sawtooth", 0.14, 0, 152, filter);
    scheduleTone(c, 164.81, 0.13, "triangle", 0.2, 0, 152, filter);
    // Tone 2: Bb2 (116.54 Hz)
    scheduleTone(c, 116.54, 0.17, "sawtooth", 0.16, 0.11, 108, filter);
    scheduleTone(c, 116.54, 0.17, "triangle", 0.22, 0.11, 108, filter);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Cheerful, bouncy owl chirp/pop (G5 -> C6 -> E6 rapid bubbly sweep, ~180ms) */
export async function playBirdPopSound() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    scheduleTone(c, 783.99, 0.065, "sine", 0.15, 0, 1046.5);     // G5 -> C6
    scheduleTone(c, 1046.5, 0.065, "sine", 0.17, 0.055, 1318.51); // C6 -> E6
    scheduleTone(c, 1318.51, 0.08, "triangle", 0.12, 0.11, 1480); // E6 bubbly tail
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Warm, upbeat Duolingo startup marimba/bell melody (C5 -> E5 -> G5 -> B5 -> C6) */
export async function playLoadingJingle() {
  try {
    const c = await ensureCtx();
    if (!c) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.085;
      const isLast = idx === notes.length - 1;
      scheduleTone(c, freq, isLast ? 0.34 : 0.13, "sine", isLast ? 0.2 : 0.15, delay);
      scheduleTone(c, freq * 2, isLast ? 0.24 : 0.09, "triangle", 0.05, delay);
    });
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
    scheduleTone(c, 523.25, 0.14, "sine", 0.18, 0);
    scheduleTone(c, 659.25, 0.14, "sine", 0.18, 0.11);
    scheduleTone(c, 783.99, 0.14, "sine", 0.18, 0.22);
    scheduleTone(c, 1046.5, 0.45, "sine", 0.22, 0.34);
    scheduleTone(c, 1046.5, 0.4, "triangle", 0.08, 0.34);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}
