"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AuthModal } from "@/components/ui/AuthModal";
import { TactileButton } from "@/components/ui/TactileButton";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { useUser } from "@/context/UserContext";
import { playLoadingJingle } from "@/lib/sounds";

/* ── Site-language data ──────────────────────────────────────────────── */
const SITE_LANGS = [
  { code: "ar", flag: "🇸🇦", label: "العربية" },
  { code: "bn", flag: "🇧🇩", label: "বাংলা" },
  { code: "cs", flag: "🇨🇿", label: "Čeština" },
  { code: "de", flag: "🇩🇪", label: "Deutsch" },
  { code: "el", flag: "🇬🇷", label: "Ελληνικά" },
  { code: "en", flag: "🇺🇸", label: "English" },
  { code: "es", flag: "🇪🇸", label: "Español" },
  { code: "fr", flag: "🇫🇷", label: "Français" },
  { code: "hi", flag: "🇮🇳", label: "हिन्दी" },
  { code: "it", flag: "🇮🇹", label: "Italiano" },
  { code: "ja", flag: "🇯🇵", label: "日本語" },
  { code: "ko", flag: "🇰🇷", label: "한국어" },
  { code: "pa", flag: "🇮🇳", label: "ਪੰਜਾਬੀ" },
  { code: "pt", flag: "🇧🇷", label: "Português" },
  { code: "ru", flag: "🇷🇺", label: "Русский" },
  { code: "uk", flag: "🇺🇦", label: "Українською" },
];

/* ── Course carousel data ────────────────────────────────────────────── */
type CourseCode =
  | "en"
  | "chess"
  | "math"
  | "es"
  | "fr"
  | "de"
  | "it"
  | "pt"
  | "ko"
  | "la"
  | "nb"
  | "nv"
  | "pl"
  | "ro"
  | "ru";

const COURSES: { code: CourseCode; label: string }[] = [
  { code: "en", label: "ENGLISH" },
  { code: "chess", label: "CHESS" },
  { code: "math", label: "MATH" },
  { code: "es", label: "SPANISH" },
  { code: "fr", label: "FRENCH" },
  { code: "de", label: "GERMAN" },
  { code: "it", label: "ITALIAN" },
  { code: "pt", label: "PORTUGUESE" },
  { code: "ko", label: "KOREAN" },
  { code: "la", label: "LATIN" },
  { code: "nb", label: "NORWEGIAN (BOKMÅL)" },
  { code: "nv", label: "NAVAJO" },
  { code: "pl", label: "POLISH" },
  { code: "ro", label: "ROMANIAN" },
  { code: "ru", label: "RUSSIAN" },
];

