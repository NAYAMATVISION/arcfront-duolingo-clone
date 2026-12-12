"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { TactileButton } from "@/components/ui/TactileButton";
import { RedHeart, BlueGem } from "@/components/ui/DuolingoIcons";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";

export function HeartRefillModal() {
  const { user, refreshUser, setHeartModalOpen, showToast } = useUser();
  const [loading, setLoading] = useState<"gems" | "practice" | null>(null);

  async function handleRefill(method: "gems" | "practice") {
    setLoading(method);
    try {
      await api.refillHearts(method);
      await refreshUser();
      showToast(method === "gems" ? "Hearts refilled! 💚" : "+1 Heart earned!", "success");
      setHeartModalOpen(false);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed";
      showToast(msg.includes("gems") ? "Not enough gems!" : "Failed to refill", "error");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[#202F36] border-2 border-[#37464F] rounded-3xl shadow-2xl w-full max-w-sm mx-4 p-6 animate-bounce-in">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-black text-white">Refill Hearts</h2>
          <button onClick={() => setHeartModalOpen(false)} className="text-[#AFAFAF] hover:text-white transition-colors">
            <X size={22} />
          </button>
        </div>

        {/* Hearts row */}
        <div className="flex justify-center gap-2 mb-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <RedHeart key={i} size={32} filled={i < (user?.hearts ?? 0)} />
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {/* Gems option */}
          <div className="border-2 border-[#37464F] rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="font-extrabold text-white text-sm">Full Refill</p>
              <p className="text-[#AFAFAF] text-xs">Restore all 5 hearts</p>
            </div>
            <div className="flex items-center gap-2">
              <BlueGem size={20} />
              <span className="font-black text-[#49C0F8]">350</span>
              <TactileButton
                variant={user && user.gems >= 350 ? "blue" : "disabled"}
                size="sm"
                disabled={!user || user.gems < 350 || loading !== null}
                onClick={() => handleRefill("gems")}
              >
                {loading === "gems" ? "…" : "USE"}
              </TactileButton>
            </div>
          </div>

          {/* Practice option */}
          <div className="border-2 border-[#37464F] rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="font-extrabold text-white text-sm">Practice</p>
              <p className="text-[#AFAFAF] text-xs">Earn +1 heart by practicing</p>
            </div>
            <TactileButton
              variant="green"
              size="sm"
              disabled={loading !== null}
              onClick={() => handleRefill("practice")}
            >
              {loading === "practice" ? "…" : "PRACTICE"}
            </TactileButton>
          </div>
        </div>
      </div>
    </div>
  );
}
