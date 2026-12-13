"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Flame, Sparkles, Volume2, X } from "lucide-react";
import type { Exercise, Lesson, LessonCompleteResponse } from "@/types/duolingo";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { TactileButton } from "@/components/ui/TactileButton";
import { BlueGem, FrenchFlag, TreasureChest } from "@/components/ui/DuolingoIcons";
import { DuoOwl } from "@/components/ui/DuoMascot";
import {
  playBirdPopSound,
  playCorrectSound,
  playLessonCompleteSound,
  playTapSound,
} from "@/lib/sounds";
import { speakFrench } from "@/lib/tts";
import {
  formatCorrectAnswer,
  getExerciseOptions,
  getFrenchSpeechOnCorrect,
} from "./exerciseUtils";

export interface LessonExerciseResult {
  exercise: Exercise;
  isCorrect: boolean;
  skipped?: boolean;
  userAnswer: string;
}

interface PostLessonFlowProps {
  lesson: Lesson;
  earnedXp: number;
  accuracy: number;
  streakCount: number;
  prevDailyXp: number;
  newDailyXp: number;
  exerciseResults: LessonExerciseResult[];
  completeResult: LessonCompleteResponse | null;
  completing: boolean;
  onFinish: () => void;
}

/* ── Duo Owl Giving a Big Thumbs Up + Golden Sparkles ────────────────── */
function ThumbsUpDuoSVG() {
  return (
    <div className="relative flex items-center justify-center">
      {/* Golden sparkles */}
      <span
        className="absolute -top-3 left-2 text-2xl font-black text-[#FFC800] animate-sparkle"
        style={{ animationIterationCount: "infinite", animationDuration: "1.6s" }}
      >
        ✦
      </span>
      <span
        className="absolute top-2 -right-3 text-xl font-black text-[#FFC800] animate-sparkle"
        style={{ animationIterationCount: "infinite", animationDuration: "1.9s", animationDelay: "0.4s" }}
      >
        ✦
      </span>
      <span
        className="absolute bottom-4 -left-4 text-lg font-black text-[#FFC800] animate-sparkle"
        style={{ animationIterationCount: "infinite", animationDuration: "1.7s", animationDelay: "0.7s" }}
      >
        ✦
      </span>

      <svg width="144" height="144" viewBox="0 0 140 140" fill="none" className="animate-bounce-in">
        {/* Feet */}
        <ellipse cx="52" cy="126" rx="11" ry="6" fill="#FF9600" />
        <ellipse cx="82" cy="126" rx="11" ry="6" fill="#FF9600" />
        {/* Body */}
        <ellipse cx="66" cy="86" rx="34" ry="34" fill="#58CC02" />
        <circle cx="66" cy="52" r="31" fill="#58CC02" />
        <ellipse cx="66" cy="92" rx="21" ry="19" fill="#89E219" />
        {/* Left wing */}
        <ellipse cx="30" cy="84" rx="12" ry="19" transform="rotate(-14 30 84)" fill="#46A302" />
        {/* Ears */}
        <path d="M42 22 L49 36 L35 34Z" fill="#46A302" />
        <path d="M90 22 L97 34 L83 36Z" fill="#46A302" />
        {/* Happy eyes */}
        <circle cx="52" cy="48" r="12.5" fill="white" />
        <circle cx="80" cy="48" r="12.5" fill="white" />
        <circle cx="52" cy="48" r="9" fill="#49C0F8" />
        <circle cx="80" cy="48" r="9" fill="#49C0F8" />
        <circle cx="54" cy="49" r="5.2" fill="#1A1A1A" />
        <circle cx="82" cy="49" r="5.2" fill="#1A1A1A" />
        <circle cx="56" cy="46" r="2.3" fill="white" />
        <circle cx="84" cy="46" r="2.3" fill="white" />
        {/* Smiling beak */}
        <path d="M59 58 L66 68 L73 58 Q66 53 59 58Z" fill="#FF9600" />
        {/* Big Thumbs Up Wing */}
        <g style={{ animation: "duo-wing-flap 1.6s ease-in-out infinite", transformOrigin: "96px 84px" }}>
          <rect x="96" y="72" width="26" height="16" rx="8" fill="#58CC02" stroke="#46A302" strokeWidth="2.5" />
          <rect x="106" y="52" width="12" height="24" rx="6" fill="#89E219" stroke="#46A302" strokeWidth="2.5" />
        </g>
      </svg>
    </div>
  );
}

