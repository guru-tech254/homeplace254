
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const accountRoles = [
  { value: "landlord", label: "Landlord", description: "Manage rental properties." },
  { value: "seller", label: "Property Seller", description: "Advertise properties for sale." },
  { value: "provider", label: "Service Provider", description: "Offer property-related services." },
  { value: "architect", label: "Architect", description: "Publish architectural plans." },
  { value: "legal_partner", label: "Legal Partner", description: "Offer legal services." },
  { value: "host", label: "Short-Stay Host", description: "Manage short-stay accommodation." },
  { value: "hospitality_manager", label: "Hospitality Manager", description: "Manage hotels and venues." },
];

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (!role) throw new Error("Please select your account type.");

      const supabase = createClient();

      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            intended_role: role,
          },
        },
      });

      if (signUpError) throw signUpError;

      setSuccess(
        "Your account has been created. Check your email if confirmation is required. You can complete your profile and verification from your dashboard."
      );

      setFullName("");
      setPhone("");
      setEmail("");
      setPassword("");
      setRole("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F8FAF9] px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-[#102B46]/10 lg:grid-cols-[0.85fr_1.15fr]">

        <aside className="relative flex flex-col justify-between overflow-hidden bg-[#102B46] p-8 text-white sm:p-12">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-[#13A6A0]/20" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#D9A441]/10" />

          <div className="relative z-10">
            <div className="mb-12 inline-flex rounded-xl border border-white/20 bg-white/10 px-4 py-2">
              <span className="text-xl font-bold tracking-tight">
                HomePlace<span className="text-[#D9A441]">254</span>
              </span>
            </div>

            <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-[#D9A441]">
              Welcome to HomePlace254
            </p>

            <h1 className="max-w-md text-4xl font-bold leading-tight sm:text-5xl">
              Every Property.
              <span className="block text-[#18B6AE]">
                Every Possibility.
              </span>
            </h1>

            <p className="mt-6 max-w-md leading-7 text-slate-300">
              Your journey into Kenya's connected property ecosystem
              starts here. Discover opportunities, grow your business
              and find your next home.
            </p>
          </div>

          <div className="relative z-10 mt-16 space-y-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18B6AE]/20 text-[#18B6AE]">✓</span>
              <span className="text-sm text-slate-200">A connected property marketplace</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18B6AE]/20 text-[#18B6AE]">✓</span>
              <span className="text-sm text-slate-200">Verified professionals and businesses</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18B6AE]/20 text-[#18B6AE]">✓</span>
              <span className="text-sm text-slate-200">Property opportunities across Kenya</span>
            </div>
          </div>

          <div className="relative z-10 mt-12 border-t border-white/15 pt-5">
            <p className="text-xs text-slate-400">
              YOUR LINK TO YOUR NEXT HOME
            </p>
          </div>
        </aside>

        <section className="p-6 sm:p-10 lg:p-12">
          <div className="mb-8">
            <div className="mb-3 h-1.5 w-16 rounded-full bg-[#D9A441]" />
            <h2 className="text-3xl font-bold text-[#102B46]">
              Create Your Account
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your details and choose your account type to get started.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#102B46]">Full Name</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200 bg-[#FBFCFC] px-4 py-3 outline-none transition focus:border-[#13A6A0] focus:ring-2 focus:ring-[#13A6A0]/15" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102B46]">Phone Number</label>
                <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="0712345678"
                  className="w-full rounded-xl border border-slate-200 bg-[#FBFCFC] px-4 py-3 outline-none transition focus:border-[#13A6A0] focus:ring-2 focus:ring-[#13A6A0]/15" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102B46]">Email Address</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-[#FBFCFC] px-4 py-3 outline-none transition focus:border-[#13A6A0] focus:ring-2 focus:ring-[#13A6A0]/15" />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#102B46]">Password</label>
                <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-200 bg-[#FBFCFC] px-4 py-3 outline-none transition focus:border-[#13A6A0] focus:ring-2 focus:ring-[#13A6A0]/15" />
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-bold text-[#102B46]">
                Choose Your Account Type
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                {accountRoles.map((item) => (
                  <label key={item.value}
                    className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${
                      role === item.value
                        ? "border-[#13A6A0] bg-[#E9F8F6] ring-1 ring-[#13A6A0]"
                        : "border-slate-200 bg-white hover:border-[#13A6A0]/60"
                    }`}>
                    <input type="radio" name="accountRole" required
                      value={item.value} checked={role === item.value}
                      onChange={(e) => setRole(e.target.value)}
                      className="mt-1 accent-[#13A6A0]" />
                    <span>
                      <span className="block text-sm font-bold text-[#102B46]">{item.label}</span>
                      <span className="mt-1 block text-xs leading-5 text-slate-500">{item.description}</span>
                    </span>
                  </label>
                ))}
              </div>

              <p className="mt-3 rounded-lg bg-[#FFF8E9] p-3 text-xs leading-5 text-[#80601D]">
                Some account types require identity or professional verification.
                Restricted features remain unavailable until approval.
              </p>
            </div>

            {error && <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {success && <p className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">{success}</p>}

            <button type="submit" disabled={loading}
              className="w-full rounded-xl bg-[#102B46] px-5 py-4 font-bold text-white shadow-lg shadow-[#102B46]/15 transition hover:bg-[#13A6A0] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Creating Your Account..." : "Create Account"}
            </button>

            <p className="text-center text-xs text-slate-500">
              By creating an account, you agree to use HomePlace254 responsibly.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
