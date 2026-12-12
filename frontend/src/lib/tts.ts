// French TTS via Web Speech API

export function speakFrench(text: string, slow = false) {
  try {
    if (typeof window === "undefined" || !window.speechSynthesis || !text.trim()) {
      return;
    }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "fr-FR";
    utt.rate = slow ? 0.65 : 1.0;
    utt.pitch = 1.0;
    window.speechSynthesis.speak(utt);
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
}

export const speakFr = speakFrench;