function LanguageFlagBadge({ code }: { code: CourseCode }) {
  const renderArt = () => {
    switch (code) {
      case "en":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#012169" />
            <path d="M0 0 L36 24 M36 0 L0 24" stroke="#FFFFFF" strokeWidth="4.5" />
            <path d="M0 0 L36 24 M36 0 L0 24" stroke="#C8102E" strokeWidth="2.2" />
            <path d="M18 0 V24 M0 12 H36" stroke="#FFFFFF" strokeWidth="6.5" />
            <path d="M18 0 V24 M0 12 H36" stroke="#C8102E" strokeWidth="3.8" />
          </svg>
        );
      case "chess":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#202F36" />
            <rect x="0" y="0" width="9" height="8" fill="#37464F" />
            <rect x="18" y="0" width="9" height="8" fill="#37464F" />
            <rect x="9" y="8" width="9" height="8" fill="#37464F" />
            <rect x="27" y="8" width="9" height="8" fill="#37464F" />
            <rect x="0" y="16" width="9" height="8" fill="#37464F" />
            <rect x="18" y="16" width="9" height="8" fill="#37464F" />
            <circle cx="18" cy="7.5" r="3" fill="#FFC800" />
            <path d="M14 19 L16 11 H20 L22 19 Z" fill="#FFC800" />
            <rect x="12.5" y="19" width="11" height="2.5" rx="1" fill="#E5A500" />
          </svg>
        );
      case "math":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#1CB0F6" />
            <rect x="3" y="3" width="13" height="8" rx="1.5" fill="#FFFFFF" fillOpacity="0.25" />
            <rect x="20" y="3" width="13" height="8" rx="1.5" fill="#FFFFFF" fillOpacity="0.25" />
            <path d="M9.5 4.8 V9.2 M7.3 7 H11.7" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M24 7 H29" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M7.5 15 L11.5 19 M11.5 15 L7.5 19" stroke="#FFC800" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M23.5 15.5 H29.5 M23.5 18.5 H29.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );
      case "es":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#AA151B" />
            <rect y="6" width="36" height="12" fill="#F1BF00" />
            <rect x="8" y="8.5" width="4" height="7" rx="1.5" fill="#AA151B" />
            <circle cx="10" cy="11.5" r="1.2" fill="#F1BF00" />
          </svg>
        );
      case "fr":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="12" height="24" x="0" fill="#002395" />
            <rect width="12" height="24" x="12" fill="#FFFFFF" />
            <rect width="12" height="24" x="24" fill="#ED2939" />
          </svg>
        );
      case "de":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="8" y="0" fill="#1A1A1A" />
            <rect width="36" height="8" y="8" fill="#DD0000" />
            <rect width="36" height="8" y="16" fill="#FFCE00" />
          </svg>
        );
      case "it":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="12" height="24" x="0" fill="#009246" />
            <rect width="12" height="24" x="12" fill="#FFFFFF" />
            <rect width="12" height="24" x="24" fill="#CE2B37" />
          </svg>
        );
      case "pt":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#009B3A" />
            <polygon points="18,3 32,12 18,21 4,12" fill="#FEDF00" />
            <circle cx="18" cy="12" r="4.8" fill="#002776" />
            <path d="M13.8 11.2 Q18 13.5 22.2 11.6" stroke="#FFFFFF" strokeWidth="1.1" fill="none" />
          </svg>
        );
      case "ko":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#FFFFFF" />
            <circle cx="18" cy="12" r="5" fill="#CD2E3A" />
            <path d="M13 12 A5 5 0 0 0 23 12 A2.5 2.5 0 0 1 18 12 A2.5 2.5 0 0 0 13 12 Z" fill="#0047A0" />
            <path d="M6 5 L9 8 M7 4 L10 7 M27 8 L30 5 M26 7 L29 4 M6 19 L9 16 M7 20 L10 17 M27 16 L30 19 M26 17 L29 20" stroke="#1A1A1A" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );
      case "la":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#7A1FA2" />
            <rect y="2" width="36" height="2.5" fill="#FFC800" />
            <rect y="19.5" width="36" height="2.5" fill="#FFC800" />
            <path d="M12 17 C10 13 11 8 15 6.5 M24 17 C26 13 25 8 21 6.5" stroke="#FFC800" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <rect x="16" y="8" width="4" height="9" rx="1" fill="#FFFFFF" />
          </svg>
        );
      case "nb":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#BA0C2F" />
            <rect x="9" y="0" width="6" height="24" fill="#FFFFFF" />
            <rect x="0" y="9" width="36" height="6" fill="#FFFFFF" />
            <rect x="10.5" y="0" width="3" height="24" fill="#00205B" />
            <rect x="0" y="10.5" width="36" height="3" fill="#00205B" />
          </svg>
        );
      case "nv":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="24" fill="#E8C58E" />
            <rect y="15" width="36" height="9" fill="#C86432" />
            <polygon points="8,15 14,7 22,7 28,15" fill="#8D4925" />
            <circle cx="18" cy="12" r="4.5" fill="#49C0F8" stroke="#FFFFFF" strokeWidth="1.2" />
            <polygon points="18,8.5 19.5,12 18,15.5 16.5,12" fill="#FFC800" />
          </svg>
        );
      case "pl":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="12" y="0" fill="#FFFFFF" />
            <rect width="36" height="12" y="12" fill="#DC143C" />
          </svg>
        );
      case "ro":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="12" height="24" x="0" fill="#002B7F" />
            <rect width="12" height="24" x="12" fill="#FCD116" />
            <rect width="12" height="24" x="24" fill="#CE1126" />
          </svg>
        );
      case "ru":
        return (
          <svg viewBox="0 0 36 24" className="w-full h-full">
            <rect width="36" height="8" y="0" fill="#FFFFFF" />
            <rect width="36" height="8" y="8" fill="#0039A6" />
            <rect width="36" height="8" y="16" fill="#D52B1E" />
          </svg>
        );
    }
  };

  return (
    <span className="w-9 h-6 rounded-md shadow-sm border border-[#E5E5E5] overflow-hidden inline-flex shrink-0">
      {renderArt()}
    </span>
  );
}

