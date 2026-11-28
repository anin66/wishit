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
    }, 3000);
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
            borderBottomLeftRadius: "48px",
            borderBottomRightRadius: "48px",
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#121318] text-white px-6 select-none"
        >
          {/* Animated Ambient Sticker Blobs */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.18 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#D8FF3E] blur-3xl pointer-events-none"
          />
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.22 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-[#B97BFF] blur-3xl pointer-events-none"
          />

          {/* Skip Pill */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            onClick={onDone}
            className="absolute top-6 right-6 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold tracking-wide text-white/80 backdrop-blur-md border border-white/15 cursor-pointer"
          >
            Skip →
          </motion.button>

          {/* Floating Doodle Stickers */}
          <motion.div
            initial={{ scale: 0, rotate: -35 }}
            animate={{ scale: 1, rotate: -12 }}
            transition={{ delay: 0.35, type: "spring", stiffness: 280, damping: 14 }}
            className="absolute top-20 left-8 sm:left-1/4"
          >
            <SmileySticker className="w-12 h-12" />
          </motion.div>

          <motion.div
            initial={{ scale: 0, rotate: 20 }}
            animate={{ scale: 1, rotate: 12 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 14 }}
            className="absolute bottom-24 right-8 sm:right-1/4"
          >
            <CrownedKitty className="w-20 h-20" />
          </motion.div>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.25, 1], rotate: [0, 20, 0] }}
            transition={{ delay: 0.65, duration: 0.6 }}
            className="absolute top-32 right-12 sm:right-1/3"
          >
            <SparkleDoodle color="#D8FF3E" className="w-8 h-8" />
          </motion.div>

          {/* Main Couple Mascot Collision + Gift Box Pop */}
          <div className="relative flex flex-col items-center">
            {/* Couple Sticker Tag */}
            <motion.div
              initial={{ opacity: 0, y: -18, rotate: -8 }}
              animate={{ opacity: 1, y: 0, rotate: -5 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 280 }}
              className="mb-5 px-4 py-1.5 rounded-xl bg-[#B97BFF] text-[#121318] font-extrabold text-xs tracking-wider uppercase border-2 border-white shadow-[0_4px_0_#000]"
            >
              ✨ Couple Mode Unlocked ✨
            </motion.div>

            {/* Mochi & Boba Mascots Meeting in Center */}
            <div className="relative flex items-center justify-center h-32 w-64">
              <motion.div
                initial={{ x: -130, opacity: 0, rotate: -25 }}
                animate={{ x: -34, opacity: 1, rotate: -6 }}
                transition={{
                  delay: 0.15,
                  type: "spring",
                  stiffness: 220,
                  damping: 15,
                }}
                className="z-10"
              >
                <MascotAvatar mascot="mochi-bear" size={88} mood="love" />
              </motion.div>

              {/* Center Bouncing Gift Box */}
              <motion.div
                initial={{ y: -120, scale: 0.3, opacity: 0 }}
                animate={{ y: 12, scale: 1.05, opacity: 1 }}
                transition={{
                  delay: 0.55,
                  type: "spring",
                  stiffness: 300,
                  damping: 14,
                }}
                className="z-20 -mx-4"
              >
                <GiftBoxSticker className="w-20 h-20" />
              </motion.div>

              <motion.div
                initial={{ x: 130, opacity: 0, rotate: 25 }}
                animate={{ x: 34, opacity: 1, rotate: 6 }}
                transition={{
                  delay: 0.15,
                  type: "spring",
                  stiffness: 220,
                  damping: 15,
                }}
                className="z-10"
              >
                <MascotAvatar mascot="boba-bunny" size={88} mood="love" />
              </motion.div>

              {/* Popping Heart Above */}
              <motion.div
                initial={{ scale: 0, y: 10 }}
                animate={{ scale: [0, 1.4, 1], y: -44 }}
                transition={{ delay: 0.7, duration: 0.55 }}
                className="absolute z-30 text-3xl drop-shadow-md"
              >
                💖
              </motion.div>
            </div>

            {/* Hero Logo Stamp */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{
                delay: 0.9,
                type: "spring",
                stiffness: 280,
                damping: 16,
              }}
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

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.25 }}
                className="mt-2 text-sm text-white/70 font-medium max-w-xs"
              >
                Drop wishes, spoil your favorite human & co-study side by side.
              </motion.p>
            </motion.div>

            {/* Cute Progress Pill */}
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 170 }}
              transition={{ delay: 1.1, duration: 0.4 }}
              className="mt-7 h-2.5 rounded-full bg-white/15 overflow-hidden p-0.5 border border-white/10"
            >
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ delay: 1.15, duration: 1.7, ease: "easeInOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#D8FF3E] via-[#5CE1E6] to-[#B97BFF]"
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
