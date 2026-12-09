"use client";

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCheck,
  Copy,
  Download,
  FileText,
  Film,
  Gift,
  Image as ImageIcon,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Reply,
  Send,
  Smile,
  Sparkles,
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

/**
 * Custom WhatsApp-style Voice Note Player with 1x / 1.5x / 2x speed toggle
 */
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

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.playbackRate = speed;
      void el.play();
    }
  };

  const cycleSpeed = () => {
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
        className="w-9 h-9 rounded-full bg-[#181920] text-[var(--accent-lime)] flex items-center justify-center shrink-0 cursor-pointer"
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
  senderProfile,
  partnerName,
  sharedWish,
  isSeenByPartner,
  isPlayingMockVoice,
  onToggleMockVoice,
  onReact,
  onReply,
  onUnsend,
  onOpenLightbox,
  onJumpToReply,
}: {
  msg: ChatMessage;
  isMe: boolean;
  senderProfile: PartnerProfile;
  partnerName: string;
  sharedWish?: WishItem;
  isSeenByPartner: boolean;
  isPlayingMockVoice: boolean;
  onToggleMockVoice: (id: string) => void;
  onReact: (id: string, emoji: string) => void;
  onReply: (msg: ChatMessage) => void;
  onUnsend: (id: string) => void;
  onOpenLightbox: (msg: ChatMessage) => void;
  onJumpToReply: (id: string) => void;
}) {
  const [showActions, setShowActions] = useState(false);
  const [heartPop, setHeartPop] = useState(false);
  const lastTapRef = useRef(0);

  const handleDoubleTap = () => {
    if (msg.unsent) return;
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      onReact(msg.id, "💛");
      setHeartPop(true);
      setTimeout(() => setHeartPop(false), 700);
    }
    lastTapRef.current = now;
  };

  const reactionList = useMemo(() => {
    if (msg.reactions && Object.keys(msg.reactions).length > 0) {
      return Object.values(msg.reactions);
    }
    return msg.reaction ? [msg.reaction] : [];
  }, [msg.reactions, msg.reaction]);

  return (
    <div
      id={`msg-${msg.id}`}
      className={`cv-auto flex items-end gap-2 ${
        isMe ? "justify-end" : "justify-start"
      }`}
    >
      {!isMe && (
        <MascotAvatar
          mascot={senderProfile.mascot}
          size={28}
          className="shrink-0 mb-1"
        />
      )}

      <div
        className={`max-w-[82%] sm:max-w-[66%] group relative flex flex-col ${
          isMe ? "items-end" : "items-start"
        }`}
      >
        {/* Sticker Message (Giant Borderless Emoji Card) */}
        {msg.type === "sticker" && !msg.unsent ? (
          <motion.div
            initial={{ scale: 0.6, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 16 }}
            onClick={() => setShowActions((s) => !s)}
            className="text-5xl sm:text-6xl py-1 px-2 select-none cursor-pointer"
          >
            {msg.stickerText || msg.text}
          </motion.div>
        ) : (
          <div
            onClick={() => {
              handleDoubleTap();
              setShowActions((s) => !s);
            }}
            className={`relative rounded-[22px] px-3.5 py-2.5 border border-[var(--border-ink)] cursor-pointer transition-transform ${
              msg.unsent
                ? "theme-surface-soft italic opacity-65"
                : isMe
                  ? "bg-[var(--accent-lime)] text-[#181920] rounded-br-md"
                  : "bg-[var(--surface-soft)] text-[var(--ink)] rounded-bl-md"
            }`}
          >
            {/* Double-tap heart burst */}
            <AnimatePresence>
              {heartPop && (
                <motion.span
                  initial={{ scale: 0.4, opacity: 1, y: 0 }}
                  animate={{ scale: 1.8, opacity: 0, y: -32 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55 }}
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
                className="w-full text-left mb-2 px-2.5 py-1.5 rounded-xl bg-black/10 border-l-4 border-[#9D7BFF] text-[11px] cursor-pointer block"
              >
                <div className="font-black text-[#7E22CE]">
                  {msg.replyTo.sender === msg.sender ? "Self" : partnerName}
                </div>
                <div className="truncate opacity-80 font-semibold">
                  {msg.replyTo.preview}
                </div>
              </button>
            )}

            {/* Message Content by Type */}
            {msg.unsent ? (
              <p className="text-xs font-semibold">🚫 Message unsent</p>
            ) : msg.type === "image" && msg.mediaUrl ? (
              <div className="space-y-1.5">
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox(msg);
                  }}
                  className="relative rounded-2xl overflow-hidden border border-black/15 max-w-[240px] bg-black/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={msg.mediaUrl}
                    alt={msg.mediaName || "Shared photo"}
                    className="w-full max-h-64 object-cover"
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
                  <p className="text-xs sm:text-sm font-semibold break-words">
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
                  className="relative rounded-2xl overflow-hidden border border-black/15 max-w-[250px] bg-black"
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
                  <p className="text-xs sm:text-sm font-semibold break-words">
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
              <a
                href={msg.mediaUrl || "#"}
                target="_blank"
                rel="noreferrer"
                download={msg.mediaName}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-3 p-2 rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-ink)] min-w-[200px] hover:opacity-95"
              >
                <span className="w-10 h-10 rounded-xl bg-[var(--accent-purple)] text-[#181920] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold truncate">
                    {msg.mediaName || msg.text}
                  </div>
                  <div className="text-[10px] font-bold opacity-65">
                    {msg.uploadProgress !== undefined
                      ? `Uploading ${msg.uploadProgress}%...`
                      : `${formatFileSize(msg.mediaSize) || "File"} · Tap to open`}
                  </div>
                </div>
                <Download className="w-4 h-4 opacity-60 shrink-0" />
              </a>
            ) : msg.type === "wish-share" && sharedWish ? (
              <div className="space-y-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-[#7E22CE] flex items-center gap-1">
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
              <p className="text-xs sm:text-sm font-semibold leading-snug break-words whitespace-pre-wrap">
                {msg.text}
              </p>
            )}

            {/* Timestamp + Read Receipt */}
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

            {/* Reaction Badge */}
            {reactionList.length > 0 && !msg.unsent && (
              <span className="inline-flex items-center gap-0.5 mt-1 px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-ink)] text-xs shadow-sm">
                {reactionList.join("")}
              </span>
            )}
          </div>
        )}

        {/* Tap/Click Action Drawer (Reactions + Reply + Copy + Unsend) */}
        <AnimatePresence>
          {showActions && !msg.unsent && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              className="mt-1.5 flex flex-wrap items-center gap-1 p-1.5 rounded-2xl theme-surface border border-[var(--border-strong)] shadow-md z-20"
            >
              {REACTIONS.map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => {
                    onReact(msg.id, em);
                    setShowActions(false);
                  }}
                  className="w-7 h-7 rounded-full hover:bg-[var(--surface-soft)] flex items-center justify-center text-sm cursor-pointer"
                >
                  {em}
                </button>
              ))}
              <span className="w-px h-4 bg-[var(--border-ink)] mx-0.5" />
              <button
                type="button"
                onClick={() => {
                  onReply(msg);
                  setShowActions(false);
                }}
                className="px-2 py-1 rounded-xl text-[11px] font-bold hover:bg-[var(--surface-soft)] flex items-center gap-1 cursor-pointer"
              >
                <Reply className="w-3 h-3" /> Reply
              </button>
              {msg.text && (
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(msg.text);
                    setShowActions(false);
                  }}
                  className="px-2 py-1 rounded-xl text-[11px] font-bold hover:bg-[var(--surface-soft)] flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              )}
              {isMe && (
                <button
                  type="button"
                  onClick={() => {
                    onUnsend(msg.id);
                    setShowActions(false);
                  }}
                  className="px-2 py-1 rounded-xl text-[11px] font-bold text-[#EF4444] hover:bg-[#FEE2E2] flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Unsend
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});

