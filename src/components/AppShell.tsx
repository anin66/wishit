"use client";

import React, { memo, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Bell,
  BookOpen,
  Gift,
  Home,
  MessageCircleHeart,
  Moon,
  Plus,
  Settings2,
  Smartphone,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MascotAvatar } from "./CartoonArt";
import { HomeDashboard, type AppTab } from "./HomeDashboard";
import { IntroSplash } from "./IntroSplash";
import { soundEngine } from "@/lib/sound";
import { useTimerTick, useWishIt } from "@/lib/store";

function TabSkeleton() {
  return (
    <div className="space-y-4 animate-pulse py-2">
      <div className="h-28 rounded-[26px] theme-surface border border-[var(--border-ink)]" />
      <div className="h-44 rounded-[26px] theme-surface border border-[var(--border-ink)]" />
    </div>
  );
}

const WishlistBoard = dynamic(
  () => import("./WishlistBoard").then((m) => m.WishlistBoard),
  { loading: () => <TabSkeleton /> }
);
const TogetherStudio = dynamic(
  () => import("./TogetherStudio").then((m) => m.TogetherStudio),
  { loading: () => <TabSkeleton /> }
);
const ConnectLounge = dynamic(
  () => import("./ConnectLounge").then((m) => m.ConnectLounge),
  { loading: () => <TabSkeleton /> }
);
const AuthAndPairGate = dynamic(
  () => import("./AuthAndPairGate").then((m) => m.AuthAndPairGate),
  { loading: () => <TabSkeleton /> }
);
const AddWishModal = dynamic(
  () => import("./AddWishModal").then((m) => m.AddWishModal),
  { ssr: false }
);
const NotificationsDrawer = dynamic(
  () => import("./Drawers").then((m) => m.NotificationsDrawer),
  { ssr: false }
);
const SpaceSettingsDrawer = dynamic(
  () => import("./Drawers").then((m) => m.SpaceSettingsDrawer),
  { ssr: false }
);

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "home", label: "Home", icon: Home },
  { id: "wishes", label: "Wishes", icon: Gift },
  { id: "together", label: "Together", icon: BookOpen },
  { id: "connect", label: "Connect", icon: MessageCircleHeart },
];

/**
 * Isolated component subscribed to 1-second timer tick so AppShell never re-renders per second.
 */
const MiniTimerWidget = memo(function MiniTimerWidget({
  isRunning,
  onClick,
}: {
  isRunning: boolean;
  onClick: () => void;
}) {
  const remainingSec = useTimerTick();
  return (
    <div
      onClick={onClick}
      className="rounded-2xl theme-surface p-3.5 border border-[var(--border-ink)] shadow-sm cursor-pointer hover:bg-[var(--tint-lime)] transition-colors"
    >
      <div className="text-[10px] font-black uppercase tracking-wider text-[#9D7BFF]">
        Co-Study Status
      </div>
      <div className="font-[family-name:var(--font-display)] text-xl font-bold mt-0.5 tabular-nums">
        {Math.floor(remainingSec / 60)}:
        {String(remainingSec % 60).padStart(2, "0")}
      </div>
      <div className="text-[11px] font-bold theme-muted">
        {isRunning ? "Timer live 🟢" : "Tap to focus together"}
      </div>
    </div>
  );
});

