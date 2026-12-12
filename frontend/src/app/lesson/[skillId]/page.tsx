"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, Flag, Sparkles, Turtle, Volume2, X } from "lucide-react";
import { api } from "@/lib/api";
import type { Exercise, Lesson, LessonCompleteResponse } from "@/types/duolingo";
import { useUser } from "@/context/UserContext";
import { speakFrench } from "@/lib/tts";
import {
  playCorrectSound,
  playLessonCompleteSound,
  playTapSound,
  playWrongSound,
} from "@/lib/sounds";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { TactileButton } from "@/components/ui/TactileButton";
import { BlueGem, RedHeart } from "@/components/ui/DuolingoIcons";
import { CharacterAvatar, DuoOwl } from "@/components/ui/DuoMascot";

/* ── Food illustration SVGs ──────────────────────────────────────────── */
function CafeSVG() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
      <rect x="10" y="20" width="28" height="22" rx="4" fill="#6B3A2A" />
      <rect x="12" y="22" width="24" height="18" rx="3" fill="#C8860A" />
      <ellipse cx="24" cy="22" rx="12" ry="4" fill="#8B5E0A" />
      <path d="M38 26 Q46 26 46 32 Q46 38 38 38" stroke="#6B3A2A" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="24" cy="44" rx="16" ry="4" fill="#8B5E0A" />
    </svg>
  );
}

function TheSVG() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
      <rect x="12" y="22" width="26" height="20" rx="4" fill="#DDF4FF" stroke="#84D8FF" strokeWidth="2" />
      <path d="M38 28 Q46 28 46 34 Q46 40 38 40" stroke="#84D8FF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="25" cy="44" rx="14" ry="3.5" fill="#84D8FF" opacity="0.5" />
      <path d="M20 22 Q22 14 25 12 Q28 14 30 22" fill="#84D8FF" opacity="0.4" />
    </svg>
  );
}

function CroissantSVG() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
      <path d="M10 36 Q14 18 28 16 Q42 18 46 36 Q38 44 28 42 Q18 44 10 36Z" fill="#E5A500" />
      <path d="M14 34 Q18 20 28 18 Q38 20 42 34" fill="#FFC800" opacity="0.6" />
      <path d="M10 36 Q14 30 20 28" stroke="#C8860A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function EauSVG() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
      <rect x="16" y="16" width="24" height="30" rx="4" fill="#DDF4FF" stroke="#84D8FF" strokeWidth="2" />
      <ellipse cx="28" cy="16" rx="8" ry="3" fill="#84D8FF" opacity="0.6" />
      <path d="M22 30 Q28 26 34 30" stroke="#49C0F8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function PainSVG() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
      <path d="M8 32 Q10 20 28 18 Q46 20 48 32 Q46 42 28 42 Q10 42 8 32Z" fill="#E5A500" />
      <path d="M12 30 Q14 22 28 20 Q42 22 44 30" fill="#FFC800" opacity="0.5" />
      <path d="M16 28 Q20 24 28 24 Q36 24 40 28" stroke="#C8860A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const FOOD_SVGS: Record<string, React.ReactNode> = {
  café: <CafeSVG />,
  coffee: <CafeSVG />,
  thé: <TheSVG />,
  tea: <TheSVG />,
  croissant: <CroissantSVG />,
  eau: <EauSVG />,
  water: <EauSVG />,
  pain: <PainSVG />,
  bread: <PainSVG />,
};

/* ── Sad / Pleading Duo SVG for Exit Modal ───────────────────────────── */
function SadDuoSVG({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <ellipse cx="60" cy="76" rx="35" ry="32" fill="#58CC02" />
      <circle cx="60" cy="46" r="31" fill="#58CC02" />
      <ellipse cx="60" cy="80" rx="21" ry="19" fill="#89E219" />
      <ellipse cx="26" cy="74" rx="12" ry="20" fill="#46A302" transform="rotate(-8 26 74)" />
      <ellipse cx="94" cy="74" rx="12" ry="20" fill="#46A302" transform="rotate(8 94 74)" />
      {/* Eyes */}
      <circle cx="46" cy="43" r="12.5" fill="white" />
      <circle cx="74" cy="43" r="12.5" fill="white" />
      <circle cx="47" cy="44" r="9.5" fill="#49C0F8" />
      <circle cx="73" cy="44" r="9.5" fill="#49C0F8" />
      <circle cx="48" cy="45" r="5.5" fill="#1A1A1A" />
      <circle cx="72" cy="45" r="5.5" fill="#1A1A1A" />
      <circle cx="50" cy="42" r="2.5" fill="white" />
      <circle cx="74" cy="42" r="2.5" fill="white" />
      {/* Teardrop */}
      <path d="M36 53 Q33 59 36 62 Q39 59 36 53Z" fill="#49C0F8" />
      {/* Sad eyebrows */}
      <path d="M34 32 L52 28" stroke="#46A302" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M86 32 L68 28" stroke="#46A302" strokeWidth="3.5" strokeLinecap="round" />
      {/* Beak */}
      <path d="M53 55 L60 64 L67 55 Q60 51 53 55Z" fill="#FF9600" />
      {/* Ears */}
      <path d="M36 18 L43 32 L29 30Z" fill="#46A302" />
      <path d="M84 18 L91 30 L77 32Z" fill="#46A302" />
      {/* Feet */}
      <ellipse cx="46" cy="110" rx="10" ry="5" fill="#FF9600" />
      <ellipse cx="74" cy="110" rx="10" ry="5" fill="#FF9600" />
    </svg>
  );
}

