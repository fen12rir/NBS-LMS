"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  StationeryHeaderPattern,
  StationeryVerticalStrip,
} from "@/components/brand/stationery-pattern";
import { LMS_COURSES } from "@/data/courses";
import {
  ArrowRight,
  LogIn,
  Lock,
  Building2,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from "lucide-react";

export default function LandingPage() {
  const [activeCourseIdx, setActiveCourseIdx] = useState<number>(0);
  const [showWorkplaceDrawer, setShowWorkplaceDrawer] =
    useState<boolean>(false);
  const [selectedRoleTab, setSelectedRoleTab] = useState<"branch" | "hq">(
    "branch"
  );

  const currentCourse = LMS_COURSES[activeCourseIdx];
  const isCurrentLive = currentCourse.status === "active";

  const handlePrevCourse = () => {
    setActiveCourseIdx((prev) =>
      prev === 0 ? LMS_COURSES.length - 1 : prev - 1
    );
  };

  const handleNextCourse = () => {
    setActiveCourseIdx((prev) =>
      prev === LMS_COURSES.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-white border-b-2 border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center space-x-3">
            <div className="bg-[#E4002B] text-white px-2.5 py-1 font-heading font-black text-lg tracking-tighter border border-slate-950 shadow-[2px_2px_0px_0px_#111827]">
              NBS
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-heading font-extrabold text-slate-950 text-sm sm:text-base tracking-tight">
                Academy Library
              </span>
              <span className="hidden sm:inline-block text-xs font-mono px-2 py-0.5 bg-[#FAF8F5] border border-stone-300 text-slate-600">
                STAFF HANDBOOK &amp; LMS
              </span>
            </div>
          </Link>

          <div className="flex items-center space-x-2.5">
            <Link
              href="/signup"
              className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-heading font-bold border-2 border-slate-900 bg-[#FAF8F5] hover:bg-stone-200/70 text-slate-900 items-center space-x-1.5 transition-all"
            >
              <span>Register</span>
            </Link>
            <Link
              href="/login"
              className="px-3.5 py-1.5 text-xs font-heading font-bold border-2 border-slate-900 bg-white hover:bg-stone-100 text-slate-900 flex items-center space-x-1.5 transition-all"
            >
              <LogIn className="w-3.5 h-3.5 text-[#E4002B]" />
              <span>Sign In</span>
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-1.5 text-xs font-heading font-bold bg-[#E4002B] hover:bg-[#C10024] text-white border-2 border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center space-x-1.5 transition-all"
            >
              <span>Open My Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Publication Masthead */}
      <section className="bg-white border-b-2 border-slate-900">
        <StationeryHeaderPattern className="h-20 sm:h-24 w-full" />

        <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-6 pb-10 text-center space-y-5">
          <div className="inline-flex items-center space-x-2 border border-slate-900 bg-[#FAF8F5] px-3 py-1 text-xs font-mono font-bold">
            <span className="w-2 h-2 bg-[#E4002B] inline-block" />
            <span>NATIONAL BOOK STORE • STAFF LEARNING EDITION</span>
          </div>

          <h1 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl text-slate-950 tracking-tight leading-none">
            The NBS Staff Learning <br className="hidden sm:inline" />
            &amp; Certification Library
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Bite-sized video chapters, plain Taglish and English field guides, and interactive workplace challenges built for every National Book Store branch and head-office team.
          </p>

          {/* Editorial Index Strip */}
          <div className="pt-2 max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 border-2 border-slate-900 bg-[#FAF8F5] shadow-[4px_4px_0px_0px_#111827] divide-y sm:divide-y-0 sm:divide-x divide-slate-900 text-left">
            <div className="p-3.5">
              <div className="text-[10px] font-mono uppercase text-slate-500">
                Selected Volume
              </div>
              <div className="font-heading font-black text-sm text-slate-950 mt-0.5 truncate">
                Vol 0{activeCourseIdx + 1}: {currentCourse.code}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[10px] font-mono uppercase text-slate-500">
                Format
              </div>
              <div className="font-heading font-black text-sm text-slate-950 mt-0.5">
                Video + Taglish Guide
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[10px] font-mono uppercase text-slate-500">
                Assessment
              </div>
              <div className="font-heading font-black text-sm text-[#E4002B] mt-0.5">
                Interactive Scenarios
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[10px] font-mono uppercase text-slate-500">
                Credential
              </div>
              <div className="font-heading font-black text-sm text-slate-950 mt-0.5">
                QR E-Certificate
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Course Handbook Carousel */}
      <section className="py-12 sm:py-16 border-b-2 border-slate-900 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
          {/* Carousel Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="nbs-slide-pill">
                FEATURED COURSE HANDBOOK • VOLUME 0{activeCourseIdx + 1} OF 0
                {LMS_COURSES.length}
              </span>
              {isCurrentLive ? (
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-600 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>OPEN FOR TRAINING</span>
                </span>
              ) : (
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 bg-stone-200 text-slate-700 border border-stone-400 flex items-center space-x-1">
                  <Lock className="w-3 h-3" />
                  <span>UPCOMING MODULE</span>
                </span>
              )}
            </div>

            {/* Volume Indicator Pills */}
            <div className="inline-flex border-2 border-slate-900 bg-white self-start sm:self-auto">
              {LMS_COURSES.map((course, idx) => {
                const selected = idx === activeCourseIdx;
                return (
                  <button
                    key={course.slug}
                    type="button"
                    onClick={() => setActiveCourseIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-mono font-bold border-r last:border-r-0 border-slate-900 cursor-pointer transition-colors ${
                      selected
                        ? "bg-[#E4002B] text-white"
                        : "bg-white text-slate-700 hover:bg-stone-100"
                    }`}
                  >
                    VOL 0{idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Carousel Stage */}
          <div className="relative flex items-center gap-2 sm:gap-4">
            {/* Left Arrow Controller */}
            <button
              type="button"
              onClick={handlePrevCourse}
              aria-label="Previous Course"
              className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-white hover:bg-[#E4002B] text-slate-950 hover:text-white border-2 border-slate-900 shadow-[3px_3px_0px_0px_#111827] flex items-center justify-center cursor-pointer transition-all active:translate-y-0.5"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Sliding Viewport */}
            <div className="flex-1 min-w-0 nbs-paper-card overflow-hidden">
              <div
                className="flex items-start transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(-${activeCourseIdx * 100}%)`,
                }}
              >
                {LMS_COURSES.map((course, courseIdx) => {
                  const isLive = course.status === "active";
                  return (
                    <div
                      key={course.slug}
                      className="w-full shrink-0 bg-[#FAF8F5] flex flex-col"
                    >
                      {/* Course Title Banner */}
                      <div className="p-6 sm:p-8 border-b-2 border-slate-900 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs font-mono font-bold uppercase text-[#E4002B]">
                            COURSE 0{courseIdx + 1} • {course.code} •{" "}
                            {course.category}
                          </div>
                          <h2 className="font-heading font-black text-2xl sm:text-3xl text-slate-950">
                            {course.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-600">
                            {course.subtitle}
                          </p>
                        </div>

                        {isLive ? (
                          <Link
                            href="/dashboard"
                            className="px-5 py-2.5 bg-[#E4002B] hover:bg-[#C10024] text-white font-heading font-bold text-xs uppercase tracking-wider border-2 border-slate-950 shadow-[3px_3px_0px_0px_#111827] inline-flex items-center space-x-2 shrink-0 whitespace-nowrap self-start md:self-auto transition-all"
                          >
                            <span>Start Course</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        ) : (
                          <span className="px-4 py-2 bg-[#FAF8F5] text-slate-600 font-mono font-bold text-xs border-2 border-stone-300 inline-flex items-center space-x-1.5 shrink-0 whitespace-nowrap self-start md:self-auto">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Scheduled Rollout</span>
                          </span>
                        )}
                      </div>

                      {/* Chapters Grid */}
                      <div className="p-6 sm:p-8 bg-[#FAF8F5] space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-300 pb-2.5">
                          <span className="font-mono text-xs font-bold uppercase text-slate-800">
                            COURSE SYLLABUS ({course.chapters.length} CHAPTERS)
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            ~{course.estimatedMinutes} mins •{" "}
                            {course.totalSlides} Slides • Passing Score:{" "}
                            {course.passingScore}%
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {course.chapters.map((ch, idx) => (
                            <div
                              key={ch.id}
                              className="p-3.5 bg-white border border-stone-300 flex items-center justify-between gap-3 hover:border-slate-900 transition-colors"
                            >
                              <div className="flex items-center space-x-3 min-w-0">
                                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#FAF8F5] border border-slate-900 text-[#E4002B] shrink-0">
                                  {ch.number}
                                </span>
                                <div className="min-w-0">
                                  {isLive ? (
                                    <Link
                                      href={`/courses/${course.slug}?chapter=${idx}`}
                                      className="font-heading font-bold text-xs sm:text-sm text-slate-950 hover:text-[#E4002B] block truncate"
                                    >
                                      {ch.title}
                                    </Link>
                                  ) : (
                                    <div className="font-heading font-bold text-xs sm:text-sm text-slate-950 truncate">
                                      {ch.title}
                                    </div>
                                  )}
                                  <div className="text-[11px] text-slate-500 truncate">
                                    {ch.titleTl}
                                  </div>
                                </div>
                              </div>
                              <span className="text-[11px] font-mono text-slate-400 shrink-0">
                                {ch.slideRange}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Carousel Footer Bar */}
              <div className="border-t-2 border-slate-900 bg-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase bg-slate-900 text-white whitespace-nowrap shrink-0">
                    TAILORED FOR YOUR WORKPLACE
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    See how{" "}
                    <span className="text-[#E4002B]">
                      {currentCourse.title}
                    </span>{" "}
                    applies to Branch vs. Head Office staff
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowWorkplaceDrawer((prev) => !prev)}
                  className={`px-4 py-2 text-xs font-heading font-bold uppercase border-2 border-slate-900 flex items-center space-x-2 cursor-pointer transition-all shrink-0 whitespace-nowrap self-start md:self-auto ${
                    showWorkplaceDrawer
                      ? "bg-slate-950 text-white"
                      : "bg-[#FFF1F2] text-[#E4002B] hover:bg-[#E4002B] hover:text-white shadow-[2px_2px_0px_0px_#111827]"
                  }`}
                >
                  <span>
                    {showWorkplaceDrawer
                      ? "Hide Role Guide"
                      : "View Role Guide (Branch vs. HQ)"}
                  </span>
                  {showWorkplaceDrawer ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </button>
              </div>

              {/* Workplace Role Drawer */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  showWorkplaceDrawer
                    ? "grid-rows-[1fr] opacity-100 border-t-2 border-slate-900"
                    : "grid-rows-[0fr] opacity-0 border-t-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="bg-[#FAF8F5] p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-300">
                      <div>
                        <div className="text-[11px] font-mono font-bold uppercase text-[#E4002B]">
                          ROLE-SPECIFIC TAKEAWAYS • {currentCourse.code}
                        </div>
                        <h3 className="font-heading font-black text-lg sm:text-xl text-slate-950 mt-0.5">
                          {currentCourse.title}: What You Will Apply at Work
                        </h3>
                      </div>

                      {/* Branch vs HQ Switcher */}
                      <div className="inline-flex border-2 border-slate-900 bg-white shadow-[2px_2px_0px_0px_#111827] self-start">
                        <button
                          type="button"
                          onClick={() => setSelectedRoleTab("branch")}
                          className={`px-3.5 py-2 text-xs font-heading font-bold flex items-center space-x-1.5 cursor-pointer transition-colors ${
                            selectedRoleTab === "branch"
                              ? "bg-[#E4002B] text-white"
                              : "text-slate-800 hover:bg-stone-100"
                          }`}
                        >
                          <Building2 className="w-3.5 h-3.5" />
                          <span>Branch &amp; Cashier Staff</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedRoleTab("hq")}
                          className={`px-3.5 py-2 text-xs font-heading font-bold flex items-center space-x-1.5 cursor-pointer transition-colors ${
                            selectedRoleTab === "hq"
                              ? "bg-[#E4002B] text-white"
                              : "text-slate-800 hover:bg-stone-100"
                          }`}
                        >
                          <Briefcase className="w-3.5 h-3.5" />
                          <span>HQ &amp; Office Staff</span>
                        </button>
                      </div>
                    </div>

                    {/* Role Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(selectedRoleTab === "branch"
                        ? currentCourse.workplaceGuide.branch
                        : currentCourse.workplaceGuide.hq
                      ).map((card) => (
                        <div
                          key={card.title}
                          className="bg-white border-2 border-slate-900 p-5 shadow-[3px_3px_0px_0px_#111827] space-y-2 transition-all duration-300"
                        >
                          <div className="text-[11px] font-mono font-bold text-[#E4002B]">
                            {card.badge}
                          </div>
                          <h4 className="font-heading font-extrabold text-sm text-slate-950">
                            {card.title}
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {card.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Arrow Controller */}
            <button
              type="button"
              onClick={handleNextCourse}
              aria-label="Next Course"
              className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-white hover:bg-[#E4002B] text-slate-950 hover:text-white border-2 border-slate-900 shadow-[3px_3px_0px_0px_#111827] flex items-center justify-center cursor-pointer transition-all active:translate-y-0.5"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-12 sm:py-16 bg-white border-b-2 border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="nbs-paper-card overflow-hidden flex flex-col md:flex-row">
            {/* Stationery Strip */}
            <div className="md:w-32 lg:w-40 bg-white border-b-2 md:border-b-0 md:border-r-2 border-slate-900 shrink-0 flex items-center justify-center">
              <StationeryVerticalStrip className="w-24 md:w-full h-48 md:h-full" />
            </div>

            {/* About Content */}
            <div className="p-6 sm:p-10 flex-1 space-y-4 bg-[#FAF8F5]">
              <div className="space-y-1.5">
                <span className="nbs-slide-pill">ABOUT THE PLATFORM</span>
                <h2 className="font-heading font-black text-2xl sm:text-3xl text-slate-950 uppercase tracking-tight pt-1">
                  About NBS Academy Library
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
                Placeholder description: This section will introduce the mission and overview of the National Book Store Academy Library. You can replace this text later with your official program background, training goals, and message to store and head-office employees.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 bg-white border border-stone-300">
                  <div className="text-[10px] font-mono font-bold uppercase text-[#E4002B]">
                    PLACEHOLDER 01
                  </div>
                  <div className="font-heading font-extrabold text-xs text-slate-950 mt-0.5">
                    Program Overview
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Add details about your department or training initiative here.
                  </p>
                </div>

                <div className="p-3.5 bg-white border border-stone-300">
                  <div className="text-[10px] font-mono font-bold uppercase text-[#E4002B]">
                    PLACEHOLDER 02
                  </div>
                  <div className="font-heading font-extrabold text-xs text-slate-950 mt-0.5">
                    Who Should Attend
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Add target store branches, cashiers, and office teams here.
                  </p>
                </div>

                <div className="p-3.5 bg-white border border-stone-300">
                  <div className="text-[10px] font-mono font-bold uppercase text-[#E4002B]">
                    PLACEHOLDER 03
                  </div>
                  <div className="font-heading font-extrabold text-xs text-slate-950 mt-0.5">
                    Certification Standards
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Add compliance and e-certificate guidelines here.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Bookshelf */}
      <section className="py-12 sm:py-16 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-slate-900 pb-2 gap-2">
            <h2 className="font-heading font-black text-lg sm:text-xl text-slate-950 uppercase">
              NBS Academy Course Shelf
            </h2>
            <span className="text-xs font-mono text-slate-600">
              Preview of training modules available on this platform (Sign in required to access courses)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {LMS_COURSES.map((course, idx) => {
              const isLive = course.status === "active";
              return (
                <div
                  key={course.slug}
                  className={`p-5 flex flex-col justify-between ${
                    isLive
                      ? "nbs-paper-card"
                      : "bg-white/80 border-2 border-dashed border-stone-300"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 border bg-white border-slate-900 text-slate-900">
                        VOL 0{idx + 1} • {course.code}
                      </span>
                      {isLive ? (
                        <span className="text-[11px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 border border-emerald-600">
                          AVAILABLE
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-500 flex items-center space-x-1">
                          <Lock className="w-3 h-3" />
                          <span>UPCOMING</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-heading font-extrabold text-base text-slate-950">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {course.subtitle}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-stone-200 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-500">
                      ~{course.estimatedMinutes} mins • {course.chapters.length}{" "}
                      Chapters
                    </span>
                    <Link
                      href={`/login?redirect=/courses/${course.slug}`}
                      className="font-heading font-bold text-[#E4002B] hover:underline inline-flex items-center space-x-1 whitespace-nowrap"
                    >
                      <span>View Course</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t-2 border-slate-900 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600 gap-3">
          <div className="flex items-center space-x-2">
            <span className="bg-[#E4002B] text-white px-2 py-0.5 font-heading font-black text-xs">
              NBS
            </span>
            <span className="font-bold text-slate-900">
              National Book Store Academy Library
            </span>
          </div>
          <div className="font-mono text-[11px] text-slate-500">
            Employee Learning &amp; Certification System
          </div>
        </div>
      </footer>
    </div>
  );
}
