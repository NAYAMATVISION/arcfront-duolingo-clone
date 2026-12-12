"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useUser } from "@/context/UserContext";
import { StreakFlame, BlueGem, RedHeart, GoldenCrown } from "@/components/ui/DuolingoIcons";
import { DuoOwl } from "@/components/ui/DuoMascot";

export default function ProfilePage() {
  const { user } = useUser();

  return (
    <AppShell>
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-black text-[#3C3C3C] mb-6">Profile</h1>

        {/* Avatar + name */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-black"
            style={{ backgroundColor: user?.avatar_color ?? "#58CC02" }}
          >
            {user?.display_name?.[0] ?? "?"}
          </div>
          <p className="text-xl font-black text-[#3C3C3C]">{user?.display_name}</p>
          <p className="text-sm text-[#777777] font-bold">@{user?.username}</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { icon: <StreakFlame size={24} active />, label: "Day Streak", value: user?.streak_count ?? 0, color: "#FF9600" },
            { icon: <GoldenCrown size={24} />, label: "Total XP", value: user?.total_xp ?? 0, color: "#FFC800" },
            { icon: <BlueGem size={24} />, label: "Gems", value: user?.gems ?? 0, color: "#1CB0F6" },
            { icon: <RedHeart size={24} />, label: "Hearts", value: user?.hearts ?? 0, color: "#FF4B4B" },
          ].map((stat) => (
            <div key={stat.label} className="border-2 border-[#E5E5E5] rounded-2xl p-4 flex items-center gap-3">
              {stat.icon}
              <div>
                <p className="text-xs font-bold text-[#777777]">{stat.label}</p>
                <p className="text-xl font-black" style={{ color: stat.color }}>{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center opacity-60">
          <DuoOwl size={80} />
        </div>
      </div>
    </AppShell>
  );
}
