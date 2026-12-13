"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Check } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { api } from "@/lib/api";
import type { LeaderboardEntry } from "@/types/duolingo";
import { FrenchFlag, StreakFlame, BlueGem, RedHeart, TreasureChest } from "@/components/ui/DuolingoIcons";
import { TactileButton } from "@/components/ui/TactileButton";
import { HeartRefillModal } from "@/components/ui/HeartRefillModal";
import { DuoOwl } from "@/components/ui/DuoMascot";

/* ── Winged Emerald Shield ──────────────────────────────────────────── */
function EmeraldShield({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <path d="M10 18C10 18 4 15 3 10C5 11 8 12 10 14V18Z" fill="#46A302" />
      <path d="M26 18C26 18 32 15 33 10C31 11 28 12 26 14V18Z" fill="#46A302" />
      <path d="M18 3L7 8V17C7 23.08 11.9 28.72 18 30C24.1 28.72 29 23.08 29 17V8L18 3Z" fill="#58CC02" />
      <path d="M18 6L10 10V17C10 21.42 13.5 25.5 18 27C22.5 25.5 26 21.42 26 17V10L18 6Z" fill="white" opacity="0.15" />
      <text x="18" y="21" textAnchor="middle" fill="white" fontSize="11" fontWeight="900" fontFamily="sans-serif">E</text>
    </svg>
  );
}

/* ── Course Flag Dropdown ────────────────────────────────────────────── */
function CourseFlagDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { showToast } = useUser();

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 border-2 border-[#37464F] rounded-xl px-3 py-2 hover:bg-[#202F36] transition-colors"
      >
        <FrenchFlag size={20} />
        <ChevronDown size={13} className="text-[#AFAFAF]" />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-56 bg-[#202F36] border-2 border-[#37464F] rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* Triangle pointer */}
          <div className="absolute -top-[9px] left-4 w-4 h-4 bg-[#202F36] border-l-2 border-t-2 border-[#37464F] rotate-45" />

          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-black text-[#AFAFAF] uppercase tracking-widest mb-3">My Courses</p>
            {/* Active course */}
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#37464F]">
              <FrenchFlag size={22} />
              <span className="flex-1 font-extrabold text-sm text-[#49C0F8]">French</span>
              <Check size={16} className="text-[#49C0F8]" />
            </div>
          </div>

          <div className="border-t border-[#37464F] mx-4" />

          <button
            onClick={() => { showToast("More courses coming soon!", "info"); setOpen(false); }}
            className="w-full flex items-center gap-3 px-7 py-3 text-sm font-bold text-[#49C0F8] hover:bg-[#37464F] transition-colors"
          >
            + Add a new course
          </button>
        </div>
      )}
    </div>
  );
}

