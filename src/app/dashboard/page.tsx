"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LmsHeader } from "@/components/layout/lms-header";
import { StationeryHeaderPattern } from "@/components/brand/stationery-pattern";
import { LMS_COURSES } from "@/data/courses";
import {
  getLmsProgress,
  isCourseCertificateEligible,
  LmsUserProgress,
} from "@/lib/progress-store";
import {
  ShieldCheck,
  Clock,
  ChevronRight,
  CheckCircle2,
  PlayCircle,
  Lock,
  Award,
  BookOpen,
  ArrowLeft,
} from "lucide-react";

export default function CourseCatalogDashboard() {
  const [lang, setLang] = useState<"en" | "tl">("en");
  const [selectedTabIdx, setSelectedTabIdx] = useState<number | null>(null);
  const [hoveredTabIdx, setHoveredTabIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState<LmsUserProgress>({
    completedChaptersByCourse: { "cybersecurity-awareness": [] },
    lastActiveChapterByCourse: {
      "cybersecurity-awareness": "ch-01-pillars-and-assets",
    },
    bestQuizScoreByCourse: {},
  });

  useEffect(() => {
    setProgress(getLmsProgress());
    const onUpdate = () => setProgress(getLmsProgress());
    window.addEventListener("nbs_lms_progress_updated", onUpdate);
    return () =>
      window.removeEventListener("nbs_lms_progress_updated", onUpdate);
  }, []);

  // Active Tab Index
  const trackedIdx =
    hoveredTabIdx !== null
      ? hoveredTabIdx
      : selectedTabIdx !== null
      ? selectedTabIdx
      : 0;

  const selectedCourse =
    selectedTabIdx !== null ? LMS_COURSES[selectedTabIdx] : null;
  const bestQuizScore = selectedCourse
    ? progress.bestQuizScoreByCourse[selectedCourse.slug] || 0
    : 0;
  const activeHeroCourse = selectedCourse ?? LMS_COURSES[0];
  const heroCompletedIds =
    progress.completedChaptersByCourse[activeHeroCourse.slug] || [];
  const heroNextIncompleteIdx = activeHeroCourse.chapters.findIndex(
    (ch) => !heroCompletedIds.includes(ch.id)
  );
  const heroResumeIdx =
    heroNextIncompleteIdx === -1 ? 0 : heroNextIncompleteIdx;
  const heroResumeChapter = activeHeroCourse.chapters[heroResumeIdx];

  const completedIds = selectedCourse
    ? progress.completedChaptersByCourse[selectedCourse.slug] || []
    : [];
  const nextIncompleteIdx = selectedCourse
    ? selectedCourse.chapters.findIndex((ch) => !completedIds.includes(ch.id))
    : 0;
  const resumeIdx = nextIncompleteIdx === -1 ? 0 : nextIncompleteIdx;
  const resumeChapter = selectedCourse?.chapters[resumeIdx];
  const certificateEligible =
    selectedCourse !== null &&
    isCourseCertificateEligible(progress, selectedCourse);

  const TAB_HEIGHT = 84;
  const TAB_GAP = 12;
  const arrowOffsetTop =
    trackedIdx * (TAB_HEIGHT + TAB_GAP) + TAB_HEIGHT / 2 - 18;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <LmsHeader
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "tl" : "en"))}
      />

      {/* Hero Section */}
      <section className="bg-white border-b-2 border-slate-900 overflow-hidden">
        <StationeryHeaderPattern className="h-20 sm:h-24 w-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-6 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="nbs-slide-pill mb-1.5">
              NBS STAFF TRAINING PORTAL
            </span>
            <h1 className="font-heading font-black text-xl sm:text-3xl text-slate-950 tracking-tight">
              {lang === "tl"
                ? "Maligayang pagbabalik, Maria Santos!"
                : "Welcome back, Maria Santos!"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {lang === "tl"
                ? "Tapusin ang 8 maiikling kabanata at ipasa ang interactive quiz upang makuha ang iyong opisyal na NBS E-Certificate."
                : "Complete your 8 short chapters and pass the interactive quiz to unlock your official NBS E-Certificate."}
            </p>
          </div>

          {/* Resume Card */}
          <div className="bg-[#FAF8F5] border-2 border-slate-900 p-4 shadow-[3px_3px_0px_0px_#111827] flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#E4002B]">
                Course 1 • {heroCompletedIds.length} of{" "}
                {activeHeroCourse.chapters.length} Chapters Done
              </div>
              {heroResumeChapter && (
                <div className="font-heading font-extrabold text-sm text-slate-950 mt-0.5">
                  Next: Ch {heroResumeChapter.number} (
                  {lang === "tl"
                    ? heroResumeChapter.titleTl
                    : heroResumeChapter.title}
                  )
                </div>
              )}
            </div>
            <Link
              href={`/courses/${activeHeroCourse.slug}?chapter=${heroResumeIdx}`}
              className="px-4 py-2.5 bg-[#E4002B] hover:bg-[#C10024] text-white font-heading font-bold text-xs uppercase tracking-wider border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center space-x-1.5 shrink-0 transition-all"
            >
              <PlayCircle className="w-4 h-4" />
              <span>
                {heroCompletedIds.length === 0
                  ? "Start Lesson"
                  : "Continue Lesson"}
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Course Tabs Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col">
        <div className="flex-1 flex flex-col md:flex-row items-stretch">
          {/* Course Side Tabs */}
          <aside className="relative flex md:flex-col shrink-0 z-20 pt-0 md:pt-8 md:w-20">
            <div className="flex md:flex-col gap-3 w-full">
              {LMS_COURSES.map((course, idx) => {
                const isSelected = selectedTabIdx === idx;
                const isHovered = hoveredTabIdx === idx;
                const isLive = course.status === "active";

                return (
                  <div
                    key={course.slug}
                    className="relative"
                    style={{ height: `${TAB_HEIGHT}px` }}
                    onMouseEnter={() => setHoveredTabIdx(idx)}
                    onMouseLeave={() => setHoveredTabIdx(null)}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedTabIdx((prev) =>
                          prev === idx ? null : idx
                        )
                      }
                      className={`relative w-full h-full flex items-center justify-center border-2 border-slate-900 md:border-r-0 transition-colors duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-white text-slate-950 shadow-[-3px_3px_0px_0px_#E4002B] md:-mr-[2px] z-30"
                          : isHovered
                          ? "bg-[#FFF1F2] text-slate-950 shadow-[-3px_3px_0px_0px_#111827] z-20"
                          : "bg-[#EAE6DF] hover:bg-white text-slate-800 shadow-[-2px_2px_0px_0px_#111827]"
                      }`}
                    >
                      {/* Left Accent Spine */}
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-1.5 transition-colors duration-200 ${
                          isSelected || isHovered
                            ? "bg-[#E4002B]"
                            : "bg-slate-900"
                        }`}
                      />

                      {/* Tab Badge */}
                      <div
                        className={`w-11 h-11 border-2 border-slate-900 flex flex-col items-center justify-center shrink-0 transition-colors duration-200 ${
                          isSelected
                            ? "bg-[#E4002B] text-white"
                            : isHovered
                            ? "bg-white text-[#E4002B]"
                            : "bg-white text-slate-900"
                        }`}
                      >
                        <span className="text-[9px] font-mono uppercase leading-none">
                          VOL
                        </span>
                        <span className="font-mono font-black text-sm leading-tight">
                          0{idx + 1}
                        </span>
                      </div>
                    </button>

                    {/* Hover Title Popover */}
                    <div
                      className={`hidden md:flex flex-col justify-center absolute left-full top-1/2 -translate-y-1/2 ml-12 w-64 p-3 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_0px_#111827] pointer-events-none z-40 transition-all duration-200 ease-out ${
                        isHovered
                          ? "opacity-100 translate-x-0"
                          : "opacity-0 -translate-x-2"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#E4002B]">
                          {course.code}
                        </span>
                        {!isLive && (
                          <span className="text-[10px] font-mono text-slate-500 flex items-center space-x-1">
                            <Lock className="w-3 h-3" />
                            <span>Upcoming</span>
                          </span>
                        )}
                      </div>
                      <div className="font-heading font-extrabold text-xs text-slate-950 leading-snug mt-0.5">
                        {course.title}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Tracking Arrow */}
          <div className="hidden md:block relative w-11 shrink-0 pt-8 select-none z-30">
            <button
              type="button"
              onClick={() =>
                setSelectedTabIdx((prev) =>
                  prev === trackedIdx ? null : trackedIdx
                )
              }
              title={
                selectedTabIdx !== null
                  ? "Click to close course view"
                  : "Click to open course"
              }
              className="absolute left-1.5 w-9 h-9 bg-[#E4002B] hover:bg-[#C10024] text-white border-2 border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center justify-center transition-all duration-300 ease-out cursor-pointer"
              style={{
                top: `${32 + arrowOffsetTop}px`,
              }}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Course Content Canvas */}
          <section className="flex-1 min-w-0 nbs-paper-card bg-white min-h-[540px] flex flex-col justify-between relative overflow-hidden">
            {selectedCourse === null ? (
              /* Prompt State */
              <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-14 text-center">
                <div className="max-w-lg mx-auto space-y-5">
                  <div className="space-y-2">
                    <span className="nbs-slide-pill">
                      NBS TRAINING CATALOG
                    </span>
                    <h1 className="font-heading font-black text-2xl sm:text-4xl text-slate-950 tracking-tight pt-1">
                      {lang === "tl"
                        ? "Ano ang gusto mong pag-aralan ngayon?"
                        : "What would you like to learn today?"}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {lang === "tl"
                        ? "Itapat ang mouse sa mga tab sa kaliwa upang makita ang pamagat ng kurso, at i-click ang tab upang buksan ang mga kabanata at quiz."
                        : "Hover over the course tabs on the left to preview each training topic, then click a tab to open its chapters, video lessons, and interactive quiz."}
                    </p>
                  </div>

                  {/* Hover Preview Pill */}
                  <div className="p-3.5 bg-[#FAF8F5] border-2 border-slate-900 shadow-[3px_3px_0px_0px_#111827] inline-flex items-center space-x-3 text-left">
                    <span className="px-2 py-1 bg-[#E4002B] text-white font-mono text-xs font-bold">
                      VOL 0{trackedIdx + 1}
                    </span>
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-500">
                        {hoveredTabIdx !== null
                          ? "Previewing Course Tab"
                          : "Selected Course Tab"}
                      </div>
                      <div className="font-heading font-extrabold text-xs sm:text-sm text-slate-950">
                        {LMS_COURSES[trackedIdx].title}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Selected Course Contents */
              <div className="flex-1 flex flex-col justify-between">
                {/* Course Header Banner */}
                <div className="p-6 sm:p-8 border-b-2 border-slate-900 bg-[#FAF8F5] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="nbs-slide-pill">
                        COURSE 0{(selectedTabIdx ?? 0) + 1} •{" "}
                        {selectedCourse.code}
                      </span>
                      {selectedCourse.status === "active" ? (
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-600">
                          {completedIds.length} OF{" "}
                          {selectedCourse.chapters.length} CHAPTERS COMPLETED
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-stone-200 text-slate-700 border border-stone-400 flex items-center space-x-1">
                          <Lock className="w-3 h-3" />
                          <span>UPCOMING MODULE</span>
                        </span>
                      )}
                    </div>

                    <h1 className="font-heading font-black text-2xl sm:text-3xl text-slate-950">
                      {selectedCourse.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {selectedCourse.subtitle}
                    </p>
                  </div>

                  {/* Quick Resume Action Box */}
                  {selectedCourse.status === "active" && resumeChapter && (
                    <div className="bg-white border-2 border-slate-900 p-4 shadow-[3px_3px_0px_0px_#111827] flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase text-[#E4002B]">
                          NEXT UP • CH {resumeChapter.number}
                        </div>
                        <div className="font-heading font-extrabold text-xs sm:text-sm text-slate-950 mt-0.5 max-w-[210px] truncate">
                          {lang === "tl"
                            ? resumeChapter.titleTl
                            : resumeChapter.title}
                        </div>
                      </div>
                      <Link
                        href={`/courses/${selectedCourse.slug}?chapter=${resumeIdx}`}
                        className="px-4 py-2.5 bg-[#E4002B] hover:bg-[#C10024] text-white font-heading font-bold text-xs uppercase border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center space-x-1.5 shrink-0 whitespace-nowrap"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>
                          {completedIds.length === 0
                            ? "Start Course"
                            : "Continue"}
                        </span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Chapters Grid */}
                <div className="p-6 sm:p-8 space-y-6 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-2.5">
                    <span className="font-heading font-extrabold text-xs uppercase tracking-wider text-slate-900 flex items-center space-x-1.5">
                      <BookOpen className="w-4 h-4 text-[#E4002B]" />
                      <span>
                        Course Chapters ({selectedCourse.chapters.length})
                      </span>
                    </span>
                    <div className="flex items-center space-x-3 text-xs font-mono text-slate-600">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-[#E4002B]" />
                        <span>~{selectedCourse.estimatedMinutes} mins</span>
                      </span>
                      <span>•</span>
                      <span>Passing Score: {selectedCourse.passingScore}%</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {selectedCourse.chapters.map((ch, idx) => {
                      const isDone = completedIds.includes(ch.id);
                      const isCurrent =
                        selectedCourse.status === "active" &&
                        idx === resumeIdx &&
                        !isDone;
                      const isLive = selectedCourse.status === "active";

                      return isLive ? (
                        <Link
                          key={ch.id}
                          href={`/courses/${selectedCourse.slug}?chapter=${idx}`}
                          className={`nbs-paper-card-hover p-4 flex flex-col justify-between ${
                            isCurrent
                              ? "border-[#E4002B] bg-[#FFF1F2]/30"
                              : ""
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span
                                className={`font-mono text-xs font-bold px-2 py-0.5 border ${
                                  isDone
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-600"
                                    : ch.isImplemented
                                    ? "bg-[#E4002B] text-white border-slate-900"
                                    : "bg-[#FAF8F5] text-slate-700 border-slate-900"
                                }`}
                              >
                                CH {ch.number}
                              </span>
                              {isDone ? (
                                <span className="text-xs font-bold text-emerald-700 flex items-center space-x-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Done</span>
                                </span>
                              ) : (
                                <span className="text-xs font-mono text-slate-500">
                                  {ch.durationMinutes} min
                                </span>
                              )}
                            </div>

                            <h3 className="font-heading font-extrabold text-sm text-slate-950 leading-snug">
                              {lang === "tl" ? ch.titleTl : ch.title}
                            </h3>
                            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                              {lang === "tl" ? ch.summaryTl : ch.summary}
                            </p>
                          </div>

                          <div className="pt-3 mt-4 border-t border-stone-200 flex items-center justify-between text-xs font-bold text-[#E4002B]">
                            <span>
                              {isDone
                                ? "Review Chapter"
                                : isCurrent
                                ? "Continue Chapter"
                                : "Open Chapter"}
                            </span>
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        </Link>
                      ) : (
                        <div
                          key={ch.id}
                          className="p-4 bg-[#FAF8F5] border-2 border-dashed border-stone-300 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 bg-white border border-stone-300 text-slate-700">
                                CH {ch.number}
                              </span>
                              <span className="text-[11px] font-mono text-slate-400">
                                {ch.slideRange}
                              </span>
                            </div>
                            <h3 className="font-heading font-extrabold text-sm text-slate-900 leading-snug">
                              {lang === "tl" ? ch.titleTl : ch.title}
                            </h3>
                            <p className="text-xs text-slate-500 line-clamp-2">
                              {lang === "tl" ? ch.summaryTl : ch.summary}
                            </p>
                          </div>
                          <div className="pt-3 mt-4 border-t border-stone-200 text-[11px] font-mono text-slate-400 flex items-center space-x-1">
                            <Lock className="w-3 h-3" />
                            <span>Scheduled Module</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quiz & E-Certificate */}
                {selectedCourse.status === "active" && (
                  <div className="p-6 border-t-2 border-slate-900 bg-[#FAF8F5] grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white border-2 border-slate-900 p-4 shadow-[3px_3px_0px_0px_#111827] flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase text-[#E4002B]">
                          STEP 2 • PRACTICAL QUIZ
                        </span>
                        <h3 className="font-heading font-extrabold text-sm text-slate-950 mt-0.5">
                          Interactive Cybersecurity Quiz
                        </h3>
                        <p className="text-xs text-slate-600">
                          Spot counter hazards, inspect phishing emails, and respond to cashier scenarios.
                        </p>
                      </div>
                      <Link
                        href="/quiz"
                        className="px-4 py-2 bg-[#E4002B] hover:bg-[#C10024] text-white font-heading font-bold text-xs uppercase border border-slate-950 shadow-[2px_2px_0px_0px_#111827] shrink-0 whitespace-nowrap flex items-center space-x-1.5"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Start Quiz</span>
                      </Link>
                    </div>

                    <div className="bg-white border-2 border-slate-900 p-4 shadow-[3px_3px_0px_0px_#111827] flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-600">
                          STEP 3 • CERTIFICATION
                        </span>
                        <h3 className="font-heading font-extrabold text-sm text-slate-950 mt-0.5">
                          Official NBS E-Certificate
                        </h3>
                        <p className="text-xs text-slate-600">
                          Download your verified PDF certificate with QR code after completing 8/8 chapters and scoring 80% or higher.
                        </p>
                      </div>
                      {certificateEligible ? (
                        <Link
                          href="/certificate"
                          className="px-4 py-2 bg-white hover:bg-stone-100 text-slate-950 font-heading font-bold text-xs uppercase border-2 border-slate-900 shadow-[2px_2px_0px_0px_#111827] shrink-0 whitespace-nowrap flex items-center space-x-1.5"
                        >
                          <Award className="w-4 h-4 text-[#E4002B]" />
                          <span>Certificate</span>
                        </Link>
                      ) : (
                        <Link
                          href="/quiz"
                          className="px-4 py-2 bg-stone-100 text-slate-700 font-heading font-bold text-xs uppercase border-2 border-slate-900 shrink-0 whitespace-nowrap"
                        >
                          {bestQuizScore > 0
                            ? `Quiz: ${bestQuizScore}%`
                            : "Quiz Required"}
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