export function AppShell() {
  const {
    activeUser,
    partnerUser,
    partners,
    setActiveUser,
    theme,
    toggleTheme,
    isLitePerf,
    notifications,
    lastNudge,
    timer,
    needsAuthGate,
    needsPairing,
    cloudMode,
    authUser,
  } = useWishIt();

  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [addWishOpen, setAddWishOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [phonePreview, setPhonePreview] = useState(false);
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [visibleNudgeId, setVisibleNudgeId] = useState<string | null>(null);

  const me = partners[activeUser];
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        if (window.self !== window.top) {
          setIsEmbedded(true);
          setShowIntro(false);
        } else if (sessionStorage.getItem("wishit_intro_seen") === "1") {
          setShowIntro(false);
        }
      } catch {
        // ignore cross-origin check
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const handleIntroDone = () => {
    setShowIntro(false);
    try {
      sessionStorage.setItem("wishit_intro_seen", "1");
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!lastNudge) return;
    const showT = window.setTimeout(() => {
      if (Date.now() - lastNudge.timestamp < 5000) {
        setVisibleNudgeId(lastNudge.id);
      }
    }, 0);
    const hideT = window.setTimeout(() => setVisibleNudgeId(null), 3500);
    return () => {
      window.clearTimeout(showT);
      window.clearTimeout(hideT);
    };
  }, [lastNudge]);

  const toggleSfx = () => {
    const next = !sfxOn;
    soundEngine.sfxEnabled = next;
    setSfxOn(next);
    if (next) soundEngine.playPop(640);
  };

  return (
    <MotionConfig reducedMotion={isLitePerf ? "always" : "user"}>
      <IntroSplash visible={showIntro} onDone={handleIntroDone} />

      {!showIntro && (needsAuthGate || needsPairing) ? (
        <AuthAndPairGate />
      ) : (
        <>
          {/* Live Floating Nudge Sticker Toast */}
          <AnimatePresence>
            {lastNudge && visibleNudgeId === lastNudge.id && (
              <motion.div
                initial={{ y: -70, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -70, opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-2xl bg-[var(--accent-lime)] text-[#181920] border border-[var(--border-strong)] shadow-lg flex items-center gap-2.5 max-w-[90vw]"
              >
                <span className="text-2xl">{lastNudge.emoji}</span>
                <div className="text-xs font-extrabold">
                  <span className="text-[#9333EA]">
                    {partners[lastNudge.from].name}:
                  </span>{" "}
                  {lastNudge.label}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {phonePreview && !isEmbedded ? (
            <div className="min-h-dvh bg-[#E7E5DC] flex flex-col items-center justify-center py-5 px-4 gap-4">
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1.5 rounded-full bg-[#121318] text-[#D8FF3E] text-xs font-extrabold border-2 border-[#121318]">
                  📱 Mobile Preview (390 × 800)
                </span>
                <button
                  onClick={() => setPhonePreview(false)}
                  className="px-4 py-1.5 rounded-full bg-[#B97BFF] text-[#121318] text-xs font-extrabold sticker-btn cursor-pointer"
                >
                  ← Back to Full View
                </button>
              </div>

              <div className="w-[390px] h-[800px] max-h-[85dvh] rounded-[44px] border-[8px] border-[#121318] shadow-[0_18px_40px_rgba(18,19,24,0.28)] overflow-hidden bg-[var(--bg-canvas)]">
                <iframe
                  src="/"
                  title="WishIt Mobile Preview"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          ) : (
            <div className="min-h-dvh w-full flex flex-col">
              {/* Mobile hides main header in dedicated full-screen Connect chat */}
              <header
                className={`sticky top-0 z-30 bg-[var(--bg-canvas)]/95 sm:bg-[var(--bg-canvas)]/88 sm:backdrop-blur-md border-b border-[var(--border-ink)] px-4 sm:px-6 py-3 ${
                  activeTab === "connect" ? "hidden lg:block" : ""
                }`}
              >
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => setActiveTab("home")}
                      className="flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <span className="w-8 h-8 rounded-xl bg-[var(--surface-dark)] text-[var(--accent-lime)] font-[family-name:var(--font-display)] font-bold text-lg flex items-center justify-center border border-[var(--border-strong)]">
                        W
                      </span>
                      <span className="font-[family-name:var(--font-display)] font-bold text-xl hidden sm:inline">
                        Wish<span className="text-[#9D7BFF]">It</span>
                      </span>
                    </button>

                    <button
                      onClick={() =>
                        cloudMode === "firestore"
                          ? setSettingsOpen(true)
                          : setActiveUser(partnerUser)
                      }
                      className="px-2.5 py-1 rounded-full theme-surface border border-[var(--border-strong)] shadow-sm flex items-center gap-1.5 cursor-pointer hover:bg-[var(--accent-lime)] hover:text-[#181920] transition-colors shrink-0"
                      title={
                        cloudMode === "firestore"
                          ? "Cloud Firestore connected — open Couple Space"
                          : "Tap to switch between partners!"
                      }
                    >
                      {authUser?.photoURL ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={authUser.photoURL}
                          alt={me.name}
                          referrerPolicy="no-referrer"
                          className="w-[22px] h-[22px] rounded-full border border-[var(--border-strong)] object-cover"
                        />
                      ) : (
                        <MascotAvatar mascot={me.mascot} size={22} />
                      )}
                      <span className="text-xs font-extrabold truncate max-w-[90px]">
                        {me.name}
                      </span>
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-[var(--surface-dark)] text-[var(--accent-lime)]">
                        {cloudMode === "firestore" ? "Cloud 🟢" : "Swap"}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {!isEmbedded && (
                      <button
                        onClick={() => setPhonePreview(true)}
                        className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-strong)] theme-surface text-xs font-extrabold cursor-pointer hover:bg-[var(--accent-lime)] hover:text-[#181920] transition-colors whitespace-nowrap"
                        title="Toggle Mobile Frame Preview"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        Phone View
                      </button>
                    )}

                    <button
                      onClick={toggleTheme}
                      className="w-9 h-9 rounded-full theme-surface border border-[var(--border-strong)] flex items-center justify-center cursor-pointer hover:bg-[var(--accent-purple)] hover:text-[#181920] transition-colors"
                      aria-label="Toggle theme"
                      title={
                        theme === "cream"
                          ? "Switch to Midnight Velvet theme"
                          : "Switch to Soft Cream theme"
                      }
                    >
                      {theme === "cream" ? (
                        <Moon className="w-4 h-4" />
                      ) : (
                        <Sun className="w-4 h-4 text-[var(--accent-lime)]" />
                      )}
                    </button>

                    <button
                      onClick={toggleSfx}
                      className="w-9 h-9 rounded-full theme-surface border border-[var(--border-strong)] flex items-center justify-center cursor-pointer hover:bg-[var(--accent-lime)] hover:text-[#181920] transition-colors"
                      aria-label="Toggle sound effects"
                    >
                      {sfxOn ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4 opacity-45" />
                      )}
                    </button>

                    <button
                      onClick={() => setAlertsOpen(true)}
                      className="relative w-9 h-9 rounded-full theme-surface border border-[var(--border-strong)] flex items-center justify-center cursor-pointer hover:bg-[var(--accent-lime)] hover:text-[#181920] transition-colors"
                      aria-label="Open notifications"
                    >
                      <Bell className="w-4 h-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF6B8B] text-white text-[10px] font-black flex items-center justify-center border border-[var(--bg-canvas)]">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => setSettingsOpen(true)}
                      className="w-9 h-9 rounded-full bg-[var(--surface-dark)] text-[var(--accent-lime)] border border-[var(--border-strong)] flex items-center justify-center cursor-pointer"
                      aria-label="Open space settings"
                    >
                      <Settings2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </header>

              <div
                className={`flex-1 w-full max-w-6xl mx-auto flex gap-6 ${
                  activeTab === "connect"
                    ? "px-0 pt-0 pb-0 lg:px-6 lg:pt-4 lg:pb-4"
                    : "px-4 sm:px-6 pt-4 pb-28 lg:pb-10"
                }`}
              >
                <aside className="hidden lg:flex flex-col w-56 shrink-0 gap-3 sticky top-20 self-start">
                  <div className="rounded-[26px] bg-[var(--surface-dark)] text-white p-3 space-y-1.5 sticker-card-dark">
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActiveTab(item.id)}
                          className={`relative w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-sm font-extrabold cursor-pointer transition-colors ${
                            active
                              ? "text-[#181920]"
                              : "text-white/75 hover:text-white"
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="desktop-nav-pill"
                              transition={{
                                type: "spring",
                                stiffness: 320,
                                damping: 28,
                              }}
                              className="absolute inset-0 rounded-2xl bg-[var(--accent-lime)]"
                            />
                          )}
                          <Icon className="w-4 h-4 relative z-10" />
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setAddWishOpen(true)}
                    className="w-full py-3 rounded-2xl bg-[var(--accent-purple)] text-[#181920] font-extrabold text-sm sticker-btn flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Make a Wish
                  </button>

                  <MiniTimerWidget
                    isRunning={timer.isRunning}
                    onClick={() => setActiveTab("together")}
                  />
                </aside>

                <main className="flex-1 min-w-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {activeTab === "home" && (
                        <HomeDashboard
                          onNavigate={setActiveTab}
                          onOpenAddWish={() => setAddWishOpen(true)}
                        />
                      )}
                      {activeTab === "wishes" && (
                        <WishlistBoard
                          onOpenAddWish={() => setAddWishOpen(true)}
                          onSharedToChat={() => setActiveTab("connect")}
                        />
                      )}
                      {activeTab === "together" && <TogetherStudio />}
                      {activeTab === "connect" && (
                        <ConnectLounge onBack={() => setActiveTab("home")} />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </main>
              </div>

              {activeTab !== "connect" && (
              <nav className="lg:hidden fixed bottom-4 inset-x-4 z-40 max-w-md mx-auto">
                <div className="rounded-[28px] bg-[var(--surface-dark)] text-white p-1.5 border border-white/15 shadow-xl flex items-center justify-between gap-1">
                  {NAV_ITEMS.slice(0, 2).map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`relative flex-1 py-2.5 rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold cursor-pointer ${
                          active ? "text-[#181920]" : "text-white/70"
                        }`}
                      >
                        {active && (
                          <motion.div
                            layoutId="mobile-nav-pill"
                            transition={{
                              type: "spring",
                              stiffness: 340,
                              damping: 28,
                            }}
                            className="absolute inset-0 rounded-[22px] bg-[var(--accent-lime)]"
                          />
                        )}
                        <Icon className="w-4 h-4 relative z-10" />
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setAddWishOpen(true)}
                    className="w-12 h-12 rounded-2xl bg-[var(--accent-purple)] text-[#181920] border border-white/60 flex items-center justify-center shrink-0 mx-0.5 shadow-md cursor-pointer active:scale-95 transition-transform"
                    aria-label="Add wish"
                  >
                    <Plus className="w-6 h-6 stroke-[2.8]" />
                  </button>

                  {NAV_ITEMS.slice(2).map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`relative flex-1 py-2.5 rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold cursor-pointer ${
                          active ? "text-[#181920]" : "text-white/70"
                        }`}
                      >
                        {active && (
                          <motion.div
                            layoutId="mobile-nav-pill"
                            transition={{
                              type: "spring",
                              stiffness: 340,
                              damping: 28,
                            }}
                            className="absolute inset-0 rounded-[22px] bg-[var(--accent-lime)]"
                          />
                        )}
                        <Icon className="w-4 h-4 relative z-10" />
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>
              )}
            </div>
          )}

          {/* Only mount modals/drawers when opened */}
          {addWishOpen && (
            <AddWishModal
              open={addWishOpen}
              onClose={() => setAddWishOpen(false)}
            />
          )}
          {alertsOpen && (
            <NotificationsDrawer
              open={alertsOpen}
              onClose={() => setAlertsOpen(false)}
            />
          )}
          {settingsOpen && (
            <SpaceSettingsDrawer
              open={settingsOpen}
              onClose={() => setSettingsOpen(false)}
              onReplayIntro={() => setShowIntro(true)}
            />
          )}
        </>
      )}
    </MotionConfig>
  );
}
