export type PartnerId = "alex" | "sam";

export type WishCategory =
  | "fashion"
  | "tech"
  | "food"
  | "date"
  | "cozy"
  | "travel"
  | "surprise";

export type WishPriority = "dream" | "really-want" | "cute-extra";

export type WishStatus = "open" | "claimed" | "granted";

export interface WishItem {
  id: string;
  title: string;
  note: string;
  price: number;
  category: WishCategory;
  priority: WishPriority;
  status: WishStatus;
  createdBy: PartnerId;
  claimedBy?: PartnerId;
  grantedBy?: PartnerId;
  grantedAt?: string;
  createdAt: string;
  link?: string;
  emoji: string;
  colorTag: "lime" | "purple" | "pink" | "cyan";
}

export interface StudyTask {
  id: string;
  title: string;
  completed: boolean;
  owner: PartnerId | "both";
  tag: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: PartnerId;
  text: string;
  createdAt: string;
  type: "text" | "wish-share" | "nudge" | "voice-mock";
  wishId?: string;
  reaction?: string;
  voiceDurationSec?: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  emoji: string;
  createdAt: string;
  read: boolean;
  targetUser: PartnerId | "all";
  kind: "wish" | "granted" | "study" | "nudge" | "chat";
}

export interface StudyTimerState {
  mode: "focus" | "break" | "deep";
  durationSec: number;
  remainingSec: number;
  isRunning: boolean;
  updatedAt: number;
  startedBy?: PartnerId;
  sessionsCompleted: number;
  loveCoins: number;
}

export interface PartnerProfile {
  id: PartnerId;
  name: string;
  nickname: string;
  mascot: "mochi-bear" | "boba-bunny";
  statusEmoji: string;
  statusText: string;
  accentColor: string;
  uid?: string;
  email?: string;
  photoUrl?: string;
}

export interface FloatingNudge {
  id: string;
  from: PartnerId;
  emoji: string;
  label: string;
  timestamp: number;
}

export interface AuthUserInfo {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}

export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}
