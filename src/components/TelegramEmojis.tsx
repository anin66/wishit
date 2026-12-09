"use client";

import React, { memo } from "react";

export const ANIMATED_EMOJI_KEYS = [
  "❤️",
  "😂",
  "🥹",
  "🔥",
  "🎉",
  "😘",
  "🫶",
  "😎",
  "🎁",
  "😴",
] as const;

export type AnimatedEmojiKey = (typeof ANIMATED_EMOJI_KEYS)[number];

export function isSoloAnimatedEmoji(text: string): text is AnimatedEmojiKey {
  const trimmed = text.trim();
  return (ANIMATED_EMOJI_KEYS as readonly string[]).includes(trimmed);
}

export const QUICK_REACTIONS = ["❤️", "😂", "🥹", "🔥", "🫶", "🎁"];

export const FULL_REACTION_EMOJIS = [
  "❤️", "💛", "💜", "🩷", "🫶", "💖", "💘", "💋",
  "😂", "🤣", "🥹", "😍", "🥰", "😘", "😭", "😮",
  "🤩", "😎", "🥳", "🤗", "🫣", "😴", "🤯", "🥺",
  "🔥", "✨", "🎉", "🎁", "👏", "🙌", "👍", "🤝",
  "☕", "🧋", "🍓", "🧸", "📚", "💻", "👑", "💯",
];

export const EMOJI_CATEGORIES: Array<{
  label: string;
  emojis: string[];
}> = [
  {
    label: "Love & Cute",
    emojis: [
      "❤️", "🩷", "💛", "💜", "🩵", "🫶", "💖", "💝",
      "😘", "🥰", "😍", "🥹", "🤗", "🫂", "💋", "💌",
    ],
  },
  {
    label: "Vibes & Faces",
    emojis: [
      "😂", "🤣", "😭", "😊", "😌", "😏", "🫣", "🤭",
      "🤩", "😎", "🥳", "😴", "🤯", "🥺", "😤", "😇",
    ],
  },
  {
    label: "Study & Treats",
    emojis: [
      "📚", "💻", "✏️", "🎧", "☕", "🧋", "🍵", "🍓",
      "🍰", "🥐", "🧸", "🐰", "🐻", "🐱", "✨", "🔥",
    ],
  },
  {
    label: "Gifts & Hype",
    emojis: [
      "🎁", "🎉", "🎊", "👑", "💎", "💐", "🌹", "🎀",
      "🛍️", "✈️", "📸", "🎟️", "👏", "🙌", "💯", "⚡",
    ],
  },
];

/**
 * Telegram-inspired animated cartoon SVG stickers (pure GPU CSS animations!)
 */
