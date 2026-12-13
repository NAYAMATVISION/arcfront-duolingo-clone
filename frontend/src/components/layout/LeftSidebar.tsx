"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, LogOut } from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";

/* ── Illustrated SVG Nav Icons ──────────────────────────────────────── */
function IconLearn() {
  return (
    <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
      <path d="M14 3L26 13H2L14 3Z" fill="#FF4B4B" />
      <path d="M14 3L26 13H14V3Z" fill="#EA2B2B" />
      <rect x="4" y="13" width="20" height="12" rx="1" fill="#FFC800" />
      <rect x="11" y="18" width="6" height="7" rx="1" fill="#49C0F8" />
      <rect x="5" y="15" width="5" height="4" rx="1" fill="#DDF4FF" />
      <rect x="18" y="15" width="5" height="4" rx="1" fill="#DDF4FF" />
      <rect x="19" y="7" width="3" height="5" rx="1" fill="#CE82FF" />
    </svg>
  );
}
function IconLeaderboard() {
  return (
    <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
      <path d="M8 5H20V17C20 20.31 17.31 23 14 23C10.69 23 8 20.31 8 17V5Z" fill="#FFC800" />
      <path d="M10 6H13V16C13 17.1 12.1 18 11 18C10.45 18 10 17.55 10 17V6Z" fill="#FFE066" opacity="0.6" />
      <path d="M8 8H5C5 11 6.5 13 8 13V8Z" fill="#E5A500" />
      <path d="M20 8H23C23 11 21.5 13 20 13V8Z" fill="#E5A500" />
      <rect x="12" y="23" width="4" height="2" rx="1" fill="#E5A500" />
      <rect x="9" y="25" width="10" height="2" rx="1" fill="#E5A500" />
      <circle cx="22" cy="6" r="1.2" fill="#FFC800" />
      <circle cx="6" cy="5" r="1" fill="#FFE066" />
    </svg>
  );
}
function IconQuests() {
  return (
    <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
      <rect x="4" y="14" width="20" height="11" rx="3" fill="#C8860A" />
      <rect x="4" y="8" width="20" height="8" rx="3" fill="#E5A500" />
      <path d="M4 13Q14 9 24 13" fill="#FFC800" />
      <rect x="4" y="13" width="20" height="2.5" fill="#8B5E0A" />
      <rect x="11.5" y="16" width="5" height="4" rx="1.5" fill="#FFC800" />
      <path d="M12.5 16V14.5C12.5 13.12 15.5 13.12 15.5 14.5V16" stroke="#E5A500" strokeWidth="1.5" fill="none" />
      <circle cx="9" cy="11" r="1.5" fill="#CE82FF" />
      <circle cx="14" cy="10" r="1.5" fill="#FF4B4B" />
      <circle cx="19" cy="11" r="1.5" fill="#49C0F8" />
    </svg>
  );
}
function IconShop() {
  return (
    <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="12" width="22" height="14" rx="2" fill="#DDF4FF" />
      <path d="M3 12H25V16H3Z" fill="#FF4B4B" />
      <rect x="6" y="12" width="3" height="4" fill="white" />
      <rect x="12.5" y="12" width="3" height="4" fill="white" />
      <rect x="19" y="12" width="3" height="4" fill="white" />
      <path d="M3 16Q5.5 19 8 16Q10.5 19 13 16Q15.5 19 18 16Q20.5 19 23 16Q24.5 19 25 16" stroke="#FF4B4B" strokeWidth="1.5" fill="none" />
      <rect x="11" y="19" width="6" height="7" rx="1" fill="#49C0F8" />
      <rect x="5" y="8" width="18" height="5" rx="2" fill="#FFC800" />
      <rect x="7" y="9.5" width="14" height="2" rx="1" fill="#E5A500" />
    </svg>
  );
}
function IconProfile({ initial = "N" }: { initial?: string }) {
  return (
    <div className="relative inline-flex">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        {/* Dashed border ring */}
        <circle cx="16" cy="16" r="14" fill="#CE82FF" stroke="#A568CC" strokeWidth="2" strokeDasharray="4 2" />
        {/* Initial */}
        <text x="16" y="21" textAnchor="middle" fill="white" fontSize="14" fontWeight="900" fontFamily="sans-serif">
          {initial}
        </text>
      </svg>
      {/* Red notification dot */}
      <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-[#FF4B4B] border-2 border-[#131F24]" />
    </div>
  );
}
function IconMore() {
  return (
    <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="12" fill="#CE82FF" />
      <circle cx="8" cy="14" r="2" fill="white" />
      <circle cx="14" cy="14" r="2" fill="white" />
      <circle cx="20" cy="14" r="2" fill="white" />
    </svg>
  );
}

// NAV_ITEMS built inside component so IconProfile can receive dynamic initial
const STATIC_NAV = [
  { label: "LEARN",        href: "/",            icon: <IconLearn /> },
  { label: "LEADERBOARDS", href: "/leaderboard", icon: <IconLeaderboard /> },
  { label: "QUESTS",       href: "/quests",      icon: <IconQuests /> },
  { label: "SHOP",         href: "/shop",        icon: <IconShop /> },
];

export function LeftSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast, refreshUser, isDark, toggleTheme, displayName, logout } = useUser();
  const [moreOpen, setMoreOpen] = useState(false);
  const [advancing, setAdvancing] = useState(false);

  const NAV_ITEMS = [
    ...STATIC_NAV,
    { label: "PROFILE", href: "/profile", icon: <IconProfile initial={displayName?.[0]?.toUpperCase() ?? "N"} /> },
  ];

  async function handleAdvanceDay() {
    setAdvancing(true);
    try {
      const res = await api.advanceDay();
      await refreshUser();
      showToast(`Day advanced → ${res.last_active_date}`, "info");
    } catch {
      showToast("Failed to advance day", "error");
    } finally {
      setAdvancing(false);
      setMoreOpen(false);
    }
  }

  const activeClass = "bg-[#202F36] border-2 border-[#3F85A7] text-[#49C0F8] rounded-xl";
  const inactiveClass = "border-2 border-transparent hover:bg-[#202F36] text-[#AFAFAF] rounded-xl";

  return (
    <>
      {/* Desktop sidebar — fixed flush to left edge */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 pt-8 pb-6 px-4 border-r-2 border-[#37464F] z-30 bg-[var(--canvas)]">
        <Link href="/" className="text-[32px] font-black tracking-tight text-[#58CC02] mb-8 pl-2 select-none">
          duolingo
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-4 py-3 font-extrabold text-sm transition-colors ${active ? activeClass : inactiveClass}`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}

          {/* MORE */}
          <div className="relative">
            <button
              onClick={() => setMoreOpen((o) => !o)}
              className={`w-full flex items-center gap-4 px-4 py-3 font-extrabold text-sm transition-colors ${inactiveClass}`}
            >
              <IconMore />
              MORE
              <ChevronRight size={16} className={`ml-auto transition-transform ${moreOpen ? "rotate-90" : ""}`} />
            </button>

            {moreOpen && (
              <div className="absolute left-0 top-full mt-1 w-full bg-[#202F36] border-2 border-[#37464F] rounded-2xl shadow-2xl z-50 overflow-hidden">
                <button
                  onClick={handleAdvanceDay}
                  disabled={advancing}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-[#AFAFAF] hover:bg-[#37464F] transition-colors disabled:opacity-50"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="8" fill="#CE82FF" />
                    <path d="M9 5V9L12 11" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {advancing ? "Advancing…" : "Simulate Next Day (Test Streak)"}
                </button>
                <div className="border-t border-[#37464F]" />
                <button
                  onClick={() => { toggleTheme(); setMoreOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-[#AFAFAF] hover:bg-[#37464F] transition-colors"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="4" fill="#FFC800" />
                    <circle cx="9" cy="9" r="7" stroke="#FFC800" strokeWidth="1.5" fill="none" strokeDasharray="3 2" />
                  </svg>
                  Toggle {isDark ? "Light" : "Dark"} Theme
                </button>
                <div className="border-t border-[#37464F]" />
                <button
                  onClick={() => { router.push("/welcome"); setMoreOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-[#AFAFAF] hover:bg-[#37464F] transition-colors"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <rect x="2" y="2" width="14" height="14" rx="3" fill="#49C0F8" />
                    <path d="M6 9H12M9 6L12 9L9 12" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Landing Page Preview
                </button>
                <div className="border-t border-[#37464F]" />
                <button
                  onClick={() => { setMoreOpen(false); logout(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-extrabold text-[#FF4B4B] hover:bg-[#3A1A1A] transition-colors cursor-pointer"
                >
                  <LogOut size={18} />
                  LOG OUT
                </button>
              </div>
            )}
          </div>
        </nav>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#131F24] border-t-2 border-[#37464F] flex justify-around py-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold transition-opacity ${active ? "opacity-100" : "opacity-40"}`}
            >
              {item.icon}
              <span className={active ? "text-[#49C0F8]" : "text-[#AFAFAF]"}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
