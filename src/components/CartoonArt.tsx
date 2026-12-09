"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";

/**
 * Crowned Cool Kitty — lightweight CSS idle float (zero JS animation frames)
 */
export const CrownedKitty = memo(function CrownedKitty({
  className = "w-20 h-20",
  animate = true,
}: {
  className?: string;
  animate?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={`${className} ${animate ? "animate-float-idle" : ""}`}
    >
      <circle cx="60" cy="68" r="44" fill="#FFFFFF" stroke="#121318" strokeWidth="4" />
      <path
        d="M36 32L42 12L55 24L60 8L65 24L78 12L84 32Z"
        fill="#FFD166"
        stroke="#121318"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M27 52L24 27L46 40Z"
        fill="#FFE8D6"
        stroke="#121318"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M93 52L96 27L74 40Z"
        fill="#FFE8D6"
        stroke="#121318"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M31 46L30 34L41 41Z" fill="#FF8FA3" />
      <path d="M89 46L90 34L79 41Z" fill="#FF8FA3" />
      <ellipse
        cx="60"
        cy="68"
        rx="35"
        ry="30"
        fill="#FFF5EA"
        stroke="#121318"
        strokeWidth="3.5"
      />
      <rect x="29" y="54" width="27" height="16" rx="4" fill="#121318" />
      <rect x="64" y="54" width="27" height="16" rx="4" fill="#121318" />
      <rect x="54" y="58" width="12" height="5" fill="#121318" />
      <path d="M34 58L40 58L35 66L31 66Z" fill="#D8FF3E" />
      <path d="M69 58L75 58L70 66L66 66Z" fill="#5CE1E6" />
      <ellipse cx="33" cy="77" rx="5.5" ry="3.2" fill="#FF6B8B" opacity="0.6" />
      <ellipse cx="87" cy="77" rx="5.5" ry="3.2" fill="#FF6B8B" opacity="0.6" />
      <path d="M56 75L60 79L64 75Z" fill="#FF6B8B" stroke="#121318" strokeWidth="2" />
      <path
        d="M52 82C54 86 58 86 60 82C62 86 66 86 68 82"
        stroke="#121318"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M18 68H28M17 75H27M92 68H102M93 75H103" stroke="#121318" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
});

/**
 * Mochi Bear (Partner A) or Boba Bunny (Partner B) cartoon mascot avatar
 */
export const MascotAvatar = memo(function MascotAvatar({
  mascot,
  size = 56,
  mood = "happy",
  className = "",
}: {
  mascot: "mochi-bear" | "boba-bunny";
  size?: number;
  mood?: "happy" | "focus" | "love";
  className?: string;
}) {
  if (mascot === "mochi-bear") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className={className}
      >
        <circle cx="50" cy="52" r="44" fill="#D8FF3E" stroke="#121318" strokeWidth="4" />
        <circle cx="27" cy="27" r="12" fill="#FFF2DC" stroke="#121318" strokeWidth="3.5" />
        <circle cx="73" cy="27" r="12" fill="#FFF2DC" stroke="#121318" strokeWidth="3.5" />
        <circle cx="27" cy="27" r="6" fill="#FFB3C1" />
        <circle cx="73" cy="27" r="6" fill="#FFB3C1" />
        <ellipse cx="50" cy="55" rx="31" ry="27" fill="#FFF8EE" stroke="#121318" strokeWidth="3.5" />
        {mood === "focus" ? (
          <>
            <rect x="33" y="45" width="12" height="9" rx="2.5" stroke="#121318" strokeWidth="2.8" fill="#5CE1E6" fillOpacity="0.4" />
            <rect x="55" y="45" width="12" height="9" rx="2.5" stroke="#121318" strokeWidth="2.8" fill="#5CE1E6" fillOpacity="0.4" />
            <line x1="45" y1="49" x2="55" y2="49" stroke="#121318" strokeWidth="2.8" />
          </>
        ) : mood === "love" ? (
          <>
            <path d="M34 50C34 46 39 46 39 50C39 46 44 46 44 50C44 54 39 57 39 57C39 57 34 54 34 50Z" fill="#FF4D79" />
            <path d="M56 50C56 46 61 46 61 50C61 46 66 46 66 50C66 54 61 57 61 57C61 57 56 54 56 50Z" fill="#FF4D79" />
          </>
        ) : (
          <>
            <circle cx="38" cy="51" r="4" fill="#121318" />
            <circle cx="62" cy="51" r="4" fill="#121318" />
            <circle cx="39.5" cy="49.5" r="1.3" fill="#FFFFFF" />
            <circle cx="63.5" cy="49.5" r="1.3" fill="#FFFFFF" />
          </>
        )}
        <ellipse cx="29" cy="59" rx="5" ry="3" fill="#FF8FA3" opacity="0.7" />
        <ellipse cx="71" cy="59" rx="5" ry="3" fill="#FF8FA3" opacity="0.7" />
        <ellipse cx="50" cy="61" rx="9" ry="7" fill="#FFE6C7" />
        <ellipse cx="50" cy="58" rx="3.5" ry="2.5" fill="#121318" />
        <path d="M46 64C48 67 52 67 54 64" stroke="#121318" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
    >
      <circle cx="50" cy="54" r="42" fill="#B97BFF" stroke="#121318" strokeWidth="4" />
      <ellipse cx="37" cy="23" rx="8" ry="18" transform="rotate(-10 37 23)" fill="#FFFFFF" stroke="#121318" strokeWidth="3.5" />
      <ellipse cx="63" cy="23" rx="8" ry="18" transform="rotate(10 63 23)" fill="#FFFFFF" stroke="#121318" strokeWidth="3.5" />
      <ellipse cx="37" cy="24" rx="3.8" ry="11" transform="rotate(-10 37 24)" fill="#FF9EBB" />
      <ellipse cx="63" cy="24" rx="3.8" ry="11" transform="rotate(10 63 24)" fill="#FF9EBB" />
      <ellipse cx="50" cy="58" rx="30" ry="25" fill="#FFFFFF" stroke="#121318" strokeWidth="3.5" />
      {mood === "focus" ? (
        <>
          <path d="M33 55C36 51 41 51 44 55" stroke="#121318" strokeWidth="3" strokeLinecap="round" />
          <path d="M56 55C59 51 64 51 67 55" stroke="#121318" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === "love" ? (
        <>
          <path d="M33 53C33 49 38 49 38 53C38 49 43 49 43 53C43 57 38 60 38 60C38 60 33 57 33 53Z" fill="#FF4D79" />
          <path d="M57 53C57 49 62 49 62 53C62 49 67 49 67 53C67 57 62 60 62 60C62 60 57 57 57 53Z" fill="#FF4D79" />
        </>
      ) : (
        <>
          <circle cx="38" cy="54" r="4" fill="#121318" />
          <circle cx="62" cy="54" r="4" fill="#121318" />
          <circle cx="39.5" cy="52.5" r="1.3" fill="#FFFFFF" />
          <circle cx="63.5" cy="52.5" r="1.3" fill="#FFFFFF" />
        </>
      )}
      <ellipse cx="29" cy="61" rx="5" ry="3" fill="#FF8FA3" opacity="0.7" />
      <ellipse cx="71" cy="61" rx="5" ry="3" fill="#FF8FA3" opacity="0.7" />
      <ellipse cx="50" cy="60" rx="3" ry="2.2" fill="#FF6B8B" />
      <path d="M45 65C47.5 68 52.5 68 55 65" stroke="#121318" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
});

export const GiftBoxSticker = memo(function GiftBoxSticker({
  className = "w-16 h-16",
}: {
  className?: string;
}) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      whileHover={{ scale: 1.06, rotate: 5 }}
      whileTap={{ scale: 0.94 }}
    >
      <path
        d="M50 30C35 14 20 22 30 33C36 39 50 34 50 30Z"
        fill="#FF6B8B"
        stroke="#121318"
        strokeWidth="3.5"
      />
      <path
        d="M50 30C65 14 80 22 70 33C64 39 50 34 50 30Z"
        fill="#FF6B8B"
        stroke="#121318"
        strokeWidth="3.5"
      />
      <rect x="20" y="42" width="60" height="44" rx="10" fill="#D8FF3E" stroke="#121318" strokeWidth="3.5" />
      <rect x="15" y="30" width="70" height="16" rx="7" fill="#B97BFF" stroke="#121318" strokeWidth="3.5" />
      <rect x="44" y="30" width="12" height="56" fill="#FF6B8B" stroke="#121318" strokeWidth="3" />
      <circle cx="34" cy="62" r="3" fill="#121318" />
      <circle cx="66" cy="62" r="3" fill="#121318" />
      <path d="M46 69C48 72 52 72 54 69" stroke="#121318" strokeWidth="2.5" strokeLinecap="round" />
    </motion.svg>
  );
});

