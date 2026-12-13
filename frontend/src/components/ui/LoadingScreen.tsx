"use client";

import React, { useEffect, useState } from "react";
import { LoadingDuo } from "@/components/ui/DuoMascot";

const FACTS = [
  "French is spoken by over 300 million people across five continents.",
  "About 30% of modern English vocabulary comes directly from French.",
  "Practicing 10 minutes a day builds stronger memory than cramming.",
  "French is an official language in 29 countries worldwide.",
  "Learning a language rewires your brain and sharpens cognitive flexibility.",
];

const NOTES = ["♪", "♫", "♩", "♬"];

interface Props {
  /** Minimum ms to show the screen before allowing unmount. Default 900. */
  minDuration?: number;
  /** Called when minDuration has elapsed — parent can use this to gate unmounting */
  onReady?: () => void;
}

export function LoadingScreen({ minDuration = 900, onReady }: Props) {
  const [factIdx, setFactIdx] = useState(0);
  const [noteKey, setNoteKey] = useState(0);

  useEffect(() => {
    const factTimer = setInterval(() => setFactIdx((i) => (i + 1) % FACTS.length), 2800);
    const noteTimer = setInterval(() => setNoteKey((k) => k + 1), 680);
    const readyTimer = setTimeout(() => onReady?.(), minDuration);
    return () => {
      clearInterval(factTimer);
      clearInterval(noteTimer);
      clearTimeout(readyTimer);
    };
  }, [minDuration, onReady]);

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#131F24] px-4">
      {/* Floating notes */}
      <div className="relative h-16 w-36 mb-1 pointer-events-none">
        {[0, 1, 2].map((i) => (
          <span
            key={`${noteKey}-${i}`}
            className="absolute text-2xl font-black animate-notes-float"
            style={{
              color: ["#58CC02", "#FFC800", "#49C0F8"][i],
              left: `${[16, 60, 104][i]}px`,
              animationDelay: `${i * 0.22}s`,
            }}
          >
            {NOTES[(noteKey + i) % NOTES.length]}
          </span>
        ))}
      </div>

      {/* Dancing Duo */}
      <LoadingDuo size={110} />

      {/* Pedestal shadow */}
      <div className="w-20 h-4 rounded-full -mt-2 mb-7"
        style={{ background: "radial-gradient(ellipse, #202F36 60%, transparent 100%)" }} />

      {/* LOADING text */}
      <p className="text-[#777777] font-extrabold tracking-[0.22em] text-sm uppercase mb-3">
        LOADING...
      </p>

      {/* Rotating fact */}
      <p
        key={factIdx}
        className="text-white font-bold text-base text-center max-w-sm animate-bounce-in"
        style={{ opacity: 0.82 }}
      >
        {FACTS[factIdx]}
      </p>
    </div>
  );
}
