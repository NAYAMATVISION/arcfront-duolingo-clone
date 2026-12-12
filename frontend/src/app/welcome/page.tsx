"use client";

import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AuthModal } from "@/components/ui/AuthModal";
import { TactileButton } from "@/components/ui/TactileButton";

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
const COURSES = [
  { flag: "🇬🇧", label: "ENGLISH" },
  { flag: "♟️",  label: "CHESS" },
  { flag: "🔢",  label: "MATH" },
  { flag: "🇪🇸", label: "SPANISH" },
  { flag: "🇫🇷", label: "FRENCH" },
  { flag: "🇩🇪", label: "GERMAN" },
  { flag: "🇮🇹", label: "ITALIAN" },
  { flag: "🇧🇷", label: "PORTUGUESE" },
  { flag: "🇰🇷", label: "KOREAN" },
  { flag: "🏛️",  label: "LATIN" },
  { flag: "🇳🇴", label: "NORWEGIAN (BOKMÅL)" },
  { flag: "🪶",  label: "NAVAJO" },
  { flag: "🇵🇱", label: "POLISH" },
  { flag: "🇷🇴", label: "ROMANIAN" },
  { flag: "🇷🇺", label: "RUSSIAN" },
];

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
  const [modal, setModal] = useState<"signup" | "login" | null>(null);
  const [siteLang, setSiteLang] = useState("en");
  const [langOpen, setLangOpen] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  const selectedLang = SITE_LANGS.find((l) => l.code === siteLang) ?? SITE_LANGS[5];

  function scrollCarousel(dir: "left" | "right") {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir === "right" ? 220 : -220, behavior: "smooth" });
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
                  className="shrink-0 flex items-center gap-2 border-2 border-[#E5E5E5] rounded-xl px-4 py-2.5 text-xs font-black text-[#4B4B4B] hover:border-[#58CC02] hover:text-[#58CC02] transition-colors whitespace-nowrap"
                >
                  <span className="text-base">{course.flag}</span>
                  {course.label}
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
