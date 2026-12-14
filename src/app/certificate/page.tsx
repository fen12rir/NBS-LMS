"use client";

import React, { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import Link from "next/link";
import {
  Award,
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  Lock,
  X,
  XCircle,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { StationeryHeaderPattern } from "@/components/brand/stationery-pattern";
import {
  getSessionUser,
  LmsHeader,
  LmsSessionUser,
} from "@/components/layout/lms-header";
import { LMS_COURSES, LmsCourse } from "@/data/courses";
import {
  getLmsProgress,
  getCourseCertificateId,
  isCourseCertificateEligible,
  LmsUserProgress,
} from "@/lib/progress-store";

interface EarnedCertificate {
  course: LmsCourse;
  certificateId: string;
  completionDate?: string;
}

function formatCompletionDate(dateKey?: string) {
  if (!dateKey) return "Date not recorded";
  const date = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Date not recorded";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function CertificateArtwork({
  certificate,
  user,
  verificationOrigin,
  compact = false,
}: {
  certificate: EarnedCertificate;
  user: LmsSessionUser;
  verificationOrigin: string;
  compact?: boolean;
}) {
  const completionDate = formatCompletionDate(certificate.completionDate);

  return (
    <div
      className={`bg-white border-4 border-[#E4002B] shadow-[4px_4px_0px_0px_#111827] ${
        compact ? "p-1.5" : "p-2"
      }`}
    >
      <div className="border-2 border-slate-900 bg-white overflow-hidden">
        <StationeryHeaderPattern
          className={`w-full ${compact ? "h-12" : "h-20 sm:h-24"}`}
        />
        <div
          className={`text-center ${
            compact
              ? "px-3 py-3 space-y-2"
              : "px-5 sm:px-10 py-5 space-y-4"
          }`}
        >
          <div>
            <div className="font-mono uppercase tracking-widest text-slate-500 text-[8px] sm:text-[10px]">
              NATIONAL BOOK STORE • TRAINING ACADEMY
            </div>
            <h2
              className={`font-heading font-black text-slate-950 mt-1 ${
                compact ? "text-lg sm:text-xl" : "text-2xl sm:text-4xl"
              }`}
            >
              CERTIFICATE OF COMPLETION
            </h2>
          </div>

          <p className="text-[9px] sm:text-xs text-slate-600">
            This certifies that
          </p>

          <div>
            <div
              className={`font-heading font-black text-[#8B0000] border-b-2 border-slate-900 inline-block px-4 sm:px-8 pb-1 uppercase ${
                compact ? "text-lg sm:text-2xl" : "text-2xl sm:text-4xl"
              }`}
            >
              {user.name}
            </div>
            <div className="text-[8px] sm:text-[10px] font-mono text-slate-500 mt-1">
              Branch {user.branchCode} • {user.branchName}
            </div>
          </div>

          <div
            className={`mx-auto bg-[#FAF8F5] border-2 border-slate-900 shadow-[2px_2px_0px_0px_#E4002B] ${
              compact ? "max-w-md p-2" : "max-w-lg p-4"
            }`}
          >
            <div className="text-[8px] sm:text-[9px] font-mono uppercase text-slate-500">
              HAS COMPLETED THE COURSE
            </div>
            <div
              className={`font-heading font-black text-slate-950 mt-0.5 ${
                compact ? "text-xs sm:text-sm" : "text-base sm:text-xl"
              }`}
            >
              {certificate.course.title.toUpperCase()}
            </div>
            <div className="text-[8px] sm:text-[10px] text-slate-600 mt-0.5">
              {certificate.course.subtitle}
            </div>
          </div>

          <div
            className={`mx-auto flex items-center justify-between gap-2 text-left border-t border-stone-300 ${
              compact
                ? "pt-2 max-w-md"
                : "pt-4 max-w-xl flex-col sm:flex-row"
            }`}
          >
            <div className="space-y-1 text-[8px] sm:text-[10px] font-mono">
              <div>
                <span className="text-slate-400">CERTIFICATE ID:</span>{" "}
                <strong className="text-slate-900">
                  {certificate.certificateId}
                </strong>
              </div>
              <div>
                <span className="text-slate-400">DATE COMPLETED:</span>{" "}
                <strong className="text-slate-900">{completionDate}</strong>
              </div>
            </div>
            <div
              className={`bg-[#FAF8F5] border border-slate-900 shrink-0 ${
                compact ? "p-1" : "p-2"
              }`}
            >
              <QRCodeSVG
                value={`${verificationOrigin}/verify/${encodeURIComponent(
                  certificate.certificateId
                )}`}
                size={compact ? 36 : 64}
                level="M"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CertificatePage() {
  const [user, setUser] = useState<LmsSessionUser | null>(null);
  const [certificates, setCertificates] = useState<EarnedCertificate[]>([]);
  const [selectedCertificate, setSelectedCertificate] =
    useState<EarnedCertificate | null>(null);
  const [isCheckingCertificates, setIsCheckingCertificates] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState<LmsUserProgress | null>(null);
  const [verificationOrigin, setVerificationOrigin] = useState("");
  const certificateRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const currentUser = getSessionUser();
    const progress = getLmsProgress();
    setVerificationOrigin(window.location.origin);
    const earnedCertificates = LMS_COURSES.filter(
      (course) =>
        course.status === "active" &&
        isCourseCertificateEligible(progress, course)
    ).map((course) => ({
      course,
      certificateId: getCourseCertificateId(course, currentUser.branchCode),
      completionDate: progress.certificateEarnedDateByCourse?.[course.slug],
    }));

    setUser(currentUser);
    setProgress(progress);
    setCertificates(earnedCertificates);
    setIsCheckingCertificates(false);
  }, []);

  const earnedCourseSlugs = new Set(
    certificates.map((certificate) => certificate.course.slug)
  );
  const upcomingCourses = LMS_COURSES.filter(
    (course) => !earnedCourseSlugs.has(course.slug)
  );

  const handleDownloadPdf = async (certificate: EarnedCertificate) => {
    const certificateElement = certificateRefs.current[certificate.course.slug];
    if (!certificateElement) return;

    setIsDownloading(true);
    try {
      const canvas = await html2canvas(certificateElement, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = canvas.width / canvas.height;
      const imgWidth = Math.min(pageWidth - 16, (pageHeight - 16) * ratio);
      const imgHeight = imgWidth / ratio;
      const x = (pageWidth - imgWidth) / 2;
      const y = (pageHeight - imgHeight) / 2;
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", x, y, imgWidth, imgHeight);
      const filename = certificate.course.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      pdf.save(`NBS-${filename}-Certificate-${user?.branchCode ?? "learner"}.pdf`);
    } finally {
      setIsDownloading(false);
    }
  };

  if (isCheckingCertificates || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
        <LmsHeader />
        <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
          <div className="nbs-paper-card p-6 text-sm text-slate-600">
            Checking earned certificates...
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <LmsHeader />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
        <header className="nbs-paper-card p-5 sm:p-6">
          <span className="nbs-slide-pill">LEARNER ACHIEVEMENTS</span>
          <h1 className="font-heading font-black text-xl sm:text-2xl text-slate-950 mt-1">
            E-Certificate Gallery
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            View and download certificates you’ve earned by completing your
            training courses.
          </p>
        </header>

        {certificates.length === 0 ? (
          <section className="nbs-paper-card p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto w-14 h-14 border-2 border-slate-900 bg-white flex items-center justify-center">
              <Award className="w-7 h-7 text-[#E4002B]" />
            </div>
            <div>
              <h2 className="font-heading font-black text-lg text-slate-950">
                No certificates earned yet
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Pass an eligible course quiz to add its certificate to your
                gallery.
              </p>
            </div>
            <Link
              href="/quiz"
              className="inline-flex px-4 py-2.5 bg-[#E4002B] hover:bg-[#C10024] text-white font-heading font-bold text-xs uppercase border border-slate-950 shadow-[2px_2px_0px_0px_#111827]"
            >
              Go to Quiz
            </Link>
          </section>
        ) : (
          <section className="space-y-4">
            <h2 className="font-heading font-black text-lg text-slate-950">
              Earned Certificates
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {certificates.map((certificate) => (
                <article
                  key={certificate.course.slug}
                  className="nbs-paper-card p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-heading font-black text-base sm:text-lg text-slate-950">
                        {certificate.course.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1">
                        <CalendarDays className="w-3.5 h-3.5 text-[#E4002B]" />
                        <span>
                          Completed{" "}
                          {formatCompletionDate(certificate.completionDate)}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 flex items-center gap-1 px-2 py-1 bg-emerald-50 border border-emerald-700 text-emerald-800 text-[10px] font-mono font-bold uppercase">
                      <Award className="w-3 h-3" />
                      Earned
                    </span>
                  </div>

                  <button
                    type="button"
                    ref={(element) => {
                      certificateRefs.current[certificate.course.slug] =
                        element;
                    }}
                    className="w-full p-0 border-0 bg-transparent text-left cursor-pointer"
                    onClick={() => setSelectedCertificate(certificate)}
                    aria-label={`View ${certificate.course.title} certificate`}
                  >
                    <CertificateArtwork
                      certificate={certificate}
                      user={user}
                      verificationOrigin={verificationOrigin}
                      compact
                    />
                  </button>

                  <div className="flex flex-wrap gap-2 border-t border-stone-300 pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedCertificate(certificate)}
                      className="px-4 py-2 text-xs font-heading font-bold border border-slate-900 bg-white hover:bg-stone-100 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      View Certificate
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(certificate)}
                      disabled={isDownloading}
                      className="px-4 py-2 text-xs font-heading font-bold bg-[#E4002B] hover:bg-[#C10024] disabled:opacity-60 text-white border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      {isDownloading ? "Generating PDF..." : "Download PDF"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {upcomingCourses.length > 0 && (
          <section className="space-y-4">
            <div>
              <span className="nbs-slide-pill">YOUR NEXT ACHIEVEMENTS</span>
              <h2 className="font-heading font-black text-lg text-slate-950 mt-1">
                Certificates You Can Earn
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                These certificates will appear in your earned gallery when you
                complete the required course.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingCourses.map((course) => {
                const isAvailable = course.status === "active";
                const implementedChapterIds = course.chapters
                  .filter((chapter) => chapter.isImplemented)
                  .map((chapter) => chapter.id);
                const completedCount = progress
                  ? implementedChapterIds.filter((id) =>
                      (progress.completedChaptersByCourse[course.slug] || []).includes(
                        id
                      )
                    ).length
                  : 0;
                const quizScore =
                  progress?.bestQuizScoreByCourse[course.slug] ?? 0;
                const chaptersComplete =
                  implementedChapterIds.length > 0 &&
                  completedCount >= implementedChapterIds.length;
                const quizPassed = quizScore >= course.passingScore;
                return (
                  <article
                    key={course.slug}
                    className="nbs-paper-card p-4 space-y-4"
                  >
                    <div className="min-h-40 border-2 border-dashed border-stone-400 bg-white p-5 flex flex-col items-center justify-center text-center">
                      <div className="text-[9px] font-mono uppercase tracking-widest text-slate-400">
                        National Book Store • Training Academy
                      </div>
                      <Award className="w-8 h-8 text-stone-300 my-2" />
                      <div className="font-heading font-black text-xs text-slate-500">
                        CERTIFICATE OF COMPLETION
                      </div>
                      <div className="font-heading font-bold text-sm text-slate-700 mt-1">
                        {course.title}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-slate-600">
                      <Lock className="w-3.5 h-3.5" />
                      <span>{isAvailable ? "Not yet earned" : "Coming soon"}</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {isAvailable
                        ? "Complete both requirements to unlock this certificate."
                        : "This course and its certificate will be available soon."}
                    </p>
                    {isAvailable && (
                      <div className="space-y-2 border-t border-stone-300 pt-3">
                        <div className="flex items-center gap-2 text-xs">
                          {chaptersComplete ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-[#E4002B] shrink-0" />
                          )}
                          <span className={chaptersComplete ? "text-emerald-800" : "text-slate-700"}>
                            Chapters: {completedCount}/{implementedChapterIds.length} completed
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          {quizPassed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-[#E4002B] shrink-0" />
                          )}
                          <span className={quizPassed ? "text-emerald-800" : "text-slate-700"}>
                            Quiz score: {quizScore}% (required: {course.passingScore}%)
                          </span>
                        </div>
                      </div>
                    )}
                    {isAvailable && (
                      <Link
                        href="/quiz"
                        className="inline-flex px-3 py-2 text-xs font-heading font-bold border border-slate-900 bg-white hover:bg-stone-100"
                      >
                        Take Course Quiz
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {selectedCertificate && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/70 p-4 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-dialog-title"
        >
          <div className="bg-[#FAF8F5] border-2 border-slate-950 shadow-[6px_6px_0px_0px_#111827] w-full max-w-5xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="nbs-slide-pill">E-CERTIFICATE</span>
                <h2
                  id="certificate-dialog-title"
                  className="font-heading font-black text-lg sm:text-xl text-slate-950 mt-1"
                >
                  {selectedCertificate.course.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCertificate(null)}
                aria-label="Close certificate preview"
                className="p-2 border border-slate-900 bg-white hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <CertificateArtwork
              certificate={selectedCertificate}
              user={user}
              verificationOrigin={verificationOrigin}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleDownloadPdf(selectedCertificate)}
                disabled={isDownloading}
                className="px-4 py-2.5 bg-[#E4002B] hover:bg-[#C10024] disabled:opacity-60 text-white font-heading font-bold text-xs uppercase border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {isDownloading ? "Generating PDF..." : "Download PDF"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
