"use client";

import React, { useState } from "react";

/* ── Shared animation styles ─────────────────────────────────────────── */
const BREATHE = "duo-breathe 3.5s ease-in-out infinite";
const BLINK   = "duo-blink 3.5s ease-in-out infinite";
const WING    = "duo-wing-wave 2.5s ease-in-out infinite";
const WING_R  = "duo-wing-wave 2.5s ease-in-out infinite reverse";
const HOP     = "duo-hop 0.5s ease-out";
const SWAY    = "sway 3s ease-in-out infinite";

/* ── Owl body SVG ────────────────────────────────────────────────────── */
function OwlBody({ size, animate, hopping }: { size: number; animate: boolean; hopping: boolean }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 120 120" fill="none"
      style={{ animation: hopping ? HOP : animate ? BREATHE : undefined }}
    >
      <ellipse cx="60" cy="74" rx="36" ry="34" fill="#58CC02" />
      <circle cx="60" cy="44" r="32" fill="#58CC02" />
      <ellipse cx="60" cy="78" rx="22" ry="20" fill="#89E219" />
      <ellipse cx="26" cy="72" rx="13" ry="21" fill="#46A302"
        transform="rotate(-15 26 72)"
        style={animate ? { animation: WING } : undefined} />
      <ellipse cx="94" cy="72" rx="13" ry="21" fill="#46A302"
        transform="rotate(15 94 72)"
        style={animate ? { animation: WING_R } : undefined} />
      <circle cx="46" cy="40" r="13" fill="white" />
      <circle cx="74" cy="40" r="13" fill="white" />
      <circle cx="46" cy="40" r="10" fill="#49C0F8" />
      <circle cx="74" cy="40" r="10" fill="#49C0F8" />
      <circle cx="48" cy="41" r="6" fill="#1A1A1A"
        style={animate ? { animation: BLINK, transformOrigin: "48px 41px" } : undefined} />
      <circle cx="76" cy="41" r="6" fill="#1A1A1A"
        style={animate ? { animation: BLINK, transformOrigin: "76px 41px" } : undefined} />
      <circle cx="50" cy="38" r="2.5" fill="white" />
      <circle cx="78" cy="38" r="2.5" fill="white" />
      <path d="M53 52 L60 63 L67 52 Q60 47 53 52Z" fill="#FF9600" />
      <path d="M36 16 L43 31 L29 29Z" fill="#46A302" />
      <path d="M84 16 L91 29 L77 31Z" fill="#46A302" />
      <rect x="43" y="102" width="6" height="9" rx="3" fill="#FF9600" />
      <rect x="71" y="102" width="6" height="9" rx="3" fill="#FF9600" />
      <ellipse cx="46" cy="110" rx="10" ry="5" fill="#FF9600" />
      <ellipse cx="74" cy="110" rx="10" ry="5" fill="#FF9600" />
    </svg>
  );
}

/* ── PathDuo — animated owl on pedestal ─────────────────────────────── */
export function PathDuo({ size = 80 }: { size?: number }) {
  const [hopping, setHopping]     = useState(false);
  const [sparkling, setSparkling] = useState(false);

  function handleClick() {
    if (hopping) return;
    setHopping(true); setSparkling(true);
    setTimeout(() => setHopping(false), 520);
    setTimeout(() => setSparkling(false), 850);
  }

  return (
    <div
      className="flex flex-col items-center cursor-pointer select-none group"
      onClick={handleClick}
      title="Click me!"
    >
      {sparkling && (
        <div className="relative w-0 h-0 pointer-events-none">
          {["#58CC02", "#FFC800", "#49C0F8"].map((c, i) => (
            <span key={i} className="absolute text-xl animate-sparkle font-black"
              style={{ color: c, left: `${[-20, 0, 20][i]}px`, top: `-${size * 0.55}px`, animationDelay: `${i * 0.09}s` }}>
              ✦
            </span>
          ))}
        </div>
      )}
      {/* Hover scale ring */}
      <div className="transition-transform duration-200 group-hover:scale-110">
        <OwlBody size={size} animate={true} hopping={hopping} />
      </div>
      <div className="w-28 h-8 rounded-full -mt-2"
        style={{ background: "radial-gradient(ellipse, #202F36 70%, transparent 100%)" }} />
    </div>
  );
}

/* ── PathCharacter — Lily, Zari, or Vikram ───────────────────────────── */
const CHAR_COLORS = {
  lily:   { body: "#FF4B4B", hair: "#8B2020", skin: "#FDDBB4", accent: "#FF9600" },
  zari:   { body: "#CE82FF", hair: "#5A2D82", skin: "#C68642", accent: "#FFC800" },
  vikram: { body: "#49C0F8", hair: "#1A3A5C", skin: "#8D5524", accent: "#58CC02" },
};