/* ── Duo Owl SVG (inline, no import needed) ──────────────────────────── */
function HeroDuo({ size = 140 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none"
      style={{ animation: "duo-breathe 3.5s ease-in-out infinite" }}>
      <ellipse cx="60" cy="74" rx="36" ry="34" fill="#58CC02" />
      <circle cx="60" cy="44" r="32" fill="#58CC02" />
      <ellipse cx="60" cy="78" rx="22" ry="20" fill="#89E219" />
      {/* Wings */}
      <ellipse cx="26" cy="72" rx="13" ry="21" fill="#46A302"
        transform="rotate(-15 26 72)"
        style={{ animation: "duo-wing-flap 2s ease-in-out infinite", transformOrigin: "26px 72px" }} />
      <ellipse cx="94" cy="72" rx="13" ry="21" fill="#46A302"
        transform="rotate(15 94 72)"
        style={{ animation: "duo-wing-flap 2s ease-in-out infinite reverse", transformOrigin: "94px 72px" }} />
      {/* Eyes */}
      <circle cx="46" cy="40" r="13" fill="white" />
      <circle cx="74" cy="40" r="13" fill="white" />
      <circle cx="46" cy="40" r="10" fill="#49C0F8" />
      <circle cx="74" cy="40" r="10" fill="#49C0F8" />
      <circle cx="48" cy="41" r="6" fill="#1A1A1A"
        style={{ animation: "duo-blink 3.5s ease-in-out infinite", transformOrigin: "48px 41px" }} />
      <circle cx="76" cy="41" r="6" fill="#1A1A1A"
        style={{ animation: "duo-blink 3.5s ease-in-out infinite", transformOrigin: "76px 41px" }} />
      <circle cx="50" cy="38" r="2.5" fill="white" />
      <circle cx="78" cy="38" r="2.5" fill="white" />
      {/* Beak */}
      <path d="M53 52 L60 63 L67 52 Q60 47 53 52Z" fill="#FF9600" />
      {/* Ear tufts */}
      <path d="M36 16 L43 31 L29 29Z" fill="#46A302" />
      <path d="M84 16 L91 29 L77 31Z" fill="#46A302" />
      {/* Feet */}
      <rect x="43" y="102" width="6" height="9" rx="3" fill="#FF9600" />
      <rect x="71" y="102" width="6" height="9" rx="3" fill="#FF9600" />
      <ellipse cx="46" cy="110" rx="10" ry="5" fill="#FF9600" />
      <ellipse cx="74" cy="110" rx="10" ry="5" fill="#FF9600" />
    </svg>
  );
}

/* ── Lily character ──────────────────────────────────────────────────── */
function LilyHero() {
  return (
    <svg width="80" height="96" viewBox="0 0 64 80" fill="none"
      style={{ animation: "float-slow 4s ease-in-out infinite", animationDelay: "0.4s" }}>
      <ellipse cx="32" cy="62" rx="18" ry="16" fill="#FF4B4B" />
      <circle cx="32" cy="34" r="20" fill="#FDDBB4" />
      <path d="M12 28C12 17 22 12 32 12C42 12 52 17 52 28C52 22 46 17 32 17C18 17 12 22 12 28Z" fill="#8B2020" />
      <circle cx="25" cy="33" r="4" fill="white" /><circle cx="39" cy="33" r="4" fill="white" />
      <circle cx="26" cy="34" r="2.2" fill="#1A1A1A" /><circle cx="40" cy="34" r="2.2" fill="#1A1A1A" />
      <circle cx="27" cy="32.5" r="1" fill="white" /><circle cx="41" cy="32.5" r="1" fill="white" />
      <path d="M26 41 Q32 46 38 41" stroke="#C0785A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="12" cy="60" rx="6" ry="12" fill="#FF4B4B" transform="rotate(15 12 60)"
        style={{ animation: "duo-wing-wave 2.5s ease-in-out infinite", transformOrigin: "12px 60px" }} />
      <ellipse cx="52" cy="60" rx="6" ry="12" fill="#FF4B4B" transform="rotate(-15 52 60)"
        style={{ animation: "duo-wing-wave 2.5s ease-in-out infinite reverse", transformOrigin: "52px 60px" }} />
    </svg>
  );
}

