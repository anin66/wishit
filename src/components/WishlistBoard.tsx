"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  Gift,
  Lock,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CATEGORY_META } from "@/lib/seed";
import { useWishIt } from "@/lib/store";
import { MascotAvatar } from "./CartoonArt";
import type { WishCategory, WishItem } from "@/types/wishit";

type BoardScope = "partner" | "mine" | "granted";

export function WishlistBoard({
  onOpenAddWish,
  onSharedToChat,
}: {
  onOpenAddWish: () => void;
  onSharedToChat: () => void;
}) {
  const {
    activeUser,
    partnerUser,
    partners,
    wishes,
    claimWish,
    grantWish,
    deleteWish,
    sendMessage,
  } = useWishIt();

  const [scope, setScope] = useState<BoardScope>("partner");
  const [catFilter, setCatFilter] = useState<WishCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [justSharedId, setJustSharedId] = useState<string | null>(null);

  const me = partners[activeUser];
  const partner = partners[partnerUser];

  const filtered = useMemo(() => {
    return wishes.filter((w) => {
      if (scope === "partner") {
        if (w.createdBy !== partnerUser || w.status === "granted") return false;
      } else if (scope === "mine") {
        if (w.createdBy !== activeUser || w.status === "granted") return false;
      } else {
        if (w.status !== "granted") return false;
      }
      if (catFilter !== "all" && w.category !== catFilter) return false;
      if (
        query.trim() &&
        !w.title.toLowerCase().includes(query.toLowerCase()) &&
        !w.note.toLowerCase().includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [wishes, scope, activeUser, partnerUser, catFilter, query]);

  const handleShare = (wish: WishItem) => {
    sendMessage(`Look at this wish: ${wish.title} ${wish.emoji}`, {
      type: "wish-share",
      wishId: wish.id,
    });
    setJustSharedId(wish.id);
    setTimeout(() => setJustSharedId(null), 1500);
    onSharedToChat();
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Header + Add Button */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Wish Board ✨
          </h1>
          <p className="text-xs font-semibold text-[#121318]/65">
            {scope === "partner"
              ? `Spoil ${partner.name} with something cute`
              : scope === "mine"
                ? `Things ${me.name} is dreaming about`
                : "Gifts you two made happen together 💖"}
          </p>
        </div>
        <button
          onClick={onOpenAddWish}
          className="px-4 py-2.5 rounded-2xl bg-[#D8FF3E] text-[#121318] font-extrabold text-xs sm:text-sm sticker-btn flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Wish
        </button>
      </div>

      {/* Animated Scope Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#121318] sticker-card-dark">
        {(
          [
            { id: "partner", label: `${partner.name}'s` },
            { id: "mine", label: "My Wishes" },
            { id: "granted", label: "Granted 💖" },
          ] as const
        ).map((tab) => {
          const active = scope === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setScope(tab.id)}
              className={`relative py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                active ? "text-[#121318]" : "text-white/75 hover:text-white"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="wish-scope-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-[#D8FF3E]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Category Filters */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[#121318]/50" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plushies, matcha, tech..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border-2 border-[#121318] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#B97BFF]"
          />
        </div>

        <div className="flex sm:flex-wrap gap-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={() => setCatFilter("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#121318] shrink-0 cursor-pointer ${
              catFilter === "all"
                ? "bg-[#121318] text-[#D8FF3E]"
                : "bg-white text-[#121318]"
            }`}
          >
            All ✨
          </button>
          {(Object.keys(CATEGORY_META) as WishCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
            const active = catFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#121318] shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#B97BFF] text-[#121318] shadow-[0_2px_0_#121318]"
                    : "bg-white text-[#121318]"
                }`}
              >
                {meta.emoji} {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Wishes Grid */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-[28px] bg-white p-8 text-center sticker-card"
          >
            <div className="text-4xl mb-2">🪄</div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold">
              Nothing here yet!
            </h3>
            <p className="text-xs font-medium text-[#121318]/65 mt-1">
              Tap “New Wish” to drop something adorable on the board.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((wish, idx) => {
              const catMeta = CATEGORY_META[wish.category];
              const creator = partners[wish.createdBy];
              const isMine = wish.createdBy === activeUser;
              const isClaimedByMe =
                wish.status === "claimed" && wish.claimedBy === activeUser;

              const cardTint =
                wish.colorTag === "lime"
                  ? "bg-[#F4FFD1]"
                  : wish.colorTag === "purple"
                    ? "bg-[#F3E8FF]"
                    : wish.colorTag === "pink"
                      ? "bg-[#FFEAF0]"
                      : "bg-[#E4FCFE]";

              return (
                <motion.div
                  layout
                  key={wish.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.2) }}
                  className={`rounded-[26px] p-4 sticker-card flex flex-col justify-between relative overflow-hidden ${
                    wish.status === "granted" ? "bg-white" : cardTint
                  }`}
                >
                  {/* Granted Stamp Overlay Badge */}
                  {wish.status === "granted" && (
                    <div className="absolute top-3 right-3 rotate-6 px-3 py-1 rounded-xl bg-[#D8FF3E] border-2 border-[#121318] text-[11px] font-black uppercase shadow-[0_2px_0_#121318]">
                      ✅ Granted!
                    </div>
                  )}

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#121318] shadow-[0_2px_0_#121318] flex items-center justify-center text-2xl shrink-0">
                          {wish.emoji}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-black border border-[#121318]"
                              style={{
                                backgroundColor: catMeta.badgeBg,
                                color: catMeta.textColor,
                              }}
                            >
                              {catMeta.label}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-white border border-[#121318] text-[10px] font-extrabold">
                              {wish.priority === "dream"
                                ? "🔥 Dream"
                                : wish.priority === "really-want"
                                  ? "💛 Need"
                                  : "✨ Cute"}
                            </span>
                          </div>
                          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold mt-1 leading-tight">
                            {wish.title}
                          </h3>
                        </div>
                      </div>

                      {wish.status !== "granted" && (
                        <span className="px-3 py-1 rounded-full bg-[#121318] text-[#D8FF3E] text-sm font-black shrink-0">
                          ${wish.price}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs font-semibold text-[#121318]/80 leading-relaxed">
                      {wish.note}
                    </p>

                    <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-[#121318]/65">
                      <div className="flex items-center gap-1.5">
                        <MascotAvatar mascot={creator.mascot} size={22} />
                        <span>Wished by {creator.name}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {wish.link && (
                          <a
                            href={wish.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 underline hover:text-[#121318]"
                          >
                            Link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          onClick={() => handleShare(wish)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#121318] hover:bg-[#D8FF3E] cursor-pointer"
                          title="Send in couple chat"
                        >
                          <Send className="w-3 h-3" />
                          {justSharedId === wish.id ? "Sent!" : "Chat"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-4 pt-3 border-t-2 border-dashed border-[#121318]/15 flex items-center gap-2">
                    {wish.status === "granted" ? (
                      <div className="w-full flex items-center justify-between text-xs font-extrabold text-[#121318]/80">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                          Gifted by{" "}
                          {wish.grantedBy ? partners[wish.grantedBy].name : partner.name}
                        </span>
                        <span className="text-[#9333EA]">${wish.price} 💖</span>
                      </div>
                    ) : !isMine ? (
                      <>
                        <button
                          onClick={() => claimWish(wish.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold sticker-btn flex items-center gap-1.5 cursor-pointer ${
                            isClaimedByMe
                              ? "bg-[#B97BFF] text-[#121318]"
                              : "bg-white text-[#121318]"
                          }`}
                        >
                          <Lock className="w-3.5 h-3.5" />
                          {isClaimedByMe ? "Reserved" : "Reserve"}
                        </button>
                        <button
                          onClick={() => grantWish(wish.id)}
                          className="flex-1 py-2 px-3 rounded-xl bg-[#D8FF3E] text-[#121318] text-xs font-extrabold sticker-btn flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          Buy & Grant! ✨
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="flex-1 text-xs font-bold flex items-center gap-1.5">
                          {wish.status === "claimed" ? (
                            <span className="px-2.5 py-1 rounded-full bg-[#B97BFF] border border-[#121318] text-[11px] font-extrabold">
                              🤫 {partner.name} secretly reserved this!
                            </span>
                          ) : (
                            <span className="text-[#121318]/60 flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" /> Waiting on board
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => deleteWish(wish.id)}
                          className="p-2 rounded-xl bg-white text-[#EF4444] border-2 border-[#121318] hover:bg-[#FEE2E2] cursor-pointer"
                          aria-label="Delete wish"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
