
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

const modules = [
  {
    title: "User Management",
    description: "Manage registered users, account access and platform activity.",
    icon: "👥",
    status: "Coming soon",
    href: null,
  },
  {
    title: "Role Applications",
    description: "Review submitted applications and manage account verification.",
    icon: "📋",
    status: "Open verification centre",
    href: "/dashboard/admin/verification",
  },
  {
    title: "Property Management",
    description: "Review, manage and moderate property listings across Kenya.",
    icon: "🏡",
    status: "Coming soon",
    href: null,
  },
  {
    title: "Professional Verification",
    description: "Verify architects, service providers and legal partners.",
    icon: "✓",
    status: "Open verification centre",
    href: "/dashboard/admin/verification",
  },
  {
    title: "Hospitality Management",
    description: "Oversee hosts, accommodation, hotels and venue operators.",
    icon: "🏨",
    status: "Coming soon",
    href: null,
  },
  {
    title: "Platform Settings",
    description: "Manage platform configuration and administrative controls.",
    icon: "⚙",
    status: "Coming soon",
    href: null,
  },
];

async function AdminDashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Verify administrator privileges directly through Supabase.
  const { data: isAdmin, error: roleError } =
    await supabase.rpc("is_admin");

  if (roleError || isAdmin !== true) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#FAFAF5]">
      {/* Main branded header */}
      <header className="bg-[#102D4B]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-[#FAFAF5] p-2 shadow-sm">
              <Image
                src="/brand/homeplace254-original-logo.webp"
                alt="HomePlace254 - Your Link to Your Next Home"
                width={200}
                height={120}
                priority
                className="h-auto w-36 object-contain sm:w-44"
              />
            </div>

            <div className="hidden border-l border-white/20 pl-4 sm:block">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D9A12E]">
                Administration
              </p>
              <p className="mt-1 text-sm text-slate-200">
                Control Centre
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-white">
                Administrator
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Secure platform access
              </p>
            </div>
            <LogoutButton />
          </div>
        </div>

        <div className="h-1.5 bg-gradient-to-r from-[#1686A2] via-[#D9A12E] to-[#239B55]" />
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        {/* Welcome section */}
        <section className="mb-9">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#1686A2]">
            HomePlace254 Management
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102D4B] sm:text-4xl">
            Admin Dashboard
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Manage and oversee the HomePlace254 ecosystem from one
            central administration centre.
          </p>
        </section>

        {/* Admin account information */}
        <section className="mb-9 overflow-hidden rounded-2xl border border-[#1686A2]/20 bg-white shadow-sm">
          <div className="h-1 bg-gradient-to-r from-[#1686A2] to-[#D9A12E]" />

          <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#102D4B] text-xl font-bold text-white">
                A
              </div>

              <div>
                <p className="font-bold text-[#102D4B]">
                  Administrator account
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {user.email}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#239B55]/20 bg-[#239B55]/10 px-4 py-2 text-xs font-bold text-[#239B55]">
              <span className="h-2 w-2 rounded-full bg-[#239B55]" />
              Authorised administrator
            </span>
          </div>
        </section>

        {/* Management modules */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#102D4B]">
                Platform Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Access the different management areas of HomePlace254.
              </p>
            </div>

            <span className="rounded-lg bg-[#1686A2]/10 px-3 py-2 text-xs font-bold text-[#1686A2]">
              ADMIN CONTROL PANEL
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((item) => {
              const content = (
                <div
                  className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition ${
                    item.href
                      ? "hover:-translate-y-1 hover:border-[#1686A2]/50 hover:shadow-lg"
                      : "opacity-90"
                  }`}
                >
                  <div
                    className={`absolute left-0 top-0 h-1 w-full ${
                      item.href
                        ? "bg-gradient-to-r from-[#1686A2] to-[#D9A12E]"
                        : "bg-slate-200"
                    }`}
                  />

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#102D4B]/5 text-2xl text-[#102D4B]">
                      {item.icon}
                    </div>

                    {item.href ? (
                      <span className="rounded-full bg-[#239B55]/10 px-3 py-1 text-[11px] font-bold text-[#239B55]">
                        ACTIVE
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#D9A12E]/10 px-3 py-1 text-[11px] font-bold text-[#98701C]">
                        PLANNED
                      </span>
                    )}
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#102D4B]">
                    {item.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>

                  <div
                    className={`mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold ${
                      item.href
                        ? "text-[#1686A2]"
                        : "text-slate-400"
                    }`}
                  >
                    <span>{item.status}</span>
                    {item.href && (
                      <span className="text-lg transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    )}
                  </div>
                </div>
              );

              return item.href ? (
                <Link
                  key={item.title}
                  href={item.href}
                  className="block h-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1686A2] focus:ring-offset-2"
                >
                  {content}
                </Link>
              ) : (
                <div key={item.title} className="h-full">
                  {content}
                </div>
              );
            })}
          </div>
        </section>

        {/* Administration notice */}
        <section className="mt-9 rounded-2xl border border-[#D9A12E]/30 bg-[#D9A12E]/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D9A12E]/15 text-lg text-[#98701C]">
              !
            </div>

            <div>
              <h3 className="font-bold text-[#102D4B]">
                Administration and security
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Administrative actions and access to sensitive
                applicant information must remain restricted to
                authorised administrators. Each management module
                will have its own permissions and audit controls.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Branded footer */}
      <footer className="mt-10 bg-[#102D4B]">
        <div className="h-1.5 bg-gradient-to-r from-[#1686A2] via-[#D9A12E] to-[#239B55]" />

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-7 sm:px-8">
          <div className="rounded-lg bg-[#FAFAF5] p-2">
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254"
              width={150}
              height={85}
              className="h-auto w-32 object-contain"
            />
          </div>

          <div className="text-right">
            <p className="text-sm font-semibold text-[#D9A12E]">
              Every Property. Every Possibility.
            </p>
            <p className="mt-2 text-xs tracking-wide text-slate-300">
              YOUR LINK TO YOUR NEXT HOME
            </p>
            <p className="mt-2 text-xs text-slate-400">
              © {new Date().getFullYear()} HomePlace254
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAF5] p-8 text-[#102D4B]">
          Loading HomePlace254 administration...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
