import React from "react";

interface IconProps {
  size?: number;
  className?: string;
}

export function SpanishFlag({ size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="12" fill="#AA151B" />
      <rect y="7" width="24" height="10" fill="#F1BF00" />
      <rect y="7" width="24" height="2.5" fill="#AA151B" />
      <rect y="14.5" width="24" height="2.5" fill="#AA151B" />
    </svg>
  );
}

export function FrenchFlag({ size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="12" fill="#ED2939" />
      <rect width="16" height="24" rx="0" fill="white" />
      <rect width="8" height="24" rx="0" fill="#002395" />
      {/* clip to circle */}
      <rect width="24" height="24" rx="12" fill="none" stroke="transparent" />
    </svg>
  );
}

export function StreakFlame({ size = 24, active = true }: IconProps & { active?: boolean }) {
  const color = active ? "#FF9600" : "#AFAFAF";
  const inner = active ? "#FFC800" : "#D0D0D0";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C12 2 7 8 7 13a5 5 0 0010 0c0-3-2-6-2-6s-1 3-3 3c0-2 0-8 0-8z"
        fill={color}
      />
      <path
        d="M12 10c0 0-2 2.5-2 4a2 2 0 004 0c0-1.5-2-4-2-4z"
        fill={inner}
      />
    </svg>
  );
}

export function BlueGem({ size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 3L20 9L12 21L4 9L12 3Z" fill="#1CB0F6" />
      <path d="M12 3L20 9H4L12 3Z" fill="#84D8FF" />
      <path d="M12 8L16 9L12 21L8 9L12 8Z" fill="#1899D6" />
    </svg>
  );
}

export function RedHeart({ size = 24, filled = true }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21C12 21 3 14.5 3 8.5C3 5.42 5.42 3 8.5 3C10.24 3 11.91 3.81 13 5.08C14.09 3.81 15.76 3 17.5 3C20.58 3 23 5.42 23 8.5C23 14.5 12 21 12 21Z"
        fill={filled ? "#FF4B4B" : "#FFDFE0"}
        stroke={filled ? "none" : "#FF4B4B"}
        strokeWidth={filled ? 0 : 1.5}
      />
      <path
        d="M8 7C7 7 6 8 6 9.5"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}

export function GoldenCrown({ size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M3 18H21V20H3V18Z" fill="#FFC800" />
      <path d="M3 18L5 10L9 14L12 8L15 14L19 10L21 18H3Z" fill="#FFC800" />
      <circle cx="12" cy="8" r="1.5" fill="#FF9600" />
      <circle cx="5" cy="10" r="1.5" fill="#FF9600" />
      <circle cx="19" cy="10" r="1.5" fill="#FF9600" />
    </svg>
  );
}

export function TreasureChest({ size = 32 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      {/* Base */}
      <rect x="3" y="16" width="26" height="13" rx="3" fill="#C8860A" />
      {/* Lid */}
      <rect x="3" y="8" width="26" height="10" rx="3" fill="#E5A500" />
      {/* Lid arc */}
      <path d="M3 14 Q16 8 29 14" fill="#FFC800" />
      {/* Lock */}
      <rect x="13" y="19" width="6" height="5" rx="2" fill="#FFC800" />
      <circle cx="16" cy="19" r="2.5" fill="#FFC800" stroke="#C8860A" strokeWidth="1" />
      {/* Straps */}
      <rect x="3" y="15" width="26" height="3" fill="#8B5E0A" />
      {/* Gems */}
      <circle cx="9" cy="12" r="1.5" fill="#1CB0F6" />
      <circle cx="16" cy="11" r="1.5" fill="#FF4B4B" />
      <circle cx="23" cy="12" r="1.5" fill="#58CC02" />
    </svg>
  );
}

export function LeagueShield({ size = 24, color = "#58CC02" }: IconProps & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 2L3 6V12C3 16.97 7.02 21.61 12 23C16.98 21.61 21 16.97 21 12V6L12 2Z" fill={color} />
      <path d="M12 4L5 7.5V12C5 15.97 8.13 19.73 12 21C15.87 19.73 19 15.97 19 12V7.5L12 4Z" fill="white" opacity="0.2" />
    </svg>
  );
}
