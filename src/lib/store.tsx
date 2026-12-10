"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
  collection,
  doc,
  getDoc,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  clearRuntimeFirebaseConfig,
  getFirebaseAuth,
  getFirebaseDb,
  googleProvider,
  isFirebaseConfigured,
  saveRuntimeFirebaseConfig,
  stripUndefined,
} from "./firebase";
import { compressImageFile, uploadChatMedia } from "./media";
import {
  isExamGoalCompletedByBoth,
  isExamGoalPinnedAndLocked,
  isSubjectCompletedBy,
} from "./syllabusParser";
import { isSoloAnimatedEmoji } from "@/components/TelegramEmojis";
import {
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_STUDY_TASKS,
  INITIAL_TIMER,
  INITIAL_WISHES,
  LEGACY_DUMMY_MESSAGE_IDS,
  LEGACY_DUMMY_NOTIFICATION_IDS,
  LEGACY_DUMMY_STUDY_TASK_IDS,
  LEGACY_DUMMY_UNGRANTED_WISH_IDS,
  LEGACY_DUMMY_WISH_IDS,
  LEGACY_SEED_COINS,
  LEGACY_SEED_SESSIONS,
  LEGACY_SEED_STREAK,
} from "./seed";
import { soundEngine } from "./sound";
import type {
  AppNotification,
  AuthUserInfo,
  ChatMessage,
  ChatMessageType,
  ChatReplyPreview,
  ChatThemeId,
  ExamGoal,
  ExamModule,
  FirebaseClientConfig,
  FloatingNudge,
  PartnerId,
  PartnerProfile,
  StudyEvent,
  StudyFile,
  StudyFolder,
  StudyFolderCategory,
  StudyTask,
  StudyTimerState,
  TypingIndicator,
  WishItem,
} from "@/types/wishit";

export type AppTheme = "cream" | "midnight";
export type PerfMode = "auto" | "smooth" | "lite";

