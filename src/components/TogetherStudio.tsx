"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  Flame,
  FolderOpen,
  Headphones,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
} from "lucide-react";
import { CoStudyScene, MascotAvatar } from "./CartoonArt";
import { soundEngine } from "@/lib/sound";
import { useTimerTick, useWishIt } from "@/lib/store";
import { daysUntilDate } from "@/lib/syllabusParser";
import type { PartnerId } from "@/types/wishit";

export type TogetherSubTab = "desk" | "drive" | "calendar";

const StudyDrive = dynamic(
  () => import("./StudyDrive").then((m) => m.StudyDrive),
  {
    loading: () => (
      <div className="h-56 rounded-[28px] theme-surface border border-[var(--border-ink)] animate-pulse" />
    ),
  }
);

const StudyCalendarAndExams = dynamic(
  () => import("./StudyCalendarAndExams").then((m) => m.StudyCalendarAndExams),
  {
    loading: () => (
      <div className="h-56 rounded-[28px] theme-surface border border-[var(--border-ink)] animate-pulse" />
    ),
  }
);

const STATUS_PRESETS = [
  { emoji: "📚", text: "Studying together" },
  { emoji: "💻", text: "Deep work sprint" },
  { emoji: "☕", text: "Coffee break" },
  { emoji: "🎧", text: "Lo-fi & grinding" },
  { emoji: "🫂", text: "Missing you" },
];

const NUDGES = [
  { emoji: "💧", label: "Drink some water, cutie!" },
  { emoji: "✨", label: "You’re crushing it!!" },
  { emoji: "☕", label: "Tea / boba break soon?" },
  { emoji: "🫂", label: "Sending a huge virtual hug!" },
];

