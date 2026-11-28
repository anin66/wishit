"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link2, Sparkles, X } from "lucide-react";
import { CATEGORY_META } from "@/lib/seed";
import { useWishIt } from "@/lib/store";
import type { WishCategory, WishPriority } from "@/types/wishit";

const EMOJI_CHOICES = ["🧸", "🎧", "🧋", "📸", "🍓", "🧥", "🕯️", "✈️", "🎮", "💐", "💍", "🍰"];
const COLOR_TAGS: Array<"lime" | "purple" | "pink" | "cyan"> = [
  "lime",
  "purple",
  "pink",
  "cyan",
];

export function AddWishModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { addWish, activeUser, partners } = useWishIt();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [price, setPrice] = useState("45");
  const [category, setCategory] = useState<WishCategory>("cozy");
  const [priority, setPriority] = useState<WishPriority>("really-want");
  const [emoji, setEmoji] = useState("🧸");
  const [link, setLink] = useState("");
  const [colorTag, setColorTag] = useState<"lime" | "purple" | "pink" | "cyan">("purple");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addWish({
      title: title.trim(),
      note: note.trim() || "Added with extra sparkles ✨",
      price: Math.max(1, Number(price) || 25),
      category,
      priority,
      emoji,
      link: link.trim() || undefined,
      colorTag,
    });
    setTitle("");
    setNote("");
    setPrice("45");
    setLink("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Drop a Wish"
            initial={{ y: "100%", scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: "100%", scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-[var(--bg-canvas)] text-[var(--ink)] rounded-t-[32px] sm:rounded-[32px] border-t-2 sm:border-2 border-[var(--border-strong)] shadow-2xl p-5 pb-8 sm:p-6 max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--accent-lime)] text-[#181920] text-[11px] font-extrabold uppercase tracking-wider">
                  New Wish for {partners[activeUser].name}
                </span>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold mt-1">
                  Drop a Wish ✨
                </h2>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full theme-surface sticker-btn flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Emoji Sticker Picker */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide theme-muted">
                  Pick a Sticker Icon
                </label>
                <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
                  {EMOJI_CHOICES.map((em) => (
                    <button
                      type="button"
                      key={em}
                      onClick={() => setEmoji(em)}
                      className={`w-11 h-11 rounded-2xl text-xl shrink-0 flex items-center justify-center transition-transform cursor-pointer border border-[var(--border-strong)] ${
                        emoji === em
                          ? "bg-[var(--accent-lime)] text-[#181920] scale-110 shadow-sm"
                          : "theme-surface"
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wish Title */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide theme-muted">
                  What do you want?
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Jellycat Plushie, Matcha Whisk Set..."
                  className="mt-1.5 w-full px-4 py-3 rounded-2xl theme-surface border border-[var(--border-strong)] font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
                />
              </div>

              {/* Price & Color Tag */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wide theme-muted">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="9999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1.5 w-full px-4 py-2.5 rounded-2xl theme-surface border border-[var(--border-strong)] font-bold text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wide theme-muted">
                    Card Vibe
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 h-[42px]">
                    {COLOR_TAGS.map((c) => {
                      const hex =
                        c === "lime"
                          ? "#DCF878"
                          : c === "purple"
                            ? "#CEB2FF"
                            : c === "pink"
                              ? "#FFA1B8"
                              : "#9CECEB";
                      return (
                        <button
                          type="button"
                          key={c}
                          onClick={() => setColorTag(c)}
                          style={{ backgroundColor: hex }}
                          className={`w-8 h-8 rounded-full border border-[var(--border-strong)] cursor-pointer transition-transform ${
                            colorTag === c
                              ? "scale-115 ring-2 ring-[var(--accent-purple)] ring-offset-2"
                              : "opacity-75"
                          }`}
                          aria-label={c}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Category Chips */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide theme-muted">
                  Category
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {(Object.keys(CATEGORY_META) as WishCategory[]).map((cat) => {
                    const meta = CATEGORY_META[cat];
                    const active = category === cat;
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--border-strong)] cursor-pointer transition-all ${
                          active
                            ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
                            : "theme-surface"
                        }`}
                      >
                        {meta.emoji} {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide theme-muted">
                  How badly do you want it?
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "dream", label: "🔥 Dream!" },
                      { id: "really-want", label: "💛 Need" },
                      { id: "cute-extra", label: "✨ Cute" },
                    ] as const
                  ).map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => setPriority(p.id)}
                      className={`py-2 rounded-2xl text-xs font-extrabold border border-[var(--border-strong)] cursor-pointer ${
                        priority === p.id
                          ? "bg-[var(--accent-purple)] text-[#181920]"
                          : "theme-surface theme-muted"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note & Link */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wide theme-muted">
                  Cute Note for Partner
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Color preference, size, or why it's cute..."
                  className="mt-1.5 w-full px-4 py-2.5 rounded-2xl theme-surface border border-[var(--border-strong)] font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
                />
              </div>

              <div className="relative">
                <Link2 className="w-4 h-4 absolute left-3.5 top-3.5 opacity-45" />
                <input
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="Optional shop link (https://...)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl theme-surface border border-[var(--border-strong)] font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[var(--accent-lime)] text-[#181920] font-extrabold text-base sticker-btn flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-5 h-5" />
                Post Wish to Our Board
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