export function ConnectLounge() {
  const {
    activeUser,
    partnerUser,
    partners,
    messages,
    wishes,
    typing,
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

  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [drawerMode, setDrawerMode] = useState<
    "none" | "attach" | "stickers" | "wishes"
  >("none");
  const [replyTo, setReplyTo] = useState<ChatReplyPreview | null>(null);
  const [pendingMedia, setPendingMedia] = useState<{
    file: File;
    kind: "image" | "video" | "document";
    previewUrl?: string;
  } | null>(null);
  const [lightboxMsg, setLightboxMsg] = useState<ChatMessage | null>(null);

  // Voice Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recLevels, setRecLevels] = useState<number[]>([6, 12, 8, 16, 10, 14, 7]);
  const [recError, setRecError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recStartRef = useRef<number>(0);

  // Call Preview States
  const [callPreview, setCallPreview] = useState<"none" | "voice" | "video">("none");
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  // Scroll & mark seen when opening or new messages arrive
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    markMessagesSeen();
  }, [messages.length, markMessagesSeen]);

  // Clear typing status on unmount
  useEffect(() => {
    return () => {
      setTypingStatus(null);
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      recStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [setTypingStatus]);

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

  const handleToggleMockVoice = useCallback((id: string) => {
    setPlayingVoiceId((curr) => (curr === id ? null : id));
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
  }, []);

  const handleJumpToReply = useCallback((id: string) => {
    const el = document.getElementById(`msg-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const handleDraftChange = (val: string) => {
    setDraft(val);
    setTypingStatus(val.trim() ? "typing" : null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    if (pendingMedia) {
      const target = pendingMedia;
      const caption = draft.trim();
      setPendingMedia(null);
      setDraft("");
      setTypingStatus(null);
      setSending(true);
      await sendMediaMessage({
        file: target.file,
        fileName: target.file.name,
        mimeType: target.file.type || "application/octet-stream",
        kind: target.kind,
        caption,
        replyTo: replyTo || undefined,
      });
      if (target.previewUrl) URL.revokeObjectURL(target.previewUrl);
      setReplyTo(null);
      setSending(false);
      return;
    }

    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setTypingStatus(null);
    setSending(true);
    const currentReply = replyTo || undefined;
    setReplyTo(null);
    await sendMessage(text, { type: "text", replyTo: currentReply });
    setSending(false);
  };

  const handlePickFile = (
    file: File | undefined,
    kind: "image" | "video" | "document"
  ) => {
    if (!file) return;
    setDrawerMode("none");
    const previewUrl =
      kind === "image" || kind === "video" ? URL.createObjectURL(file) : undefined;
    setPendingMedia({ file, kind, previewUrl });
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

  // Start Real Voice Recording
  const startVoiceRecording = async () => {
    setRecError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setRecError("Voice recording isn’t supported in this browser.");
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
      setTypingStatus("recording");

      // Lightweight live waveform timer
      recTimerRef.current = window.setInterval(() => {
        const secs = Math.floor((Date.now() - recStartRef.current) / 1000);
        setRecSeconds(secs);
        setRecLevels(
          Array.from({ length: 7 }, () => 5 + Math.floor(Math.random() * 14))
        );
      }, 220);
    } catch {
      setRecError("Microphone permission denied. Allow mic access to record voice notes.");
    }
  };

  const stopVoiceRecording = (sendIt: boolean) => {
    const recorder = recorderRef.current;
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    setTypingStatus(null);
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
        void sendMediaMessage({
          file: blob,
          fileName: `voice-note-${Date.now()}.${ext}`,
          mimeType: mime,
          kind: "audio",
          durationSec,
          replyTo: replyTo || undefined,
        });
        setReplyTo(null);
      }
    };

    try {
      recorder.stop();
    } catch {
      recStreamRef.current?.getTracks().forEach((t) => t.stop());
    }
  };

  // Partner live typing/recording check with auto-expiry after 6.5s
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
      className="space-y-4 pb-4"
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
        handlePickFile(file, kind);
      }}
    >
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

      {/* Top Call Lounge Bar */}
      <div className="rounded-[26px] bg-[var(--surface-dark)] text-[var(--ink-on-dark)] p-4 sticker-card-dark flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            {partner.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={partner.photoUrl}
                alt={partner.name}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full border-2 border-[var(--accent-purple)] object-cover"
              />
            ) : (
              <MascotAvatar mascot={partner.mascot} size={46} mood="love" />
            )}
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#34D399] border-2 border-[var(--surface-dark)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                {partner.name} ({partner.nickname})
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-[var(--accent-lime)]">
                {cloudMode === "firestore" ? "Synced Live" : "Online"}
              </span>
            </div>
            <p className="text-xs text-white/65 font-medium">
              {isPartnerTypingActive
                ? partnerTyping?.mode === "recording"
                  ? "🎙️ Recording voice..."
                  : "✍️ Typing..."
                : `${partner.statusEmoji} ${partner.statusText}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCallPreview("voice")}
            className="px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Phone className="w-4 h-4 text-[var(--accent-lime)]" />
            Voice
          </button>
          <button
            onClick={() => setCallPreview("video")}
            className="px-3.5 py-2 rounded-2xl bg-[var(--accent-purple)] text-[#181920] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Video className="w-4 h-4" />
            Video Call
          </button>
        </div>
      </div>

      {/* Error feedback */}
      <AnimatePresence>
        {(authError || recError) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl bg-[var(--tint-pink)] border border-[var(--border-strong)] p-3 flex items-center justify-between gap-2 text-xs font-bold"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
              {recError || authError}
            </span>
            <button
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

      {/* Main Chat Container */}
      <div className="rounded-[28px] theme-surface sticker-card flex flex-col h-[62dvh] sm:h-[550px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, idx) => {
            const prev = idx > 0 ? messages[idx - 1] : null;
            const dayLabel = formatDayLabel(msg.createdAt);
            const prevDayLabel = prev ? formatDayLabel(prev.createdAt) : null;
            const showDay = dayLabel && dayLabel !== prevDayLabel;

            const isSeen = Boolean(
              msg.seenBy?.includes(partnerCheckKey) ||
                (partner.uid && msg.seenBy?.includes(partner.uid))
            );

            return (
              <React.Fragment key={msg.id}>
                {showDay && (
                  <div className="flex justify-center my-2">
                    <span className="px-3 py-0.5 rounded-full theme-surface-soft border border-[var(--border-ink)] text-[10px] font-extrabold theme-muted">
                      {dayLabel}
                    </span>
                  </div>
                )}
                <MessageBubble
                  msg={msg}
                  isMe={msg.sender === activeUser}
                  senderProfile={partners[msg.sender]}
                  partnerName={partner.name}
                  sharedWish={
                    msg.wishId
                      ? wishes.find((w) => w.id === msg.wishId)
                      : undefined
                  }
                  isSeenByPartner={isSeen}
                  isPlayingMockVoice={playingVoiceId === msg.id}
                  onToggleMockVoice={handleToggleMockVoice}
                  onReact={reactToMessage}
                  onReply={handleReplyPick}
                  onUnsend={unsendMessage}
                  onOpenLightbox={setLightboxMsg}
                  onJumpToReply={handleJumpToReply}
                />
              </React.Fragment>
            );
          })}

          {/* Live Typing / Recording Indicator Bubble */}
          {isPartnerTypingActive && (
            <div className="flex items-center gap-2">
              <MascotAvatar mascot={partner.mascot} size={26} />
              <div className="px-3.5 py-2 rounded-2xl theme-surface-soft border border-[var(--border-ink)] text-xs font-bold theme-muted flex items-center gap-1.5">
                {partnerTyping?.mode === "recording" ? (
                  <span>🎙️ {partner.name} is recording voice...</span>
                ) : (
                  <span>✍️ {partner.name} is typing...</span>
                )}
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Attachment / Stickers / Wish Picker Tray */}
        <AnimatePresence>
          {drawerMode !== "none" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="border-t border-[var(--border-ink)] bg-[var(--surface-soft)] p-3"
            >
              {drawerMode === "attach" && (
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="p-2.5 rounded-2xl bg-[var(--tint-lime)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5 text-[#181920]" />
                    Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="p-2.5 rounded-2xl bg-[var(--tint-pink)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer"
                  >
                    <Film className="w-5 h-5 text-[#E11D48]" />
                    Video
                  </button>
                  <button
                    type="button"
                    onClick={() => docInputRef.current?.click()}
                    className="p-2.5 rounded-2xl bg-[var(--tint-cyan)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer"
                  >
                    <FileText className="w-5 h-5 text-[#0284C7]" />
                    Document
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerMode("wishes")}
                    className="p-2.5 rounded-2xl bg-[var(--tint-purple)] border border-[var(--border-ink)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer"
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
                        void sendMessage(st.label, {
                          type: "sticker",
                          stickerText: st.emoji,
                        });
                        setDrawerMode("none");
                      }}
                      className="px-3 py-2 rounded-2xl theme-surface border border-[var(--border-ink)] flex flex-col items-center shrink-0 cursor-pointer hover:bg-[var(--accent-lime)]"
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
                        void sendMessage(`Check out ${w.title}`, {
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
          <div className="px-3 py-2 border-t border-[var(--border-ink)] bg-[var(--tint-purple)] flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0 border-l-4 border-[#7E22CE] pl-2">
              <div className="font-black text-[#7E22CE]">
                Replying to{" "}
                {replyTo.sender === activeUser ? "yourself" : partner.name}
              </div>
              <div className="truncate font-semibold opacity-80">
                {replyTo.preview}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="p-1 rounded-full hover:bg-black/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Pending Media Preview Bar */}
        {pendingMedia && (
          <div className="px-3 py-2 border-t border-[var(--border-ink)] bg-[var(--tint-lime)] text-[#181920] flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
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
                  {formatFileSize(pendingMedia.file.size)} · Add caption or tap Send
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (pendingMedia.previewUrl) {
                  URL.revokeObjectURL(pendingMedia.previewUrl);
                }
                setPendingMedia(null);
              }}
              className="p-1 rounded-full hover:bg-black/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input Bar OR Live Voice Recording Bar */}
        {isRecording ? (
          <div className="p-3 border-t border-[var(--border-ink)] bg-[#FFE4EC] text-[#181920] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => stopVoiceRecording(false)}
              className="w-10 h-10 rounded-2xl bg-white border border-black/20 flex items-center justify-center text-[#EF4444] cursor-pointer shrink-0"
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
              className="px-4 py-2.5 rounded-2xl bg-[#181920] text-[#DCF878] text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-[var(--border-ink)] bg-[var(--surface-soft)] flex items-center gap-1.5 sm:gap-2"
          >
            <button
              type="button"
              onClick={() =>
                setDrawerMode((m) => (m === "attach" ? "none" : "attach"))
              }
              className={`w-10 h-10 rounded-2xl border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer transition-transform ${
                drawerMode === "attach"
                  ? "bg-[var(--accent-purple)] text-[#181920] rotate-45"
                  : "theme-surface"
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
              className={`w-10 h-10 rounded-2xl border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer ${
                drawerMode === "stickers"
                  ? "bg-[var(--accent-lime)] text-[#181920]"
                  : "theme-surface"
              }`}
              title="Send Cute Sticker"
            >
              <Smile className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={draft}
              onPaste={handlePaste}
              onChange={(e) => handleDraftChange(e.target.value)}
              placeholder={
                pendingMedia
                  ? "Add a caption..."
                  : `Message ${partner.name}...`
              }
              className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl theme-surface border border-[var(--border-ink)] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
            />

            {draft.trim() || pendingMedia ? (
              <button
                type="submit"
                disabled={sending}
                className="w-10 h-10 rounded-2xl bg-[var(--surface-dark)] text-[var(--accent-lime)] border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-60"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startVoiceRecording()}
                className="w-10 h-10 rounded-2xl bg-[var(--accent-lime)] text-[#181920] border border-[var(--border-strong)] flex items-center justify-center shrink-0 cursor-pointer"
                title="Record real voice message"
                aria-label="Record voice note"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
          </form>
        )}
      </div>

      {/* Media Lightbox Modal */}
      <AnimatePresence>
        {lightboxMsg && lightboxMsg.mediaUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxMsg(null)}
            className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-between p-4 text-white"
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

      <div className="px-4 py-2.5 rounded-2xl bg-[var(--tint-lime)] border border-[var(--border-ink)] flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#9333EA]" />
          {cloudMode === "firestore"
            ? `Sending as ${me.name} · Voice, photos, videos & docs live`
            : "Local Sync active · Voice, photos, videos & docs work offline"}
        </span>
      </div>
    </div>
  );
}
