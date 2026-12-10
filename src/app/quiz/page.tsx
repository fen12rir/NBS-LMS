"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LmsHeader } from "@/components/layout/lms-header";
import {
  getLmsProgress,
  QuizAttempt,
  recordQuizAttempt,
} from "@/lib/progress-store";
import {
  Mail,
  ChevronRight,
  ChevronLeft,
  Award,
  Flag,
  CheckCircle2,
  XCircle,
} from "lucide-react";

function RecentAttempts({ attempts }: { attempts: QuizAttempt[] }) {
  const recentAttempts = attempts.slice(-5).reverse();

  return (
    <section className="nbs-paper-card p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading font-black text-sm text-slate-950">
          Recent Attempts
        </h2>
        <span className="text-[10px] font-mono font-bold uppercase text-slate-500">
          {attempts.length} total
        </span>
      </div>
      {recentAttempts.length === 0 ? (
        <p className="text-xs text-slate-600">No quiz attempts recorded yet.</p>
      ) : (
        <ol className="divide-y divide-stone-300">
          {recentAttempts.map((attempt) => (
            <li
              key={attempt.attemptNumber}
              className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">
                  Attempt {attempt.attemptNumber}
                </div>
                <time
                  dateTime={attempt.timestamp}
                  className="text-[10px] text-slate-500"
                >
                  {new Date(attempt.timestamp).toLocaleString()}
                </time>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-900">
                  {attempt.score}%
                </span>
                <span
                  className={`px-1.5 py-0.5 border text-[9px] font-mono font-bold uppercase ${
                    attempt.passed
                      ? "border-emerald-700 bg-emerald-50 text-emerald-800"
                      : "border-[#E4002B] bg-[#FFF1F2] text-[#8B0000]"
                  }`}
                >
                  {attempt.passed ? "Passed" : "Failed"}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function InteractiveQuizPage() {
  const [step, setStep] = useState<number>(1);
  const [selectedFlags, setSelectedFlags] = useState<string[]>([]);
  const [emailChoice, setEmailChoice] = useState<"safe" | "phish" | null>(null);
  const [scenarioChoice, setScenarioChoice] = useState<string | null>(null);
  const [malwareSymptoms, setMalwareSymptoms] = useState<string[]>([]);
  const [actorChoice, setActorChoice] = useState<string | null>(null);
  const [countermeasureChoice, setCountermeasureChoice] = useState<string | null>(null);
  const [submittedSteps, setSubmittedSteps] = useState<number[]>([]);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [isCheckingProgress, setIsCheckingProgress] = useState(true);
  const [hasPreviousAttempt, setHasPreviousAttempt] = useState(false);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);

  useEffect(() => {
    const progress = getLmsProgress();
    const savedScores = progress.bestQuizScoreByCourse;
    setQuizAttempts(
      progress.quizAttemptsByCourse?.["cybersecurity-awareness"] || []
    );
    const hasAttempt = Object.prototype.hasOwnProperty.call(
      savedScores,
      "cybersecurity-awareness"
    );
    setHasPreviousAttempt(hasAttempt);
    if (hasAttempt) {
      setBestScore(savedScores["cybersecurity-awareness"]);
    }
    setIsCheckingProgress(false);
  }, []);

  const isSubmitted = submittedSteps.includes(step);
  const canSubmit =
    (step === 1 && selectedFlags.length === 3) ||
    (step === 2 && emailChoice !== null) ||
    (step === 3 && scenarioChoice !== null) ||
    (step === 4 && malwareSymptoms.length === 3) ||
    (step === 5 && actorChoice !== null && countermeasureChoice !== null);

  const submitAnswer = () => {
    if (canSubmit && !isSubmitted) {
      if (step === 5) {
        const points =
          selectedFlags.filter((id) =>
            ["loose-slot", "cvv-note", "phone-keypad"].includes(id)
          ).length +
          Number(emailChoice === "phish") +
          Number(scenarioChoice === "report") +
          malwareSymptoms.filter((id) =>
            ["sluggish", "crashes", "popups"].includes(id)
          ).length +
          Number(actorChoice === "cybercriminal") +
          Number(countermeasureChoice === "ddos");
        const percentage = points * 10;
        const progress = recordQuizAttempt(
          "cybersecurity-awareness",
          percentage
        );
        setQuizAttempts(
          progress.quizAttemptsByCourse?.["cybersecurity-awareness"] || []
        );
        setFinalScore(percentage);
        setBestScore(
          progress.bestQuizScoreByCourse["cybersecurity-awareness"] ?? percentage
        );
      }
      setSubmittedSteps((prev) => [...prev, step]);
    }
  };

  const toggleFlag = (id: string) => {
    setSelectedFlags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleMalwareSymptom = (id: string) => {
    setMalwareSymptoms((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const retakeQuiz = () => {
    setStep(1);
    setSelectedFlags([]);
    setEmailChoice(null);
    setScenarioChoice(null);
    setMalwareSymptoms([]);
    setActorChoice(null);
    setCountermeasureChoice(null);
    setSubmittedSteps([]);
    setFinalScore(null);
    setHasPreviousAttempt(false);
  };

  if (isCheckingProgress) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
        <LmsHeader />
        <main className="max-w-4xl w-full mx-auto px-4 sm:px-8 py-8">
          <div className="nbs-paper-card p-6 text-sm text-slate-600">
            Checking quiz history...
          </div>
        </main>
      </div>
    );
  }

  if (hasPreviousAttempt && bestScore !== null) {
    const passed = bestScore >= 80;
    const completedCount = getLmsProgress().completedChaptersByCourse[
      "cybersecurity-awareness"
    ]?.length ?? 0;
    const chaptersComplete = completedCount >= 8;

    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
        <LmsHeader />
        <main className="max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 space-y-5">
          <section className="nbs-paper-card p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-3">
              <span className="nbs-slide-pill">QUIZ COMPLETED</span>
              <div
                className={`mx-auto w-14 h-14 flex items-center justify-center border-2 ${
                  passed
                    ? "bg-emerald-50 border-emerald-700 text-emerald-700"
                    : "bg-[#FFF1F2] border-[#E4002B] text-[#E4002B]"
                }`}
              >
                {passed ? (
                  <CheckCircle2 className="w-8 h-8" />
                ) : (
                  <XCircle className="w-8 h-8" />
                )}
              </div>
              <h1 className="font-heading font-black text-2xl text-slate-950">
                {passed ? "Quiz Passed" : "Quiz Not Passed"}
              </h1>
              <p className="text-sm text-slate-600">
                {passed
                  ? "You’ve met the 80% passing score requirement."
                  : "You need a score of at least 80% to pass. Retake the quiz when you’re ready."}
              </p>
            </div>

            <div className="border-2 border-slate-900 bg-[#FAF8F5] p-5 text-center">
              <div className="font-mono text-xs font-bold uppercase text-slate-600">
                Your Highest Score
              </div>
              <div
                className={`font-heading font-black text-5xl mt-1 ${
                  passed ? "text-emerald-700" : "text-[#E4002B]"
                }`}
              >
                {bestScore}%
              </div>
              <div className="font-mono text-xs font-bold uppercase mt-2">
                {passed ? "PASSED" : "FAILED"} • PASSING SCORE 80%
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={retakeQuiz}
                className="px-5 py-3 text-xs font-heading font-bold bg-[#E4002B] hover:bg-[#C10024] text-white border border-slate-950 shadow-[2px_2px_0px_0px_#111827] cursor-pointer"
              >
                Retake the Quiz
              </button>
              {passed && chaptersComplete && (
                <Link
                  href="/certificate"
                  className="px-5 py-3 text-xs font-heading font-bold bg-emerald-700 hover:bg-emerald-800 text-white border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center justify-center space-x-1.5"
                >
                  <Award className="w-4 h-4" />
                  <span>View E-Certificate</span>
                </Link>
              )}
            </div>
          </section>
          <RecentAttempts attempts={quizAttempts} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <LmsHeader />

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 space-y-5">
        {/* Quiz Header */}
        <div className="nbs-paper-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="nbs-slide-pill">
              INTERACTIVE QUIZ • CHALLENGE {step} OF 5
            </span>
            <h1 className="font-heading font-black text-lg sm:text-xl text-slate-950 mt-1">
              {step === 1
                ? "Spot the POS Counter Risks"
                : step === 2
                ? "Inspect This Suspicious Email"
                : step === 3
                ? "Cashier Incident Response"
                : step === 4
                ? "Workstation Malware Symptom Check"
                : "Threat Actor & Countermeasure Match"}
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                disabled={num > 1 && !submittedSteps.includes(num - 1) && num > step}
                onClick={() => setStep(num)}
                className={`px-3 py-1.5 font-mono text-xs font-bold border border-slate-900 cursor-pointer transition-all ${
                  step === num
                    ? "bg-[#E4002B] text-white shadow-[2px_2px_0px_0px_#111827]"
                    : "bg-white text-slate-700 hover:bg-stone-100"
                }`}
              >
                0{num}
              </button>
            ))}
          </div>
        </div>

        {/* Challenge Card */}
        <div className="nbs-paper-card p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-950">
                  Select the 3 security problems on this cashier counter:
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Click exactly 3 items to flag them, then submit your answer.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: "loose-slot",
                    zone: "CARD READER",
                    title: "Card Reader Slot Feels Loose & Bulky",
                    desc: "The plastic frame around the card slot sticks out.",
                    isProblem: true,
                    explanation:
                      "Correct. A bulky or loose card slot is a sign of a physical card skimmer (Slide 12).",
                  },
                  {
                    id: "cvv-note",
                    zone: "COUNTER NOTE",
                    title: "Sticky Note with Customer Card & CVV",
                    desc: "A yellow note with a 16-digit card number and CVV.",
                    isProblem: true,
                    explanation:
                      "Correct. Writing down CVV or card numbers violates the PCI DSS Zero Storage Rule (Slide 10).",
                  },
                  {
                    id: "serial-match",
                    zone: "INVENTORY LOG",
                    title: "POS Serial Number Matches Logbook",
                    desc: "Terminal S/N 2438-A matches the store inventory list.",
                    isProblem: false,
                    explanation:
                      "This is safe. Checking serial numbers daily prevents device swaps.",
                  },
                  {
                    id: "phone-keypad",
                    zone: "NEAR PIN PAD",
                    title: "Personal Phone Next to PIN Keypad",
                    desc: "A smartphone is resting beside the payment terminal.",
                    isProblem: true,
                    explanation:
                      "Correct. Keep personal phones and cameras away from payment counters (Slides 10 & 34).",
                  },
                  {
                    id: "tamper-seal",
                    zone: "TERMINAL CHECK",
                    title: "Tamper Seal Is Intact",
                    desc: "The security seal is present and shows no signs of damage.",
                    isProblem: false,
                    explanation:
                      "This is a good sign. An intact tamper seal helps show the terminal has not been opened.",
                  },
                  {
                    id: "clean-counter",
                    zone: "CASHIER AREA",
                    title: "Counter Is Clear of Customer Card Data",
                    desc: "No payment card numbers or security codes are written down.",
                    isProblem: false,
                    explanation:
                      "This is safe. Payment card numbers and security codes should not be written down or retained.",
                  },
                ].map((item) => {
                  const picked = selectedFlags.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => toggleFlag(item.id)}
                      className={`p-4 text-left border-2 transition-all cursor-pointer flex flex-col justify-between ${
                        isSubmitted
                          ? item.isProblem
                            ? "bg-emerald-50 border-emerald-700"
                            : picked
                            ? "bg-[#FFF1F2] border-[#E4002B]"
                            : "bg-[#FAF8F5] border-slate-900"
                          : picked
                          ? "bg-stone-100 border-slate-950 shadow-[3px_3px_0px_0px_#111827]"
                          : "bg-[#FAF8F5] border-slate-900 hover:bg-white"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-slate-900 text-white">
                            {item.zone}
                          </span>
                          <span
                            className={`text-xs font-mono font-bold flex items-center space-x-1 ${
                              picked ? "text-[#E4002B]" : "text-slate-400"
                            }`}
                          >
                            <Flag className="w-3 h-3" />
                            <span>{picked ? "FLAGGED" : "SELECT"}</span>
                          </span>
                        </div>
                        <div className="font-heading font-extrabold text-sm text-slate-950 mt-2.5">
                          {item.title}
                        </div>
                        <p className="text-xs text-slate-600 mt-1">
                          {item.desc}
                        </p>
                      </div>

                      {isSubmitted && (item.isProblem || picked) && (
                        <div className="mt-3 pt-2 border-t border-red-200 text-xs font-medium text-slate-900">
                          {item.explanation}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-950">
                  Inspect this email: Is it Safe or a Phishing Scam?
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Check the sender address and whether the link uses HTTPS:// or HTTP:// (Slide 35).
                </p>
              </div>

              <div className="border-2 border-slate-900 bg-[#FAF8F5] p-5 space-y-3">
                <div className="flex items-center space-x-2 text-xs font-mono text-slate-600 pb-2 border-b border-stone-300">
                  <Mail className="w-4 h-4 text-[#E4002B]" />
                  <span>
                    From:{" "}
                    <strong className="text-slate-950">
                      IT Support &lt;admin@nbs-login-reset.ru&gt;
                    </strong>
                  </span>
                </div>
                <div className="font-heading font-extrabold text-sm text-slate-950">
                  Subject: URGENT: Reset Your Branch Password Today
                </div>
                <p className="text-xs sm:text-sm text-slate-700">
                  Your National Book Store account will be locked in 30 minutes. Click the link below and type your password now:
                </p>
                <div className="p-2.5 bg-white border border-slate-900 font-mono text-xs text-[#E4002B] font-bold">
                  http://nbs-login-reset.ru/verify-account
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => setEmailChoice("phish")}
                  className={`p-4 border-2 text-left cursor-pointer transition-all ${
                    isSubmitted
                      ? "bg-emerald-50 border-emerald-700 shadow-[3px_3px_0px_0px_#047857]"
                      : emailChoice === "phish"
                      ? "bg-stone-100 border-slate-950 shadow-[3px_3px_0px_0px_#111827]"
                      : "bg-white border-slate-900 hover:bg-[#FAF8F5]"
                  }`}
                >
                  <div className="font-heading font-extrabold text-sm text-slate-950 flex items-center space-x-2">
                    <Flag className="w-4 h-4 text-[#E4002B] shrink-0" />
                    <span>Report as Phishing Scam</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    It uses unencrypted HTTP:// and a fake sender domain.
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => setEmailChoice("safe")}
                  className={`p-4 border-2 text-left cursor-pointer transition-all ${
                    isSubmitted && emailChoice === "safe"
                      ? "bg-[#FFF1F2] border-[#E4002B] shadow-[3px_3px_0px_0px_#E4002B]"
                      : isSubmitted
                      ? "bg-[#FAF8F5] border-slate-900"
                      : emailChoice === "safe"
                      ? "bg-stone-100 border-slate-950 shadow-[3px_3px_0px_0px_#111827]"
                      : "bg-white border-slate-900 hover:bg-[#FAF8F5]"
                  }`}
                >
                  <div className="font-heading font-extrabold text-sm text-slate-950 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-slate-700 shrink-0" />
                    <span>Trust &amp; Open Link</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    Click the link and type my branch password.
                  </div>
                </button>
              </div>

              {isSubmitted && emailChoice && (
                <div
                  className={`p-4 border-2 text-xs sm:text-sm font-medium flex items-start space-x-2.5 ${
                    emailChoice === "phish"
                      ? "bg-emerald-50 border-emerald-700 text-emerald-950"
                      : "bg-[#FFF1F2] border-[#E4002B] text-slate-950"
                  }`}
                >
                  {emailChoice === "phish" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#E4002B] shrink-0 mt-0.5" />
                  )}
                  <span>
                    {emailChoice === "phish"
                      ? "Correct. Always verify HTTPS:// and never open links from unknown senders (Slide 35)."
                      : "Careful. That link uses http:// instead of https:// and comes from a fake .ru domain."}
                  </span>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-950">
                  Scenario C: You find an unknown USB drive plugged into the POS register, and the screen starts lagging.
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Following the <strong>Golden Rule: Hands Off (Slides 15 &amp; 17)</strong>, what is the right action?
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: "restart",
                    label: "Restart or power-cycle the POS register right away",
                    correct: false,
                    note: "Incorrect (Slide 17): DO NOT restart or power-cycle the register yourself.",
                  },
                  {
                    id: "unplug",
                    label: "Unplug the network and payment cables behind the register",
                    correct: false,
                    note: "Incorrect (Slide 17): DO NOT unplug network or payment cables.",
                  },
                  {
                    id: "report",
                    label: "Hand the USB to your Branch Manager and report to IT",
                    correct: true,
                    note: "Correct (Slides 15 & 17): Keep hands off register cables and power, never plug the USB into another device, and report immediately to your Branch Manager.",
                  },
                ].map((opt) => {
                  const picked = scenarioChoice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => setScenarioChoice(opt.id)}
                      className={`w-full p-4 border-2 text-left cursor-pointer transition-all ${
                        isSubmitted
                          ? opt.correct
                            ? "bg-emerald-50 border-emerald-700"
                            : picked
                            ? "bg-[#FFF1F2] border-[#E4002B]"
                            : "bg-[#FAF8F5] border-slate-900"
                          : picked
                          ? opt.correct
                            ? "bg-stone-100 border-slate-950"
                            : "bg-stone-100 border-slate-950"
                          : "bg-[#FAF8F5] border-slate-900 hover:bg-white"
                      }`}
                    >
                      <div className="font-heading font-extrabold text-sm text-slate-950">
                        {opt.label}
                      </div>
                      {isSubmitted && (
                        <div className="text-xs text-slate-800 mt-2 pt-2 border-t border-stone-300 font-medium">
                          {opt.note}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-950">
                  A workstation is behaving unusually. Select the 3 malware warning signs:
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Use the warning signs from Slides 37–38.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: "sluggish",
                    title: "Sluggish System Performance",
                    desc: "There is noticeable lag when launching apps or doing routine tasks.",
                    correct: true,
                  },
                  {
                    id: "crashes",
                    title: "Frequent Unexpected Crashes",
                    desc: "The system crashes or displays blue screen errors without warning.",
                    correct: true,
                  },
                  {
                    id: "popups",
                    title: "Unusual Pop-Ups or Ads",
                    desc: "Misleading offers and suspicious links appear unexpectedly.",
                    correct: true,
                  },
                  {
                    id: "updated",
                    title: "Security Software Is Up to Date",
                    desc: "The antivirus is active and recent updates were installed.",
                    correct: false,
                  },

                  {
                    id: "power",
                    title: "Power Supply Issues",
                    desc: "The system shuts down unexpectedly or has trouble staying on or turning on.",
                    correct: false,
                  },
                  
                  {
                    id: "scheduled-maintenance",
                    title: "Routine Maintenance Notification",
                    desc: "A scheduled update reminder appears from the approved IT tool.",
                    correct: false,
                  },
                ].map((item) => {
                  const picked = malwareSymptoms.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => toggleMalwareSymptom(item.id)}
                      className={`p-4 text-left border-2 transition-all cursor-pointer ${
                        isSubmitted
                          ? item.correct
                            ? "bg-emerald-50 border-emerald-700"
                            : picked
                            ? "bg-[#FFF1F2] border-[#E4002B]"
                            : "bg-[#FAF8F5] border-slate-900"
                          : picked
                          ? "bg-stone-100 border-slate-950 shadow-[3px_3px_0px_0px_#111827]"
                          : "bg-[#FAF8F5] border-slate-900 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-heading font-extrabold text-sm text-slate-950">
                          {item.title}
                        </div>
                        <span className="font-mono text-[10px] font-bold text-slate-500">
                          {picked ? "SELECTED" : "SELECT"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
                      {isSubmitted && (item.correct || picked) && (
                        <div className="mt-3 pt-2 border-t border-stone-300 text-xs font-medium">
                          {item.correct
                            ? "Correct malware warning sign (Slides 37–38)."
                            : "Incorrect. This is not one of the malware warning signs listed in Slides 37–38."}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading font-extrabold text-base sm:text-lg text-slate-950">
                  Match each threat and risk to the correct description or countermeasure.
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Complete both matches using Chapters 6 and 7, Slides 24–32.
                </p>
              </div>

              <div className="space-y-3">
                <div className="font-mono text-[10px] font-bold uppercase text-slate-600">
                  Match 1 • Threat Actor
                </div>
                <p className="text-xs text-slate-600">
                  Match the description that best describes a cybercriminal group.
                </p>
                {[
                  {
                    id: "cybercriminal",
                    label: "Organized group seeking profit through ransomware and phishing",
                    correct: true,
                    note: "Correct (Slide 24). Organized cybercriminals operate like businesses and are driven by financial gain.",
                  },
                  {
                    id: "nation-state",
                    label: "Highly trained government-linked group seeking secrets or political advantage",
                    correct: false,
                    note: "That description matches a nation-state actor (Slide 25), not a profit-focused cybercriminal group.",
                  },
                  {
                    id: "insider",
                    label: "Current or former employee who misuses legitimate access",
                    correct: false,
                    note: "That description matches an insider threat (Slide 27), not a cybercriminal group.",
                  },
                ].map((opt) => {
                  const picked = actorChoice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => setActorChoice(opt.id)}
                      className={`w-full p-3 border-2 text-left cursor-pointer transition-all ${
                        isSubmitted
                          ? opt.correct
                            ? "bg-emerald-50 border-emerald-700"
                            : picked
                            ? "bg-[#FFF1F2] border-[#E4002B]"
                            : "bg-[#FAF8F5] border-slate-900"
                          : picked
                          ? "bg-stone-100 border-slate-950"
                          : "bg-[#FAF8F5] border-slate-900 hover:bg-white"
                      }`}
                    >
                      <div className="font-heading font-extrabold text-sm text-slate-950">
                        {opt.label}
                      </div>
                      {isSubmitted && (
                        <div className="text-xs text-slate-800 mt-2 pt-2 border-t border-stone-300">
                          {opt.note}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                <div className="font-mono text-[10px] font-bold uppercase text-slate-600">
                  Match 2 • Attack & Countermeasure
                </div>
                <p className="text-xs text-slate-600">
                  Match the DDoS attack to its defense.
                </p>
                {[
                  {
                    id: "ddos",
                    label: "DDoS attack : traffic filtering, machine learning tools, and load balancers",
                    correct: true,
                    note: "Correct (Slide 30). These controls help defend against traffic that overwhelms a service.",
                  },
                  {
                    id: "ransomware",
                    label: "Ransomware : regular offsite backups and system patching",
                    correct: false,
                    note: "This is a real countermeasure pairing (Slide 32), but it does not match the DDoS scenario requested.",
                  },
                  {
                    id: "cryptojacking",
                    label: "Cryptojacking : paying a ransom to recover encrypted files",
                    correct: false,
                    note: "Incorrect. Cryptojacking secretly mines cryptocurrency using device resources (Slide 31); ransom payment is not a defense.",
                  },
                ].map((opt) => {
                  const picked = countermeasureChoice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => setCountermeasureChoice(opt.id)}
                      className={`w-full p-3 border-2 text-left cursor-pointer transition-all ${
                        isSubmitted
                          ? opt.correct
                            ? "bg-emerald-50 border-emerald-700"
                            : picked
                            ? "bg-[#FFF1F2] border-[#E4002B]"
                            : "bg-[#FAF8F5] border-slate-900"
                          : picked
                          ? "bg-stone-100 border-slate-950"
                          : "bg-[#FAF8F5] border-slate-900 hover:bg-white"
                      }`}
                    >
                      <div className="font-heading font-extrabold text-sm text-slate-950">
                        {opt.label}
                      </div>
                      {isSubmitted && (
                        <div className="text-xs text-slate-800 mt-2 pt-2 border-t border-stone-300">
                          {opt.note}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && isSubmitted && finalScore !== null && (
            <div
              className={`p-5 border-2 ${
                finalScore >= 80
                  ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                  : "border-amber-700 bg-amber-50 text-amber-950"
              }`}
            >
              <div className="font-mono text-xs font-bold uppercase">
                Final Quiz Score
              </div>
              <div
                className={`font-heading font-black text-3xl mt-1 ${
                  finalScore < 80 ? "text-[#E4002B]" : ""
                }`}
              >
                {finalScore}%
              </div>
              <p className="text-sm mt-1">
                You earned {finalScore / 10} of 10 points.
                {bestScore !== null && (
                  <> Your highest score is {bestScore}%.</>
                )}
              </p>
              {finalScore < 80 && (
                <p className="text-sm font-bold mt-2">
                  Score at least 80% to unlock the certificate.
                </p>
              )}
            </div>
          )}

          {/* Quiz Navigation */}
          <div className="pt-4 border-t-2 border-slate-900 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-4 py-2 text-xs font-heading font-bold border border-slate-900 bg-white disabled:opacity-40 flex items-center space-x-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {!isSubmitted ? (
              <button
                type="button"
                onClick={submitAnswer}
                disabled={!canSubmit}
                className="px-5 py-2.5 text-xs font-heading font-bold bg-[#E4002B] hover:bg-[#C10024] text-white border border-slate-950 shadow-[2px_2px_0px_0px_#111827] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Submit Answer
              </button>
            ) : step < 5 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(5, s + 1))}
                className="px-5 py-2.5 text-xs font-heading font-bold bg-[#E4002B] hover:bg-[#C10024] text-white border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center space-x-1.5 cursor-pointer"
              >
                <span>Next Challenge</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={retakeQuiz}
                  className="px-4 py-2.5 text-xs font-heading font-bold border border-slate-900 bg-white hover:bg-stone-100 cursor-pointer"
                >
                  Retake Quiz
                </button>
                {bestScore !== null && bestScore >= 80 ? (
                  <Link
                    href="/certificate"
                    className="px-5 py-2.5 text-xs font-heading font-bold bg-emerald-700 text-white border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center space-x-1.5"
                  >
                    <Award className="w-4 h-4" />
                    <span>View E-Certificate</span>
                  </Link>
                ) : (
                  <span className="text-xs font-heading font-bold text-slate-600">
                    Certificate requires 80%
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
