import { AppShell } from "@/components/layout/AppShell";
import { Zap } from "lucide-react";

export default function QuestsPage() {
  return (
    <AppShell>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Zap size={32} className="text-[#FFC800]" />
          <h1 className="text-2xl font-black text-[#3C3C3C]">Daily Quests</h1>
        </div>
        <div className="border-2 border-[#E5E5E5] rounded-2xl p-8 text-center">
          <p className="text-[#AFAFAF] font-bold">Quests coming soon!</p>
        </div>
      </div>
    </AppShell>
  );
}