/* ── RightSidebar ───────────────────────────────────────────────────── */
export function RightSidebar() {
  const { user, heartModalOpen, setHeartModalOpen } = useUser();
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [currentRank, setCurrentRank] = useState<number | string>("—");

  useEffect(() => {
    api
      .getLeaderboard()
      .then((d) => {
        setLeaders(d.slice(0, 3));
        const me = d.find((e) => e.is_current_user);
        setCurrentRank(me ? me.rank : "—");
      })
      .catch(() => {});
  }, [user?.id, user?.total_xp]);

  const dailyPct = user ? Math.min(100, Math.round((user.daily_xp / user.daily_goal_xp) * 100)) : 0;

  const cardClass = "border-2 border-[#37464F] bg-[#202F36] rounded-2xl";

  return (
    <>
      {heartModalOpen && <HeartRefillModal />}

      <aside className="hidden xl:flex flex-col w-[368px] shrink-0 sticky top-0 h-screen pt-8 pb-4 px-4 gap-4 overflow-y-auto">

        {/* ── Stats Row ──────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <CourseFlagDropdown />

          <div className="flex items-center gap-1.5">
            <StreakFlame size={24} active={(user?.streak_count ?? 0) > 0} />
            <span className="font-black text-[#FF9600] text-sm">{user?.streak_count ?? 0}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <BlueGem size={24} />
            <span className="font-black text-[#49C0F8] text-sm">{user?.gems ?? 0}</span>
          </div>

          <button
            onClick={() => setHeartModalOpen(true)}
            className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
          >
            <RedHeart size={24} filled={(user?.hearts ?? 0) > 0} />
            <span className="font-black text-[#FF4B4B] text-sm">{user?.hearts ?? 0}</span>
          </button>
        </div>

        {/* ── Emerald League Card ─────────────────────────────────────── */}
        <div className={cardClass}>
          <div className="flex items-center gap-3 px-4 pt-4 pb-3">
            <EmeraldShield size={34} />
            <div>
              <p className="font-black text-white text-sm">Emerald League</p>
              <p className="text-xs text-[#AFAFAF] font-bold">You&apos;re ranked #{currentRank}</p>
            </div>
          </div>

          <div className="flex flex-col px-4 pb-3 gap-1">
            {leaders.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl ${entry.is_current_user ? "bg-[#37464F]" : ""}`}
              >
                <span className="w-5 text-center text-xs font-black text-[#AFAFAF]">{entry.rank}</span>
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0"
                  style={{ backgroundColor: entry.avatar_color }}
                >
                  {entry.display_name[0]}
                </div>
                <span className={`flex-1 text-sm font-bold truncate ${entry.is_current_user ? "text-[#49C0F8]" : "text-white"}`}>
                  {entry.display_name}{entry.is_current_user && " (You)"}
                </span>
                <span className="text-xs font-black text-[#FF9600]">{entry.weekly_xp} XP</span>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-[#37464F] px-4 py-3">
            <Link href="/leaderboard" className="text-xs font-black text-[#49C0F8] uppercase tracking-wide hover:underline">
              VIEW LEAGUE →
            </Link>
          </div>
        </div>

        {/* ── Daily Quests Card ───────────────────────────────────────── */}
        <div className={`${cardClass} p-4`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#37464F] flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M9 1L3 9H8L7 15L13 7H8L9 1Z" fill="#FFC800" />
                </svg>
              </div>
              <span className="font-black text-white text-sm">Daily Quests</span>
            </div>
            <Link href="/quests" className="text-xs font-black text-[#49C0F8] hover:underline">VIEW ALL</Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="text-sm font-bold text-white mb-2">Earn {user?.daily_goal_xp ?? 50} XP</p>
              <div className="relative h-5 bg-[#37464F] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${dailyPct}%`, background: "linear-gradient(90deg,#FFC800,#FFD633)" }}
                />
                {dailyPct > 8 && (
                  <div
                    className="absolute top-1 left-1 h-2 rounded-full opacity-40"
                    style={{ width: `calc(${dailyPct}% - 8px)`, background: "linear-gradient(90deg,white,transparent)" }}
                  />
                )}
              </div>
              <p className="text-xs text-[#AFAFAF] mt-1.5 font-bold">
                {user?.daily_xp ?? 0} / {user?.daily_goal_xp ?? 50} XP
              </p>
            </div>
            <TreasureChest size={44} />
          </div>
        </div>

        {/* ── Practice / Duo Promo Card ───────────────────────────────── */}
        <div className={`${cardClass} p-4 flex items-center gap-4`}>
          <div className="shrink-0"><DuoOwl size={52} /></div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-white text-sm leading-tight mb-1">
              {user && user.hearts < 5 ? "You're out of hearts!" : "Keep your streak alive!"}
            </p>
            <p className="text-xs text-[#AFAFAF] font-semibold mb-2">
              {user && user.hearts < 5 ? "Refill to keep learning." : "Practice every day."}
            </p>
            <TactileButton
              variant={user && user.hearts < 5 ? "red" : "green"}
              size="sm"
              fullWidth
              onClick={() => setHeartModalOpen(true)}
            >
              {user && user.hearts < 5 ? "REFILL HEARTS" : "PRACTICE NOW"}
            </TactileButton>
            <Link href="/welcome" className="block text-center text-[10px] font-bold text-[#37464F] hover:text-[#49C0F8] mt-2 transition-colors">
              Create a profile / Switch Learner
            </Link>
          </div>
        </div>

        {/* ── Footer links ────────────────────────────────────────────── */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 px-1 mt-auto">
          {["ABOUT","BLOG","STORE","EFFICACY","CAREERS","INVESTORS","TERMS","PRIVACY"].map((l) => (
            <span key={l} className="text-[10px] font-bold text-[#37464F] hover:text-[#AFAFAF] cursor-pointer transition-colors">
              {l}
            </span>
          ))}
        </div>
      </aside>
    </>
  );
}
