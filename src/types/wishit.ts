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

export type ChatMessageType =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "document"
  | "wish-share"
  | "sticker"
  | "nudge"
  | "voice-mock";

export interface ChatReplyPreview {
  id: string;
  sender: PartnerId;
  preview: string;
  type: ChatMessageType;
}

export interface ChatMessage {
  id: string;
  sender: PartnerId;
  senderUid?: string;
  text: string;
  createdAt: string;
  type: ChatMessageType;
  wishId?: string;
  mediaUrl?: string;
  mediaName?: string;
  mediaSize?: number;
  mediaMime?: string;
  voiceDurationSec?: number;
  stickerText?: string;
  replyTo?: ChatReplyPreview;
  reaction?: string;
  reactions?: Record<string, string>;
  seenBy?: string[];
  unsent?: boolean;
  uploadProgress?: number;
}

export interface TypingIndicator {
  mode: "typing" | "recording" | null;
  updatedAt: number;
}

export type ChatThemeId =
  | "classic"
  | "matcha"
  | "lilac"
  | "love-letters"
  | "galaxy"
  | "custom";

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

export type StudyFolderCategory =
  | "subject"
  | "assignment"
  | "textbook"
  | "notes"
  | "syllabus"
  | "general";

export interface StudyFolder {
  id: string;
  name: string;
  parentId: string | null;
  category: StudyFolderCategory;
  colorTag: "lime" | "purple" | "pink" | "cyan";
  createdBy: PartnerId;
  createdAt: string;
}

export interface StudyFile {
  id: string;
  name: string;
  folderId: string | null;
  url: string;
  size: number;
  mimeType: string;
  kind: "document" | "image" | "video" | "other";
  uploadedBy: PartnerId;
  createdAt: string;
  note?: string;
}

export type StudyEventType =
  | "assignment"
  | "series"
  | "exam"
  | "timetable"
  | "other";

export interface StudyEvent {
  id: string;
  title: string;
  type: StudyEventType;
  date: string; // YYYY-MM-DD
  time?: string;
  subject?: string;
  venueOrNote?: string;
  createdBy: PartnerId;
  createdAt: string;
  completed?: boolean;
}

export interface ExamTopic {
  id: string;
  title: string;
  completedBy: Partial<Record<PartnerId, boolean>>;
}

export interface ExamModule {
  id: string;
  title: string;
  topics: ExamTopic[];
}

export interface ExamSubject {
  id: string;
  name: string;
  examDate?: string;
  syllabusFileName?: string;
  syllabusFileUrl?: string;
  modules: ExamModule[];
  completedBy: Partial<Record<PartnerId, boolean>>;
}

export interface ExamGoal {
  id: string;
  title: string;
  examDate: string; // YYYY-MM-DD
  triggerDaysBefore: number;
  subjects: ExamSubject[];
  createdBy: PartnerId;
  createdAt: string;
  archived?: boolean;
}