const STREAK_GOALS = [
  { days: 7, label: "Good" },
  { days: 14, label: "Great" },
  { days: 30, label: "Incredible" },
  { days: 50, label: "Unstoppable" },
] as const;

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function PostLessonFlow({
  lesson,
  earnedXp,
  accuracy,
  streakCount,
  prevDailyXp,
  newDailyXp,
  exerciseResults,
  completeResult,
  completing,
  onFinish,
}: PostLessonFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [revealedTiles, setRevealedTiles] = useState<Record<number, boolean>>({});
  const [selectedGoal, setSelectedGoal] = useState<number>(14);
  const [animatedQuestXp, setAnimatedQuestXp] = useState<number>(prevDailyXp);
  const [chestOpened, setChestOpened] = useState(false);
  const claimedGemsRef = useRef(false);
  const { refreshUser } = useUser();

  // Play celebratory fanfare + Duo pop on Step 1 entry
  useEffect(() => {
    playLessonCompleteSound();
    const t = setTimeout(() => playBirdPopSound(), 320);
    return () => clearTimeout(t);
  }, []);

  // Play Duo bird pop when hopping onto French Score podium in Step 2
  useEffect(() => {
    if (step === 2) {
      playBirdPopSound();
    }
  }, [step]);

  // Animate Daily Quest progress bar & open gem chest + persist +20 Gems in Step 5
  useEffect(() => {
    if (step !== 5) return;
    setAnimatedQuestXp(prevDailyXp);
    setChestOpened(false);
    const t1 = setTimeout(() => {
      setAnimatedQuestXp(newDailyXp);
    }, 180);
    const t2 = setTimeout(() => {
      setChestOpened(true);
      playCorrectSound();
      if (!claimedGemsRef.current) {
        claimedGemsRef.current = true;
        api
          .claimQuestGems()
          .then(() => refreshUser())
          .catch(() => {});
      }
    }, 850);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [step, prevDailyXp, newDailyXp, refreshUser]);

  // Enter key advances steps when modal is closed
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (scorecardOpen) return;
      if (e.key === "Enter") {
        e.preventDefault();
        playTapSound();
        if (step < 5) {
          setStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5);
        } else {
          onFinish();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, scorecardOpen, onFinish]);

  const todayIndex = (new Date().getDay() + 6) % 7; // Mon=0 .. Sun=6
  const questTarget = 50;
  const questPercent = Math.min(100, Math.round((animatedQuestXp / questTarget) * 100));
  const frenchScore = Math.max(
    1,
    Math.min(130, Math.floor((completeResult?.user.total_xp ?? 340) / 340))
  );

  return (
    <div className="min-h-screen bg-[#131F24] text-white flex flex-col justify-between">
      {/* ── Step 1: Lesson Complete & Stats ────────────────────────────── */}
      {step === 1 && (
        <>
          <main className="max-w-[700px] w-full mx-auto flex-1 flex flex-col items-center justify-center px-6 py-10 text-center gap-6 animate-bounce-in">
            <ThumbsUpDuoSVG />

            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-[#FFC800]">
                Lesson complete!
              </h1>
              <p className="text-[#AFAFAF] font-bold mt-1">
                {lesson.title}
              </p>
            </div>

            {/* 3 Tactile Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              <div className="bg-[#202F36] border-2 border-[#FFC800] rounded-2xl overflow-hidden shadow-lg">
                <div className="bg-[#FFC800] text-[#131F24] text-xs font-black uppercase tracking-wider py-1.5">
                  TOTAL XP
                </div>
                <div className="py-4 text-2xl font-black text-[#FFC800]">
                  +{earnedXp} XP
                </div>
              </div>

              <div className="bg-[#202F36] border-2 border-[#58CC02] rounded-2xl overflow-hidden shadow-lg">
                <div className="bg-[#58CC02] text-[#131F24] text-xs font-black uppercase tracking-wider py-1.5">
                  AMAZING
                </div>
                <div className="py-4 text-2xl font-black text-[#58CC02]">
                  {accuracy}%
                </div>
              </div>

              <div className="bg-[#202F36] border-2 border-[#FF9600] rounded-2xl overflow-hidden shadow-lg">
                <div className="bg-[#FF9600] text-[#131F24] text-xs font-black uppercase tracking-wider py-1.5">
                  STREAK
                </div>
                <div className="py-4 text-2xl font-black text-[#FF9600]">
                  {streakCount} DAYS
                </div>
              </div>
            </div>

            {completeResult && completeResult.newly_unlocked_achievements.length > 0 && (
              <div className="w-full bg-[#202F36] border-2 border-[#CE82FF] rounded-2xl p-4 flex items-center gap-3 text-left">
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
          </main>

          <footer className="border-t-2 border-[#37464F] py-6 px-6 bg-[#131F24]">
            <div className="max-w-[1000px] mx-auto flex items-center justify-between gap-4">
              <TactileButton
                variant="white"
                size="md"
                onClick={() => {
                  playTapSound();
                  setScorecardOpen(true);
                }}
              >
                REVIEW LESSON
              </TactileButton>
              <TactileButton
                variant="green"
                size="md"
                disabled={completing}
                onClick={() => {
                  playTapSound();
                  setStep(2);
                }}
              >
                {completing ? "SAVING…" : "CONTINUE"}
              </TactileButton>
            </div>
          </footer>
        </>
      )}

      {/* ── Step 2: French Score Unlock Screen ─────────────────────────── */}
      {step === 2 && (
        <>
          <main className="max-w-[640px] w-full mx-auto flex-1 flex flex-col items-center justify-center px-6 py-10 text-center gap-7 animate-bounce-in">
            {/* Duo hopping onto glowing green podium */}
            <div className="relative flex flex-col items-center">
              <div style={{ animation: "duo-hop 1.4s ease-in-out infinite" }}>
                <DuoOwl size={124} />
              </div>
              <div
                className="w-44 h-12 rounded-full bg-[#58CC02] border-b-4 border-[#46A302] -mt-3 flex items-center justify-center"
                style={{ boxShadow: "0 0 36px rgba(88, 204, 2, 0.55)" }}
              >
                <div className="flex items-center gap-2.5 bg-[#131F24] border-2 border-[#37464F] rounded-full px-4 py-1">
                  <FrenchFlag size={22} />
                  <span className="text-xl font-black text-white">{frenchScore}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-black text-white">
                You unlocked your Duolingo French Score!
              </h1>
              <p className="text-[#AFAFAF] font-bold text-base max-w-md mx-auto">
                Your French Score tracks how well you can communicate in real-world conversations.
              </p>
            </div>
          </main>

          <footer className="border-t-2 border-[#37464F] py-6 px-6 bg-[#131F24]">
            <div className="max-w-[1000px] mx-auto flex justify-end">
              <TactileButton
                variant="blue"
                size="md"
                onClick={() => {
                  playTapSound();
                  setStep(3);
                }}
              >
                CONTINUE
              </TactileButton>
            </div>
          </footer>
        </>
      )}

      {/* ── Step 3: Daily Streak Flame Drop & Weekly Checkmark ─────────── */}
      {step === 3 && (
        <>
          <main className="max-w-[640px] w-full mx-auto flex-1 flex flex-col items-center justify-center px-6 py-10 text-center gap-7 animate-bounce-in">
            {/* Dropping Flame + Glowing Streak Number */}
            <div className="flex flex-col items-center gap-2 animate-flame-drop">
              <div
                className="w-28 h-28 rounded-full bg-[#FF9600]/15 border-2 border-[#FF9600]/40 flex items-center justify-center"
                style={{ boxShadow: "0 0 40px rgba(255, 150, 0, 0.35)" }}
              >
                <Flame size={68} className="text-[#FF9600]" fill="#FF9600" />
              </div>
              <div className="text-5xl font-black text-[#FF9600] drop-shadow">
                {streakCount}
              </div>
              <p className="text-xl font-black text-white">day streak!</p>
            </div>

            {/* 7-day M T W T F S S Row */}
            <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-6 py-5 w-full max-w-md">
              <div className="grid grid-cols-7 gap-2">
                {WEEK_DAYS.map((day, idx) => {
                  const isToday = idx === todayIndex;
                  const isPriorActive = idx < todayIndex && todayIndex - idx < streakCount;
                  const isDone = isToday || isPriorActive;
                  return (
                    <div key={`${day}-${idx}`} className="flex flex-col items-center gap-2">
                      <span
                        className={`text-xs font-black ${
                          isToday ? "text-[#FF9600]" : "text-[#AFAFAF]"
                        }`}
                      >
                        {day}
                      </span>
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                          isDone
                            ? "bg-[#FF9600] border-[#E5A500] text-white"
                            : "bg-[#131F24] border-[#37464F] text-transparent"
                        } ${isToday ? "scale-110 shadow-lg" : ""}`}
                      >
                        {isDone && <Check size={18} strokeWidth={3.5} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-[#AFAFAF] font-bold text-base">
              Practice every day so your streak won&apos;t reset!
            </p>
          </main>

          <footer className="border-t-2 border-[#37464F] py-6 px-6 bg-[#131F24]">
            <div className="max-w-[1000px] mx-auto flex justify-end">
              <TactileButton
                variant="green"
                size="md"
                onClick={() => {
                  playTapSound();
                  setStep(4);
                }}
              >
                CONTINUE
              </TactileButton>
            </div>
          </footer>
        </>
      )}

      {/* ── Step 4: Commit to a Daily Streak Goal ──────────────────────── */}
      {step === 4 && (
        <>
          <main className="max-w-[540px] w-full mx-auto flex-1 flex flex-col justify-center px-6 py-10 gap-6 animate-bounce-in">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-black text-white">
                Commit to a daily streak goal!
              </h1>
              <p className="text-sm font-bold text-[#AFAFAF]">
                Learners who commit to a goal are 5x more likely to finish the course.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {STREAK_GOALS.map((goal) => {
                const isSelected = selectedGoal === goal.days;
                return (
                  <button
                    key={goal.days}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setSelectedGoal(goal.days);
                    }}
                    className={`w-full border-2 border-b-4 rounded-2xl px-5 py-4 flex items-center justify-between transition-all cursor-pointer select-none active:translate-y-[2px] ${
                      isSelected
                        ? "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]"
                        : "border-[#37464F] bg-[#202F36] text-white hover:border-[#49C0F8]/60"
                    }`}
                  >
                    <span className="font-black text-base">
                      {goal.days} day streak
                    </span>
                    <span
                      className={`text-sm font-extrabold ${
                        isSelected ? "text-[#49C0F8]" : "text-[#AFAFAF]"
                      }`}
                    >
                      {goal.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </main>

          <footer className="border-t-2 border-[#37464F] py-6 px-6 bg-[#131F24]">
            <div className="max-w-[1000px] mx-auto flex justify-end">
              <TactileButton
                variant="blue"
                size="md"
                onClick={() => {
                  playTapSound();
                  try {
                    localStorage.setItem("duo_streak_goal", String(selectedGoal));
                  } catch {
                    // ignore storage errors
                  }
                  setStep(5);
                }}
              >
                COMMIT TO MY GOAL
              </TactileButton>
            </div>
          </footer>
        </>
      )}

      {/* ── Step 5: Daily Quest XP Progress & Gem Chest Reward ─────────── */}
      {step === 5 && (
        <>
          <main className="max-w-[560px] w-full mx-auto flex-1 flex flex-col items-center justify-center px-6 py-10 text-center gap-7 animate-bounce-in">
            {/* Popping Treasure Chest */}
            <div className="relative flex flex-col items-center">
              <div className={chestOpened ? "animate-chest-pop" : ""}>
                <TreasureChest size={112} />
              </div>
              {chestOpened && (
                <div className="mt-2 inline-flex items-center gap-2 bg-[#1A3A4A] border-2 border-[#49C0F8] rounded-full px-4 py-1.5 shadow-lg animate-bounce-in">
                  <BlueGem size={20} />
                  <span className="font-black text-[#49C0F8] text-base">+20 Gems</span>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl font-black text-white">Daily Quest Progress</h1>
              <p className="text-sm font-bold text-[#AFAFAF]">
                Great work! You&apos;re crushing today&apos;s XP goal.
              </p>
            </div>

            {/* Quest Progress Card */}
            <div className="w-full bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-5 flex flex-col gap-3 text-left">
              <div className="flex items-center justify-between">
                <span className="font-black text-base text-white">Earn 50 XP</span>
                <span className="font-extrabold text-sm text-[#FFC800]">
                  {Math.min(animatedQuestXp, questTarget)} / {questTarget} XP
                </span>
              </div>
              <div className="h-4 w-full bg-[#37464F] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FFC800] rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${questPercent}%` }}
                >
                  {questPercent > 0 && (
                    <div className="h-1.5 mx-1.5 mt-1 rounded-full bg-white/30" />
                  )}
                </div>
              </div>
            </div>
          </main>

          <footer className="border-t-2 border-[#37464F] py-6 px-6 bg-[#131F24]">
            <div className="max-w-[1000px] mx-auto flex justify-end">
              <TactileButton
                variant="green"
                size="md"
                onClick={() => {
                  playTapSound();
                  onFinish();
                }}
              >
                CONTINUE
              </TactileButton>
            </div>
          </footer>
        </>
      )}

      {/* ── Interactive REVIEW LESSON Scorecard Modal ──────────────────── */}
      {scorecardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4 py-6">
          <div className="bg-[#131F24] border-2 border-[#37464F] rounded-3xl p-6 w-full max-w-3xl max-h-[85vh] flex flex-col gap-5 shadow-2xl animate-bounce-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-white">
                  Check out your scorecard!
                </h2>
                <p className="text-sm font-bold text-[#AFAFAF] mt-1">
                  Click the tiles below to reveal the solutions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScorecardOpen(false)}
                aria-label="Close scorecard"
                className="text-[#AFAFAF] hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>

            <div className="overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {exerciseResults.map((item, idx) => {
                const opts = getExerciseOptions(item.exercise);
                const isRevealed = Boolean(revealedTiles[idx]);
                const solution = formatCorrectAnswer(item.exercise);
                const audioPhrase =
                  getFrenchSpeechOnCorrect(item.exercise) ??
                  opts.audio_text ??
                  item.exercise.target_text;
                const isAudioQuestion = Boolean(opts.is_listening || audioPhrase);

                return (
                  <button
                    key={`${item.exercise.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setRevealedTiles((prev) => ({ ...prev, [idx]: !prev[idx] }));
                      if (audioPhrase) speakFrench(audioPhrase, false);
                    }}
                    className={`bg-[#202F36] border-2 rounded-2xl p-4 cursor-pointer text-left flex flex-col justify-between min-h-[120px] transition-all hover:border-[#49C0F8] ${
                      item.isCorrect
                        ? "border-[#58CC02]/50"
                        : "border-[#FF4B4B]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center ${
                          item.isCorrect
                            ? "bg-[#58CC02]/20 text-[#58CC02]"
                            : "bg-[#FF4B4B]/20 text-[#FF4B4B]"
                        }`}
                      >
                        {item.isCorrect ? (
                          <Check size={16} strokeWidth={3} />
                        ) : (
                          <X size={16} strokeWidth={3} />
                        )}
                      </span>

                      {isAudioQuestion && (
                        <span className="text-[#49C0F8]">
                          <Volume2 size={16} />
                        </span>
                      )}
                    </div>

                    <div className="mt-3">
                      {isRevealed ? (
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wider text-[#AFAFAF]">
                            Solution
                          </p>
                          <p
                            className={`text-sm font-extrabold leading-snug mt-0.5 ${
                              item.isCorrect ? "text-[#58CC02]" : "text-[#FF4B4B]"
                            }`}
                          >
                            {solution}
                          </p>
                        </div>
                      ) : (
                        <p
                          className={`text-xs font-extrabold line-clamp-3 ${
                            item.isCorrect ? "text-[#58CC02]" : "text-[#FF4B4B]"
                          }`}
                        >
                          {item.exercise.prompt_text}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-1">
              <TactileButton
                variant="blue"
                size="md"
                onClick={() => {
                  playTapSound();
                  setScorecardOpen(false);
                }}
              >
                DONE
              </TactileButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
