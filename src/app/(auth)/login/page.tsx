
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ShieldCheck,
  House,
  KeyRound,
  AlertCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (loginError) {
        throw loginError;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F3F6F9] text-[#102D4C]">
      {/* BRAND HEADER */}
      <header className="relative z-10 w-full bg-[#102D4C] shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <Link
            href="/"
            aria-label="HomePlace254 homepage"
            className="inline-flex items-center rounded-lg bg-white px-2 py-1"
          >
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254 - Your Link to Your Next Home"
              width={260}
              height={146}
              priority
              className="h-auto w-[145px] object-contain sm:w-[175px]"
            />
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-white transition hover:text-[#D9A12E]"
          >
            Back to Home
          </Link>
        </div>

        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />
      </header>

      {/* LOGIN CONTENT */}
      <section className="mx-auto grid min-h-[calc(100vh-180px)] max-w-7xl items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-14">
        {/* BRAND INTRODUCTION */}
        <div className="hidden lg:block">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#087F8C]/20 bg-[#087F8C]/10 px-4 py-2 text-sm font-bold text-[#087F8C]">
              <ShieldCheck size={17} />
              Your trusted property connection
            </div>

            <h1 className="mt-7 text-5xl font-extrabold leading-tight tracking-tight text-[#102D4C] xl:text-6xl">
              Every Property.
              <span className="mt-2 block text-[#087F8C]">
                Every Possibility.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              Welcome to HomePlace254, your link to rentals, homes for sale,
              short stays, hospitality spaces and professional property
              services across Kenya.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#087F8C]/10">
                  <House size={22} className="text-[#087F8C]" />
                </div>

                <div>
                  <h2 className="font-bold text-[#102D4C]">
                    Discover property opportunities
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Explore property options and services in one connected
                    platform.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#299D55]/10">
                  <ShieldCheck size={22} className="text-[#299D55]" />
                </div>

                <div>
                  <h2 className="font-bold text-[#102D4C]">
                    A connected property ecosystem
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Connect with property owners and verified professionals.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 h-1.5 w-40 rounded-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />
          </div>
        </div>

        {/* LOGIN FORM */}
        <div className="mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-[#102D4C]/10">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />

            <div className="p-6 sm:p-9">
              {/* MOBILE BRANDING */}
              <div className="mb-7 text-center lg:hidden">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#087F8C]/10">
                  <House size={27} className="text-[#087F8C]" />
                </div>

                <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#087F8C]">
                  Your Link to Your Next Home
                </p>
              </div>

              <div className="mb-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#087F8C]">
                  Welcome Back
                </p>

                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102D4C]">
                  Sign in to your account
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Enter your account details to continue to your HomePlace254
                  workspace.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-[#102D4C]"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    disabled={loading}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3.5 text-sm text-[#102D4C] outline-none transition placeholder:text-slate-400 focus:border-[#087F8C] focus:bg-white focus:ring-4 focus:ring-[#087F8C]/10 disabled:opacity-60"
                  />
                </div>

                {/* PASSWORD */}
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold text-[#102D4C]"
                    >
                      Password
                    </label>

                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-[#087F8C] transition hover:text-[#D9A12E]"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <KeyRound
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      disabled={loading}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-[#102D4C] outline-none transition placeholder:text-slate-400 focus:border-[#087F8C] focus:bg-white focus:ring-4 focus:ring-[#087F8C]/10 disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#087F8C] px-5 py-4 text-sm font-bold text-white shadow-md shadow-[#087F8C]/20 transition hover:bg-[#066873] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#087F8C]/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Signing In..." : "Sign In to HomePlace254"}

                  {!loading && (
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </button>
              </form>

              {/* REGISTRATION */}
              <div className="mt-7 border-t border-slate-100 pt-6 text-center">
                <p className="text-sm text-slate-600">
                  Don't have an account?{" "}
                  <Link
                    href="/register"
                    className="font-bold text-[#087F8C] transition hover:text-[#D9A12E]"
                  >
                    Create an account
                  </Link>
                </p>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={15} className="text-[#299D55]" />
                Secure account authentication
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs leading-6 text-slate-500">
            By signing in, you continue to use HomePlace254 in accordance with
            our platform policies.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full bg-[#102D4C]">
        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-extrabold tracking-wide text-white">
              HomePlace254
            </p>

            <p className="mt-1 text-xs font-medium text-[#D9A12E]">
              YOUR LINK TO YOUR NEXT HOME
            </p>
          </div>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} HomePlace254. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
