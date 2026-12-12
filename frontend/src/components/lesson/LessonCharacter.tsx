"use client";

import React from "react";
import { Volume2 } from "lucide-react";
import type { Exercise } from "@/types/duolingo";
import { speakFrench } from "@/lib/tts";

export type CastCharacterId =
  | "lily"
  | "lin"
  | "zari"
  | "vikram"
  | "junior"
  | "bea"
  | "duo";

const CAST_ROTATION: CastCharacterId[] = [
  "lily",
  "lin",
  "zari",
  "vikram",
  "junior",
  "bea",
  "duo",
];

const CAST_SET = new Set<string>(CAST_ROTATION);

export function resolveCharacterName(raw?: string | null): CastCharacterId | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (CAST_SET.has(lower)) return lower as CastCharacterId;
  if (lower === "waiter") return "vikram";
  return null;
}

export function getCharacterForExercise(exercise: Exercise): CastCharacterId {
  const opts =
    exercise.options && typeof exercise.options === "object"
      ? (exercise.options as { character?: string })
      : {};
  const explicit =
    resolveCharacterName(opts.character) ??
    resolveCharacterName(exercise.character_name);
  // If seed only defaults to "Duo" or an explicit character, rotate deterministically when missing
  if (explicit && (explicit !== "duo" || exercise.id % CAST_ROTATION.length === 6)) {
    return explicit;
  }
  return CAST_ROTATION[Math.abs(exercise.id) % CAST_ROTATION.length];
}

const BREATHE_STYLE: React.CSSProperties = {
  animation: "duo-breathe 3.6s ease-in-out infinite",
  transformOrigin: "bottom center",
};

const BLINK_STYLE = (cx: number, cy: number): React.CSSProperties => ({
  animation: "duo-blink 4s ease-in-out infinite",
  transformOrigin: `${cx}px ${cy}px`,
});

const HEAD_SWAY_STYLE: React.CSSProperties = {
  animation: "sway 4.2s ease-in-out infinite",
  transformOrigin: "60px 68px",
};

