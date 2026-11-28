"use client";

import React from "react";
import { motion } from "framer-motion";
import { CATEGORY_META } from "@/lib/seed";
import type { WishCategory, WishItem } from "@/types/wishit";

export function SpendingDonutCard({ wishes }: { wishes: WishItem[] }) {
  const granted = wishes.filter((w) => w.status === "granted");
  const openAndClaimed = wishes.filter((w) => w.status !== "granted");

  const grantedTotal = granted.reduce((sum, w) => sum + w.price, 0);
  const wishlistTotal = openAndClaimed.reduce((sum, w) => sum + w.price, 0);

  // Group all wishes by category for rich ring breakdown
  const totalsByCat = wishes.reduce<Partial<Record<WishCategory, number>>>(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.price;
      return acc;
    },
    {}
  );

  const entries = (Object.entries(totalsByCat) as [WishCategory, number][])
    .filter(([, val]) => val > 0)
    .sort((a, b) => b[1] - a[1]);

  const grandTotal = entries.reduce((sum, [, val]) => sum + val, 0) || 1;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = entries.reduce<
    Array<{
      cat: WishCategory;
      value: number;
      pct: number;
      dashLength: number;
      offset: number;
      meta: (typeof CATEGORY_META)[WishCategory];
    }>
  >((acc, [cat, value]) => {
    const prevOffset =
      acc.length > 0
        ? acc[acc.length - 1].offset + (acc[acc.length - 1].value / grandTotal) * circumference
        : 0;
    const fraction = value / grandTotal;
    const dashLength = Math.max(fraction * circumference - 4, 6);
    acc.push({
      cat,
      value,
      pct: Math.round(fraction * 100),
      dashLength,
      offset: prevOffset,
      meta: CATEGORY_META[cat],
    });
    return acc;
  }, []);

  return (
    <div className="rounded-[28px] bg-[#121318] text-white p-5 sticker-card-dark relative overflow-hidden">
      {/* Subtle glow */}
      <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#B97BFF]/20 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#D8FF3E]">
            Gifting Breakdown
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold">
            Couple Wish Stash
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-[#5CE1E6]">
          {granted.length} Granted 💖
        </span>
      </div>

      {/* Ring Chart */}
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 144 144"
            className="w-full h-full -rotate-90"
          >
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#262833"
              strokeWidth="18"
            />
            {segments.map((seg, idx) => (
              <motion.circle
                key={seg.cat}
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke={seg.meta.badgeBg}
                strokeWidth="18"
                strokeLinecap="round"
                strokeDasharray={`${seg.dashLength} ${circumference}`}
                strokeDashoffset={-seg.offset}
                initial={{ opacity: 0, pathLength: 0 }}
                animate={{ opacity: 1, pathLength: 1 }}
                transition={{ duration: 0.7, delay: idx * 0.08 }}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-semibold text-white/60">
              Gifted
            </span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
              ${grantedTotal}
            </span>
            <span className="text-[10px] font-bold text-[#D8FF3E] bg-[#D8FF3E]/15 px-2 py-0.5 rounded-full mt-0.5">
              ${wishlistTotal} left
            </span>
          </div>
        </div>

        {/* Category Breakdown List */}
        <div className="flex-1 w-full space-y-2">
          {segments.slice(0, 4).map((seg) => (
            <div
              key={seg.cat}
              className="flex items-center justify-between bg-white/5 rounded-2xl px-3 py-2 border border-white/5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-7 h-7 rounded-xl flex items-center justify-center text-sm shrink-0 border border-black/30"
                  style={{ backgroundColor: seg.meta.badgeBg }}
                >
                  {seg.meta.emoji}
                </span>
                <span className="text-xs font-bold truncate">
                  {seg.meta.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-extrabold text-white">
                  ${seg.value}
                </span>
                <span className="text-[11px] font-semibold text-white/50 w-8 text-right">
                  {seg.pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