interface SharedRoomState {
  partners: Record<PartnerId, PartnerProfile>;
  wishes: WishItem[];
  studyTasks: StudyTask[];
  driveFolders?: StudyFolder[];
  driveFiles?: StudyFile[];
  studyEvents?: StudyEvent[];
  examGoals?: ExamGoal[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  timer: StudyTimerState;
  monthlyBudget: number;
  streakDays: number;
  pairCode: string;
  memberUids?: string[];
  typing?: Partial<Record<PartnerId, TypingIndicator>>;
  chatTheme?: ChatThemeId;
  chatWallpaperUrl?: string;
  lastNudge: FloatingNudge | null;
  seedCleanedV1?: boolean;
  updatedAt: number;
}

interface WishItContextValue extends SharedRoomState {
  activeUser: PartnerId;
  partnerUser: PartnerId;
  setActiveUser: (id: PartnerId) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  perfMode: PerfMode;
  setPerfMode: (mode: PerfMode) => void;
  isLitePerf: boolean;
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
  driveFolders: StudyFolder[];
  driveFiles: StudyFile[];
  studyEvents: StudyEvent[];
  examGoals: ExamGoal[];
  createDriveFolder: (
    name: string,
    parentId: string | null,
    category?: StudyFolderCategory,
    colorTag?: StudyFolder["colorTag"]
  ) => StudyFolder;
  renameDriveFolder: (folderId: string, newName: string) => void;
  deleteDriveFolder: (folderId: string) => void;
  uploadDriveFile: (opts: {
    file: File;
    folderId: string | null;
    note?: string;
    onProgress?: (pct: number) => void;
  }) => Promise<StudyFile | null>;
  deleteDriveFile: (fileId: string) => void;
  addStudyEvent: (
    input: Omit<StudyEvent, "id" | "createdAt" | "createdBy">
  ) => void;
  toggleStudyEventDone: (eventId: string) => void;
  deleteStudyEvent: (eventId: string) => void;
  createExamGoal: (input: {
    title: string;
    examDate: string;
    triggerDaysBefore?: number;
    subjects: Array<{
      name: string;
      examDate?: string;
      modules?: ExamModule[];
      syllabusFileName?: string;
      syllabusFileUrl?: string;
    }>;
  }) => void;
  addExamSubject: (
    goalId: string,
    subject: {
      name: string;
      examDate?: string;
      modules?: ExamModule[];
      syllabusFileName?: string;
      syllabusFileUrl?: string;
    }
  ) => void;
  uploadSubjectSyllabus: (
    goalId: string,
    subjectId: string,
    payload: {
      modules: ExamModule[];
      syllabusFileName?: string;
      syllabusFileUrl?: string;
    }
  ) => void;
  addExamModule: (goalId: string, subjectId: string, title: string) => void;
  addExamTopic: (
    goalId: string,
    subjectId: string,
    moduleId: string,
    title: string
  ) => void;
  toggleExamTopicForMe: (
    goalId: string,
    subjectId: string,
    moduleId: string,
    topicId: string
  ) => void;
  toggleExamSubjectForMe: (goalId: string, subjectId: string) => void;
  archiveExamGoal: (goalId: string) => boolean;
  deleteExamGoal: (goalId: string) => boolean;
  toggleTimer: () => void;
  resetTimer: (mode?: StudyTimerState["mode"]) => void;
  completeTimerBonus: () => void;
  sendMessage: (
    text: string,
    opts?: {
      type?: ChatMessageType;
      wishId?: string;
      voiceDurationSec?: number;
      stickerText?: string;
      replyTo?: ChatReplyPreview;
    }
  ) => Promise<boolean>;
  sendMediaMessage: (opts: {
    file: Blob;
    fileName: string;
    mimeType: string;
    kind: "image" | "video" | "audio" | "document";
    caption?: string;
    durationSec?: number;
    replyTo?: ChatReplyPreview;
  }) => Promise<boolean>;
  reactToMessage: (messageId: string, emoji: string) => void;
  unsendMessage: (messageId: string) => void;
  markMessagesSeen: () => void;
  setTypingStatus: (mode: "typing" | "recording" | null) => void;
  sendNudge: (emoji: string, label: string) => void;
  updatePartnerStatus: (emoji: string, text: string) => void;
  updatePartnerName: (id: PartnerId, name: string, nickname: string) => void;
  setChatTheme: (themeId: ChatThemeId, customUrl?: string) => void;
  uploadChatWallpaper: (file: File) => Promise<boolean>;
  markNotificationsRead: () => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "wishit_room_state_v1";
const USER_KEY = "wishit_active_user_v1";
const DEMO_KEY = "wishit_demo_mode_v1";
const ROOM_CACHE_KEY = "wishit_room_id_v1";
const THEME_KEY = "wishit_theme_v1";
const PERF_KEY = "wishit_perf_mode_v1";
const CHANNEL_NAME = "wishit_sync_channel_v1";

function buildDefaultState(pairCode = "MOCHI-2026"): SharedRoomState {
  return {
    partners: INITIAL_PARTNERS,
    wishes: INITIAL_WISHES,
    studyTasks: INITIAL_STUDY_TASKS,
    driveFolders: [],
    driveFiles: [],
    studyEvents: [],
    examGoals: [],
    messages: INITIAL_MESSAGES,
    notifications: INITIAL_NOTIFICATIONS,
    timer: INITIAL_TIMER,
    monthlyBudget: 400,
    streakDays: 0,
    pairCode,
    memberUids: [],
    typing: {},
    lastNudge: null,
    seedCleanedV1: true,
    updatedAt: 1795860600000,
  };
}

/**
 * Strips legacy seeded dummy wishes, granted wishes, coins, sessions, tasks,
 * messages, and notifications from previously created rooms once.
 */
function stripLegacyDummyData(room: SharedRoomState): {
  cleaned: SharedRoomState;
  changed: boolean;
} {
  if (room.seedCleanedV1) {
    return { cleaned: room, changed: false };
  }

  const wishes = Array.isArray(room.wishes) ? room.wishes : [];
  const studyTasks = Array.isArray(room.studyTasks) ? room.studyTasks : [];
  const messages = Array.isArray(room.messages) ? room.messages : [];
  const notifications = Array.isArray(room.notifications) ? room.notifications : [];
  const timer = room.timer || INITIAL_TIMER;

  const hasDummyWishes = wishes.some((w) => LEGACY_DUMMY_WISH_IDS.has(w.id));
  const hasDummyTasks = studyTasks.some((t) => LEGACY_DUMMY_STUDY_TASK_IDS.has(t.id));
  const hasDummyMsgs = messages.some((m) => LEGACY_DUMMY_MESSAGE_IDS.has(m.id));
  const hasDummyNotifs = notifications.some((n) =>
    LEGACY_DUMMY_NOTIFICATION_IDS.has(n.id)
  );
  const hasSeedTimer =
    timer.loveCoins >= LEGACY_SEED_COINS &&
    timer.sessionsCompleted >= LEGACY_SEED_SESSIONS;

  if (
    !hasDummyWishes &&
    !hasDummyTasks &&
    !hasDummyMsgs &&
    !hasDummyNotifs &&
    !hasSeedTimer
  ) {
    return { cleaned: room, changed: false };
  }

  const newlyGrantedDummyCount = wishes.filter(
    (w) => LEGACY_DUMMY_UNGRANTED_WISH_IDS.has(w.id) && w.status === "granted"
  ).length;

  const coinDeduction = LEGACY_SEED_COINS + newlyGrantedDummyCount * 25;
  const nextCoins = Math.max(0, (timer.loveCoins ?? 0) - coinDeduction);
  const nextSessions =
    (timer.sessionsCompleted ?? 0) >= LEGACY_SEED_SESSIONS
      ? timer.sessionsCompleted - LEGACY_SEED_SESSIONS
      : timer.sessionsCompleted ?? 0;
  const nextStreak =
    (room.streakDays ?? 0) >= LEGACY_SEED_STREAK
      ? room.streakDays - LEGACY_SEED_STREAK
      : room.streakDays ?? 0;

  return {
    changed: true,
    cleaned: {
      ...room,
      wishes: wishes.filter((w) => !LEGACY_DUMMY_WISH_IDS.has(w.id)),
      studyTasks: studyTasks.filter(
        (t) => !LEGACY_DUMMY_STUDY_TASK_IDS.has(t.id)
      ),
      messages: messages.filter((m) => !LEGACY_DUMMY_MESSAGE_IDS.has(m.id)),
      notifications: notifications.filter(
        (n) => !LEGACY_DUMMY_NOTIFICATION_IDS.has(n.id)
      ),
      timer: {
        ...timer,
        loveCoins: nextCoins,
        sessionsCompleted: nextSessions,
      },
      streakDays: nextStreak,
      seedCleanedV1: true,
      updatedAt: Date.now(),
    },
  };
}

function generateRoomCode(): string {
  const words = ["MOCHI", "BOBA", "WISH", "COZY", "KITTY", "LUCK"];
  const prefix = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${num}`;
}

function detectLowEndDevice(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return true;
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 3) return true;
    if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4) {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

function scheduleStoragePersist(
  roomId: string | null,
  data: SharedRoomState
) {
  const write = () => {
    try {
      const cleanData: SharedRoomState = {
        ...data,
        messages: data.messages.filter((m) => m.uploadProgress === undefined).slice(-120),
      };
      const serialized = JSON.stringify(cleanData);
      const key = roomId ? `${STORAGE_KEY}_${roomId}` : STORAGE_KEY;
      localStorage.setItem(key, serialized);
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // ignore storage quota errors
    }
  };

  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    (
      window as Window & { requestIdleCallback: (cb: () => void) => number }
    ).requestIdleCallback(write);
  } else {
    setTimeout(write, 0);
  }
}

async function fireCelebrationConfetti(lite: boolean) {
  try {
    const mod = await import("canvas-confetti");
    const confetti = mod.default;
    void confetti({
      particleCount: lite ? 32 : 80,
      spread: lite ? 55 : 75,
      origin: { y: 0.68 },
      disableForReducedMotion: true,
      colors: ["#DCF878", "#CEB2FF", "#FFA1B8", "#9CECEB", "#181920"],
    });
  } catch {
    // ignore
  }
}

function mergeMessages(
  legacyMsgs: ChatMessage[],
  subMsgs: ChatMessage[],
  optimisticMsgs: ChatMessage[]
): ChatMessage[] {
  const map = new Map<string, ChatMessage>();
  for (const m of legacyMsgs) map.set(m.id, m);
  for (const m of subMsgs) map.set(m.id, m);
  for (const m of optimisticMsgs) {
    if (!map.has(m.id)) map.set(m.id, m);
  }
  return Array.from(map.values()).sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );
}

const WishItContext = createContext<WishItContextValue | null>(null);
const TimerTickContext = createContext<number>(INITIAL_TIMER.remainingSec);

export function WishItProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SharedRoomState>(() => buildDefaultState());
  const [subMessages, setSubMessages] = useState<ChatMessage[]>([]);
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessage[]>([]);
  const [liveRemainingSec, setLiveRemainingSec] = useState<number>(
    INITIAL_TIMER.remainingSec
  );
  const [activeUser, setActiveUserState] = useState<PartnerId>("alex");
  const [theme, setThemeState] = useState<AppTheme>("cream");
  const [perfMode, setPerfModeState] = useState<PerfMode>("auto");
  const [detectedLowEnd, setDetectedLowEnd] = useState(false);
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
  const liveRemainingRef = useRef(liveRemainingSec);
  const lastTypingSentRef = useRef<{ mode: string | null; at: number }>({
    mode: null,
    at: 0,
  });

  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  useEffect(() => {
    liveRemainingRef.current = liveRemainingSec;
  }, [liveRemainingSec]);

  const isLitePerf =
    perfMode === "lite" || (perfMode === "auto" && detectedLowEnd);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.setAttribute(
        "data-perf",
        isLitePerf ? "lite" : "smooth"
      );
    }
  }, [theme, isLitePerf]);

  // 1. Hydrate localStorage & BroadcastChannel
  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      try {
        setFirebaseReady(isFirebaseConfigured());
        setDetectedLowEnd(detectLowEndDevice());

        const savedPerf = localStorage.getItem(PERF_KEY) as PerfMode | null;
        if (savedPerf === "auto" || savedPerf === "smooth" || savedPerf === "lite") {
          setPerfModeState(savedPerf);
        }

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
            const { cleaned, changed } = stripLegacyDummyData(parsed);
            setState(cleaned);
            latestStateRef.current = cleaned;
            if (changed) {
              scheduleStoragePersist(cachedRoom || null, cleaned);
            }
            if (typeof cleaned.timer?.remainingSec === "number") {
              setLiveRemainingSec(cleaned.timer.remainingSec);
              liveRemainingRef.current = cleaned.timer.remainingSec;
            }
          }
        }
      } catch {
        // ignore corrupted localStorage
      }
      setHydrated(true);
    }, 0);

    const persistOnUnload = () => {
      try {
        const snapshot: SharedRoomState = {
          ...latestStateRef.current,
          timer: {
            ...latestStateRef.current.timer,
            remainingSec: liveRemainingRef.current,
          },
        };
        const key = activeRoomId ? `${STORAGE_KEY}_${activeRoomId}` : STORAGE_KEY;
        localStorage.setItem(key, JSON.stringify(snapshot));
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
          if (typeof incoming.timer?.remainingSec === "number") {
            setLiveRemainingSec(incoming.timer.remainingSec);
            liveRemainingRef.current = incoming.timer.remainingSec;
          }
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

  // 2. Listen to Firebase Auth state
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
        setSubMessages([]);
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

  // 3. Subscribe to live Cloud Firestore room + messages subcollection
  useEffect(() => {
    if (!firebaseReady || !authUser || !activeRoomId) return;
    const db = getFirebaseDb();
    if (!db) return;

    const roomRef = doc(db, "rooms", activeRoomId);
    const unsubRoom = onSnapshot(
      roomRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as SharedRoomState;
          if (data && Array.isArray(data.wishes)) {
            const { cleaned, changed } = stripLegacyDummyData(data);
            latestStateRef.current = cleaned;
            setState(cleaned);
            if (typeof cleaned.timer?.remainingSec === "number") {
              setLiveRemainingSec(cleaned.timer.remainingSec);
              liveRemainingRef.current = cleaned.timer.remainingSec;
            }

            if (cleaned.partners?.alex?.uid === authUser.uid) {
              setActiveUserState("alex");
              localStorage.setItem(USER_KEY, "alex");
            } else if (cleaned.partners?.sam?.uid === authUser.uid) {
              setActiveUserState("sam");
              localStorage.setItem(USER_KEY, "sam");
            }

            scheduleStoragePersist(activeRoomId, cleaned);
            if (changed) {
              void setDoc(roomRef, stripUndefined(cleaned), {
                merge: true,
              }).catch(() => {
                // ignore if write is rejected; cleaned state is still active locally
              });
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

    const msgsQuery = query(
      collection(db, "rooms", activeRoomId, "messages"),
      orderBy("createdAt", "asc"),
      limitToLast(150)
    );
    const unsubMsgs = onSnapshot(
      msgsQuery,
      (snap) => {
        const list: ChatMessage[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as ChatMessage);
        });
        setSubMessages(list);
      },
      () => {
        // If subcollection rules aren't updated yet, legacy room.messages still works cleanly!
      }
    );

    return () => {
      unsubRoom();
      unsubMsgs();
    };
  }, [firebaseReady, authUser, activeRoomId]);

  const cloudMode: "local-sync" | "firestore" =
    firebaseReady && authUser && activeRoomId ? "firestore" : "local-sync";

  const combinedMessages = useMemo(
    () => mergeMessages(state.messages, subMessages, optimisticMessages),
    [state.messages, subMessages, optimisticMessages]
  );

  // 4. Persist & broadcast state changes
  const commitState = useCallback(
    (updater: (prev: SharedRoomState) => SharedRoomState) => {
      const next: SharedRoomState = {
        ...updater(latestStateRef.current),
        updatedAt: Date.now(),
      };
      latestStateRef.current = next;
      setState(next);
      scheduleStoragePersist(activeRoomId, next);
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

  // 5. Isolated 1-second timer tick
  useEffect(() => {
    if (!hydrated || !state.timer.isRunning) return;
    const id = window.setInterval(() => {
      const currentRem = liveRemainingRef.current;
      if (currentRem <= 1) {
        soundEngine.playCelebration();
        void fireCelebrationConfetti(isLitePerf);
        const prev = latestStateRef.current;
        const resetSec = prev.timer.durationSec;
        liveRemainingRef.current = resetSec;
        setLiveRemainingSec(resetSec);

        commitState((curr) => ({
          ...curr,
          timer: {
            ...curr.timer,
            isRunning: false,
            remainingSec: curr.timer.durationSec,
            sessionsCompleted: curr.timer.sessionsCompleted + 1,
            loveCoins: curr.timer.loveCoins + 15,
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
            ...curr.notifications,
          ],
        }));
        return;
      }

      const nextSec = currentRem - 1;
      liveRemainingRef.current = nextSec;
      setLiveRemainingSec(nextSec);
    }, 1000);
    return () => window.clearInterval(id);
  }, [hydrated, state.timer.isRunning, isLitePerf, commitState]);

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

  const setPerfMode = useCallback((mode: PerfMode) => {
    soundEngine.playPop(520);
    setPerfModeState(mode);
    try {
      localStorage.setItem(PERF_KEY, mode);
    } catch {
      // ignore
    }
  }, []);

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
    setSubMessages([]);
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
        setLiveRemainingSec(initialRoom.timer.remainingSec);
        liveRemainingRef.current = initialRoom.timer.remainingSec;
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
        const { cleaned: roomData } = stripLegacyDummyData(
          snap.data() as SharedRoomState
        );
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
        if (typeof nextRoom.timer?.remainingSec === "number") {
          setLiveRemainingSec(nextRoom.timer.remainingSec);
          liveRemainingRef.current = nextRoom.timer.remainingSec;
        }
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
    setSubMessages([]);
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
      void fireCelebrationConfetti(isLitePerf);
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
    [activeUser, isLitePerf, commitState]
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

  const createDriveFolder = useCallback(
    (
      name: string,
      parentId: string | null,
      category: StudyFolderCategory = "general",
      colorTag: StudyFolder["colorTag"] = "purple"
    ): StudyFolder => {
      soundEngine.playPop(600);
      const folder: StudyFolder = {
        id: `fld-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim() || "New Folder",
        parentId,
        category,
        colorTag,
        createdBy: activeUser,
        createdAt: new Date().toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        driveFolders: [folder, ...(prev.driveFolders || [])],
      }));
      return folder;
    },
    [activeUser, commitState]
  );

  const renameDriveFolder = useCallback(
    (folderId: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      soundEngine.playPop(540);
      commitState((prev) => ({
        ...prev,
        driveFolders: (prev.driveFolders || []).map((f) =>
          f.id === folderId ? { ...f, name: trimmed } : f
        ),
      }));
    },
    [commitState]
  );

  const deleteDriveFolder = useCallback(
    (folderId: string) => {
      soundEngine.playPop(340);
      commitState((prev) => {
        const allFolders = prev.driveFolders || [];
        const toDelete = new Set<string>([folderId]);
        let added = true;
        while (added) {
          added = false;
          for (const f of allFolders) {
            if (f.parentId && toDelete.has(f.parentId) && !toDelete.has(f.id)) {
              toDelete.add(f.id);
              added = true;
            }
          }
        }
        return {
          ...prev,
          driveFolders: allFolders.filter((f) => !toDelete.has(f.id)),
          driveFiles: (prev.driveFiles || []).filter(
            (file) => !file.folderId || !toDelete.has(file.folderId)
          ),
        };
      });
    },
    [commitState]
  );

  const uploadDriveFile = useCallback(
    async ({
      file,
      folderId,
      note,
      onProgress,
    }: {
      file: File;
      folderId: string | null;
      note?: string;
      onProgress?: (pct: number) => void;
    }): Promise<StudyFile | null> => {
      soundEngine.playPop(640);
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      const mediaKind: "image" | "video" | "document" = isImage
        ? "image"
        : isVideo
          ? "video"
          : "document";
      const fileKind: StudyFile["kind"] = isImage
        ? "image"
        : isVideo
          ? "video"
          : file.type.includes("pdf") ||
              file.type.includes("word") ||
              file.type.includes("text") ||
              /\.(pdf|docx?|pptx?|xlsx?|txt|md|csv)$/i.test(file.name)
            ? "document"
            : "other";

      try {
        const payload = isImage ? await compressImageFile(file) : file;
        const uploaded = await uploadChatMedia({
          roomId: activeRoomId || "local-room",
          file: payload,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          kind: mediaKind,
          isCloud: cloudMode === "firestore",
          onProgress,
        });

        const record: StudyFile = {
          id: `file-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          folderId,
          url: uploaded.url,
          size: uploaded.size,
          mimeType: uploaded.mime || file.type || "application/octet-stream",
          kind: fileKind,
          uploadedBy: activeUser,
          createdAt: new Date().toISOString(),
          note: note?.trim() || undefined,
        };

        const actorName = latestStateRef.current.partners[activeUser].name;
        commitState((prev) => ({
          ...prev,
          driveFiles: [record, ...(prev.driveFiles || [])],
          notifications: [
            {
              id: `n-${Date.now()}`,
              title: "New Study Note Uploaded 📚",
              body: `${actorName} shared "${file.name}" in Study Drive`,
              emoji: "📁",
              createdAt: new Date().toISOString(),
              read: false,
              targetUser: partnerUser,
              kind: "study",
            },
            ...prev.notifications,
          ],
        }));
        return record;
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : "Failed to upload study file."
        );
        return null;
      }
    },
    [activeRoomId, activeUser, cloudMode, partnerUser, commitState]
  );

  const deleteDriveFile = useCallback(
    (fileId: string) => {
      soundEngine.playPop(340);
      commitState((prev) => ({
        ...prev,
        driveFiles: (prev.driveFiles || []).filter((f) => f.id !== fileId),
      }));
    },
    [commitState]
  );

  const addStudyEvent = useCallback(
    (input: Omit<StudyEvent, "id" | "createdAt" | "createdBy">) => {
      soundEngine.playPop(620);
      const actorName = latestStateRef.current.partners[activeUser].name;
      const ev: StudyEvent = {
        ...input,
        id: `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        createdBy: activeUser,
        createdAt: new Date().toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        studyEvents: [ev, ...(prev.studyEvents || [])],
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: "Calendar Date Added 📅",
            body: `${actorName} marked "${input.title}" (${input.date})`,
            emoji: "⏰",
            createdAt: new Date().toISOString(),
            read: false,
            targetUser: partnerUser,
            kind: "study",
          },
          ...prev.notifications,
        ],
      }));
    },
    [activeUser, partnerUser, commitState]
  );

  const toggleStudyEventDone = useCallback(
    (eventId: string) => {
      soundEngine.playPop(660);
      commitState((prev) => ({
        ...prev,
        studyEvents: (prev.studyEvents || []).map((ev) =>
          ev.id === eventId ? { ...ev, completed: !ev.completed } : ev
        ),
      }));
    },
    [commitState]
  );

  const deleteStudyEvent = useCallback(
    (eventId: string) => {
      soundEngine.playPop(340);
      commitState((prev) => ({
        ...prev,
        studyEvents: (prev.studyEvents || []).filter((ev) => ev.id !== eventId),
      }));
    },
    [commitState]
  );

  const createExamGoal = useCallback(
    (input: {
      title: string;
      examDate: string;
      triggerDaysBefore?: number;
      subjects: Array<{
        name: string;
        examDate?: string;
        modules?: ExamModule[];
        syllabusFileName?: string;
        syllabusFileUrl?: string;
      }>;
    }) => {
      soundEngine.playPop(660);
      const actorName = latestStateRef.current.partners[activeUser].name;
      const goal: ExamGoal = {
        id: `exam-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        title: input.title.trim() || "Upcoming Exam",
        examDate: input.examDate,
        triggerDaysBefore: input.triggerDaysBefore ?? 20,
        subjects: input.subjects.map((s, i) => ({
          id: `subj-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          name: s.name.trim() || `Subject ${i + 1}`,
          examDate: s.examDate,
          syllabusFileName: s.syllabusFileName,
          syllabusFileUrl: s.syllabusFileUrl,
          modules: s.modules || [],
          completedBy: {},
        })),
        createdBy: activeUser,
        createdAt: new Date().toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        examGoals: [goal, ...(prev.examGoals || [])],
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: "Shared Exam Goal Set! 🎯",
            body: `${actorName} added "${goal.title}" (${goal.subjects.length} subjects)`,
            emoji: "🎓",
            createdAt: new Date().toISOString(),
            read: false,
            targetUser: partnerUser,
            kind: "study",
          },
          ...prev.notifications,
        ],
      }));
    },
    [activeUser, partnerUser, commitState]
  );

  const addExamSubject = useCallback(
    (
      goalId: string,
      subject: {
        name: string;
        examDate?: string;
        modules?: ExamModule[];
        syllabusFileName?: string;
        syllabusFileUrl?: string;
      }
    ) => {
      soundEngine.playPop(600);
      commitState((prev) => ({
        ...prev,
        examGoals: (prev.examGoals || []).map((g) =>
          g.id === goalId
            ? {
                ...g,
                subjects: [
                  ...g.subjects,
                  {
                    id: `subj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
                    name: subject.name.trim() || "New Subject",
                    examDate: subject.examDate,
                    syllabusFileName: subject.syllabusFileName,
                    syllabusFileUrl: subject.syllabusFileUrl,
                    modules: subject.modules || [],
                    completedBy: {},
                  },
                ],
              }
            : g
        ),
      }));
    },
    [commitState]
  );

  const uploadSubjectSyllabus = useCallback(
    (
      goalId: string,
      subjectId: string,
      payload: {
        modules: ExamModule[];
        syllabusFileName?: string;
        syllabusFileUrl?: string;
      }
    ) => {
      soundEngine.playCelebration();
      const actorName = latestStateRef.current.partners[activeUser].name;
      commitState((prev) => ({
        ...prev,
        examGoals: (prev.examGoals || []).map((g) =>
          g.id === goalId
            ? {
                ...g,
                subjects: g.subjects.map((s) =>
                  s.id === subjectId
                    ? {
                        ...s,
                        syllabusFileName:
                          payload.syllabusFileName || s.syllabusFileName,
                        syllabusFileUrl:
                          payload.syllabusFileUrl || s.syllabusFileUrl,
                        modules: payload.modules,
                        completedBy: {},
                      }
                    : s
                ),
              }
            : g
        ),
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: "Syllabus Modules Extracted! ✨",
            body: `${actorName} uploaded ${payload.modules.length} study modules from syllabus`,
            emoji: "📖",
            createdAt: new Date().toISOString(),
            read: false,
            targetUser: partnerUser,
            kind: "study",
          },
          ...prev.notifications,
        ],
      }));
    },
    [activeUser, partnerUser, commitState]
  );

  const addExamModule = useCallback(
    (goalId: string, subjectId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      soundEngine.playPop(580);
      commitState((prev) => ({
        ...prev,
        examGoals: (prev.examGoals || []).map((g) =>
          g.id === goalId
            ? {
                ...g,
                subjects: g.subjects.map((s) =>
                  s.id === subjectId
                    ? {
                        ...s,
                        modules: [
                          ...s.modules,
                          {
                            id: `mod-${Date.now().toString(36)}`,
                            title: trimmed,
                            topics: [],
                          },
                        ],
                      }
                    : s
                ),
              }
            : g
        ),
      }));
    },
    [commitState]
  );

  const addExamTopic = useCallback(
    (goalId: string, subjectId: string, moduleId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      soundEngine.playPop(580);
      commitState((prev) => ({
        ...prev,
        examGoals: (prev.examGoals || []).map((g) =>
          g.id === goalId
            ? {
                ...g,
                subjects: g.subjects.map((s) =>
                  s.id === subjectId
                    ? {
                        ...s,
                        modules: s.modules.map((m) =>
                          m.id === moduleId
                            ? {
                                ...m,
                                topics: [
                                  ...m.topics,
                                  {
                                    id: `top-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
                                    title: trimmed,
                                    completedBy: {},
                                  },
                                ],
                              }
                            : m
                        ),
                      }
                    : s
                ),
              }
            : g
        ),
      }));
    },
    [commitState]
  );

  const toggleExamTopicForMe = useCallback(
    (goalId: string, subjectId: string, moduleId: string, topicId: string) => {
      soundEngine.playPop(680);
      let celebrated = false;
      commitState((prev) => {
        const nextGoals = (prev.examGoals || []).map((g) => {
          if (g.id !== goalId) return g;
          const wasBothDone = isExamGoalCompletedByBoth(g);
          const nextSubjects = g.subjects.map((s) => {
            if (s.id !== subjectId) return s;
            const nextModules = s.modules.map((m) =>
              m.id === moduleId
                ? {
                    ...m,
                    topics: m.topics.map((t) =>
                      t.id === topicId
                        ? {
                            ...t,
                            completedBy: {
                              ...t.completedBy,
                              [activeUser]: !t.completedBy?.[activeUser],
                            },
                          }
                        : t
                    ),
                  }
                : m
            );
            const updatedSubj = { ...s, modules: nextModules };
            return {
              ...updatedSubj,
              completedBy: {
                ...s.completedBy,
                [activeUser]: isSubjectCompletedBy(updatedSubj, activeUser),
              },
            };
          });
          const nextGoal = { ...g, subjects: nextSubjects };
          if (!wasBothDone && isExamGoalCompletedByBoth(nextGoal)) {
            celebrated = true;
          }
          return nextGoal;
        });

        if (celebrated) {
          soundEngine.playCelebration();
          void fireCelebrationConfetti(isLitePerf);
        }

        return {
          ...prev,
          examGoals: nextGoals,
          notifications: celebrated
            ? [
                {
                  id: `n-${Date.now()}`,
                  title: "Exam Goal Unlocked Together! 🏆",
                  body: "Both of you finished every subject & topic!",
                  emoji: "🎉",
                  createdAt: new Date().toISOString(),
                  read: false,
                  targetUser: "all",
                  kind: "study",
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
    },
    [activeUser, isLitePerf, commitState]
  );

  const toggleExamSubjectForMe = useCallback(
    (goalId: string, subjectId: string) => {
      soundEngine.playPop(680);
      let celebrated = false;
      commitState((prev) => {
        const nextGoals = (prev.examGoals || []).map((g) => {
          if (g.id !== goalId) return g;
          const wasBothDone = isExamGoalCompletedByBoth(g);
          const nextSubjects = g.subjects.map((s) => {
            if (s.id !== subjectId) return s;
            const targetDone = !isSubjectCompletedBy(s, activeUser);
            const nextModules = s.modules.map((m) => ({
              ...m,
              topics: m.topics.map((t) => ({
                ...t,
                completedBy: {
                  ...t.completedBy,
                  [activeUser]: targetDone,
                },
              })),
            }));
            return {
              ...s,
              modules: nextModules,
              completedBy: {
                ...s.completedBy,
                [activeUser]: targetDone,
              },
            };
          });
          const nextGoal = { ...g, subjects: nextSubjects };
          if (!wasBothDone && isExamGoalCompletedByBoth(nextGoal)) {
            celebrated = true;
          }
          return nextGoal;
        });

        if (celebrated) {
          soundEngine.playCelebration();
          void fireCelebrationConfetti(isLitePerf);
        }

        return {
          ...prev,
          examGoals: nextGoals,
          notifications: celebrated
            ? [
                {
                  id: `n-${Date.now()}`,
                  title: "Exam Goal Unlocked Together! 🏆",
                  body: "Both of you finished every subject & topic!",
                  emoji: "🎉",
                  createdAt: new Date().toISOString(),
                  read: false,
                  targetUser: "all",
                  kind: "study",
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
    },
    [activeUser, isLitePerf, commitState]
  );

  const archiveExamGoal = useCallback(
    (goalId: string): boolean => {
      const target = (latestStateRef.current.examGoals || []).find(
        (g) => g.id === goalId
      );
      if (!target || isExamGoalPinnedAndLocked(target)) {
        return false;
      }
      soundEngine.playPop(640);
      commitState((prev) => ({
        ...prev,
        examGoals: (prev.examGoals || []).map((g) =>
          g.id === goalId ? { ...g, archived: true } : g
        ),
      }));
      return true;
    },
    [commitState]
  );

  const deleteExamGoal = useCallback(
    (goalId: string): boolean => {
      const target = (latestStateRef.current.examGoals || []).find(
        (g) => g.id === goalId
      );
      if (!target || isExamGoalPinnedAndLocked(target)) {
        return false;
      }
      soundEngine.playPop(340);
      commitState((prev) => ({
        ...prev,
        examGoals: (prev.examGoals || []).filter((g) => g.id !== goalId),
      }));
      return true;
    },
    [commitState]
  );

  const toggleTimer = useCallback(() => {
    soundEngine.playPop(600);
    commitState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        remainingSec: liveRemainingRef.current,
        isRunning: !prev.timer.isRunning,
        startedBy: activeUser,
        updatedAt: Date.now(),
      },
    }));
  }, [activeUser, commitState]);

  const resetTimer = useCallback(
    (mode?: StudyTimerState["mode"]) => {
      soundEngine.playPop(460);
      const nextMode = mode || latestStateRef.current.timer.mode;
      const durationSec =
        nextMode === "focus"
          ? 25 * 60
          : nextMode === "deep"
            ? 50 * 60
            : 10 * 60;
      liveRemainingRef.current = durationSec;
      setLiveRemainingSec(durationSec);
      commitState((prev) => ({
        ...prev,
        timer: {
          ...prev.timer,
          mode: nextMode,
          durationSec,
          remainingSec: durationSec,
          isRunning: false,
          updatedAt: Date.now(),
        },
      }));
    },
    [commitState]
  );

  const completeTimerBonus = useCallback(() => {
    soundEngine.playCelebration();
    void fireCelebrationConfetti(isLitePerf);
    const resetSec = latestStateRef.current.timer.durationSec;
    liveRemainingRef.current = resetSec;
    setLiveRemainingSec(resetSec);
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
  }, [isLitePerf, commitState]);

  // Write a message cleanly to Firestore subcollection (with fallback to room array!)
  const persistMessageRecord = useCallback(
    async (msg: ChatMessage) => {
      const cleanMessage = stripUndefined({
        ...msg,
        uploadProgress: undefined,
      });

      const db = getFirebaseDb();
      if (db && authUser && activeRoomId) {
        try {
          await setDoc(
            doc(db, "rooms", activeRoomId, "messages", cleanMessage.id),
            cleanMessage
          );
          setAuthError(null);
          return true;
        } catch {
          // Fallback to room.messages array if subcollection rule isn't published yet
          try {
            await updateDoc(doc(db, "rooms", activeRoomId), {
              messages: arrayUnion(cleanMessage),
              updatedAt: Date.now(),
            });
            setAuthError(null);
            return true;
          } catch (err2) {
            const msgErr =
              err2 instanceof Error
                ? err2.message
                : "Failed to send message to Firestore";
            setAuthError(msgErr);
            return false;
          }
        }
      }

      // Local mode
      const next: SharedRoomState = {
        ...latestStateRef.current,
        messages: [...latestStateRef.current.messages, cleanMessage],
        updatedAt: Date.now(),
      };
      latestStateRef.current = next;
      setState(next);
      scheduleStoragePersist(activeRoomId, next);
      channelRef.current?.postMessage(next);
      return true;
    },
    [activeRoomId, authUser]
  );

  const sendMessage = useCallback(
    async (
      text: string,
      opts?: {
        type?: ChatMessageType;
        wishId?: string;
        voiceDurationSec?: number;
        stickerText?: string;
        replyTo?: ChatReplyPreview;
      }
    ): Promise<boolean> => {
      soundEngine.playPop(620);
      const trimmed = text.trim();
      const autoSticker =
        (!opts?.type || opts.type === "text") && isSoloAnimatedEmoji(trimmed);
      const msg: ChatMessage = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: activeUser,
        senderUid: authUser?.uid,
        text,
        createdAt: new Date().toISOString(),
        type: autoSticker ? "sticker" : opts?.type || "text",
        wishId: opts?.wishId,
        voiceDurationSec: opts?.voiceDurationSec,
        stickerText: autoSticker ? trimmed : opts?.stickerText,
        replyTo: opts?.replyTo,
        seenBy: [authUser?.uid || activeUser],
      };

      setOptimisticMessages((prev) => [...prev, msg]);
      const ok = await persistMessageRecord(msg);
      if (ok && cloudMode === "firestore") {
        // Once persisted to subcollection, optimistic copy can be removed cleanly
        setTimeout(() => {
          setOptimisticMessages((prev) => prev.filter((m) => m.id !== msg.id));
        }, 600);
      } else if (!cloudMode || cloudMode === "local-sync") {
        setOptimisticMessages((prev) => prev.filter((m) => m.id !== msg.id));
      }
      return ok;
    },
    [activeUser, authUser?.uid, cloudMode, persistMessageRecord]
  );

  const sendMediaMessage = useCallback(
    async (opts: {
      file: Blob;
      fileName: string;
      mimeType: string;
      kind: "image" | "video" | "audio" | "document";
      caption?: string;
      durationSec?: number;
      replyTo?: ChatReplyPreview;
    }): Promise<boolean> => {
      soundEngine.playPop(660);
      const id = `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const localPreviewUrl =
        opts.kind === "image" || opts.kind === "video" || opts.kind === "audio"
          ? URL.createObjectURL(opts.file)
          : undefined;

      const optimisticMsg: ChatMessage = {
        id,
        sender: activeUser,
        senderUid: authUser?.uid,
        text: opts.caption?.trim() || opts.fileName,
        createdAt: new Date().toISOString(),
        type: opts.kind,
        mediaUrl: localPreviewUrl,
        mediaName: opts.fileName,
        mediaSize: opts.file.size,
        mediaMime: opts.mimeType,
        voiceDurationSec: opts.durationSec,
        replyTo: opts.replyTo,
        seenBy: [authUser?.uid || activeUser],
        uploadProgress: 5,
      };

      setOptimisticMessages((prev) => [...prev, optimisticMsg]);

      try {
        const blobToUpload =
          opts.kind === "image" && opts.file instanceof File
            ? await compressImageFile(opts.file)
            : opts.file;

        const uploaded = await uploadChatMedia({
          roomId: activeRoomId || "local-room",
          file: blobToUpload,
          fileName: opts.fileName,
          mimeType: opts.mimeType,
          kind: opts.kind,
          isCloud: cloudMode === "firestore",
          onProgress: (pct) => {
            setOptimisticMessages((prev) =>
              prev.map((m) =>
                m.id === id ? { ...m, uploadProgress: Math.max(pct, 5) } : m
              )
            );
          },
        });

        const finalMsg: ChatMessage = {
          ...optimisticMsg,
          mediaUrl: uploaded.url,
          mediaSize: uploaded.size,
          mediaMime: uploaded.mime,
          uploadProgress: undefined,
        };

        const ok = await persistMessageRecord(finalMsg);
        if (ok) {
          setOptimisticMessages((prev) => prev.filter((m) => m.id !== id));
        }
        return ok;
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : "Could not upload media."
        );
        setOptimisticMessages((prev) => prev.filter((m) => m.id !== id));
        return false;
      }
    },
    [activeUser, activeRoomId, authUser?.uid, cloudMode, persistMessageRecord]
  );

  const reactToMessage = useCallback(
    (messageId: string, emoji: string) => {
      soundEngine.playPop(740);
      const target = combinedMessages.find((m) => m.id === messageId);
      if (!target) return;

      const nextReactions = { ...(target.reactions || {}) };
      if (nextReactions[activeUser] === emoji) {
        delete nextReactions[activeUser];
      } else {
        nextReactions[activeUser] = emoji;
      }
      const singleFallback =
        target.reaction === emoji && Object.keys(nextReactions).length === 0
          ? undefined
          : emoji;

      const db = getFirebaseDb();
      const inSub = subMessages.some((m) => m.id === messageId);
      if (db && authUser && activeRoomId && inSub) {
        void updateDoc(
          doc(db, "rooms", activeRoomId, "messages", messageId),
          stripUndefined({
            reactions: nextReactions,
            reaction: singleFallback ?? null,
          })
        ).catch(() => {
          // ignore
        });
        return;
      }

      commitState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === messageId
            ? {
                ...m,
                reactions: nextReactions,
                reaction: m.reaction === emoji ? undefined : emoji,
              }
            : m
        ),
      }));
    },
    [activeUser, activeRoomId, authUser, combinedMessages, subMessages, commitState]
  );

  const unsendMessage = useCallback(
    (messageId: string) => {
      soundEngine.playPop(340);
      const db = getFirebaseDb();
      const inSub = subMessages.some((m) => m.id === messageId);
      if (db && authUser && activeRoomId && inSub) {
        void updateDoc(
          doc(db, "rooms", activeRoomId, "messages", messageId),
          {
            unsent: true,
            text: "",
            mediaUrl: null,
            mediaName: null,
          }
        ).catch((err) => {
          setAuthError(
            err instanceof Error ? err.message : "Could not unsend message."
          );
        });
        return;
      }

      commitState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === messageId
            ? {
                ...m,
                unsent: true,
                text: "",
                mediaUrl: undefined,
                mediaName: undefined,
              }
            : m
        ),
      }));
    },
    [activeRoomId, authUser, subMessages, commitState]
  );

  const markMessagesSeen = useCallback(() => {
    const myKey = authUser?.uid || activeUser;
    const db = getFirebaseDb();
    if (db && authUser && activeRoomId) {
      const unseen = subMessages.filter(
        (m) => m.sender !== activeUser && !(m.seenBy || []).includes(myKey)
      );
      for (const m of unseen) {
        void updateDoc(doc(db, "rooms", activeRoomId, "messages", m.id), {
          seenBy: arrayUnion(myKey),
        }).catch(() => {
          // ignore
        });
      }
    }
  }, [activeUser, activeRoomId, authUser, subMessages]);

  const setTypingStatus = useCallback(
    (mode: "typing" | "recording" | null) => {
      const now = Date.now();
      if (
        lastTypingSentRef.current.mode === mode &&
        now - lastTypingSentRef.current.at < 1800
      ) {
        return;
      }
      lastTypingSentRef.current = { mode, at: now };

      const db = getFirebaseDb();
      if (db && authUser && activeRoomId) {
        void updateDoc(doc(db, "rooms", activeRoomId), {
          [`typing.${activeUser}`]: { mode, updatedAt: now },
        }).catch(() => {
          // ignore
        });
      } else {
        const next: SharedRoomState = {
          ...latestStateRef.current,
          typing: {
            ...(latestStateRef.current.typing || {}),
            [activeUser]: { mode, updatedAt: now },
          },
          updatedAt: now,
        };
        latestStateRef.current = next;
        setState(next);
        channelRef.current?.postMessage(next);
      }
    },
    [activeUser, activeRoomId, authUser]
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

  const setChatTheme = useCallback(
    (themeId: ChatThemeId, customUrl?: string) => {
      soundEngine.playPop(560);
      commitState((prev) => ({
        ...prev,
        chatTheme: themeId,
        chatWallpaperUrl:
          themeId === "custom" ? customUrl ?? prev.chatWallpaperUrl : prev.chatWallpaperUrl,
      }));
    },
    [commitState]
  );

  const uploadChatWallpaper = useCallback(
    async (file: File): Promise<boolean> => {
      try {
        const compressed = await compressImageFile(file);
        const uploaded = await uploadChatMedia({
          roomId: activeRoomId || "local-room",
          file: compressed,
          fileName: file.name || "chat-wallpaper.jpg",
          mimeType: "image/jpeg",
          kind: "image",
          isCloud: cloudMode === "firestore",
        });
        setChatTheme("custom", uploaded.url);
        return true;
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : "Could not upload wallpaper."
        );
        return false;
      }
    },
    [activeRoomId, cloudMode, setChatTheme]
  );

  const markNotificationsRead = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [commitState]);

  const resetDemoData = useCallback(() => {
    const fresh = buildDefaultState(activeRoomId || "MOCHI-2026");
    liveRemainingRef.current = fresh.timer.remainingSec;
    setLiveRemainingSec(fresh.timer.remainingSec);
    commitState((prev) => ({
      ...fresh,
      partners: prev.partners,
      memberUids: prev.memberUids,
      pairCode: prev.pairCode || fresh.pairCode,
      chatTheme: prev.chatTheme,
      chatWallpaperUrl: prev.chatWallpaperUrl,
    }));
  }, [commitState, activeRoomId]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const needsAuthGate = !demoMode && (!firebaseReady || !authUser);
  const needsPairing =
    !demoMode && firebaseReady && Boolean(authUser) && !activeRoomId;

  const contextValue = useMemo<WishItContextValue>(
    () => ({
      ...state,
      driveFolders: state.driveFolders ?? [],
      driveFiles: state.driveFiles ?? [],
      studyEvents: state.studyEvents ?? [],
      examGoals: state.examGoals ?? [],
      messages: combinedMessages,
      activeUser,
      partnerUser,
      setActiveUser,
      theme,
      setTheme,
      toggleTheme,
      perfMode,
      setPerfMode,
      isLitePerf,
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
      createDriveFolder,
      renameDriveFolder,
      deleteDriveFolder,
      uploadDriveFile,
      deleteDriveFile,
      addStudyEvent,
      toggleStudyEventDone,
      deleteStudyEvent,
      createExamGoal,
      addExamSubject,
      uploadSubjectSyllabus,
      addExamModule,
      addExamTopic,
      toggleExamTopicForMe,
      toggleExamSubjectForMe,
      archiveExamGoal,
      deleteExamGoal,
      toggleTimer,
      resetTimer,
      completeTimerBonus,
      sendMessage,
      sendMediaMessage,
      reactToMessage,
      unsendMessage,
      markMessagesSeen,
      setTypingStatus,
      sendNudge,
      updatePartnerStatus,
      updatePartnerName,
      setChatTheme,
      uploadChatWallpaper,
      markNotificationsRead,
      resetDemoData,
    }),
    [
      state,
      combinedMessages,
      activeUser,
      partnerUser,
      setActiveUser,
      theme,
      setTheme,
      toggleTheme,
      perfMode,
      setPerfMode,
      isLitePerf,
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
      createDriveFolder,
      renameDriveFolder,
      deleteDriveFolder,
      uploadDriveFile,
      deleteDriveFile,
      addStudyEvent,
      toggleStudyEventDone,
      deleteStudyEvent,
      createExamGoal,
      addExamSubject,
      uploadSubjectSyllabus,
      addExamModule,
      addExamTopic,
      toggleExamTopicForMe,
      toggleExamSubjectForMe,
      archiveExamGoal,
      deleteExamGoal,
      toggleTimer,
      resetTimer,
      completeTimerBonus,
      sendMessage,
      sendMediaMessage,
      reactToMessage,
      unsendMessage,
      markMessagesSeen,
      setTypingStatus,
      sendNudge,
      updatePartnerStatus,
      updatePartnerName,
      setChatTheme,
      uploadChatWallpaper,
      markNotificationsRead,
      resetDemoData,
    ]
  );

  return (
    <WishItContext.Provider value={contextValue}>
      <TimerTickContext.Provider value={liveRemainingSec}>
        {children}
      </TimerTickContext.Provider>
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

export function useTimerTick() {
  return useContext(TimerTickContext);
}
