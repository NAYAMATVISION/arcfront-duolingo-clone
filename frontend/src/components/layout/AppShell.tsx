"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { LeftSidebar } from "./LeftSidebar";
import { RightSidebar } from "./RightSidebar";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import {
  BlueGem,
  FrenchFlag,
  RedHeart,
  StreakFlame,
} from "@/components/ui/DuolingoIcons";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, activeUserId, loading, refreshUser, setHeartModalOpen } = useUser();
  const isLessonRoute = pathname?.startsWith("/lesson");

  useEffect(() => {
    if (loading) return;
    if (activeUserId === null) {
      if (pathname !== "/welcome") {
        router.replace("/welcome");
      }
      return;
    }
    if (!user) {
      void refreshUser();
    }
  }, [loading, activeUserId, user, pathname, router, refreshUser]);

  if (isLessonRoute) {
    return <>{children}</>;
  }

  if (loading || activeUserId === null) {
    return <LoadingScreen minDuration={0} />;
  }

  return (
    <div className="min-h-screen lg:pl-[256px]">
      <LeftSidebar />

      {/* Mobile & Tablet Top Stats Bar (hidden on xl+ where RightSidebar is visible) */}
      <header className="flex xl:hidden items-center justify-between px-4 py-3 bg-[#131F24] border-b-2 border-[#37464F] sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <FrenchFlag size={24} />
          <span className="font-black text-sm text-white">French</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <StreakFlame size={22} active={(user?.streak_count ?? 0) > 0} />
            <span className="font-black text-sm text-[#FF9600] tabular-nums">
              {user?.streak_count ?? 0}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <BlueGem size={22} />
            <span className="font-black text-sm text-[#49C0F8] tabular-nums">
              {user?.gems ?? 0}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setHeartModalOpen(true)}
            aria-label="Refill Hearts"
            className="flex items-center gap-1 hover:opacity-80 transition-opacity"
          >
            <RedHeart size={22} filled={(user?.hearts ?? 0) > 0} />
            <span className="font-black text-sm text-[#FF4B4B] tabular-nums">
              {user?.hearts ?? 0}
            </span>
          </button>
        </div>
      </header>

      <div className="flex">
        <main className="flex-1 min-w-0 px-4 py-8 pb-24 lg:pb-8">
          {children}
        </main>
        <RightSidebar />
      </div>
    </div>
  );
}
