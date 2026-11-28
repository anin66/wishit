"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Gift,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Send,
  Sparkles,
  Video,
  VideoOff,
  Volume2,
} from "lucide-react";
import { MascotAvatar } from "./CartoonArt";
import { useWishIt } from "@/lib/store";

const REACTIONS = ["💛", "🥹", "🔥", "😂", "🎁"];

export function ConnectLounge() {
  const {
    activeUser,
    partnerUser,
    partners,
    messages,
    wishes,
    sendMessage,
    reactToMessage,
    authError,
    clearAuthError,
    cloudMode,
  } = useWishIt();

  const me = partners[activeUser];
  const partner = partners[partnerUser];

  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [showWishPicker, setShowWishPicker] = useState(false);
  const [callPreview, setCallPreview] = useState<"none" | "voice" | "video">(
    "none"
  );
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (callPreview === "video" && !camOff && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch(() => {
          // Graceful fallback to cartoon avatar
        });
    }
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [callPreview, camOff]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setDraft("");
    setSending(true);
    await sendMessage(text, { type: "text" });
    setSending(false);
  };

  const handleSendVoiceMock = async () => {
    if (sending) return;
    setSending(true);
    await sendMessage("Voice note — 'Miss you!! Let’s study or grab boba soon 🧋'", {
      type: "voice-mock",
      voiceDurationSec: 6,
    });
    setSending(false);
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Top Call Lounge Bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[26px] bg-[var(--surface-dark)] text-[var(--ink-on-dark)] p-4 sticker-card-dark flex flex-wrap items-center justify-between gap-3"
      >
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
              {partner.statusEmoji} {partner.statusText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => setCallPreview("voice")}
            className="px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Phone className="w-4 h-4 text-[var(--accent-lime)]" />
            Voice
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => setCallPreview("video")}
            className="px-3.5 py-2 rounded-2xl bg-[var(--accent-purple)] text-[#181920] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Video className="w-4 h-4" />
            Video Call
          </motion.button>
        </div>
      </motion.div>

      {/* Error feedback if Firestore rejects write */}
      <AnimatePresence>
        {authError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl bg-[var(--tint-pink)] border border-[var(--border-strong)] p-3 flex items-center justify-between gap-2 text-xs font-bold"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
              {authError}
            </span>
            <button
              onClick={clearAuthError}
              className="underline text-[11px] shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Thread Box */}
      <div className="rounded-[28px] theme-surface sticker-card flex flex-col h-[58dvh] sm:h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {messages.map((msg) => {
            const isMe = msg.sender === activeUser;
            const senderProfile = partners[msg.sender];
            const sharedWish = msg.wishId
              ? wishes.find((w) => w.id === msg.wishId)
              : undefined;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={`flex items-end gap-2 ${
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

                <div className="max-w-[78%] sm:max-w-[65%] group relative">
                  <div
                    className={`rounded-[22px] px-4 py-2.5 border border-[var(--border-ink)] ${
                      isMe
                        ? "bg-[var(--accent-lime)] text-[#181920] rounded-br-md"
                        : "bg-[var(--surface-soft)] text-[var(--ink)] rounded-bl-md"
                    }`}
                  >
                    {msg.type === "wish-share" && sharedWish ? (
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
                        onClick={() =>
                          setPlayingVoiceId(
                            playingVoiceId === msg.id ? null : msg.id
                          )
                        }
                        className="flex items-center gap-2.5 cursor-pointer"
                      >
                        <span className="w-8 h-8 rounded-full bg-[#181920] text-[var(--accent-lime)] flex items-center justify-center shrink-0">
                          <Volume2 className="w-4 h-4" />
                        </span>
                        <div className="text-left">
                          <div className="flex items-center gap-0.5 h-4">
                            {[4, 10, 7, 13, 9, 14, 6, 11, 5, 8].map((h, i) => (
                              <motion.span
                                key={i}
                                animate={
                                  playingVoiceId === msg.id
                                    ? { height: [4, h + 3, 4] }
                                    : { height: h }
                                }
                                transition={{
                                  duration: 0.5,
                                  repeat:
                                    playingVoiceId === msg.id ? Infinity : 0,
                                  delay: i * 0.05,
                                }}
                                style={{ height: h }}
                                className="w-1 rounded-full bg-current"
                              />
                            ))}
                          </div>
                          <span className="text-[10px] font-bold opacity-70">
                            0:0{msg.voiceDurationSec || 6} · Tap to preview
                          </span>
                        </div>
                      </button>
                    ) : (
                      <p className="text-xs sm:text-sm font-semibold leading-snug break-words">
                        {msg.text}
                      </p>
                    )}

                    {msg.reaction && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-ink)] text-xs shadow-sm">
                        {msg.reaction}
                      </span>
                    )}
                  </div>

                  {/* Reaction Picker */}
                  <div
                    className={`mt-1 flex gap-1 ${
                      isMe ? "justify-end" : "justify-start"
                    }`}
                  >
                    {REACTIONS.map((em) => (
                      <button
                        type="button"
                        key={em}
                        onClick={() => reactToMessage(msg.id, em)}
                        className="text-xs opacity-45 hover:opacity-100 hover:scale-125 transition-all cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Quick Wish Share Bar */}
        <AnimatePresence>
          {showWishPicker && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-[var(--border-ink)] bg-[var(--surface-soft)] px-3 py-2 flex gap-2 overflow-x-auto no-scrollbar"
            >
              {wishes.slice(0, 6).map((w) => (
                <button
                  type="button"
                  key={w.id}
                  onClick={() => {
                    void sendMessage(`Check out ${w.title}`, {
                      type: "wish-share",
                      wishId: w.id,
                    });
                    setShowWishPicker(false);
                  }}
                  className="px-3 py-1.5 rounded-full theme-surface border border-[var(--border-ink)] text-xs font-bold shrink-0 hover:bg-[var(--accent-lime)] hover:text-[#181920] cursor-pointer transition-colors"
                >
                  {w.emoji} {w.title}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Input Bar */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t border-[var(--border-ink)] bg-[var(--surface-soft)] flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setShowWishPicker((s) => !s)}
            className={`w-10 h-10 rounded-2xl border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
              showWishPicker
                ? "bg-[var(--accent-purple)] text-[#181920]"
                : "theme-surface"
            }`}
            title="Share a wish in chat"
          >
            <Gift className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => void handleSendVoiceMock()}
            className="w-10 h-10 rounded-2xl theme-surface border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[var(--accent-lime)] hover:text-[#181920] transition-colors"
            title="Send quick voice note"
          >
            <Mic className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${partner.name}...`}
            className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl theme-surface border border-[var(--border-ink)] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
          />

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="submit"
            disabled={sending}
            className="w-10 h-10 rounded-2xl bg-[var(--surface-dark)] text-[var(--accent-lime)] border border-[var(--border-ink)] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-60"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </form>
      </div>

      {/* Interactive Voice / Video Call Preview Modal */}
      <AnimatePresence>
        {callPreview !== "none" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0E0F14]/95 backdrop-blur-md flex flex-col items-center justify-between p-6 text-white"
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
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex flex-col items-center"
                >
                  <MascotAvatar mascot={partner.mascot} size={116} mood="love" />
                </motion.div>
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
            ? `Sending as ${me.name} · Synced live with ${partner.name}`
            : "Local Sync active · Open 2 tabs to test live chat"}
        </span>
      </div>
    </div>
  );
}
