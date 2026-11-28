"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Gift,
  Heart,
  MessageCircleHeart,
  Plus,
  Sparkles,
  Timer,
} from "lucide-react";
import {
  CrownedKitty,
  GiftBoxSticker,
  MascotAvatar,
  SmileySticker,
} from "./CartoonArt";
import { SpendingDonutCard } from "./DonutChart";
import { useWishIt } from "@/lib/store";

export type AppTab = "home" | "wishes" | "together" | "connect";

export function HomeDashboard({
  onNavigate,
  onOpenAddWish,
}: {
  onNavigate: (tab: AppTab) => void;
  onOpenAddWish: () => void;
}) {
  const {
    activeUser,
    partnerUser,
    partners,
    wishes,
    timer,
    streakDays,
    grantWish,
    sendNudge,
  } = useWishIt();

  const me = partners[activeUser];
  const partner = partners[partnerUser];

  const partnerOpenWishes = wishes.filter(
    (w) => w.createdBy === partnerUser && w.status !== "granted"
  );
  const myGrantedCount = wishes.filter((w) => w.status === "granted").length;
  const totalWishValue = wishes
    .filter((w) => w.status !== "granted")
    .reduce((acc, w) => acc + w.price, 0);

  return (
    <div className="space-y-5 pb-4">
      {/* Hero Title + Partner Live Mood */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between gap-3 pt-1"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-[#121318] text-xs font-extrabold shadow-[0_2px_0_#121318] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            <span>
              {partner.name}: {partner.statusEmoji} {partner.statusText}
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold leading-[1.05] tracking-tight">
            What do we wish
            <br />
            for{" "}
            <span className="font-[family-name:var(--font-hand)] text-4xl sm:text-5xl text-[#9333EA] inline-block -rotate-3">
              today?
            </span>
          </h1>
        </div>
        <SmileySticker className="w-12 h-12 shrink-0 mt-2" />
      </motion.div>

      {/* Main 2-col Bento on Desktop, Single Stack on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT/TOP COLUMN */}
        <div className="lg:col-span-7 space-y-5">
          {/* Reference-Inspired Tilted Acid-Lime Couple Pass Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="relative pt-4"
          >
            {/* Tilted Purple Sticker Badge Overlapping Top-Left */}
            <motion.div
              whileHover={{ rotate: 0, scale: 1.04 }}
              className="absolute -top-0.5 left-4 z-20 -rotate-6 px-3 py-1 rounded-lg bg-[#B97BFF] border-2 border-[#121318] shadow-[0_3px_0_#121318] text-[10px] font-black uppercase tracking-wider text-[#121318]"
            >
              👑 Gifts for a Cuter Us
            </motion.div>

            {/* Neon Lime Hero Card */}
            <div className="rounded-[28px] bg-[#D8FF3E] p-5 pt-7 sticker-card relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/35 pointer-events-none" />

              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#121318]/65">
                    WISH-IT // COUPLE STASH
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight">
                      {timer.loveCoins}
                    </span>
                    <span className="text-sm font-black uppercase bg-[#121318] text-[#D8FF3E] px-2.5 py-0.5 rounded-full">
                      ⚡ Love Coins
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#121318]/75 mt-1">
                    {myGrantedCount} wishes granted · ${totalWishValue} on board ·{" "}
                    {streakDays}d study streak 🔥
                  </p>
                </div>

                <div className="flex -space-x-3 shrink-0">
                  <MascotAvatar mascot={me.mascot} size={46} mood="happy" />
                  <MascotAvatar mascot={partner.mascot} size={46} mood="love" />
                </div>
              </div>

              {/* Tilted Black Mini Sticker */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="rotate-2 bg-[#121318] text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border border-white/20">
                  Small Wishes · Big Love
                </div>

                {/* 3 Quick Action Squares */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={onOpenAddWish}
                    className="px-3.5 py-2 rounded-2xl bg-[#121318] text-white text-xs font-extrabold flex items-center gap-1.5 sticker-btn cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#D8FF3E]" />
                    Make Wish
                  </button>
                  <button
                    onClick={() => onNavigate("wishes")}
                    className="px-3.5 py-2 rounded-2xl bg-white text-[#121318] text-xs font-extrabold flex items-center gap-1.5 sticker-btn cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5 text-[#FF6B8B]" />
                    Spoil {partner.name}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Reference Left-Phone Style Chunky Action Pills */}
          <div className="rounded-[28px] bg-[#121318] p-4 sm:p-5 sticker-card-dark space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-white/60">
                Quick Couple Moves
              </span>
              <span className="font-[family-name:var(--font-hand)] text-xl text-[#D8FF3E]">
                tap & play!
              </span>
            </div>

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate("wishes")}
              className="w-full rounded-2xl bg-[#D8FF3E] text-[#121318] p-3.5 flex items-center justify-between border-2 border-[#121318] cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl bg-[#121318] text-[#D8FF3E] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-extrabold text-sm">
                    Buy {partner.name}’s Wish
                  </div>
                  <div className="text-xs font-semibold text-[#121318]/70">
                    {partnerOpenWishes.length} open wishes waiting for you
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5 shrink-0" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate("together")}
              className="w-full rounded-2xl bg-white text-[#121318] p-3.5 flex items-center justify-between border-2 border-[#121318] cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl bg-[#5CE1E6] text-[#121318] border-2 border-[#121318] flex items-center justify-center shrink-0">
                  <Timer className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-extrabold text-sm">
                    Co-Study & Work Studio
                  </div>
                  <div className="text-xs font-semibold text-[#121318]/65">
                    {timer.isRunning
                      ? "Timer running now! Jump in 🔥"
                      : "Start a synced Pomodoro + rain audio"}
                  </div>
                </div>
              </div>
              <BookOpen className="w-5 h-5 shrink-0" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              onClick={() =>
                sendNudge("💛", `${me.name} is thinking about you right now!`)
              }
              className="w-full rounded-2xl bg-[#B97BFF] text-[#121318] p-3.5 flex items-center justify-between border-2 border-[#121318] cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl bg-white text-[#FF6B8B] border-2 border-[#121318] flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5 fill-[#FF6B8B]" />
                </span>
                <div>
                  <div className="font-extrabold text-sm">
                    Send Instant Love Nudge
                  </div>
                  <div className="text-xs font-semibold text-[#121318]/75">
                    Pops a cute sticker onto {partner.name}’s screen!
                  </div>
                </div>
              </div>
              <Sparkles className="w-5 h-5 shrink-0" />
            </motion.button>
          </div>

          {/* Partner's Top Wishes Quick Carousel */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                {partner.name}’s Top Wishes 🎁
              </h2>
              <button
                onClick={() => onNavigate("wishes")}
                className="text-xs font-extrabold underline decoration-2 underline-offset-4 cursor-pointer"
              >
                See all ({partnerOpenWishes.length})
              </button>
            </div>

            {partnerOpenWishes.length === 0 ? (
              <div className="rounded-3xl bg-white p-6 text-center sticker-card">
                <GiftBoxSticker className="w-16 h-16 mx-auto mb-2" />
                <p className="font-bold text-sm">
                  You granted every single wish! 🎉
                </p>
                <p className="text-xs text-[#121318]/60 mt-1">
                  Switch to {partner.name} or wait for their next wish.
                </p>
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {partnerOpenWishes.slice(0, 4).map((wish) => {
                  const bg =
                    wish.colorTag === "lime"
                      ? "bg-[#D8FF3E]"
                      : wish.colorTag === "purple"
                        ? "bg-[#E9D5FF]"
                        : wish.colorTag === "pink"
                          ? "bg-[#FFE4EC]"
                          : "bg-[#D9FAFC]";
                  return (
                    <motion.div
                      key={wish.id}
                      whileHover={{ y: -3 }}
                      className={`min-w-[230px] max-w-[230px] rounded-[24px] p-4 sticker-card flex flex-col justify-between ${bg}`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="w-10 h-10 rounded-2xl bg-white border-2 border-[#121318] flex items-center justify-center text-xl">
                            {wish.emoji}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#121318] text-white text-xs font-extrabold">
                            ${wish.price}
                          </span>
                        </div>
                        <h3 className="font-extrabold text-sm mt-3 line-clamp-1">
                          {wish.title}
                        </h3>
                        <p className="text-xs text-[#121318]/75 mt-1 line-clamp-2">
                          {wish.note}
                        </p>
                      </div>

                      <button
                        onClick={() => grantWish(wish.id)}
                        className="mt-4 w-full py-2 rounded-xl bg-white text-[#121318] text-xs font-extrabold sticker-btn cursor-pointer"
                      >
                        {wish.status === "claimed"
                          ? "Bought It! Mark Granted 🎉"
                          : "Buy & Grant 🎁"}
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT/BOTTOM COLUMN */}
        <div className="lg:col-span-5 space-y-5">
          {/* Reference Center-Phone Bottom Purple Banner with Crowned Kitty */}
          <motion.div
            whileHover={{ scale: 1.01 }}
            onClick={() => onNavigate("together")}
            className="rounded-[28px] bg-[#B97BFF] p-5 sticker-card relative overflow-hidden cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="z-10 max-w-[62%]">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#121318] text-[#D8FF3E] text-[10px] font-black uppercase tracking-wider">
                Co-Study Bonus
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold leading-tight mt-2 text-[#121318]">
                EARN MORE
                <br />
                LOVE COINS!
              </h3>
              <p className="text-xs font-bold text-[#121318]/80 mt-1">
                Complete a 25m study sprint together to unlock +15 coins ✨
              </p>
            </div>
            <CrownedKitty className="w-24 h-24 shrink-0 z-10" />
          </motion.div>

          {/* Reference Right-Phone Dark Gifting Donut Ring */}
          <SpendingDonutCard wishes={wishes} />

          {/* Quick Chat Peek Card */}
          <button
            onClick={() => onNavigate("connect")}
            className="w-full text-left rounded-[24px] bg-white p-4 sticker-card flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FFFDF5] transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[#FF6B8B] text-white border-2 border-[#121318] flex items-center justify-center shrink-0">
                <MessageCircleHeart className="w-5 h-5" />
              </span>
              <div>
                <div className="font-extrabold text-sm">
                  Couple Chat & Call Lounge
                </div>
                <div className="text-xs text-[#121318]/65 font-medium">
                  Share wishes, voice notes & study calls
                </div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#D8FF3E] border-2 border-[#121318] text-[11px] font-extrabold shrink-0 whitespace-nowrap">
              Open →
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
