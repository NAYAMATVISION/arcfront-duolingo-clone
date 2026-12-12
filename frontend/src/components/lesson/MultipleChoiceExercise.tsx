"use client";

import React from "react";
import { Sparkles, Volume2 } from "lucide-react";
import type { Exercise } from "@/types/duolingo";
import { speakFrench } from "@/lib/tts";
import { playTapSound } from "@/lib/sounds";
import {
  CharacterSpeechBubble,
  LessonCharacter,
  getCharacterForExercise,
  resolveCharacterName,
} from "./LessonCharacter";
import { getExerciseOptions, normalizeAnswer } from "./exerciseUtils";

/* ── Café Flat-Vector Illustrations ──────────────────────────────────── */
function CoffeeCarafeSVG() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
      {/* Carafe handle */}
      <path d="M48 28 Q60 28 60 40 Q60 52 48 52" stroke="#8FA3AD" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      {/* Glass pot */}
      <path d="M18 26 L14 54 C14 60 20 64 34 64 C48 64 52 60 52 54 L48 26 Z" fill="#2A3E48" stroke="#84D8FF" strokeWidth="2.5" />
      {/* Dark coffee fill */}
      <path d="M16 40 L15 54 C15 58 20 61 33 61 C46 61 50 58 50 54 L49 40 Z" fill="#5C301E" />
      <ellipse cx="33" cy="40" rx="16.5" ry="3.5" fill="#7D442B" />
      {/* Lid & collar */}
      <rect x="20" y="18" width="26" height="9" rx="3" fill="#37464F" />
      <rect x="27" y="13" width="12" height="6" rx="2.5" fill="#49C0F8" />
      {/* Glass shine */}
      <path d="M21 31 L19 52" stroke="white" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function TeacupSVG() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
      {/* Steam */}
      <path d="M26 20 Q23 14 27 10" stroke="#84D8FF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <path d="M36 18 Q33 12 37 8" stroke="#84D8FF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      {/* Saucer */}
      <ellipse cx="34" cy="58" rx="24" ry="5" fill="#37464F" />
      {/* Cup handle */}
      <path d="M49 32 Q59 32 59 41 Q59 50 49 50" stroke="#DDF4FF" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Cup body */}
      <path d="M16 28 H51 V44 C51 53 43 57 33.5 57 C24 57 16 53 16 44 Z" fill="#DDF4FF" />
      {/* Tea surface */}
      <ellipse cx="33.5" cy="28" rx="17.5" ry="4" fill="#D9822B" />
      {/* Tea bag string & tag */}
      <path d="M36 28 L42 36 L43 46" stroke="#FFFFFF" strokeWidth="1.5" />
      <rect x="39" y="42" width="8" height="9" rx="1.5" fill="#58CC02" />
    </svg>
  );
}

function CroissantSVG() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
      <path
        d="M11 45 C14 28 24 20 36 20 C48 20 58 28 61 45 C56 51 49 52 44 48 C40 52 32 52 28 48 C23 52 16 51 11 45 Z"
        fill="#E5A500"
      />
      <path d="M22 25 C28 20 44 20 50 25 L45 47 C39 50 33 50 27 47 Z" fill="#FFC800" />
      <path d="M22 26 L26 46" stroke="#C8860A" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M50 26 L46 46" stroke="#C8860A" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 24 Q36 27 40 24" stroke="#FFE066" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function WaterGlassSVG() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
      <path d="M20 16 L24 58 C24.5 61 28 63 36 63 C44 63 47.5 61 48 58 L52 16 Z" fill="#203846" stroke="#84D8FF" strokeWidth="2.5" />
      <path d="M22.5 32 L24.5 57 C25 59.5 29 61 36 61 C43 61 47 59.5 47.5 57 L49.5 32 Z" fill="#1CB0F6" opacity="0.85" />
      <ellipse cx="36" cy="32" rx="13.5" ry="3.5" fill="#84D8FF" />
      <path d="M26 22 L28 52" stroke="white" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function BaguetteSVG() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
      <g transform="rotate(-32 36 36)">
        <rect x="10" y="25" width="52" height="22" rx="11" fill="#E5A500" />
        <rect x="12" y="27" width="48" height="12" rx="6" fill="#FFC800" />
        <path d="M21 29 L26 39" stroke="#C8860A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M33 29 L38 39" stroke="#C8860A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M45 29 L50 39" stroke="#C8860A" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const VISUAL_SVGS: Record<string, React.ReactNode> = {
  café: <CoffeeCarafeSVG />,
  coffee: <CoffeeCarafeSVG />,
  thé: <TeacupSVG />,
  tea: <TeacupSVG />,
  croissant: <CroissantSVG />,
  eau: <WaterGlassSVG />,
  water: <WaterGlassSVG />,
  pain: <BaguetteSVG />,
  bread: <BaguetteSVG />,
};

