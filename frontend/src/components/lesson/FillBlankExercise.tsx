"use client";

import React from "react";
import { Volume2 } from "lucide-react";
import type { Exercise } from "@/types/duolingo";
import { speakFrench } from "@/lib/tts";
import { playTapSound } from "@/lib/sounds";
import { LessonCharacter, getCharacterForExercise } from "./LessonCharacter";
import { getExerciseOptions, normalizeAnswer } from "./exerciseUtils";

interface FillBlankExerciseProps {
  exercise: Exercise;
  selectedChoice: string | null;
  status: "idle" | "correct" | "wrong";
  onSelect: (choice: string) => void;
}

export function FillBlankExercise({
  exercise,
  selectedChoice,
  status,
  onSelect,
}: FillBlankExerciseProps) {
  const opts = getExerciseOptions(exercise);
  const sentence = opts.sentence || exercise.prompt_text;
  const choices = opts.choices ?? [];
  const character = getCharacterForExercise(exercise);

  const spokenSentence = sentence.replace(
    "___",
    selectedChoice ?? ""
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl sm:text-[26px] font-black text-white">
        Complete the sentence
      </h1>

      {/* Character + Highlighted Sentence Bubble */}
      <div className="flex items-center gap-4">
        <LessonCharacter character={character} status={status} />
        <div className="flex-1 bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-5 py-4 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => speakFrench(spokenSentence, false)}
            aria-label="Listen to sentence"
            className="w-10 h-10 rounded-xl bg-[#49C0F8]/15 hover:bg-[#49C0F8]/25 text-[#49C0F8] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Volume2 size={20} />
          </button>

          <div className="text-lg sm:text-xl font-extrabold text-white flex items-center flex-wrap gap-2">
            {sentence.split("___").map((part, idx, arr) => (
              <React.Fragment key={idx}>
                <span>{part}</span>
                {idx < arr.length - 1 && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[78px] px-3.5 py-1 rounded-xl border-2 font-black transition-all ${
                      status === "correct"
                        ? "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]"
                        : status === "wrong"
                        ? "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]"
                        : selectedChoice
                        ? "border-[#49C0F8] bg-[#1A3A4A] text-[#49C0F8]"
                        : "border-dashed border-[#49C0F8]/60 bg-[#131F24] text-[#49C0F8]"
                    }`}
                  >
                    {selectedChoice ?? "______"}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Clickable Tactile Word Pills */}
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {choices.map((choice, idx) => {
          const isSelected = selectedChoice === choice;
          const isCorrectChoice =
            status !== "idle" &&
            normalizeAnswer(choice) === normalizeAnswer(String(exercise.correct_answer ?? ""));
          const isWrongSelected = status === "wrong" && isSelected && !isCorrectChoice;

          let pillClasses =
            "border-[#37464F] bg-[#131F24] hover:bg-[#202F36] text-white";
          if (isCorrectChoice) {
            pillClasses = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
          } else if (isWrongSelected) {
            pillClasses = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]";
          } else if (isSelected) {
            pillClasses = "border-[#49C0F8] bg-[#202F36] text-[#49C0F8]";
          }

          return (
            <button
              key={choice}
              type="button"
              disabled={status !== "idle"}
              onClick={() => {
                playTapSound();
                onSelect(choice);
                speakFrench(choice, false);
              }}
              className={`px-6 py-3.5 rounded-2xl border-2 border-b-4 font-extrabold text-base flex items-center gap-3 transition-all select-none cursor-pointer active:translate-y-[2px] ${pillClasses}`}
            >
              <span className="w-6 h-6 rounded-lg border-2 border-[#37464F] text-xs font-black text-[#AFAFAF] flex items-center justify-center">
                {idx + 1}
              </span>
              <span>{choice}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