function formatClock(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TogetherStudio({
  subTab: controlledSubTab,
  onSubTabChange,
}: {
  subTab?: TogetherSubTab;
  onSubTabChange?: (next: TogetherSubTab) => void;
} = {}) {
  const {
    activeUser,
    partnerUser,
    partners,
    timer,
    streakDays,
    studyTasks,
    driveFiles,
    studyEvents,
    examGoals,
    toggleTimer,
    resetTimer,
    completeTimerBonus,
    addStudyTask,
    toggleStudyTask,
    deleteStudyTask,
    updatePartnerStatus,
    sendNudge,
  } = useWishIt();

  const [internalSubTab, setInternalSubTab] = useState<TogetherSubTab>("desk");
  const activeSubTab = controlledSubTab ?? internalSubTab;
  const setActiveSubTab = (next: TogetherSubTab) => {
    soundEngine.playPop(540);
    if (onSubTabChange) onSubTabChange(next);
    else setInternalSubTab(next);
  };

  const urgentDatesCount = useMemo(
    () =>
      studyEvents.filter((ev) => {
        if (ev.completed) return false;
        const d = daysUntilDate(ev.date);
        return d >= -1 && d <= 5;
      }).length +
      examGoals.filter((g) => !g.archived && daysUntilDate(g.examDate) <= 20)
        .length,
    [studyEvents, examGoals]
  );

  const me = partners[activeUser];
  const partner = partners[partnerUser];
  const liveRemainingSec = useTimerTick();

  const [ambient, setAmbient] = useState<"off" | "rain" | "brown" | "cafe">(
    () => soundEngine.getAmbient()
  );
  const [taskInput, setTaskInput] = useState("");
  const [taskOwner, setTaskOwner] = useState<PartnerId | "both">("both");

  const handleAmbient = (mode: "off" | "rain" | "brown" | "cafe") => {
    soundEngine.playPop(520);
    soundEngine.setAmbient(mode);
    setAmbient(mode);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    addStudyTask(taskInput.trim(), taskOwner, taskOwner === "both" ? "Together" : "Solo");
    setTaskInput("");
  };

  const progress =
    1 - Math.max(0, liveRemainingSec) / Math.max(1, timer.durationSec);
  const radius = 66;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="space-y-5 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Study &amp; Work{" "}
            <span className="font-[family-name:var(--font-hand)] text-4xl text-[#9D7BFF]">
              together
            </span>
          </h1>
          <p className="text-xs font-semibold theme-muted">
            Focus timer, shared Study Drive notes &amp; exam syllabus calendar
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-2xl bg-[var(--accent-lime)] text-[#181920] border border-[var(--border-strong)] shadow-xs flex items-center gap-1.5 shrink-0">
          <Flame className="w-4 h-4 text-[#FF5C00] fill-[#FF5C00]" />
          <span className="text-xs font-black">{streakDays}d Streak</span>
        </div>
      </div>

      {/* Sub-navigation Switcher: Focus Desk / Study Drive / Calendar & Exams */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setActiveSubTab("desk")}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold border border-[var(--border-strong)] flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
            activeSubTab === "desk"
              ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
              : "theme-surface hover:bg-[var(--tint-lime)] hover:text-[#181920]"
          }`}
        >
          <Timer className="w-4 h-4" />
          Focus &amp; Desk
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("drive")}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold border border-[var(--border-strong)] flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
            activeSubTab === "drive"
              ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
              : "theme-surface hover:bg-[var(--tint-cyan)] hover:text-[#181920]"
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          Study Drive
          {driveFiles.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-cyan)] text-[#181920] text-[10px] font-black">
              {driveFiles.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("calendar")}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold border border-[var(--border-strong)] flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
            activeSubTab === "calendar"
              ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
              : "theme-surface hover:bg-[var(--tint-purple)] hover:text-[#181920]"
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          Calendar &amp; Exams
          {urgentDatesCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#FF6B8B] text-white text-[10px] font-black">
              {urgentDatesCount}
            </span>
          )}
        </button>
      </div>

      {activeSubTab === "drive" ? (
        <StudyDrive />
      ) : activeSubTab === "calendar" ? (
        <StudyCalendarAndExams />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: Synced Pomodoro + Co-Presence */}
        <div className="lg:col-span-7 space-y-5">
          {/* Synced Timer Dark Card */}
          <div className="rounded-[30px] bg-[#121318] text-white p-5 sticker-card-dark relative overflow-hidden">
            <div
              className="absolute -top-16 -left-12 w-44 h-44 rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(92,225,230,0.16) 0%, rgba(92,225,230,0) 70%)",
              }}
            />
            <div
              className="absolute -bottom-16 -right-12 w-44 h-44 rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(185,123,255,0.2) 0%, rgba(185,123,255,0) 70%)",
              }}
            />

            {/* Mode Switcher */}
            <div className="flex items-center justify-center gap-2 relative z-10">
              {(
                [
                  { id: "focus", label: "25m Focus" },
                  { id: "deep", label: "50m Deep" },
                  { id: "break", label: "10m Break" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => resetTimer(m.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                    timer.mode === m.id
                      ? "bg-[#D8FF3E] text-[#121318]"
                      : "bg-white/10 text-white/75 hover:bg-white/15"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Cartoon Desk Scene */}
            <div className="mt-3 relative z-10">
              <CoStudyScene isRunning={timer.isRunning} />
            </div>

            {/* Circular Countdown Ring */}
            <div className="relative w-44 h-44 mx-auto my-2 flex items-center justify-center">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#272935"
                  strokeWidth="12"
                />
                <motion.circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={timer.mode === "break" ? "#5CE1E6" : "#D8FF3E"}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                  transition={{ duration: 0.4 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-[family-name:var(--font-display)] text-4xl font-bold tabular-nums tracking-tight">
                  {formatClock(liveRemainingSec)}
                </span>
                <span className="text-[11px] font-bold text-white/60 uppercase tracking-wider mt-0.5">
                  {timer.isRunning ? "Synced Live 🟢" : "Ready Together"}
                </span>
              </div>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center justify-center gap-3 mt-3 relative z-10">
              <button
                onClick={() => resetTimer()}
                className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleTimer}
                className="px-7 py-3 rounded-2xl bg-[#D8FF3E] text-[#121318] font-black text-sm flex items-center gap-2 border-2 border-[#121318] shadow-[0_4px_0_#000] cursor-pointer"
              >
                {timer.isRunning ? (
                  <>
                    <Pause className="w-4 h-4 fill-[#121318]" /> Pause Sprint
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-[#121318]" /> Start Together
                  </>
                )}
              </motion.button>

              <button
                onClick={completeTimerBonus}
                className="px-3.5 py-2.5 rounded-2xl bg-[#B97BFF] text-[#121318] text-xs font-black flex items-center gap-1 cursor-pointer"
                title="Finish & claim +15 Love Coins"
              >
                <Sparkles className="w-3.5 h-3.5" /> +15⚡
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/70 font-semibold">
              <span>Sessions today: {timer.sessionsCompleted} 🏆</span>
              <span className="text-[#D8FF3E] font-bold">
                {timer.loveCoins} Love Coins
              </span>
            </div>
          </div>

          {/* Ambient Soundscape Mixer */}
          <div className="rounded-[26px] theme-surface p-4 sticker-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[var(--accent-cyan)] text-[#181920] flex items-center justify-center">
                  <Headphones className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-extrabold text-sm">Cozy Audio Mixer</h3>
                  <p className="text-[11px] font-medium theme-muted">
                    Real Web-Audio focus soundscapes
                  </p>
                </div>
              </div>
              {ambient !== "off" && (
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-lime)] text-[#181920] text-[10px] font-black animate-pulse">
                  PLAYING 🎵
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "rain", label: "🌧️ Lo-Fi Rain" },
                  { id: "brown", label: "🌊 Deep Focus" },
                  { id: "cafe", label: "☕ Cozy Cafe" },
                  { id: "off", label: "🔇 Mute" },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleAmbient(s.id)}
                  className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold border border-[var(--border-ink)] cursor-pointer transition-all ${
                    ambient === s.id
                      ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
                      : "theme-surface-soft"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Live Moods, Sticker Nudges, Shared To-Dos */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Couple Desk Presence */}
          <div className="rounded-[26px] bg-[var(--tint-purple)] p-4 sticker-card space-y-3">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
              Desk Presence 👀
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {[me, partner].map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl theme-surface p-3 border border-[var(--border-ink)] flex items-center gap-2.5"
                >
                  <MascotAvatar
                    mascot={p.mascot}
                    size={38}
                    mood={timer.isRunning ? "focus" : "happy"}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">
                      {p.name} {p.id === activeUser && "(You)"}
                    </div>
                    <div className="text-[11px] font-semibold theme-muted leading-tight">
                      {p.statusEmoji} {p.statusText}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tap to update MY status */}
            <div className="flex sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pt-1">
              {STATUS_PRESETS.map((st) => (
                <button
                  key={st.text}
                  onClick={() => updatePartnerStatus(st.emoji, st.text)}
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold border border-[var(--border-ink)] shrink-0 cursor-pointer transition-colors ${
                    me.statusText === st.text
                      ? "bg-[var(--accent-lime)] text-[#181920]"
                      : "theme-surface"
                  }`}
                >
                  {st.emoji} {st.text}
                </button>
              ))}
            </div>
          </div>

          {/* Cute Sticker Nudges */}
          <div className="rounded-[26px] theme-surface p-4 sticker-card">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold mb-2">
              Nudge {partner.name} 💌
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {NUDGES.map((n) => (
                <motion.button
                  key={n.label}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => sendNudge(n.emoji, n.label)}
                  className="p-2.5 rounded-2xl theme-surface-soft hover:bg-[var(--accent-lime)] hover:text-[#181920] border border-[var(--border-ink)] text-left transition-colors cursor-pointer"
                >
                  <span className="text-lg">{n.emoji}</span>
                  <div className="text-[11px] font-extrabold mt-0.5 leading-snug">
                    {n.label}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Shared Couple Study/Work To-Do List */}
          <div className="rounded-[26px] theme-surface p-4 sticker-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Shared To-Do Board 📝
              </h3>
              <span className="text-xs font-extrabold text-[#9D7BFF]">
                {studyTasks.filter((t) => t.completed).length}/{studyTasks.length} done
              </span>
            </div>

            <form onSubmit={handleAddTask} className="flex gap-2">
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder="Add study or work goal..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl theme-surface-soft border border-[var(--border-strong)] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
              />
              <select
                value={taskOwner}
                onChange={(e) =>
                  setTaskOwner(e.target.value as PartnerId | "both")
                }
                className="px-2 py-2 rounded-xl bg-[var(--accent-lime)] text-[#181920] border border-[var(--border-ink)] text-xs font-extrabold cursor-pointer"
              >
                <option value="both">Both 🤝</option>
                <option value={activeUser}>Me</option>
                <option value={partnerUser}>{partner.name}</option>
              </select>
              <button
                type="submit"
                className="w-9 h-9 rounded-xl bg-[var(--surface-dark)] text-[var(--accent-lime)] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Add task"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {studyTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-2.5 rounded-2xl border border-[var(--border-ink)] flex items-center justify-between gap-2 transition-colors ${
                    task.completed ? "bg-[var(--tint-lime)]" : "theme-surface-soft"
                  }`}
                >
                  <button
                    onClick={() => toggleStudyTask(task.id)}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 rounded-lg border border-[var(--border-strong)] flex items-center justify-center shrink-0 ${
                        task.completed
                          ? "bg-[var(--accent-lime)] text-[#181920]"
                          : "theme-surface"
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`text-xs font-bold leading-snug ${
                        task.completed ? "line-through opacity-50" : ""
                      }`}
                    >
                      {task.title}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-full theme-surface border border-[var(--border-ink)] text-[10px] font-extrabold">
                      {task.owner === "both"
                        ? "🤝"
                        : partners[task.owner].name}
                    </span>
                    <button
                      onClick={() => deleteStudyTask(task.id)}
                      className="opacity-45 hover:text-[#EF4444] hover:opacity-100 cursor-pointer"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