/* ── Exercise option parsers & helpers ─────────────────────────────────── */
interface ExerciseOptions {
  choices?: string[];
  visual?: boolean;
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

function getOptions(ex: Exercise): ExerciseOptions {
  return (ex.options && typeof ex.options === "object" ? ex.options : {}) as ExerciseOptions;
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/\s*([,!?;:.])/g, "$1")
    .replace(/[.!?]+$/, "");
}

function formatCorrectAnswer(ex: Exercise): string {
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

function getFrenchPromptText(ex: Exercise): string | null {
  const opts = getOptions(ex);
  if (ex.type === "word_bank") {
    if (opts.is_listening) return opts.audio_text || ex.target_text || null;
    if (ex.prompt_text.includes(":")) {
      const afterColon = ex.prompt_text.split(":").slice(1).join(":").trim();
      return afterColon || null;
    }
    return null;
  }
  if (ex.type === "complete_chat") {
    return opts.speaker1_text || ex.target_text || null;
  }
  if (ex.type === "fill_blank") {
    const base = opts.sentence || ex.prompt_text;
    return base.replace("___", "...");
  }
  if (ex.type === "multiple_choice") {
    if (opts.dialogue_prompt) return null;
    const match = ex.prompt_text.match(/'([^']+)'/);
    if (match && ex.prompt_text.toLowerCase().includes("what does")) {
      return match[1];
    }
    return null;
  }
  return null;
}

