"use client";

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  Check,
  CheckCheck,
  Copy,
  Download,
  FileText,
  Film,
  Gift,
  Image as ImageIcon,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Palette,
  Pause,
  Pencil,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Reply,
  Search,
  Send,
  Smile,
  Trash2,
  Upload,
  Video,
  VideoOff,
  Volume2,
  X,
} from "lucide-react";
import { MascotAvatar } from "./CartoonArt";
import {
  ANIMATED_EMOJI_KEYS,
  EMOJI_CATEGORIES,
  FULL_REACTION_EMOJIS,
  isSoloAnimatedEmoji,
  QUICK_REACTIONS,
  TelegramAnimatedEmoji,
} from "./TelegramEmojis";
import {
  ANIMATED_EMOJI_ASSETS,
  ANIMATED_EMOJI_CATEGORIES,
  type AnimatedEmojiAsset,
} from "@/lib/animatedEmojis";
import { formatFileSize } from "@/lib/media";
import { useWishIt } from "@/lib/store";
import type {
  ChatMessage,
  ChatMessageType,
  ChatReplyPreview,
  ChatThemeId,
  PartnerId,
  PartnerProfile,
  WishItem,
} from "@/types/wishit";

const COUPLE_STICKERS = [
  { emoji: "🐻💛", label: "Mochi Hug" },
  { emoji: "🐰✨", label: "Boba Cheer" },
  { emoji: "🎁🎉", label: "Gift Drop" },
  { emoji: "📚🔥", label: "Locked In" },
  { emoji: "☕🫂", label: "Coffee Date" },
  { emoji: "👑😎", label: "Power Couple" },
];

