"use client";

import React, { useState } from "react";
import type { Exercise } from "@/types/duolingo";
import { speakFrench } from "@/lib/tts";
import { playCorrectSound, playTapSound, playWrongSound } from "@/lib/sounds";
import { getExerciseOptions } from "./exerciseUtils";

interface MatchPairsExerciseProps {
  exercise: Exercise;
  status: "idle" | "correct" | "wrong";
  matchedLefts: string[];
  matchedRights: string[];
  onMatchSuccess: (left: string, right: string) => void;
  onMistake: () => void;
}

export function MatchPairsExercise({
  exercise,
  status,
  matchedLefts,
  matchedRights,
  onMatchSuccess,
  onMistake,
}: MatchPairsExerciseProps) {
  const opts = getExerciseOptions(exercise);
  const leftItems = opts.left ?? [];
  const rightItems = opts.right ?? [];
  const mapping = (exercise.correct_answer ?? {}) as Record<string, string>;

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [flashMatch, setFlashMatch] = useState<{ left: string; right: string } | null>(null);
  const [flashMismatch, setFlashMismatch] = useState<{ left: string; right: string } | null>(null);

  function evaluatePair(nextLeft: string | null, nextRight: string | null) {
    if (!nextLeft || !nextRight) {
      playTapSound();
      setSelectedLeft(nextLeft);
      setSelectedRight(nextRight);
      return;
    }

    if (mapping[nextLeft] === nextRight) {
      playCorrectSound();
      setSelectedLeft(null);
      setSelectedRight(null);
      setFlashMatch({ left: nextLeft, right: nextRight });
      setTimeout(() => {
        setFlashMatch(null);
        onMatchSuccess(nextLeft, nextRight);
      }, 280);
    } else {
      playWrongSound();
      setSelectedLeft(null);
      setSelectedRight(null);
      setFlashMismatch({ left: nextLeft, right: nextRight });
      onMistake();
      setTimeout(() => setFlashMismatch(null), 500);
    }
  }

  function handleLeftTap(item: string) {
    if (status !== "idle" || matchedLefts.includes(item) || flashMatch) return;
    speakFrench(item, false);
    const nextLeft = selectedLeft === item ? null : item;
    evaluatePair(nextLeft, selectedRight);
  }

  function handleRightTap(item: string) {
    if (status !== "idle" || matchedRights.includes(item) || flashMatch) return;
    const nextRight = selectedRight === item ? null : item;
    evaluatePair(selectedLeft, nextRight);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl sm:text-[26px] font-black text-white">
        {exercise.prompt_text}
      </h1>

      <div className="grid grid-cols-2 gap-4">
        {/* Left Column (French) */}
        <div className="flex flex-col gap-3">
          {leftItems.map((item) => {
            const isMatched = matchedLefts.includes(item);
            const isFlashingGreen = flashMatch?.left === item;
            const isFlashingRed = flashMismatch?.left === item;
            const isSelected = selectedLeft === item;

            let classes =
              "border-[#37464F] bg-[#131F24] text-white hover:bg-[#202F36] hover:border-[#49C0F8]";
            if (isFlashingGreen) {
              classes = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
            } else if (isMatched) {
              classes = "border-[#37464F] bg-[#131F24] text-[#777777] opacity-40 pointer-events-none";
            } else if (isFlashingRed) {
              classes = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B] animate-card-shake";
            } else if (isSelected) {
              classes = "border-[#49C0F8] bg-[#202F36] text-[#49C0F8]";
            }

            return (
              <button
                key={`left-${item}`}
                type="button"
                disabled={isMatched || status !== "idle"}
                onClick={() => handleLeftTap(item)}
                className={`px-4 py-4 rounded-2xl border-2 border-b-4 font-extrabold text-base transition-all select-none cursor-pointer active:translate-y-[2px] ${classes}`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Right Column (English) */}
        <div className="flex flex-col gap-3">
          {rightItems.map((item) => {
            const isMatched = matchedRights.includes(item);
            const isFlashingGreen = flashMatch?.right === item;
            const isFlashingRed = flashMismatch?.right === item;
            const isSelected = selectedRight === item;

            let classes =
              "border-[#37464F] bg-[#131F24] text-white hover:bg-[#202F36] hover:border-[#49C0F8]";
            if (isFlashingGreen) {
              classes = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
            } else if (isMatched) {
              classes = "border-[#37464F] bg-[#131F24] text-[#777777] opacity-40 pointer-events-none";
            } else if (isFlashingRed) {
              classes = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B] animate-card-shake";
            } else if (isSelected) {
              classes = "border-[#49C0F8] bg-[#202F36] text-[#49C0F8]";
            }

            return (
              <button
                key={`right-${item}`}
                type="button"
                disabled={isMatched || status !== "idle"}
                onClick={() => handleRightTap(item)}
                className={`px-4 py-4 rounded-2xl border-2 border-b-4 font-extrabold text-base transition-all select-none cursor-pointer active:translate-y-[2px] ${classes}`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
