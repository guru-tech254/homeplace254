
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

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
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-teal-700">
              HomePlace254 Administration
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-slate-600">
              Manage and oversee the HomePlace254 ecosystem.
            </p>
          </div>

          <LogoutButton />
        </header>

        <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "User Management",
              description: "Manage registered platform users.",
            },
            {
              title: "Role Applications",
              description: "Review and approve user role applications.",
            },
            {
              title: "Property Management",
              description: "Review and moderate property listings.",
            },
            {
              title: "Professional Verification",
              description: "Verify architects, providers and legal partners.",
            },
            {
              title: "Hospitality Management",
              description: "Oversee hosts, hotels and venue operators.",
            },
            {
              title: "Platform Settings",
              description: "Manage HomePlace254 platform configuration.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {item.title}
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                {item.description}
              </p>

              <p className="mt-5 text-xs font-semibold text-teal-700">
                MODULE — COMING SOON
              </p>
            </div>
          ))}
        </section>

        <div className="mt-8 rounded-xl border border-teal-200 bg-teal-50 p-5">
          <p className="font-semibold text-teal-900">
            Administrator account
          </p>
          <p className="mt-2 text-sm text-teal-800">
            {user.email}
          </p>
        </div>
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-slate-500">
          Loading administrator dashboard...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
