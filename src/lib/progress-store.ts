"use client";

import { LMS_COURSES } from "@/data/courses";

export interface LmsUserProgress {
  completedChaptersByCourse: Record<string, string[]>;
  lastActiveChapterByCourse: Record<string, string>;
  bestQuizScoreByCourse: Record<string, number>;
  quizAttemptsByCourse?: Record<string, QuizAttempt[]>;
  certificateEarnedDateByCourse?: Record<string, string>;
}

export interface QuizAttempt {
  attemptNumber: number;
  timestamp: string;
  score: number;
  passed: boolean;
}

export interface CertificateRecord {
  certificateId: string;
  traineeName: string;
  branchCode: string;
  branchName: string;
  courseSlug: string;
  courseTitle: string;
  completionDate?: string;
  quizScore: number;
  passingScore: number;
}

export interface CertificateTrainee {
  name: string;
  branchCode: string;
  branchName: string;
}

export const DEMO_CERTIFICATE_RECORDS: CertificateRecord[] = [
  {
    certificateId: "NBS-CYBER-2027-9001-0089",
    traineeName: "Alex Demo",
    branchCode: "9001",
    branchName: "NBS Demo Branch North",
    courseSlug: "cybersecurity-awareness",
    courseTitle: "Cybersecurity Awareness Training",
    completionDate: "2026-11-18",
    quizScore: 90,
    passingScore: 80,
  },
  {
    certificateId: "NBS-CYBER-2027-9002-0089",
    traineeName: "Jamie Demo",
    branchCode: "9002",
    branchName: "NBS Demo Branch South",
    courseSlug: "cybersecurity-awareness",
    courseTitle: "Cybersecurity Awareness Training",
    completionDate: "2026-12-02",
    quizScore: 100,
    passingScore: 80,
  },
];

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

function sanitizeQuizAttempts(value: unknown): Record<string, QuizAttempt[]> {
  if (!value || typeof value !== "object") return {};

  return Object.fromEntries(
    Object.entries(value).map(([courseSlug, courseAttempts]) => [
      courseSlug,
      Array.isArray(courseAttempts)
        ? courseAttempts.filter(
            (attempt): attempt is QuizAttempt =>
              !!attempt &&
              typeof attempt === "object" &&
              Number.isInteger(attempt.attemptNumber) &&
              attempt.attemptNumber > 0 &&
              typeof attempt.timestamp === "string" &&
              !Number.isNaN(Date.parse(attempt.timestamp)) &&
              Number.isFinite(attempt.score) &&
              attempt.score >= 0 &&
              attempt.score <= 100 &&
              typeof attempt.passed === "boolean"
          )
        : [],
    ])
  );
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
      quizAttemptsByCourse: sanitizeQuizAttempts(
        parsed.quizAttemptsByCourse
      ),
      certificateEarnedDateByCourse:
        parsed.certificateEarnedDateByCourse || {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function getCourseCertificateId(
  course: (typeof LMS_COURSES)[number],
  branchCode: string
): string {
  if (course.slug === "cybersecurity-awareness") {
    return `NBS-CYBER-2027-${branchCode}-0089`;
  }
  return `NBS-${course.badgeCode}-${branchCode}`;
}

export async function lookupCertificateRecord(
  certificateId: string,
  trainee: CertificateTrainee
): Promise<CertificateRecord | null> {
  const demoRecord = DEMO_CERTIFICATE_RECORDS.find(
    (record) => record.certificateId === certificateId
  );
  if (demoRecord) return demoRecord;

  const progress = getLmsProgress();
  const course = LMS_COURSES.find(
    (item) =>
      item.status === "active" &&
      getCourseCertificateId(item, trainee.branchCode) === certificateId &&
      isCourseCertificateEligible(progress, item)
  );
  if (!course) return null;

  return {
    certificateId,
    traineeName: trainee.name,
    branchCode: trainee.branchCode,
    branchName: trainee.branchName,
    courseSlug: course.slug,
    courseTitle: course.title,
    completionDate: progress.certificateEarnedDateByCourse?.[course.slug],
    quizScore: progress.bestQuizScoreByCourse[course.slug],
    passingScore: course.passingScore,
  };
}

export function isCourseCertificateEligible(
    progress: LmsUserProgress,
    course: (typeof LMS_COURSES)[number]
  ): boolean {
    const implementedChapterIds = course.chapters
      .filter((chapter) => chapter.isImplemented)
      .map((chapter) => chapter.id);
    const completedIds =
      progress.completedChaptersByCourse[course.slug] || [];
    const completedImplementedChapters = implementedChapterIds.filter((id) =>
      completedIds.includes(id)
    ).length;
    const quizScore =
      progress.bestQuizScoreByCourse[course.slug] ?? 0;

    return (
      implementedChapterIds.length > 0 &&
      completedImplementedChapters >= implementedChapterIds.length &&
      quizScore >= course.passingScore
    );
  }

function getLocalDateKey(): string {
    const localDate = new Date();
    return new Date(
      localDate.getTime() - localDate.getTimezoneOffset() * 60_000
    )
      .toISOString()
      .slice(0, 10);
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
  if (
    course &&
    isCourseCertificateEligible(nextState, course) &&
    !nextState.certificateEarnedDateByCourse?.[courseSlug]
  ) {
    nextState.certificateEarnedDateByCourse = {
      ...(nextState.certificateEarnedDateByCourse || {}),
      [courseSlug]: getLocalDateKey(),
    };
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new Event("nbs_lms_progress_updated"));
  }
  return nextState;
}

export function recordQuizAttempt(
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
  const attempts = current.quizAttemptsByCourse || {};
  const courseAttempts = attempts[courseSlug] || [];
  const attemptNumber =
    courseAttempts.reduce(
      (latest, attempt) => Math.max(latest, attempt.attemptNumber),
      0
    ) + 1;
  const bestScore = Math.max(
    current.bestQuizScoreByCourse[courseSlug] || 0,
    scorePercentage
  );
  const nextState: LmsUserProgress = {
    ...current,
    bestQuizScoreByCourse: {
      ...current.bestQuizScoreByCourse,
      [courseSlug]: bestScore,
    },
    quizAttemptsByCourse: {
      ...attempts,
      [courseSlug]: [
        ...courseAttempts,
        {
          attemptNumber,
          timestamp: new Date().toISOString(),
          score: scorePercentage,
          passed: scorePercentage >= (course?.passingScore ?? 80),
        },
      ],
    },
    certificateEarnedDateByCourse: earnedDates,
  };
  if (
    course &&
    isCourseCertificateEligible(nextState, course) &&
    !earnedDates[courseSlug]
  ) {
    nextState.certificateEarnedDateByCourse = {
      ...earnedDates,
      [courseSlug]: getLocalDateKey(),
    };
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new Event("nbs_lms_progress_updated"));
  }
  return nextState;
}
