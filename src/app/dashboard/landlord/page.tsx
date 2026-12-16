
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

async function LandlordDashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Only verified landlords can access this dashboard.
  const { data: role, error: roleError } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", user.id)
    .eq("role", "landlord")
    .eq("is_verified", true)
    .maybeSingle();

  if (roleError || !role) {
    redirect("/dashboard");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const modules = [
    {
      title: "My Properties",
      description: "Manage your properties, buildings and units.",
      href: "/dashboard/landlord/properties",
      active: true,
    },
    {
      title: "Property Listings",
      description:
        "Create, publish and manage your rental and property sale listings.",
      href: "/dashboard/landlord/listings",
      active: true,
    },
    {
      title: "Tenants",
      description: "Manage tenant invitations and tenancy records.",
      active: false,
    },
    {
      title: "Rent Management",
      description: "Track rent payments, balances and rent history.",
      active: false,
    },
    {
      title: "Maintenance",
      description: "Receive and manage property maintenance requests.",
      active: false,
    },
    {
      title: "Analytics",
      description: "Monitor property performance and rental income.",
      active: false,
    },
  ];

  return (
    <main className="flex min-h-screen flex-col bg-[#F7F9FB] text-[#102D4C]">
      {/* COMPANY HEADER */}
      <header className="w-full bg-[#102D4C] shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            href="/"
            aria-label="HomePlace254 homepage"
            className="rounded-lg bg-white px-2 py-1"
          >
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254"
              width={260}
              height={146}
              priority
              className="h-auto w-[160px] object-contain sm:w-[190px]"
            />
          </Link>

          <LogoutButton />
        </div>

        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />
      </header>

      {/* DASHBOARD CONTENT */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-5 py-9 sm:px-8">
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#087F8C]">
              Landlord Portal
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#102D4C] sm:text-4xl">
              Landlord Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Welcome, {profile?.full_name || user.email}.
            </p>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage your properties and access your landlord services
              from one central dashboard.
            </p>
          </div>

          <div className="rounded-xl border border-[#299D55]/30 bg-[#299D55]/10 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-[#299D55]">
              Account Status
            </p>

            <p className="mt-1 text-sm font-bold text-[#102D4C]">
              Verified Landlord
            </p>
          </div>
        </section>

        {/* DASHBOARD MODULES */}
        <section className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => {
            const cardContent = (
              <>
                <h2 className="text-lg font-bold text-[#102D4C]">
                  {module.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {module.description}
                </p>

                <p
                  className={`mt-5 text-xs font-bold ${
                    module.active
                      ? "text-[#087F8C]"
                      : "text-slate-400"
                  }`}
                >
                  {module.active
                    ? "OPEN MODULE →"
                    : "MODULE — COMING SOON"}
                </p>
              </>
            );

            return module.active && module.href ? (
              <Link
                key={module.title}
                href={module.href}
                className="group block rounded-2xl border border-slate-200 border-t-4 border-t-[#087F8C] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#087F8C] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#087F8C] focus:ring-offset-2"
              >
                {cardContent}
              </Link>
            ) : (
              <div
                key={module.title}
                aria-disabled="true"
                className="rounded-2xl border border-slate-200 border-t-4 border-t-slate-200 bg-white p-6 shadow-sm"
              >
                {cardContent}
              </div>
            );
          })}
        </section>
      </div>

      {/* COMPANY FOOTER */}
      <footer className="mt-10 w-full bg-[#102D4C] text-center">
        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />

        <div className="mx-auto max-w-7xl px-6 py-5">
          <p className="text-base font-extrabold text-white">
            HomePlace254
          </p>

          <p className="mt-1 text-xs font-medium text-[#D9A12E]">
            YOUR LINK TO YOUR NEXT HOME
          </p>

          <p className="mt-2 text-xs text-slate-300">
            Every Property. Every Possibility.
          </p>

          <p className="mt-1 text-xs text-slate-400">
            © {new Date().getFullYear()} HomePlace254. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

export default function LandlordDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F9FB] p-8 text-slate-500">
          Loading landlord dashboard...
        </div>
      }
    >
      <LandlordDashboardContent />
    </Suspense>
  );
}
