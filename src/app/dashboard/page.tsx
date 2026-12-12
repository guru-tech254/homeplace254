
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

const roleRoutes: Record<string, string> = {
  admin: "/dashboard/admin",
  landlord: "/dashboard/landlord",
  tenant: "/dashboard/tenant",
  seller: "/dashboard/seller",
  provider: "/dashboard/provider",
  architect: "/dashboard/architect",
  legal_partner: "/dashboard/legal-partner",
  host: "/dashboard/host",
  hospitality_manager: "/dashboard/hospitality-manager",
};

const roleNames: Record<string, string> = {
  admin: "Administrator",
  landlord: "Landlord",
  tenant: "Tenant",
  seller: "Property Seller",
  provider: "Service Provider",
  architect: "Architect",
  legal_partner: "Legal Partner",
  host: "Hospitality Host",
  hospitality_manager: "Hospitality Manager",
};

async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  // Load approved roles.
  const { data: roles, error: rolesError } = await supabase
    .from("user_roles")
    .select("role, is_verified")
    .eq("user_id", user.id)
    .eq("is_verified", true);

  if (rolesError) {
    throw new Error("Unable to load your account permissions.");
  }

  const approvedRoles = (roles || []).filter(
    (item) => roleRoutes[item.role]
  );

  // Automatically redirect users with one approved role.
  if (approvedRoles.length === 1) {
    redirect(roleRoutes[approvedRoles[0].role]);
  }

  // Allow users with multiple approved roles to choose.
  if (approvedRoles.length > 1) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl font-bold">
              Choose Your Dashboard
            </h1>
            <LogoutButton />
          </div>

          <p className="mt-3 text-slate-600">
            Your account has multiple approved roles.
            Select the dashboard you want to access.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {approvedRoles.map((item) => (
              <Link
                key={item.role}
                href={roleRoutes[item.role]}
                className="rounded-xl border bg-white p-6 shadow-sm transition hover:border-teal-600"
              >
                <h2 className="text-lg font-semibold">
                  {roleNames[item.role]}
                </h2>
                <p className="mt-2 text-sm text-teal-700">
                  Open dashboard →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // Find the user's latest pending role application.
  const { data: pendingApplication, error: applicationError } =
    await supabase
      .from("role_applications")
      .select("id, requested_role")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

  if (applicationError) {
    throw new Error("Unable to load your role application.");
  }

  // Send applicants to their KYC onboarding page.
  if (pendingApplication) {
    redirect(
      `/dashboard/onboarding/${pendingApplication.id}`
    );
  }

  // General account dashboard for users without an approved
  // role or a pending role application.
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome, {profile?.full_name || user.email || "User"}
            </h1>
            <p className="mt-3 text-slate-600">
              Welcome to your HomePlace254 account.
            </p>
          </div>

          <LogoutButton />
        </div>

        <div className="mt-8 rounded-xl border bg-white p-6">
          <h2 className="text-lg font-semibold">
            Your account is ready
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            You currently have no approved platform roles
            or pending role applications.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<div className="p-8">Loading dashboard...</div>}
    >
      <DashboardContent />
    </Suspense>
  );
}
