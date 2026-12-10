"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ExamGoalCard } from "./ExamGoalCard";
import { useWishIt } from "@/lib/store";
import {
  daysUntilDate,
  formatRelativeDue,
  toLocalDateKey,
} from "@/lib/syllabusParser";
import type { StudyEventType } from "@/types/wishit";

const EVENT_META: Record<
  StudyEventType,
  { label: string; emoji: string; badgeBg: string; dotColor: string }
> = {
  assignment: {
    label: "Assignment Due",
    emoji: "📝",
    badgeBg: "bg-[var(--tint-pink)] text-[#E11D48]",
    dotColor: "bg-[#FF6B8B]",
  },
  series: {
    label: "Series Test",
    emoji: "✍️",
    badgeBg: "bg-[var(--tint-purple)] text-[#7E22CE]",
    dotColor: "bg-[#9D7BFF]",
  },
  exam: {
    label: "Main Exam",
    emoji: "🎓",
    badgeBg: "bg-[var(--accent-lime)] text-[#181920]",
    dotColor: "bg-[#84CC16]",
  },
  timetable: {
    label: "Timetable Slot",
    emoji: "🗓️",
    badgeBg: "bg-[var(--tint-cyan)] text-[#0284C7]",
    dotColor: "bg-[#06B6D4]",
  },
  other: {
    label: "Important Date",
    emoji: "📌",
    badgeBg: "theme-surface-soft",
    dotColor: "bg-[#F59E0B]",
  },
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function StudyCalendarAndExams() {
  const {
    studyEvents,
    examGoals,
    addStudyEvent,
    toggleStudyEventDone,
    deleteStudyEvent,
    createExamGoal,
  } = useWishIt();

  const todayKey = toLocalDateKey();
  const [viewMonth, setViewMonth] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [filterType, setFilterType] = useState<"all" | StudyEventType>("all");

  // Add Calendar Event form
  const [showEventForm, setShowEventForm] = useState(false);
  const [evTitle, setEvTitle] = useState("");
  const [evType, setEvType] = useState<StudyEventType>("assignment");
  const [evDate, setEvDate] = useState(todayKey);
  const [evTime, setEvTime] = useState("");
  const [evSubject, setEvSubject] = useState("");
  const [evNote, setEvNote] = useState("");

  // Create Shared Exam Goal form
  const [showExamForm, setShowExamForm] = useState(false);
  const [examTitle, setExamTitle] = useState("");
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return toLocalDateKey(d);
  });
  const [triggerDays, setTriggerDays] = useState(20);
  const [subjectsInput, setSubjectsInput] = useState("");

  // Build calendar cells for viewMonth
  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewMonth.year, viewMonth.month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(
      viewMonth.year,
      viewMonth.month + 1,
      0
    ).getDate();

    const cells: Array<{ key: string; day: number | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ key: `pad-${i}`, day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(
        2,
        "0"
      )}-${String(d).padStart(2, "0")}`;
      cells.push({ key: dateKey, day: d });
    }
    return cells;
  }, [viewMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, typeof studyEvents>();
    for (const ev of studyEvents) {
      const list = map.get(ev.date) || [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [studyEvents]);

  const urgentAlerts = useMemo(() => {
    return studyEvents
      .filter((ev) => !ev.completed)
      .map((ev) => ({ ev, days: daysUntilDate(ev.date) }))
      .filter(({ days }) => days >= -1 && days <= 5)
      .sort((a, b) => a.days - b.days);
  }, [studyEvents]);

  const sortedEvents = useMemo(() => {
    return [...studyEvents]
      .filter((ev) => (filterType === "all" ? true : ev.type === filterType))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [studyEvents, filterType]);

  const selectedDayEvents = useMemo(
    () => eventsByDate.get(selectedDate) || [],
    [eventsByDate, selectedDate]
  );

  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );

  const shiftMonth = (delta: number) => {
    setViewMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate) return;
    addStudyEvent({
      title: evTitle.trim(),
      type: evType,
      date: evDate,
      time: evTime.trim() || undefined,
      subject: evSubject.trim() || undefined,
      venueOrNote: evNote.trim() || undefined,
    });
    setEvTitle("");
    setEvTime("");
    setEvSubject("");
    setEvNote("");
    setShowEventForm(false);
    setSelectedDate(evDate);
  };

  const handleCreateExamGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examDate) return;
    const subjects = subjectsInput
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name }));

    if (subjects.length === 0) {
      subjects.push({ name: "Core Subject 1" });
    }

    createExamGoal({
      title: examTitle.trim(),
      examDate,
      triggerDaysBefore: Number(triggerDays) || 20,
      subjects,
    });

    // Also automatically mark that exam date on the shared calendar!
    addStudyEvent({
      title: `${examTitle.trim()} Begins`,
      type: "exam",
      date: examDate,
      venueOrNote: `${subjects.length} subjects tracked in Shared Exam Goal`,
    });

    setExamTitle("");
    setSubjectsInput("");
    setShowExamForm(false);
  };

  const activeExamGoals = examGoals.filter((g) => !g.archived);

  return (
    <div className="space-y-5">
      {/* Urgent Due-Date Alert Strip */}
      {urgentAlerts.length > 0 && (
        <div className="rounded-[26px] bg-[#FFE4EC] text-[#181920] border-2 border-[#FF6B8B] p-4 space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#E11D48]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Upcoming Deadlines Alert ({urgentAlerts.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {urgentAlerts.map(({ ev, days }) => (
              <div
                key={ev.id}
                className="px-3 py-1.5 rounded-2xl bg-white border border-[#FF6B8B]/50 text-xs font-extrabold flex items-center gap-1.5"
              >
                <span>{EVENT_META[ev.type].emoji}</span>
                <span>{ev.title}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-black">
                  {formatRelativeDue(days)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 1: Shared Exam Goals + Auto-Syllabus Module Lists */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#9D7BFF]" />
              Shared Exam Goals &amp; Syllabus Tracker
            </h2>
            <p className="text-[11px] font-semibold theme-muted">
              Within 20 days of an exam, both of you share the locked Home goal
              until both finish all subjects!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowExamForm((v) => !v)}
            className="px-3.5 py-2 rounded-2xl bg-[var(--accent-purple)] text-[#181920] text-xs font-black sticker-btn flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Exam Goal
          </button>
        </div>

        {showExamForm && (
          <form
            onSubmit={handleCreateExamGoal}
            className="rounded-[26px] theme-surface p-4 sm:p-5 sticker-card space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#9D7BFF]">
                Create Shared Exam Sprint
              </span>
              <button
                type="button"
                onClick={() => setShowExamForm(false)}
                className="theme-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="e.g. Semester 4 Finals / Series 2"
                className="sm:col-span-2 px-3 py-2 rounded-xl theme-surface-soft border border-[var(--border-strong)] text-xs font-bold outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
              />
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="px-3 py-2 rounded-xl theme-surface-soft border border-[var(--border-strong)] text-xs font-bold outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold theme-muted">
                Subjects on this exam (comma or new-line separated):
              </label>
              <textarea
                rows={2}
                required
                value={subjectsInput}
                onChange={(e) => setSubjectsInput(e.target.value)}
                placeholder="Data Structures, Operating Systems, Linear Algebra, Digital Electronics"
                className="w-full px-3 py-2 rounded-xl theme-surface-soft border border-[var(--border-strong)] text-xs font-semibold outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-bold">
                <span className="theme-muted">Pin &amp; lock on Home within:</span>
                <select
                  value={triggerDays}
                  onChange={(e) => setTriggerDays(Number(e.target.value))}
                  className="px-2.5 py-1 rounded-xl theme-surface-soft border border-[var(--border-ink)] text-xs font-extrabold cursor-pointer"
                >
                  <option value={10}>10 days</option>
                  <option value={15}>15 days</option>
                  <option value={20}>20 days</option>
                  <option value={30}>30 days</option>
                </select>
              </label>

              <button
                type="submit"
                className="px-4 py-2 rounded-2xl bg-[var(--accent-lime)] text-[#181920] text-xs font-black sticker-btn cursor-pointer"
              >
                Create Exam Goal 🎯
              </button>
            </div>
          </form>
        )}

        {activeExamGoals.length === 0 ? (
          <div className="rounded-[26px] theme-surface p-5 text-center sticker-card space-y-2">
            <p className="font-extrabold text-sm">
              No active Exam Goals yet 🎓
            </p>
            <p className="text-xs font-semibold theme-muted max-w-md mx-auto">
              Add your upcoming Series Test or Semester Exam + subjects, then
              upload any PDF/TXT syllabus to automatically list modules &amp;
              topics for both of you!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeExamGoals.map((goal) => (
              <ExamGoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Interactive Calendar + Timetable & Due Dates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Calendar Grid */}
        <div className="lg:col-span-6 rounded-[28px] theme-surface p-4 sm:p-5 sticker-card space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-lime)] text-[#181920] flex items-center justify-center shrink-0">
                <CalendarDays className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold leading-none">
                  {monthLabel}
                </h3>
                <span className="text-[11px] font-semibold theme-muted">
                  Tap any day to view or mark due dates
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="w-8 h-8 rounded-xl theme-surface-soft border border-[var(--border-ink)] flex items-center justify-center cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  setViewMonth({ year: d.getFullYear(), month: d.getMonth() });
                  setSelectedDate(todayKey);
                }}
                className="px-2.5 py-1 rounded-xl theme-surface-soft border border-[var(--border-ink)] text-[11px] font-extrabold cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="w-8 h-8 rounded-xl theme-surface-soft border border-[var(--border-ink)] flex items-center justify-center cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className="text-[10px] font-black uppercase theme-muted py-1"
              >
                {w}
              </div>
            ))}

            {calendarDays.map((cell) => {
              if (!cell.day) {
                return <div key={cell.key} className="h-10" />;
              }
              const dayEvents = eventsByDate.get(cell.key) || [];
              const isSelected = cell.key === selectedDate;
              const isToday = cell.key === todayKey;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.key);
                    setEvDate(cell.key);
                  }}
                  className={`h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-extrabold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[var(--surface-dark)] text-[var(--accent-lime)] border-transparent scale-105"
                      : isToday
                        ? "bg-[var(--tint-lime)] border-[var(--border-strong)]"
                        : "theme-surface-soft border-transparent hover:border-[var(--border-ink)]"
                  }`}
                >
                  <span>{cell.day}</span>
                  {dayEvents.length > 0 && (
                    <span className="flex items-center gap-0.5">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <span
                          key={ev.id}
                          className={`w-1.5 h-1.5 rounded-full ${
                            EVENT_META[ev.type].dotColor
                          }`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Summary + Quick Add */}
          <div className="rounded-2xl theme-surface-soft border border-[var(--border-ink)] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black">
                {selectedDate === todayKey ? "Today" : selectedDate} (
                {selectedDayEvents.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setEvDate(selectedDate);
                  setShowEventForm(true);
                }}
                className="px-2.5 py-1 rounded-xl bg-[var(--accent-lime)] text-[#181920] text-[11px] font-black flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                Mark Date
              </button>
            </div>

            {selectedDayEvents.length === 0 ? (
              <p className="text-[11px] font-semibold theme-muted">
                Nothing marked on {selectedDate}.
              </p>
            ) : (
              <div className="space-y-1.5">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="px-2.5 py-1.5 rounded-xl theme-surface border border-[var(--border-ink)] flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold truncate">
                      {EVENT_META[ev.type].emoji} {ev.title}
                      {ev.time ? ` · ${ev.time}` : ""}
                    </span>
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full theme-surface-soft shrink-0">
                      {EVENT_META[ev.type].label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Timetable, Series Tests & Assignments List */}
        <div className="lg:col-span-6 rounded-[28px] theme-surface p-4 sm:p-5 sticker-card space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Timetables &amp; Due Dates ⏰
              </h3>
              <p className="text-[11px] font-semibold theme-muted">
                Assignments, series tests, exam schedules &amp; reminders
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEventForm((v) => !v)}
              className="px-3 py-1.5 rounded-2xl bg-[var(--surface-dark)] text-[var(--accent-lime)] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Date
            </button>
          </div>

          {showEventForm && (
            <form
              onSubmit={handleAddEvent}
              className="rounded-2xl theme-surface-soft border border-[var(--border-strong)] p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#9D7BFF]">
                  Mark Assignment / Series / Exam Date
                </span>
                <button
                  type="button"
                  onClick={() => setShowEventForm(false)}
                  className="theme-muted cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="e.g. DBMS Assignment 2, Series 1 Physics..."
                className="w-full px-3 py-2 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-bold"
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value as StudyEventType)}
                  className="px-2.5 py-2 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-extrabold cursor-pointer"
                >
                  {Object.entries(EVENT_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.emoji} {v.label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  required
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="px-2.5 py-2 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-bold"
                />
                <input
                  type="text"
                  value={evTime}
                  onChange={(e) => setEvTime(e.target.value)}
                  placeholder="Time (e.g. 9:30 AM)"
                  className="col-span-2 sm:col-span-1 px-2.5 py-2 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={evSubject}
                  onChange={(e) => setEvSubject(e.target.value)}
                  placeholder="Subject (optional)"
                  className="px-2.5 py-2 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-semibold"
                />
                <input
                  type="text"
                  value={evNote}
                  onChange={(e) => setEvNote(e.target.value)}
                  placeholder="Room / Portion / Note (optional)"
                  className="px-2.5 py-2 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[var(--accent-lime)] text-[#181920] text-xs font-black sticker-btn cursor-pointer"
              >
                Save to Shared Calendar 📅
              </button>
            </form>
          )}

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(["all", "assignment", "series", "exam", "timetable"] as const).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilterType(f)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border border-[var(--border-ink)] shrink-0 cursor-pointer ${
                    filterType === f
                      ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
                      : "theme-surface-soft"
                  }`}
                >
                  {f === "all"
                    ? "All Dates"
                    : `${EVENT_META[f].emoji} ${EVENT_META[f].label}`}
                </button>
              )
            )}
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {sortedEvents.length === 0 ? (
              <div className="py-8 text-center text-xs font-semibold theme-muted">
                No dates marked yet. Tap <strong>Add Date</strong> above to add
                assignments, series tests, or your exam timetable!
              </div>
            ) : (
              sortedEvents.map((ev) => {
                const days = daysUntilDate(ev.date);
                const isUrgent = !ev.completed && days >= -1 && days <= 3;
                const meta = EVENT_META[ev.type];

                return (
                  <div
                    key={ev.id}
                    className={`p-3 rounded-2xl border flex items-start justify-between gap-2.5 ${
                      ev.completed
                        ? "bg-[var(--tint-lime)]/60 border-[var(--border-ink)] opacity-65"
                        : isUrgent
                          ? "bg-[#FFF0F4] text-[#181920] border-[#FF6B8B]"
                          : "theme-surface-soft border-[var(--border-ink)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStudyEventDone(ev.id)}
                      className={`mt-0.5 w-5 h-5 rounded-lg border border-[var(--border-strong)] flex items-center justify-center shrink-0 cursor-pointer ${
                        ev.completed
                          ? "bg-[var(--accent-lime)] text-[#181920]"
                          : "theme-surface"
                      }`}
                    >
                      {ev.completed && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-xs font-extrabold ${
                            ev.completed ? "line-through" : ""
                          }`}
                        >
                          {meta.emoji} {ev.title}
                        </span>
                        {!ev.completed && (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              isUrgent
                                ? "bg-[#E11D48] text-white"
                                : meta.badgeBg
                            }`}
                          >
                            {formatRelativeDue(days)}
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] font-semibold opacity-75 flex flex-wrap items-center gap-2">
                        <span>{ev.date}</span>
                        {ev.time && (
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="w-3 h-3" /> {ev.time}
                          </span>
                        )}
                        {ev.subject && <span>· {ev.subject}</span>}
                      </div>

                      {ev.venueOrNote && (
                        <p className="text-[11px] font-medium opacity-75">
                          {ev.venueOrNote}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteStudyEvent(ev.id)}
                      className="opacity-45 hover:text-[#E11D48] hover:opacity-100 cursor-pointer shrink-0"
                      aria-label="Delete date"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
