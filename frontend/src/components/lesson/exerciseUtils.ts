import type { Exercise } from "@/types/duolingo";

export interface ExerciseOptions {
  choices?: string[];
  visual?: boolean;
  visual_cards?: boolean;
  is_new_word?: boolean;
  dialogue_prompt?: string;
  character?: string;
  words?: string[];
  is_listening?: boolean;
  audio_text?: string;
  lang?: string;
  speaker1?: string;
  speaker1_text?: string;
  left?: string[];
  right?: string[];
  sentence?: string;
}

export function getExerciseOptions(ex: Exercise): ExerciseOptions {
  return (ex.options && typeof ex.options === "object" ? ex.options : {}) as ExerciseOptions;
}

/**
 * Smart normalization: case-, punctuation-, apostrophe-, and accent-insensitive
 * so e.g. "cafe", "Café!", or "s'il vous plait" match cleanly.
 */
export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[.,!?;:"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatCorrectAnswer(ex: Exercise): string {
  if (Array.isArray(ex.correct_answer)) {
    return (ex.correct_answer as string[]).join(" ");
  }
  if (ex.correct_answer && typeof ex.correct_answer === "object") {
    return Object.entries(ex.correct_answer as Record<string, string>)
      .map(([k, v]) => `${k} → ${v}`)
      .join(", ");
  }
  return String(ex.correct_answer ?? "");
}

export function extractPhraseAfterColon(promptText: string): string | null {
  if (!promptText.includes(":")) return null;
  const after = promptText.split(":").slice(1).join(":").trim();
  return after || null;
}

export function getFrenchSpeechOnCorrect(ex: Exercise): string | null {
  const opts = getExerciseOptions(ex);
  if (ex.type === "type_answer") {
    return String(ex.correct_answer ?? ex.target_text ?? "");
  }
  if (ex.type === "fill_blank") {
    const base = opts.sentence || ex.prompt_text;
    return base.replace("___", String(ex.correct_answer ?? ""));
  }
  if (ex.type === "complete_chat") {
    return String(ex.correct_answer ?? opts.speaker1_text ?? "");
  }
  if (ex.type === "word_bank") {
    if (opts.is_listening) {
      return opts.audio_text || (ex.correct_answer as string[]).join(" ");
    }
    const phrase = extractPhraseAfterColon(ex.prompt_text);
    if (phrase && !ex.prompt_text.toLowerCase().includes("write in french")) {
      return phrase;
    }
  }
  if (ex.type === "multiple_choice") {
    if (ex.prompt_text.toLowerCase().includes("which one of these") || opts.dialogue_prompt) {
      return String(ex.correct_answer ?? "");
    }
    const match = ex.prompt_text.match(/'([^']+)'/);
    if (match && ex.prompt_text.toLowerCase().includes("what does")) {
      return match[1];
    }
    if (ex.prompt_text.toLowerCase().includes("how do you say")) {
      return String(ex.correct_answer ?? "");
    }
  }
  return null;
}

const FRENCH_DISTRACTORS = [
  "merci",
  "bonjour",
  "thé",
  "eau",
  "pain",
  "avec",
  "oui",
  "non",
  "très",
  "bonsoir",
  "salut",
  "madame",
  "beaucoup",
  "pour",
];

/**
 * Deterministically build shuffled French word bank tiles (+2 distractors)
 * from a type_answer exercise's target answer.
 */
export function getTypeAnswerWordBank(ex: Exercise): string[] {
  const raw = String(ex.correct_answer ?? ex.target_text ?? "").trim();
  const tokens = raw
    .replace(/[.,!?;:"()]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const normalizedSet = new Set(tokens.map((t) => normalizeAnswer(t)));
  const distractors: string[] = [];
  for (let i = 0; i < FRENCH_DISTRACTORS.length && distractors.length < 2; i++) {
    const candidate =
      FRENCH_DISTRACTORS[(Math.abs(ex.id) * 3 + i) % FRENCH_DISTRACTORS.length];
    if (!normalizedSet.has(normalizeAnswer(candidate))) {
      normalizedSet.add(normalizeAnswer(candidate));
      distractors.push(candidate);
    }
  }

  const combined = [...tokens, ...distractors];
  // Deterministic Fisher-Yates shuffle seeded by exercise.id
  let seed = Math.abs(ex.id * 9301 + 49297) % 233280;
  for (let i = combined.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    const tmp = combined[i];
    combined[i] = combined[j];
    combined[j] = tmp;
  }
  return combined;
}
