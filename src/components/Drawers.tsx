"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Cloud,
  Copy,
  Database,
  LogIn,
  LogOut,
  PlayCircle,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { FirebaseConfigForm } from "./AuthAndPairGate";
import { MascotAvatar } from "./CartoonArt";
import { useWishIt } from "@/lib/store";

export function NotificationsDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { notifications, markNotificationsRead } = useWishIt();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#F6F5F0] h-full border-l-[3px] border-[#121318] p-5 flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                  Alerts 🔔
                </h2>
                <p className="text-xs font-semibold text-[#121318]/60">
                  Wishes, nudges & study updates
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white sticker-btn flex items-center justify-center cursor-pointer"
                aria-label="Close alerts"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={markNotificationsRead}
              className="mb-3 self-start px-3 py-1.5 rounded-full bg-[#D8FF3E] border-2 border-[#121318] text-xs font-extrabold cursor-pointer"
            >
              Mark all read ✓
            </button>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-2xl border-2 border-[#121318] ${
                    n.read ? "bg-white/75" : "bg-white shadow-[0_3px_0_#121318]"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#E9D5FF] border-2 border-[#121318] flex items-center justify-center text-lg shrink-0">
                      {n.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-extrabold text-xs">{n.title}</h4>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-[#FF6B8B] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#121318]/75 font-medium mt-0.5">
                        {n.body}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SpaceSettingsDrawer({
  open,
  onClose,
  onReplayIntro,
}: {
  open: boolean;
  onClose: () => void;
  onReplayIntro: () => void;
}) {
  const {
    activeUser,
    setActiveUser,
    partners,
    updatePartnerName,
    pairCode,
    activeRoomId,
    cloudMode,
    firebaseReady,
    authUser,
    signOutUser,
    exitDemoMode,
    resetDemoData,
  } = useWishIt();

  const [copied, setCopied] = useState(false);
  const [showDbForm, setShowDbForm] = useState(false);
  const displayCode = activeRoomId || pairCode;

  const handleCopy = () => {
    void navigator.clipboard?.writeText(displayCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-[#F6F5F0] rounded-t-[32px] sm:rounded-[32px] border-t-[3px] sm:border-[3px] border-[#121318] p-5 pb-8 sm:p-6 max-h-[88dvh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                Couple Space ⚙️
              </h2>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white sticker-btn flex items-center justify-center cursor-pointer"
                aria-label="Close settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Google Account Status */}
            <div className="rounded-2xl bg-white p-4 border-2 border-[#121318] space-y-3">
              {authUser ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {authUser.photoURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={authUser.photoURL}
                        alt={authUser.displayName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full border-2 border-[#121318] object-cover"
                      />
                    ) : (
                      <MascotAvatar mascot={partners[activeUser].mascot} size={40} />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">
                        {authUser.displayName}
                      </div>
                      <div className="text-[11px] font-semibold text-[#121318]/65 truncate">
                        {authUser.email}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      void signOutUser();
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FFE4EC] border-2 border-[#121318] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black">
                      Google Login & Cloud Memory
                    </div>
                    <div className="text-[11px] font-semibold text-[#121318]/65">
                      {firebaseReady
                        ? "Sign in with Google to sync across phones"
                        : "Connect Firebase to unlock Google Login"}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      exitDemoMode();
                      onClose();
                    }}
                    className="px-3 py-2 rounded-xl bg-[#D8FF3E] border-2 border-[#121318] text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Sign In
                  </button>
                </div>
              )}
            </div>

            {/* Active Partner Switcher (Useful in Local Mode or Testing) */}
            <div className="rounded-2xl bg-white p-4 border-2 border-[#121318] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#121318]/70">
                <Users className="w-4 h-4" /> Active View (Partner Switch)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(["alex", "sam"] as const).map((id) => {
                  const p = partners[id];
                  const active = activeUser === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setActiveUser(id)}
                      className={`p-3 rounded-2xl border-2 border-[#121318] flex items-center gap-2.5 cursor-pointer transition-all ${
                        active
                          ? "bg-[#D8FF3E] shadow-[0_3px_0_#121318]"
                          : "bg-[#F6F5F0]"
                      }`}
                    >
                      <MascotAvatar mascot={p.mascot} size={36} />
                      <div className="text-left min-w-0">
                        <div className="font-extrabold text-xs truncate">
                          {p.name}
                        </div>
                        <div className="text-[10px] font-bold text-[#121318]/65 truncate">
                          “{p.nickname}”
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Customize Names */}
            <div className="rounded-2xl bg-white p-4 border-2 border-[#121318] space-y-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-[#121318]/70">
                Customize Names
              </span>
              {(["alex", "sam"] as const).map((id) => (
                <div key={id} className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={partners[id].name}
                    onChange={(e) =>
                      updatePartnerName(id, e.target.value, partners[id].nickname)
                    }
                    placeholder="Name"
                    className="px-3 py-2 rounded-xl bg-[#F6F5F0] border-2 border-[#121318] text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={partners[id].nickname}
                    onChange={(e) =>
                      updatePartnerName(id, partners[id].name, e.target.value)
                    }
                    placeholder="Nickname"
                    className="px-3 py-2 rounded-xl bg-[#F6F5F0] border-2 border-[#121318] text-xs font-bold"
                  />
                </div>
              ))}
            </div>

            {/* Pair Code & Firestore Sync Status */}
            <div className="rounded-2xl bg-[#121318] text-white p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#D8FF3E]">
                  <Database className="w-4 h-4" />
                  {cloudMode === "firestore"
                    ? "Cloud Firestore: LIVE 🟢"
                    : "Memory: Local Browser + Cross-Tab"}
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold">
                  <Cloud className="w-3 h-3 inline mr-1" />
                  {cloudMode === "firestore" ? "Cloud" : "Local"}
                </span>
              </div>

              <p className="text-[11px] text-white/70 leading-relaxed">
                {cloudMode === "firestore"
                  ? "Connected to Cloud Firestore! Your wishes, timer & chats are saved permanently and synced live."
                  : "Everything saves in browser memory across refreshes. Connect Firebase below for Google Login & multi-phone cloud sync!"}
              </p>

              <div className="flex items-center justify-between bg-white/10 rounded-xl px-3 py-2">
                <span className="text-xs font-mono font-bold tracking-wider">
                  Room: {displayCode}
                </span>
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1 rounded-lg bg-[#B97BFF] text-[#121318] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Copy
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowDbForm((s) => !s)}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-extrabold text-white cursor-pointer"
              >
                {showDbForm
                  ? "Hide Firebase Config"
                  : firebaseReady
                    ? "Update Firebase Config"
                    : "Connect Firebase Database 🔥"}
              </button>
            </div>

            {showDbForm && (
              <div className="rounded-2xl bg-white p-4 border-2 border-[#121318]">
                <FirebaseConfigForm
                  onConnected={() => {
                    setShowDbForm(false);
                    exitDemoMode();
                    onClose();
                  }}
                />
              </div>
            )}

            {/* Cute Actions: Replay Intro & Reset */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  onClose();
                  onReplayIntro();
                }}
                className="py-2.5 px-3 rounded-2xl bg-[#B97BFF] text-[#121318] text-xs font-extrabold sticker-btn flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" />
                Replay Intro
              </button>
              <button
                onClick={() => {
                  resetDemoData();
                  onClose();
                }}
                className="py-2.5 px-3 rounded-2xl bg-white text-[#121318] text-xs font-extrabold sticker-btn flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Demo
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
