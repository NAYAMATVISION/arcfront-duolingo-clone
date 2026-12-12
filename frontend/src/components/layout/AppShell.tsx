"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { LeftSidebar } from "./LeftSidebar";
import { RightSidebar } from "./RightSidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLessonRoute = pathname?.startsWith("/lesson");

  if (isLessonRoute) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen md:pl-[256px]">
      <LeftSidebar />
      <div className="flex">
        <main className="flex-1 min-w-0 px-4 py-8 pb-24 lg:pb-8">
          {children}
        </main>
        <RightSidebar />
      </div>
    </div>
  );
}
