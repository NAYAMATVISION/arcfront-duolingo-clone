"use client";

import React from "react";
import { Sparkles, Turtle, Volume2 } from "lucide-react";
import type { Exercise } from "@/types/duolingo";
import { speakFrench } from "@/lib/tts";
import { playTapSound } from "@/lib/sounds";
import { CharacterSpeechBubble, getCharacterForExercise } from "./LessonCharacter";
import { extractPhraseAfterColon, getExerciseOptions } from "./exerciseUtils";

interface WordBankExerciseProps {
  exercise: Exercise;
  placedIndices: number[];
  status: "idle" | "correct" | "wrong";
  onAddWord: (wordIndex: number) => void;
  onRemoveWord: (wordIndex: number) => void;
}

export function WordBankExercise({
  exercise,
  placedIndices,
  status,
  onAddWord,
  onRemoveWord,
}: WordBankExerciseProps) {
  const opts = getExerciseOptions(exercise);
  const words = opts.words ?? [];
  const character = getCharacterForExercise(exercise);
  const listeningText = opts.audio_text || exercise.target_text || "";
  const promptPhrase = extractPhraseAfterColon(exercise.prompt_text);

  // Highlight first French word if marked as new word
  const highlightToken = opts.is_new_word && promptPhrase
    ? promptPhrase.split(/[,\s!?]+/).find((w) => w.length > 2) ?? null
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* New Word badge */}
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

      {/* Heading */}
      <h1 className="text-2xl sm:text-[26px] font-black text-white leading-snug">
        {opts.is_listening ? "Tap what you hear" : "Write this in English"}
      </h1>

      {/* Listening Speaker Controls OR Character Speech Bubble */}
      {opts.is_listening ? (
        <div className="flex items-center justify-center gap-4 py-3">
          <button
            type="button"
            onClick={() => speakFrench(listeningText, false)}
            aria-label="Play audio"
            className="w-24 h-24 rounded-3xl bg-[#49C0F8] hover:bg-[#5CCAFA] border-b-4 border-[#1899D6] active:border-b-0 active:translate-y-[4px] flex items-center justify-center text-[#131F24] shadow-lg transition-all cursor-pointer"
          >
            <Volume2 size={42} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={() => speakFrench(listeningText, true)}
            aria-label="Play slow audio"
            title="Play slowly (0.65x)"
            className="w-14 h-14 rounded-2xl bg-[#49C0F8] hover:bg-[#5CCAFA] border-b-4 border-[#1899D6] active:border-b-0 active:translate-y-[4px] flex items-center justify-center text-[#131F24] shadow-md transition-all cursor-pointer"
          >
            <Turtle size={26} strokeWidth={2.4} />
          </button>
        </div>
      ) : (
        <CharacterSpeechBubble
          character={character}
          status={status}
          text={promptPhrase ?? exercise.prompt_text}
          highlightWord={highlightToken}
          audioText={promptPhrase ?? exercise.target_text}
        />
      )}

      {/* Horizontal Ruled Answer Lines (two ruled lines) */}
      <div className="relative mt-2">
        {/* Background two-line guide */}
        <div className="pointer-events-none flex flex-col">
          <div className="h-[58px] border-b-2 border-[#37464F]" />
          <div className="h-[58px] border-b-2 border-[#37464F]" />
        </div>

        {/* Placed word tiles */}
        <div className="absolute inset-0 min-h-[64px] flex flex-wrap content-start gap-2 py-2">
          {placedIndices.map((wordIdx) => (
            <button
              key={`placed-${wordIdx}`}
              type="button"
              disabled={status !== "idle"}
              onClick={() => {
                playTapSound();
                onRemoveWord(wordIdx);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#131F24] border-2 border-[#37464F] border-b-4 font-bold text-white text-sm hover:border-[#49C0F8] active:translate-y-[2px] transition-all cursor-pointer select-none"
            >
              {words[wordIdx]}
            </button>
          ))}
        </div>
      </div>

      {/* Word Bank Pool with Recessed Placeholders */}
      <div className="flex flex-wrap justify-center gap-2.5 mt-8">
        {words.map((word, idx) => {
          const isPlaced = placedIndices.includes(idx);
          return (
            <button
              key={`bank-${idx}-${word}`}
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
    </div>
  );
}
