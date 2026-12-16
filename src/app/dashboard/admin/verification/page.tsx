
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

const roleNames: Record<string, string> = {
  landlord: "Landlord",
  seller: "Property Seller",
  provider: "Service Provider",
  architect: "Architect",
  legal_partner: "Legal Partner",
  host: "Hospitality Host",
  hospitality_manager: "Hospitality Manager",
};

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  under_review: "bg-blue-100 text-blue-800",
  changes_requested: "bg-orange-100 text-orange-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

async function AdminVerificationContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: isAdmin, error: roleError } =
    await supabase.rpc("is_admin");

  if (roleError || isAdmin !== true) {
    redirect("/dashboard");
  }

  const { data: submissions, error: submissionsError } =
    await supabase
      .from("kyc_submissions")
      .select(
        "id, user_id, role_application_id, status, submitted_at, created_at"
      )
      .in("status", ["pending", "under_review"])
      .order("submitted_at", { ascending: true });

  if (submissionsError) {
    throw new Error(
      `Unable to load verification submissions: ${submissionsError.message}`
    );
  }

  const applicationIds = [
    ...new Set(
      (submissions ?? []).map(
        (submission) => submission.role_application_id
      )
    ),
  ];

  let applications: {
    id: string;
    requested_role: string;
    status: string;
  }[] = [];

  if (applicationIds.length > 0) {
    const { data, error } = await supabase
      .from("role_applications")
      .select("id, requested_role, status")
      .in("id", applicationIds);

    if (error) {
      throw new Error(
        `Unable to load role applications: ${error.message}`
      );
    }

    applications = data ?? [];
  }

  const applicationMap = new Map(
    applications.map((application) => [
      application.id,
      application,
    ])
  );

  const queue = (submissions ?? []).map((submission) => ({
    ...submission,
    application: applicationMap.get(
      submission.role_application_id
    ),
  }));

  const pendingCount = queue.filter(
    (item) => item.status === "pending"
  ).length;

  const reviewCount = queue.filter(
    (item) => item.status === "under_review"
  ).length;

  return (
    <main className="min-h-screen bg-[#FAFAF5]">
      <header className="bg-[#102D4B]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#D9A12E]">
              HOMEPLACE254 ADMINISTRATION
            </p>

            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Verification Centre
            </h1>

            <p className="mt-2 text-sm text-slate-300">
              Review applicant documents and manage account verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/admin"
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Admin Dashboard
            </Link>

            <LogoutButton />
          </div>
        </div>

        <div className="h-1.5 bg-gradient-to-r from-[#1686A2] via-[#D9A12E] to-[#239B55]" />
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <section className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Awaiting review
            </p>

            <p className="mt-3 text-3xl font-extrabold text-[#D9A12E]">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Under review
            </p>

            <p className="mt-3 text-3xl font-extrabold text-[#1686A2]">
              {reviewCount}
            </p>
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-6">
            <h2 className="text-xl font-bold text-[#102D4B]">
              Submitted verification applications
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Applications are listed in submission order.
            </p>
          </div>

          {queue.length === 0 ? (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1686A2]/10 text-2xl text-[#1686A2]">
                ✓
              </div>

              <h3 className="mt-4 font-bold text-[#102D4B]">
                No applications awaiting review
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                New submissions will appear here when applicants
                complete and submit their verification documents.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#FAFAF5] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Applicant ID</th>
                    <th className="px-6 py-4">Account type</th>
                    <th className="px-6 py-4">Submitted</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Submission ID</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {queue.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAFAF5]">
                      <td className="px-6 py-4 font-medium text-slate-800">
                        {item.user_id.slice(0, 8)}...
                      </td>

                      <td className="px-6 py-4 font-semibold text-[#102D4B]">
                        {item.application
                          ? roleNames[item.application.requested_role] ??
                            item.application.requested_role
                          : "Application unavailable"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {item.submitted_at
                          ? new Date(item.submitted_at).toLocaleString(
                              "en-KE",
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                              }
                            )
                          : "Not recorded"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[item.status] ??
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {item.status.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-mono text-xs text-slate-500">
                        {item.id.slice(0, 8)}...
                      </td>

                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/admin/verification/${item.id}`}
                          className="inline-flex items-center rounded-lg bg-[#102D4B] px-4 py-2 font-semibold text-white transition hover:bg-[#1686A2]"
                        >
                          Review Application
                          <span className="ml-2" aria-hidden="true">
                            →
                          </span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-6 text-xs leading-5 text-slate-500">
          Applicant identification is partially masked. Verification
          documents are accessible only through the secured
          administrative application review page.
        </p>
      </div>

      <footer className="mt-12 bg-[#102D4B]">
        <div className="h-1.5 bg-gradient-to-r from-[#1686A2] via-[#D9A12E] to-[#239B55]" />

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-8">
          <p className="font-bold text-white">HomePlace254</p>

          <p className="text-xs font-semibold tracking-wide text-[#D9A12E]">
            YOUR LINK TO YOUR NEXT HOME
          </p>
        </div>
      </footer>
    </main>
  );
}

export default function AdminVerificationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAF5] p-8 text-[#102D4B]">
          Loading HomePlace254 Verification Centre...
        </div>
      }
    >
      <AdminVerificationContent />
    </Suspense>
  );
}
