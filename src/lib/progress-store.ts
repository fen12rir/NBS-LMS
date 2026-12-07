"use client";

import { LMS_COURSES } from "@/data/courses";

export interface LmsUserProgress {
  completedChaptersByCourse: Record<string, string[]>;
  lastActiveChapterByCourse: Record<string, string>;
  bestQuizScoreByCourse: Record<string, number>;
  certificateEarnedDateByCourse?: Record<string, string>;
}

const STORAGE_KEY = "nbs_lms_progress_v1";

const DEFAULT_PROGRESS: LmsUserProgress = {
  completedChaptersByCourse: {
    "cybersecurity-awareness": [],
  },
  lastActiveChapterByCourse: {
    "cybersecurity-awareness": "ch-01-pillars-and-assets",
  },
  bestQuizScoreByCourse: {},
};

// Completed Chapters Filter
function sanitizeCompletedChapters(
  byCourse: Record<string, string[]>
): Record<string, string[]> {
  const sanitized: Record<string, string[]> = {};
  for (const course of LMS_COURSES) {
    const validIds = new Set(
      course.chapters.filter((ch) => ch.isImplemented).map((ch) => ch.id)
    );
    const saved = byCourse[course.slug] || [];
    sanitized[course.slug] = saved.filter((id) => validIds.has(id));
  }
  return sanitized;
}

export function getLmsProgress(): LmsUserProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LmsUserProgress>;
    const sanitizedCompletions = sanitizeCompletedChapters(
      parsed.completedChaptersByCourse ||
        DEFAULT_PROGRESS.completedChaptersByCourse
    );
    return {
      completedChaptersByCourse: sanitizedCompletions,
      lastActiveChapterByCourse:
        parsed.lastActiveChapterByCourse ||
        DEFAULT_PROGRESS.lastActiveChapterByCourse,
      bestQuizScoreByCourse: parsed.bestQuizScoreByCourse || {},
      certificateEarnedDateByCourse:
        parsed.certificateEarnedDateByCourse || {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function markChapterCompleted(
  courseSlug: string,
  chapterId: string,
  nextChapterId?: string
): LmsUserProgress {
  const current = getLmsProgress();
  const course = LMS_COURSES.find((c) => c.slug === courseSlug);
  const targetChapter = course?.chapters.find((ch) => ch.id === chapterId);

  // Chapter Completion
  const existing = current.completedChaptersByCourse[courseSlug] || [];
  const updatedList =
    targetChapter?.isImplemented && !existing.includes(chapterId)
      ? [...existing, chapterId]
      : existing;

  const nextState: LmsUserProgress = {
    ...current,
    completedChaptersByCourse: {
      ...current.completedChaptersByCourse,
      [courseSlug]: updatedList,
    },
    lastActiveChapterByCourse: {
      ...current.lastActiveChapterByCourse,
      [courseSlug]: nextChapterId || chapterId,
    },
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new Event("nbs_lms_progress_updated"));
  }
  return nextState;
}

export function saveBestQuizScore(
  courseSlug: string,
  scorePercentage: number
): LmsUserProgress {
  if (
    !Number.isFinite(scorePercentage) ||
    scorePercentage < 0 ||
    scorePercentage > 100
  ) {
    throw new RangeError("Quiz score must be a percentage between 0 and 100.");
  }

  const current = getLmsProgress();
  const course = LMS_COURSES.find((item) => item.slug === courseSlug);
  const earnedDates = current.certificateEarnedDateByCourse || {};
  const localDate = new Date();
  const localDateKey = new Date(
    localDate.getTime() - localDate.getTimezoneOffset() * 60_000
  )
    .toISOString()
    .slice(0, 10);
  const nextState: LmsUserProgress = {
    ...current,
    bestQuizScoreByCourse: {
      ...current.bestQuizScoreByCourse,
      [courseSlug]: Math.max(
        current.bestQuizScoreByCourse[courseSlug] || 0,
        scorePercentage
      ),
    },
    certificateEarnedDateByCourse:
      course &&
      scorePercentage >= course.passingScore &&
      !earnedDates[courseSlug]
        ? { ...earnedDates, [courseSlug]: localDateKey }
        : earnedDates,
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new Event("nbs_lms_progress_updated"));
  }
  return nextState;
}
