"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Keyboard, LayoutGrid } from "lucide-react";
import type { Exercise } from "@/types/duolingo";
import { speakFrench } from "@/lib/tts";
import { playTapSound } from "@/lib/sounds";
import { CharacterSpeechBubble, getCharacterForExercise } from "./LessonCharacter";
import { extractPhraseAfterColon, getTypeAnswerWordBank } from "./exerciseUtils";

const FRENCH_ACCENTS = ["é", "è", "ê", "à", "ç", "î", "ô", "ù", "'"];

interface TypeAnswerExerciseProps {
  exercise: Exercise;
  mode: "bank" | "keyboard";
  placedIndices: number[];
  value: string;
  status: "idle" | "correct" | "wrong";
  onToggleMode: () => void;
  onAddWord: (wordIndex: number) => void;
  onRemoveWord: (wordIndex: number) => void;
  onChange: (value: string) => void;
  onEnterSubmit: () => void;
}

export function TypeAnswerExercise({
  exercise,
  mode,
  placedIndices,
  value,
  status,
  onToggleMode,
  onAddWord,
  onRemoveWord,
  onChange,
  onEnterSubmit,
}: TypeAnswerExerciseProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const character = getCharacterForExercise(exercise);
  const promptPhrase = extractPhraseAfterColon(exercise.prompt_text) ?? exercise.prompt_text;
  const bankWords = useMemo(() => getTypeAnswerWordBank(exercise), [exercise]);

  useEffect(() => {
    if (mode === "keyboard") {
      const timer = setTimeout(() => textareaRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [exercise.id, mode]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl sm:text-[26px] font-black text-white">
        Write this in French
      </h1>

      <CharacterSpeechBubble
        character={character}
        status={status}
        text={promptPhrase}
      />

      {mode === "bank" ? (
        <>
          {/* Two Horizontal Ruled Answer Lines */}
          <div className="relative mt-1">
            <div className="pointer-events-none flex flex-col">
              <div className="h-[58px] border-b-2 border-[#37464F]" />
              <div className="h-[58px] border-b-2 border-[#37464F]" />
            </div>

            <div className="absolute inset-0 min-h-[64px] flex flex-wrap content-start gap-2 py-2">
              {placedIndices.map((wordIdx) => (
                <button
                  key={`type-placed-${wordIdx}`}
                  type="button"
                  disabled={status !== "idle"}
                  onClick={() => {
                    playTapSound();
                    onRemoveWord(wordIdx);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#131F24] border-2 border-[#37464F] border-b-4 font-bold text-white text-sm hover:border-[#49C0F8] active:translate-y-[2px] transition-all cursor-pointer select-none"
                >
                  {bankWords[wordIdx]}
                </button>
              ))}
            </div>
          </div>

          {/* French Word Bank Pool with Recessed Slots */}
          <div className="flex flex-wrap justify-center gap-2.5 mt-6">
            {bankWords.map((word, idx) => {
              const isPlaced = placedIndices.includes(idx);
              return (
                <button
                  key={`type-bank-${idx}-${word}`}
                  type="button"
                  disabled={isPlaced || status !== "idle"}
                  onClick={() => {
                    playTapSound();
                    speakFrench(word, false);
                    onAddWord(idx);
                  }}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all select-none ${
                    isPlaced
                      ? "bg-[#28363E] border-2 border-transparent text-transparent cursor-default"
                      : "bg-[#131F24] border-2 border-[#37464F] border-b-4 text-white hover:bg-[#202F36] hover:border-[#49C0F8] active:translate-y-[2px] cursor-pointer"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <textarea
            ref={textareaRef}
            rows={3}
            value={value}
            disabled={status !== "idle"}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onEnterSubmit();
              }
            }}
            placeholder="Type in French..."
            className={`w-full bg-[#202F36] border-2 rounded-2xl p-4 text-white text-lg font-bold placeholder:text-[#777777] outline-none resize-none transition-colors ${
              status === "correct"
                ? "border-[#58CC02]"
                : status === "wrong"
                ? "border-[#FF4B4B]"
                : "border-[#37464F] focus:border-[#49C0F8]"
            }`}
          />

          {/* Quick accent pills */}
          <div className="flex flex-wrap gap-2">
            {FRENCH_ACCENTS.map((char) => (
              <button
                key={char}
                type="button"
                disabled={status !== "idle"}
                onClick={() => {
                  playTapSound();
                  onChange(value + char);
                  textareaRef.current?.focus();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#202F36] border-2 border-b-4 border-[#37464F] hover:border-[#49C0F8] text-sm font-extrabold text-white cursor-pointer active:translate-y-[1px] transition-all"
              >
                {char}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode toggle button */}
      {status === "idle" && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onToggleMode();
            }}
            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#49C0F8] hover:text-[#84D8FF] transition-colors cursor-pointer py-1.5 px-3 rounded-xl hover:bg-[#49C0F8]/10"
          >
            {mode === "bank" ? (
              <>
                <Keyboard size={15} />
                USE KEYBOARD
              </>
            ) : (
              <>
                <LayoutGrid size={15} />
                USE WORD BANK
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
