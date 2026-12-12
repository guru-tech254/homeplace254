
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Rent", href: "/rent" },
  { label: "Buy", href: "/buy" },
  { label: "Short Stays", href: "/short-stays" },
  { label: "Hotels & Venues", href: "/hotels-venues" },
];

const services = [
  { label: "Find Professionals", href: "/professionals" },
  { label: "Construction & Development", href: "/construction" },
  { label: "Architectural Plans", href: "/architectural-plans" },
  { label: "Legal Services", href: "/legal-services" },
  { label: "Land Search", href: "/land-search" },
];

export default function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="shrink-0">
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254 - Your Link to Your Next Home"
              width={230}
              height={115}
              priority
              className="h-16 w-auto object-contain"
            />
          </Link>

          <nav className="hidden items-center gap-5 lg:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-semibold text-slate-700 transition hover:text-teal-700"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/saved"
              className="inline-flex items-center gap-2 rounded-lg border border-[#087E91] bg-white px-3 py-2.5 text-sm font-semibold text-[#087E91] transition hover:bg-teal-50"
            >
              <span aria-hidden="true">♥</span>
              <span className="hidden sm:inline">Saved Properties</span>
              <span className="sm:hidden">Saved</span>
            </Link>

            <Link
              href="/login"
              className="hidden text-sm font-semibold text-slate-700 sm:block"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-[#087E91] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#066777]"
            >
              Get Started
            </Link>
          </div>
        </div>

        <nav className="flex gap-5 overflow-x-auto border-t border-slate-100 px-5 py-3 lg:hidden">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 text-sm font-medium text-slate-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="min-h-screen flex-1">{children}</main>

      <footer className="bg-[#102A43] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254"
              width={230}
              height={115}
              className="mb-4 h-20 w-auto rounded bg-white object-contain p-1"
            />
            <p className="text-sm leading-6 text-slate-300">
              Every Property. Every Possibility.
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Your Link to Your Next Home.
            </p>
          </div>

          <div>
            <h2 className="mb-4 font-semibold text-[#E0AD45]">
              Explore
            </h2>
            <ul className="space-y-3 text-sm text-slate-300">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-semibold text-[#E0AD45]">
              Services
            </h2>
            <ul className="space-y-3 text-sm text-slate-300">
              {services.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-semibold text-[#E0AD45]">
              Account
            </h2>
            <ul className="space-y-3 text-sm text-slate-300">
              <li><Link href="/login">Login</Link></li>
              <li><Link href="/register">Create an account</Link></li>
              <li><Link href="/forgot-password">Forgot password</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-slate-400">
          © 2026 HomePlace254. All rights reserved.
        </div>
      </footer>
    </>
  );
}
