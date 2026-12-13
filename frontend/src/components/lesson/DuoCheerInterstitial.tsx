"use client";

import React, { useEffect } from "react";
import { TactileButton } from "@/components/ui/TactileButton";
import { playBirdPopSound, playTapSound } from "@/lib/sounds";

interface DuoCheerInterstitialProps {
  message: string;
  subtitle?: string;
  onContinue: () => void;
}

export function DuoCheerInterstitial({
  message,
  subtitle,
  onContinue,
}: DuoCheerInterstitialProps) {
  useEffect(() => {
    playBirdPopSound();
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Enter") {
        e.preventDefault();
        playTapSound();
        onContinue();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onContinue]);

  return (
    <div className="min-h-screen bg-[#131F24] text-white flex flex-col justify-between overflow-hidden">
      <div className="max-w-[640px] w-full mx-auto flex-1 flex flex-col items-center justify-center px-6 py-10 relative">
        {/* Speech bubble + peeking Duo anchored toward bottom-left of stage */}
        <div className="w-full flex flex-col sm:flex-row items-center sm:items-end justify-center gap-6 animate-duo-peek-up">
          {/* Animated waving Duo */}
          <div className="w-40 h-44 shrink-0 sm:-ml-6 select-none">
            <svg viewBox="0 0 140 150" className="w-full h-full" fill="none">
              {/* Body */}
              <ellipse cx="70" cy="108" rx="44" ry="40" fill="#58CC02" />
              <circle cx="70" cy="64" r="38" fill="#58CC02" />
              <ellipse cx="70" cy="112" rx="28" ry="24" fill="#89E219" />
              {/* Left wing waving cheerfully */}
              <g
                style={{
                  animation: "duo-wing-flap 1.2s ease-in-out infinite",
                  transformOrigin: "34px 92px",
                }}
              >
                <ellipse cx="22" cy="82" rx="14" ry="24" transform="rotate(-38 22 82)" fill="#46A302" />
              </g>
              {/* Right wing */}
              <ellipse cx="114" cy="96" rx="13" ry="22" transform="rotate(18 114 96)" fill="#46A302" />
              {/* Ear tufts */}
              <path d="M40 28 L49 45 L33 43Z" fill="#46A302" />
              <path d="M100 28 L107 43 L91 45Z" fill="#46A302" />
              {/* Cheerful eyes */}
              <circle cx="53" cy="60" r="15" fill="white" />
              <circle cx="87" cy="60" r="15" fill="white" />
              <circle cx="53" cy="60" r="11" fill="#49C0F8" />
              <circle cx="87" cy="60" r="11" fill="#49C0F8" />
              <circle cx="55" cy="61" r="6.5" fill="#1A1A1A" />
              <circle cx="89" cy="61" r="6.5" fill="#1A1A1A" />
              <circle cx="58" cy="57" r="3" fill="white" />
              <circle cx="92" cy="57" r="3" fill="white" />
              {/* Open happy beak */}
              <path d="M61 73 L70 86 L79 73 Q70 67 61 73Z" fill="#FF9600" />
              <path d="M64 76 L70 83 L76 76 Z" fill="#EA2B2B" />
            </svg>
          </div>

          {/* Speech bubble */}
          <div className="relative bg-[#202F36] border-2 border-[#37464F] rounded-3xl px-7 py-5 shadow-2xl max-w-sm text-center sm:text-left">
            <p className="text-2xl font-black text-white leading-snug">{message}</p>
            {subtitle && (
              <p className="text-sm font-bold text-[#AFAFAF] mt-1.5">{subtitle}</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom drawer */}
      <footer className="border-t-2 border-[#37464F] bg-[#131F24] py-6 px-6">
        <div className="max-w-[1000px] mx-auto flex justify-end">
          <TactileButton
            variant="green"
            size="md"
            onClick={() => {
              playTapSound();
              onContinue();
            }}
          >
            CONTINUE
          </TactileButton>
        </div>
      </footer>
    </div>
  );
}
