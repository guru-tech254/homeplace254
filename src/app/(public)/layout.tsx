"use client";

import { useState, useEffect } from "react";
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

export default function PublicLayout({ children }: { children: ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          {/* Logo */}
          <Link href="/" className="shrink-0">
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254 - Your Link to Your Next Home"
              width={230}
              height={115}
              priority
              className="h-12 w-auto object-contain sm:h-16"
            />
          </Link>

          {/* Desktop Navigation */}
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

          {/* Right Side Actions + Hamburger */}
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

            {/* Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:text-[#087E91] transition-colors"
              aria-label="Open navigation menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Scrollable Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          
          {/* Scrollable Drawer */}
          <div className="absolute top-0 right-0 bottom-0 left-0 mt-[73px] bg-white overflow-y-auto overscroll-contain">
            <div className="max-w-md mx-auto px-5 pb-8 pt-2">
              
              {/* Close Button */}
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-slate-500 hover:text-slate-800"
                  aria-label="Close menu"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Main Navigation Section */}
              <div className="mb-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Explore</h3>
                <div className="space-y-1">
                  {navigation.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-lg font-medium text-slate-800 py-3 border-b border-slate-50 hover:text-[#087E91] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Services Section */}
              <div className="mb-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Services</h3>
                <div className="space-y-1">
                  {services.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-base text-slate-600 py-2.5 border-b border-slate-50 hover:text-[#087E91] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Account Section */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Account</h3>
                <div className="space-y-1">
                  <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="block text-base text-slate-600 py-2.5 border-b border-slate-50 hover:text-[#087E91]">Login</Link>
                  <Link href="/register" onClick={() => setIsMobileMenuOpen(false)} className="block text-base text-slate-600 py-2.5 border-b border-slate-50 hover:text-[#087E91]">Create an account</Link>
                  <Link href="/forgot-password" onClick={() => setIsMobileMenuOpen(false)} className="block text-base text-slate-600 py-2.5 hover:text-[#087E91]">Forgot password</Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      <main className="min-h-screen flex-1">{children}</main>

      {/* Footer remains unchanged */}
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
            <p className="text-sm leading-6 text-slate-300">Every Property. Every Possibility.</p>
            <p className="mt-2 text-xs text-slate-400">Your Link to Your Next Home.</p>
          </div>
          <div>
            <h2 className="mb-4 font-semibold text-[#E0AD45]">Explore</h2>
            <ul className="space-y-3 text-sm text-slate-300">
              {navigation.map((item) => (
                <li key={item.href}><Link href={item.href} className="hover:text-white">{item.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-semibold text-[#E0AD45]">Services</h2>
            <ul className="space-y-3 text-sm text-slate-300">
              {services.map((item) => (
                <li key={item.href}><Link href={item.href} className="hover:text-white">{item.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-semibold text-[#E0AD45]">Account</h2>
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