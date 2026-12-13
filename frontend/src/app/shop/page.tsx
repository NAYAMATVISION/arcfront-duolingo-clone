"use client";

import React, { useEffect, useState } from "react";
import { Check, Shield, Sparkles, X } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { BlueGem, RedHeart } from "@/components/ui/DuolingoIcons";
import { TactileButton } from "@/components/ui/TactileButton";
import { playCorrectSound, playTapSound } from "@/lib/sounds";

/* ── Rainbow Super Duo SVG ───────────────────────────────────────────── */
function SuperDuoSVG({ size = 84 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="superGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#58CC02" />
          <stop offset="50%" stopColor="#49C0F8" />
          <stop offset="100%" stopColor="#CE82FF" />
        </linearGradient>
      </defs>
      {/* Aura ring */}
      <circle cx="60" cy="60" r="54" fill="url(#superGrad)" opacity="0.22" />
      {/* Owl body */}
      <ellipse cx="60" cy="76" rx="32" ry="30" fill="#58CC02" />
      <circle cx="60" cy="48" r="29" fill="#58CC02" />
      <ellipse cx="60" cy="80" rx="20" ry="18" fill="#89E219" />
      {/* Cape */}
      <path d="M28 66 L16 98 L36 92 Z" fill="#CE82FF" />
      <path d="M92 66 L104 98 L84 92 Z" fill="#49C0F8" />
      {/* Super Visor */}
      <path d="M33 40 C33 34 42 32 52 36 L60 40 L68 36 C78 32 87 34 87 40 L85 52 C78 56 68 54 60 48 C52 54 42 56 35 52 Z" fill="#131F24" stroke="#49C0F8" strokeWidth="2.5" />
      {/* Glowing eyes behind visor */}
      <circle cx="47" cy="44" r="4.5" fill="#49C0F8" />
      <circle cx="73" cy="44" r="4.5" fill="#CE82FF" />
      <circle cx="48" cy="43" r="1.8" fill="white" />
      <circle cx="74" cy="43" r="1.8" fill="white" />
      {/* Beak */}
      <path d="M54 55 L60 64 L66 55 Q60 51 54 55Z" fill="#FF9600" />
      {/* Feet */}
      <ellipse cx="47" cy="108" rx="9" ry="4.5" fill="#FF9600" />
      <ellipse cx="73" cy="108" rx="9" ry="4.5" fill="#FF9600" />
    </svg>
  );
}

/* ── Streak Freeze SVG ───────────────────────────────────────────────── */
function StreakFreezeSVG() {
  return (
    <svg width="52" height="52" viewBox="0 0 56 56" fill="none">
      <rect x="8" y="8" width="40" height="40" rx="12" fill="#1A3A4A" stroke="#49C0F8" strokeWidth="2.5" />
      <path d="M28 14 V42 M14 28 H42 M18 18 L38 38 M38 18 L18 38" stroke="#84D8FF" strokeWidth="3" strokeLinecap="round" />
      <circle cx="28" cy="28" r="5" fill="#49C0F8" />
    </svg>
  );
}

/* ── Double or Nothing SVG ───────────────────────────────────────────── */
function DoubleOrNothingSVG() {
  return (
    <svg width="52" height="52" viewBox="0 0 56 56" fill="none">
      <circle cx="28" cy="28" r="21" fill="#2B2412" stroke="#FFC800" strokeWidth="2.5" />
      <text x="28" y="34" textAnchor="middle" fill="#FFC800" fontSize="18" fontWeight="900" fontFamily="sans-serif">
        2X
      </text>
    </svg>
  );
}

const LS_FREEZE = "duo_streak_freeze_equipped";
const LS_DOUBLE = "duo_double_or_nothing_active";