/* ── Zari character ──────────────────────────────────────────────────── */
function ZariHero() {
  return (
    <svg width="80" height="96" viewBox="0 0 64 80" fill="none"
      style={{ animation: "float-delayed 5s ease-in-out infinite", animationDelay: "0.8s" }}>
      <ellipse cx="32" cy="62" rx="18" ry="16" fill="#CE82FF" />
      <circle cx="32" cy="34" r="20" fill="#C68642" />
      <path d="M12 28C12 17 22 12 32 12C42 12 52 17 52 28C52 22 46 17 32 17C18 17 12 22 12 28Z" fill="#5A2D82" />
      <circle cx="25" cy="33" r="4" fill="white" /><circle cx="39" cy="33" r="4" fill="white" />
      <circle cx="26" cy="34" r="2.2" fill="#1A1A1A" /><circle cx="40" cy="34" r="2.2" fill="#1A1A1A" />
      <circle cx="27" cy="32.5" r="1" fill="white" /><circle cx="41" cy="32.5" r="1" fill="white" />
      <path d="M26 41 Q32 46 38 41" stroke="#8B5E3C" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="12" cy="60" rx="6" ry="12" fill="#CE82FF" transform="rotate(15 12 60)"
        style={{ animation: "duo-wing-wave 2.5s ease-in-out infinite 0.3s", transformOrigin: "12px 60px" }} />
      <ellipse cx="52" cy="60" rx="6" ry="12" fill="#CE82FF" transform="rotate(-15 52 60)"
        style={{ animation: "duo-wing-wave 2.5s ease-in-out infinite reverse 0.3s", transformOrigin: "52px 60px" }} />
    </svg>
  );
}

/* ── Junior character (small kid owl) ───────────────────────────────── */
function JuniorHero() {
  return (
    <svg width="52" height="52" viewBox="0 0 60 60" fill="none"
      style={{ animation: "gentle-tilt 3.5s ease-in-out infinite", animationDelay: "1.1s" }}>
      <ellipse cx="30" cy="38" rx="18" ry="16" fill="#FF9600" />
      <circle cx="30" cy="24" r="18" fill="#FF9600" />
      <ellipse cx="30" cy="40" rx="12" ry="11" fill="#FFB347" />
      <circle cx="22" cy="22" r="7" fill="white" /><circle cx="38" cy="22" r="7" fill="white" />
      <circle cx="22" cy="22" r="5" fill="#49C0F8" /><circle cx="38" cy="22" r="5" fill="#49C0F8" />
      <circle cx="23" cy="22" r="3" fill="#1A1A1A" /><circle cx="39" cy="22" r="3" fill="#1A1A1A" />
      <circle cx="24" cy="20.5" r="1.2" fill="white" /><circle cx="40" cy="20.5" r="1.2" fill="white" />
      <path d="M26 29 L30 34 L34 29 Q30 26 26 29Z" fill="#FF4B4B" />
      <path d="M18 8 L22 17 L14 15Z" fill="#E5A500" />
      <path d="M42 8 L46 15 L38 17Z" fill="#E5A500" />
    </svg>
  );
}