function CharacterSVG({ id }: { id: CastCharacterId }) {
  switch (id) {
    case "lily":
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full" fill="none">
          {/* Hair back */}
          <path d="M30 42 C26 68 28 92 34 102 L86 102 C92 92 94 68 90 42 Z" fill="#9D4EDD" />
          {/* Pants & Legs */}
          <rect x="42" y="96" width="14" height="32" rx="6" fill="#6A3FA0" />
          <rect x="64" y="96" width="14" height="32" rx="6" fill="#6A3FA0" />
          {/* Shoes */}
          <ellipse cx="47" cy="130" rx="10" ry="5" fill="#2A1D3D" />
          <ellipse cx="73" cy="130" rx="10" ry="5" fill="#2A1D3D" />
          {/* Dark purple sweater torso */}
          <path d="M36 68 C36 60 44 56 60 56 C76 56 84 60 84 68 L86 100 L34 100 Z" fill="#4D2C7A" />
          {/* Crossed arms */}
          <rect x="31" y="70" width="58" height="14" rx="7" fill="#5E3596" />
          <path d="M40 77 L80 77" stroke="#3D1F63" strokeWidth="2.5" strokeLinecap="round" />
          {/* Head */}
          <g style={HEAD_SWAY_STYLE}>
            <circle cx="60" cy="40" r="24" fill="#FDE0C8" />
            {/* Purple swoop hair */}
            <path d="M34 38 C34 18 50 12 64 14 C80 16 88 26 86 42 C78 26 60 24 44 34 Z" fill="#B565F7" />
            <path d="M34 36 C36 28 48 22 62 24 C50 30 40 42 35 54 Z" fill="#9D4EDD" />
            {/* Deadpan half-lidded eyes */}
            <ellipse cx="50" cy="41" rx="4.8" ry="4.5" fill="white" />
            <ellipse cx="70" cy="41" rx="4.8" ry="4.5" fill="white" />
            <circle cx="50" cy="42" r="2.3" fill="#1F1F1F" style={BLINK_STYLE(50, 42)} />
            <circle cx="70" cy="42" r="2.3" fill="#1F1F1F" style={BLINK_STYLE(70, 42)} />
            <path d="M44 38 H56" stroke="#9D4EDD" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M64 38 H76" stroke="#9D4EDD" strokeWidth="3.5" strokeLinecap="round" />
            {/* Flat mouth */}
            <path d="M55 53 H65" stroke="#B67B65" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </svg>
      );

    case "zari":
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full" fill="none">
          {/* Legs & Shoes */}
          <rect x="43" y="96" width="13" height="32" rx="6" fill="#2B3A42" />
          <rect x="64" y="96" width="13" height="32" rx="6" fill="#2B3A42" />
          <ellipse cx="48" cy="130" rx="10" ry="5" fill="#FF6B9E" />
          <ellipse cx="72" cy="130" rx="10" ry="5" fill="#FF6B9E" />
          {/* Pink jacket */}
          <path d="M35 68 C35 58 44 54 60 54 C76 54 85 58 85 68 L87 100 L33 100 Z" fill="#E84A8A" />
          <rect x="56" y="58" width="8" height="42" fill="#FF8FB8" />
          {/* Arms with cheerful sway */}
          <ellipse cx="30" cy="80" rx="7" ry="14" transform="rotate(14 30 80)" fill="#E84A8A"
            style={{ animation: "duo-wing-wave 2.6s ease-in-out infinite", transformOrigin: "34px 70px" }} />
          <ellipse cx="90" cy="80" rx="7" ry="14" transform="rotate(-14 90 80)" fill="#E84A8A"
            style={{ animation: "duo-wing-wave 2.6s ease-in-out infinite reverse", transformOrigin: "86px 70px" }} />
          {/* Hijab & Face */}
          <g style={HEAD_SWAY_STYLE}>
            <path d="M31 44 C31 20 46 12 60 12 C74 12 89 20 89 44 C89 60 79 68 60 68 C41 68 31 60 31 44 Z" fill="#FF6B9E" />
            <path d="M40 58 C40 66 50 74 60 74 C70 74 80 66 80 58 Z" fill="#E84A8A" />
            <circle cx="60" cy="41" r="19" fill="#D99B66" />
            {/* Big cheerful eyes */}
            <circle cx="52" cy="40" r="4.5" fill="white" />
            <circle cx="68" cy="40" r="4.5" fill="white" />
            <circle cx="52" cy="40" r="2.5" fill="#1F1F1F" style={BLINK_STYLE(52, 40)} />
            <circle cx="68" cy="40" r="2.5" fill="#1F1F1F" style={BLINK_STYLE(68, 40)} />
            <circle cx="53" cy="39" r="1" fill="white" />
            <circle cx="69" cy="39" r="1" fill="white" />
            {/* Cheerful smile */}
            <path d="M52 48 Q60 55 68 48" stroke="#7A3E26" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case "lin":
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full" fill="none">
          {/* Dark trousers */}
          <rect x="43" y="96" width="13" height="32" rx="6" fill="#202F36" />
          <rect x="64" y="96" width="13" height="32" rx="6" fill="#202F36" />
          {/* Signature yellow shoes */}
          <ellipse cx="47" cy="130" rx="11" ry="5.5" fill="#FFC800" />
          <ellipse cx="73" cy="130" rx="11" ry="5.5" fill="#FFC800" />
          {/* White shirt */}
          <rect x="46" y="56" width="28" height="42" rx="6" fill="#FFFFFF" />
          {/* Brown trench coat */}
          <path d="M33 66 C33 56 42 54 52 54 L54 104 L32 104 Z" fill="#8C5A3C" />
          <path d="M87 66 C87 56 78 54 68 54 L66 104 L88 104 Z" fill="#8C5A3C" />
          {/* Arms */}
          <ellipse cx="30" cy="82" rx="6.5" ry="15" transform="rotate(8 30 82)" fill="#754930" />
          <ellipse cx="90" cy="82" rx="6.5" ry="15" transform="rotate(-8 90 82)" fill="#754930" />
          {/* Head */}
          <g style={HEAD_SWAY_STYLE}>
            <circle cx="60" cy="40" r="22" fill="#F2C8A2" />
            {/* Short black hair with swoop */}
            <path d="M37 38 C36 20 48 13 62 14 C77 15 84 24 83 38 C76 26 62 24 44 30 Z" fill="#1C242B" />
            <path d="M38 26 C46 18 60 22 66 28 C54 27 44 31 37 38 Z" fill="#2A3540" />
            {/* Half-lidded cool eyes */}
            <circle cx="51" cy="41" r="4" fill="white" />
            <circle cx="69" cy="41" r="4" fill="white" />
            <circle cx="51" cy="42" r="2.2" fill="#1A1A1A" style={BLINK_STYLE(51, 42)} />
            <circle cx="69" cy="42" r="2.2" fill="#1A1A1A" style={BLINK_STYLE(69, 42)} />
            <path d="M46 38 H56" stroke="#1C242B" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M64 38 H74" stroke="#1C242B" strokeWidth="2.8" strokeLinecap="round" />
            {/* Cool smirk */}
            <path d="M54 51 Q60 54 66 50" stroke="#9B684B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case "vikram":
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full" fill="none">
          {/* Pants & Shoes */}
          <rect x="42" y="96" width="14" height="32" rx="6" fill="#2A3B47" />
          <rect x="64" y="96" width="14" height="32" rx="6" fill="#2A3B47" />
          <ellipse cx="47" cy="130" rx="10" ry="5" fill="#1B262E" />
          <ellipse cx="73" cy="130" rx="10" ry="5" fill="#1B262E" />
          {/* Yellow sweater */}
          <path d="M33 66 C33 56 44 53 60 53 C76 53 87 56 87 66 L88 100 L32 100 Z" fill="#FFC800" />
          <path d="M48 54 Q60 64 72 54" stroke="#E5A500" strokeWidth="3" fill="none" />
          {/* Arms */}
          <ellipse cx="29" cy="80" rx="7" ry="15" transform="rotate(10 29 80)" fill="#E5A500" />
          <ellipse cx="91" cy="80" rx="7" ry="15" transform="rotate(-10 91 80)" fill="#E5A500" />
          {/* Head */}
          <g style={HEAD_SWAY_STYLE}>
            <circle cx="60" cy="43" r="21" fill="#C68642" />
            {/* Teal/blue turban */}
            <path d="M36 36 C36 16 48 10 60 10 C72 10 84 16 84 36 C74 30 46 30 36 36 Z" fill="#1CB0F6" />
            <path d="M38 28 Q60 20 82 28" stroke="#0F7BB0" strokeWidth="3" fill="none" />
            <path d="M44 20 Q60 30 78 22" stroke="#49C0F8" strokeWidth="2.5" fill="none" />
            {/* Warm beard */}
            <path d="M41 46 C41 60 50 66 60 66 C70 66 79 60 79 46 C74 52 67 54 60 54 C53 54 46 52 41 46 Z" fill="#3D2418" />
            {/* Eyes */}
            <circle cx="52" cy="41" r="3.8" fill="white" />
            <circle cx="68" cy="41" r="3.8" fill="white" />
            <circle cx="52" cy="41" r="2.1" fill="#1A1A1A" style={BLINK_STYLE(52, 41)} />
            <circle cx="68" cy="41" r="2.1" fill="#1A1A1A" style={BLINK_STYLE(68, 41)} />
            {/* Smile */}
            <path d="M54 51 Q60 55 66 51" stroke="#FDE0C8" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case "junior":
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full" fill="none">
          {/* Green shorts & legs */}
          <rect x="44" y="102" width="12" height="26" rx="5" fill="#FDE0C8" />
          <rect x="64" y="102" width="12" height="26" rx="5" fill="#FDE0C8" />
          <rect x="40" y="92" width="40" height="16" rx="6" fill="#58CC02" />
          {/* Sneakers */}
          <ellipse cx="48" cy="130" rx="10" ry="5" fill="#FF4B4B" />
          <ellipse cx="72" cy="130" rx="10" ry="5" fill="#FF4B4B" />
          {/* Sky-blue t-shirt */}
          <path d="M38 66 C38 58 46 55 60 55 C74 55 82 58 82 66 L83 96 L37 96 Z" fill="#49C0F8" />
          {/* Energetic arms */}
          <ellipse cx="32" cy="76" rx="6" ry="13" transform="rotate(20 32 76)" fill="#49C0F8"
            style={{ animation: "duo-wing-wave 2s ease-in-out infinite", transformOrigin: "36px 66px" }} />
          <ellipse cx="88" cy="76" rx="6" ry="13" transform="rotate(-20 88 76)" fill="#49C0F8"
            style={{ animation: "duo-wing-wave 2s ease-in-out infinite reverse", transformOrigin: "84px 66px" }} />
          {/* Head */}
          <g style={HEAD_SWAY_STYLE}>
            <circle cx="60" cy="42" r="22" fill="#FDE0C8" />
            {/* Spiky orange hair */}
            <path d="M38 35 L42 18 L51 24 L59 12 L68 23 L78 16 L82 35 C72 26 48 26 38 35 Z" fill="#FF9600" />
            {/* Eyes */}
            <circle cx="51" cy="40" r="4.5" fill="white" />
            <circle cx="69" cy="40" r="4.5" fill="white" />
            <circle cx="51" cy="40" r="2.4" fill="#1A1A1A" style={BLINK_STYLE(51, 40)} />
            <circle cx="69" cy="40" r="2.4" fill="#1A1A1A" style={BLINK_STYLE(69, 40)} />
            {/* Big energetic grin */}
            <path d="M49 49 Q60 60 71 49 Z" fill="white" stroke="#B67B65" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case "bea":
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full" fill="none">
          {/* Dark pants */}
          <rect x="43" y="96" width="13" height="32" rx="6" fill="#2B3A42" />
          <rect x="64" y="96" width="13" height="32" rx="6" fill="#2B3A42" />
          <ellipse cx="47" cy="130" rx="10" ry="5" fill="#00CD9C" />
          <ellipse cx="73" cy="130" rx="10" ry="5" fill="#00CD9C" />
          {/* Sporty top */}
          <path d="M36 66 C36 58 45 55 60 55 C75 55 84 58 84 66 L85 98 L35 98 Z" fill="#00CD9C" />
          <path d="M44 56 L60 68 L76 56" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />
          {/* Arms */}
          <ellipse cx="31" cy="80" rx="6.5" ry="14" transform="rotate(12 31 80)" fill="#8D5524" />
          <ellipse cx="89" cy="80" rx="6.5" ry="14" transform="rotate(-12 89 80)" fill="#8D5524" />
          {/* Head */}
          <g style={HEAD_SWAY_STYLE}>
            {/* Side hair puff */}
            <circle cx="82" cy="24" r="11" fill="#231610" />
            <circle cx="60" cy="41" r="21" fill="#8D5524" />
            {/* Asymmetrical dark hair */}
            <path d="M38 40 C38 20 50 14 64 16 C78 18 83 28 81 40 C74 26 56 24 38 40 Z" fill="#231610" />
            {/* Yellow triangle earrings */}
            <polygon points="37,45 33,54 41,54" fill="#FFC800" />
            <polygon points="83,45 79,54 87,54" fill="#FFC800" />
            {/* Eyes */}
            <circle cx="51" cy="40" r="4.2" fill="white" />
            <circle cx="69" cy="40" r="4.2" fill="white" />
            <circle cx="51" cy="40" r="2.2" fill="#1A1A1A" style={BLINK_STYLE(51, 40)} />
            <circle cx="69" cy="40" r="2.2" fill="#1A1A1A" style={BLINK_STYLE(69, 40)} />
            {/* Smile */}
            <path d="M53 49 Q60 55 67 49" stroke="#3D1F10" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case "duo":
    default:
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full" fill="none">
          {/* Feet */}
          <ellipse cx="46" cy="126" rx="11" ry="6" fill="#FF9600" />
          <ellipse cx="74" cy="126" rx="11" ry="6" fill="#FF9600" />
          {/* Body */}
          <ellipse cx="60" cy="86" rx="35" ry="34" fill="#58CC02" />
          <circle cx="60" cy="52" r="32" fill="#58CC02" />
          <ellipse cx="60" cy="92" rx="22" ry="20" fill="#89E219" />
          {/* Wings */}
          <ellipse cx="24" cy="84" rx="12" ry="20" transform="rotate(-14 24 84)" fill="#46A302"
            style={{ animation: "duo-wing-wave 2.6s ease-in-out infinite", transformOrigin: "30px 74px" }} />
          <ellipse cx="96" cy="84" rx="12" ry="20" transform="rotate(14 96 84)" fill="#46A302"
            style={{ animation: "duo-wing-wave 2.6s ease-in-out infinite reverse", transformOrigin: "90px 74px" }} />
          {/* Ears */}
          <path d="M36 22 L43 37 L29 35Z" fill="#46A302" />
          <path d="M84 22 L91 35 L77 37Z" fill="#46A302" />
          {/* Eyes */}
          <circle cx="46" cy="48" r="13" fill="white" />
          <circle cx="74" cy="48" r="13" fill="white" />
          <circle cx="46" cy="48" r="9.5" fill="#49C0F8" />
          <circle cx="74" cy="48" r="9.5" fill="#49C0F8" />
          <circle cx="48" cy="49" r="5.5" fill="#1A1A1A" style={BLINK_STYLE(48, 49)} />
          <circle cx="76" cy="49" r="5.5" fill="#1A1A1A" style={BLINK_STYLE(76, 49)} />
          <circle cx="50" cy="46" r="2.5" fill="white" />
          <circle cx="78" cy="46" r="2.5" fill="white" />
          {/* Beak */}
          <path d="M53 59 L60 70 L67 59 Q60 54 53 59Z" fill="#FF9600" />
        </svg>
      );
  }
}