export function PathCharacter({
  name, locked = false, size = 64,
}: {
  name: "lily" | "zari" | "vikram";
  locked?: boolean;
  size?: number;
}) {
  const [bouncing, setBouncing] = useState(false);
  const c = CHAR_COLORS[name] ?? CHAR_COLORS.lily;

  function handleClick() {
    if (locked || bouncing) return;
    setBouncing(true);
    setTimeout(() => setBouncing(false), 520);
  }

  return (
    <div
      className="flex flex-col items-center select-none group cursor-pointer"
      onClick={handleClick}
      style={{ filter: locked ? "grayscale(1) opacity(0.35)" : undefined }}
      title={locked ? "Locked" : name}
    >
      <div
        className="transition-transform duration-200 group-hover:scale-110"
        style={{
          animation: locked ? undefined : bouncing ? HOP : SWAY,
        }}
      >
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          {/* Body */}
          <ellipse cx="32" cy="50" rx="16" ry="13" fill={c.body} />
          {/* Head */}
          <circle cx="32" cy="26" r="16" fill={c.skin} />
          {/* Hair */}
          <path d="M16 22C16 14 24 10 32 10C40 10 48 14 48 22C48 18 44 14 32 14C20 14 16 18 16 22Z" fill={c.hair} />
          {/* Eyes */}
          <circle cx="27" cy="25" r="3.2" fill="white" />
          <circle cx="37" cy="25" r="3.2" fill="white" />
          <circle cx="28" cy="26" r="1.8" fill="#1A1A1A"
            style={locked ? undefined : { animation: BLINK, transformOrigin: "28px 26px" }} />
          <circle cx="38" cy="26" r="1.8" fill="#1A1A1A"
            style={locked ? undefined : { animation: BLINK, transformOrigin: "38px 26px" }} />
          <circle cx="28.5" cy="24.5" r="0.9" fill="white" />
          <circle cx="38.5" cy="24.5" r="0.9" fill="white" />
          {/* Smile */}
          <path d="M27 31 Q32 36 37 31" stroke="#C0785A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* Arms */}
          <ellipse cx="14" cy="47" rx="5" ry="10" fill={c.body} transform="rotate(15 14 47)"
            style={locked ? undefined : { animation: WING, transformOrigin: "14px 47px" }} />
          <ellipse cx="50" cy="47" rx="5" ry="10" fill={c.body} transform="rotate(-15 50 47)"
            style={locked ? undefined : { animation: WING_R, transformOrigin: "50px 47px" }} />
          {/* Accent detail */}
          <circle cx="32" cy="50" r="4" fill={c.accent} opacity="0.5" />
        </svg>
      </div>
      <div className="w-9 h-2.5 rounded-full -mt-1"
        style={{ background: "radial-gradient(ellipse, #202F36 60%, transparent 100%)" }} />
    </div>
  );
}

/* ── NotebookDuo ─────────────────────────────────────────────────────── */
export function NotebookDuo({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <ellipse cx="40" cy="56" rx="24" ry="22" fill="#58CC02" />
      <circle cx="40" cy="30" r="22" fill="#58CC02" />
      <ellipse cx="40" cy="58" rx="15" ry="14" fill="#89E219" />
      <rect x="22" y="44" width="20" height="26" rx="3" fill="#FF9600" />
      <rect x="24" y="46" width="16" height="22" rx="2" fill="#FFB347" />
      <rect x="26" y="50" width="12" height="1.5" rx="1" fill="#FF9600" />
      <rect x="26" y="54" width="10" height="1.5" rx="1" fill="#FF9600" />
      <rect x="26" y="58" width="11" height="1.5" rx="1" fill="#FF9600" />
      <rect x="44" y="38" width="4" height="22" rx="2" fill="#FFC800" transform="rotate(20 44 38)" />
      <path d="M50 60 L53 66 L47 64Z" fill="#FF4B4B" transform="rotate(20 50 60)" />
      <circle cx="33" cy="27" r="8" fill="white" />
      <circle cx="47" cy="27" r="8" fill="white" />
      <circle cx="33" cy="27" r="6" fill="#49C0F8" />
      <circle cx="47" cy="27" r="6" fill="#49C0F8" />
      <circle cx="34" cy="27" r="3.5" fill="#1A1A1A" />
      <circle cx="48" cy="27" r="3.5" fill="#1A1A1A" />
      <circle cx="35" cy="25.5" r="1.2" fill="white" />
      <circle cx="49" cy="25.5" r="1.2" fill="white" />
      <path d="M36 35 L40 41 L44 35 Q40 32 36 35Z" fill="#FF9600" />
      <path d="M24 12 L28 22 L20 20Z" fill="#46A302" />
      <path d="M56 12 L60 20 L52 22Z" fill="#46A302" />
    </svg>
  );
}

/* ── LoadingDuo ──────────────────────────────────────────────────────── */
export function LoadingDuo({ size = 110 }: { size?: number }) {
  return (
    <div style={{ animation: "duo-hop 0.85s ease-in-out infinite" }}>
      <OwlBody size={size} animate={true} hopping={false} />
    </div>
  );
}

/* ── Static DuoOwl ───────────────────────────────────────────────────── */
export function DuoOwl({ size = 120 }: { size?: number }) {
  return <OwlBody size={size} animate={false} hopping={false} />;
}

/* ── Avatar circles ──────────────────────────────────────────────────── */
function Avatar({ color, initial, size = 36 }: { color: string; initial: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="18" r="18" fill={color} />
      <text x="18" y="23" textAnchor="middle" fill="white" fontSize="16" fontWeight="800" fontFamily="sans-serif">
        {initial}
      </text>
    </svg>
  );
}

export function DuoAvatar({ size = 36 }: { size?: number })    { return <Avatar color="#58CC02" initial="D" size={size} />; }
export function LilyAvatar({ size = 36 }: { size?: number })   { return <Avatar color="#FF4B4B" initial="L" size={size} />; }
export function ZariAvatar({ size = 36 }: { size?: number })   { return <Avatar color="#CE82FF" initial="Z" size={size} />; }
export function VikramAvatar({ size = 36 }: { size?: number }) { return <Avatar color="#49C0F8" initial="V" size={size} />; }

export function CharacterAvatar({ name, size = 36 }: { name: string; size?: number }) {
  switch (name?.toLowerCase()) {
    case "lily":   return <LilyAvatar size={size} />;
    case "zari":   return <ZariAvatar size={size} />;
    case "vikram": return <VikramAvatar size={size} />;
    default:       return <DuoAvatar size={size} />;
  }
}
