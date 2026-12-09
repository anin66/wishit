"use client";

import React, { useEffect, useState } from "react";
import { GiftBoxSticker, MascotAvatar } from "./CartoonArt";

/**
 * Unskippable, pure-CSS GPU compositor intro splash so budget phones (e.g. Honor X5c)
 * run it at locked 60fps even while React hydrates underneath.
 */
export function IntroSplash({
  visible,
  onDone,
}: {
  visible: boolean;
  onDone: () => void;
}) {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const fadeT = window.setTimeout(() => setFadingOut(true), 1750);
    const doneT = window.setTimeout(() => {
      setFadingOut(false);
      onDone();
    }, 2050);
    return () => {
      window.clearTimeout(fadeT);
      window.clearTimeout(doneT);
    };
  }, [visible, onDone]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#121318] text-white px-6 select-none transition-opacity duration-300 ease-out ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Zero-blur radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(220,248,120,0.12) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(206,178,255,0.16) 0%, transparent 45%)",
        }}
      />

      <div className="relative flex flex-col items-center">
        <div className="intro-title mb-5 px-4 py-1.5 rounded-xl bg-[#CEB2FF] text-[#121318] font-extrabold text-xs tracking-wider uppercase border-2 border-white -rotate-3">
          ✨ Couple Mode Unlocked ✨
        </div>

        <div className="relative flex items-center justify-center h-28 w-64">
          <div className="intro-left z-10 will-change-transform">
            <MascotAvatar mascot="mochi-bear" size={82} mood="love" />
          </div>

          <div className="intro-gift z-20 -mx-4 will-change-transform">
            <GiftBoxSticker className="w-18 h-18" />
          </div>

          <div className="intro-right z-10 will-change-transform">
            <MascotAvatar mascot="boba-bunny" size={82} mood="love" />
          </div>
        </div>

        <div className="intro-title mt-4 flex flex-col items-center text-center">
          <div className="flex items-baseline gap-2">
            <h1 className="font-[family-name:var(--font-display)] text-5xl sm:text-6xl font-bold tracking-tight text-white">
              Wish<span className="text-[#DCF878]">It</span>
            </h1>
            <span className="font-[family-name:var(--font-hand)] text-3xl sm:text-4xl text-[#CEB2FF] -rotate-6">
              for two!
            </span>
          </div>

          <p className="mt-2 text-sm text-white/70 font-medium max-w-xs">
            Drop wishes, spoil your favorite human & co-study side by side.
          </p>
        </div>

        <div className="mt-6 w-44 h-2.5 rounded-full bg-white/15 overflow-hidden p-0.5 border border-white/10">
          <div className="intro-bar h-full w-full rounded-full bg-gradient-to-r from-[#DCF878] via-[#9CECEB] to-[#CEB2FF] will-change-transform" />
        </div>
      </div>
    </div>
  );
}