export function LessonCharacter({
  character,
  status = "idle",
  className = "",
}: {
  character: CastCharacterId;
  status?: "idle" | "correct" | "wrong";
  className?: string;
}) {
  const reactionClass =
    status === "correct"
      ? "animate-character-nod"
      : status === "wrong"
      ? "animate-character-tilt"
      : "";

  return (
    <div
      className={`w-24 h-28 shrink-0 select-none ${reactionClass} ${className}`}
      aria-hidden="true"
    >
      <div className="w-full h-full" style={BREATHE_STYLE}>
        <CharacterSVG id={character} />
      </div>
    </div>
  );
}

export function CharacterSpeechBubble({
  character,
  status = "idle",
  text,
  highlightWord,
  audioText,
  slowAudio = false,
}: {
  character: CastCharacterId;
  status?: "idle" | "correct" | "wrong";
  text: string;
  highlightWord?: string | null;
  audioText?: string | null;
  slowAudio?: boolean;
}) {
  const renderHighlightedText = () => {
    if (!highlightWord) return text;
    const escaped = highlightWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "i"));
    if (parts.length === 1) return text;
    return parts.map((part, idx) =>
      part.toLowerCase() === highlightWord.toLowerCase() ? (
        <span
          key={idx}
          className="text-[#CE82FF] underline decoration-dashed underline-offset-4 decoration-[#CE82FF]"
        >
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <LessonCharacter character={character} status={status} />
      <div className="relative bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-5 py-3.5 flex items-center gap-3 shadow-sm">
        {/* Speech bubble pointer */}
        <div className="w-3.5 h-3.5 bg-[#202F36] border-l-2 border-b-2 border-[#37464F] rotate-45 -ml-7 mr-1 shrink-0" />
        {audioText && (
          <button
            type="button"
            onClick={() => speakFrench(audioText, slowAudio)}
            aria-label="Listen to French phrase"
            className="w-10 h-10 rounded-xl bg-[#49C0F8]/15 hover:bg-[#49C0F8]/25 text-[#49C0F8] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <Volume2 size={21} />
          </button>
        )}
        <p className="font-extrabold text-base sm:text-lg text-white leading-snug">
          {renderHighlightedText()}
        </p>
      </div>
    </div>
  );
}
