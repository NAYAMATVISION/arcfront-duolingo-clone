"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Lock, Star, Headphones, Trophy, ArrowUp } from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { CoursePath, Skill, Unit } from "@/types/duolingo";
import { TactileButton } from "@/components/ui/TactileButton";
import { GuidebookModal } from "@/components/ui/GuidebookModal";
import { PathDuo, PathCharacter, DuoOwl } from "@/components/ui/DuoMascot";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

/* ── Icon rotation per skill index ──────────────────────────────────── */
const SKILL_ICONS = [
  <Star key="s" size={36} color="white" strokeWidth={2.5} fill="white" />,
  <Headphones key="h" size={36} color="white" strokeWidth={2.5} />,
  <BookOpen key="b" size={36} color="white" strokeWidth={2.5} />,
  <Trophy key="t" size={36} color="white" strokeWidth={2.5} fill="white" />,
];

/* ── Sine-wave offsets ───────────────────────────────────────────────── */
const WAVE_X = [0, 48, 64, 48, 0, -48, -64, -48];

/* ── SVG Progress Ring ───────────────────────────────────────────────── */
function ProgressRing({ completed, total, color }: { completed: number; total: number; color: string }) {
  const r = 43;
  const circ = 2 * Math.PI * r;
  const dash = total > 0 ? (completed / total) * circ : 0;
  return (
    <svg width="104" height="104" viewBox="0 0 104 104" className="absolute -inset-4 pointer-events-none">
      <circle cx="52" cy="52" r={r} fill="none" stroke="#37464F" strokeWidth="5" />
      <circle cx="52" cy="52" r={r} fill="none" stroke={color} strokeWidth="5"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 52 52)" />
    </svg>
  );
}

