import type { ExamGoal, ExamModule, ExamSubject, ExamTopic, PartnerId } from "@/types/wishit";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

/**
 * Returns local calendar date formatted as YYYY-MM-DD so date math never shifts across timezones.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Computes signed whole calendar days from today until target YYYY-MM-DD.
 * 0 = today, 1 = tomorrow, -1 = yesterday.
 */
export function daysUntilDate(dateStr: string): number {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return 999;
  const [y, m, d] = dateStr.split("-").map(Number);
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(y, m - 1, d);
  return Math.round((targetUtc - todayUtc) / 86400000);
}

export function formatRelativeDue(days: number): string {
  if (days < 0) {
    const ago = Math.abs(days);
    return ago === 1 ? "1 day overdue" : `${ago} days overdue`;
  }
  if (days === 0) return "Due Today!";
  if (days === 1) return "Tomorrow!";
  return `In ${days} days`;
}

/**
 * Splits a block of syllabus text inside one module into individual study topics
 * while keeping parenthetical phrases intact and stripping syllabus boilerplate.
 */
function extractTopicsFromBlock(block: string): string[] {
  const normalized = block
    .replace(/\r\n/g, "\n")
    .replace(/[•●▪◦‣]/g, "\n")
    .replace(/\s-\s(?=[A-Z0-9])/g, "\n")
    .replace(/(?:^|\n)\s*\d+[\.\)]\s+/g, "\n");

  const rawSegments: string[] = [];
  for (const line of normalized.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (
      /^(course\s+outcomes?|text\s*books?|reference\s*books?|references|prereq|syllabus|co\d+:|total\s+hours|credits?|ltpc)\b/i.test(
        trimmed
      )
    ) {
      continue;
    }

    // Split by ; or , only outside parentheses
    let current = "";
    let depth = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === "(" || ch === "[") depth++;
      else if ((ch === ")" || ch === "]") && depth > 0) depth--;

      if (depth === 0 && (ch === ";" || ch === ",")) {
        if (current.trim()) rawSegments.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    if (current.trim()) rawSegments.push(current.trim());
  }

  const seen = new Set<string>();
  const topics: string[] = [];
  for (const seg of rawSegments) {
    const cleaned = seg
      .replace(/^[\-–—:*.\s]+/, "")
      .replace(/[\s.;:]+$/, "")
      .replace(/\[\s*\d+\s*(hrs?|hours?)\s*\]/gi, "")
      .replace(/\(\s*\d+\s*(hrs?|hours?)\s*\)/gi, "")
      .trim();

    if (cleaned.length < 3 || cleaned.length > 140) continue;
    if (/^(module|unit|chapter|part)\s*[ivxlcdm\d]+$/i.test(cleaned)) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    topics.push(cleaned);
  }
  return topics;
}

