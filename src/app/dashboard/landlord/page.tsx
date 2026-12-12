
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
    },
    {
      title: "Property Listings",
      description: "Create and manage rental property listings.",
    },
    {
      title: "Tenants",
      description: "Manage tenant invitations and tenancy records.",
    },
    {
      title: "Rent Management",
      description: "Track rent payments, balances and rent history.",
    },
    {
      title: "Maintenance",
      description: "Receive and manage property maintenance requests.",
    },
    {
      title: "Analytics",
      description: "Monitor property performance and rental income.",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-teal-700">
              HomePlace254
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Landlord Dashboard
            </h1>

            <p className="mt-2 text-slate-600">
              Welcome, {profile?.full_name || user.email}.
            </p>
          </div>

          <LogoutButton />
        </header>

        <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <div
              key={module.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {module.title}
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                {module.description}
              </p>

              <p className="mt-5 text-xs font-semibold text-teal-700">
                MODULE — COMING SOON
              </p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}

export default function LandlordDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-slate-500">
          Loading landlord dashboard...
        </div>
      }
    >
      <LandlordDashboardContent />
    </Suspense>
  );
}