export const SmileySticker = memo(function SmileySticker({
  className = "w-11 h-11",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`${className} animate-float-idle`}
    >
      <circle cx="32" cy="32" r="28" fill="#FFFFFF" stroke="#121318" strokeWidth="3.5" />
      <circle cx="22" cy="25" r="3.2" fill="#121318" />
      <circle cx="42" cy="25" r="3.2" fill="#121318" />
      <path d="M18 37C22 46 42 46 46 37" stroke="#121318" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
});

export const SparkleDoodle = memo(function SparkleDoodle({
  color = "#D8FF3E",
  className = "w-6 h-6",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <path
        d="M20 2L24.5 15.5L38 20L24.5 24.5L20 38L15.5 24.5L2 20L15.5 15.5L20 2Z"
        fill={color}
        stroke="#121318"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
});

export const CoStudyScene = memo(function CoStudyScene({
  isRunning,
}: {
  isRunning: boolean;
}) {
  return (
    <div className="relative flex items-end justify-center gap-3 py-2 select-none">
      {isRunning && (
        <>
          <span className="absolute -top-2 left-8 text-lg animate-float-idle">
            ✨
          </span>
          <span className="absolute -top-3 right-10 text-lg animate-float-idle">
            💛
          </span>
        </>
      )}

      <div className={`flex flex-col items-center ${isRunning ? "animate-float-idle" : ""}`}>
        <MascotAvatar
          mascot="mochi-bear"
          size={64}
          mood={isRunning ? "focus" : "happy"}
        />
        <div className="-mt-2 px-3 py-1 rounded-lg bg-[#121318] text-[#D8FF3E] text-[10px] font-bold border-2 border-[#121318] shadow-sm">
          💻 Locked In
        </div>
      </div>

      <div className="mb-5 text-2xl">
        {isRunning ? "🔥" : "☕"}
      </div>

      <div className={`flex flex-col items-center ${isRunning ? "animate-float-idle" : ""}`}>
        <MascotAvatar
          mascot="boba-bunny"
          size={64}
          mood={isRunning ? "focus" : "love"}
        />
        <div className="-mt-2 px-3 py-1 rounded-lg bg-[#FFFFFF] text-[#121318] text-[10px] font-bold border-2 border-[#121318] shadow-sm">
          📖 Cozy Mode
        </div>
      </div>
    </div>
  );
});
