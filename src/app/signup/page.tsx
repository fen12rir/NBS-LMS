"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { setSessionUser } from "@/components/layout/lms-header";
import { StationeryHeaderPattern } from "@/components/brand/stationery-pattern";
import {
  User,
  Mail,
  Phone,
  Building2,
  Lock,
  ArrowLeft,
  UserPlus,
  CheckCircle2,
} from "lucide-react";

const NBS_BRANCHES = [
  { code: "2438", name: "NBS SM North Edsa", region: "NCR - North" },
  { code: "2445", name: "NBS Robinsons Ortigas", region: "NCR - East" },
  { code: "2447", name: "NBS Shangrila", region: "NCR - Central" },
  { code: "2448", name: "NBS SM Megamall", region: "NCR - Central" },
  { code: "2211", name: "NBS SM Clark", region: "Region III - Central Luzon" },
  { code: "2213", name: "NBS SM Pampanga", region: "Region III - Central Luzon" },
  { code: "2206", name: "NBS SM Baguio", region: "CAR - Cordillera" },
  { code: "2201", name: "NBS Abanao Baguio", region: "CAR - Cordillera" },
  { code: "2208", name: "NBS SM Hypermarket Laoag", region: "Region I - Ilocos" },
  { code: "2360", name: "NBS Robinsons Ilocos Norte", region: "Region I - Ilocos" },
  { code: "2204", name: "NBS Vigan", region: "Region I - Ilocos" },
  { code: "HQ01", name: "NBS Head Office (Quad Alpha)", region: "NCR - Mandaluyong" },
];

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    contactNo: "",
    branchCode: "2438",
    staffTrack: "branch_cashier",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim()) {
      setError("Please fill in your full name and email address.");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const selectedBranch =
      NBS_BRANCHES.find((b) => b.code === formData.branchCode) ||
      NBS_BRANCHES[0];

    setSessionUser({
      name: formData.fullName.trim(),
      email: formData.email.trim(),
      branchCode: selectedBranch.code,
      branchName: selectedBranch.name,
      role: "trainee",
    });

    setRegistered(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-between">
      <div className="bg-slate-950 text-stone-200 py-2 px-4 text-center text-xs font-mono">
        National Book Store • Training Academy LMS
      </div>

      <main className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-lg nbs-paper-card overflow-hidden">
          <StationeryHeaderPattern className="h-20 w-full bg-white border-b-2 border-slate-900" />

          <div className="p-6 sm:p-8 space-y-5">
            {/* Back to Landing Page Link */}
            <div>
              <Link
                href="/"
                className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-[#E4002B] transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                <span>Return to Landing Page</span>
              </Link>
            </div>

            {/* Header */}
            <div className="flex items-center space-x-3 pb-4 border-b border-stone-200">
              <div className="bg-[#E4002B] text-white px-2.5 py-1 font-heading font-black text-xl tracking-tighter border border-slate-950 shadow-[2px_2px_0px_0px_#111827]">
                NBS
              </div>
              <div>
                <h1 className="font-heading font-black text-lg text-slate-950">
                  Register Staff Account
                </h1>
                <p className="text-xs text-slate-500">
                  Enroll in the NBS Training &amp; Certification Portal
                </p>
              </div>
            </div>

            {registered ? (
              <div className="p-5 bg-emerald-50 border-2 border-emerald-700 space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h2 className="font-heading font-extrabold text-sm text-emerald-950">
                      Registration Successful
                    </h2>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      Welcome, <strong>{formData.fullName}</strong>! Your profile for branch{" "}
                      <strong>{formData.branchCode}</strong> is ready.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard")}
                    className="flex-1 py-2.5 px-4 bg-[#E4002B] hover:bg-[#C10024] text-white font-heading font-bold text-xs uppercase border border-slate-950 shadow-[2px_2px_0px_0px_#111827] cursor-pointer"
                  >
                    Proceed to Training Dashboard
                  </button>
                  <Link
                    href="/login"
                    className="py-2.5 px-4 bg-white text-slate-900 border-2 border-slate-900 font-heading font-bold text-xs uppercase"
                  >
                    Sign In Page
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {error && (
                  <div className="p-3 bg-[#FFF1F2] border-2 border-[#E4002B] text-xs font-semibold text-[#8B0000]">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="e.g. Maria Santos"
                      className="w-full pl-9 pr-3 py-2 text-xs border-2 border-slate-900 bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="maria.santos@nbs.com.ph"
                        className="w-full pl-9 pr-3 py-2 text-xs border-2 border-slate-900 bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="tel"
                        name="contactNo"
                        required
                        value={formData.contactNo}
                        onChange={handleChange}
                        placeholder="09171234567"
                        className="w-full pl-9 pr-3 py-2 text-xs border-2 border-slate-900 bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Assigned Branch / Office
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <select
                        name="branchCode"
                        value={formData.branchCode}
                        onChange={handleChange}
                        className="w-full pl-9 pr-3 py-2 text-xs border-2 border-slate-900 bg-white focus:outline-none font-medium"
                      >
                        {NBS_BRANCHES.map((b) => (
                          <option key={b.code} value={b.code}>
                            {b.code} - {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Workplace Role Track
                    </label>
                    <select
                      name="staffTrack"
                      value={formData.staffTrack}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-xs border-2 border-slate-900 bg-white focus:outline-none font-medium"
                    >
                      <option value="branch_cashier">Branch &amp; Cashier Staff</option>
                      <option value="hq_office">HQ &amp; General Office Staff</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        name="password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Min. 8 characters"
                        className="w-full pl-9 pr-3 py-2 text-xs border-2 border-slate-900 bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        name="confirmPassword"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Repeat password"
                        className="w-full pl-9 pr-3 py-2 text-xs border-2 border-slate-900 bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 mt-2 bg-[#E4002B] hover:bg-[#C10024] text-white font-heading font-bold text-xs uppercase border border-slate-950 shadow-[2px_2px_0px_0px_#111827] flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register Staff Account</span>
                </button>
              </form>
            )}

            {/* Sign In Link */}
            <div className="pt-3 border-t border-stone-200 text-center text-xs text-slate-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-[#E4002B] hover:underline"
              >
                Sign In Here
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-stone-300 py-3 text-center text-xs text-slate-500">
        National Book Store, Inc. • Employee Learning Management System
      </footer>
    </div>
  );
}
