"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CrownedKitty,
  GiftBoxSticker,
  MascotAvatar,
  SmileySticker,
  SparkleDoodle,
} from "./CartoonArt";

export function IntroSplash({
  visible,
  onDone,
}: {
  visible: boolean;
  onDone: () => void;
}) {
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => {
      onDone();
    }, 2300);
    return () => window.clearTimeout(t);
  }, [visible, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="wishit-intro"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#121318] text-white px-6 select-none will-change-transform"
        >
          {/* Zero-blur GPU radial glows */}
          <div
            className="absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(216,255,62,0.18) 0%, rgba(216,255,62,0) 70%)",
            }}
          />
          <div
            className="absolute -bottom-24 -right-20 w-80 h-80 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(185,123,255,0.22) 0%, rgba(185,123,255,0) 70%)",
            }}
          />

          {/* Skip Pill */}
          <button
            onClick={onDone}
            className="absolute top-6 right-6 px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-xs font-bold tracking-wide text-white/85 border border-white/15 cursor-pointer"
          >
            Skip →
          </button>

          {/* Floating Doodle Stickers */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, rotate: -25 }}
            animate={{ scale: 1, opacity: 1, rotate: -12 }}
            transition={{ delay: 0.2, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-20 left-8 sm:left-1/4"
          >
            <SmileySticker className="w-12 h-12" />
          </motion.div>

          <motion.div
            initial={{ scale: 0.5, opacity: 0, rotate: 18 }}
            animate={{ scale: 1, opacity: 1, rotate: 10 }}
            transition={{ delay: 0.3, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-24 right-8 sm:right-1/4"
          >
            <CrownedKitty className="w-20 h-20" />
          </motion.div>

          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.35 }}
            className="absolute top-32 right-12 sm:right-1/3"
          >
            <SparkleDoodle color="#D8FF3E" className="w-8 h-8" />
          </motion.div>

          {/* Main Couple Mascot Collision + Gift Box Pop */}
          <div className="relative flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: -14, rotate: -6 }}
              animate={{ opacity: 1, y: 0, rotate: -4 }}
              transition={{ delay: 0.1, duration: 0.35 }}
              className="mb-5 px-4 py-1.5 rounded-xl bg-[#B97BFF] text-[#121318] font-extrabold text-xs tracking-wider uppercase border-2 border-white"
            >
              ✨ Couple Mode Unlocked ✨
            </motion.div>

            <div className="relative flex items-center justify-center h-32 w-64">
              <motion.div
                initial={{ x: -95, opacity: 0, rotate: -18 }}
                animate={{ x: -34, opacity: 1, rotate: -6 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 240, damping: 18 }}
                className="z-10"
              >
                <MascotAvatar mascot="mochi-bear" size={88} mood="love" />
              </motion.div>

              <motion.div
                initial={{ y: -85, scale: 0.5, opacity: 0 }}
                animate={{ y: 12, scale: 1.05, opacity: 1 }}
                transition={{ delay: 0.35, type: "spring", stiffness: 280, damping: 16 }}
                className="z-20 -mx-4"
              >
                <GiftBoxSticker className="w-20 h-20" />
              </motion.div>

              <motion.div
                initial={{ x: 95, opacity: 0, rotate: 18 }}
                animate={{ x: 34, opacity: 1, rotate: 6 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 240, damping: 18 }}
                className="z-10"
              >
                <MascotAvatar mascot="boba-bunny" size={88} mood="love" />
              </motion.div>

              <motion.div
                initial={{ scale: 0, y: 8, opacity: 0 }}
                animate={{ scale: 1.1, y: -44, opacity: 1 }}
                transition={{ delay: 0.45, duration: 0.4 }}
                className="absolute z-30 text-3xl"
              >
                💖
              </motion.div>
            </div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ delay: 0.55, type: "spring", stiffness: 280, damping: 18 }}
              className="mt-4 flex flex-col items-center text-center"
            >
              <div className="flex items-baseline gap-2">
                <h1 className="font-[family-name:var(--font-display)] text-5xl sm:text-6xl font-bold tracking-tight text-white">
                  Wish<span className="text-[#D8FF3E]">It</span>
                </h1>
                <span className="font-[family-name:var(--font-hand)] text-3xl sm:text-4xl text-[#B97BFF] -rotate-6">
                  for two!
                </span>
              </div>

              <p className="mt-2 text-sm text-white/70 font-medium max-w-xs">
                Drop wishes, spoil your favorite human & co-study side by side.
              </p>
            </motion.div>

            {/* GPU-composited scaleX progress bar (zero layout reflow!) */}
            <div className="mt-6 w-44 h-2.5 rounded-full bg-white/15 overflow-hidden p-0.5 border border-white/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.4, duration: 1.7, ease: "easeInOut" }}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#D8FF3E] via-[#5CE1E6] to-[#B97BFF]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
