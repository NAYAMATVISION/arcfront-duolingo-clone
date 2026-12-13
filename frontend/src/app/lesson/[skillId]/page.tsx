"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, Flag, Volume2, X } from "lucide-react";
import { api } from "@/lib/api";
import type { Lesson, LessonCompleteResponse } from "@/types/duolingo";
import { useUser } from "@/context/UserContext";
import { speakFrench } from "@/lib/tts";
import {
  playCorrectSound,
  playTapSound,
  playWrongSound,
} from "@/lib/sounds";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { TactileButton } from "@/components/ui/TactileButton";
import { BlueGem, RedHeart } from "@/components/ui/DuolingoIcons";
import { DuoOwl } from "@/components/ui/DuoMascot";
import { MultipleChoiceExercise } from "@/components/lesson/MultipleChoiceExercise";
import { WordBankExercise } from "@/components/lesson/WordBankExercise";
import { MatchPairsExercise } from "@/components/lesson/MatchPairsExercise";
import { FillBlankExercise } from "@/components/lesson/FillBlankExercise";
import { TypeAnswerExercise } from "@/components/lesson/TypeAnswerExercise";
import { DuoCheerInterstitial } from "@/components/lesson/DuoCheerInterstitial";
import {
  PostLessonFlow,
  type LessonExerciseResult,
} from "@/components/lesson/PostLessonFlow";
import {
  formatCorrectAnswer,
  getExerciseOptions,
  getFrenchSpeechOnCorrect,
  getTypeAnswerWordBank,
  normalizeAnswer,
} from "@/components/lesson/exerciseUtils";

/* ── Sad / Pleading Duo SVG for Exit Modal ───────────────────────────── */
function SadDuoSVG({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <ellipse cx="60" cy="76" rx="35" ry="32" fill="#58CC02" />
      <circle cx="60" cy="46" r="31" fill="#58CC02" />
      <ellipse cx="60" cy="80" rx="21" ry="19" fill="#89E219" />
      <ellipse cx="26" cy="74" rx="12" ry="20" fill="#46A302" transform="rotate(-8 26 74)" />
      <ellipse cx="94" cy="74" rx="12" ry="20" fill="#46A302" transform="rotate(8 94 74)" />
      <circle cx="46" cy="43" r="12.5" fill="white" />
      <circle cx="74" cy="43" r="12.5" fill="white" />
      <circle cx="47" cy="44" r="9.5" fill="#49C0F8" />
      <circle cx="73" cy="44" r="9.5" fill="#49C0F8" />
      <circle cx="48" cy="45" r="5.5" fill="#1A1A1A" />
      <circle cx="72" cy="45" r="5.5" fill="#1A1A1A" />
      <circle cx="50" cy="42" r="2.5" fill="white" />
      <circle cx="74" cy="42" r="2.5" fill="white" />
      <path d="M36 53 Q33 59 36 62 Q39 59 36 53Z" fill="#49C0F8" />
      <path d="M34 32 L52 28" stroke="#46A302" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M86 32 L68 28" stroke="#46A302" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M53 55 L60 64 L67 55 Q60 51 53 55Z" fill="#FF9600" />
      <path d="M36 18 L43 32 L29 30Z" fill="#46A302" />
      <path d="M84 18 L91 30 L77 32Z" fill="#46A302" />
      <ellipse cx="46" cy="110" rx="10" ry="5" fill="#FF9600" />
      <ellipse cx="74" cy="110" rx="10" ry="5" fill="#FF9600" />
    </svg>
  );
}

const ENCOURAGEMENTS = ["Awesome!", "Excellent!", "Nicely done!"];