/* ── Skill Popover ───────────────────────────────────────────────────── */
function SkillPopover({ skill, unitColor, onClose }: { skill: Skill; unitColor: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function h(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [onClose]);

  return (
    <div ref={ref} className="absolute top-[calc(100%+12px)] left-1/2 -translate-x-1/2 z-50 w-52 animate-bounce-in">
      <div className="w-4 h-4 mx-auto -mb-[1px] rotate-45 border-l-2 border-t-2 border-[#37464F] bg-[#202F36]"
        style={{ marginLeft: "calc(50% - 8px)" }} />
      <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl shadow-2xl p-4 flex flex-col gap-3">
        <div>
          <p className="font-black text-white text-sm">{skill.title}</p>
          <p className="text-xs text-[#AFAFAF] font-bold mt-0.5">
            Lesson {skill.completed_lessons} of {skill.total_lessons}
          </p>
        </div>
        <Link href={`/lesson/${skill.skill_id}`} onClick={onClose}>
          <TactileButton variant={skill.status === "completed" ? "gold" : "green"} size="sm" fullWidth>
            {skill.status === "completed" ? `PRACTICE +5 XP` : `START +${skill.xp_reward} XP`}
          </TactileButton>
        </Link>
      </div>
    </div>
  );
}

/* ── 3D Circular Skill Node ──────────────────────────────────────────── */
function SkillNode({ skill, unitColor, index, isFirstLocked }: {
  skill: Skill; unitColor: string; index: number; isFirstLocked: boolean;
}) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const isActive    = skill.status === "active";
  const isCompleted = skill.status === "completed";
  const isLocked    = skill.status === "locked";

  const bgColor     = isCompleted ? "#FFC800" : isLocked ? "#37464F" : unitColor;
  const shadowColor = isCompleted ? "#E5A500" : isLocked ? "#2B383F" : `${unitColor}BB`;
  const xOffset     = WAVE_X[index % WAVE_X.length];

  return (
    <div
      className={`relative flex flex-col items-center ${popoverOpen ? "z-50" : "z-10"}`}
      style={{ transform: `translateX(${xOffset}px)` }}
    >
      {/* JUMP HERE tooltip for first locked node of a new unit */}
      {isFirstLocked && !isActive && (
        <div className="flex flex-col items-center mb-3">
          <div className="bg-[#202F36] border-2 border-[#37464F] text-[#AFAFAF] font-black text-xs px-3 py-1.5 rounded-xl">
            JUMP HERE?
          </div>
          <div className="w-3 h-3 bg-[#202F36] border-r-2 border-b-2 border-[#37464F] rotate-45 -mt-[7px]" />
        </div>
      )}

      {/* START bubble for active */}
      {isActive && (
        <div className="flex flex-col items-center mb-3">
          <div className="bg-[#202F36] border-2 border-[#37464F] text-[#58CC02] font-black text-sm px-4 py-2 rounded-xl shadow-lg animate-bounce">
            START
          </div>
          <div className="w-3 h-3 bg-[#202F36] border-r-2 border-b-2 border-[#37464F] rotate-45 -mt-[7px]" />
        </div>
      )}

      {/* Node */}
      <div className="relative flex items-center justify-center z-10">
        {isActive && <ProgressRing completed={skill.completed_lessons} total={skill.total_lessons} color={unitColor} />}

        <button
          onClick={() => !isLocked && setPopoverOpen((o) => !o)}
          disabled={isLocked}
          className="relative w-[72px] h-[66px] rounded-full flex items-center justify-center transition-transform active:translate-y-[6px] disabled:cursor-not-allowed select-none"
          style={{ backgroundColor: bgColor, boxShadow: `0 7px 0 ${shadowColor}` }}
        >
          {/* Gloss */}
          <div className="absolute top-2 left-3 w-8 h-4 rounded-full opacity-25"
            style={{ background: "radial-gradient(ellipse at 40% 30%, white 0%, transparent 80%)" }} />

          {isCompleted && (
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
              <path d="M6 15L12 21L24 9" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {isActive && SKILL_ICONS[index % SKILL_ICONS.length]}
          {isLocked && <Lock size={22} color="#AFAFAF" strokeWidth={2.5} />}
          {!isCompleted && !isActive && !isLocked && SKILL_ICONS[index % SKILL_ICONS.length]}
        </button>

        {popoverOpen && (
          <SkillPopover skill={skill} unitColor={unitColor} onClose={() => setPopoverOpen(false)} />
        )}
      </div>

      {/* Crown for completed */}
      {isCompleted && (
        <div className="mt-1 -mb-1">
          <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
            <path d="M1 14L3 6L7 10L11 2L15 10L19 6L21 14H1Z" fill="#FFC800" />
            <rect x="1" y="13" width="20" height="3" rx="1.5" fill="#E5A500" />
          </svg>
        </div>
      )}

      <p className={`text-xs font-extrabold text-center mt-4 max-w-[80px] leading-tight ${isLocked ? "text-[#37464F]" : "text-[#AFAFAF]"}`}>
        {skill.title}
      </p>
    </div>
  );
}

/* ── Unit Header ─────────────────────────────────────────────────────── */
function UnitHeader({ unit, sectionIndex, onGuidebook }: {
  unit: Unit; sectionIndex: number; onGuidebook: () => void;
}) {
  if (sectionIndex === 0) {
    return (
      <div
        className="sticky top-0 z-20 rounded-2xl px-5 py-4 mb-8 flex items-center justify-between border-b-4"
        style={{ backgroundColor: unit.color_hex, borderBottomColor: `${unit.color_hex}99` }}
      >
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest mb-1 opacity-70 text-white">
            SECTION 1, UNIT 1
          </p>
          <p className="text-white font-black text-xl leading-tight">{unit.description ?? unit.title}</p>
        </div>
        <button
          onClick={onGuidebook}
          className="flex items-center gap-2 border-2 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-colors hover:opacity-90"
          style={{ borderColor: "rgba(255,255,255,0.3)", backgroundColor: "rgba(255,255,255,0.15)" }}
        >
          <BookOpen size={15} /> GUIDEBOOK
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 my-10">
      <div className="flex-1 h-[2px] rounded-full" style={{ backgroundColor: unit.color_hex + "44" }} />
      <div
        className="flex items-center gap-2 px-4 py-2 rounded-2xl border-2"
        style={{ borderColor: unit.color_hex + "88", backgroundColor: unit.color_hex + "18" }}
      >
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: unit.color_hex }} />
        <p className="text-sm font-black" style={{ color: unit.color_hex }}>
          {unit.description ?? unit.title}
        </p>
        <button onClick={onGuidebook} className="text-xs font-extrabold underline ml-1" style={{ color: unit.color_hex }}>
          Guidebook
        </button>
      </div>
      <div className="flex-1 h-[2px] rounded-full" style={{ backgroundColor: unit.color_hex + "44" }} />
    </div>
  );
}

/* ── Mascots beside path — safe intra-column offsets ────────────────── */
function PathMascots({ unitIndex, unit }: { unitIndex: number; unit: Unit }) {
  const locked = unit.skills.every((s) => s.status === "locked");
  if (unitIndex === 0) {
    return (
      <>
        {/* Right side — stays within max-w-[600px] column */}
        <div className="absolute right-2 sm:right-6 top-[190px] z-10">
          <PathDuo size={125} />
        </div>
        {/* Left side */}
        <div className="absolute left-2 sm:left-6 top-[370px] z-10">
          <PathCharacter name="lily" locked={false} size={58} />
        </div>
      </>
    );
  }
  if (unitIndex === 1) {
    return (
      <div className="absolute right-2 sm:right-6 top-[50px] z-10">
        <PathCharacter name="zari" locked={locked} size={58} />
      </div>
    );
  }
  if (unitIndex === 2) {
    return (
      <div className="absolute left-2 sm:left-6 top-[50px] z-10">
        <PathCharacter name="vikram" locked={locked} size={58} />
      </div>
    );
  }
  return null;
}

/* ── Unit Section ────────────────────────────────────────────────────── */
function UnitSection({ unit, sectionIndex }: { unit: Unit; sectionIndex: number }) {
  const [guidebookOpen, setGuidebookOpen] = useState(false);
  const firstSkillId = unit.skills[0]?.skill_id ?? 1;

  // Find first locked skill that starts a new unit (for JUMP HERE)
  const firstLockedIdx = unit.skills.findIndex((s) => s.status === "locked");

  return (
    <section className="relative mb-4">
      {guidebookOpen && (
        <GuidebookModal
          skillId={firstSkillId}
          unitTitle={unit.description ?? unit.title}
          unitColor={unit.color_hex}
          onClose={() => setGuidebookOpen(false)}
        />
      )}

      <UnitHeader unit={unit} sectionIndex={sectionIndex} onGuidebook={() => setGuidebookOpen(true)} />

      <div className="relative flex flex-col items-center gap-10 py-4">
        <PathMascots unitIndex={sectionIndex} unit={unit} />
        {unit.skills.map((skill, idx) => (
          <SkillNode
            key={skill.skill_id}
            skill={skill}
            unitColor={unit.color_hex}
            index={idx}
            isFirstLocked={sectionIndex > 0 && idx === firstLockedIdx && firstLockedIdx === 0}
          />
        ))}
      </div>
    </section>
  );
}

/* ── LearnView ───────────────────────────────────────────────────────── */
export function LearnView() {
  const { activeUserId, loading: userLoading } = useUser();
  const [path, setPath] = useState<CoursePath | null>(null);
  const [loading, setLoading] = useState(true);
  const [minDone, setMinDone]   = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    if (userLoading || activeUserId === null) return;
    setLoading(true);
    api.getPath()
      .then(setPath)
      .catch(() => setError("Could not load course. Is the backend running on port 8001?"))
      .finally(() => setLoading(false));
  }, [userLoading, activeUserId]);

  useEffect(() => {
    function onScroll() { setShowScrollTop(window.scrollY > 400); }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (loading || !minDone) return <LoadingScreen minDuration={900} onReady={() => setMinDone(true)} />;

  if (error || !path) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <DuoOwl size={80} />
        <p className="text-[#FF4B4B] font-extrabold text-lg">⚠ Backend Offline</p>
        <p className="text-[#AFAFAF] text-sm text-center max-w-xs">{error}</p>
        <TactileButton variant="blue" onClick={() => window.location.reload()}>RETRY</TactileButton>
      </div>
    );
  }

  return (
    <div className="max-w-[600px] mx-auto px-2 relative">
      {path.units.map((unit, idx) => (
        <UnitSection key={unit.id} unit={unit} sectionIndex={idx} />
      ))}

      {/* Scroll to top */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-8 right-8 z-40 w-12 h-12 rounded-full bg-[#202F36] border-2 border-[#37464F] flex items-center justify-center text-[#AFAFAF] hover:text-white hover:border-[#49C0F8] transition-colors shadow-xl"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
}
