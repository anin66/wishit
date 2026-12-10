"use client";

import React, { useRef, useState } from "react";
import { ClipboardPaste, FileUp, Loader2, Sparkles, X } from "lucide-react";
import { parseSyllabusText } from "@/lib/syllabusParser";
import type { ExamModule } from "@/types/wishit";

export function SyllabusUploadControl({
  subjectName,
  onParsed,
  compact = false,
}: {
  subjectName: string;
  onParsed: (payload: {
    modules: ExamModule[];
    syllabusFileName?: string;
  }) => void;
  compact?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleFilePick = async (file?: File) => {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("subjectName", subjectName);
      const res = await fetch("/api/parse-syllabus", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as {
        modules?: ExamModule[];
        warning?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Could not parse syllabus file.");
      }
      if (!data.modules || data.modules.length === 0) {
        setError(
          data.warning ||
            "No topics detected automatically. Try pasting the syllabus text!"
        );
        setPasteOpen(true);
        return;
      }
      onParsed({
        modules: data.modules,
        syllabusFileName: file.name,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload syllabus."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasteSubmit = () => {
    setError(null);
    const modules = parseSyllabusText(pastedText, subjectName);
    if (modules.length === 0) {
      setError(
        "Paste modules & topics (e.g. 'Module 1: Limits, Continuity...')."
      );
      return;
    }
    onParsed({ modules, syllabusFileName: "Pasted Syllabus" });
    setPastedText("");
    setPasteOpen(false);
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx,.txt,.md,.csv,application/pdf,text/plain"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          void handleFilePick(f);
        }}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={loading}
          onClick={() => fileRef.current?.click()}
          className={`${
            compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
          } rounded-xl bg-[var(--accent-purple)] text-[#181920] border border-[var(--border-ink)] font-black flex items-center gap-1.5 cursor-pointer hover:brightness-95 transition-all disabled:opacity-60`}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FileUp className="w-3.5 h-3.5" />
          )}
          {loading ? "Extracting Modules..." : "Upload Syllabus (PDF/TXT)"}
        </button>

        <button
          type="button"
          onClick={() => setPasteOpen((v) => !v)}
          className={`${
            compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
          } rounded-xl theme-surface-soft border border-[var(--border-ink)] font-extrabold flex items-center gap-1 cursor-pointer`}
        >
          <ClipboardPaste className="w-3.5 h-3.5" />
          Paste Text
        </button>
      </div>

      {error && (
        <div className="text-[11px] font-bold text-[#E11D48] bg-[#FFE4EC] px-2.5 py-1.5 rounded-xl">
          {error}
        </div>
      )}

      {pasteOpen && (
        <div className="rounded-2xl theme-surface border border-[var(--border-strong)] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#9D7BFF]">
              Paste {subjectName} Syllabus
            </span>
            <button
              type="button"
              onClick={() => setPasteOpen(false)}
              className="theme-muted cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <textarea
            rows={4}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder={
              "Module 1: Introduction, Vector Spaces, Linear Maps\nModule 2: Eigenvalues, Diagonalization..."
            }
            className="w-full rounded-xl theme-surface-soft border border-[var(--border-ink)] p-2.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
          />
          <button
            type="button"
            onClick={handlePasteSubmit}
            className="px-3.5 py-1.5 rounded-xl bg-[var(--accent-lime)] text-[#181920] text-xs font-black border border-[var(--border-strong)] flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-Extract Topics
          </button>
        </div>
      )}
    </div>
  );
}
