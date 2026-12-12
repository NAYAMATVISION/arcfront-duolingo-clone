"use client";

import React from "react";

type Variant = "green" | "blue" | "red" | "gold" | "white" | "disabled";

interface TactileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  green:
    "bg-[#58CC02] hover:bg-[#61E002] text-white border-[#58A700] active:border-b-0 active:translate-y-[4px]",
  blue:
    "bg-[#1CB0F6] hover:bg-[#33BBFF] text-white border-[#1899D6] active:border-b-0 active:translate-y-[4px]",
  red:
    "bg-[#FF4B4B] hover:bg-[#FF6B6B] text-white border-[#EA2B2B] active:border-b-0 active:translate-y-[4px]",
  gold:
    "bg-[#FFC800] hover:bg-[#FFD633] text-white border-[#E5A500] active:border-b-0 active:translate-y-[4px]",
  white:
    "bg-white hover:bg-[#F7F7F7] text-[#4B4B4B] border-[#CECECE] border-2 active:border-b-0 active:translate-y-[4px]",
  disabled:
    "bg-[#E5E5E5] text-[#AFAFAF] border-[#CECECE] cursor-not-allowed",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-base",
};

export function TactileButton({
  variant = "green",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  disabled,
  ...props
}: TactileButtonProps) {
  const v = disabled ? "disabled" : variant;
  return (
    <button
      disabled={disabled || v === "disabled"}
      className={[
        "rounded-2xl font-extrabold uppercase tracking-wider",
        "border-b-4 transition-all duration-75 select-none",
        VARIANTS[v],
        SIZES[size],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
