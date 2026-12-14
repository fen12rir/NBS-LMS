"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { StationeryHeaderPattern } from "@/components/brand/stationery-pattern";
import { getSessionUser, LmsHeader } from "@/components/layout/lms-header";
import {
  CertificateRecord,
  lookupCertificateRecord,
} from "@/lib/progress-store";

type VerificationStatus = "checking" | "verified" | "not-found" | "error";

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

export default function CertificateVerificationPage() {
  const { certificateId } = useParams<{ certificateId: string }>();
  const [record, setRecord] = useState<CertificateRecord | null>(null);
  const [status, setStatus] = useState<VerificationStatus>("checking");

  useEffect(() => {
    let isCurrent = true;
    setStatus("checking");
    setRecord(null);

    lookupCertificateRecord(certificateId, getSessionUser())
      .then((result) => {
        if (!isCurrent) return;
        setRecord(result);
        setStatus(result ? "verified" : "not-found");
      })
      .catch(() => {
        if (isCurrent) setStatus("error");
      });

    return () => {
      isCurrent = false;
    };
  }, [certificateId]);

  const statusLabel =
    status === "verified"
      ? "Verified"
      : status === "not-found"
      ? "Not Found"
      : status === "error"
      ? "Verification Unavailable"
      : "Checking";

  const statusClass =
    status === "verified"
      ? "border-emerald-700 bg-emerald-50 text-emerald-800"
      : status === "not-found"
      ? "border-[#E4002B] bg-[#FFF1F2] text-[#8B0000]"
      : "border-stone-400 bg-stone-100 text-slate-700";

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <LmsHeader />
      <main className="max-w-3xl w-full mx-auto px-4 sm:px-8 py-8">
        <section className="nbs-paper-card overflow-hidden">
          <StationeryHeaderPattern className="h-16 sm:h-24 w-full" />
          <div className="p-5 sm:p-8 space-y-6">
            <header className="text-center space-y-2">
              <div className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-slate-500">
                National Book Store • Training Academy
              </div>
              <h1 className="font-heading font-black text-xl sm:text-3xl text-slate-950">
                Certificate Verification
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                Official NBS certificate record
              </p>
            </header>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-y border-stone-300 py-4">
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">
                  Certificate ID
                </div>
                <div className="font-mono text-xs sm:text-sm font-bold text-slate-950 break-all">
                  {certificateId}
                </div>
              </div>
              <div
                role="status"
                className={`inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 border text-xs font-mono font-bold uppercase ${statusClass}`}
              >
                {status === "verified" ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : status === "not-found" ? (
                  <XCircle className="w-4 h-4" />
                ) : null}
                {statusLabel}
              </div>
            </div>

            {status === "error" && (
              <p className="text-sm text-[#8B0000]">
                We couldn’t verify this certificate right now. Please try again
                later.
              </p>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#FAF8F5] border border-stone-300 p-3">
                <dt className="font-mono text-[10px] uppercase text-slate-500">
                  Trainee Name
                </dt>
                <dd className="text-sm font-bold text-slate-950 mt-1">
                  {record?.traineeName || "—"}
                </dd>
              </div>
              <div className="bg-[#FAF8F5] border border-stone-300 p-3">
                <dt className="font-mono text-[10px] uppercase text-slate-500">
                  Assigned Branch
                </dt>
                <dd className="text-sm font-bold text-slate-950 mt-1">
                  {record
                    ? `${record.branchName} (${record.branchCode})`
                    : "—"}
                </dd>
              </div>
              <div className="bg-[#FAF8F5] border border-stone-300 p-3">
                <dt className="font-mono text-[10px] uppercase text-slate-500">
                  Course Title
                </dt>
                <dd className="text-sm font-bold text-slate-950 mt-1">
                  {record?.courseTitle || "—"}
                </dd>
              </div>
              <div className="bg-[#FAF8F5] border border-stone-300 p-3">
                <dt className="font-mono text-[10px] uppercase text-slate-500">
                  Completion Date
                </dt>
                <dd className="text-sm font-bold text-slate-950 mt-1">
                  {record
                    ? formatCompletionDate(record.completionDate)
                    : "—"}
                </dd>
              </div>
              <div className="bg-[#FAF8F5] border border-stone-300 p-3 sm:col-span-2">
                <dt className="font-mono text-[10px] uppercase text-slate-500">
                  Passing Score
                </dt>
                <dd className="text-sm font-bold text-slate-950 mt-1">
                  {record
                    ? `${record.quizScore}% (minimum ${record.passingScore}%)`
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </div>
  );
}
