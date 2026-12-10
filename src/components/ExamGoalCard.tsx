"use client";

import React, { useState } from "react";
import {
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";
import { SyllabusUploadControl } from "./SyllabusUploadControl";
import { useWishIt } from "@/lib/store";
import {
  daysUntilDate,
  formatRelativeDue,
  getGoalProgressFor,
  getSubjectProgressFor,
  isExamGoalCompletedByBoth,
  isExamGoalPinnedAndLocked,
  isSubjectCompletedBy,
} from "@/lib/syllabusParser";
import type { ExamGoal } from "@/types/wishit";

export function ExamGoalCard({
  goal,
  compactOnHome = false,
}: {
  goal: ExamGoal;
  compactOnHome?: boolean;
}) {
  const {
    activeUser,
    partnerUser,
    partners,
    addExamSubject,
    uploadSubjectSyllabus,
    addExamTopic,
    toggleExamTopicForMe,
    toggleExamSubjectForMe,
    archiveExamGoal,
    deleteExamGoal,
  } = useWishIt();

  const me = partners[activeUser];
  const partner = partners[partnerUser];

  const [expandedSubjects, setExpandedSubjects] = useState<
    Record<string, boolean>
  >(() =>
    goal.subjects[0] ? { [goal.subjects[0].id]: !compactOnHome } : {}
  );
  const [addingSubject, setAddingSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectDate, setNewSubjectDate] = useState("");
  const [topicInputs, setTopicInputs] = useState<Record<string, string>>({});

  const myProgress = getGoalProgressFor(goal, activeUser);
  const partnerProgress = getGoalProgressFor(goal, partnerUser);
  const bothCompleted = isExamGoalCompletedByBoth(goal);
  const locked = isExamGoalPinnedAndLocked(goal);
  const days = daysUntilDate(goal.examDate);

  const toggleExpand = (subjId: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [subjId]: !prev[subjId] }));
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    addExamSubject(goal.id, {
      name: newSubjectName.trim(),
      examDate: newSubjectDate || undefined,
    });
    setNewSubjectName("");
    setNewSubjectDate("");
    setAddingSubject(false);
  };

  return (
    <div
      className={`rounded-[28px] p-4 sm:p-5 sticker-card space-y-4 ${
        bothCompleted
          ? "bg-[var(--tint-lime)] text-[var(--ink)]"
          : "theme-surface text-[var(--ink)]"
      }`}
    >
      {/* Top Banner */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                bothCompleted
                  ? "bg-[var(--accent-lime)] text-[#181920] border border-[#181920]/20"
                  : "bg-[#181920] text-[var(--accent-lime)]"
              }`}
            >
              {locked ? (
                <>
                  <Lock className="w-3 h-3" /> Shared Locked Goal
                </>
              ) : bothCompleted ? (
                <>
                  <Unlock className="w-3 h-3" /> Completed by Both! 🎉
                </>
              ) : (
                <>
                  <CalendarClock className="w-3 h-3" /> Exam Sprint
                </>
              )}
            </span>

            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border border-[var(--border-ink)] ${
                days <= 5
                  ? "bg-[#FFE4EC] text-[#E11D48]"
                  : "bg-[var(--tint-purple)] text-[#7E22CE]"
              }`}
            >
              {formatRelativeDue(days)} ({goal.examDate})
            </span>
          </div>

          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold leading-tight">
            {goal.title}
          </h3>
          {locked && (
            <p className="text-[11px] font-semibold theme-muted">
              Stays pinned on both Home screens until both you &amp;{" "}
              {partner.name} finish all {goal.subjects.length} subjects!
            </p>
          )}
        </div>

        {/* Remove / Complete Button ONLY unlocked when NOT locked */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!locked ? (
            bothCompleted ? (
              <button
                type="button"
                onClick={() => archiveExamGoal(goal.id)}
                className="px-3 py-1.5 rounded-xl bg-[var(--surface-dark)] text-[var(--accent-lime)] text-xs font-black sticker-btn cursor-pointer"
              >
                Finish &amp; Clear 🎉
              </button>
            ) : (
              <button
                type="button"
                onClick={() => deleteExamGoal(goal.id)}
                className="w-8 h-8 rounded-xl theme-surface-soft hover:bg-[#FFE4EC] hover:text-[#E11D48] border border-[var(--border-ink)] flex items-center justify-center cursor-pointer"
                title="Delete exam sprint"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )
          ) : (
            <div
              className="px-2.5 py-1 rounded-xl theme-surface-soft border border-[var(--border-ink)] text-[10px] font-extrabold theme-muted flex items-center gap-1"
              title="Cannot be removed until both partners finish every subject"
            >
              <Lock className="w-3 h-3" /> Locked
            </div>
          )}
        </div>
      </div>

      {/* Dual Partner Progress Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-2xl theme-surface-soft border border-[var(--border-ink)] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>{me.name} (You)</span>
            <span className="text-[#7E22CE]">
              {myProgress.doneSubjects}/{myProgress.totalSubjects} subjects ·{" "}
              {myProgress.pct}%
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-black/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-lime)] border-r border-black/20 transition-all duration-300"
              style={{ width: `${myProgress.pct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl theme-surface-soft border border-[var(--border-ink)] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>{partner.name}</span>
            <span className="text-[#0284C7]">
              {partnerProgress.doneSubjects}/{partnerProgress.totalSubjects}{" "}
              subjects · {partnerProgress.pct}%
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-black/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-purple)] transition-all duration-300"
              style={{ width: `${partnerProgress.pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Subjects & Auto-Parsed Modules List */}
      <div className="space-y-2.5">
        {goal.subjects.map((subj) => {
          const isExpanded = Boolean(expandedSubjects[subj.id]);
          const mySubj = getSubjectProgressFor(subj, activeUser);
          const partnerSubjDone = isSubjectCompletedBy(subj, partnerUser);
          const mySubjDone = isSubjectCompletedBy(subj, activeUser);
          const totalTopics = subj.modules.reduce(
            (acc, m) => acc + m.topics.length,
            0
          );

          return (
            <div
              key={subj.id}
              className="rounded-2xl theme-surface-soft border border-[var(--border-ink)] overflow-hidden"
            >
              {/* Subject Header Row */}
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleExamSubjectForMe(goal.id, subj.id)}
                    className={`w-6 h-6 rounded-lg border border-[var(--border-strong)] flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      mySubjDone
                        ? "bg-[var(--accent-lime)] text-[#181920]"
                        : "theme-surface"
                    }`}
                    title={
                      mySubjDone
                        ? "Mark subject incomplete for you"
                        : "Mark entire subject done for you"
                    }
                  >
                    {mySubjDone && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleExpand(subj.id)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-extrabold text-sm truncate ${
                          mySubjDone && partnerSubjDone
                            ? "line-through opacity-60"
                            : ""
                        }`}
                      >
                        {subj.name}
                      </span>
                      {subj.examDate && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full theme-surface border border-[var(--border-ink)] shrink-0">
                          {subj.examDate}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-semibold theme-muted">
                      {subj.modules.length > 0
                        ? `${subj.modules.length} modules · ${mySubj.done}/${totalTopics} topics done`
                        : "No syllabus uploaded yet"}
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black border border-[var(--border-ink)] ${
                      partnerSubjDone
                        ? "bg-[var(--accent-purple)] text-[#181920]"
                        : "theme-surface theme-muted"
                    }`}
                  >
                    {partner.name}: {partnerSubjDone ? "✓" : `${getSubjectProgressFor(subj, partnerUser).pct}%`}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleExpand(subj.id)}
                    className="w-7 h-7 rounded-xl theme-surface border border-[var(--border-ink)] flex items-center justify-center cursor-pointer"
                    aria-label="Toggle syllabus modules"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded Syllabus Upload + Module Topic Checklist */}
              {isExpanded && (
                <div className="border-t border-[var(--border-ink)] bg-[var(--surface)]/55 p-3 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#7E22CE] flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {subj.syllabusFileName
                        ? `Syllabus: ${subj.syllabusFileName}`
                        : "Upload Syllabus to Auto-List Modules"}
                    </span>
                  </div>

                  <SyllabusUploadControl
                    subjectName={subj.name}
                    compact
                    onParsed={(payload) =>
                      uploadSubjectSyllabus(goal.id, subj.id, payload)
                    }
                  />

                  {subj.modules.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      {subj.modules.map((mod) => {
                        const topicDraft = topicInputs[mod.id] || "";
                        return (
                          <div
                            key={mod.id}
                            className="rounded-xl theme-surface border border-[var(--border-ink)] p-2.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black">
                                {mod.title}
                              </span>
                              <span className="text-[10px] font-bold theme-muted shrink-0">
                                {
                                  mod.topics.filter(
                                    (t) => t.completedBy?.[activeUser]
                                  ).length
                                }
                                /{mod.topics.length}
                              </span>
                            </div>

                            <div className="space-y-1">
                              {mod.topics.map((topic) => {
                                const myChecked = Boolean(
                                  topic.completedBy?.[activeUser]
                                );
                                const partnerChecked = Boolean(
                                  topic.completedBy?.[partnerUser]
                                );

                                return (
                                  <div
                                    key={topic.id}
                                    className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                                      myChecked
                                        ? "bg-[var(--tint-lime)]"
                                        : "hover:bg-[var(--surface-soft)]"
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleExamTopicForMe(
                                          goal.id,
                                          subj.id,
                                          mod.id,
                                          topic.id
                                        )
                                      }
                                      className="flex items-center gap-2 text-left flex-1 min-w-0 cursor-pointer"
                                    >
                                      <span
                                        className={`w-4 h-4 rounded border border-[var(--border-strong)] flex items-center justify-center shrink-0 ${
                                          myChecked
                                            ? "bg-[var(--accent-lime)] text-[#181920]"
                                            : "theme-surface"
                                        }`}
                                      >
                                        {myChecked && (
                                          <Check className="w-3 h-3" />
                                        )}
                                      </span>
                                      <span
                                        className={`text-xs font-semibold leading-snug ${
                                          myChecked
                                            ? "line-through opacity-60"
                                            : ""
                                        }`}
                                      >
                                        {topic.title}
                                      </span>
                                    </button>

                                    <span
                                      className={`text-[9px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                                        partnerChecked
                                          ? "bg-[var(--accent-purple)] text-[#181920]"
                                          : "theme-surface-soft theme-muted"
                                      }`}
                                    >
                                      {partner.name[0]}:{" "}
                                      {partnerChecked ? "✓" : "·"}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Quick Add Topic inside Module */}
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!topicDraft.trim()) return;
                                addExamTopic(
                                  goal.id,
                                  subj.id,
                                  mod.id,
                                  topicDraft
                                );
                                setTopicInputs((p) => ({ ...p, [mod.id]: "" }));
                              }}
                              className="flex gap-1.5 pt-1"
                            >
                              <input
                                type="text"
                                value={topicDraft}
                                onChange={(e) =>
                                  setTopicInputs((p) => ({
                                    ...p,
                                    [mod.id]: e.target.value,
                                  }))
                                }
                                placeholder="Add extra topic..."
                                className="flex-1 min-w-0 px-2.5 py-1 rounded-lg theme-surface-soft border border-[var(--border-ink)] text-[11px] font-semibold outline-none"
                              />
                              <button
                                type="submit"
                                className="px-2.5 py-1 rounded-lg bg-[var(--surface-dark)] text-[var(--accent-lime)] text-[10px] font-black cursor-pointer"
                              >
                                + Topic
                              </button>
                            </form>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Add Extra Subject to Exam Sprint */}
        {!bothCompleted &&
          (addingSubject ? (
            <form
              onSubmit={handleAddSubject}
              className="rounded-2xl theme-surface-soft border border-[var(--border-strong)] p-3 flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                autoFocus
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="Subject name (e.g. Discrete Math)"
                className="flex-1 min-w-0 px-3 py-1.5 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-bold"
              />
              <input
                type="date"
                value={newSubjectDate}
                onChange={(e) => setNewSubjectDate(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl theme-surface border border-[var(--border-ink)] text-xs font-bold"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[var(--accent-lime)] text-[#181920] text-xs font-black cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setAddingSubject(false)}
                  className="px-2.5 py-1.5 rounded-xl theme-surface text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingSubject(true)}
              className="w-full py-2 rounded-2xl border border-dashed border-[var(--border-strong)] text-xs font-extrabold theme-muted hover:text-[var(--ink)] hover:bg-[var(--surface-soft)] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Another Exam Subject
            </button>
          ))}
      </div>
    </div>
  );
}