function LessonPlayer() {
  const params = useParams<{ skillId: string }>();
  const router = useRouter();
  const {
    user,
    activeUserId,
    loading: userLoading,
    refreshUser,
    showToast,
  } = useUser();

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

  // Mid-lesson Duo cheer interstitials
  const [cheerBanner, setCheerBanner] = useState<{
    message: string;
    subtitle?: string;
  } | null>(null);
  const shownStreakCheerRef = useRef(false);
  const shownHarderCheerRef = useRef(false);

  // Per-exercise answer states
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [placedWordIndices, setPlacedWordIndices] = useState<number[]>([]);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [typeAnswerMode, setTypeAnswerMode] = useState<"bank" | "keyboard">("bank");
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);
  const [matchedRights, setMatchedRights] = useState<string[]>([]);

  // Scorecard & Completion tracking
  const [exerciseResults, setExerciseResults] = useState<LessonExerciseResult[]>([]);
  const [completeResult, setCompleteResult] = useState<LessonCompleteResponse | null>(null);
  const [completing, setCompleting] = useState(false);
  const completionTriggeredRef = useRef(false);
  const prevDailyXpRef = useRef<number | null>(null);

  /* ── Redirect unauthenticated visitors & load lesson ─────────────────── */
  useEffect(() => {
    if (userLoading) return;
    if (activeUserId === null) {
      router.replace("/welcome");
      return;
    }
    if (!skillId || Number.isNaN(skillId)) {
      setError("Invalid skill ID.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    api
      .getNextLesson(skillId)
      .then((data) => setLesson(data))
      .catch(() =>
        setError("Could not load this lesson. Make sure the backend is running on port 8001.")
      )
      .finally(() => setLoading(false));
  }, [skillId, userLoading, activeUserId, router]);

  // Capture initial daily XP once user is loaded
  useEffect(() => {
    if (user && prevDailyXpRef.current === null) {
      prevDailyXpRef.current = user.daily_xp;
    }
  }, [user]);

  const exercises = useMemo(() => lesson?.exercises ?? [], [lesson]);
  const isLessonComplete = Boolean(
    lesson && exercises.length > 0 && currentIndex >= exercises.length
  );
  const currentExercise = !isLessonComplete ? exercises[currentIndex] ?? null : null;

  /* ── Reset per-exercise inputs & auto-play listening audio ──────────── */
  useEffect(() => {
    setSelectedChoice(null);
    setPlacedWordIndices([]);
    setTypedAnswer("");
    setTypeAnswerMode("bank");
    setMatchedLefts([]);
    setMatchedRights([]);
    setStatus("idle");

    if (!currentExercise || cheerBanner) return;
    const opts = getExerciseOptions(currentExercise);
    if (currentExercise.type === "word_bank" && opts.is_listening) {
      const text = opts.audio_text || currentExercise.target_text || "";
      if (text) {
        const timer = setTimeout(() => speakFrench(text, false), 250);
        return () => clearTimeout(timer);
      }
    }
  }, [currentIndex, currentExercise, cheerBanner]);

  /* ── Complete lesson API call ───────────────────────────────────────── */
  const earnedXp = Math.max(10, 15 + correctCount * 2 - mistakesCount);

  useEffect(() => {
    if (!isLessonComplete || !lesson || completionTriggeredRef.current) return;
    completionTriggeredRef.current = true;
    setCompleting(true);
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
        // Still render celebration chain if offline
      })
      .finally(() => setCompleting(false));
  }, [isLessonComplete, lesson, earnedXp, mistakesCount, refreshUser]);

  /* ── Determine if user can press CHECK ──────────────────────────────── */
  const canCheck = useMemo(() => {
    if (!currentExercise || status !== "idle" || cheerBanner) return false;
    const opts = getExerciseOptions(currentExercise);
    switch (currentExercise.type) {
      case "multiple_choice":
      case "fill_blank":
      case "complete_chat":
        return selectedChoice !== null;
      case "word_bank":
        return placedWordIndices.length > 0;
      case "type_answer":
        return typeAnswerMode === "bank"
          ? placedWordIndices.length > 0
          : typedAnswer.trim().length > 0;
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
    cheerBanner,
    selectedChoice,
    placedWordIndices.length,
    typeAnswerMode,
    typedAnswer,
    matchedLefts.length,
  ]);

  /* ── Deduct 1 heart helper ──────────────────────────────────────────── */
  const deductHeart = useCallback(async () => {
    try {
      await api.loseHeart();
      await refreshUser();
      setHeartShakeKey((k) => k + 1);
    } catch {
      // Ignore transient network errors
    }
  }, [refreshUser]);

  /* ── Check current answer ───────────────────────────────────────────── */
  const handleCheck = useCallback(async () => {
    if (!currentExercise || !canCheck || checking) return;
    const opts = getExerciseOptions(currentExercise);
    let isCorrect = false;
    let userAnswerSummary = "";

    switch (currentExercise.type) {
      case "multiple_choice":
      case "fill_blank":
      case "complete_chat":
        userAnswerSummary = selectedChoice ?? "";
        isCorrect =
          normalizeAnswer(userAnswerSummary) ===
          normalizeAnswer(String(currentExercise.correct_answer ?? ""));
        break;
      case "word_bank": {
        const words = opts.words ?? [];
        userAnswerSummary = placedWordIndices.map((idx) => words[idx]).join(" ");
        const expectedWords = Array.isArray(currentExercise.correct_answer)
          ? (currentExercise.correct_answer as string[]).join(" ")
          : String(currentExercise.correct_answer ?? "");
        isCorrect = normalizeAnswer(userAnswerSummary) === normalizeAnswer(expectedWords);
        break;
      }
      case "type_answer": {
        if (typeAnswerMode === "bank") {
          const bankWords = getTypeAnswerWordBank(currentExercise);
          userAnswerSummary = placedWordIndices.map((idx) => bankWords[idx]).join(" ");
        } else {
          userAnswerSummary = typedAnswer;
        }
        isCorrect =
          normalizeAnswer(userAnswerSummary) ===
          normalizeAnswer(String(currentExercise.correct_answer ?? ""));
        break;
      }
      case "match_pairs": {
        const total = opts.left?.length ?? 0;
        isCorrect = total > 0 && matchedLefts.length === total;
        userAnswerSummary = formatCorrectAnswer(currentExercise);
        break;
      }
    }

    setExerciseResults((prev) => [
      ...prev,
      {
        exercise: currentExercise,
        isCorrect,
        userAnswer: userAnswerSummary,
      },
    ]);

    if (isCorrect) {
      playCorrectSound();
      setStatus("correct");
      setStreakInLesson((s) => s + 1);
      setCorrectCount((c) => c + 1);
      setHeadline(ENCOURAGEMENTS[currentIndex % ENCOURAGEMENTS.length]);
      const frenchToSpeak = getFrenchSpeechOnCorrect(currentExercise);
      if (frenchToSpeak) {
        speakFrench(frenchToSpeak, false);
      }
    } else {
      playWrongSound();
      setStatus("wrong");
      setStreakInLesson(0);
      setMistakesCount((m) => m + 1);
      setChecking(true);
      await deductHeart();
      setChecking(false);
    }
  }, [
    currentExercise,
    canCheck,
    checking,
    selectedChoice,
    placedWordIndices,
    typeAnswerMode,
    typedAnswer,
    matchedLefts.length,
    currentIndex,
    deductHeart,
  ]);

  /* ── Advance & check for Duo mid-lesson cheer interstitials ─────────── */
  const advanceWithCheerCheck = useCallback(
    (nextIndex: number) => {
      if (nextIndex < exercises.length) {
        if (streakInLesson === 5 && !shownStreakCheerRef.current) {
          shownStreakCheerRef.current = true;
          setCheerBanner({
            message: "Cool! 5 in a row!",
            subtitle: "You're unstoppable — keep that streak going!",
          });
        } else if (
          exercises.length > 3 &&
          nextIndex === exercises.length - 3 &&
          !shownHarderCheerRef.current
        ) {
          shownHarderCheerRef.current = true;
          setCheerBanner({
            message: "Let's make this a bit harder!",
            subtitle: "Ready for the final 3 review challenges?",
          });
        }
      }
      setCurrentIndex(nextIndex);
    },
    [exercises.length, streakInLesson]
  );

  const handleNext = useCallback(() => {
    if (status === "idle") return;
    playTapSound();
    advanceWithCheerCheck(currentIndex + 1);
  }, [status, advanceWithCheerCheck, currentIndex]);

  const handleSkip = useCallback(() => {
    if (status !== "idle" || !currentExercise) return;
    playTapSound();
    setExerciseResults((prev) => [
      ...prev,
      {
        exercise: currentExercise,
        isCorrect: false,
        skipped: true,
        userAnswer: "Skipped",
      },
    ]);
    setStreakInLesson(0);
    advanceWithCheerCheck(currentIndex + 1);
  }, [status, currentExercise, advanceWithCheerCheck, currentIndex]);

  /* ── MatchPairs callbacks ───────────────────────────────────────────── */
  const handleMatchSuccess = useCallback((left: string, right: string) => {
    setMatchedLefts((prev) => (prev.includes(left) ? prev : [...prev, left]));
    setMatchedRights((prev) => (prev.includes(right) ? prev : [...prev, right]));
  }, []);

  const handleMatchMistake = useCallback(() => {
    setStreakInLesson(0);
    setMistakesCount((m) => m + 1);
    void deductHeart();
  }, [deductHeart]);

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

  /* ── Keyboard shortcuts (Enter + 1..4) with INPUT/TEXTAREA guard ────── */
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (exitModalOpen || isOutOfHearts || isLessonComplete || cheerBanner) return;

      const target = e.target as HTMLElement | null;
      const isTypingField =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (isTypingField) {
        // Ignore 1-4 shortcuts and let textarea handle Enter while status === "idle"
        if (status === "idle") return;
      }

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
        !isTypingField &&
        status === "idle" &&
        currentExercise &&
        (currentExercise.type === "multiple_choice" ||
          currentExercise.type === "fill_blank" ||
          currentExercise.type === "complete_chat") &&
        ["1", "2", "3", "4"].includes(e.key)
      ) {
        const idx = Number(e.key) - 1;
        const choices = getExerciseOptions(currentExercise).choices ?? [];
        if (choices[idx]) {
          playTapSound();
          setSelectedChoice(choices[idx]);
          if (
            currentExercise.type === "fill_blank" ||
            currentExercise.type === "complete_chat" ||
            getExerciseOptions(currentExercise).visual ||
            getExerciseOptions(currentExercise).visual_cards
          ) {
            speakFrench(choices[idx], false);
          }
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    exitModalOpen,
    isOutOfHearts,
    isLessonComplete,
    cheerBanner,
    status,
    canCheck,
    handleCheck,
    handleNext,
    currentExercise,
  ]);

  /* ── Loading & Error Views ──────────────────────────────────────────── */
  if (userLoading || activeUserId === null || loading || !minDone) {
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

  /* ── 5-Step Post-Lesson Celebration Chain ───────────────────────────── */
  if (isLessonComplete) {
    const total = exercises.length;
    const accuracy = Math.max(0, Math.round(((total - mistakesCount) / total) * 100));
    const prevDaily = prevDailyXpRef.current ?? 0;
    const newDaily = completeResult?.user.daily_xp ?? prevDaily + earnedXp;
    const streakCount = completeResult?.user.streak_count ?? user?.streak_count ?? 1;

    return (
      <PostLessonFlow
        lesson={lesson}
        earnedXp={earnedXp}
        accuracy={accuracy}
        streakCount={streakCount}
        prevDailyXp={prevDaily}
        newDailyXp={newDaily}
        exerciseResults={exerciseResults}
        completeResult={completeResult}
        completing={completing}
        onFinish={() => router.push("/")}
      />
    );
  }

  /* ── Mid-Lesson Duo Cheer Interstitial ──────────────────────────────── */
  if (cheerBanner) {
    return (
      <DuoCheerInterstitial
        message={cheerBanner.message}
        subtitle={cheerBanner.subtitle}
        onContinue={() => setCheerBanner(null)}
      />
    );
  }

  const progressPct = Math.min(100, (currentIndex / exercises.length) * 100);
  const isGoldCombo = streakInLesson >= 5;
  const ex = currentExercise!;
  const feedbackFrenchAudio = getFrenchSpeechOnCorrect(ex);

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
        <div key={ex.id} className="animate-bounce-in">
          {(ex.type === "multiple_choice" || ex.type === "complete_chat") && (
            <MultipleChoiceExercise
              exercise={ex}
              selectedChoice={selectedChoice}
              status={status}
              onSelect={setSelectedChoice}
            />
          )}

          {ex.type === "word_bank" && (
            <WordBankExercise
              exercise={ex}
              placedIndices={placedWordIndices}
              status={status}
              onAddWord={(idx) => setPlacedWordIndices((prev) => [...prev, idx])}
              onRemoveWord={(idx) =>
                setPlacedWordIndices((prev) => prev.filter((i) => i !== idx))
              }
            />
          )}

          {ex.type === "match_pairs" && (
            <MatchPairsExercise
              exercise={ex}
              status={status}
              matchedLefts={matchedLefts}
              matchedRights={matchedRights}
              onMatchSuccess={handleMatchSuccess}
              onMistake={handleMatchMistake}
            />
          )}

          {ex.type === "fill_blank" && (
            <FillBlankExercise
              exercise={ex}
              selectedChoice={selectedChoice}
              status={status}
              onSelect={setSelectedChoice}
            />
          )}

          {ex.type === "type_answer" && (
            <TypeAnswerExercise
              exercise={ex}
              mode={typeAnswerMode}
              placedIndices={placedWordIndices}
              value={typedAnswer}
              status={status}
              onToggleMode={() => {
                setTypeAnswerMode((m) => (m === "bank" ? "keyboard" : "bank"));
                setPlacedWordIndices([]);
                setTypedAnswer("");
              }}
              onAddWord={(idx) => setPlacedWordIndices((prev) => [...prev, idx])}
              onRemoveWord={(idx) =>
                setPlacedWordIndices((prev) => prev.filter((i) => i !== idx))
              }
              onChange={setTypedAnswer}
              onEnterSubmit={() => {
                if (status === "idle" && canCheck) void handleCheck();
                else if (status !== "idle") handleNext();
              }}
            />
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

          {status === "correct" && (
            <>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#58CC02] flex items-center justify-center text-[#131F24] shrink-0 animate-bounce-in">
                  <Check size={28} strokeWidth={3.5} />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl font-black text-[#58CC02]">{headline}</h2>
                    {feedbackFrenchAudio && (
                      <button
                        type="button"
                        onClick={() => speakFrench(feedbackFrenchAudio, false)}
                        aria-label="Listen to French pronunciation"
                        title="Listen"
                        className="w-8 h-8 rounded-xl bg-[#49C0F8]/15 hover:bg-[#49C0F8]/25 text-[#49C0F8] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Volume2 size={17} />
                      </button>
                    )}
                  </div>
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

          {status === "wrong" && (
            <>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#FF4B4B] flex items-center justify-center text-[#131F24] shrink-0 animate-bounce-in">
                  <X size={28} strokeWidth={3.5} />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-black text-[#FF4B4B]">Correct solution:</h2>
                    {feedbackFrenchAudio && (
                      <button
                        type="button"
                        onClick={() => speakFrench(feedbackFrenchAudio, false)}
                        aria-label="Listen to correct French pronunciation"
                        title="Listen"
                        className="w-8 h-8 rounded-xl bg-[#49C0F8]/15 hover:bg-[#49C0F8]/25 text-[#49C0F8] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Volume2 size={17} />
                      </button>
                    )}
                  </div>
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
