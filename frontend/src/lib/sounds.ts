// Duolingo-style sound effects via Web Audio API — zero external files

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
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
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.16,
  delay = 0
) {
  try {
    const c = getCtx();
    if (!c) return;
    const startAt = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.connect(g);
    g.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(gain, startAt + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.04);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Soft, crisp pop when tapping word tiles or cards */
export function playTapSound() {
  try {
    const c = getCtx();
    if (!c) return;
    const startAt = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.connect(g);
    g.connect(c.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, startAt);
    osc.frequency.exponentialRampToValueAtTime(920, startAt + 0.045);
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(0.11, startAt + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.065);
    osc.start(startAt);
    osc.stop(startAt + 0.08);
  } catch {
    // Ignore autoplay / audio hardware restrictions
  }
}

/** Bright ascending major chime (C5 -> E5 -> G5) */
export function playCorrectSound() {
  playTone(523.25, 0.13, "sine", 0.16, 0);     // C5
  playTone(659.25, 0.13, "sine", 0.16, 0.08);  // E5
  playTone(783.99, 0.24, "sine", 0.18, 0.16);  // G5
}

/** Gentle low two-tone buzz (E3 -> C3) */
export function playWrongSound() {
  playTone(164.81, 0.16, "triangle", 0.2, 0);    // E3
  playTone(130.81, 0.24, "triangle", 0.22, 0.12); // C3
}

/** Three-note ascending combo chime */
export function playComboSound() {
  playTone(523.25, 0.1, "sine", 0.15, 0);
  playTone(659.25, 0.1, "sine", 0.15, 0.09);
  playTone(783.99, 0.2, "sine", 0.18, 0.18);
}

/** Celebratory 4-note fanfare chord */
export function playLessonCompleteSound() {
  playTone(523.25, 0.14, "sine", 0.16, 0);     // C5
  playTone(659.25, 0.14, "sine", 0.16, 0.11);  // E5
  playTone(783.99, 0.14, "sine", 0.16, 0.22);  // G5
  // Final C major chord swell
  playTone(523.25, 0.42, "sine", 0.11, 0.34);  // C5
  playTone(659.25, 0.42, "sine", 0.11, 0.34);  // E5
  playTone(783.99, 0.42, "sine", 0.11, 0.34);  // G5
  playTone(1046.5, 0.46, "sine", 0.18, 0.34);  // C6
}
