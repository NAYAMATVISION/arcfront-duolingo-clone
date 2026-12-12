"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";
import { api } from "@/lib/api";
import type { GuidebookNotes, GuidebookPhrase } from "@/types/duolingo";
import { DuoOwl } from "@/components/ui/DuoMascot";

interface Props {
  skillId: number;
  unitTitle: string;
  unitColor: string;
  onClose: () => void;
}

function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = "fr-FR";
  utt.rate = 0.88;
  window.speechSynthesis.speak(utt);
}

/* ── Phrase card with per-word hover tooltips ─────────────────────────── */
function PhraseCard({ phrase }: { phrase: GuidebookPhrase }) {
  const hints = phrase.word_hints ?? {};

  // Tokenise the French sentence into words, preserving punctuation attached to tokens
  const tokens = phrase.fr.split(/(\s+)/);

  return (
    <div className="bg-[#131F24] border-2 border-[#37464F] rounded-2xl px-4 py-3">
      <div className="flex items-start gap-3">
        {/* Speaker button */}
        <button
          onClick={() => speak(phrase.fr)}
          className="shrink-0 w-9 h-9 rounded-full bg-[#1CB0F6] flex items-center justify-center hover:bg-[#33BBFF] transition-colors mt-0.5"
          title="Listen in French"
        >
          <Volume2 size={16} color="white" />
        </button>

        <div className="flex-1 min-w-0">
          {/* French sentence with dashed underlines + tooltips */}
          <p className="font-black text-white text-sm leading-relaxed flex flex-wrap gap-x-1 mb-1.5">
            {tokens.map((tok, i) => {
              if (/^\s+$/.test(tok)) return <span key={i}> </span>;
              // Strip trailing punctuation to look up hint
              const clean = tok.replace(/[.,!?']/g, "");
              const hint = hints[clean] ?? hints[tok] ?? null;
              if (hint) {
                return (
                  <span key={i} className="relative group cursor-help">
                    <span className="border-b-2 border-dashed border-[#49C0F8]/60 hover:border-[#49C0F8] transition-colors">
                      {tok}
                    </span>
                    {/* Tooltip */}
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 bg-[#49C0F8] text-white text-[10px] font-black rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg">
                      {hint}
                      <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#49C0F8]" />
                    </span>
                  </span>
                );
              }
              return <span key={i}>{tok}</span>;
            })}
          </p>
          {/* English translation */}
          <p className="text-xs font-semibold text-[#AFAFAF]">{phrase.en}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Explanation with et/ou highlighted ──────────────────────────────── */
function HighlightedExplanation({ text }: { text: string }) {
  const parts = text.split(/\b(et|ou)\b/g);
  return (
    <p className="text-xs text-[#AFAFAF] font-semibold mt-1 leading-relaxed">
      {parts.map((part, i) =>
        part === "et" || part === "ou"
          ? <span key={i} className="text-[#49C0F8] font-black">{part}</span>
          : part
      )}
    </p>
  );
}

/* ── Main GuidebookModal ─────────────────────────────────────────────── */
export function GuidebookModal({ skillId, unitTitle, unitColor, onClose }: Props) {
  const [notes, setNotes] = useState<GuidebookNotes | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getGuidebook(skillId)
      .then((res) => setNotes(res.notes as GuidebookNotes))
      .catch(() => setNotes(null))
      .finally(() => setLoading(false));
  }, [skillId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#131F24] border-2 border-[#37464F] rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── ← Back header ── */}
        <div className="flex items-center px-5 py-4 border-b border-[#37464F]">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-[#777777] hover:text-white font-bold text-sm transition-colors"
          >
            <ArrowLeft size={18} />
            Back
          </button>
        </div>

        {/* ── Hero row: Duo on platform + title ── */}
        <div className="flex items-center gap-5 px-6 pt-6 pb-5">
          {/* Duo on circular slate platform */}
          <div className="shrink-0 flex flex-col items-center gap-0">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#202F36", border: `3px solid ${unitColor}55` }}
            >
              <DuoOwl size={72} />
            </div>
          </div>
          <div>
            <p className="text-white font-black text-xl leading-tight">
              {unitTitle} Guidebook
            </p>
            <p className="text-[#777777] text-xs font-semibold mt-1 leading-snug max-w-[220px]">
              Explore grammar tips and key phrases for this unit
            </p>
          </div>
        </div>

        {/* ── Scrollable body ── */}
        <div className="overflow-y-auto flex-1 px-5 pb-6 flex flex-col gap-6">
          {loading && (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-4 border-[#58CC02] border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {!loading && notes && (
            <>
              {/* KEY PHRASES section */}
              {notes.key_phrases && notes.key_phrases.length > 0 && (
                <section>
                  <h3 className="text-[#49C0F8] font-extrabold text-xs tracking-wider uppercase mb-3">
                    Key Phrases
                  </h3>
                  <div className="flex flex-col gap-3">
                    {notes.key_phrases.map((phrase, i) => (
                      <PhraseCard key={i} phrase={phrase} />
                    ))}
                  </div>
                </section>
              )}

              {/* TIP card */}
              {notes.grammar_tip && (
                <section>
                  <div className="bg-[#202F36] border-2 border-[#37464F] rounded-2xl overflow-hidden">
                    {/* TIP eyebrow + title + explanation */}
                    <div className="px-5 pt-5 pb-4 border-b border-[#37464F]">
                      <p className="text-[#49C0F8] font-extrabold text-xs tracking-wider uppercase mb-2">
                        {/* eyebrow */}
                        TIP
                      </p>
                      <p className="text-white font-black text-base leading-tight mb-1">
                        {notes.grammar_tip.title}
                      </p>
                      <HighlightedExplanation text={notes.grammar_tip.explanation} />
                    </div>

                    {/* French | English table */}
                    <div className="overflow-hidden">
                      {/* Header row */}
                      <div className="grid grid-cols-2 px-5 py-2.5" style={{ backgroundColor: "#1B3A4B" }}>
                        <span className="text-xs font-black text-[#49C0F8] uppercase tracking-wide">French</span>
                        <span className="text-xs font-black text-[#49C0F8] uppercase tracking-wide">English</span>
                      </div>
                      {/* Data rows */}
                      {notes.grammar_tip.rows.map((row, i) => (
                        <div
                          key={i}
                          className={`grid grid-cols-2 px-5 py-3 ${i < notes.grammar_tip!.rows.length - 1 ? "border-b border-[#37464F]" : ""}`}
                        >
                          <span className="font-black text-white text-sm">{row.fr}</span>
                          <span className="font-semibold text-[#AFAFAF] text-sm">{row.en}</span>
                        </div>
                      ))}
                    </div>

                    {/* Example sentences */}
                    {notes.grammar_tip.examples && notes.grammar_tip.examples.length > 0 && (
                      <div className="px-5 pt-4 pb-5 border-t border-[#37464F] flex flex-col gap-2">
                        <p className="text-[#49C0F8] font-extrabold text-xs tracking-wider uppercase mb-1">
                          Examples
                        </p>
                        {notes.grammar_tip.examples.map((ex, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between gap-3 bg-[#131F24] border border-[#37464F] rounded-xl px-4 py-2.5"
                          >
                            <div>
                              <p className="font-black text-white text-sm">{ex.fr}</p>
                              <p className="text-xs text-[#AFAFAF] font-semibold mt-0.5">{ex.en}</p>
                            </div>
                            <button
                              onClick={() => speak(ex.fr)}
                              className="shrink-0 w-8 h-8 rounded-full bg-[#1CB0F6] flex items-center justify-center hover:bg-[#33BBFF] transition-colors"
                              title="Listen"
                            >
                              <Volume2 size={14} color="white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}
            </>
          )}

          {!loading && !notes && (
            <p className="text-center text-[#AFAFAF] font-bold py-8">
              No guidebook notes available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
