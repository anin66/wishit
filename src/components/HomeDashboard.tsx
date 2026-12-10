"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  FolderOpen,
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
import { ExamGoalCard } from "./ExamGoalCard";
import type { TogetherSubTab } from "./TogetherStudio";
import { useWishIt } from "@/lib/store";
import {
  daysUntilDate,
  formatRelativeDue,
  isExamGoalPinnedAndLocked,
  isExamGoalCompletedByBoth,
} from "@/lib/syllabusParser";

export type AppTab = "home" | "wishes" | "together" | "connect";

const smoothEase = [0.22, 1, 0.36, 1] as const;

export function HomeDashboard({
  onNavigate,
  onNavigateTogether,
  onOpenAddWish,
}: {
  onNavigate: (tab: AppTab) => void;
  onNavigateTogether?: (subTab: TogetherSubTab) => void;
  onOpenAddWish: () => void;
}) {
  const {
    activeUser,
    partnerUser,
    partners,
    wishes,
    studyEvents,
    examGoals,
    driveFiles,
    timer,
    streakDays,
    grantWish,
    sendNudge,
  } = useWishIt();

  const upcomingEvents = useMemo(
    () =>
      studyEvents
        .filter((ev) => !ev.completed)
        .map((ev) => ({ ev, days: daysUntilDate(ev.date) }))
        .filter(({ days }) => days >= -1 && days <= 7)
        .sort((a, b) => a.days - b.days),
    [studyEvents]
  );

  const pinnedExamGoals = useMemo(
    () =>
      examGoals.filter(
        (g) =>
          isExamGoalPinnedAndLocked(g) ||
          (!g.archived &&
            daysUntilDate(g.examDate) <= (g.triggerDaysBefore || 20) &&
            isExamGoalCompletedByBoth(g))
      ),
    [examGoals]
  );

  const me = partners[activeUser];
  const partner = partners[partnerUser];

  const partnerOpenWishes = wishes.filter(
    (w) => w.createdBy === partnerUser && w.status !== "granted"
  );
  const partnerGrantedCount = wishes.filter(
    (w) => w.createdBy === partnerUser && w.status === "granted"
  ).length;
  const myGrantedCount = wishes.filter((w) => w.status === "granted").length;
  const totalWishValue = wishes
    .filter((w) => w.status !== "granted")
    .reduce((acc, w) => acc + w.price, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: smoothEase }}
      className="space-y-5 pb-4"
    >
      {/* Hero Title + Partner Live Mood */}
      <div className="flex items-start justify-between gap-3 pt-1">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full theme-surface border border-[var(--border-ink)] text-xs font-bold shadow-sm mb-2">
            <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
            <span>
              {partner.name}: {partner.statusEmoji} {partner.statusText}
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold leading-[1.06] tracking-tight">
            What do we wish
            <br />
            for{" "}
            <span className="font-[family-name:var(--font-hand)] text-4xl sm:text-5xl text-[#9D7BFF] inline-block -rotate-2">
              today?
            </span>
          </h1>
        </div>
        <SmileySticker className="w-11 h-11 shrink-0 mt-2 opacity-90" />
      </div>

      {/* Pinned Shared Exam Goals (Locked on BOTH Home Screens when <= 20 days away until BOTH finish all subjects) */}
      {pinnedExamGoals.length > 0 && (
        <div className="space-y-3">
          {pinnedExamGoals.map((goal) => (
            <ExamGoalCard key={goal.id} goal={goal} compactOnHome />
          ))}
        </div>
      )}

      {/* Urgent Due-Date & Timetable Alert Banner on Home */}
      {upcomingEvents.length > 0 && (
        <div className="rounded-[24px] bg-[#FFF0F4] text-[#181920] border-2 border-[#FF6B8B] p-4 sticker-card-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#E11D48]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Upcoming Study Deadlines ({upcomingEvents.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {upcomingEvents.slice(0, 4).map(({ ev, days }) => (
                <span
                  key={ev.id}
                  className="px-2.5 py-1 rounded-full bg-white border border-[#FF6B8B]/50 text-xs font-extrabold flex items-center gap-1.5"
                >
                  <span className="truncate max-w-[160px]">{ev.title}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                      days <= 2
                        ? "bg-[#E11D48] text-white"
                        : "bg-[#FFE4EC] text-[#E11D48]"
                    }`}
                  >
                    {formatRelativeDue(days)}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onNavigateTogether
                ? onNavigateTogether("calendar")
                : onNavigate("together")
            }
            className="px-3.5 py-2 rounded-2xl bg-[#181920] text-[#DCF878] text-xs font-black shrink-0 cursor-pointer self-start sm:self-center"
          >
            Open Calendar →
          </button>
        </div>
      )}

      {/* Main 2-col Bento on Desktop, Single Stack on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT/TOP COLUMN */}
        <div className="lg:col-span-7 space-y-5">
          {/* Calmer Soft Matcha-Lime Couple Pass Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: smoothEase }}
            className="relative pt-4"
          >
            <motion.div
              whileHover={{ rotate: 0, scale: 1.03 }}
              transition={{ type: "spring", stiffness: 280, damping: 20 }}
              className="absolute -top-0.5 left-4 z-20 -rotate-3 px-3 py-1 rounded-full bg-[var(--accent-purple)] border border-[#181920]/25 shadow-sm text-[10px] font-black uppercase tracking-wider text-[#181920]"
            >
              👑 Gifts for Two
            </motion.div>

            <div className="rounded-[28px] bg-[var(--accent-lime)] text-[#181920] p-5 pt-7 sticker-card relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/30 pointer-events-none" />

              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#181920]/60">
                    WISH-IT // COUPLE STASH
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight">
                      {timer.loveCoins}
                    </span>
                    <span className="text-xs font-black uppercase bg-[#181920] text-[var(--accent-lime)] px-2.5 py-0.5 rounded-full">
                      ⚡ Love Coins
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#181920]/70 mt-1">
                    {myGrantedCount} granted · ${totalWishValue} on board ·{" "}
                    {streakDays}d streak 🔥
                  </p>
                </div>

                <div className="flex -space-x-3 shrink-0">
                  <MascotAvatar mascot={me.mascot} size={44} mood="happy" />
                  <MascotAvatar mascot={partner.mascot} size={44} mood="love" />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="bg-[#181920]/10 text-[#181920] px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider">
                  Small Wishes · Big Love
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={onOpenAddWish}
                    className="px-3.5 py-2 rounded-2xl bg-[#181920] text-white text-xs font-extrabold flex items-center gap-1.5 sticker-btn cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--accent-lime)]" />
                    Make Wish
                  </button>
                  <button
                    onClick={() => onNavigate("wishes")}
                    className="px-3.5 py-2 rounded-2xl bg-white/90 text-[#181920] text-xs font-extrabold flex items-center gap-1.5 sticker-btn cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5 text-[#E11D48]" />
                    Spoil {partner.name}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Calmer Unified Quick Actions Card */}
          <div className="rounded-[28px] theme-surface p-4 sm:p-5 sticker-card space-y-2.5">
            <div className="flex items-center justify-between px-1 mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider theme-muted">
                Quick Moves
              </span>
              <span className="font-[family-name:var(--font-hand)] text-xl text-[#9D7BFF]">
                tap & play
              </span>
            </div>

            <motion.button
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.2, ease: smoothEase }}
              onClick={() => onNavigate("wishes")}
              className="w-full rounded-2xl bg-[var(--tint-lime)] text-[var(--ink)] p-3.5 flex items-center justify-between border border-[var(--border-ink)] cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl bg-[var(--accent-lime)] text-[#181920] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-extrabold text-sm">
                    Buy {partner.name}’s Wish
                  </div>
                  <div className="text-xs font-semibold theme-muted">
                    {partnerOpenWishes.length} open wishes waiting
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5 shrink-0 opacity-60" />
            </motion.button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onNavigateTogether
                    ? onNavigateTogether("drive")
                    : onNavigate("together")
                }
                className="rounded-2xl bg-[var(--tint-cyan)] text-[var(--ink)] p-3 flex items-center gap-2.5 border border-[var(--border-ink)] cursor-pointer hover:brightness-95 transition-all text-left"
              >
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-cyan)] text-[#181920] flex items-center justify-center shrink-0">
                  <FolderOpen className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-xs truncate">
                    Study Drive
                  </div>
                  <div className="text-[10px] font-semibold theme-muted truncate">
                    {driveFiles.length} saved notes
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onNavigateTogether
                    ? onNavigateTogether("calendar")
                    : onNavigate("together")
                }
                className="rounded-2xl bg-[var(--tint-purple)] text-[var(--ink)] p-3 flex items-center gap-2.5 border border-[var(--border-ink)] cursor-pointer hover:brightness-95 transition-all text-left"
              >
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple)] text-[#181920] flex items-center justify-center shrink-0">
                  <CalendarDays className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-xs truncate">
                    Calendar &amp; Exams
                  </div>
                  <div className="text-[10px] font-semibold theme-muted truncate">
                    {studyEvents.filter((e) => !e.completed).length} dates marked
                  </div>
                </div>
              </button>
            </div>

            <motion.button
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.2, ease: smoothEase }}
              onClick={() => onNavigate("together")}
              className="w-full rounded-2xl bg-[var(--surface-soft)] text-[var(--ink)] p-3.5 flex items-center justify-between border border-[var(--border-ink)] cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl bg-[var(--accent-cyan)] text-[#181920] flex items-center justify-center shrink-0">
                  <Timer className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-extrabold text-sm">
                    Co-Study & Work Studio
                  </div>
                  <div className="text-xs font-semibold theme-muted">
                    {timer.isRunning
                      ? "Timer running now! Jump in 🔥"
                      : "Start a synced Pomodoro + rain audio"}
                  </div>
                </div>
              </div>
              <BookOpen className="w-5 h-5 shrink-0 opacity-60" />
            </motion.button>

            <motion.button
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.2, ease: smoothEase }}
              onClick={() =>
                sendNudge("💛", `${me.name} is thinking about you right now!`)
              }
              className="w-full rounded-2xl bg-[var(--tint-purple)] text-[var(--ink)] p-3.5 flex items-center justify-between border border-[var(--border-ink)] cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl bg-[var(--accent-purple)] text-[#181920] flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5 fill-[#FF6B8B] text-[#FF6B8B]" />
                </span>
                <div>
                  <div className="font-extrabold text-sm">
                    Send Instant Love Nudge
                  </div>
                  <div className="text-xs font-semibold theme-muted">
                    Pops a cute sticker onto {partner.name}’s screen
                  </div>
                </div>
              </div>
              <Sparkles className="w-5 h-5 shrink-0 opacity-60" />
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
              <div className="rounded-3xl theme-surface p-6 text-center sticker-card">
                <GiftBoxSticker className="w-16 h-16 mx-auto mb-2" />
                <p className="font-bold text-sm">
                  {partnerGrantedCount > 0
                    ? "You granted every single wish! 🎉"
                    : `No wishes from ${partner.name} yet ✨`}
                </p>
                <p className="text-xs theme-muted mt-1">
                  Waiting for {partner.name}’s next wish.
                </p>
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {partnerOpenWishes.slice(0, 4).map((wish, idx) => {
                  const bg =
                    wish.colorTag === "lime"
                      ? "bg-[var(--tint-lime)]"
                      : wish.colorTag === "purple"
                        ? "bg-[var(--tint-purple)]"
                        : wish.colorTag === "pink"
                          ? "bg-[var(--tint-pink)]"
                          : "bg-[var(--tint-cyan)]";
                  return (
                    <motion.div
                      key={wish.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06, duration: 0.35, ease: smoothEase }}
                      whileHover={{ y: -3 }}
                      className={`min-w-[230px] max-w-[230px] rounded-[24px] p-4 sticker-card flex flex-col justify-between ${bg}`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="w-10 h-10 rounded-2xl theme-surface border border-[var(--border-ink)] flex items-center justify-center text-xl">
                            {wish.emoji}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-dark)] text-white text-xs font-extrabold">
                            ${wish.price}
                          </span>
                        </div>
                        <h3 className="font-extrabold text-sm mt-3 line-clamp-1">
                          {wish.title}
                        </h3>
                        <p className="text-xs theme-muted mt-1 line-clamp-2">
                          {wish.note}
                        </p>
                      </div>

                      <button
                        onClick={() => grantWish(wish.id)}
                        className="mt-4 w-full py-2 rounded-xl theme-surface text-xs font-extrabold sticker-btn cursor-pointer"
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
          {/* Soft Lilac Crowned Kitty Co-Study Banner */}
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            transition={{ duration: 0.25, ease: smoothEase }}
            onClick={() => onNavigate("together")}
            className="rounded-[28px] bg-[var(--accent-purple)] text-[#181920] p-5 sticker-card relative overflow-hidden cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="z-10 max-w-[62%]">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#181920] text-[var(--accent-lime)] text-[10px] font-black uppercase tracking-wider">
                Co-Study Bonus
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold leading-tight mt-2">
                EARN MORE
                <br />
                LOVE COINS
              </h3>
              <p className="text-xs font-bold text-[#181920]/75 mt-1">
                Complete a 25m sprint together for +15 coins ✨
              </p>
            </div>
            <CrownedKitty className="w-24 h-24 shrink-0 z-10" />
          </motion.div>

          <SpendingDonutCard wishes={wishes} />

          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate("connect")}
            className="w-full text-left rounded-[24px] theme-surface p-4 sticker-card flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-[var(--accent-pink)] text-[#181920] flex items-center justify-center shrink-0">
                <MessageCircleHeart className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="font-extrabold text-sm">
                  Couple Chat & Call Lounge
                </div>
                <div className="text-xs theme-muted font-medium">
                  Share wishes, voice notes & study calls
                </div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[var(--accent-lime)] text-[#181920] text-[11px] font-extrabold shrink-0 whitespace-nowrap">
              Open →
            </span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