function getFrenchSpeechOnCorrect(ex: Exercise): string | null {
  const opts = getOptions(ex);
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
    if (opts.is_listening) return opts.audio_text || (ex.correct_answer as string[]).join(" ");
    if (ex.prompt_text.includes(":")) {
      return ex.prompt_text.split(":").slice(1).join(":").trim();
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

const ENCOURAGEMENTS = ["Awesome!", "Excellent!", "Nicely done!"];
const FRENCH_ACCENTS = ["é", "è", "ê", "à", "ç", "î", "ô", "ù", "'"];

function LessonPlayer() {
  const params = useParams<{ skillId: string }>();
  const router = useRouter();
  const { user, refreshUser, showToast } = useUser();

  const skillId = Number(params?.skillId);

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [minDone, setMinDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [streakInLesson, setStreakInLesson] = useState(0);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [checking, setChecking] = useState(false);
  const [headline, setHeadline] = useState(ENCOURAGEMENTS[0]);

  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [heartShakeKey, setHeartShakeKey] = useState(0);
  const [refillLoading, setRefillLoading] = useState<"gems" | "practice" | null>(null);

  // Per-exercise interactive answer states
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [placedWordIndices, setPlacedWordIndices] = useState<number[]>([]);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);
  const [matchedRights, setMatchedRights] = useState<string[]>([]);
  const [mismatchPair, setMismatchPair] = useState<{ left: string; right: string } | null>(null);

  // Completion state
  const [completeResult, setCompleteResult] = useState<LessonCompleteResponse | null>(null);
  const [completing, setCompleting] = useState(false);
  const completionTriggeredRef = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  /* ── Load lesson ─────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!skillId || Number.isNaN(skillId)) {
      setError("Invalid skill ID.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    api
      .getNextLesson(skillId)
      .then((data) => {
        setLesson(data);
      })
      .catch(() => {
        setError("Could not load this lesson. Make sure the backend is running on port 8001.");
      })
      .finally(() => setLoading(false));
  }, [skillId]);

  const exercises = useMemo(() => lesson?.exercises ?? [], [lesson]);
  const isLessonComplete = Boolean(lesson && exercises.length > 0 && currentIndex >= exercises.length);
  const currentExercise = !isLessonComplete ? exercises[currentIndex] ?? null : null;

  /* ── Reset per-exercise inputs when moving to next exercise ─────────── */
  useEffect(() => {
    setSelectedChoice(null);
    setPlacedWordIndices([]);
    setTypedAnswer("");
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedLefts([]);
    setMatchedRights([]);
    setMismatchPair(null);
    setStatus("idle");

    if (!currentExercise) return;
    const opts = getOptions(currentExercise);
    if (currentExercise.type === "word_bank" && opts.is_listening) {
      const text = opts.audio_text || currentExercise.target_text || "";
      if (text) {
        const timer = setTimeout(() => speakFrench(text, false), 250);
        return () => clearTimeout(timer);
      }
    }
    if (currentExercise.type === "type_answer") {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, currentExercise]);

  /* ── Complete lesson API call when finishing last exercise ──────────── */
  useEffect(() => {
    if (!isLessonComplete || !lesson || completionTriggeredRef.current) return;
    completionTriggeredRef.current = true;
    setCompleting(true);
    playLessonCompleteSound();
    const earnedXp = Math.max(10, 15 + correctCount * 2 - mistakesCount);
    api
      .completeLesson(lesson.id, {
        xp_earned: earnedXp,
        mistakes_count: mistakesCount,
      })
      .then(async (res) => {
        setCompleteResult(res);
        await refreshUser();
      })
      .catch(() => {
        // Still display completion summary even if offline
      })
      .finally(() => setCompleting(false));
  }, [isLessonComplete, lesson, correctCount, mistakesCount, refreshUser]);

  /* ── Determine if user has provided an answer ───────────────────────── */
  const canCheck = useMemo(() => {
    if (!currentExercise || status !== "idle") return false;
    const opts = getOptions(currentExercise);
    switch (currentExercise.type) {
      case "multiple_choice":
      case "fill_blank":
      case "complete_chat":
        return selectedChoice !== null;
      case "word_bank":
        return placedWordIndices.length > 0;
      case "type_answer":
        return typedAnswer.trim().length > 0;
      case "match_pairs": {
        const total = opts.left?.length ?? 0;
        return total > 0 && matchedLefts.length === total;
      }
      default:
        return false;
    }
  }, [
    currentExercise,
    status,
    selectedChoice,
    placedWordIndices.length,
    typedAnswer,
    matchedLefts.length,
  ]);

  /* ── Check current answer ───────────────────────────────────────────── */
  const handleCheck = useCallback(async () => {
    if (!currentExercise || !canCheck || checking) return;
    const opts = getOptions(currentExercise);
    let isCorrect = false;

    switch (currentExercise.type) {
      case "multiple_choice":
      case "fill_blank":
      case "complete_chat":
        isCorrect =
          normalizeText(selectedChoice ?? "") ===
          normalizeText(String(currentExercise.correct_answer ?? ""));
        break;
      case "word_bank": {
        const words = opts.words ?? [];
        const userWords = placedWordIndices.map((idx) => words[idx]).join(" ");
        const expectedWords = Array.isArray(currentExercise.correct_answer)
          ? (currentExercise.correct_answer as string[]).join(" ")
          : String(currentExercise.correct_answer ?? "");
        isCorrect = normalizeText(userWords) === normalizeText(expectedWords);
        break;
      }
      case "type_answer":
        isCorrect =
          normalizeText(typedAnswer) ===
          normalizeText(String(currentExercise.correct_answer ?? ""));
        break;
      case "match_pairs": {
        const total = opts.left?.length ?? 0;
        isCorrect = total > 0 && matchedLefts.length === total;
        break;
      }
    }

    if (isCorrect) {
      setStatus("correct");
      setStreakInLesson((s) => s + 1);
      setCorrectCount((c) => c + 1);
      setHeadline(ENCOURAGEMENTS[currentIndex % ENCOURAGEMENTS.length]);
      playCorrectSound();
      const frenchToSpeak = getFrenchSpeechOnCorrect(currentExercise);
      if (frenchToSpeak) {
        speakFrench(frenchToSpeak, false);
      }
    } else {
      setStatus("wrong");
      setStreakInLesson(0);
      setMistakesCount((m) => m + 1);
      playWrongSound();
      setChecking(true);
      try {
        await api.loseHeart();
        await refreshUser();
        setHeartShakeKey((k) => k + 1);
      } catch {
        // Ignore transient network errors
      } finally {
        setChecking(false);
      }
    }
  }, [
    currentExercise,
    canCheck,
    checking,
    selectedChoice,
    placedWordIndices,
    typedAnswer,
    matchedLefts.length,
    currentIndex,
    refreshUser,
  ]);

  /* ── Advance to next exercise or skip ───────────────────────────────── */
  const handleNext = useCallback(() => {
    if (status === "idle") return;
    playTapSound();
    setCurrentIndex((i) => i + 1);
  }, [status]);

  const handleSkip = useCallback(() => {
    if (status !== "idle") return;
    playTapSound();
    setStreakInLesson(0);
    setCurrentIndex((i) => i + 1);
  }, [status]);

  /* ── Match pairs click handler ──────────────────────────────────────── */
  const handleMatchTap = useCallback(
    (side: "left" | "right", value: string) => {
      if (!currentExercise || status !== "idle") return;
      const mapping = (currentExercise.correct_answer ?? {}) as Record<string, string>;

      if (side === "left" && matchedLefts.includes(value)) return;
      if (side === "right" && matchedRights.includes(value)) return;

      const nextLeft = side === "left" ? (selectedLeft === value ? null : value) : selectedLeft;
      const nextRight = side === "right" ? (selectedRight === value ? null : value) : selectedRight;

      if (!nextLeft || !nextRight) {
        playTapSound();
        setSelectedLeft(nextLeft);
        setSelectedRight(nextRight);
        return;
      }

      if (mapping[nextLeft] === nextRight) {
        playTapSound();
        setMatchedLefts((prev) => [...prev, nextLeft]);
        setMatchedRights((prev) => [...prev, nextRight]);
        setSelectedLeft(null);
        setSelectedRight(null);
      } else {
        playWrongSound();
        setMismatchPair({ left: nextLeft, right: nextRight });
        setSelectedLeft(null);
        setSelectedRight(null);
        setTimeout(() => setMismatchPair(null), 500);
      }
    },
    [currentExercise, status, matchedLefts, matchedRights, selectedLeft, selectedRight]
  );

  /* ── Out-of-hearts refill handler ───────────────────────────────────── */
  const isOutOfHearts = Boolean(user && user.hearts === 0 && !isLessonComplete);

  async function handleRefill(method: "gems" | "practice") {
    setRefillLoading(method);
    try {
      await api.refillHearts(method);
      await refreshUser();
      playCorrectSound();
      showToast(
        method === "gems" ? "All 5 hearts refilled!" : "Free practice heart added!",
        "success"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      showToast(msg.includes("gems") ? "Not enough gems!" : "Could not refill hearts", "error");
    } finally {
      setRefillLoading(null);
    }
  }

  /* ── Keyboard shortcuts (Enter + 1..4 for multiple choice) ──────────── */
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (exitModalOpen || isOutOfHearts || isLessonComplete) return;
      if (e.key === "Enter") {
        e.preventDefault();
        if (status === "idle" && canCheck) {
          void handleCheck();
        } else if (status === "correct" || status === "wrong") {
          handleNext();
        }
        return;
      }
      if (
        status === "idle" &&
        currentExercise &&
        (currentExercise.type === "multiple_choice" ||
          currentExercise.type === "fill_blank" ||
          currentExercise.type === "complete_chat") &&
        ["1", "2", "3", "4"].includes(e.key)
      ) {
        const idx = Number(e.key) - 1;
        const choices = getOptions(currentExercise).choices ?? [];
        if (choices[idx]) {
          playTapSound();
          setSelectedChoice(choices[idx]);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    exitModalOpen,
    isOutOfHearts,
    isLessonComplete,
    status,
    canCheck,
    handleCheck,
    handleNext,
    currentExercise,
  ]);

  /* ── Loading & Error Views ──────────────────────────────────────────── */
  if (loading || !minDone) {
    return <LoadingScreen minDuration={800} onReady={() => setMinDone(true)} />;
  }

  if (error || !lesson || exercises.length === 0) {
    return (
      <div className="min-h-screen bg-[#131F24] text-white flex flex-col items-center justify-center px-6 gap-5">
        <DuoOwl size={96} />
        <h1 className="text-2xl font-black text-center">
          {error ? "Couldn't load lesson" : "No exercises found"}
        </h1>
        <p className="text-[#AFAFAF] text-sm text-center max-w-sm">
          {error ?? "This skill doesn't have exercises yet."}
        </p>
        <div className="flex gap-3">
          <TactileButton variant="white" onClick={() => router.push("/")}>
            BACK TO PATH
          </TactileButton>
          <TactileButton variant="blue" onClick={() => window.location.reload()}>
            RETRY
          </TactileButton>
        </div>
      </div>
    );
  }

  /* ── Lesson Complete Screen ─────────────────────────────────────────── */
  if (isLessonComplete) {
    const total = exercises.length;
    const accuracy = Math.max(0, Math.round(((total - mistakesCount) / total) * 100));
    const earnedXp = Math.max(10, 15 + correctCount * 2 - mistakesCount);

    return (
      <div className="min-h-screen bg-[#131F24] text-white flex flex-col justify-between">
        <div className="max-w-[640px] w-full mx-auto flex-1 flex flex-col items-center justify-center px-6 py-10 text-center gap-6">
          <div className="animate-bounce-in">
            <DuoOwl size={130} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#FFC800] mb-1">Lesson complete!</h1>
            <p className="text-[#AFAFAF] font-bold">
              {lesson.title} • Keep up the momentum!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="bg-[#202F36] border-2 border-[#FFC800] rounded-2xl p-4 flex flex-col items-center">
              <span className="text-xs font-black uppercase tracking-wider text-[#FFC800] mb-1">
                Total XP
              </span>
              <span className="text-2xl font-black text-white">+{earnedXp} XP</span>
            </div>
            <div className="bg-[#202F36] border-2 border-[#58CC02] rounded-2xl p-4 flex flex-col items-center">
              <span className="text-xs font-black uppercase tracking-wider text-[#58CC02] mb-1">
                Accuracy
              </span>
              <span className="text-2xl font-black text-white">{accuracy}%</span>
            </div>
          </div>

          {completeResult && completeResult.newly_unlocked_achievements.length > 0 && (
            <div className="w-full max-w-md bg-[#202F36] border-2 border-[#CE82FF] rounded-2xl p-4 flex items-center gap-3 text-left">
              <Sparkles className="text-[#CE82FF] shrink-0" size={24} />
              <div>
                <p className="text-xs font-black uppercase text-[#CE82FF]">
                  Achievement Unlocked!
                </p>
                <p className="text-sm font-extrabold text-white">
                  {completeResult.newly_unlocked_achievements.map((a) => a.title).join(", ")}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="border-t-2 border-[#37464F] py-6 px-6 bg-[#131F24]">
          <div className="max-w-[1000px] mx-auto flex justify-end">
            <TactileButton
              variant="green"
              size="lg"
              disabled={completing}
              onClick={() => router.push("/")}
            >
              {completing ? "SAVING…" : "CONTINUE"}
            </TactileButton>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.min(100, (currentIndex / exercises.length) * 100);
  const isGoldCombo = streakInLesson >= 5;
  const ex = currentExercise!;
  const opts = getOptions(ex);
  const frenchPromptAudio = getFrenchPromptText(ex);

  return (
    <div className="min-h-screen bg-[#131F24] text-white flex flex-col">
      {/* ── Top Header Bar ─────────────────────────────────────────────── */}
      <header className="max-w-[1000px] w-full mx-auto pt-8 px-6 flex items-center gap-5">
        <button
          type="button"
          onClick={() => {
            playTapSound();
            setExitModalOpen(true);
          }}
          aria-label="Exit lesson"
          className="text-[#777777] hover:text-white transition-colors p-1 -ml-1 rounded-lg cursor-pointer"
        >
          <X size={28} strokeWidth={2.5} />
        </button>

        {/* Thick Animated Progress Bar */}
        <div className="flex-1 relative">
          {isGoldCombo && (
            <div className="absolute -top-7 right-0 flex items-center gap-1 bg-[#FFC800] text-[#131F24] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md animate-bounce-in">
              <span>5 IN A ROW</span>
            </div>
          )}
          <div className="h-4 flex-1 w-full bg-[#37464F] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${progressPct}%`,
                minWidth: progressPct > 0 ? "18px" : "0px",
                backgroundColor: isGoldCombo ? "#FFC800" : "#58CC02",
              }}
            >
              {progressPct > 0 && (
                <div className="h-1.5 mx-1.5 mt-1 rounded-full bg-white/30" />
              )}
            </div>
          </div>
        </div>

        {/* Live Hearts Counter */}
        <div
          key={heartShakeKey}
          className={`flex items-center gap-1.5 shrink-0 ${
            heartShakeKey > 0 ? "animate-heart-shake" : ""
          }`}
        >
          <RedHeart size={26} filled={(user?.hearts ?? 5) > 0} />
          <span className="text-[#FF4B4B] font-extrabold text-lg tabular-nums">
            {user?.hearts ?? 5}
          </span>
        </div>
      </header>

      {/* ── Center Exercise Stage ──────────────────────────────────────── */}
      <main className="max-w-[640px] w-full mx-auto flex-1 flex flex-col justify-center px-4 py-6">
        <div key={ex.id} className="flex flex-col gap-6 animate-bounce-in">
          {/* New Word badge */}
          {opts.is_new_word && (
            <div className="flex items-center gap-2 text-[#CE82FF] text-xs font-black uppercase tracking-wider">
              <span className="w-2.5 h-2.5 rounded-full bg-[#CE82FF]" />
              NEW WORD
            </div>
          )}

          {/* Exercise Prompt Heading */}
          <h1 className="text-2xl sm:text-[26px] font-black text-white leading-snug">
            {ex.prompt_text}
          </h1>

          {/* Character Speech Bubble (when helpful for non-listening/non-chat prompts) */}
          {ex.type !== "complete_chat" &&
            ex.type !== "match_pairs" &&
            !(ex.type === "word_bank" && opts.is_listening) &&
            (frenchPromptAudio || opts.dialogue_prompt) && (
              <div className="flex items-center gap-4">
                <CharacterAvatar name={ex.character_name || opts.character || "Duo"} size={64} />
                <div className="relative bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-4 py-3 flex items-center gap-3">
                  {frenchPromptAudio && (
                    <button
                      type="button"
                      onClick={() => speakFrench(frenchPromptAudio, false)}
                      aria-label="Listen to French phrase"
                      className="w-9 h-9 rounded-xl bg-[#49C0F8]/15 hover:bg-[#49C0F8]/25 text-[#49C0F8] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <Volume2 size={20} />
                    </button>
                  )}
                  <span className="font-extrabold text-base text-white">
                    {opts.dialogue_prompt || frenchPromptAudio}
                  </span>
                </div>
              </div>
            )}

          {/* ── 1. Multiple Choice ───────────────────────────────────── */}
          {ex.type === "multiple_choice" && (
            <div
              className={
                opts.visual
                  ? "grid grid-cols-2 gap-4"
                  : "flex flex-col gap-3"
              }
            >
              {(opts.choices ?? []).map((choice, idx) => {
                const isSelected = selectedChoice === choice;
                const isCorrectChoice =
                  status !== "idle" &&
                  normalizeText(choice) === normalizeText(String(ex.correct_answer ?? ""));
                const isWrongSelected = status === "wrong" && isSelected && !isCorrectChoice;

                let cardStyle =
                  "border-[#37464F] bg-[#202F36] text-white hover:border-[#49C0F8] hover:bg-[#253540]";
                if (isCorrectChoice) {
                  cardStyle = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
                } else if (isWrongSelected) {
                  cardStyle = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]";
                } else if (isSelected) {
                  cardStyle = "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]";
                }

                const svg = opts.visual ? FOOD_SVGS[choice.toLowerCase()] : null;

                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={status !== "idle"}
                    onClick={() => {
                      playTapSound();
                      setSelectedChoice(choice);
                      if (opts.visual) speakFrench(choice, false);
                    }}
                    className={`relative border-2 border-b-4 rounded-2xl font-extrabold text-base transition-all duration-100 select-none cursor-pointer flex items-center ${
                      opts.visual
                        ? "flex-col justify-center gap-3 p-5 min-h-[136px]"
                        : "gap-4 px-5 py-4 text-left"
                    } ${cardStyle}`}
                  >
                    <span className="w-7 h-7 rounded-lg border-2 border-[#37464F] text-xs font-black text-[#AFAFAF] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    {svg && <div className="flex justify-center">{svg}</div>}
                    <span className={opts.visual ? "text-center" : "flex-1"}>{choice}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* ── 2. Word Bank (Translation & Listening) ───────────────── */}
          {ex.type === "word_bank" && (
            <div className="flex flex-col gap-6">
              {opts.is_listening && (
                <div className="flex items-center justify-center gap-4 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakFrench(opts.audio_text || ex.target_text || "", false)
                    }
                    aria-label="Play audio"
                    className="w-24 h-24 rounded-3xl bg-[#1CB0F6] hover:bg-[#33BBFF] border-b-4 border-[#1899D6] active:border-b-0 active:translate-y-[4px] flex items-center justify-center text-white shadow-lg transition-all cursor-pointer"
                  >
                    <Volume2 size={42} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakFrench(opts.audio_text || ex.target_text || "", true)
                    }
                    aria-label="Play slow audio"
                    title="Listen slowly"
                    className="w-14 h-14 rounded-2xl bg-[#202F36] hover:bg-[#2A3D46] border-2 border-[#37464F] border-b-4 flex items-center justify-center text-[#49C0F8] transition-all cursor-pointer"
                  >
                    <Turtle size={24} />
                  </button>
                </div>
              )}

              {/* Answer tray */}
              <div className="min-h-[68px] border-t-2 border-b-2 border-[#37464F] py-3 flex flex-wrap gap-2 items-center">
                {placedWordIndices.length === 0 ? (
                  <span className="text-[#777777] text-sm font-bold">
                    Tap words below to build your answer...
                  </span>
                ) : (
                  placedWordIndices.map((wordIdx) => {
                    const word = (opts.words ?? [])[wordIdx];
                    return (
                      <button
                        key={`placed-${wordIdx}`}
                        type="button"
                        disabled={status !== "idle"}
                        onClick={() => {
                          playTapSound();
                          setPlacedWordIndices((prev) => prev.filter((i) => i !== wordIdx));
                        }}
                        className="px-4 py-2.5 rounded-xl border-2 border-b-4 border-[#37464F] bg-[#202F36] text-white font-extrabold text-sm hover:border-[#49C0F8] transition-all cursor-pointer"
                      >
                        {word}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Word bank pool */}
              <div className="flex flex-wrap justify-center gap-2.5">
                {(opts.words ?? []).map((word, idx) => {
                  const isPlaced = placedWordIndices.includes(idx);
                  return (
                    <button
                      key={`bank-${idx}-${word}`}
                      type="button"
                      disabled={isPlaced || status !== "idle"}
                      onClick={() => {
                        playTapSound();
                        setPlacedWordIndices((prev) => [...prev, idx]);
                        if (opts.is_listening) speakFrench(word, false);
                      }}
                      className={`px-4 py-2.5 rounded-xl border-2 font-extrabold text-sm transition-all select-none ${
                        isPlaced
                          ? "border-[#37464F] bg-[#131F24] text-transparent cursor-default"
                          : "border-[#37464F] border-b-4 bg-[#202F36] text-white hover:border-[#49C0F8] active:translate-y-[2px] cursor-pointer"
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 3. Complete the Chat ─────────────────────────────────── */}
          {ex.type === "complete_chat" && (
            <div className="flex flex-col gap-5">
              {/* Speaker 1 bubble */}
              <div className="flex items-center gap-3">
                <CharacterAvatar name={opts.speaker1 || ex.character_name || "Lily"} size={52} />
                <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-4 py-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakFrench(opts.speaker1_text || "", false)}
                    aria-label="Speak line"
                    className="w-8 h-8 rounded-lg bg-[#49C0F8]/15 text-[#49C0F8] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Volume2 size={18} />
                  </button>
                  <div>
                    <p className="text-[11px] font-black uppercase text-[#AFAFAF]">
                      {opts.speaker1 || "Speaker"}
                    </p>
                    <p className="font-extrabold text-white text-base">
                      {opts.speaker1_text}
                    </p>
                  </div>
                </div>
              </div>

              {/* Response options */}
              <div className="flex flex-col gap-3 pl-8">
                {(opts.choices ?? []).map((choice, idx) => {
                  const isSelected = selectedChoice === choice;
                  const isCorrectChoice =
                    status !== "idle" &&
                    normalizeText(choice) === normalizeText(String(ex.correct_answer ?? ""));
                  const isWrongSelected = status === "wrong" && isSelected && !isCorrectChoice;

                  let style =
                    "border-[#37464F] bg-[#202F36] text-white hover:border-[#49C0F8]";
                  if (isCorrectChoice) style = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
                  else if (isWrongSelected) style = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]";
                  else if (isSelected) style = "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]";

                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={status !== "idle"}
                      onClick={() => {
                        playTapSound();
                        setSelectedChoice(choice);
                        speakFrench(choice, false);
                      }}
                      className={`border-2 border-b-4 rounded-2xl px-5 py-4 text-left font-extrabold text-base flex items-center gap-3 transition-all cursor-pointer ${style}`}
                    >
                      <span className="w-7 h-7 rounded-lg border-2 border-[#37464F] text-xs font-black text-[#AFAFAF] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{choice}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 4. Match Pairs ───────────────────────────────────────── */}
          {ex.type === "match_pairs" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                {(opts.left ?? []).map((item) => {
                  const isMatched = matchedLefts.includes(item);
                  const isSelected = selectedLeft === item;
                  const isMismatch = mismatchPair?.left === item;
                  return (
                    <button
                      key={`l-${item}`}
                      type="button"
                      disabled={isMatched || status !== "idle"}
                      onClick={() => handleMatchTap("left", item)}
                      className={`px-4 py-3.5 rounded-2xl border-2 border-b-4 font-extrabold text-sm transition-all cursor-pointer ${
                        isMatched
                          ? "border-[#58CC02]/40 bg-[#1A2E1A] text-[#58CC02]/70 cursor-default"
                          : isMismatch
                          ? "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]"
                          : isSelected
                          ? "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]"
                          : "border-[#37464F] bg-[#202F36] text-white hover:border-[#49C0F8]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-col gap-3">
                {(opts.right ?? []).map((item) => {
                  const isMatched = matchedRights.includes(item);
                  const isSelected = selectedRight === item;
                  const isMismatch = mismatchPair?.right === item;
                  return (
                    <button
                      key={`r-${item}`}
                      type="button"
                      disabled={isMatched || status !== "idle"}
                      onClick={() => handleMatchTap("right", item)}
                      className={`px-4 py-3.5 rounded-2xl border-2 border-b-4 font-extrabold text-sm transition-all cursor-pointer ${
                        isMatched
                          ? "border-[#58CC02]/40 bg-[#1A2E1A] text-[#58CC02]/70 cursor-default"
                          : isMismatch
                          ? "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]"
                          : isSelected
                          ? "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]"
                          : "border-[#37464F] bg-[#202F36] text-white hover:border-[#49C0F8]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 5. Fill in the Blank ─────────────────────────────────── */}
          {ex.type === "fill_blank" && (
            <div className="flex flex-col gap-5">
              <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-5 py-5 text-lg font-extrabold text-white flex items-center flex-wrap gap-2">
                {(opts.sentence || ex.prompt_text).split("___").map((part, idx, arr) => (
                  <React.Fragment key={idx}>
                    <span>{part}</span>
                    {idx < arr.length - 1 && (
                      <span
                        className={`inline-flex items-center justify-center min-w-[72px] px-3 py-1 rounded-xl border-2 text-base font-black ${
                          selectedChoice
                            ? "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]"
                            : "border-dashed border-[#777777] text-[#777777]"
                        }`}
                      >
                        {selectedChoice ?? "___"}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(opts.choices ?? []).map((choice, idx) => {
                  const isSelected = selectedChoice === choice;
                  const isCorrectChoice =
                    status !== "idle" &&
                    normalizeText(choice) === normalizeText(String(ex.correct_answer ?? ""));
                  const isWrongSelected = status === "wrong" && isSelected && !isCorrectChoice;

                  let style =
                    "border-[#37464F] bg-[#202F36] text-white hover:border-[#49C0F8]";
                  if (isCorrectChoice) style = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
                  else if (isWrongSelected) style = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]";
                  else if (isSelected) style = "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]";

                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={status !== "idle"}
                      onClick={() => {
                        playTapSound();
                        setSelectedChoice(choice);
                        speakFrench(choice, false);
                      }}
                      className={`border-2 border-b-4 rounded-2xl px-4 py-3.5 font-extrabold text-base flex items-center gap-3 transition-all cursor-pointer ${style}`}
                    >
                      <span className="w-6 h-6 rounded-md border border-[#37464F] text-xs font-black text-[#AFAFAF] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span>{choice}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 6. Type Answer ───────────────────────────────────────── */}
          {ex.type === "type_answer" && (
            <div className="flex flex-col gap-3">
              <input
                ref={inputRef}
                type="text"
                value={typedAnswer}
                disabled={status !== "idle"}
                onChange={(e) => setTypedAnswer(e.target.value)}
                placeholder="Type in French..."
                className="w-full bg-[#202F36] border-2 border-[#37464F] focus:border-[#49C0F8] outline-none rounded-2xl px-5 py-4 text-white font-bold text-base placeholder:text-[#777777] transition-colors"
              />
              <div className="flex flex-wrap gap-2">
                {FRENCH_ACCENTS.map((char) => (
                  <button
                    key={char}
                    type="button"
                    disabled={status !== "idle"}
                    onClick={() => {
                      playTapSound();
                      setTypedAnswer((prev) => prev + char);
                      inputRef.current?.focus();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#202F36] border-2 border-[#37464F] hover:border-[#49C0F8] text-sm font-extrabold text-white cursor-pointer"
                  >
                    {char}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── Signature Full-Width Bottom Check / Feedback Drawer ────────── */}
      <footer
        className={`border-t-2 py-6 px-6 transition-colors duration-200 ${
          status === "correct"
            ? "bg-[#1A2E1A] border-[#58CC02]"
            : status === "wrong"
            ? "bg-[#2B191B] border-[#FF4B4B]"
            : "bg-[#131F24] border-[#37464F]"
        }`}
      >
        <div className="max-w-[1000px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Ready State */}
          {status === "idle" && (
            <>
              <TactileButton variant="white" size="md" onClick={handleSkip}>
                SKIP
              </TactileButton>
              <TactileButton
                variant={canCheck ? "green" : "disabled"}
                size="md"
                disabled={!canCheck || checking}
                onClick={handleCheck}
              >
                CHECK
              </TactileButton>
            </>
          )}

          {/* Correct State */}
          {status === "correct" && (
            <>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#58CC02] flex items-center justify-center text-[#131F24] shrink-0 animate-bounce-in">
                  <Check size={28} strokeWidth={3.5} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-[#58CC02]">{headline}</h2>
                  {ex.explanation && (
                    <p className="text-sm font-bold text-[#89E219]/90">{ex.explanation}</p>
                  )}
                  <div className="flex items-center gap-4 mt-1 text-[11px] font-black uppercase tracking-wider text-[#58CC02]/70">
                    <button
                      type="button"
                      onClick={() => showToast("Feedback noted: Too easy", "info")}
                      className="hover:text-[#58CC02] cursor-pointer"
                    >
                      TOO EASY
                    </button>
                    <button
                      type="button"
                      onClick={() => showToast("Feedback noted: Too difficult", "info")}
                      className="hover:text-[#58CC02] cursor-pointer"
                    >
                      TOO DIFFICULT
                    </button>
                    <button
                      type="button"
                      onClick={() => showToast("Exercise reported. Thanks!", "info")}
                      className="hover:text-[#58CC02] flex items-center gap-1 cursor-pointer"
                    >
                      <Flag size={11} />
                      REPORT
                    </button>
                  </div>
                </div>
              </div>
              <TactileButton variant="green" size="md" onClick={handleNext}>
                CONTINUE
              </TactileButton>
            </>
          )}

          {/* Incorrect State */}
          {status === "wrong" && (
            <>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#FF4B4B] flex items-center justify-center text-[#131F24] shrink-0 animate-bounce-in">
                  <X size={28} strokeWidth={3.5} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#FF4B4B]">Correct solution:</h2>
                  <p className="text-base font-extrabold text-white">
                    {formatCorrectAnswer(ex)}
                  </p>
                  {ex.explanation && (
                    <p className="text-xs font-bold text-[#FF4B4B]/85 mt-0.5">
                      {ex.explanation}
                    </p>
                  )}
                </div>
              </div>
              <TactileButton variant="red" size="md" onClick={handleNext}>
                GOT IT
              </TactileButton>
            </>
          )}
        </div>
      </footer>

      {/* ── Exit Confirmation Modal ("Wait, don't go!") ────────────────── */}
      {exitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="bg-[#131F24] border-2 border-[#37464F] rounded-2xl p-6 w-full max-w-sm flex flex-col items-center text-center gap-4 shadow-2xl animate-bounce-in">
            <SadDuoSVG size={92} />
            <div>
              <h2 className="text-xl font-black text-white">Wait, don&apos;t go!</h2>
              <p className="text-sm font-bold text-[#AFAFAF] mt-1">
                You&apos;ll lose your progress if you quit now
              </p>
            </div>
            <div className="flex flex-col gap-2.5 w-full mt-1">
              <TactileButton
                variant="blue"
                fullWidth
                onClick={() => {
                  playTapSound();
                  setExitModalOpen(false);
                }}
              >
                KEEP LEARNING
              </TactileButton>
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  router.push("/");
                }}
                className="w-full py-3 rounded-2xl font-extrabold uppercase tracking-wider text-sm text-[#FF4B4B] hover:bg-[#FF4B4B]/10 transition-colors cursor-pointer"
              >
                END SESSION
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Out-of-Hearts Modal ────────────────────────────────────────── */}
      {isOutOfHearts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
          <div className="bg-[#131F24] border-2 border-[#37464F] rounded-2xl p-6 w-full max-w-sm flex flex-col items-center text-center gap-4 shadow-2xl animate-bounce-in">
            <div className="flex gap-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <RedHeart key={i} size={28} filled={false} />
              ))}
            </div>
            <div>
              <h2 className="text-xl font-black text-white">You ran out of hearts!</h2>
              <p className="text-sm font-bold text-[#AFAFAF] mt-1">
                Refill your hearts to keep learning without losing your progress.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 w-full mt-1">
              <TactileButton
                variant={user && user.gems >= 350 ? "blue" : "disabled"}
                fullWidth
                disabled={!user || user.gems < 350 || refillLoading !== null}
                onClick={() => handleRefill("gems")}
              >
                <span className="inline-flex items-center justify-center gap-2">
                  <BlueGem size={18} />
                  {refillLoading === "gems" ? "REFILLING…" : "Refill Hearts (350 Gems)"}
                </span>
              </TactileButton>

              <TactileButton
                variant="green"
                fullWidth
                disabled={refillLoading !== null}
                onClick={() => handleRefill("practice")}
              >
                {refillLoading === "practice" ? "REFILLING…" : "Free Practice Refill"}
              </TactileButton>

              <button
                type="button"
                onClick={() => router.push("/")}
                className="w-full py-3 rounded-2xl font-extrabold uppercase tracking-wider text-sm text-[#FF4B4B] hover:bg-[#FF4B4B]/10 transition-colors cursor-pointer"
              >
                Quit Lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LessonPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LessonPlayer />
    </Suspense>
  );
}