/* ── Oscar character (bear) ──────────────────────────────────────────── */
function OscarHero() {
  return (
    <svg width="56" height="56" viewBox="0 0 64 64" fill="none"
      style={{ animation: "float-slow 4.5s ease-in-out infinite", animationDelay: "0.6s" }}>
      <ellipse cx="32" cy="50" rx="18" ry="14" fill="#8B5E3C" />
      <circle cx="32" cy="28" r="20" fill="#A0714F" />
      <circle cx="20" cy="14" r="8" fill="#A0714F" />
      <circle cx="44" cy="14" r="8" fill="#A0714F" />
      <circle cx="20" cy="14" r="5" fill="#8B5E3C" />
      <circle cx="44" cy="14" r="5" fill="#8B5E3C" />
      <ellipse cx="32" cy="32" rx="12" ry="10" fill="#C49A6C" />
      <circle cx="25" cy="26" r="4" fill="white" /><circle cx="39" cy="26" r="4" fill="white" />
      <circle cx="25" cy="26" r="2.5" fill="#1A1A1A" /><circle cx="39" cy="26" r="2.5" fill="#1A1A1A" />
      <circle cx="26" cy="24.5" r="1" fill="white" /><circle cx="40" cy="24.5" r="1" fill="white" />
      <ellipse cx="32" cy="34" rx="5" ry="3.5" fill="#8B5E3C" />
      <path d="M28 38 Q32 42 36 38" stroke="#8B5E3C" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ── Smartphone with characters popping out ─────────────────────────── */
function SmartphoneHero() {
  return (
    <div className="relative" style={{ width: 110, height: 160 }}>
      {/* Phone body */}
      <svg width="110" height="160" viewBox="0 0 110 160" fill="none" className="absolute inset-0">
        <rect x="5" y="5" width="100" height="150" rx="16" fill="#1A1A2E" />
        <rect x="8" y="8" width="94" height="144" rx="14" fill="#16213E" />
        <rect x="12" y="12" width="86" height="136" rx="12" fill="#0F3460" />
        {/* Screen glow */}
        <rect x="12" y="12" width="86" height="136" rx="12" fill="#58CC02" opacity="0.15" />
        {/* Duo logo on screen */}
        <circle cx="55" cy="70" r="22" fill="#58CC02" opacity="0.9" />
        <circle cx="48" cy="66" r="5" fill="white" /><circle cx="62" cy="66" r="5" fill="white" />
        <circle cx="48" cy="66" r="3" fill="#49C0F8" /><circle cx="62" cy="66" r="3" fill="#49C0F8" />
        <circle cx="49" cy="66" r="1.8" fill="#1A1A1A" /><circle cx="63" cy="66" r="1.8" fill="#1A1A1A" />
        <path d="M50 74 L55 80 L60 74 Q55 71 50 74Z" fill="#FF9600" />
        {/* Home bar */}
        <rect x="40" y="148" width="30" height="3" rx="1.5" fill="#37464F" />
        {/* Notch */}
        <rect x="42" y="14" width="26" height="6" rx="3" fill="#1A1A2E" />
      </svg>
      {/* Floating coins */}
      <span className="absolute text-lg animate-coin-spin" style={{ top: 10, left: 75, animationDelay: "0s" }}>🪙</span>
      <span className="absolute text-base animate-coin-spin" style={{ top: 30, left: 88, animationDelay: "0.6s" }}>🪙</span>
      <span className="absolute text-sm animate-coin-spin" style={{ top: 55, left: 80, animationDelay: "1.2s" }}>🪙</span>
    </div>
  );
}

/* ── Site Language Popover ───────────────────────────────────────────── */
function SiteLangPopover({ selected, onSelect, onClose }: {
  selected: string;
  onSelect: (code: string) => void;
  onClose: () => void;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [onClose]);

  return (
    <div ref={ref} className="absolute right-0 top-[calc(100%+10px)] z-50 animate-bounce-in">
      {/* Triangle tail */}
      <div className="absolute right-6 -top-[9px] w-4 h-4 rotate-45 bg-white border-l-2 border-t-2 border-[#E5E5E5]" />
      <div className="bg-white border-2 border-[#E5E5E5] rounded-2xl shadow-xl overflow-hidden w-72">
        <div className="grid grid-cols-2 gap-0">
          {SITE_LANGS.map((lang) => (
            <button
              key={lang.code}
              onClick={() => { onSelect(lang.code); onClose(); }}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition-colors hover:bg-[#F7F7F7] ${
                selected === lang.code ? "text-[#58CC02] bg-[#F0FFF0]" : "text-[#4B4B4B]"
              }`}
            >
              <span>{lang.flag}</span>
              <span className="truncate">{lang.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Main WelcomePage ────────────────────────────────────────────────── */
export default function WelcomePage() {
  const router = useRouter();
  const { loginAsDemoLearner, showToast } = useUser();
  const [modal, setModal] = useState<"signup" | "login" | null>(null);
  const [siteLang, setSiteLang] = useState("en");
  const [langOpen, setLangOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoTransitioning, setDemoTransitioning] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  const selectedLang = SITE_LANGS.find((l) => l.code === siteLang) ?? SITE_LANGS[5];

  function scrollCarousel(dir: "left" | "right") {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir === "right" ? 220 : -220, behavior: "smooth" });
  }

  async function handleQuickDemo() {
    setDemoLoading(true);
    playLoadingJingle();
    try {
      await loginAsDemoLearner();
      setDemoTransitioning(true);
    } catch {
      showToast("Could not connect to backend. Is port 8001 running?", "error");
      setDemoLoading(false);
    }
  }

  if (demoTransitioning) {
    return <LoadingScreen minDuration={1000} onReady={() => router.push("/")} />;
  }

  return (
    <>
      {modal && <AuthModal mode={modal} onClose={() => setModal(null)} />}

      <div className="min-h-screen bg-white flex flex-col" style={{ fontFamily: "var(--font-nunito), sans-serif" }}>

        {/* ── Top Header ───────────────────────────────────────────── */}
        <header className="flex items-center justify-between px-6 sm:px-10 py-4 border-b-2 border-[#E5E5E5]">
          {/* Wordmark */}
          <div className="flex items-center gap-2">
            <svg width="34" height="34" viewBox="0 0 120 120" fill="none">
              <ellipse cx="60" cy="74" rx="36" ry="34" fill="#58CC02" />
              <circle cx="60" cy="44" r="32" fill="#58CC02" />
              <ellipse cx="60" cy="78" rx="22" ry="20" fill="#89E219" />
              <circle cx="46" cy="40" r="13" fill="white" /><circle cx="74" cy="40" r="13" fill="white" />
              <circle cx="46" cy="40" r="10" fill="#49C0F8" /><circle cx="74" cy="40" r="10" fill="#49C0F8" />
              <circle cx="48" cy="41" r="6" fill="#1A1A1A" /><circle cx="76" cy="41" r="6" fill="#1A1A1A" />
              <circle cx="50" cy="38" r="2.5" fill="white" /><circle cx="78" cy="38" r="2.5" fill="white" />
              <path d="M53 52 L60 63 L67 52 Q60 47 53 52Z" fill="#FF9600" />
              <path d="M36 16 L43 31 L29 29Z" fill="#46A302" />
              <path d="M84 16 L91 29 L77 31Z" fill="#46A302" />
            </svg>
            <span className="text-[26px] font-black tracking-tight text-[#58CC02]">duolingo</span>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            {/* Site language picker */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setLangOpen((o) => !o)}
                className="flex items-center gap-1.5 border-2 border-[#E5E5E5] rounded-xl px-3 py-2 text-xs font-extrabold text-[#4B4B4B] hover:bg-[#F7F7F7] transition-colors uppercase tracking-wide"
              >
                <span className="text-sm">{selectedLang.flag}</span>
                SITE LANGUAGE: {selectedLang.label}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={`transition-transform ${langOpen ? "rotate-180" : ""}`}>
                  <path d="M2 4L6 8L10 4" stroke="#777777" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {langOpen && (
                <SiteLangPopover
                  selected={siteLang}
                  onSelect={setSiteLang}
                  onClose={() => setLangOpen(false)}
                />
              )}
            </div>

            <button
              onClick={() => setModal("login")}
              className="border-2 border-[#84D8FF] text-[#1CB0F6] font-extrabold text-sm px-4 py-2 rounded-xl hover:bg-[#DDF4FF] transition-colors"
            >
              LOG IN
            </button>
          </div>
        </header>

        {/* ── Hero ─────────────────────────────────────────────────── */}
        <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 px-6 sm:px-12 py-10 lg:py-16 max-w-6xl mx-auto w-full">

          {/* Left — floating illustration */}
          <div className="relative flex items-end justify-center shrink-0" style={{ width: 340, height: 280 }}>
            {/* Smartphone — center-left */}
            <div className="absolute" style={{ left: 20, bottom: 10 }}>
              <SmartphoneHero />
            </div>
            {/* Duo — center */}
            <div className="absolute" style={{ left: 110, bottom: 20 }}>
              <HeroDuo size={148} />
            </div>
            {/* Lily — left */}
            <div className="absolute" style={{ left: 0, bottom: 80 }}>
              <LilyHero />
            </div>
            {/* Zari — right */}
            <div className="absolute" style={{ right: 0, bottom: 70 }}>
              <ZariHero />
            </div>
            {/* Junior — top-right of Duo */}
            <div className="absolute" style={{ right: 30, bottom: 180 }}>
              <JuniorHero />
            </div>
            {/* Oscar — top-left */}
            <div className="absolute" style={{ left: 30, bottom: 190 }}>
              <OscarHero />
            </div>
            {/* Floating sparkle stars */}
            <span className="absolute text-2xl animate-float-slow" style={{ right: 10, top: 20, animationDelay: "0.2s" }}>✨</span>
            <span className="absolute text-xl animate-float-delayed" style={{ left: 15, top: 40, animationDelay: "1s" }}>⭐</span>
            <span className="absolute text-lg animate-coin-spin" style={{ right: 55, top: 60, animationDelay: "1.5s" }}>🪙</span>
          </div>

          {/* Right — copy + CTAs */}
          <div className="flex flex-col items-center lg:items-start gap-6 max-w-sm w-full">
            <h1 className="text-[32px] font-extrabold text-[#4B4B4B] leading-tight text-center lg:text-left">
              The most fun way to learn languages, chess, and more!
            </h1>
            <p className="text-[#777777] font-semibold text-base text-center lg:text-left">
              Learning with Duolingo is free, fun, and scientifically proven to work.
            </p>

            <div className="flex flex-col gap-3 w-full">
              <TactileButton variant="green" size="lg" fullWidth onClick={() => setModal("signup")}>
                GET STARTED
              </TactileButton>
              <TactileButton variant="white" size="lg" fullWidth onClick={() => setModal("login")}>
                I ALREADY HAVE AN ACCOUNT
              </TactileButton>
              <button
                type="button"
                disabled={demoLoading}
                onClick={handleQuickDemo}
                className="mt-1 text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] hover:text-[#33BBFF] py-2 rounded-xl hover:bg-[#DDF4FF]/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                {demoLoading ? "LOADING DEMO…" : "Continue as Demo Learner (Nayamat)"}
              </button>
            </div>
          </div>
        </main>

        {/* ── Language Carousel ─────────────────────────────────────── */}
        <footer className="border-t-2 border-[#E5E5E5]">
          <div className="flex items-center gap-2 px-4 py-5">
            {/* Left arrow */}
            <button
              onClick={() => scrollCarousel("left")}
              className="shrink-0 w-9 h-9 rounded-full border-2 border-[#E5E5E5] flex items-center justify-center text-[#777777] hover:border-[#58CC02] hover:text-[#58CC02] transition-colors"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Scrollable track */}
            <div
              ref={carouselRef}
              className="flex-1 flex gap-2 overflow-x-auto scrollbar-hide"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {COURSES.map((course) => (
                <button
                  key={course.label}
                  onClick={() => setModal("signup")}
                  className="shrink-0 flex items-center gap-2.5 border-2 border-[#E5E5E5] rounded-xl px-4 py-2.5 text-xs font-black uppercase text-[#4B4B4B] hover:border-[#58CC02] hover:text-[#58CC02] transition-colors whitespace-nowrap"
                >
                  <LanguageFlagBadge code={course.code} />
                  <span>{course.label}</span>
                </button>
              ))}
            </div>

            {/* Right arrow */}
            <button
              onClick={() => scrollCarousel("right")}
              className="shrink-0 w-9 h-9 rounded-full border-2 border-[#E5E5E5] flex items-center justify-center text-[#777777] hover:border-[#58CC02] hover:text-[#58CC02] transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </footer>
      </div>
    </>
  );
}
