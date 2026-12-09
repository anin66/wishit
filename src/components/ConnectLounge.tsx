"use client";

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Moon,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Reply,
  Send,
  Smile,
  Sun,
  Trash2,
  Video,
  VideoOff,
  Volume2,
  X,
} from "lucide-react";
import { MascotAvatar } from "./CartoonArt";
import { formatFileSize } from "@/lib/media";
import { useWishIt } from "@/lib/store";
import type {
  ChatMessage,
  ChatMessageType,
  ChatReplyPreview,
  PartnerProfile,
  WishItem,
} from "@/types/wishit";

const REACTIONS = ["💛", "🥹", "🔥", "😂", "🫶", "🎁"];
const STICKERS = [
  { emoji: "🐻💛", label: "Mochi Hug" },
  { emoji: "🐰✨", label: "Boba Cheer" },
  { emoji: "🎁🎉", label: "Gift Drop" },
  { emoji: "📚🔥", label: "Locked In" },
  { emoji: "☕🫂", label: "Coffee Date" },
  { emoji: "👑😎", label: "Power Couple" },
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
    <div className="flex items-center gap-2.5 min-w-[205px]">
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
  partnerName,
  sharedWish,
  isSeenByPartner,
  isPlayingMockVoice,
  animateEnter,
  onToggleMockVoice,
  onReact,
  onSelect,
  onOpenLightbox,
  onJumpToReply,
}: {
  msg: ChatMessage;
  isMe: boolean;
  isSelected: boolean;
  isClusterTop: boolean;
  isClusterBottom: boolean;
  senderProfile: PartnerProfile;
  partnerName: string;
  sharedWish?: WishItem;
  isSeenByPartner: boolean;
  isPlayingMockVoice: boolean;
  animateEnter: boolean;
  onToggleMockVoice: (id: string) => void;
  onReact: (id: string, emoji: string) => void;
  onSelect: (msg: ChatMessage) => void;
  onOpenLightbox: (msg: ChatMessage) => void;
  onJumpToReply: (id: string) => void;
}) {
  const [heartPop, setHeartPop] = useState(false);
  const [downloadingDoc, setDownloadingDoc] = useState(false);
  const lastTapRef = useRef(0);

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
      // Fallback: force attachment URL on Cloudinary or open in new tab
      const fallbackUrl = url.includes("/upload/")
        ? url.replace("/upload/", "/upload/fl_attachment/")
        : url;
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingDoc(false);
    }
  };

  const handleBubbleTap = () => {
    if (msg.unsent) return;
    const now = Date.now();
    if (now - lastTapRef.current < 260) {
      onReact(msg.id, "💛");
      setHeartPop(true);
      setTimeout(() => setHeartPop(false), 650);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    onSelect(msg);
  };

  const reactionList = useMemo(() => {
    if (msg.reactions && Object.keys(msg.reactions).length > 0) {
      return Object.values(msg.reactions);
    }
    return msg.reaction ? [msg.reaction] : [];
  }, [msg.reactions, msg.reaction]);

  // Smooth clustered bubble corners just like Instagram DM
  const radiusClass = isMe
    ? `${isClusterTop ? "rounded-tr-[22px]" : "rounded-tr-[7px]"} ${
        isClusterBottom ? "rounded-br-[6px]" : "rounded-br-[7px]"
      } rounded-l-[22px]`
    : `${isClusterTop ? "rounded-tl-[22px]" : "rounded-tl-[7px]"} ${
        isClusterBottom ? "rounded-bl-[6px]" : "rounded-bl-[7px]"
      } rounded-r-[22px]`;

  return (
    <div
      id={`msg-${msg.id}`}
      style={{ contain: "layout style" }}
      className={`cv-auto flex items-end gap-2 ${
        animateEnter ? "animate-msg-in" : ""
      } ${isMe ? "justify-end" : "justify-start"} ${
        isClusterBottom ? "mb-2" : "mb-0.5"
      }`}
    >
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

      <div
        className={`max-w-[82%] sm:max-w-[64%] min-w-0 relative flex flex-col ${
          isMe ? "items-end" : "items-start"
        }`}
      >
        {msg.type === "sticker" && !msg.unsent ? (
          <div
            onClick={handleBubbleTap}
            className={`text-5xl sm:text-6xl py-1 px-2 select-none cursor-pointer transition-transform active:scale-90 ${
              isSelected ? "scale-110" : ""
            }`}
          >
            {msg.stickerText || msg.text}
          </div>
        ) : (
          <div
            onClick={handleBubbleTap}
            className={`relative max-w-full min-w-0 overflow-hidden px-3.5 py-2.5 cursor-pointer select-text transition-transform active:scale-[0.985] ${radiusClass} ${
              isSelected ? "ring-2 ring-[var(--accent-purple)] ring-offset-1" : ""
            } ${
              msg.unsent
                ? "theme-surface-soft border border-[var(--border-ink)] italic opacity-65"
                : isMe
                  ? "bg-[var(--accent-lime)] text-[#181920] shadow-xs"
                  : "bg-[var(--surface-soft)] text-[var(--ink)] border border-[var(--border-ink)]"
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
                  💛
                </motion.span>
              )}
            </AnimatePresence>

            {/* Quoted Reply Block */}
            {!msg.unsent && msg.replyTo && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onJumpToReply(msg.replyTo!.id);
                }}
                className="w-full text-left mb-1.5 px-2.5 py-1.5 rounded-xl bg-black/8 border-l-[3px] border-[#9D7BFF] text-[11px] cursor-pointer block"
              >
                <div className="font-black text-[#7E22CE]">
                  {msg.replyTo.sender === msg.sender ? "Self" : partnerName}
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
                  void handleDownloadDocument(e, msg.mediaUrl, msg.mediaName || msg.text)
                }
                className="flex items-center gap-2.5 p-2 rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-ink)] w-full max-w-[235px] sm:max-w-[285px] min-w-0 overflow-hidden text-left cursor-pointer active:scale-98 transition-transform"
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
                <div className="p-2.5 rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-ink)] flex items-center gap-2.5">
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

            {/* Compact Timestamp + Read Receipt on bottom of cluster or media */}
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

/**
 * Isolated Composer component so typing keystrokes NEVER re-render the message thread!
 */
const ChatComposer = memo(function ChatComposer({
  partnerName,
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
  partnerName: string;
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
    "none" | "attach" | "stickers" | "wishes"
  >("none");
  const [isRecording, setIsRecording] = useState(false);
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

  // Auto-grow textarea cleanly up to 4 lines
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
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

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
    <div className="shrink-0 bg-[var(--bg-canvas)] border-t border-[var(--border-ink)] pb-[env(safe-area-inset-bottom)]">
      {/* Hidden File Inputs */}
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

      {/* Attachment / Stickers / Wish Picker Tray */}
      <AnimatePresence>
        {drawerMode !== "none" && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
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

            {drawerMode === "stickers" && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {STICKERS.map((st) => (
                  <button
                    type="button"
                    key={st.label}
                    onClick={() => {
                      onSentScroll();
                      void onSendMessage(st.label, {
                        type: "sticker",
                        stickerText: st.emoji,
                      });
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

      {/* Quoted Reply Bar */}
      {replyTo && (
        <div className="px-3.5 py-2 border-b border-[var(--border-ink)] bg-[var(--tint-purple)] flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0 border-l-[3px] border-[#7E22CE] pl-2.5">
            <div className="font-black text-[#7E22CE]">
              Replying to {replyTo.sender === "alex" || replyTo.sender === "sam" ? partnerName : "yourself"}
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
            className={`w-10 h-10 rounded-full border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-90 ${
              drawerMode === "attach"
                ? "bg-[var(--accent-purple)] text-[#181920] rotate-45"
                : "theme-surface-soft"
            }`}
            title="Attach Photo, Video, Document or Wish"
          >
            <Plus className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setDrawerMode((m) => (m === "stickers" ? "none" : "stickers"))
            }
            className={`w-10 h-10 rounded-full border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform ${
              drawerMode === "stickers"
                ? "bg-[var(--accent-lime)] text-[#181920]"
                : "theme-surface-soft"
            }`}
            title="Send Cute Sticker"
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
              pendingMedia ? "Add a caption..." : `Message ${partnerName}...`
            }
            className="flex-1 min-w-0 max-h-28 px-4 py-2.5 rounded-[22px] theme-surface-soft border border-[var(--border-ink)] text-[14px] font-medium leading-snug resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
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
    theme,
    toggleTheme,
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

  const [desktopFullscreen, setDesktopFullscreen] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState<ChatMessage | null>(null);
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

  // Instant scroll to bottom on initial open; smart scroll on new messages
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

  const handleSelectMessage = useCallback((msg: ChatMessage) => {
    setSelectedMsg((curr) => (curr?.id === msg.id ? null : msg));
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
                : msg.text.slice(0, 60);
    setReplyTo({
      id: msg.id,
      sender: msg.sender,
      preview,
      type: msg.type,
    });
    setSelectedMsg(null);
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

  const partnerCheckKey = partner.uid || partnerUser;

  return (
    <div
      className={
        desktopFullscreen
          ? "fixed inset-0 z-50 bg-[var(--bg-canvas)] flex flex-col"
          : "h-[100dvh] lg:h-[calc(100dvh-104px)] flex flex-col lg:rounded-[28px] lg:border lg:border-[var(--border-strong)] lg:shadow-lg overflow-hidden bg-[var(--surface)]"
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
      {/* Slim Native-Feel Chat Top Bar */}
      <div className="shrink-0 px-3 sm:px-4 py-2.5 bg-[var(--bg-canvas)] border-b border-[var(--border-ink)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && !desktopFullscreen && (
            <button
              type="button"
              onClick={onBack}
              className="lg:hidden w-9 h-9 rounded-full theme-surface-soft border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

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
                {partner.name}
              </h2>
              <span className="px-1.5 py-0.5 rounded-full bg-[var(--tint-lime)] text-[#181920] text-[9px] font-black shrink-0">
                {cloudMode === "firestore" ? "Live" : "Local"}
              </span>
            </div>
            <p className="text-[11px] theme-muted font-semibold truncate">
              {isPartnerTypingActive
                ? partnerTyping?.mode === "recording"
                  ? "🎙️ Recording voice..."
                  : "✍️ Typing..."
                : `${partner.statusEmoji} ${partner.statusText}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setCallPreview("voice")}
            className="w-9 h-9 rounded-full theme-surface-soft border border-[var(--border-ink)] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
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
            onClick={toggleTheme}
            className="lg:hidden w-9 h-9 rounded-full theme-surface-soft border border-[var(--border-ink)] flex items-center justify-center cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "cream" ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4 text-[var(--accent-lime)]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setDesktopFullscreen((f) => !f)}
            className="hidden lg:flex w-9 h-9 rounded-full theme-surface-soft border border-[var(--border-ink)] items-center justify-center cursor-pointer"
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

      {/* Full-Height Dedicated Scrollable Message Canvas */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          onClick={() => setSelectedMsg(null)}
          className="h-full overflow-y-auto overscroll-contain px-3 sm:px-5 py-4 space-y-0.5 bg-sticker-grid"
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
                  isSelected={selectedMsg?.id === msg.id}
                  isClusterTop={isClusterTop}
                  isClusterBottom={isClusterBottom}
                  senderProfile={partners[msg.sender]}
                  partnerName={partner.name}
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
                  onSelect={handleSelectMessage}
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
                  ? `🎙️ ${partner.name} is recording voice...`
                  : `✍️ ${partner.name} is typing...`}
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

        {/* Zero-Layout-Shift Floating Action Bar when a bubble is tapped */}
        <AnimatePresence>
          {selectedMsg && !selectedMsg.unsent && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.16, ease: SMOOTH_EASE }}
              className="absolute bottom-2 inset-x-3 z-30 flex justify-center pointer-events-none"
            >
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-2xl theme-surface border border-[var(--border-strong)] shadow-xl">
                {REACTIONS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => {
                      reactToMessage(selectedMsg.id, em);
                      setSelectedMsg(null);
                    }}
                    className="w-8 h-8 rounded-full hover:bg-[var(--surface-soft)] flex items-center justify-center text-base cursor-pointer active:scale-90 transition-transform"
                  >
                    {em}
                  </button>
                ))}
                <span className="w-px h-5 bg-[var(--border-ink)] mx-0.5" />
                <button
                  type="button"
                  onClick={() => handleReplyPick(selectedMsg)}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold hover:bg-[var(--surface-soft)] flex items-center gap-1 cursor-pointer"
                >
                  <Reply className="w-3.5 h-3.5" /> Reply
                </button>
                {selectedMsg.text && (
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(selectedMsg.text);
                      setSelectedMsg(null);
                    }}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold hover:bg-[var(--surface-soft)] flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                )}
                {selectedMsg.sender === activeUser && (
                  <button
                    type="button"
                    onClick={() => {
                      unsendMessage(selectedMsg.id);
                      setSelectedMsg(null);
                    }}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold text-[#EF4444] hover:bg-[#FEE2E2] flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Unsend
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedMsg(null)}
                  className="p-1.5 rounded-xl hover:bg-[var(--surface-soft)] cursor-pointer"
                  aria-label="Close actions"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Isolated Zero-Lag Composer */}
      <ChatComposer
        partnerName={partner.name}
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
                    {me.name} (Local Cam)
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
                Calling {partner.name}... 💛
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
