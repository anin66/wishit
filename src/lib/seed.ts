import type {
  AppNotification,
  ChatMessage,
  PartnerId,
  PartnerProfile,
  StudyTask,
  StudyTimerState,
  WishCategory,
  WishItem,
} from "@/types/wishit";

export const CATEGORY_META: Record<
  WishCategory,
  { label: string; emoji: string; badgeBg: string; textColor: string }
> = {
  fashion: {
    label: "Fits & Style",
    emoji: "🧸",
    badgeBg: "#B97BFF",
    textColor: "#121318",
  },
  tech: {
    label: "Tech & Desk",
    emoji: "🎧",
    badgeBg: "#5CE1E6",
    textColor: "#121318",
  },
  food: {
    label: "Treats & Boba",
    emoji: "🧋",
    badgeBg: "#D8FF3E",
    textColor: "#121318",
  },
  date: {
    label: "Date Night",
    emoji: "🎟️",
    badgeBg: "#FF6B8B",
    textColor: "#FFFFFF",
  },
  cozy: {
    label: "Cozy Home",
    emoji: "🕯️",
    badgeBg: "#FFD166",
    textColor: "#121318",
  },
  travel: {
    label: "Getaways",
    emoji: "✈️",
    badgeBg: "#8B5CF6",
    textColor: "#FFFFFF",
  },
  surprise: {
    label: "Little Surprise",
    emoji: "🎁",
    badgeBg: "#FF8A65",
    textColor: "#121318",
  },
};

export const INITIAL_PARTNERS: Record<PartnerId, PartnerProfile> = {
  alex: {
    id: "alex",
    name: "Alex",
    nickname: "Mochi",
    mascot: "mochi-bear",
    statusEmoji: "📚",
    statusText: "Studying together",
    accentColor: "#D8FF3E",
  },
  sam: {
    id: "sam",
    name: "Sam",
    nickname: "Boba",
    mascot: "boba-bunny",
    statusEmoji: "🎧",
    statusText: "Vibing & working",
    accentColor: "#B97BFF",
  },
};

export const LEGACY_DUMMY_WISH_IDS = new Set([
  "w-1",
  "w-2",
  "w-3",
  "w-4",
  "w-5",
  "w-6",
]);

// Dummy wishes that were open/claimed in the legacy seed (granting them added +25 coins each).
export const LEGACY_DUMMY_UNGRANTED_WISH_IDS = new Set([
  "w-1",
  "w-2",
  "w-3",
  "w-4",
]);

export const LEGACY_DUMMY_STUDY_TASK_IDS = new Set(["st-1", "st-2", "st-3"]);
export const LEGACY_DUMMY_MESSAGE_IDS = new Set(["m-1", "m-2", "m-3", "m-4"]);
export const LEGACY_DUMMY_NOTIFICATION_IDS = new Set(["n-1", "n-2", "n-3"]);
export const LEGACY_SEED_COINS = 145;
export const LEGACY_SEED_SESSIONS = 6;
export const LEGACY_SEED_STREAK = 7;

export const INITIAL_WISHES: WishItem[] = [];

export const INITIAL_STUDY_TASKS: StudyTask[] = [];

export const INITIAL_MESSAGES: ChatMessage[] = [];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [];

export const INITIAL_TIMER: StudyTimerState = {
  mode: "focus",
  durationSec: 25 * 60,
  remainingSec: 25 * 60,
  isRunning: false,
  updatedAt: 1795860600000,
  sessionsCompleted: 0,
  loveCoins: 0,
};
