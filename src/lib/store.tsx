"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import {
  arrayUnion,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import confetti from "canvas-confetti";
import {
  clearRuntimeFirebaseConfig,
  getFirebaseAuth,
  getFirebaseDb,
  googleProvider,
  isFirebaseConfigured,
  saveRuntimeFirebaseConfig,
  stripUndefined,
} from "./firebase";
import {
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_STUDY_TASKS,
  INITIAL_TIMER,
  INITIAL_WISHES,
} from "./seed";
import { soundEngine } from "./sound";
import type {
  AppNotification,
  AuthUserInfo,
  ChatMessage,
  FirebaseClientConfig,
  FloatingNudge,
  PartnerId,
  PartnerProfile,
  StudyTask,
  StudyTimerState,
  WishItem,
} from "@/types/wishit";

export type AppTheme = "cream" | "midnight";

interface SharedRoomState {
  partners: Record<PartnerId, PartnerProfile>;
  wishes: WishItem[];
  studyTasks: StudyTask[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  timer: StudyTimerState;
  monthlyBudget: number;
  streakDays: number;
  pairCode: string;
  memberUids?: string[];
  lastNudge: FloatingNudge | null;
  updatedAt: number;
}

interface WishItContextValue extends SharedRoomState {
  activeUser: PartnerId;
  partnerUser: PartnerId;
  setActiveUser: (id: PartnerId) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  cloudMode: "local-sync" | "firestore";
  firebaseReady: boolean;
  authUser: AuthUserInfo | null;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  activeRoomId: string | null;
  needsAuthGate: boolean;
  needsPairing: boolean;
  demoMode: boolean;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  createCoupleRoom: (customName?: string) => Promise<string | null>;
  joinCoupleRoom: (code: string) => Promise<boolean>;
  connectFirebaseConfig: (cfg: FirebaseClientConfig) => Promise<void>;
  disconnectFirebaseConfig: () => Promise<void>;
  addWish: (
    input: Omit<WishItem, "id" | "createdAt" | "status" | "createdBy">
  ) => void;
  claimWish: (wishId: string) => void;
  grantWish: (wishId: string) => void;
  deleteWish: (wishId: string) => void;
  addStudyTask: (title: string, owner: PartnerId | "both", tag: string) => void;
  toggleStudyTask: (taskId: string) => void;
  deleteStudyTask: (taskId: string) => void;
  toggleTimer: () => void;
  resetTimer: (mode?: StudyTimerState["mode"]) => void;
  completeTimerBonus: () => void;
  sendMessage: (
    text: string,
    opts?: { type?: ChatMessage["type"]; wishId?: string; voiceDurationSec?: number }
  ) => Promise<boolean>;
  reactToMessage: (messageId: string, emoji: string) => void;
  sendNudge: (emoji: string, label: string) => void;
  updatePartnerStatus: (emoji: string, text: string) => void;
  updatePartnerName: (id: PartnerId, name: string, nickname: string) => void;
  markNotificationsRead: () => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "wishit_room_state_v1";
const USER_KEY = "wishit_active_user_v1";
const DEMO_KEY = "wishit_demo_mode_v1";
const ROOM_CACHE_KEY = "wishit_room_id_v1";
const THEME_KEY = "wishit_theme_v1";
const CHANNEL_NAME = "wishit_sync_channel_v1";

function buildDefaultState(pairCode = "MOCHI-2026"): SharedRoomState {
  return {
    partners: INITIAL_PARTNERS,
    wishes: INITIAL_WISHES,
    studyTasks: INITIAL_STUDY_TASKS,
    messages: INITIAL_MESSAGES,
    notifications: INITIAL_NOTIFICATIONS,
    timer: INITIAL_TIMER,
    monthlyBudget: 400,
    streakDays: 7,
    pairCode,
    memberUids: [],
    lastNudge: null,
    updatedAt: 1795860600000,
  };
}

function generateRoomCode(): string {
  const words = ["MOCHI", "BOBA", "WISH", "COZY", "KITTY", "LUCK"];
  const prefix = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${num}`;
}

const WishItContext = createContext<WishItContextValue | null>(null);

export function WishItProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SharedRoomState>(() => buildDefaultState());
  const [activeUser, setActiveUserState] = useState<PartnerId>("alex");
  const [theme, setThemeState] = useState<AppTheme>("cream");
  const [hydrated, setHydrated] = useState(false);

  const [firebaseVersion, setFirebaseVersion] = useState(0);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUserInfo | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const latestStateRef = useRef(state);

  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  // Apply theme attribute to <html>
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  // 1. Hydrate localStorage & BroadcastChannel on client mount
  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      try {
        setFirebaseReady(isFirebaseConfigured());

        const savedTheme = localStorage.getItem(THEME_KEY) as AppTheme | null;
        if (savedTheme === "cream" || savedTheme === "midnight") {
          setThemeState(savedTheme);
        }

        const savedDemo = localStorage.getItem(DEMO_KEY);
        if (savedDemo === "true") {
          setDemoMode(true);
        }

        const savedUser = localStorage.getItem(USER_KEY) as PartnerId | null;
        if (savedUser === "alex" || savedUser === "sam") {
          setActiveUserState(savedUser);
        }

        const cachedRoom = localStorage.getItem(ROOM_CACHE_KEY);
        if (cachedRoom) {
          setActiveRoomId(cachedRoom);
        }

        const storageKey = cachedRoom ? `${STORAGE_KEY}_${cachedRoom}` : STORAGE_KEY;
        const raw = localStorage.getItem(storageKey) || localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SharedRoomState;
          if (parsed && Array.isArray(parsed.wishes)) {
            setState(parsed);
            latestStateRef.current = parsed;
          }
        }
      } catch {
        // ignore corrupted localStorage
      }
      setHydrated(true);
    }, 0);

    const persistOnUnload = () => {
      try {
        const key = activeRoomId ? `${STORAGE_KEY}_${activeRoomId}` : STORAGE_KEY;
        localStorage.setItem(key, JSON.stringify(latestStateRef.current));
      } catch {
        // ignore
      }
    };
    window.addEventListener("beforeunload", persistOnUnload);

    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        const incoming = ev.data as SharedRoomState;
        if (incoming && incoming.updatedAt) {
          latestStateRef.current = incoming;
          setState(incoming);
        }
      };
      return () => {
        window.clearTimeout(hydrateTimer);
        window.removeEventListener("beforeunload", persistOnUnload);
        ch.close();
      };
    }

    return () => {
      window.clearTimeout(hydrateTimer);
      window.removeEventListener("beforeunload", persistOnUnload);
    };
  }, [activeRoomId]);

  // 2. Listen to Firebase Auth state whenever Firebase is configured
  useEffect(() => {
    if (!hydrated) return;
    const configured = isFirebaseConfigured();
    const initTimer = window.setTimeout(() => {
      setFirebaseReady(configured);
    }, 0);

    if (!configured) {
      const doneT = window.setTimeout(() => {
        setAuthUser(null);
        setAuthLoading(false);
      }, 0);
      return () => {
        window.clearTimeout(initTimer);
        window.clearTimeout(doneT);
      };
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    if (!auth || !db) {
      const doneT = window.setTimeout(() => setAuthLoading(false), 0);
      return () => {
        window.clearTimeout(initTimer);
        window.clearTimeout(doneT);
      };
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setAuthUser(null);
        setActiveRoomId(null);
        setAuthLoading(false);
        return;
      }

      const info: AuthUserInfo = {
        uid: fbUser.uid,
        displayName: fbUser.displayName || "Sweetheart",
        email: fbUser.email || "",
        photoURL: fbUser.photoURL,
      };
      setAuthUser(info);
      setAuthError(null);

      try {
        const userSnap = await getDoc(doc(db, "users", fbUser.uid));
        if (userSnap.exists()) {
          const data = userSnap.data() as {
            roomId?: string;
            slot?: PartnerId;
          };
          if (data.roomId) {
            setActiveRoomId(data.roomId);
            localStorage.setItem(ROOM_CACHE_KEY, data.roomId);
          }
          if (data.slot === "alex" || data.slot === "sam") {
            setActiveUserState(data.slot);
            localStorage.setItem(USER_KEY, data.slot);
          }
        } else {
          setActiveRoomId(null);
        }
      } catch (err) {
        setAuthError(
          err instanceof Error
            ? err.message
            : "Could not load your Firestore profile. Check Firestore rules."
        );
      } finally {
        setAuthLoading(false);
      }
    });

    return () => {
      window.clearTimeout(initTimer);
      unsub();
    };
  }, [hydrated, firebaseVersion]);

  // 3. Subscribe to live Cloud Firestore room document when paired
  useEffect(() => {
    if (!firebaseReady || !authUser || !activeRoomId) return;
    const db = getFirebaseDb();
    if (!db) return;

    const roomRef = doc(db, "rooms", activeRoomId);
    const unsub = onSnapshot(
      roomRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as SharedRoomState;
          if (data && Array.isArray(data.wishes)) {
            latestStateRef.current = data;
            setState(data);

            // Auto-resolve slot from room partners UID so messages always match sender!
            if (data.partners?.alex?.uid === authUser.uid) {
              setActiveUserState("alex");
              localStorage.setItem(USER_KEY, "alex");
            } else if (data.partners?.sam?.uid === authUser.uid) {
              setActiveUserState("sam");
              localStorage.setItem(USER_KEY, "sam");
            }

            try {
              localStorage.setItem(
                `${STORAGE_KEY}_${activeRoomId}`,
                JSON.stringify(data)
              );
            } catch {
              // ignore
            }
          }
        }
      },
      (err) => {
        setAuthError(
          err.message || "Firestore sync error — verify your Firestore rules."
        );
      }
    );
    return () => unsub();
  }, [firebaseReady, authUser, activeRoomId]);

  const cloudMode: "local-sync" | "firestore" =
    firebaseReady && authUser && activeRoomId ? "firestore" : "local-sync";

  // 4. Persist & broadcast state changes cleanly outside setState updaters
  const commitState = useCallback(
    (updater: (prev: SharedRoomState) => SharedRoomState) => {
      const next: SharedRoomState = {
        ...updater(latestStateRef.current),
        updatedAt: Date.now(),
      };
      latestStateRef.current = next;
      setState(next);

      try {
        const key = activeRoomId ? `${STORAGE_KEY}_${activeRoomId}` : STORAGE_KEY;
        localStorage.setItem(key, JSON.stringify(next));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      channelRef.current?.postMessage(next);

      const db = getFirebaseDb();
      if (db && authUser && activeRoomId) {
        void setDoc(
          doc(db, "rooms", activeRoomId),
          stripUndefined(next),
          { merge: true }
        ).catch((err) => {
          setAuthError(
            err instanceof Error ? err.message : "Failed to save to Firestore"
          );
        });
      }
    },
    [activeRoomId, authUser]
  );

  // 5. Live 1-second timer tick + local checkpoint every 5 seconds
  useEffect(() => {
    if (!hydrated || !state.timer.isRunning) return;
    const id = window.setInterval(() => {
      const prev = latestStateRef.current;
      if (!prev.timer.isRunning) return;

      if (prev.timer.remainingSec <= 1) {
        soundEngine.playCelebration();
        void confetti({
          particleCount: 70,
          spread: 65,
          origin: { y: 0.7 },
          colors: ["#D8FF3E", "#B97BFF", "#FF6B8B", "#5CE1E6"],
        });
        const completedState: SharedRoomState = {
          ...prev,
          timer: {
            ...prev.timer,
            isRunning: false,
            remainingSec: prev.timer.durationSec,
            sessionsCompleted: prev.timer.sessionsCompleted + 1,
            loveCoins: prev.timer.loveCoins + 15,
            updatedAt: Date.now(),
          },
          notifications: [
            {
              id: `n-${Date.now()}`,
              title: "Focus Sprint Complete! 🎉",
              body: "+15 Love Coins added to your couple stash!",
              emoji: "⏱️",
              createdAt: new Date().toISOString(),
              read: false,
              targetUser: "all",
              kind: "study",
            },
            ...prev.notifications,
          ],
          updatedAt: Date.now(),
        };
        latestStateRef.current = completedState;
        setState(completedState);
        try {
          const key = activeRoomId ? `${STORAGE_KEY}_${activeRoomId}` : STORAGE_KEY;
          localStorage.setItem(key, JSON.stringify(completedState));
        } catch {
          // ignore
        }
        channelRef.current?.postMessage(completedState);
        const db = getFirebaseDb();
        if (db && authUser && activeRoomId) {
          void setDoc(
            doc(db, "rooms", activeRoomId),
            stripUndefined(completedState),
            { merge: true }
          );
        }
        return;
      }

      const nextTimerState: SharedRoomState = {
        ...prev,
        timer: {
          ...prev.timer,
          remainingSec: prev.timer.remainingSec - 1,
        },
      };
      latestStateRef.current = nextTimerState;
      setState(nextTimerState);

      if (nextTimerState.timer.remainingSec % 5 === 0) {
        try {
          const key = activeRoomId ? `${STORAGE_KEY}_${activeRoomId}` : STORAGE_KEY;
          localStorage.setItem(key, JSON.stringify(nextTimerState));
        } catch {
          // ignore
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [hydrated, state.timer.isRunning, activeRoomId, authUser]);

  // Theme actions
  const setTheme = useCallback((nextTheme: AppTheme) => {
    soundEngine.playPop(540);
    setThemeState(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "cream" ? "midnight" : "cream");
  }, [theme, setTheme]);

  // Auth & Pairing Actions
  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError(
        "Firebase is not configured yet. Add your Firebase config below or in .env.local!"
      );
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
      localStorage.removeItem(DEMO_KEY);
      setDemoMode(false);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err && "code" in err
          ? String((err as { code: string }).code)
          : "";
      if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request") {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      if (code === "auth/unauthorized-domain" && typeof window !== "undefined") {
        setAuthError(
          `Add "${window.location.hostname}" to Firebase Console → Authentication → Settings → Authorized domains.`
        );
        return;
      }
      setAuthError(
        err instanceof Error ? err.message : "Google Sign-In failed."
      );
    }
  }, []);

  const signOutUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
    setAuthUser(null);
    setActiveRoomId(null);
    localStorage.removeItem(ROOM_CACHE_KEY);
  }, []);

  const enterDemoMode = useCallback(() => {
    soundEngine.playPop(620);
    localStorage.setItem(DEMO_KEY, "true");
    setDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    localStorage.removeItem(DEMO_KEY);
    setDemoMode(false);
  }, []);

  const createCoupleRoom = useCallback(
    async (customName?: string): Promise<string | null> => {
      const db = getFirebaseDb();
      if (!db || !authUser) return null;
      setAuthError(null);
      const code = generateRoomCode();
      const firstName =
        customName?.trim() || authUser.displayName.split(" ")[0] || "Alex";

      const initialRoom = buildDefaultState(code);
      initialRoom.updatedAt = Date.now();
      initialRoom.memberUids = [authUser.uid];
      initialRoom.partners.alex = {
        ...initialRoom.partners.alex,
        name: firstName,
        uid: authUser.uid,
        email: authUser.email,
        photoUrl: authUser.photoURL || undefined,
      };

      try {
        await setDoc(doc(db, "rooms", code), stripUndefined(initialRoom));
        await setDoc(
          doc(db, "users", authUser.uid),
          stripUndefined({
            uid: authUser.uid,
            email: authUser.email,
            displayName: authUser.displayName,
            photoURL: authUser.photoURL || undefined,
            roomId: code,
            slot: "alex",
            updatedAt: Date.now(),
          })
        );
        localStorage.setItem(ROOM_CACHE_KEY, code);
        localStorage.setItem(USER_KEY, "alex");
        setActiveUserState("alex");
        setActiveRoomId(code);
        latestStateRef.current = initialRoom;
        setState(initialRoom);
        return code;
      } catch (err) {
        setAuthError(
          err instanceof Error
            ? err.message
            : "Could not create room in Firestore. Check security rules."
        );
        return null;
      }
    },
    [authUser]
  );

  const joinCoupleRoom = useCallback(
    async (rawCode: string): Promise<boolean> => {
      const db = getFirebaseDb();
      if (!db || !authUser) return false;
      setAuthError(null);
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        setAuthError("Please enter your partner's Couple Room code.");
        return false;
      }

      try {
        const snap = await getDoc(doc(db, "rooms", code));
        if (!snap.exists()) {
          setAuthError(`Room "${code}" not found. Double-check the code!`);
          return false;
        }
        const roomData = snap.data() as SharedRoomState;
        const firstName = authUser.displayName.split(" ")[0] || "Sam";

        let slot: PartnerId = "sam";
        if (roomData.partners?.alex?.uid === authUser.uid) {
          slot = "alex";
        } else if (roomData.partners?.sam?.uid === authUser.uid) {
          slot = "sam";
        }

        const updatedMembers = Array.from(
          new Set([...(roomData.memberUids || []), authUser.uid])
        );

        const nextRoom: SharedRoomState = {
          ...roomData,
          memberUids: updatedMembers,
          updatedAt: Date.now(),
          partners: {
            ...roomData.partners,
            [slot]: {
              ...roomData.partners[slot],
              name: firstName,
              uid: authUser.uid,
              email: authUser.email,
              photoUrl: authUser.photoURL || undefined,
            },
          },
        };

        await setDoc(doc(db, "rooms", code), stripUndefined(nextRoom), {
          merge: true,
        });
        await setDoc(
          doc(db, "users", authUser.uid),
          stripUndefined({
            uid: authUser.uid,
            email: authUser.email,
            displayName: authUser.displayName,
            photoURL: authUser.photoURL || undefined,
            roomId: code,
            slot,
            updatedAt: Date.now(),
          })
        );

        localStorage.setItem(ROOM_CACHE_KEY, code);
        localStorage.setItem(USER_KEY, slot);
        setActiveUserState(slot);
        setActiveRoomId(code);
        latestStateRef.current = nextRoom;
        setState(nextRoom);
        return true;
      } catch (err) {
        setAuthError(
          err instanceof Error
            ? err.message
            : "Could not join room. Check Firestore rules."
        );
        return false;
      }
    },
    [authUser]
  );

  const connectFirebaseConfig = useCallback(async (cfg: FirebaseClientConfig) => {
    setAuthError(null);
    await saveRuntimeFirebaseConfig(cfg);
    setFirebaseReady(true);
    setAuthLoading(true);
    setFirebaseVersion((v) => v + 1);
  }, []);

  const disconnectFirebaseConfig = useCallback(async () => {
    await clearRuntimeFirebaseConfig();
    setAuthUser(null);
    setActiveRoomId(null);
    setFirebaseReady(isFirebaseConfigured());
    setFirebaseVersion((v) => v + 1);
  }, []);

  const setActiveUser = useCallback((id: PartnerId) => {
    soundEngine.playPop(580);
    setActiveUserState(id);
    try {
      localStorage.setItem(USER_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  const partnerUser: PartnerId = activeUser === "alex" ? "sam" : "alex";

  const addWish = useCallback(
    (input: Omit<WishItem, "id" | "createdAt" | "status" | "createdBy">) => {
      soundEngine.playPop(640);
      const id = `w-${Date.now()}`;
      const creatorName = latestStateRef.current.partners[activeUser].name;
      commitState((prev) => ({
        ...prev,
        wishes: [
          {
            ...input,
            id,
            status: "open",
            createdBy: activeUser,
            createdAt: new Date().toISOString(),
          },
          ...prev.wishes,
        ],
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: `${creatorName} made a wish! ${input.emoji}`,
            body: `${input.title} ($${input.price})`,
            emoji: "✨",
            createdAt: new Date().toISOString(),
            read: false,
            targetUser: partnerUser,
            kind: "wish",
          },
          ...prev.notifications,
        ],
      }));
    },
    [activeUser, partnerUser, commitState]
  );

  const claimWish = useCallback(
    (wishId: string) => {
      soundEngine.playPop(700);
      const actorName = latestStateRef.current.partners[activeUser].name;
      commitState((prev) => {
        const target = prev.wishes.find((w) => w.id === wishId);
        if (!target) return prev;
        const isUnclaiming =
          target.status === "claimed" && target.claimedBy === activeUser;
        return {
          ...prev,
          wishes: prev.wishes.map((w) =>
            w.id === wishId
              ? {
                  ...w,
                  status: isUnclaiming ? "open" : "claimed",
                  claimedBy: isUnclaiming ? undefined : activeUser,
                }
              : w
          ),
          notifications: isUnclaiming
            ? prev.notifications
            : [
                {
                  id: `n-${Date.now()}`,
                  title: "Wish Reserved! 🤫",
                  body: `${actorName} claimed "${target.title}" to surprise you soon!`,
                  emoji: "🎀",
                  createdAt: new Date().toISOString(),
                  read: false,
                  targetUser: target.createdBy,
                  kind: "wish",
                },
                ...prev.notifications,
              ],
        };
      });
    },
    [activeUser, commitState]
  );

  const grantWish = useCallback(
    (wishId: string) => {
      soundEngine.playCelebration();
      void confetti({
        particleCount: 95,
        spread: 80,
        origin: { y: 0.65 },
        colors: ["#D8FF3E", "#B97BFF", "#FF6B8B", "#5CE1E6", "#121318"],
      });
      const actorName = latestStateRef.current.partners[activeUser].name;
      commitState((prev) => {
        const target = prev.wishes.find((w) => w.id === wishId);
        if (!target) return prev;
        return {
          ...prev,
          wishes: prev.wishes.map((w) =>
            w.id === wishId
              ? {
                  ...w,
                  status: "granted",
                  grantedBy: activeUser,
                  grantedAt: new Date().toISOString(),
                }
              : w
          ),
          timer: {
            ...prev.timer,
            loveCoins: prev.timer.loveCoins + 25,
          },
          notifications: [
            {
              id: `n-${Date.now()}`,
              title: `Wish Granted! 🎉 ${target.emoji}`,
              body: `${actorName} bought "${target.title}" for you!`,
              emoji: "💝",
              createdAt: new Date().toISOString(),
              read: false,
              targetUser: target.createdBy,
              kind: "granted",
            },
            ...prev.notifications,
          ],
        };
      });
    },
    [activeUser, commitState]
  );

  const deleteWish = useCallback(
    (wishId: string) => {
      soundEngine.playPop(340);
      commitState((prev) => ({
        ...prev,
        wishes: prev.wishes.filter((w) => w.id !== wishId),
      }));
    },
    [commitState]
  );

  const addStudyTask = useCallback(
    (title: string, owner: PartnerId | "both", tag: string) => {
      soundEngine.playPop(560);
      commitState((prev) => ({
        ...prev,
        studyTasks: [
          {
            id: `st-${Date.now()}`,
            title,
            completed: false,
            owner,
            tag,
            createdAt: new Date().toISOString(),
          },
          ...prev.studyTasks,
        ],
      }));
    },
    [commitState]
  );

  const toggleStudyTask = useCallback(
    (taskId: string) => {
      soundEngine.playPop(680);
      commitState((prev) => ({
        ...prev,
        studyTasks: prev.studyTasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        ),
      }));
    },
    [commitState]
  );

  const deleteStudyTask = useCallback(
    (taskId: string) => {
      commitState((prev) => ({
        ...prev,
        studyTasks: prev.studyTasks.filter((t) => t.id !== taskId),
      }));
    },
    [commitState]
  );

  const toggleTimer = useCallback(() => {
    soundEngine.playPop(600);
    commitState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        isRunning: !prev.timer.isRunning,
        startedBy: activeUser,
        updatedAt: Date.now(),
      },
    }));
  }, [activeUser, commitState]);

  const resetTimer = useCallback(
    (mode?: StudyTimerState["mode"]) => {
      soundEngine.playPop(460);
      commitState((prev) => {
        const nextMode = mode || prev.timer.mode;
        const durationSec =
          nextMode === "focus"
            ? 25 * 60
            : nextMode === "deep"
              ? 50 * 60
              : 10 * 60;
        return {
          ...prev,
          timer: {
            ...prev.timer,
            mode: nextMode,
            durationSec,
            remainingSec: durationSec,
            isRunning: false,
            updatedAt: Date.now(),
          },
        };
      });
    },
    [commitState]
  );

  const completeTimerBonus = useCallback(() => {
    soundEngine.playCelebration();
    void confetti({
      particleCount: 65,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#D8FF3E", "#B97BFF", "#5CE1E6"],
    });
    commitState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        isRunning: false,
        remainingSec: prev.timer.durationSec,
        sessionsCompleted: prev.timer.sessionsCompleted + 1,
        loveCoins: prev.timer.loveCoins + 15,
        updatedAt: Date.now(),
      },
    }));
  }, [commitState]);

  // Dedicated concurrent-safe sendMessage using Firestore arrayUnion!
  const sendMessage = useCallback(
    async (
      text: string,
      opts?: {
        type?: ChatMessage["type"];
        wishId?: string;
        voiceDurationSec?: number;
      }
    ): Promise<boolean> => {
      soundEngine.playPop(620);
      const cleanMessage = stripUndefined<ChatMessage>({
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: activeUser,
        text,
        createdAt: new Date().toISOString(),
        type: opts?.type || "text",
        wishId: opts?.wishId,
        voiceDurationSec: opts?.voiceDurationSec,
      });

      const next: SharedRoomState = {
        ...latestStateRef.current,
        messages: [...latestStateRef.current.messages, cleanMessage],
        updatedAt: Date.now(),
      };
      latestStateRef.current = next;
      setState(next);

      try {
        const key = activeRoomId ? `${STORAGE_KEY}_${activeRoomId}` : STORAGE_KEY;
        localStorage.setItem(key, JSON.stringify(next));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      channelRef.current?.postMessage(next);

      const db = getFirebaseDb();
      if (db && authUser && activeRoomId) {
        try {
          await updateDoc(doc(db, "rooms", activeRoomId), {
            messages: arrayUnion(cleanMessage),
            updatedAt: Date.now(),
          });
          setAuthError(null);
          return true;
        } catch (err) {
          // Fallback to setDoc merge if doc structure needed merge
          try {
            await setDoc(
              doc(db, "rooms", activeRoomId),
              stripUndefined(next),
              { merge: true }
            );
            setAuthError(null);
            return true;
          } catch (err2) {
            const msg =
              err2 instanceof Error
                ? err2.message
                : err instanceof Error
                  ? err.message
                  : "Failed to send message to Firestore";
            setAuthError(msg);
            return false;
          }
        }
      }
      return true;
    },
    [activeUser, activeRoomId, authUser]
  );

  const reactToMessage = useCallback(
    (messageId: string, emoji: string) => {
      soundEngine.playPop(740);
      commitState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === messageId
            ? { ...m, reaction: m.reaction === emoji ? undefined : emoji }
            : m
        ),
      }));
    },
    [commitState]
  );

  const sendNudge = useCallback(
    (emoji: string, label: string) => {
      soundEngine.playNudgeChime();
      const senderName = latestStateRef.current.partners[activeUser].name;
      commitState((prev) => ({
        ...prev,
        lastNudge: {
          id: `nud-${Date.now()}`,
          from: activeUser,
          emoji,
          label,
          timestamp: Date.now(),
        },
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: `${senderName} nudged you ${emoji}`,
            body: label,
            emoji,
            createdAt: new Date().toISOString(),
            read: false,
            targetUser: partnerUser,
            kind: "nudge",
          },
          ...prev.notifications,
        ],
      }));
    },
    [activeUser, partnerUser, commitState]
  );

  const updatePartnerStatus = useCallback(
    (emoji: string, text: string) => {
      soundEngine.playPop(540);
      commitState((prev) => ({
        ...prev,
        partners: {
          ...prev.partners,
          [activeUser]: {
            ...prev.partners[activeUser],
            statusEmoji: emoji,
            statusText: text,
          },
        },
      }));
    },
    [activeUser, commitState]
  );

  const updatePartnerName = useCallback(
    (id: PartnerId, name: string, nickname: string) => {
      commitState((prev) => ({
        ...prev,
        partners: {
          ...prev.partners,
          [id]: {
            ...prev.partners[id],
            name: name.trim() || prev.partners[id].name,
            nickname: nickname.trim() || prev.partners[id].nickname,
          },
        },
      }));
    },
    [commitState]
  );

  const markNotificationsRead = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [commitState]);

  const resetDemoData = useCallback(() => {
    const fresh = buildDefaultState(activeRoomId || "MOCHI-2026");
    commitState(() => fresh);
  }, [commitState, activeRoomId]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const needsAuthGate = !demoMode && (!firebaseReady || !authUser);
  const needsPairing =
    !demoMode && firebaseReady && Boolean(authUser) && !activeRoomId;

  return (
    <WishItContext.Provider
      value={{
        ...state,
        activeUser,
        partnerUser,
        setActiveUser,
        theme,
        setTheme,
        toggleTheme,
        cloudMode,
        firebaseReady,
        authUser,
        authLoading,
        authError,
        clearAuthError,
        activeRoomId,
        needsAuthGate,
        needsPairing,
        demoMode,
        enterDemoMode,
        exitDemoMode,
        signInWithGoogle,
        signOutUser,
        createCoupleRoom,
        joinCoupleRoom,
        connectFirebaseConfig,
        disconnectFirebaseConfig,
        addWish,
        claimWish,
        grantWish,
        deleteWish,
        addStudyTask,
        toggleStudyTask,
        deleteStudyTask,
        toggleTimer,
        resetTimer,
        completeTimerBonus,
        sendMessage,
        reactToMessage,
        sendNudge,
        updatePartnerStatus,
        updatePartnerName,
        markNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </WishItContext.Provider>
  );
}

export function useWishIt() {
  const ctx = useContext(WishItContext);
  if (!ctx) {
    throw new Error("useWishIt must be used inside WishItProvider");
  }
  return ctx;
}