interface MultipleChoiceExerciseProps {
  exercise: Exercise;
  selectedChoice: string | null;
  status: "idle" | "correct" | "wrong";
  onSelect: (choice: string) => void;
}

export function MultipleChoiceExercise({
  exercise,
  selectedChoice,
  status,
  onSelect,
}: MultipleChoiceExerciseProps) {
  const opts = getExerciseOptions(exercise);
  const choices = opts.choices ?? [];
  const isVisual = Boolean(opts.visual_cards || opts.visual);
  const isDialogue = Boolean(opts.dialogue_prompt || opts.speaker1_text);
  const character = getCharacterForExercise(exercise);

  // Extract quoted French phrase when prompt asks "What does '...' mean?"
  const quotedMatch = exercise.prompt_text.match(/'([^']+)'/);
  const quotedFrench =
    quotedMatch && exercise.prompt_text.toLowerCase().includes("what does")
      ? quotedMatch[1]
      : null;

  const speaker1Char =
    resolveCharacterName(opts.speaker1) ??
    resolveCharacterName(opts.character) ??
    "vikram";
  const speaker1Text = opts.speaker1_text || opts.dialogue_prompt || "";

  return (
    <div className="flex flex-col gap-6">
      {/* New Word purple sparkle badge */}
      {opts.is_new_word && (
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#CE82FF]/20 border border-[#CE82FF]/50 flex items-center justify-center text-[#CE82FF]">
            <Sparkles size={13} />
          </span>
          <span className="text-[#CE82FF] font-extrabold text-xs tracking-wider uppercase">
            NEW WORD
          </span>
        </div>
      )}

      {/* Prompt Heading */}
      <h1 className="text-2xl sm:text-[26px] font-black text-white leading-snug">
        {exercise.prompt_text}
      </h1>

      {/* Mode 1: Two Characters Dialogue / Complete the Chat */}
      {isDialogue && (
        <div className="flex flex-col gap-4 bg-[#18262C]/60 border-2 border-[#37464F] rounded-3xl p-4 sm:p-5">
          {/* Speaker 1 (left) */}
          <div className="flex items-center gap-3">
            <LessonCharacter character={speaker1Char} status={status} className="w-20 h-24" />
            <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-4 py-3 flex items-center gap-3 max-w-xs">
              <button
                type="button"
                onClick={() => speakFrench(speaker1Text, false)}
                aria-label="Play speaker phrase"
                className="w-9 h-9 rounded-xl bg-[#49C0F8]/15 hover:bg-[#49C0F8]/25 text-[#49C0F8] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <Volume2 size={18} />
              </button>
              <span className="font-extrabold text-base text-white">{speaker1Text}</span>
            </div>
          </div>

          {/* Speaker 2 (right - response blank) */}
          <div className="flex items-center justify-end gap-3">
            <div
              className={`border-2 rounded-2xl px-5 py-3 min-w-[160px] text-center font-extrabold text-base transition-colors ${
                selectedChoice
                  ? status === "correct"
                    ? "bg-[#1A3A1A] border-[#58CC02] text-[#58CC02]"
                    : status === "wrong"
                    ? "bg-[#3A1A1A] border-[#FF4B4B] text-[#FF4B4B]"
                    : "bg-[#202F36] border-[#49C0F8] text-[#49C0F8]"
                  : "bg-[#131F24] border-dashed border-[#37464F] text-[#777777]"
              }`}
            >
              {selectedChoice ?? "_______"}
            </div>
            <LessonCharacter character="bea" status={status} className="w-20 h-24" />
          </div>
        </div>
      )}

      {/* Mode 2: Standard Character + Speech Bubble (when not visual cards or dialogue) */}
      {!isVisual && !isDialogue && quotedFrench && (
        <CharacterSpeechBubble
          character={character}
          status={status}
          text={quotedFrench}
          highlightWord={opts.is_new_word ? quotedFrench : null}
          audioText={quotedFrench}
        />
      )}

      {/* Visual Card Grid OR Full-Width Tactile Rows */}
      {isVisual ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {choices.map((choice, idx) => {
            const isSelected = selectedChoice === choice;
            const isCorrectChoice =
              status !== "idle" &&
              normalizeAnswer(choice) === normalizeAnswer(String(exercise.correct_answer ?? ""));
            const isWrongSelected = status === "wrong" && isSelected && !isCorrectChoice;

            let cardClasses =
              "border-[#37464F] bg-[#131F24] hover:bg-[#202F36] text-white";
            if (isCorrectChoice) {
              cardClasses = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
            } else if (isWrongSelected) {
              cardClasses = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]";
            } else if (isSelected) {
              cardClasses = "border-[#49C0F8] bg-[#202F36] text-[#49C0F8]";
            }

            const svg = VISUAL_SVGS[choice.toLowerCase()];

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
                className={`border-2 border-b-4 rounded-2xl p-5 flex flex-col justify-between min-h-[170px] transition-all duration-100 select-none cursor-pointer active:translate-y-[2px] ${cardClasses}`}
              >
                <div className="flex-1 flex items-center justify-center py-2">
                  {svg ?? <div className="text-3xl font-black opacity-50">{choice[0]}</div>}
                </div>
                <div className="flex items-center justify-between w-full pt-2">
                  <span className="font-extrabold text-base">{choice}</span>
                  <span className="w-6 h-6 rounded-lg border-2 border-[#37464F] text-xs font-black text-[#AFAFAF] flex items-center justify-center">
                    {idx + 1}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {choices.map((choice, idx) => {
            const isSelected = selectedChoice === choice;
            const isCorrectChoice =
              status !== "idle" &&
              normalizeAnswer(choice) === normalizeAnswer(String(exercise.correct_answer ?? ""));
            const isWrongSelected = status === "wrong" && isSelected && !isCorrectChoice;

            let rowClasses =
              "border-[#37464F] bg-[#131F24] hover:bg-[#202F36] text-white";
            if (isCorrectChoice) {
              rowClasses = "border-[#58CC02] bg-[#1A3A1A] text-[#58CC02]";
            } else if (isWrongSelected) {
              rowClasses = "border-[#FF4B4B] bg-[#3A1A1A] text-[#FF4B4B]";
            } else if (isSelected) {
              rowClasses = "border-[#49C0F8] bg-[#202F36] text-[#49C0F8]";
            }

            return (
              <button
                key={choice}
                type="button"
                disabled={status !== "idle"}
                onClick={() => {
                  playTapSound();
                  onSelect(choice);
                  if (exercise.type === "complete_chat" || opts.dialogue_prompt) {
                    speakFrench(choice, false);
                  }
                }}
                className={`w-full border-2 border-b-4 rounded-2xl px-5 py-4 flex items-center gap-4 text-left font-extrabold text-base transition-all duration-100 select-none cursor-pointer active:translate-y-[2px] ${rowClasses}`}
              >
                <span className="w-7 h-7 rounded-lg border-2 border-[#37464F] text-xs font-black text-[#AFAFAF] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="flex-1">{choice}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
