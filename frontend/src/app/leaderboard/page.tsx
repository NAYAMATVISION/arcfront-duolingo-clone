"use client";

import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Clock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { LeaderboardEntry } from "@/types/duolingo";

/* ── Winged Emerald League Shield SVG ────────────────────────────────── */
function WingedEmeraldShield({ size = 68 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none">
      {/* Left Wing */}
      <path d="M22 36 C12 33 6 24 5 17 C11 19 16 22 22 26 Z" fill="#46A302" />
      <path d="M22 42 C14 40 9 34 8 28 C13 30 17 32 22 35 Z" fill="#58CC02" />
      {/* Right Wing */}
      <path d="M50 36 C60 33 66 24 67 17 C61 19 56 22 50 26 Z" fill="#46A302" />
      <path d="M50 42 C58 40 63 34 64 28 C59 30 55 32 50 35 Z" fill="#58CC02" />
      {/* Outer Shield */}
      <path
        d="M36 8 L17 16 V34 C17 46.5 25.2 57.6 36 61 C46.8 57.6 55 46.5 55 34 V16 L36 8 Z"
        fill="#58CC02"
        stroke="#46A302"
        strokeWidth="2.5"
      />
      {/* Inner Facet */}
      <path
        d="M36 13 L22 19 V34 C22 43.2 28.2 51.6 36 54.5 C43.8 51.6 50 43.2 50 34 V19 L36 13 Z"
        fill="#89E219"
        opacity="0.28"
      />
      {/* Emerald Gem Center */}
      <polygon points="36,23 44,33 36,44 28,33" fill="#FFFFFF" opacity="0.9" />
      <polygon points="36,26 41,33 36,41 31,33" fill="#58CC02" />
    </svg>
  );
}

/* ── Top 3 Rank Medal Badge ──────────────────────────────────────────── */
function RankBadge({ rank }: { rank: number }) {
  if (rank === 1 || rank === 2 || rank === 3) {
    const palette =
      rank === 1
        ? { bg: "#FFC800", border: "#E5A500", text: "#131F24" }
        : rank === 2
        ? { bg: "#D0D7DE", border: "#9BA7B4", text: "#131F24" }
        : { bg: "#CD7F32", border: "#9E5E1E", text: "#FFFFFF" };

    return (
      <div
        className="w-8 h-8 rounded-full border-b-2 flex items-center justify-center font-black text-sm shrink-0 shadow"
        style={{
          backgroundColor: palette.bg,
          borderColor: palette.border,
          color: palette.text,
        }}
      >
        {rank}
      </div>
    );
  }

  return (
    <span className="w-8 text-center font-black text-sm text-[#AFAFAF] shrink-0 tabular-nums">
      {rank}
    </span>
  );
}

export default function LeaderboardPage() {
  const { displayName } = useUser();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getLeaderboard()
      .then(setEntries)
      .catch(() => setError("Could not load Emerald League standings."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="max-w-[620px] mx-auto flex flex-col gap-6">
        {/* ── League Header ──────────────────────────────────────────── */}
        <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
            <WingedEmeraldShield size={68} />
            <div>
              <h1 className="text-2xl font-black text-white">Emerald League</h1>
              <p className="text-sm font-bold text-[#AFAFAF] mt-0.5">
                Top 3 advance to the Diamond League
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-[#FFC800]/15 border-2 border-[#FFC800]/50 text-[#FFC800] px-3.5 py-1.5 rounded-xl font-black text-xs tracking-wider uppercase shrink-0">
            <Clock size={14} strokeWidth={2.8} />
            <span>2 DAYS LEFT</span>
          </div>
        </div>

        {/* ── Ranked Standings Table ─────────────────────────────────── */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-9 h-9 border-4 border-[#58CC02] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border-2 border-[#37464F] bg-[#202F36] p-8 text-center">
            <p className="text-[#FF4B4B] font-extrabold">{error}</p>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-[#37464F] bg-[#131F24] overflow-hidden">
            {entries.map((entry, idx) => {
              const showPromotionDivider = idx === 3;
              const showDemotionDivider =
                entries.length > 5 && idx === entries.length - 2;
              const nameToShow = entry.is_current_user
                ? displayName || entry.display_name
                : entry.display_name;

              return (
                <React.Fragment key={entry.id}>
                  {/* Green Promotion Zone Divider after Rank #3 */}
                  {showPromotionDivider && (
                    <div className="flex items-center justify-center gap-2 py-2.5 px-4 bg-[#1A2E1A] border-y-2 border-[#58CC02]/40 text-[#58CC02] font-black text-xs tracking-widest uppercase">
                      <ArrowUp size={14} strokeWidth={3} />
                      <span>PROMOTION ZONE ▲</span>
                    </div>
                  )}

                  {/* Red Demotion Zone Divider before bottom 2 rows */}
                  {showDemotionDivider && (
                    <div className="flex items-center justify-center gap-2 py-2.5 px-4 bg-[#2B191B] border-y-2 border-[#FF4B4B]/40 text-[#FF4B4B] font-black text-xs tracking-widest uppercase">
                      <ArrowDown size={14} strokeWidth={3} />
                      <span>DEMOTION ZONE ▼</span>
                    </div>
                  )}

                  <div
                    className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${
                      entry.is_current_user
                        ? "bg-[#202F36] border-y-2 border-[#3F85A7]"
                        : "hover:bg-[#202F36]/50 border-b border-[#37464F]/50 last:border-b-0"
                    }`}
                  >
                    <RankBadge rank={entry.rank} />

                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0 shadow-sm"
                      style={{ backgroundColor: entry.avatar_color }}
                    >
                      {nameToShow[0]?.toUpperCase() ?? "?"}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-extrabold text-sm sm:text-base truncate ${
                          entry.is_current_user ? "text-[#49C0F8]" : "text-white"
                        }`}
                      >
                        {nameToShow}
                        {entry.is_current_user && (
                          <span className="ml-2 text-xs font-black uppercase text-[#49C0F8]/80">
                            (You)
                          </span>
                        )}
                      </p>
                      <p className="text-xs font-bold text-[#777777] truncate">
                        @{entry.username}
                      </p>
                    </div>

                    <span
                      className={`font-black text-sm tabular-nums ${
                        entry.is_current_user ? "text-[#49C0F8]" : "text-[#AFAFAF]"
                      }`}
                    >
                      {entry.weekly_xp} XP
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
