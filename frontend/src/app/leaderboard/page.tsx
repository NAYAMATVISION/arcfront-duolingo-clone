"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { api } from "@/lib/api";
import type { LeaderboardEntry } from "@/types/duolingo";
import { LeagueShield } from "@/components/ui/DuolingoIcons";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getLeaderboard().then(setEntries).finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <LeagueShield size={32} color="#58CC02" />
          <div>
            <h1 className="text-2xl font-black text-[#3C3C3C]">Emerald League</h1>
            <p className="text-sm text-[#777777] font-bold">Top learners this week</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-[#58CC02] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-colors ${
                  entry.is_current_user
                    ? "border-[#84D8FF] bg-[#DDF4FF]"
                    : "border-[#E5E5E5] bg-white"
                }`}
              >
                <span className="w-6 text-center font-black text-[#AFAFAF] text-sm">
                  {entry.rank}
                </span>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm"
                  style={{ backgroundColor: entry.avatar_color }}
                >
                  {entry.display_name[0]}
                </div>
                <span
                  className={`flex-1 font-extrabold text-sm ${
                    entry.is_current_user ? "text-[#1CB0F6]" : "text-[#4B4B4B]"
                  }`}
                >
                  {entry.display_name}
                  {entry.is_current_user && " (You)"}
                </span>
                <span className="font-black text-[#FF9600] text-sm">
                  {entry.weekly_xp} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