export default function ShopPage() {
  const { user, refreshUser, showToast } = useUser();
  const [refilling, setRefilling] = useState(false);
  const [streakFreezeEquipped, setStreakFreezeEquipped] = useState(false);
  const [doubleActive, setDoubleActive] = useState(false);
  const [superModalOpen, setSuperModalOpen] = useState(false);

  useEffect(() => {
    try {
      setStreakFreezeEquipped(localStorage.getItem(LS_FREEZE) === "1");
      setDoubleActive(localStorage.getItem(LS_DOUBLE) === "1");
    } catch {
      // ignore storage errors
    }
  }, []);

  const hearts = user?.hearts ?? 5;
  const gems = user?.gems ?? 0;
  const heartsFull = hearts >= 5;
  const canAffordRefill = !heartsFull && gems >= 350;

  async function handleRefillHearts() {
    if (heartsFull || refilling) return;
    setRefilling(true);
    try {
      await api.refillHearts("gems");
      await refreshUser();
      playCorrectSound();
      showToast("All 5 hearts refilled!", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      showToast(msg.includes("gems") ? "Not enough gems!" : "Could not refill hearts", "error");
    } finally {
      setRefilling(false);
    }
  }

  function handleToggleFreeze() {
    playTapSound();
    if (!streakFreezeEquipped && gems < 200) {
      showToast("You need 200 gems to equip Streak Freeze!", "error");
      return;
    }
    const next = !streakFreezeEquipped;
    setStreakFreezeEquipped(next);
    try {
      localStorage.setItem(LS_FREEZE, next ? "1" : "0");
    } catch {
      // ignore
    }
    if (next) playCorrectSound();
    showToast(
      next ? "Streak Freeze equipped!" : "Streak Freeze unequipped",
      next ? "success" : "info"
    );
  }

  function handleToggleDouble() {
    playTapSound();
    if (!doubleActive && gems < 50) {
      showToast("You need 50 gems to activate Double or Nothing!", "error");
      return;
    }
    const next = !doubleActive;
    setDoubleActive(next);
    try {
      localStorage.setItem(LS_DOUBLE, next ? "1" : "0");
    } catch {
      // ignore
    }
    if (next) playCorrectSound();
    showToast(
      next ? "Double or Nothing active! Keep a 7-day streak to win 100 Gems." : "Double or Nothing canceled",
      next ? "success" : "info"
    );
  }

  return (
    <AppShell>
      <div className="max-w-[640px] mx-auto flex flex-col gap-7">
        {/* Top Shop Balance Bar */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-white">Shop</h1>
          <div className="inline-flex items-center gap-2 bg-[#202F36] border-2 border-[#37464F] rounded-2xl px-4 py-2">
            <BlueGem size={22} />
            <span className="font-black text-[#49C0F8] text-base tabular-nums">
              {gems}
            </span>
          </div>
        </div>

        {/* ── Super Duolingo Banner ──────────────────────────────────── */}
        <section className="rounded-3xl p-[2px] bg-gradient-to-r from-[#58CC02] via-[#1CB0F6] to-[#CE82FF] shadow-xl">
          <div className="rounded-[22px] bg-gradient-to-br from-[#192836] via-[#1D2B44] to-[#291E43] p-6 flex flex-col sm:flex-row items-center gap-5">
            <div className="shrink-0">
              <SuperDuoSVG size={88} />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#58CC02] via-[#49C0F8] to-[#CE82FF] text-[#131F24] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2">
                <Sparkles size={12} />
                <span>SUPER DUOLINGO</span>
              </div>
              <h2 className="text-xl font-black text-white">
                Try Super Duolingo for free
              </h2>
              <p className="text-sm font-bold text-[#AFAFAF] mt-1 mb-4">
                No ads, unlimited hearts, and personalized mistake reviews.
              </p>
              <TactileButton
                variant="blue"
                size="sm"
                onClick={() => {
                  playTapSound();
                  setSuperModalOpen(true);
                }}
              >
                START MY FREE MONTH
              </TactileButton>
            </div>
          </div>
        </section>

        {/* ── Hearts Section ─────────────────────────────────────────── */}
        <section>
          <h2 className="text-xl font-black text-white mb-4">Hearts</h2>
          <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <RedHeart key={i} size={24} filled={i < hearts} />
                ))}
              </div>
              <div>
                <p className="font-black text-white text-base">
                  Refill Hearts ({hearts}/5)
                </p>
                <p className="text-xs font-bold text-[#AFAFAF]">
                  Get full hearts so you never run out during a lesson.
                </p>
              </div>
            </div>

            <TactileButton
              variant={heartsFull || !canAffordRefill ? "disabled" : "blue"}
              size="sm"
              disabled={heartsFull || !canAffordRefill || refilling}
              onClick={handleRefillHearts}
              className="shrink-0"
            >
              {heartsFull ? (
                "HEARTS FULL"
              ) : refilling ? (
                "REFILLING…"
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  REFILL HEARTS (350 GEMS)
                </span>
              )}
            </TactileButton>
          </div>
        </section>

        {/* ── Power-Ups Section ──────────────────────────────────────── */}
        <section>
          <h2 className="text-xl font-black text-white mb-4">Power-Ups</h2>
          <div className="flex flex-col gap-3.5">
            {/* Streak Freeze */}
            <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <StreakFreezeSVG />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-white text-base">
                      Streak Freeze
                    </h3>
                    {streakFreezeEquipped && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase bg-[#49C0F8]/20 text-[#49C0F8] px-2 py-0.5 rounded-lg">
                        <Check size={12} strokeWidth={3} />
                        EQUIPPED
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#AFAFAF] mt-0.5 max-w-sm">
                    Protects your streak if you miss one day of practice.
                  </p>
                </div>
              </div>

              <TactileButton
                variant={streakFreezeEquipped ? "green" : "blue"}
                size="sm"
                onClick={handleToggleFreeze}
                className="shrink-0"
              >
                {streakFreezeEquipped ? (
                  "EQUIPPED"
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <BlueGem size={16} />
                    200 GEMS
                  </span>
                )}
              </TactileButton>
            </div>

            {/* Double or Nothing */}
            <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <DoubleOrNothingSVG />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-white text-base">
                      Double or Nothing
                    </h3>
                    {doubleActive && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase bg-[#FFC800]/20 text-[#FFC800] px-2 py-0.5 rounded-lg">
                        <Check size={12} strokeWidth={3} />
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#AFAFAF] mt-0.5 max-w-sm">
                    Wager 50 Gems and earn 100 Gems by keeping a 7-day streak.
                  </p>
                </div>
              </div>

              <TactileButton
                variant={doubleActive ? "gold" : "blue"}
                size="sm"
                onClick={handleToggleDouble}
                className="shrink-0"
              >
                {doubleActive ? (
                  "WAGER ACTIVE"
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <BlueGem size={16} />
                    50 GEMS
                  </span>
                )}
              </TactileButton>
            </div>
          </div>
        </section>
      </div>

      {/* ── Super Duolingo Preview Modal ───────────────────────────────── */}
      {superModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
          <div className="bg-[#131F24] border-2 border-[#3F85A7] rounded-3xl p-6 w-full max-w-md flex flex-col items-center text-center gap-5 shadow-2xl animate-bounce-in relative">
            <button
              type="button"
              onClick={() => setSuperModalOpen(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-[#AFAFAF] hover:text-white cursor-pointer"
            >
              <X size={22} />
            </button>

            <SuperDuoSVG size={96} />

            <div>
              <h2 className="text-2xl font-black text-white">Super Duolingo</h2>
              <p className="text-sm font-bold text-[#AFAFAF] mt-1">
                Accelerate your French learning with Super perks:
              </p>
            </div>

            <div className="w-full flex flex-col gap-2.5 text-left">
              {[
                "Unlimited Hearts — never pause for mistakes",
                "Zero Ads — uninterrupted learning flow",
                "Personalized Practice — review weak spots fast",
                "Free Legendary Challenges on every skill",
              ].map((perk) => (
                <div
                  key={perk}
                  className="bg-[#202F36] border-2 border-[#37464F] rounded-xl px-4 py-2.5 flex items-center gap-3"
                >
                  <Shield size={18} className="text-[#49C0F8] shrink-0" />
                  <span className="text-xs font-extrabold text-white">{perk}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 w-full">
              <TactileButton
                variant="blue"
                fullWidth
                onClick={() => {
                  playCorrectSound();
                  setSuperModalOpen(false);
                  showToast("Super Duolingo preview activated!", "success");
                }}
              >
                START MY FREE MONTH
              </TactileButton>
              <button
                type="button"
                onClick={() => setSuperModalOpen(false)}
                className="py-2 text-xs font-black uppercase tracking-wider text-[#AFAFAF] hover:text-white cursor-pointer"
              >
                NO THANKS
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