const CHAT_THEMES: Array<{
  id: ChatThemeId;
  name: string;
  preview: string;
  bgStyle: React.CSSProperties;
  isDark?: boolean;
}> = [
  {
    id: "classic",
    name: "Classic Dots",
    preview: "#FAF8F4",
    bgStyle: {
      backgroundColor: "var(--bg-canvas)",
      backgroundImage:
        "radial-gradient(var(--dot-color) 1.2px, transparent 1.2px)",
      backgroundSize: "22px 22px",
    },
  },
  {
    id: "matcha",
    name: "Matcha Bloom",
    preview: "linear-gradient(135deg, #F3FCE0 0%, #D9F7BE 100%)",
    bgStyle: {
      background:
        "linear-gradient(160deg, #F7FDE8 0%, #E7F9C8 50%, #DCF8C6 100%)",
    },
  },
  {
    id: "lilac",
    name: "Dreamy Lilac",
    preview: "linear-gradient(135deg, #F3E8FF 0%, #FDE2F3 100%)",
    bgStyle: {
      background:
        "linear-gradient(160deg, #F5EEFF 0%, #EDE1FF 52%, #FFEAF4 100%)",
    },
  },
  {
    id: "love-letters",
    name: "Love Letters",
    preview: "linear-gradient(135deg, #FFF0F3 0%, #FFE2D1 100%)",
    bgStyle: {
      background:
        "linear-gradient(160deg, #FFF2F5 0%, #FFE4EC 50%, #FFEADF 100%)",
    },
  },
  {
    id: "galaxy",
    name: "Midnight Galaxy",
    preview: "linear-gradient(135deg, #131129 0%, #2B194D 100%)",
    bgStyle: {
      background:
        "radial-gradient(circle at 20% 20%, rgba(185,123,255,0.22) 0%, transparent 45%), radial-gradient(circle at 80% 75%, rgba(92,225,230,0.16) 0%, transparent 45%), linear-gradient(160deg, #0D0E17 0%, #1B1632 55%, #121321 100%)",
    },
    isDark: true,
  },
];

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function formatDayLabel(iso: string) {
  try {
    const d = new Date(iso);
    const today = new Date();
    const yest = new Date();
    yest.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yest.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function formatClockSec(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const VoiceNotePlayer = memo(function VoiceNotePlayer({
  url,
  durationSec,
}: {
  url: string;
  durationSec?: number;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [totalSec, setTotalSec] = useState(durationSec || 0);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.playbackRate = speed;
      void el.play();
    }
  };

  const cycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next: 1 | 1.5 | 2 = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    setSpeed(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  return (
    <div className="flex items-center gap-2.5 min-w-[200px]">
      <audio
        ref={audioRef}
        src={url}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setTotalSec(Math.round(d));
        }}
        onTimeUpdate={(e) => {
          const d = e.currentTarget.duration || totalSec || 1;
          setProgress(Math.min(100, (e.currentTarget.currentTime / d) * 100));
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setProgress(0);
        }}
      />

      <button
        type="button"
        onClick={togglePlay}
        className="w-9 h-9 rounded-full bg-[#181920] text-[var(--accent-lime)] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
        aria-label={playing ? "Pause voice note" : "Play voice note"}
      >
        {playing ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="h-2 rounded-full bg-black/15 overflow-hidden">
          <div
            className="h-full bg-[#181920] rounded-full transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] font-bold opacity-75 mt-1">
          <span>🎙️ {formatClockSec(totalSec)}</span>
          <button
            type="button"
            onClick={cycleSpeed}
            className="px-1.5 py-0.2 rounded-full bg-black/10 font-black cursor-pointer"
          >
            {speed}x
          </button>
        </div>
      </div>
    </div>
  );
});

const MessageBubble = memo(function MessageBubble({
  msg,
  isMe,
  isSelected,
  isClusterTop,
  isClusterBottom,
  senderProfile,
  partnerDisplayName,
  sharedWish,
  isSeenByPartner,
  isPlayingMockVoice,
  animateEnter,
  onToggleMockVoice,
  onReact,
  onHoldMenu,
  onSwipeReply,
  onOpenLightbox,
  onJumpToReply,
}: {
  msg: ChatMessage;
  isMe: boolean;
  isSelected: boolean;
  isClusterTop: boolean;
  isClusterBottom: boolean;
  senderProfile: PartnerProfile;
  partnerDisplayName: string;
  sharedWish?: WishItem;
  isSeenByPartner: boolean;
  isPlayingMockVoice: boolean;
  animateEnter: boolean;
  onToggleMockVoice: (id: string) => void;
  onReact: (id: string, emoji: string) => void;
  onHoldMenu: (msg: ChatMessage) => void;
  onSwipeReply: (msg: ChatMessage) => void;
  onOpenLightbox: (msg: ChatMessage) => void;
  onJumpToReply: (id: string) => void;
}) {
  const [heartPop, setHeartPop] = useState(false);
  const [downloadingDoc, setDownloadingDoc] = useState(false);

  // Refs for zero-re-render 60fps swipe-to-reply + long-press hold
  const slideRef = useRef<HTMLDivElement | null>(null);
  const replyIconRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<{
    startX: number;
    startY: number;
    active: boolean;
    swiping: boolean;
    dx: number;
    holdTimer: number | null;
    triggeredHold: boolean;
  }>({
    startX: 0,
    startY: 0,
    active: false,
    swiping: false,
    dx: 0,
    holdTimer: null,
    triggeredHold: false,
  });
  const lastTapRef = useRef(0);

  const clearHoldTimer = () => {
    if (gestureRef.current.holdTimer !== null) {
      window.clearTimeout(gestureRef.current.holdTimer);
      gestureRef.current.holdTimer = null;
    }
  };

  const resetSlideVisual = () => {
    if (slideRef.current) {
      slideRef.current.style.transition =
        "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)";
      slideRef.current.style.transform = "translate3d(0, 0, 0)";
    }
    if (replyIconRef.current) {
      replyIconRef.current.style.opacity = "0";
      replyIconRef.current.style.transform = "scale(0.5)";
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (msg.unsent || e.button === 2) return;
    clearHoldTimer();
    gestureRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      active: true,
      swiping: false,
      dx: 0,
      holdTimer: window.setTimeout(() => {
        gestureRef.current.triggeredHold = true;
        gestureRef.current.active = false;
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(18);
        }
        onHoldMenu(msg);
      }, 370),
      triggeredHold: false,
    };
    if (slideRef.current) {
      slideRef.current.style.transition = "none";
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const g = gestureRef.current;
    if (!g.active) return;

    const rawDx = e.clientX - g.startX;
    const rawDy = e.clientY - g.startY;

    if (Math.abs(rawDx) > 8 || Math.abs(rawDy) > 8) {
      clearHoldTimer();
    }

    // Lock horizontal swipe only if motion is clearly horizontal
    if (!g.swiping) {
      if (Math.abs(rawDx) > 10 && Math.abs(rawDx) > Math.abs(rawDy) * 1.25) {
        g.swiping = true;
      } else if (Math.abs(rawDy) > 12) {
        g.active = false;
        return;
      }
    }

    if (g.swiping) {
      // Allow swiping right on partner messages and left on own messages (or right on any)
      const clampedDx = isMe
        ? Math.max(-68, Math.min(28, rawDx))
        : Math.min(68, Math.max(-18, rawDx));
      g.dx = clampedDx;

      if (slideRef.current) {
        slideRef.current.style.transform = `translate3d(${clampedDx}px, 0, 0)`;
      }
      if (replyIconRef.current) {
        const progress = Math.min(1, Math.abs(clampedDx) / 50);
        replyIconRef.current.style.opacity = String(progress);
        replyIconRef.current.style.transform = `scale(${0.5 + progress * 0.5})`;
      }
    }
  };

  const handlePointerUpOrCancel = () => {
    const g = gestureRef.current;
    clearHoldTimer();
    const shouldReply = g.swiping && Math.abs(g.dx) >= 48;
    const wasTap = !g.swiping && !g.triggeredHold && g.active;
    g.active = false;
    g.swiping = false;
    g.dx = 0;

    resetSlideVisual();

    if (shouldReply) {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(14);
      }
      onSwipeReply(msg);
      return;
    }

    if (wasTap) {
      const now = Date.now();
      if (now - lastTapRef.current < 260) {
        onReact(msg.id, "❤️");
        setHeartPop(true);
        setTimeout(() => setHeartPop(false), 650);
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    }
  };

  const handleDownloadDocument = async (
    e: React.MouseEvent,
    url?: string,
    fileName?: string
  ) => {
    e.stopPropagation();
    if (!url || downloadingDoc) return;
    setDownloadingDoc(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName || "wishit-document";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    } catch {
      const fallbackUrl = url.includes("/upload/")
        ? url.replace("/upload/", "/upload/fl_attachment/")
        : url;
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingDoc(false);
    }
  };

  const reactionList = useMemo(() => {
    if (msg.reactions && Object.keys(msg.reactions).length > 0) {
      return Object.values(msg.reactions);
    }
    return msg.reaction ? [msg.reaction] : [];
  }, [msg.reactions, msg.reaction]);

  const radiusClass = isMe
    ? `${isClusterTop ? "rounded-tr-[22px]" : "rounded-tr-[7px]"} ${
        isClusterBottom ? "rounded-br-[6px]" : "rounded-br-[7px]"
      } rounded-l-[22px]`
    : `${isClusterTop ? "rounded-tl-[22px]" : "rounded-tl-[7px]"} ${
        isClusterBottom ? "rounded-bl-[6px]" : "rounded-bl-[7px]"
      } rounded-r-[22px]`;

  const stickerSymbol = msg.stickerText || msg.text;
  const isAnimatedWebpSticker =
    msg.type === "sticker" && stickerSymbol.startsWith("/animated-emojis/");
  const isTelegramAnimated =
    msg.type === "sticker" &&
    !isAnimatedWebpSticker &&
    isSoloAnimatedEmoji(stickerSymbol);

  const activeId = isMe ? msg.sender : msg.sender === "alex" ? "sam" : "alex";
  const replyTargetLabel = msg.replyTo
    ? msg.replyTo.sender === activeId
      ? "Yourself"
      : partnerDisplayName
    : "";

  return (
    <div
      id={`msg-${msg.id}`}
      style={{ contain: "layout style" }}
      className={`cv-auto relative flex items-end gap-2 ${
        animateEnter ? "animate-msg-in" : ""
      } ${isMe ? "justify-end" : "justify-start"} ${
        isClusterBottom ? "mb-2" : "mb-0.5"
      }`}
    >
      {/* Reply Swipe Icon Indicator behind bubble */}
      <div
        ref={replyIconRef}
        style={{ opacity: 0, transform: "scale(0.5)" }}
        className={`absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[var(--accent-purple)] text-[#181920] flex items-center justify-center pointer-events-none shadow-sm ${
          isMe ? "right-2" : "left-9"
        }`}
      >
        <Reply className="w-4 h-4" />
      </div>

      {!isMe && (
        <div className="w-7 shrink-0 flex justify-center">
          {isClusterBottom ? (
            senderProfile.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={senderProfile.photoUrl}
                alt={senderProfile.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full border border-[var(--border-strong)] object-cover"
              />
            ) : (
              <MascotAvatar mascot={senderProfile.mascot} size={28} />
            )
          ) : null}
        </div>
      )}

      {/* Draggable / Holdable Bubble Wrapper */}
      <div
        ref={slideRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onContextMenu={(e) => {
          if (msg.unsent) return;
          e.preventDefault();
          onHoldMenu(msg);
        }}
        style={{ touchAction: "pan-y", willChange: "transform" }}
        className={`max-w-[82%] sm:max-w-[64%] min-w-0 relative flex flex-col select-none ${
          isMe ? "items-end" : "items-start"
        }`}
      >
        {msg.type === "sticker" && !msg.unsent ? (
          <div
            className={`py-1 px-2 cursor-pointer transition-transform ${
              isSelected ? "scale-110" : ""
            }`}
          >
            {isAnimatedWebpSticker ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={stickerSymbol}
                alt={msg.text || "Animated emoji"}
                width={84}
                height={84}
                loading="lazy"
                decoding="async"
                className="w-20 h-20 object-contain select-none"
              />
            ) : isTelegramAnimated ? (
              <TelegramAnimatedEmoji emoji={stickerSymbol} size={78} />
            ) : (
              <span className="text-5xl sm:text-6xl inline-block tg-bounce">
                {stickerSymbol}
              </span>
            )}
          </div>
        ) : (
          <div
            className={`relative max-w-full min-w-0 overflow-hidden px-3.5 py-2.5 cursor-pointer ${radiusClass} ${
              isSelected ? "ring-2 ring-[var(--accent-purple)] ring-offset-1" : ""
            } ${
              msg.unsent
                ? "theme-surface-soft border border-[var(--border-ink)] italic opacity-65"
                : isMe
                  ? "bg-[var(--accent-lime)] text-[#181920] shadow-xs"
                  : "bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-ink)] shadow-xs"
            }`}
          >
            {/* Double-tap heart burst */}
            <AnimatePresence>
              {heartPop && (
                <motion.span
                  initial={{ scale: 0.4, opacity: 1, y: 0 }}
                  animate={{ scale: 1.85, opacity: 0, y: -30 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                  className="absolute inset-0 flex items-center justify-center text-3xl pointer-events-none z-20"
                >
                  ❤️
                </motion.span>
              )}
            </AnimatePresence>

            {/* Quoted Reply Block (supports self-reply and partner-reply!) */}
            {!msg.unsent && msg.replyTo && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onJumpToReply(msg.replyTo!.id);
                }}
                className="w-full text-left mb-1.5 px-2.5 py-1.5 rounded-xl bg-black/8 border-l-[3px] border-[#9D7BFF] text-[11px] cursor-pointer block min-w-0"
              >
                <div className="font-black text-[#7E22CE] truncate">
                  {replyTargetLabel}
                </div>
                <div className="truncate opacity-80 font-semibold">
                  {msg.replyTo.preview}
                </div>
              </button>
            )}

            {/* Message Content */}
            {msg.unsent ? (
              <p className="text-xs font-semibold">🚫 Message unsent</p>
            ) : msg.type === "image" && msg.mediaUrl ? (
              <div className="space-y-1.5">
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox(msg);
                  }}
                  className="relative rounded-2xl overflow-hidden border border-black/10 max-w-[245px] bg-black/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={msg.mediaUrl}
                    alt={msg.mediaName || "Shared photo"}
                    className="w-full max-h-68 object-cover"
                    loading="lazy"
                  />
                  {msg.uploadProgress !== undefined && (
                    <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center text-white text-xs font-black">
                      <span>Sending {msg.uploadProgress}%</span>
                      <div className="w-24 h-1.5 bg-white/25 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent-lime)]"
                          style={{ width: `${msg.uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
                {msg.text && msg.text !== msg.mediaName && (
                  <p className="text-[13px] sm:text-sm font-medium leading-snug break-words">
                    {msg.text}
                  </p>
                )}
              </div>
            ) : msg.type === "video" && msg.mediaUrl ? (
              <div className="space-y-1.5">
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox(msg);
                  }}
                  className="relative rounded-2xl overflow-hidden border border-black/10 max-w-[255px] bg-black"
                >
                  <video
                    src={msg.mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full max-h-64 object-cover"
                    onClick={(e) => e.stopPropagation()}
                  />
                  {msg.uploadProgress !== undefined && (
                    <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-white text-xs font-black">
                      Uploading video {msg.uploadProgress}%...
                    </div>
                  )}
                </div>
                {msg.text && msg.text !== msg.mediaName && (
                  <p className="text-[13px] sm:text-sm font-medium leading-snug break-words">
                    {msg.text}
                  </p>
                )}
              </div>
            ) : msg.type === "audio" && msg.mediaUrl ? (
              <div>
                <VoiceNotePlayer
                  url={msg.mediaUrl}
                  durationSec={msg.voiceDurationSec}
                />
                {msg.uploadProgress !== undefined && (
                  <div className="text-[10px] font-black mt-1 opacity-75">
                    Sending voice {msg.uploadProgress}%...
                  </div>
                )}
              </div>
            ) : msg.type === "document" ? (
              <button
                type="button"
                onClick={(e) =>
                  void handleDownloadDocument(
                    e,
                    msg.mediaUrl,
                    msg.mediaName || msg.text
                  )
                }
                className="flex items-center gap-2.5 p-2 rounded-2xl theme-surface-soft border border-[var(--border-ink)] w-full max-w-[235px] sm:max-w-[285px] min-w-0 overflow-hidden text-left cursor-pointer"
              >
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple)] text-[#181920] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <div className="text-xs font-extrabold truncate">
                    {msg.mediaName || msg.text}
                  </div>
                  <div className="text-[10px] font-bold opacity-65 truncate">
                    {msg.uploadProgress !== undefined
                      ? `Uploading ${msg.uploadProgress}%...`
                      : downloadingDoc
                        ? "Downloading..."
                        : `${formatFileSize(msg.mediaSize) || "File"} · Tap to download`}
                  </div>
                </div>
                <Download className="w-4 h-4 opacity-65 shrink-0" />
              </button>
            ) : msg.type === "wish-share" && sharedWish ? (
              <div className="space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-[#7E22CE] flex items-center gap-1">
                  <Gift className="w-3.5 h-3.5" /> Shared Wish
                </div>
                <div className="p-2.5 rounded-2xl theme-surface-soft border border-[var(--border-ink)] flex items-center gap-2.5">
                  <span className="text-2xl">{sharedWish.emoji}</span>
                  <div className="min-w-0">
                    <div className="font-extrabold text-xs truncate">
                      {sharedWish.title}
                    </div>
                    <div className="text-[11px] font-bold opacity-65">
                      ${sharedWish.price} ·{" "}
                      {sharedWish.status === "granted"
                        ? "Granted! 💖"
                        : "On Wishlist"}
                    </div>
                  </div>
                </div>
              </div>
            ) : msg.type === "voice-mock" ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMockVoice(msg.id);
                }}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full bg-[#181920] text-[var(--accent-lime)] flex items-center justify-center shrink-0">
                  <Volume2 className="w-4 h-4" />
                </span>
                <div className="text-left">
                  <div className="flex items-center gap-0.5 h-4">
                    {[4, 10, 7, 13, 9, 14, 6, 11, 5, 8].map((h, i) => (
                      <span
                        key={i}
                        style={{ height: isPlayingMockVoice ? h + 2 : h }}
                        className="w-1 rounded-full bg-current"
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold opacity-70">
                    0:0{msg.voiceDurationSec || 6} · Sample voice
                  </span>
                </div>
              </button>
            ) : (
              <p className="text-[14px] sm:text-[15px] font-medium leading-[1.38] break-words whitespace-pre-wrap">
                {msg.text}
              </p>
            )}

            {(isClusterBottom || msg.type !== "text") && (
              <div className="mt-1 flex items-center justify-end gap-1 text-[9px] font-bold opacity-55">
                <span>{formatTime(msg.createdAt)}</span>
                {isMe && !msg.unsent && (
                  msg.uploadProgress !== undefined ? (
                    <span>⏳</span>
                  ) : isSeenByPartner ? (
                    <CheckCheck className="w-3 h-3 text-[#7E22CE]" />
                  ) : (
                    <Check className="w-3 h-3" />
                  )
                )}
              </div>
            )}
          </div>
        )}

        {/* Reaction Badge */}
        {reactionList.length > 0 && !msg.unsent && (
          <div
            className={`-mt-2 z-10 px-1.5 py-0.5 rounded-full theme-surface border border-[var(--border-ink)] text-xs shadow-xs ${
              isMe ? "mr-2" : "ml-2"
            }`}
          >
            {reactionList.join("")}
          </div>
        )}
      </div>
    </div>
  );
});

const ChatComposer = memo(function ChatComposer({
  activeUser,
  partnerDisplayName,
  isGlassDark,
  wishes,
  replyTo,
  pendingMedia,
  onClearReply,
  onSetPendingMedia,
  onSendMessage,
  onSendMediaMessage,
  onSetTypingStatus,
  onSentScroll,
  onRecordingError,
}: {
  activeUser: PartnerId;
  partnerDisplayName: string;
  isGlassDark: boolean;
  wishes: WishItem[];
  replyTo: ChatReplyPreview | null;
  pendingMedia: {
    file: File;
    kind: "image" | "video" | "document";
    previewUrl?: string;
  } | null;
  onClearReply: () => void;
  onSetPendingMedia: (
    next: {
      file: File;
      kind: "image" | "video" | "document";
      previewUrl?: string;
    } | null
  ) => void;
  onSendMessage: (
    text: string,
    opts?: {
      type?: ChatMessageType;
      wishId?: string;
      stickerText?: string;
      replyTo?: ChatReplyPreview;
    }
  ) => Promise<boolean>;
  onSendMediaMessage: (opts: {
    file: Blob;
    fileName: string;
    mimeType: string;
    kind: "image" | "video" | "audio" | "document";
    caption?: string;
    durationSec?: number;
    replyTo?: ChatReplyPreview;
  }) => Promise<boolean>;
  onSetTypingStatus: (mode: "typing" | "recording" | null) => void;
  onSentScroll: () => void;
  onRecordingError: (msg: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [drawerMode, setDrawerMode] = useState<
    "none" | "attach" | "emojis" | "wishes"
  >("none");
  const [emojiTab, setEmojiTab] = useState<"animated" | "emojis" | "stickers">(
    "animated"
  );
  const [animatedPack, setAnimatedPack] = useState<
    AnimatedEmojiAsset["category"] | "Classics"
  >("Love & Cute");
  const [emojiSearch, setEmojiSearch] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  const filteredAnimatedAssets = useMemo(() => {
    const q = emojiSearch.trim().toLowerCase();
    if (q) {
      return ANIMATED_EMOJI_ASSETS.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
      ).slice(0, 24);
    }
    if (animatedPack === "Classics") return [];
    return ANIMATED_EMOJI_ASSETS.filter(
      (item) => item.category === animatedPack
    );
  }, [animatedPack, emojiSearch]);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recLevels, setRecLevels] = useState<number[]>([6, 12, 8, 16, 10, 14, 7]);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recStartRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      onSetTypingStatus(null);
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      recStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [onSetTypingStatus]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [draft]);

  const handleDraftChange = (val: string) => {
    setDraft(val);
    onSetTypingStatus(val.trim() ? "typing" : null);
  };

  const handlePickFile = (
    file: File | undefined,
    kind: "image" | "video" | "document"
  ) => {
    if (!file) return;
    setDrawerMode("none");
    const previewUrl =
      kind === "image" || kind === "video" ? URL.createObjectURL(file) : undefined;
    onSetPendingMedia({ file, kind, previewUrl });
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const item = Array.from(e.clipboardData.items).find((i) =>
      i.type.startsWith("image/")
    );
    const file = item?.getAsFile();
    if (file) {
      e.preventDefault();
      handlePickFile(file, "image");
    }
  };

  const submitMessage = async () => {
    if (sending) return;

    if (pendingMedia) {
      const target = pendingMedia;
      const caption = draft.trim();
      onSetPendingMedia(null);
      setDraft("");
      onSetTypingStatus(null);
      setSending(true);
      onSentScroll();
      await onSendMediaMessage({
        file: target.file,
        fileName: target.file.name,
        mimeType: target.file.type || "application/octet-stream",
        kind: target.kind,
        caption,
        replyTo: replyTo || undefined,
      });
      if (target.previewUrl) URL.revokeObjectURL(target.previewUrl);
      onClearReply();
      setSending(false);
      return;
    }

    const text = draft.trim();
    if (!text) return;
    setDraft("");
    onSetTypingStatus(null);
    setSending(true);
    const currentReply = replyTo || undefined;
    onClearReply();
    onSentScroll();
    await onSendMessage(text, { type: "text", replyTo: currentReply });
    setSending(false);
  };

  const startVoiceRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onRecordingError("Voice recording isn’t supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      recStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 96000 })
        : new MediaRecorder(stream, { audioBitsPerSecond: 96000 });

      recChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recChunksRef.current.push(ev.data);
      };
      recorder.start(200);
      recorderRef.current = recorder;
      recStartRef.current = Date.now();
      setRecSeconds(0);
      setIsRecording(true);
      onSetTypingStatus("recording");

      recTimerRef.current = window.setInterval(() => {
        const secs = Math.floor((Date.now() - recStartRef.current) / 1000);
        setRecSeconds(secs);
        setRecLevels(
          Array.from({ length: 7 }, () => 5 + Math.floor(Math.random() * 14))
        );
      }, 220);
    } catch {
      onRecordingError("Microphone permission denied. Allow mic access to record voice notes.");
    }
  };

  const stopVoiceRecording = (sendIt: boolean) => {
    const recorder = recorderRef.current;
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    onSetTypingStatus(null);
    setIsRecording(false);

    if (!recorder) return;
    const durationSec = Math.max(
      1,
      Math.round((Date.now() - recStartRef.current) / 1000)
    );

    recorder.onstop = () => {
      const mime = recorder.mimeType || "audio/webm";
      const blob = new Blob(recChunksRef.current, { type: mime });
      recStreamRef.current?.getTracks().forEach((t) => t.stop());
      recStreamRef.current = null;
      recorderRef.current = null;

      if (sendIt && blob.size > 0) {
        const ext = mime.includes("mp4") ? "m4a" : "webm";
        onSentScroll();
        void onSendMediaMessage({
          file: blob,
          fileName: `voice-note-${Date.now()}.${ext}`,
          mimeType: mime,
          kind: "audio",
          durationSec,
          replyTo: replyTo || undefined,
        });
        onClearReply();
      }
    };

    try {
      recorder.stop();
    } catch {
      recStreamRef.current?.getTracks().forEach((t) => t.stop());
    }
  };

  return (
    <div
      className={`shrink-0 backdrop-blur-md pb-[env(safe-area-inset-bottom)] transition-colors ${
        isGlassDark
          ? "bg-black/30 text-white border-t border-white/15"
          : "bg-[var(--bg-canvas)]/55 text-[var(--ink)] border-t border-[var(--border-ink)]"
      }`}
    >
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handlePickFile(e.target.files?.[0], "image");
          e.target.value = "";
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          handlePickFile(e.target.files?.[0], "video");
          e.target.value = "";
        }}
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.zip,.ppt,.pptx,.xls,.xlsx,application/*"
        className="hidden"
        onChange={(e) => {
          handlePickFile(e.target.files?.[0], "document");
          e.target.value = "";
        }}
      />

      {/* Attachment / Telegram Animated Emojis / Emoji & Sticker Tray */}
      <AnimatePresence>
        {drawerMode !== "none" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: SMOOTH_EASE }}
            className="border-b border-[var(--border-ink)] bg-[var(--surface-soft)] p-3"
          >
            {drawerMode === "attach" && (
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="p-2.5 rounded-2xl bg-[var(--tint-lime)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer active:scale-95 transition-transform"
                >
                  <ImageIcon className="w-5 h-5 text-[#181920]" />
                  Photo
                </button>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="p-2.5 rounded-2xl bg-[var(--tint-pink)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer active:scale-95 transition-transform"
                >
                  <Film className="w-5 h-5 text-[#E11D48]" />
                  Video
                </button>
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  className="p-2.5 rounded-2xl bg-[var(--tint-cyan)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer active:scale-95 transition-transform"
                >
                  <FileText className="w-5 h-5 text-[#0284C7]" />
                  Document
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerMode("wishes")}
                  className="p-2.5 rounded-2xl bg-[var(--tint-purple)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer active:scale-95 transition-transform"
                >
                  <Gift className="w-5 h-5 text-[#7E22CE]" />
                  Wish
                </button>
              </div>
            )}

            {drawerMode === "emojis" && (
              <div className="space-y-2.5">
                {/* Tray Sub-Tabs */}
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "animated", label: "✨ Animated" },
                      { id: "emojis", label: "😊 Emojis" },
                      { id: "stickers", label: "🐻 Stickers" },
                    ] as const
                  ).map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setEmojiTab(t.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold border border-[var(--border-ink)] cursor-pointer ${
                        emojiTab === t.id
                          ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
                          : "theme-surface"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {emojiTab === "animated" && (
                  <div className="space-y-2">
                    {/* Search + Category Pills (renders 1 category at a time for low-end mobile smoothness) */}
                    <div className="flex items-center gap-1.5">
                      <div className="relative flex-1 min-w-0">
                        <Search className="w-3.5 h-3.5 theme-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={emojiSearch}
                          onChange={(e) => setEmojiSearch(e.target.value)}
                          placeholder="Search animated emojis..."
                          className="w-full pl-8 pr-7 py-1.5 rounded-full theme-surface border border-[var(--border-ink)] text-[11px] font-semibold outline-none focus:ring-1 focus:ring-[var(--accent-purple)]"
                        />
                        {emojiSearch && (
                          <button
                            type="button"
                            onClick={() => setEmojiSearch("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 theme-muted hover:opacity-80 cursor-pointer"
                            aria-label="Clear search"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {!emojiSearch.trim() && (
                      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                        {ANIMATED_EMOJI_CATEGORIES.map((cat) => (
                          <button
                            type="button"
                            key={cat}
                            onClick={() => setAnimatedPack(cat)}
                            className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border border-[var(--border-ink)] cursor-pointer transition-colors ${
                              animatedPack === cat
                                ? "bg-[var(--accent-purple)] text-[#181920]"
                                : "theme-surface theme-muted"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setAnimatedPack("Classics")}
                          className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border border-[var(--border-ink)] cursor-pointer transition-colors ${
                            animatedPack === "Classics"
                              ? "bg-[var(--accent-purple)] text-[#181920]"
                              : "theme-surface theme-muted"
                          }`}
                        >
                          ✨ Classics
                        </button>
                      </div>
                    )}

                    {animatedPack === "Classics" && !emojiSearch.trim() ? (
                      <div className="grid grid-cols-5 gap-2 max-h-44 overflow-y-auto py-1">
                        {ANIMATED_EMOJI_KEYS.map((em) => (
                          <button
                            type="button"
                            key={em}
                            onClick={() => {
                              onSentScroll();
                              void onSendMessage(em, {
                                type: "sticker",
                                stickerText: em,
                                replyTo: replyTo || undefined,
                              });
                              onClearReply();
                              setDrawerMode("none");
                            }}
                            className="p-2 rounded-2xl theme-surface border border-[var(--border-ink)] flex items-center justify-center hover:bg-[var(--tint-lime)] cursor-pointer active:scale-90 transition-transform"
                            title="Send animated emoji"
                          >
                            <TelegramAnimatedEmoji emoji={em} size={42} />
                          </button>
                        ))}
                      </div>
                    ) : filteredAnimatedAssets.length === 0 ? (
                      <div className="py-6 text-center text-xs font-bold theme-muted">
                        No animated emojis matched &ldquo;{emojiSearch}&rdquo;
                      </div>
                    ) : (
                      <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-44 overflow-y-auto py-1 pr-0.5">
                        {filteredAnimatedAssets.map((asset) => (
                          <button
                            type="button"
                            key={asset.id}
                            onClick={() => {
                              onSentScroll();
                              void onSendMessage(asset.label, {
                                type: "sticker",
                                stickerText: asset.src,
                                replyTo: replyTo || undefined,
                              });
                              onClearReply();
                              setDrawerMode("none");
                            }}
                            className="p-1.5 rounded-2xl theme-surface border border-[var(--border-ink)] flex items-center justify-center hover:bg-[var(--tint-lime)] cursor-pointer active:scale-90 transition-transform"
                            title={asset.label}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={asset.src}
                              alt={asset.label}
                              width={44}
                              height={44}
                              loading="lazy"
                              decoding="async"
                              className="w-11 h-11 object-contain select-none"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {emojiTab === "emojis" && (
                  <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                    {EMOJI_CATEGORIES.map((cat) => (
                      <div key={cat.label}>
                        <div className="text-[10px] font-black uppercase tracking-wider theme-muted mb-1">
                          {cat.label}
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          {cat.emojis.map((em) => (
                            <button
                              type="button"
                              key={em}
                              onClick={() =>
                                handleDraftChange(`${draft}${em}`)
                              }
                              className="h-8 rounded-xl hover:bg-[var(--surface)] text-lg flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {emojiTab === "stickers" && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar">
                    {COUPLE_STICKERS.map((st) => (
                      <button
                        type="button"
                        key={st.label}
                        onClick={() => {
                          onSentScroll();
                          void onSendMessage(st.label, {
                            type: "sticker",
                            stickerText: st.emoji,
                            replyTo: replyTo || undefined,
                          });
                          onClearReply();
                          setDrawerMode("none");
                        }}
                        className="px-3 py-2 rounded-2xl theme-surface border border-[var(--border-ink)] flex flex-col items-center shrink-0 cursor-pointer hover:bg-[var(--accent-lime)] active:scale-95 transition-transform"
                      >
                        <span className="text-2xl">{st.emoji}</span>
                        <span className="text-[10px] font-extrabold mt-0.5">
                          {st.label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {drawerMode === "wishes" && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {wishes.slice(0, 8).map((w) => (
                  <button
                    type="button"
                    key={w.id}
                    onClick={() => {
                      onSentScroll();
                      void onSendMessage(`Check out ${w.title}`, {
                        type: "wish-share",
                        wishId: w.id,
                      });
                      setDrawerMode("none");
                    }}
                    className="px-3 py-1.5 rounded-full theme-surface border border-[var(--border-ink)] text-xs font-bold shrink-0 hover:bg-[var(--accent-lime)] hover:text-[#181920] cursor-pointer"
                  >
                    {w.emoji} {w.title}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quoted Reply Bar (accurate Self vs Partner label!) */}
      {replyTo && (
        <div className="px-3.5 py-2 border-b border-[var(--border-ink)] bg-[var(--tint-purple)] flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0 border-l-[3px] border-[#7E22CE] pl-2.5">
            <div className="font-black text-[#7E22CE]">
              Replying to{" "}
              {replyTo.sender === activeUser ? "yourself" : partnerDisplayName}
            </div>
            <div className="truncate font-semibold opacity-80">
              {replyTo.preview}
            </div>
          </div>
          <button
            type="button"
            onClick={onClearReply}
            className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pending Media Preview */}
      {pendingMedia && (
        <div className="px-3.5 py-2 border-b border-[var(--border-ink)] bg-[var(--tint-lime)] text-[#181920] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            {pendingMedia.kind === "image" && pendingMedia.previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pendingMedia.previewUrl}
                alt="Preview"
                className="w-10 h-10 rounded-xl object-cover border border-black/20"
              />
            ) : (
              <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
                {pendingMedia.kind === "video" ? (
                  <Film className="w-4 h-4" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
              </span>
            )}
            <div className="min-w-0">
              <div className="font-black truncate">{pendingMedia.file.name}</div>
              <div className="text-[10px] font-bold opacity-70">
                {formatFileSize(pendingMedia.file.size)} · Ready to send
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (pendingMedia.previewUrl) URL.revokeObjectURL(pendingMedia.previewUrl);
              onSetPendingMedia(null);
            }}
            className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Composer Input or Recording Bar */}
      {isRecording ? (
        <div className="p-2.5 sm:p-3 bg-[#FFE4EC] text-[#181920] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => stopVoiceRecording(false)}
            className="w-10 h-10 rounded-full bg-white border border-black/15 flex items-center justify-center text-[#EF4444] cursor-pointer shrink-0 active:scale-95 transition-transform"
            title="Cancel recording"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <div className="flex-1 flex items-center justify-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] animate-pulse" />
            <span className="text-xs font-black tabular-nums">
              {formatClockSec(recSeconds)}
            </span>
            <div className="flex items-center gap-1 h-5">
              {recLevels.map((h, i) => (
                <span
                  key={i}
                  style={{ height: h }}
                  className="w-1 rounded-full bg-[#181920] transition-[height] duration-150"
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => stopVoiceRecording(true)}
            className="px-4 py-2.5 rounded-full bg-[#181920] text-[#DCF878] text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95 transition-transform"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitMessage();
          }}
          className="px-2.5 py-2.5 sm:px-3.5 sm:py-3 flex items-end gap-1.5 sm:gap-2"
        >
          <button
            type="button"
            onClick={() =>
              setDrawerMode((m) => (m === "attach" ? "none" : "attach"))
            }
            className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-90 ${
              drawerMode === "attach"
                ? "bg-[var(--accent-purple)] text-[#181920] border-transparent rotate-45"
                : isGlassDark
                  ? "bg-white/15 text-white border-white/20 hover:bg-white/25"
                  : "bg-[var(--surface)]/75 text-[var(--ink)] border-[var(--border-ink)]"
            }`}
            title="Attach Photo, Video, Document or Wish"
          >
            <Plus className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setDrawerMode((m) => (m === "emojis" ? "none" : "emojis"))
            }
            className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform ${
              drawerMode === "emojis"
                ? "bg-[var(--accent-lime)] text-[#181920] border-transparent"
                : isGlassDark
                  ? "bg-white/15 text-white border-white/20 hover:bg-white/25"
                  : "bg-[var(--surface)]/75 text-[var(--ink)] border-[var(--border-ink)]"
            }`}
            title="Animated Emojis & Stickers"
          >
            <Smile className="w-4 h-4" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onPaste={handlePaste}
            onChange={(e) => handleDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                typeof window !== "undefined" &&
                window.innerWidth >= 768
              ) {
                e.preventDefault();
                void submitMessage();
              }
            }}
            placeholder={
              pendingMedia
                ? "Add a caption..."
                : `Message ${partnerDisplayName}...`
            }
            className={`flex-1 min-w-0 max-h-28 px-4 py-2.5 rounded-[22px] border text-[14px] font-medium leading-snug resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)] ${
              isGlassDark
                ? "bg-white/16 text-white placeholder:text-white/70 border-white/20"
                : "bg-[var(--surface)]/75 text-[var(--ink)] border-[var(--border-ink)]"
            }`}
          />

          {draft.trim() || pendingMedia ? (
            <button
              type="submit"
              disabled={sending}
              className="w-10 h-10 rounded-full bg-[var(--surface-dark)] text-[var(--accent-lime)] border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-60 active:scale-90 transition-transform"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void startVoiceRecording()}
              className="w-10 h-10 rounded-full bg-[var(--accent-lime)] text-[#181920] border border-[var(--border-strong)] flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
              title="Record voice note"
              aria-label="Record voice note"
            >
              <Mic className="w-4 h-4" />
            </button>
          )}
        </form>
      )}
    </div>
  );
});

export function ConnectLounge({ onBack }: { onBack?: () => void }) {
  const {
    activeUser,
    partnerUser,
    partners,
    messages,
    wishes,
    typing,
    chatTheme = "classic",
    chatWallpaperUrl,
    setChatTheme,
    uploadChatWallpaper,
    updatePartnerName,
    sendMessage,
    sendMediaMessage,
    reactToMessage,
    unsendMessage,
    markMessagesSeen,
    setTypingStatus,
    authError,
    clearAuthError,
    cloudMode,
  } = useWishIt();

  const me = partners[activeUser];
  const partner = partners[partnerUser];
  const myDisplayName = me.nickname || me.name;
  const partnerDisplayName = partner.nickname || partner.name;

  const [desktopFullscreen, setDesktopFullscreen] = useState(false);
  const [holdMsg, setHoldMsg] = useState<ChatMessage | null>(null);
  const [showAllReactions, setShowAllReactions] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [uploadingWall, setUploadingWall] = useState(false);

  const [replyTo, setReplyTo] = useState<ChatReplyPreview | null>(null);
  const [pendingMedia, setPendingMedia] = useState<{
    file: File;
    kind: "image" | "video" | "document";
    previewUrl?: string;
  } | null>(null);
  const [lightboxMsg, setLightboxMsg] = useState<ChatMessage | null>(null);
  const [recError, setRecError] = useState<string | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const [callPreview, setCallPreview] = useState<"none" | "voice" | "video">("none");
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wallpaperInputRef = useRef<HTMLInputElement | null>(null);
  const [initialMountCount] = useState(() => messages.length);
  const mountedAtRef = useRef(false);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (!mountedAtRef.current) {
      mountedAtRef.current = true;
      el.scrollTop = el.scrollHeight;
      markMessagesSeen();
      return;
    }

    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 180) {
      scrollToBottom(true);
    } else {
      setShowScrollDown(true);
    }
    markMessagesSeen();
  }, [messages.length, markMessagesSeen, scrollToBottom]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (callPreview === "video" && !camOff && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((s) => {
          stream = s;
          if (videoRef.current) videoRef.current.srcObject = s;
        })
        .catch(() => {});
    }
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [callPreview, camOff]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 180);
  }, []);

  const handleToggleMockVoice = useCallback((id: string) => {
    setPlayingVoiceId((curr) => (curr === id ? null : id));
  }, []);

  const handleHoldMenu = useCallback((msg: ChatMessage) => {
    setShowAllReactions(false);
    setHoldMsg(msg);
  }, []);

  const handleReplyPick = useCallback((msg: ChatMessage) => {
    const preview =
      msg.type === "image"
        ? "📷 Photo"
        : msg.type === "video"
          ? "🎥 Video"
          : msg.type === "audio"
            ? "🎙️ Voice note"
            : msg.type === "document"
              ? `📄 ${msg.mediaName || "Document"}`
              : msg.type === "wish-share"
                ? "🎁 Shared Wish"
                : msg.type === "sticker"
                  ? (msg.stickerText || msg.text).startsWith("/animated-emojis/")
                    ? `✨ ${msg.text || "Animated Emoji"}`
                    : msg.stickerText || msg.text
                  : msg.text.slice(0, 60);
    setReplyTo({
      id: msg.id,
      sender: msg.sender,
      preview,
      type: msg.type,
    });
    setHoldMsg(null);
  }, []);

  const handleJumpToReply = useCallback((id: string) => {
    const el = document.getElementById(`msg-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const partnerTyping = typing?.[partnerUser];
  const [isPartnerTypingActive, setIsPartnerTypingActive] = useState(false);

  useEffect(() => {
    const mode = partnerTyping?.mode;
    const updatedAt = partnerTyping?.updatedAt || 0;
    const showT = window.setTimeout(() => {
      const age = Date.now() - updatedAt;
      setIsPartnerTypingActive(Boolean(mode && age < 6500));
    }, 0);
    if (!mode) {
      return () => window.clearTimeout(showT);
    }
    const hideT = window.setTimeout(() => {
      setIsPartnerTypingActive(false);
    }, 6500);
    return () => {
      window.clearTimeout(showT);
      window.clearTimeout(hideT);
    };
  }, [partnerTyping?.mode, partnerTyping?.updatedAt]);

  const activeChatThemeObj =
    CHAT_THEMES.find((t) => t.id === chatTheme) || CHAT_THEMES[0];

  const isGlassDark =
    chatTheme === "custom" || chatTheme === "galaxy";

  const wallpaperStyle: React.CSSProperties =
    chatTheme === "custom" && chatWallpaperUrl
      ? {
          backgroundImage: `linear-gradient(rgba(14,15,20,0.22), rgba(14,15,20,0.22)), url(${chatWallpaperUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }
      : activeChatThemeObj.bgStyle;

  const partnerCheckKey = partner.uid || partnerUser;

  return (
    <div
      style={wallpaperStyle}
      className={
        desktopFullscreen
          ? "fixed inset-0 z-[70] h-dvh w-screen flex flex-col overflow-hidden"
          : "h-[100dvh] lg:h-[calc(100dvh-104px)] lg:min-h-[520px] flex flex-col lg:rounded-[28px] lg:border lg:border-[var(--border-strong)] lg:shadow-lg overflow-hidden"
      }
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        const kind = file.type.startsWith("image/")
          ? "image"
          : file.type.startsWith("video/")
            ? "video"
            : "document";
        const previewUrl =
          kind === "image" || kind === "video"
            ? URL.createObjectURL(file)
            : undefined;
        setPendingMedia({ file, kind, previewUrl });
      }}
    >
      {/* Hidden Custom Wallpaper File Input */}
      <input
        ref={wallpaperInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setUploadingWall(true);
          await uploadChatWallpaper(file);
          setUploadingWall(false);
        }}
      />

      {/* Slim Translucent Frosted Chat Top Bar */}
      <div
        className={`shrink-0 px-3 sm:px-4 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur-md flex items-center justify-between gap-2 transition-colors ${
          isGlassDark
            ? "bg-black/30 text-white border-b border-white/15"
            : "bg-[var(--bg-canvas)]/55 text-[var(--ink)] border-b border-[var(--border-ink)]"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {onBack && !desktopFullscreen && (
            <button
              type="button"
              onClick={onBack}
              className={`lg:hidden w-9 h-9 rounded-full border flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform ${
                isGlassDark
                  ? "bg-white/15 text-white border-white/20"
                  : "bg-[var(--surface)]/75 border-[var(--border-ink)]"
              }`}
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          {/* Tap Partner Info to Customize Nicknames & Theme */}
          <button
            type="button"
            onClick={() => setCustomizeOpen(true)}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
            title="Tap to edit nicknames & chat theme"
          >
            <div className="relative shrink-0">
              {partner.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={partner.photoUrl}
                  alt={partner.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full border border-[var(--accent-purple)] object-cover"
                />
              ) : (
                <MascotAvatar mascot={partner.mascot} size={40} mood="love" />
              )}
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#34D399] border-2 border-[var(--bg-canvas)]" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-bold truncate">
                  {partnerDisplayName}
                </h2>
                {partner.nickname && partner.nickname !== partner.name && (
                  <span className="text-[10px] font-bold opacity-70 truncate hidden sm:inline">
                    ({partner.name})
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded-full bg-[var(--tint-lime)] text-[#181920] text-[9px] font-black shrink-0">
                  {cloudMode === "firestore" ? "Live" : "Local"}
                </span>
              </div>
              <p className="text-[11px] opacity-75 font-semibold truncate">
                {isPartnerTypingActive
                  ? partnerTyping?.mode === "recording"
                    ? "🎙️ Recording voice..."
                    : "✍️ Typing..."
                  : `${partner.statusEmoji} ${partner.statusText}`}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setCustomizeOpen(true)}
            className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer active:scale-90 transition-transform ${
              isGlassDark
                ? "bg-white/15 text-white border-white/20"
                : "bg-[var(--surface)]/75 border-[var(--border-ink)]"
            }`}
            aria-label="Chat theme & nicknames"
            title="Chat Theme & Nicknames"
          >
            <Palette className="w-4 h-4 text-[var(--accent-purple)]" />
          </button>
          <button
            type="button"
            onClick={() => setCallPreview("voice")}
            className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer active:scale-90 transition-transform ${
              isGlassDark
                ? "bg-white/15 text-white border-white/20"
                : "bg-[var(--surface)]/75 border-[var(--border-ink)]"
            }`}
            aria-label="Voice call"
            title="Voice Call"
          >
            <Phone className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCallPreview("video")}
            className="w-9 h-9 rounded-full bg-[var(--accent-purple)] text-[#181920] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            aria-label="Video call"
            title="Video Call"
          >
            <Video className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDesktopFullscreen((f) => !f)}
            className={`hidden lg:flex w-9 h-9 rounded-full border items-center justify-center cursor-pointer ${
              isGlassDark
                ? "bg-white/15 text-white border-white/20"
                : "bg-[var(--surface)]/75 border-[var(--border-ink)]"
            }`}
            title={desktopFullscreen ? "Exit fullscreen" : "Expand fullscreen"}
            aria-label="Toggle fullscreen chat"
          >
            {desktopFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      <AnimatePresence>
        {(authError || recError) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="shrink-0 mx-3 mt-2 rounded-2xl bg-[var(--tint-pink)] border border-[var(--border-strong)] p-2.5 flex items-center justify-between gap-2 text-xs font-bold"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
              {recError || authError}
            </span>
            <button
              type="button"
              onClick={() => {
                setRecError(null);
                clearAuthError();
              }}
              className="underline text-[11px] shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Height Scrollable Message Canvas */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto overscroll-contain px-3 sm:px-5 py-4 space-y-0.5"
          style={{ willChange: "scroll-position" }}
        >
          {messages.map((msg, idx) => {
            const prev = idx > 0 ? messages[idx - 1] : null;
            const next = idx < messages.length - 1 ? messages[idx + 1] : null;

            const dayLabel = formatDayLabel(msg.createdAt);
            const prevDayLabel = prev ? formatDayLabel(prev.createdAt) : null;
            const nextDayLabel = next ? formatDayLabel(next.createdAt) : null;
            const showDay = Boolean(dayLabel && dayLabel !== prevDayLabel);

            const isClusterTop =
              showDay || !prev || prev.sender !== msg.sender;
            const isClusterBottom =
              !next ||
              next.sender !== msg.sender ||
              nextDayLabel !== dayLabel;

            const isSeen = Boolean(
              msg.seenBy?.includes(partnerCheckKey) ||
                (partner.uid && msg.seenBy?.includes(partner.uid))
            );

            return (
              <React.Fragment key={msg.id}>
                {showDay && (
                  <div className="flex justify-center py-2.5">
                    <span className="px-3 py-0.5 rounded-full theme-surface border border-[var(--border-ink)] text-[10px] font-extrabold theme-muted shadow-xs">
                      {dayLabel}
                    </span>
                  </div>
                )}
                <MessageBubble
                  msg={msg}
                  isMe={msg.sender === activeUser}
                  isSelected={holdMsg?.id === msg.id}
                  isClusterTop={isClusterTop}
                  isClusterBottom={isClusterBottom}
                  senderProfile={partners[msg.sender]}
                  partnerDisplayName={partnerDisplayName}
                  sharedWish={
                    msg.wishId
                      ? wishes.find((w) => w.id === msg.wishId)
                      : undefined
                  }
                  isSeenByPartner={isSeen}
                  isPlayingMockVoice={playingVoiceId === msg.id}
                  animateEnter={idx >= initialMountCount}
                  onToggleMockVoice={handleToggleMockVoice}
                  onReact={reactToMessage}
                  onHoldMenu={handleHoldMenu}
                  onSwipeReply={handleReplyPick}
                  onOpenLightbox={setLightboxMsg}
                  onJumpToReply={handleJumpToReply}
                />
              </React.Fragment>
            );
          })}

          {isPartnerTypingActive && (
            <div className="flex items-center gap-2 pt-2">
              <MascotAvatar mascot={partner.mascot} size={26} />
              <div className="px-3.5 py-2 rounded-2xl theme-surface border border-[var(--border-ink)] text-xs font-bold theme-muted">
                {partnerTyping?.mode === "recording"
                  ? `🎙️ ${partnerDisplayName} is recording voice...`
                  : `✍️ ${partnerDisplayName} is typing...`}
              </div>
            </div>
          )}
        </div>

        {/* Scroll-to-latest Pill */}
        <AnimatePresence>
          {showScrollDown && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              onClick={() => {
                scrollToBottom(true);
                setShowScrollDown(false);
              }}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-[var(--surface-dark)] text-[var(--accent-lime)] text-xs font-extrabold shadow-lg border border-white/15 flex items-center gap-1 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" /> Latest
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Isolated Zero-Lag Translucent Composer */}
      <ChatComposer
        activeUser={activeUser}
        partnerDisplayName={partnerDisplayName}
        isGlassDark={isGlassDark}
        wishes={wishes}
        replyTo={replyTo}
        pendingMedia={pendingMedia}
        onClearReply={() => setReplyTo(null)}
        onSetPendingMedia={setPendingMedia}
        onSendMessage={sendMessage}
        onSendMediaMessage={sendMediaMessage}
        onSetTypingStatus={setTypingStatus}
        onSentScroll={() => setTimeout(() => scrollToBottom(true), 40)}
        onRecordingError={setRecError}
      />

      {/* Instagram/WhatsApp Hold-to-Act Bottom Sheet for ANY Message Type */}
      <AnimatePresence>
        {holdMsg && !holdMsg.unsent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHoldMsg(null)}
            className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-3 sm:p-4"
          >
            <motion.div
              initial={{ y: 40, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 40, scale: 0.96 }}
              transition={{ duration: 0.18, ease: SMOOTH_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[28px] theme-surface border border-[var(--border-strong)] shadow-2xl p-4 space-y-3"
            >
              {/* Quick Reaction Pill + Expand (+) */}
              <div className="flex items-center justify-between gap-1 bg-[var(--surface-soft)] p-2 rounded-2xl border border-[var(--border-ink)]">
                {QUICK_REACTIONS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => {
                      reactToMessage(holdMsg.id, em);
                      setHoldMsg(null);
                    }}
                    className="w-9 h-9 rounded-full hover:bg-[var(--surface)] flex items-center justify-center text-xl cursor-pointer active:scale-90 transition-transform"
                  >
                    {em}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowAllReactions((s) => !s)}
                  className="w-9 h-9 rounded-full bg-[var(--accent-purple)] text-[#181920] flex items-center justify-center font-black cursor-pointer"
                  title="More reaction emojis"
                >
                  <Plus className={`w-4 h-4 transition-transform ${showAllReactions ? "rotate-45" : ""}`} />
                </button>
              </div>

              {/* Expanded 40-Emoji Reaction Grid */}
              {showAllReactions && (
                <div className="grid grid-cols-8 gap-1.5 max-h-40 overflow-y-auto p-2 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-ink)]">
                  {FULL_REACTION_EMOJIS.map((em) => (
                    <button
                      type="button"
                      key={em}
                      onClick={() => {
                        reactToMessage(holdMsg.id, em);
                        setHoldMsg(null);
                      }}
                      className="h-8 rounded-xl hover:bg-[var(--surface)] flex items-center justify-center text-lg cursor-pointer active:scale-90 transition-transform"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleReplyPick(holdMsg)}
                  className="w-full py-2.5 px-3.5 rounded-2xl theme-surface-soft hover:bg-[var(--accent-lime)] hover:text-[#181920] font-extrabold text-sm flex items-center gap-3 cursor-pointer transition-colors"
                >
                  <Reply className="w-4 h-4" />
                  Reply to {holdMsg.sender === activeUser ? "Yourself" : partnerDisplayName}
                </button>

                {holdMsg.text && (
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(holdMsg.text);
                      setHoldMsg(null);
                    }}
                    className="w-full py-2.5 px-3.5 rounded-2xl theme-surface-soft font-extrabold text-sm flex items-center gap-3 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Text
                  </button>
                )}

                {holdMsg.sender === activeUser && (
                  <button
                    type="button"
                    onClick={() => {
                      unsendMessage(holdMsg.id);
                      setHoldMsg(null);
                    }}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-[#FFE4EC] text-[#E11D48] font-extrabold text-sm flex items-center gap-3 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Unsend for Everyone
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instagram-style Chat Theme & Nicknames Sheet */}
      <AnimatePresence>
        {customizeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCustomizeOpen(false)}
            className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md bg-[var(--bg-canvas)] text-[var(--ink)] rounded-t-[32px] sm:rounded-[32px] border-t-2 sm:border-2 border-[var(--border-strong)] p-5 pb-8 sm:p-6 max-h-[88dvh] overflow-y-auto space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                  Chat Theme & Nicknames 🎨
                </h3>
                <button
                  type="button"
                  onClick={() => setCustomizeOpen(false)}
                  className="w-9 h-9 rounded-full theme-surface sticker-btn flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Instagram-style Nicknames */}
              <div className="rounded-2xl theme-surface p-4 border border-[var(--border-ink)] space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider theme-muted">
                  <Pencil className="w-3.5 h-3.5" /> Chat Nicknames (Like IG)
                </div>
                {(["alex", "sam"] as const).map((slot) => {
                  const p = partners[slot];
                  return (
                    <div key={slot} className="flex items-center gap-2.5">
                      <MascotAvatar mascot={p.mascot} size={32} />
                      <div className="flex-1">
                        <div className="text-[10px] font-bold theme-muted mb-0.5">
                          {p.name}’s Nickname
                        </div>
                        <input
                          type="text"
                          value={p.nickname}
                          onChange={(e) =>
                            updatePartnerName(slot, p.name, e.target.value)
                          }
                          placeholder={`Nickname for ${p.name}...`}
                          className="w-full px-3 py-1.5 rounded-xl theme-surface-soft border border-[var(--border-ink)] text-xs font-bold"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Chat Wallpaper / Theme Picker */}
              <div className="rounded-2xl theme-surface p-4 border border-[var(--border-ink)] space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider theme-muted">
                  <Palette className="w-3.5 h-3.5" /> Chat Background Theme
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {CHAT_THEMES.map((t) => {
                    const active = chatTheme === t.id;
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setChatTheme(t.id)}
                        className={`p-2 rounded-2xl border text-left cursor-pointer transition-transform active:scale-95 ${
                          active
                            ? "border-[#7E22CE] ring-2 ring-[var(--accent-purple)]"
                            : "border-[var(--border-ink)]"
                        }`}
                      >
                        <div
                          className="h-12 w-full rounded-xl border border-black/10 mb-1.5"
                          style={{ background: t.preview }}
                        />
                        <div className="text-[11px] font-extrabold truncate">
                          {t.name}
                        </div>
                      </button>
                    );
                  })}

                  {/* Custom Photo Wallpaper Upload */}
                  <button
                    type="button"
                    onClick={() => wallpaperInputRef.current?.click()}
                    disabled={uploadingWall}
                    className={`p-2 rounded-2xl border text-left cursor-pointer active:scale-95 transition-transform ${
                      chatTheme === "custom"
                        ? "border-[#7E22CE] ring-2 ring-[var(--accent-purple)]"
                        : "border-[var(--border-ink)]"
                    }`}
                  >
                    <div
                      className="h-12 w-full rounded-xl border border-dashed border-[var(--border-strong)] mb-1.5 flex items-center justify-center bg-[var(--surface-soft)] bg-cover bg-center"
                      style={
                        chatWallpaperUrl
                          ? { backgroundImage: `url(${chatWallpaperUrl})` }
                          : undefined
                      }
                    >
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="text-[11px] font-extrabold truncate">
                      {uploadingWall ? "Uploading..." : "Your Photo"}
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Lightbox */}
      <AnimatePresence>
        {lightboxMsg && lightboxMsg.mediaUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxMsg(null)}
            className="fixed inset-0 z-50 bg-black/94 flex flex-col items-center justify-between p-4 text-white"
          >
            <div className="w-full max-w-2xl flex items-center justify-between">
              <span className="text-xs font-bold truncate max-w-[70%]">
                {lightboxMsg.mediaName || "Media"}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxMsg.mediaUrl}
                  download={lightboxMsg.mediaName || "wishit-media"}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  onClick={() => setLightboxMsg(null)}
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="my-auto max-w-full max-h-[80dvh] flex items-center justify-center"
            >
              {lightboxMsg.type === "video" ? (
                <video
                  src={lightboxMsg.mediaUrl}
                  controls
                  autoPlay
                  className="max-h-[78dvh] max-w-full rounded-2xl"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={lightboxMsg.mediaUrl}
                  alt={lightboxMsg.mediaName || "Preview"}
                  className="max-h-[78dvh] max-w-full rounded-2xl object-contain"
                />
              )}
            </div>
            <div className="text-xs text-white/70">
              {lightboxMsg.text !== lightboxMsg.mediaName ? lightboxMsg.text : ""}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice / Video Call Preview Modal */}
      <AnimatePresence>
        {callPreview !== "none" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0E0F14]/95 flex flex-col items-center justify-between p-6 text-white"
          >
            <div className="w-full max-w-md flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[var(--accent-purple)] text-[#181920] text-xs font-black uppercase">
                {callPreview === "video" ? "📹 Video Lounge" : "📞 Voice Call"} · Preview
              </span>
              <span className="text-xs font-bold text-white/60">
                WebRTC Ready
              </span>
            </div>

            <div className="flex flex-col items-center text-center my-auto">
              {callPreview === "video" && !camOff ? (
                <div className="relative w-64 h-80 rounded-[32px] overflow-hidden border-2 border-[var(--accent-lime)] bg-[#171821] shadow-2xl flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-[11px] font-bold flex items-center gap-1.5">
                    <MascotAvatar mascot={me.mascot} size={20} />
                    {myDisplayName} (Local Cam)
                  </div>
                  <div className="absolute top-3 right-3">
                    <MascotAvatar mascot={partner.mascot} size={44} mood="love" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center animate-float-idle">
                  <MascotAvatar mascot={partner.mascot} size={116} mood="love" />
                </div>
              )}

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold mt-5">
                Calling {partnerDisplayName}... 💛
              </h2>
              <p className="text-xs text-white/65 mt-1 max-w-xs">
                Real-time WebRTC calls will connect in the next phase.
              </p>
            </div>

            <div className="flex items-center gap-4 pb-4">
              <button
                onClick={() => setMicMuted((m) => !m)}
                className={`w-14 h-14 rounded-full flex items-center justify-center border border-white/20 cursor-pointer ${
                  micMuted ? "bg-white text-[#181920]" : "bg-white/15 text-white"
                }`}
              >
                {micMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>

              {callPreview === "video" && (
                <button
                  onClick={() => setCamOff((c) => !c)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center border border-white/20 cursor-pointer ${
                    camOff ? "bg-white text-[#181920]" : "bg-white/15 text-white"
                  }`}
                >
                  {camOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                </button>
              )}

              <button
                onClick={() => setCallPreview("none")}
                className="w-16 h-14 rounded-full bg-[#FF4D6D] text-white flex items-center justify-center border border-white/25 cursor-pointer"
                aria-label="End call"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