const MODULE_HEADER_RE =
  /^(?:module|unit|chapter|part|section|mod)\s*[-–—:#.]?\s*([ivxlcdm]+|\d+)(?:\s*[:\-–—.]\s*(.*))?$/i;

/**
 * Parses uploaded or pasted university/school syllabus text into structured Modules + Topics.
 */
export function parseSyllabusText(
  rawText: string,
  fallbackSubjectName = "Syllabus"
): ExamModule[] {
  const cleanedRaw = rawText.replace(/\r\n/g, "\n").trim();
  if (!cleanedRaw) return [];

  // Break inline "Module 1 ... Module 2 ..." if PDF extraction collapsed newlines
  const expanded = cleanedRaw.replace(
    /\s+(?=(?:Module|Unit|Chapter)\s*[-–—:#.]?\s*(?:[IVXLCDM]+|\d+)\b)/gi,
    "\n"
  );

  const lines = expanded.split("\n");
  const groups: Array<{ title: string; lines: string[] }> = [];
  let currentGroup: { title: string; lines: string[] } | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const match = line.match(MODULE_HEADER_RE);
    if (match) {
      if (currentGroup && currentGroup.lines.length > 0) {
        groups.push(currentGroup);
      }
      const modNum = match[1].toUpperCase();
      const remainder = (match[2] || "").trim();

      // If remainder looks like a long list of comma/semicolon topics, extract title + feed remainder as topics
      const colonIdx = remainder.indexOf(":");
      let modTitle = `Module ${modNum}`;
      const bodyLines: string[] = [];

      if (remainder) {
        if (colonIdx > 2 && colonIdx < 48) {
          modTitle = `Module ${modNum}: ${remainder.slice(0, colonIdx).trim()}`;
          const rest = remainder.slice(colonIdx + 1).trim();
          if (rest) bodyLines.push(rest);
        } else if (remainder.length <= 52 && !remainder.includes(",")) {
          modTitle = `Module ${modNum}: ${remainder}`;
        } else {
          bodyLines.push(remainder);
        }
      }

      currentGroup = { title: modTitle, lines: bodyLines };
    } else {
      if (!currentGroup) {
        currentGroup = {
          title: `Module 1: ${fallbackSubjectName}`,
          lines: [],
        };
      }
      currentGroup.lines.push(line);
    }
  }

  if (currentGroup && currentGroup.lines.length > 0) {
    groups.push(currentGroup);
  }

  const modules: ExamModule[] = [];
  for (const g of groups) {
    const topicStrings = extractTopicsFromBlock(g.lines.join("\n"));
    if (topicStrings.length === 0) continue;
    const topics: ExamTopic[] = topicStrings.map((t) => ({
      id: uid("top"),
      title: t,
      completedBy: {},
    }));
    modules.push({
      id: uid("mod"),
      title: g.title,
      topics,
    });
  }

  // Fallback if single unlabeled block ended up with 14+ topics -> group cleanly into chunks of 6
  if (modules.length === 1 && modules[0].topics.length >= 14) {
    const allTopics = modules[0].topics;
    const chunked: ExamModule[] = [];
    const chunkSize = 6;
    for (let i = 0; i < allTopics.length; i += chunkSize) {
      chunked.push({
        id: uid("mod"),
        title: `Module ${chunked.length + 1}: ${fallbackSubjectName}`,
        topics: allTopics.slice(i, i + chunkSize),
      });
    }
    return chunked;
  }

  return modules;
}

export function isSubjectCompletedBy(
  subject: ExamSubject,
  user: PartnerId
): boolean {
  const allTopics = subject.modules.flatMap((m) => m.topics);
  if (allTopics.length === 0) {
    return Boolean(subject.completedBy?.[user]);
  }
  return allTopics.every((t) => Boolean(t.completedBy?.[user]));
}

export function getSubjectProgressFor(
  subject: ExamSubject,
  user: PartnerId
): { done: number; total: number; pct: number } {
  const allTopics = subject.modules.flatMap((m) => m.topics);
  if (allTopics.length === 0) {
    const done = subject.completedBy?.[user] ? 1 : 0;
    return { done, total: 1, pct: done * 100 };
  }
  const done = allTopics.filter((t) => Boolean(t.completedBy?.[user])).length;
  const total = allTopics.length;
  return {
    done,
    total,
    pct: total > 0 ? Math.round((done / total) * 100) : 0,
  };
}

export function getGoalProgressFor(
  goal: ExamGoal,
  user: PartnerId
): { doneSubjects: number; totalSubjects: number; pct: number } {
  const totalSubjects = goal.subjects.length;
  if (totalSubjects === 0) {
    return { doneSubjects: 0, totalSubjects: 0, pct: 0 };
  }
  let sumPct = 0;
  let doneSubjects = 0;
  for (const subj of goal.subjects) {
    const p = getSubjectProgressFor(subj, user);
    sumPct += p.pct;
    if (isSubjectCompletedBy(subj, user)) doneSubjects++;
  }
  return {
    doneSubjects,
    totalSubjects,
    pct: Math.round(sumPct / totalSubjects),
  };
}

export function isExamGoalCompletedByBoth(goal: ExamGoal): boolean {
  if (goal.subjects.length === 0) return false;
  return goal.subjects.every(
    (s) => isSubjectCompletedBy(s, "alex") && isSubjectCompletedBy(s, "sam")
  );
}

/**
 * Exam Goal is locked on BOTH users' Home screens whenever exam is near (<= triggerDaysBefore,
 * default 20 days) and remains non-removable until BOTH partners finish every subject!
 */
export function isExamGoalPinnedAndLocked(goal: ExamGoal): boolean {
  if (goal.archived) return false;
  const days = daysUntilDate(goal.examDate);
  const windowDays = goal.triggerDaysBefore || 20;
  return days <= windowDays && !isExamGoalCompletedByBoth(goal);
}
