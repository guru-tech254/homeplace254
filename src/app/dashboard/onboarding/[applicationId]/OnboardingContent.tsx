
import Image from "next/image";
import KYCDocumentUpload from "@/components/kyc/KYCDocumentUpload";
import KYCSubmitButton from "@/components/kyc/KYCSubmitButton";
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

const statusLabels: Record<string, string> = {
  draft: "Not yet submitted",
  pending: "Awaiting review",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
  changes_requested: "Changes requested",
};

const progressSteps = [
  "Account selected",
  "Documents uploaded",
  "Application submitted",
  "Admin verification",
  "Account activated",
];

type PageProps = {
  params: Promise<{
    applicationId: string;
  }>;
};

export default async function OnboardingContent({ params }: PageProps) {
  await connection();

  const { applicationId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: application, error: applicationError } =
    await supabase
      .from("role_applications")
      .select("id, requested_role, status")
      .eq("id", applicationId)
      .eq("user_id", user.id)
      .maybeSingle();

  if (applicationError) {
    throw new Error(
      `Unable to load role application: ${applicationError.message}`
    );
  }

  if (!application) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <div className="mx-auto mt-12 max-w-2xl rounded-2xl border bg-white p-8">
          <h1 className="text-xl font-bold text-red-700">
            Application not accessible
          </h1>
          <p className="mt-3 text-slate-600">
            We could not find this application for your signed-in
            account. Please check the application ownership and
            database access policies.
          </p>
          <div className="mt-6">
            <LogoutButton />
          </div>
        </div>
      </main>
    );
  }

  if (application.status !== "pending") {
    redirect("/dashboard");
  }

  const role = application.requested_role;

  if (!roleNames[role]) {
    throw new Error(`Unsupported application role: ${role}`);
  }

  const { data: requirements, error: requirementsError } =
    await supabase
      .from("role_verification_requirements")
      .select(
        "id, document_type, label, description, is_required, allowed_mime_types, max_file_size_bytes"
      )
      .eq("role", role)
      .eq("is_active", true)
      .order("created_at", { ascending: true });

  if (requirementsError) {
    throw new Error(
      `Unable to load verification requirements: ${requirementsError.message}`
    );
  }

  const { data: existingSubmission, error: submissionError } =
    await supabase
      .from("kyc_submissions")
      .select("id, status, submitted_at")
      .eq("role_application_id", application.id)
      .eq("user_id", user.id)
      .maybeSingle();

  if (submissionError) {
    throw new Error(
      `Unable to load KYC submission: ${submissionError.message}`
    );
  }

  let submission = existingSubmission;

  if (!submission) {
    const { data: newSubmission, error: createError } =
      await supabase
        .from("kyc_submissions")
        .insert({
          user_id: user.id,
          role_application_id: application.id,
          status: "draft",
        })
        .select("id, status, submitted_at")
        .single();

    if (createError || !newSubmission) {
      const { data: retrySubmission } = await supabase
        .from("kyc_submissions")
        .select("id, status, submitted_at")
        .eq("role_application_id", application.id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (!retrySubmission) {
        throw new Error(
          `Unable to create KYC submission: ${
            createError?.message ?? "No submission returned"
          }`
        );
      }

      submission = retrySubmission;
    } else {
      submission = newSubmission;
    }
  }

  const canUpload =
    submission.status === "draft" ||
    submission.status === "changes_requested";

  const currentStep =
    submission.status === "approved"
      ? 5
      : submission.status === "pending" ||
          submission.status === "under_review"
        ? 4
        : 2;

  return (
    <main className="min-h-screen bg-[#F5F8FC]">
      {/* Branded header */}
      <header className="border-b border-white/10 bg-[#0B1F3A]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-[#FAFAF5] p-2 shadow-sm">
              <Image
                src="/brand/homeplace254-original-logo.webp"
                alt="HomePlace254 - Your Link to Your Next Home"
                width={180}
                height={110}
                priority
                className="h-auto w-36 object-contain sm:w-44"
              />
            </div>

            <div className="hidden border-l border-white/20 pl-4 sm:block">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8AE55]">
                Account centre
              </p>
              <p className="mt-1 text-sm text-slate-200">
                Secure verification
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-white">
                HomePlace254
              </p>
              <p className="text-xs text-slate-300">
                Every Property. Every Possibility.
              </p>
            </div>
            <LogoutButton />
          </div>
        </div>
        <div className="h-1 bg-gradient-to-r from-[#087E8B] via-[#D8AE55] to-[#239B62]" />
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        {/* Page introduction */}
        <section className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500">
            <span>HomePlace254</span>
            <span>/</span>
            <span className="text-[#087E8B]">Account verification</span>
          </div>

          <div className="mt-5 max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#087E8B]">
              Welcome to your next step
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">
              Verify your account
            </h1>

            <p className="mt-3 text-base leading-7 text-slate-600">
              Complete your verification to unlock your{" "}
              <span className="font-semibold text-[#0B1F3A]">
                {roleNames[role]}
              </span>{" "}
              account features on HomePlace254.
            </p>
          </div>
        </section>

        {/* Progress tracker */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Your verification journey
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Follow these steps to activate your account.
              </p>
            </div>

            <span className="rounded-full border border-[#D8AE55]/50 bg-[#FBF6E9] px-4 py-2 text-sm font-semibold text-[#87651D]">
              {currentStep} of 5 stages
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-5 sm:gap-2">
            {progressSteps.map((step, index) => {
              const stepNumber = index + 1;
              const completed = stepNumber < currentStep;
              const active = stepNumber === currentStep;

              return (
                <div key={step} className="relative">
                  <div className="flex items-center gap-3 sm:flex-col sm:items-start">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        completed
                          ? "bg-[#239B62] text-white"
                          : active
                            ? "bg-[#087E8B] text-white ring-4 ring-[#087E8B]/10"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {completed ? "✓" : stepNumber}
                    </div>

                    <p
                      className={`text-sm font-semibold ${
                        completed || active
                          ? "text-[#0B1F3A]"
                          : "text-slate-400"
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Account and KYC status */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1.5 bg-gradient-to-r from-[#087E8B] via-[#D8AE55] to-[#239B62]" />

          <div className="flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Selected account type
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#0B1F3A]">
                {roleNames[role]}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Your verification is managed securely by HomePlace254.
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Verification status
              </p>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D8AE55]/40 bg-[#FBF6E9] px-4 py-2 text-sm font-bold text-[#87651D]">
                <span className="h-2 w-2 rounded-full bg-[#D8AE55]" />
                {statusLabels[submission.status] ?? submission.status}
              </span>
            </div>
          </div>
        </section>

        {/* Document upload */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#087E8B]/10 text-xl text-[#087E8B]">
                <span aria-hidden="true">▤</span>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#0B1F3A]">
                  Verification documents
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Upload the documents required for your account.
                  Your documents are stored securely and are only
                  accessible to authorised users.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                PDF
              </span>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                JPG
              </span>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                PNG
              </span>
              <span className="rounded-lg bg-[#087E8B]/10 px-3 py-2 text-xs font-semibold text-[#087E8B]">
                Maximum 10 MB per document
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {requirements.length > 0 ? (
              canUpload ? (
                <div className="space-y-8">
                  <KYCDocumentUpload
                    submissionId={submission.id}
                    userId={user.id}
                    requirements={requirements}
                  />

                  <div className="rounded-xl border border-[#D8AE55]/40 bg-[#FBF8F0] p-5 sm:p-6">
                    <h3 className="text-lg font-bold text-[#0B1F3A]">
                      Ready to submit?
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Once all required documents have been uploaded,
                      submit your application. Our administration
                      team will then review your information.
                    </p>

                    <div className="mt-5">
                      <KYCSubmitButton
                        submissionId={submission.id}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#087E8B]/20 bg-[#087E8B]/5 p-5">
                  <h3 className="font-bold text-[#0B1F3A]">
                    Your documents have been submitted
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Your submission is being processed. Document
                    uploads are disabled while your application
                    awaits review.
                  </p>
                </div>
              )
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <p className="font-semibold text-amber-900">
                  Verification requirements unavailable
                </p>
                <p className="mt-2 text-sm text-amber-800">
                  No active verification requirements are configured
                  for this role yet. Please contact the
                  HomePlace254 administration team.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Security reassurance */}
        <section className="mt-8 rounded-2xl bg-[#0B1F3A] p-6 text-white sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl text-[#D8AE55]">
              ✓
            </div>

            <div>
              <h2 className="text-lg font-bold">
                Your information matters
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
                HomePlace254 uses restricted document storage and
                controlled access for verification information.
                Your account features are unlocked according to
                the verification and approval process.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Branded footer */}
      
      {/* Branded footer */}
      <footer className="mt-14 overflow-hidden bg-[#0B1F3A]">
        <div className="h-1.5 bg-gradient-to-r from-[#087E8B] via-[#D8AE55] to-[#239B62]" />

        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 sm:items-center sm:px-8">
          <div>
            <div className="inline-block rounded-xl bg-[#FAFAF5] p-3">
              <Image
                src="/brand/homeplace254-original-logo.webp"
                alt="HomePlace254 - Your Link to Your Next Home"
                width={220}
                height={120}
                className="h-auto w-52 object-contain"
              />
            </div>

            <p className="mt-4 text-sm font-medium text-[#D8AE55]">
              Every Property. Every Possibility.
            </p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-300">
              Connecting people to properties, hospitality,
              professionals and opportunities across Kenya.
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-sm font-bold uppercase tracking-widest text-white">
              HOMEPLACE254
            </p>
            <p className="mt-3 text-sm text-slate-300">
              Your trusted link to property and professional services.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#239B62]/40 bg-[#239B62]/10 px-4 py-2 text-xs font-semibold text-green-300">
              <span className="h-2 w-2 rounded-full bg-[#239B62]" />
              Built for Kenya
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} HomePlace254. All rights reserved.
            </p>
            <p className="text-xs font-semibold tracking-wide text-[#D8AE55]">
              YOUR LINK TO YOUR NEXT HOME
            </p>
          </div>
        </div>
      </footer>

    </main>
  );
}
