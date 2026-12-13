"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Clock, Target, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { BlueGem, TreasureChest } from "@/components/ui/DuolingoIcons";
import { DuoOwl } from "@/components/ui/DuoMascot";

export default function QuestsPage() {
  const { user } = useUser();
  const [completedLessons, setCompletedLessons] = useState(0);

  useEffect(() => {
    api
      .getPath()
      .then((path) => {
        const total = path.units.reduce(
          (unitAcc, unit) =>
            unitAcc +
            unit.skills.reduce((skillAcc, skill) => skillAcc + skill.completed_lessons, 0),
          0
        );
        setCompletedLessons(total);
      })
      .catch(() => {});
  }, []);

  const dailyXp = user?.daily_xp ?? 0;
  const dailyGoalXp = user?.daily_goal_xp ?? 50;
  const dailyXpClamped = Math.min(dailyXp, dailyGoalXp);
  const dailyXpPct = Math.min(100, Math.round((dailyXpClamped / Math.max(1, dailyGoalXp)) * 100));

  const monthlyTarget = 250;
  const monthlyXp = Math.min(monthlyTarget, user?.total_xp ? Math.min(monthlyTarget, 120 + dailyXp) : dailyXp);
  const monthlyPct = Math.min(100, Math.round((monthlyXp / monthlyTarget) * 100));

  const lessonDoneCount = completedLessons >= 1 ? 1 : 0;
  const highAccuracyCount = completedLessons >= 1 ? 1 : 0;

  return (
    <AppShell>
      <div className="max-w-[640px] mx-auto flex flex-col gap-7">
        {/* ── Monthly Challenge Banner (#CE82FF Beetle Purple) ───────── */}
        <section className="rounded-3xl bg-[#CE82FF] border-2 border-[#A568CC] border-b-4 p-6 text-white shadow-xl overflow-hidden relative">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-3">
                <Clock size={12} strokeWidth={3} />
                <span>DECEMBER CHALLENGE</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black leading-tight">
                December Quest — Earn 250 XP
              </h1>
              <p className="text-sm font-bold text-white/90 mt-1">
                Complete monthly XP milestones to unlock an exclusive badge.
              </p>

              {/* Overall Monthly Progress Bar */}
              <div className="mt-4 bg-[#131F24]/30 rounded-2xl p-3">
                <div className="flex items-center justify-between text-xs font-black mb-1.5">
                  <span>Monthly Progress</span>
                  <span className="tabular-nums">
                    {monthlyXp} / {monthlyTarget} XP
                  </span>
                </div>
                <div className="h-4 w-full bg-[#131F24]/40 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FFC800] rounded-full transition-all duration-700"
                    style={{ width: `${monthlyPct}%` }}
                  >
                    {monthlyPct > 6 && (
                      <div className="h-1.5 mx-1.5 mt-1 rounded-full bg-white/40" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <DuoOwl size={108} />
            </div>
          </div>
        </section>

        {/* ── Daily Quests Cards ─────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-white">Daily Quests</h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#FFC800]">
              <Clock size={14} />
              <span>8 HOURS LEFT</span>
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {/* Quest 1: Earn 50 XP */}
            <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFC800]/15 border-2 border-[#FFC800]/40 flex items-center justify-center shrink-0">
                <Zap size={26} className="text-[#FFC800]" fill="#FFC800" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-black text-base text-white">
                    Earn {dailyGoalXp} XP
                  </p>
                  {dailyXp >= dailyGoalXp && (
                    <span className="w-6 h-6 rounded-full bg-[#58CC02] flex items-center justify-center text-[#131F24]">
                      <Check size={15} strokeWidth={3.5} />
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-4 bg-[#37464F] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${dailyXpPct}%`,
                        backgroundColor: dailyXp >= dailyGoalXp ? "#58CC02" : "#FFC800",
                      }}
                    >
                      {dailyXpPct > 6 && (
                        <div className="h-1.5 mx-1.5 mt-1 rounded-full bg-white/30" />
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#AFAFAF] tabular-nums shrink-0">
                    {dailyXpClamped} / {dailyGoalXp}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <TreasureChest size={42} />
              </div>
            </div>

            {/* Quest 2: Complete 1 French Lesson */}
            <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-5 flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 ${
                  lessonDoneCount >= 1
                    ? "bg-[#58CC02]/20 border-[#58CC02]"
                    : "bg-[#131F24] border-[#37464F]"
                }`}
              >
                {lessonDoneCount >= 1 ? (
                  <Check size={26} className="text-[#58CC02]" strokeWidth={3.5} />
                ) : (
                  <Zap size={24} className="text-[#49C0F8]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-black text-base text-white">
                    Complete 1 French Lesson
                  </p>
                  {lessonDoneCount >= 1 ? (
                    <span className="text-xs font-black uppercase text-[#58CC02]">
                      COMPLETED
                    </span>
                  ) : (
                    <Link
                      href="/"
                      className="text-xs font-black uppercase text-[#49C0F8] hover:underline"
                    >
                      START →
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-4 bg-[#37464F] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#58CC02] rounded-full transition-all duration-700"
                      style={{ width: `${lessonDoneCount * 100}%` }}
                    >
                      {lessonDoneCount >= 1 && (
                        <div className="h-1.5 mx-1.5 mt-1 rounded-full bg-white/30" />
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#AFAFAF] tabular-nums shrink-0">
                    {lessonDoneCount} / 1
                  </span>
                </div>
              </div>

              <div className="w-10 h-10 rounded-full bg-[#131F24] border-2 border-[#37464F] flex items-center justify-center shrink-0">
                {lessonDoneCount >= 1 ? (
                  <Check size={20} className="text-[#58CC02]" strokeWidth={3.5} />
                ) : (
                  <span className="text-xs font-black text-[#777777]">0/1</span>
                )}
              </div>
            </div>

            {/* Quest 3: Score 80% or higher in a lesson */}
            <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#49C0F8]/15 border-2 border-[#49C0F8]/40 flex items-center justify-center shrink-0">
                <Target size={26} className="text-[#49C0F8]" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-black text-base text-white">
                    Score 80% or higher in a lesson
                  </p>
                  {highAccuracyCount >= 1 && (
                    <span className="w-6 h-6 rounded-full bg-[#58CC02] flex items-center justify-center text-[#131F24]">
                      <Check size={15} strokeWidth={3.5} />
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-4 bg-[#37464F] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#49C0F8] rounded-full transition-all duration-700"
                      style={{ width: `${highAccuracyCount * 100}%` }}
                    >
                      {highAccuracyCount >= 1 && (
                        <div className="h-1.5 mx-1.5 mt-1 rounded-full bg-white/30" />
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#AFAFAF] tabular-nums shrink-0">
                    {highAccuracyCount} / 1
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 bg-[#131F24] border-2 border-[#37464F] rounded-xl px-2.5 py-1.5 shrink-0">
                <BlueGem size={18} />
                <span className="text-xs font-black text-[#49C0F8]">+10</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
