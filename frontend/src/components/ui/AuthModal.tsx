"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { TactileButton } from "@/components/ui/TactileButton";
import { DuoOwl } from "@/components/ui/DuoMascot";
import { useUser } from "@/context/UserContext";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

interface Props {
  mode: "signup" | "login";
  onClose: () => void;
}

export function AuthModal({ mode, onClose }: Props) {
  const { setDisplayName, showToast } = useUser();
  const router = useRouter();
  const [name, setName]         = useState("");
  const [transitioning, setTransitioning] = useState(false);
  const [ready, setReady]       = useState(false);

  function startTransition(chosenName: string) {
    setDisplayName(chosenName);
    setTransitioning(true);
  }

  /* Called by LoadingScreen once minDuration has elapsed */
  function handleReady() {
    setReady(true);
    router.push("/");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { showToast("Please enter a name", "error"); return; }
    startTransition(trimmed);
  }

  if (transitioning) {
    return <LoadingScreen minDuration={1100} onReady={handleReady} />;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border-2 border-[#E5E5E5] shadow-2xl w-full max-w-sm p-6 animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-black text-[#3C3C3C]">
            {mode === "signup" ? "Create a profile" : "Welcome back!"}
          </h2>
          <button onClick={onClose} className="text-[#AFAFAF] hover:text-[#777777] transition-colors">
            <X size={22} />
          </button>
        </div>

        {/* Duo */}
        <div className="flex justify-center my-4">
          <div style={{ animation: "duo-breathe 3.5s ease-in-out infinite" }}>
            <DuoOwl size={80} />
          </div>
        </div>

        {/* Custom name form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-4">
          <label className="text-xs font-black text-[#777777] uppercase tracking-widest">
            Your display name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Nayamat"
            maxLength={24}
            className="w-full border-2 border-[#E5E5E5] rounded-xl px-4 py-3 text-sm font-bold text-[#3C3C3C] placeholder-[#AFAFAF] focus:outline-none focus:border-[#58CC02] transition-colors"
          />
          <TactileButton variant="green" size="md" fullWidth>
            {mode === "signup" ? "GET STARTED" : "LOG IN"}
          </TactileButton>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-[#E5E5E5]" />
          <span className="text-xs font-bold text-[#AFAFAF]">OR</span>
          <div className="flex-1 h-px bg-[#E5E5E5]" />
        </div>

        {/* Demo shortcut */}
        <TactileButton
          variant="white"
          size="md"
          fullWidth
          onClick={() => startTransition("Nayamat")}
        >
          Continue as Demo Learner (Nayamat)
        </TactileButton>

        <p className="text-[10px] text-[#AFAFAF] text-center mt-4 leading-relaxed">
          By continuing you agree to our Terms and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