export const TelegramAnimatedEmoji = memo(function TelegramAnimatedEmoji({
  emoji,
  size = 76,
}: {
  emoji: string;
  size?: number;
}) {
  const key = emoji.trim();

  if (key === "❤️" || key === "💖" || key === "🩷") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-heartbeat">
        <path
          d="M50 86C50 86 14 63 14 36C14 22 25 13 37 13C44 13 48 17 50 21C52 17 56 13 63 13C75 13 86 22 86 36C86 63 50 86 50 86Z"
          fill="#FF3B6B"
          stroke="#181920"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M27 32C27 26 32 22 38 22"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.75"
        />
        <circle cx="82" cy="20" r="4" fill="#DCF878" className="tg-orbit" />
        <circle cx="18" cy="22" r="3" fill="#CEB2FF" className="tg-orbit" />
      </svg>
    );
  }

  if (key === "🔥") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-flicker" style={{ transformOrigin: "50% 85%" }}>
        <path
          d="M52 10C52 10 78 30 78 58C78 76 66 88 50 88C34 88 22 76 22 58C22 44 30 33 35 28C35 37 41 41 41 41C41 41 40 24 52 10Z"
          fill="#FF6B2B"
          stroke="#181920"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M50 38C50 38 64 50 64 65C64 76 58 83 50 83C42 83 36 76 36 65C36 55 43 47 50 38Z"
          fill="#FFD166"
        />
        <ellipse cx="50" cy="72" rx="7" ry="9" fill="#FFF7CC" />
      </svg>
    );
  }

  if (key === "😂") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-bounce">
        <circle cx="50" cy="50" r="36" fill="#FFD166" stroke="#181920" strokeWidth="4" />
        {/* Happy closed eyes */}
        <path d="M29 44L39 38L39 48" stroke="#181920" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M71 44L61 38L61 48" stroke="#181920" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {/* Tears */}
        <path d="M23 48C16 49 13 56 18 60C22 63 26 57 23 48Z" fill="#5CE1E6" stroke="#181920" strokeWidth="2.5" />
        <path d="M77 48C84 49 87 56 82 60C78 63 74 57 77 48Z" fill="#5CE1E6" stroke="#181920" strokeWidth="2.5" />
        {/* Big laugh mouth */}
        <path d="M32 56H68C68 72 58 78 50 78C42 78 32 72 32 56Z" fill="#181920" />
        <path d="M38 68C44 64 56 64 62 68C58 74 42 74 38 68Z" fill="#FF6B8B" />
      </svg>
    );
  }

  if (key === "🥹") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-heartbeat">
        <circle cx="50" cy="52" r="36" fill="#FFE082" stroke="#181920" strokeWidth="4" />
        <circle cx="36" cy="48" r="7" fill="#181920" />
        <circle cx="64" cy="48" r="7" fill="#181920" />
        <circle cx="34" cy="45" r="2.8" fill="#FFFFFF" />
        <circle cx="62" cy="45" r="2.8" fill="#FFFFFF" />
        <ellipse cx="26" cy="59" rx="6" ry="3.5" fill="#FF8FA3" opacity="0.75" />
        <ellipse cx="74" cy="59" rx="6" ry="3.5" fill="#FF8FA3" opacity="0.75" />
        <path d="M41 64C45 69 55 69 59 64" stroke="#181920" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M31 55C29 61 33 65 36 61" fill="#72DFE3" />
      </svg>
    );
  }

  if (key === "🎉") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-wiggle">
        <path d="M18 82L34 36L64 66L18 82Z" fill="#CEB2FF" stroke="#181920" strokeWidth="4" strokeLinejoin="round" />
        <path d="M27 57L43 73" stroke="#DCF878" strokeWidth="5" />
        <circle cx="60" cy="28" r="6" fill="#DCF878" stroke="#181920" strokeWidth="2.5" className="tg-orbit" />
        <circle cx="80" cy="46" r="5" fill="#FF6B8B" stroke="#181920" strokeWidth="2.5" className="tg-orbit" />
        <path d="M48 22L54 12L58 24" stroke="#5CE1E6" strokeWidth="4" strokeLinecap="round" />
        <path d="M70 22L82 18" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (key === "😘") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-bounce">
        <circle cx="48" cy="52" r="35" fill="#FFD166" stroke="#181920" strokeWidth="4" />
        <path d="M29 44C32 40 38 40 41 44" stroke="#181920" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="62" cy="45" r="4.5" fill="#181920" />
        <path d="M46 60C52 60 52 65 48 66C52 67 52 72 46 72" stroke="#181920" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M78 52C78 52 67 45 67 37C67 33 70 30 74 30C76 30 78 32 78 33C78 32 80 30 82 30C86 30 89 33 89 37C89 45 78 52 78 52Z"
          fill="#FF4D79"
          stroke="#181920"
          strokeWidth="2.5"
          className="tg-orbit"
        />
      </svg>
    );
  }

  if (key === "😎") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-wiggle">
        <circle cx="50" cy="52" r="36" fill="#DCF878" stroke="#181920" strokeWidth="4" />
        <rect x="20" y="38" width="26" height="16" rx="5" fill="#181920" />
        <rect x="54" y="38" width="26" height="16" rx="5" fill="#181920" />
        <rect x="44" y="42" width="12" height="5" fill="#181920" />
        <path d="M25 42L31 42L26 50H22Z" fill="#9CECEB" />
        <path d="M59 42L65 42L60 50H56Z" fill="#CEB2FF" />
        <path d="M38 66C44 73 58 73 64 65" stroke="#181920" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (key === "🎁") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-bounce">
        <path d="M50 30C35 14 20 22 30 33C36 39 50 34 50 30Z" fill="#FF6B8B" stroke="#181920" strokeWidth="3.5" />
        <path d="M50 30C65 14 80 22 70 33C64 39 50 34 50 30Z" fill="#FF6B8B" stroke="#181920" strokeWidth="3.5" />
        <rect x="20" y="42" width="60" height="44" rx="10" fill="#DCF878" stroke="#181920" strokeWidth="3.5" />
        <rect x="15" y="30" width="70" height="16" rx="7" fill="#CEB2FF" stroke="#181920" strokeWidth="3.5" />
        <rect x="44" y="30" width="12" height="56" fill="#FF6B8B" stroke="#181920" strokeWidth="3" />
      </svg>
    );
  }

  if (key === "🫶") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="tg-heartbeat">
        <circle cx="50" cy="50" r="38" fill="#FFF0F4" stroke="#181920" strokeWidth="3.5" />
        <path
          d="M50 74C50 74 22 57 22 39C22 30 29 24 37 24C43 24 47 27 50 31C53 27 57 24 63 24C71 24 78 30 78 39C78 57 50 74 50 74Z"
          fill="#FFA1B8"
          stroke="#181920"
          strokeWidth="3.5"
        />
        <text x="50" y="56" textAnchor="middle" fontSize="22" fontWeight="900" fill="#181920">
          🫶
        </text>
      </svg>
    );
  }

  // Fallback animated giant emoji
  return (
    <div
      style={{ fontSize: Math.round(size * 0.72), lineHeight: 1 }}
      className="tg-bounce inline-flex items-center justify-center select-none"
    >
      {emoji}
    </div>
  );
});
