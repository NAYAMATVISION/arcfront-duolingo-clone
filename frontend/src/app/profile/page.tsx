"use client";

import React, { useEffect, useState } from "react";
import { Award, Calendar, LogOut, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { Achievement } from "@/types/duolingo";
import {
  FrenchFlag,
  LeagueShield,
  StreakFlame,
} from "@/components/ui/DuolingoIcons";
import { DuoAvatar } from "@/components/ui/DuoMascot";
import { TactileButton } from "@/components/ui/TactileButton";

/* ── Custom Vector Achievement Badges ────────────────────────────────── */
function AchievementBadge({
  iconName,
  unlocked,
}: {
  iconName: string | null;
  unlocked: boolean;
}) {
  const name = (iconName ?? "star").toLowerCase();
  const wrapperClass = `w-16 h-16 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 transition-all ${
    unlocked
      ? "bg-[#202F36] border-[#FFC800] shadow-md"
      : "bg-[#131F24] border-[#37464F] opacity-45 grayscale"
  }`;

  const renderSvg = () => {
    switch (name) {
      case "fire":
        return (
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <path
              d="M18 4 C18 4 9 13 9 21 A9 9 0 0 0 27 21 C27 16 23 11 23 11 C23 11 22 16 19 16 C19 13 18 4 18 4 Z"
              fill="#FF9600"
            />
            <path
              d="M18 16 C18 16 14 19.5 14 23 A4 4 0 0 0 22 23 C22 20 18 16 18 16 Z"
              fill="#FFC800"
            />
          </svg>
        );
      case "star":
        return (
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <path
              d="M18 4 L21.9 12.1 L30.8 13.4 L24.4 19.6 L25.9 28.5 L18 24.3 L10.1 28.5 L11.6 19.6 L5.2 13.4 L14.1 12.1 Z"
              fill="#FFC800"
              stroke="#E5A500"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "book":
        return (
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <rect x="6" y="7" width="24" height="22" rx="4" fill="#CE82FF" />
            <rect x="10" y="7" width="16" height="22" fill="#A568CC" opacity="0.35" />
            <path d="M18 7 V29" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="11" y="13" width="5" height="2.5" rx="1" fill="#FFFFFF" />
            <rect x="20" y="13" width="5" height="2.5" rx="1" fill="#FFFFFF" />
            <rect x="11" y="18" width="5" height="2.5" rx="1" fill="#FFFFFF" />
            <rect x="20" y="18" width="5" height="2.5" rx="1" fill="#FFFFFF" />
          </svg>
        );
      case "target":
        return (
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="13" fill="#FF4B4B" />
            <circle cx="18" cy="18" r="9" fill="#FFFFFF" />
            <circle cx="18" cy="18" r="5" fill="#FF4B4B" />
            <circle cx="18" cy="18" r="2" fill="#FFC800" />
          </svg>
        );
      case "trophy":
        return (
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <path d="M11 7 H25 V18 C25 21.9 21.9 25 18 25 C14.1 25 11 21.9 11 18 V7 Z" fill="#FFC800" />
            <path d="M11 10 H7 C7 14 9 16 11 16 V10 Z" fill="#E5A500" />
            <path d="M25 10 H29 C29 14 27 16 25 16 V10 Z" fill="#E5A500" />
            <rect x="15.5" y="25" width="5" height="3" fill="#E5A500" />
            <rect x="12" y="28" width="12" height="3" rx="1.5" fill="#E5A500" />
          </svg>
        );
      case "sunrise":
      default:
        return (
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="20" r="8" fill="#FFC800" />
            <path d="M18 6 V10 M8 11 L11 14 M28 11 L25 14 M5 20 H8 M28 20 H31" stroke="#FF9600" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="5" y="24" width="26" height="4" rx="2" fill="#49C0F8" />
          </svg>
        );
    }
  };

  return <div className={wrapperClass}>{renderSvg()}</div>;
}

export default function ProfilePage() {
  const { user, displayName, logout } = useUser();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [completedSkillsCount, setCompletedSkillsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getAchievements().catch(() => [] as Achievement[]),
      api.getPath().catch(() => null),
    ])
      .then(([achData, pathData]) => {
        setAchievements(achData);
        if (pathData) {
          const count = pathData.units.reduce(
            (acc, unit) =>
              acc + unit.skills.filter((s) => s.is_completed).length,
            0
          );
          setCompletedSkillsCount(count);
        }
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  const learnerName = displayName || user?.display_name || "Nayamat";
  const handle = `@${user?.username ?? "nayamat"}_fr`;
  const frenchScore = Math.max(
    1,
    Math.min(130, Math.floor((user?.total_xp ?? 340) / 340))
  );

  function getAchievementProgress(ach: Achievement): number {
    if (ach.is_unlocked) return ach.target_value;
    if (ach.category === "streak") return user?.streak_count ?? 0;
    if (ach.category === "skills") return completedSkillsCount;
    if (ach.code === "sharpshooter") return user?.daily_xp ?? 0;
    return user?.total_xp ?? 0;
  }

  return (
    <AppShell>
      <div className="max-w-[660px] mx-auto flex flex-col gap-7">
        {/* ── Profile Header Card ────────────────────────────────────── */}
        <section className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
          {/* Circular Avatar Banner with Duo Badge */}
          <div className="relative shrink-0">
            <div
              className="w-24 h-24 rounded-full border-4 border-[#37464F] flex items-center justify-center text-white text-4xl font-black shadow-lg"
              style={{ backgroundColor: user?.avatar_color ?? "#CE82FF" }}
            >
              {learnerName[0]?.toUpperCase() ?? "N"}
            </div>
            <div className="absolute -bottom-1 -right-1 rounded-full border-2 border-[#131F24] bg-[#131F24]">
              <DuoAvatar size={32} />
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <h1 className="text-2xl font-black text-white">{learnerName}</h1>
              <span className="inline-flex items-center gap-2 bg-[#131F24] border-2 border-[#37464F] rounded-xl px-3 py-1">
                <FrenchFlag size={18} />
                <span className="font-black text-sm text-white">
                  {frenchScore}
                </span>
                <span className="text-[11px] font-extrabold text-[#AFAFAF] uppercase">
                  French Score
                </span>
              </span>
            </div>

            <p className="text-sm font-bold text-[#49C0F8] mt-1">{handle}</p>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#AFAFAF] mt-2">
              <Calendar size={14} />
              <span>Joined December 2026</span>
            </div>
          </div>

          <TactileButton
            variant="red"
            size="sm"
            onClick={logout}
            className="shrink-0"
          >
            <span className="inline-flex items-center gap-1.5">
              <LogOut size={15} />
              LOG OUT
            </span>
          </TactileButton>
        </section>

        {/* ── Statistics 2x2 Grid ────────────────────────────────────── */}
        <section>
          <h2 className="text-xl font-black text-white mb-4">Statistics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="bg-[#131F24] border-2 border-[#37464F] rounded-2xl p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#FF9600]/15 flex items-center justify-center shrink-0">
                <StreakFlame size={26} active />
              </div>
              <div>
                <p className="text-xl font-black text-[#FF9600] tabular-nums">
                  {user?.streak_count ?? 0}
                </p>
                <p className="text-xs font-bold text-[#AFAFAF]">Day Streak</p>
              </div>
            </div>

            <div className="bg-[#131F24] border-2 border-[#37464F] rounded-2xl p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#FFC800]/15 flex items-center justify-center shrink-0">
                <Zap size={24} className="text-[#FFC800]" fill="#FFC800" />
              </div>
              <div>
                <p className="text-xl font-black text-[#FFC800] tabular-nums">
                  {user?.total_xp ?? 0}
                </p>
                <p className="text-xs font-bold text-[#AFAFAF]">Total XP</p>
              </div>
            </div>

            <div className="bg-[#131F24] border-2 border-[#37464F] rounded-2xl p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#58CC02]/15 flex items-center justify-center shrink-0">
                <LeagueShield size={26} color="#58CC02" />
              </div>
              <div>
                <p className="text-xl font-black text-[#58CC02]">Emerald</p>
                <p className="text-xs font-bold text-[#AFAFAF]">Current League</p>
              </div>
            </div>

            <div className="bg-[#131F24] border-2 border-[#37464F] rounded-2xl p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#49C0F8]/15 flex items-center justify-center shrink-0">
                <Award size={26} className="text-[#49C0F8]" />
              </div>
              <div>
                <p className="text-xl font-black text-[#49C0F8]">3</p>
                <p className="text-xs font-bold text-[#AFAFAF]">Top 3 Finishes</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Achievements List ──────────────────────────────────────── */}
        <section>
          <h2 className="text-xl font-black text-white mb-4">Achievements</h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-[#FFC800] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-[#37464F] bg-[#131F24] divide-y-2 divide-[#37464F] overflow-hidden">
              {achievements.map((ach) => {
                const rawProgress = getAchievementProgress(ach);
                const clampedProgress = Math.min(rawProgress, ach.target_value);
                const pct = Math.min(
                  100,
                  Math.round((clampedProgress / Math.max(1, ach.target_value)) * 100)
                );

                return (
                  <div
                    key={ach.id}
                    className={`p-5 flex items-center gap-4 transition-colors ${
                      ach.is_unlocked ? "bg-[#202F36]/75" : "bg-[#131F24]"
                    }`}
                  >
                    <AchievementBadge
                      iconName={ach.icon_name}
                      unlocked={ach.is_unlocked}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`font-black text-base truncate ${
                            ach.is_unlocked ? "text-white" : "text-[#AFAFAF]"
                          }`}
                        >
                          {ach.title}
                        </h3>
                        <span
                          className={`text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg shrink-0 ${
                            ach.is_unlocked
                              ? "bg-[#58CC02]/20 text-[#58CC02]"
                              : "bg-[#202F36] text-[#777777]"
                          }`}
                        >
                          {ach.is_unlocked ? "COMPLETE" : "LEVEL 1"}
                        </span>
                      </div>

                      {ach.description && (
                        <p className="text-xs font-bold text-[#AFAFAF] mt-0.5">
                          {ach.description}
                        </p>
                      )}

                      {/* Thick rounded #FFC800 progress bar */}
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex-1 h-3.5 bg-[#37464F] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#FFC800] rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          >
                            {pct > 8 && (
                              <div className="h-1 mx-1 mt-0.5 rounded-full bg-white/30" />
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-black text-[#AFAFAF] tabular-nums shrink-0">
                          {clampedProgress}/{ach.target_value}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
