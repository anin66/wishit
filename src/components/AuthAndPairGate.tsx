"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  HeartHandshake,
  KeyRound,
  LogOut,
  Sparkles,
  Wrench,
} from "lucide-react";
import { CrownedKitty, MascotAvatar, SparkleDoodle } from "./CartoonArt";
import { useWishIt } from "@/lib/store";

function GoogleLogo() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function FirebaseConfigForm({
  onConnected,
}: {
  onConnected?: () => void;
}) {
  const { connectFirebaseConfig, firebaseReady, disconnectFirebaseConfig } =
    useWishIt();
  const [rawSnippet, setRawSnippet] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [authDomain, setAuthDomain] = useState("");
  const [projectId, setProjectId] = useState("");
  const [appId, setAppId] = useState("");
  const [parseMsg, setParseMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleParseSnippet = (text: string) => {
    setRawSnippet(text);
    const grab = (key: string) => {
      const m = text.match(new RegExp(`${key}\\s*[:=]\\s*["'\`]([^"'\`]+)["'\`]`));
      return m ? m[1].trim() : "";
    };
    const k = grab("apiKey");
    const d = grab("authDomain");
    const p = grab("projectId");
    const a = grab("appId");
    if (k) setApiKey(k);
    if (d) setAuthDomain(d);
    if (p) setProjectId(p);
    if (a) setAppId(a);
    if (k && p && a) {
      setParseMsg("Detected Firebase keys automatically! ✨");
    } else {
      setParseMsg(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !projectId.trim() || !appId.trim()) {
      setParseMsg("Please enter apiKey, projectId, and appId.");
      return;
    }
    setSaving(true);
    await connectFirebaseConfig({
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim() || `${projectId.trim()}.firebaseapp.com`,
      projectId: projectId.trim(),
      appId: appId.trim(),
    });
    setSaving(false);
    onConnected?.();
  };

  return (
    <form onSubmit={handleSave} className="space-y-3 text-left">
      <div>
        <label className="text-[11px] font-black uppercase tracking-wider text-[#121318]/70">
          Paste Firebase Config Snippet (Optional Auto-Fill)
        </label>
        <textarea
          rows={3}
          value={rawSnippet}
          onChange={(e) => handleParseSnippet(e.target.value)}
          placeholder={`const firebaseConfig = {\n  apiKey: "...",\n  authDomain: "...",\n  projectId: "...",\n  appId: "..."\n};`}
          className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F6F5F0] border-2 border-[#121318] text-[11px] font-mono focus:outline-none focus:ring-2 focus:ring-[#B97BFF]"
        />
        {parseMsg && (
          <p className="text-[11px] font-bold text-[#16A34A] mt-1">{parseMsg}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          type="text"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="apiKey (AIza...)"
          className="px-3 py-2 rounded-xl bg-white border-2 border-[#121318] text-xs font-bold"
        />
        <input
          type="text"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          placeholder="projectId (my-wishit-app)"
          className="px-3 py-2 rounded-xl bg-white border-2 border-[#121318] text-xs font-bold"
        />
        <input
          type="text"
          value={authDomain}
          onChange={(e) => setAuthDomain(e.target.value)}
          placeholder="authDomain (optional)"
          className="px-3 py-2 rounded-xl bg-white border-2 border-[#121318] text-xs font-bold"
        />
        <input
          type="text"
          value={appId}
          onChange={(e) => setAppId(e.target.value)}
          placeholder="appId (1:...:web:...)"
          className="px-3 py-2 rounded-xl bg-white border-2 border-[#121318] text-xs font-bold"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={saving}
          className="flex-1 py-2.5 px-4 rounded-2xl bg-[#D8FF3E] text-[#121318] text-xs font-black sticker-btn cursor-pointer"
        >
          {saving ? "Connecting..." : "Save & Connect Firebase 🔥"}
        </button>
        {firebaseReady && (
          <button
            type="button"
            onClick={() => void disconnectFirebaseConfig()}
            className="py-2.5 px-3 rounded-2xl bg-white text-[#EF4444] text-xs font-extrabold border-2 border-[#121318] cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  );
}

export function AuthAndPairGate() {
  const {
    firebaseReady,
    authUser,
    authLoading,
    authError,
    needsPairing,
    signInWithGoogle,
    signOutUser,
    createCoupleRoom,
    joinCoupleRoom,
    enterDemoMode,
  } = useWishIt();

  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [showSetup, setShowSetup] = useState(!firebaseReady);

  const handleCreateRoom = async () => {
    setBusy(true);
    await createCoupleRoom();
    setBusy(false);
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await joinCoupleRoom(joinCode);
    setBusy(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-sticker-grid p-6">
        <div className="px-6 py-4 rounded-3xl bg-white sticker-card flex items-center gap-3">
          <SparkleDoodle color="#D8FF3E" className="w-6 h-6 animate-spin" />
          <span className="font-[family-name:var(--font-display)] font-bold">
            Checking your Couple Space...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-sticker-grid p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-md space-y-4"
      >
        {/* Top Mascot Header */}
        <div className="rounded-[32px] bg-[#121318] text-white p-6 sticker-card-dark relative overflow-hidden text-center">
          <div className="absolute -top-12 -left-10 w-36 h-36 rounded-full bg-[#D8FF3E]/20 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-10 w-36 h-36 rounded-full bg-[#B97BFF]/25 blur-2xl pointer-events-none" />

          <div className="flex items-center justify-center -space-x-3 mb-3">
            <MascotAvatar mascot="mochi-bear" size={56} mood="love" />
            <CrownedKitty className="w-16 h-16 z-10" />
            <MascotAvatar mascot="boba-bunny" size={56} mood="love" />
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Wish<span className="text-[#D8FF3E]">It</span>{" "}
            <span className="font-[family-name:var(--font-hand)] text-3xl text-[#B97BFF]">
              for two!
            </span>
          </h1>
          <p className="text-xs text-white/75 font-medium mt-1">
            {needsPairing
              ? "One last step: pair your Google account with your partner 💖"
              : "Sign in with Google to save wishes, chats & study streaks in the cloud."}
          </p>
        </div>

        {/* Error Banner */}
        {authError && (
          <div className="rounded-2xl bg-[#FFE4EC] border-2 border-[#121318] p-3 text-xs font-extrabold text-[#9F1239]">
            ⚠️ {authError}
          </div>
        )}

        {/* CASE 1: Signed in with Google -> Needs Couple Room Pairing */}
        {authUser && needsPairing ? (
          <div className="rounded-[30px] bg-white p-5 sticker-card space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-dashed border-[#121318]/15">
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
                  <MascotAvatar mascot="mochi-bear" size={40} />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-black truncate">
                    Hey {authUser.displayName}! ✨
                  </div>
                  <div className="text-[11px] font-semibold text-[#121318]/60 truncate">
                    {authUser.email}
                  </div>
                </div>
              </div>
              <button
                onClick={() => void signOutUser()}
                className="p-2 rounded-xl bg-[#F6F5F0] border-2 border-[#121318] text-xs font-bold cursor-pointer hover:bg-[#FFE4EC]"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Option A: Create Room */}
            <div className="rounded-2xl bg-[#D8FF3E] p-4 border-2 border-[#121318] space-y-2">
              <div className="flex items-center gap-2 font-black text-sm">
                <Sparkles className="w-4 h-4" />
                Start a New Couple Room
              </div>
              <p className="text-xs font-semibold text-[#121318]/75">
                Get an invite code to text to your partner so they can join your shared board.
              </p>
              <button
                onClick={handleCreateRoom}
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-[#121318] text-[#D8FF3E] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                {busy ? "Creating..." : "Create Our Couple Room"}
              </button>
            </div>

            {/* Option B: Join Partner's Room */}
            <form
              onSubmit={handleJoinRoom}
              className="rounded-2xl bg-[#F3E8FF] p-4 border-2 border-[#121318] space-y-2.5"
            >
              <div className="flex items-center gap-2 font-black text-sm">
                <KeyRound className="w-4 h-4" />
                Got a Code from Your Partner?
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="e.g. MOCHI-482"
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-white border-2 border-[#121318] text-xs font-black tracking-wider uppercase"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2.5 rounded-xl bg-[#B97BFF] text-[#121318] text-xs font-black border-2 border-[#121318] flex items-center gap-1 cursor-pointer shrink-0"
                >
                  Join <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* CASE 2: Google Sign-In + Firebase Connector */
          <div className="rounded-[30px] bg-white p-5 sticker-card space-y-4">
            {/* Firebase Status Pill */}
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border-2 border-[#121318] ${
                  firebaseReady ? "bg-[#D8FF3E]" : "bg-[#FFE4EC]"
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                {firebaseReady
                  ? "Firebase Ready ✓"
                  : "Firebase Not Connected Yet"}
              </span>

              <button
                type="button"
                onClick={() => setShowSetup((s) => !s)}
                className="text-xs font-extrabold underline flex items-center gap-1 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                {showSetup ? "Hide Setup" : "Configure DB"}
              </button>
            </div>

            {firebaseReady && (
              <button
                onClick={() => void signInWithGoogle()}
                className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-[#F6F5F0] text-[#121318] font-extrabold text-sm sticker-btn flex items-center justify-center gap-3 cursor-pointer"
              >
                <GoogleLogo />
                Continue with Google
              </button>
            )}

            {showSetup && (
              <div className="pt-2 border-t-2 border-dashed border-[#121318]/15 space-y-3">
                <div className="rounded-2xl bg-[#F6F5F0] p-3 border border-[#121318]/20 text-[11px] font-semibold space-y-1 text-[#121318]/80">
                  <div className="font-black text-xs text-[#121318] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9333EA]" />
                    3-Minute Firebase Setup:
                  </div>
                  <p>1. Go to console.firebase.google.com → Create project.</p>
                  <p>2. Authentication → Sign-in method → Enable <b>Google</b>.</p>
                  <p>3. Firestore Database → Create database (Production/Test).</p>
                  <p>4. Project Settings → Add Web App → Paste config below!</p>
                </div>

                <FirebaseConfigForm />
              </div>
            )}

            {/* Local Memory Fallback Button */}
            <div className="pt-2 border-t-2 border-dashed border-[#121318]/15 text-center space-y-2">
              <button
                onClick={enterDemoMode}
                className="w-full py-3 px-4 rounded-2xl bg-[#B97BFF] text-[#121318] font-extrabold text-xs sm:text-sm sticker-btn cursor-pointer"
              >
                Continue in Local Browser Memory ⚡ (No Login Needed)
              </button>
              <p className="text-[11px] font-medium text-[#121318]/60">
                Saves wishes, chats & tasks in your browser right away. Connect Firebase anytime in Settings!
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
