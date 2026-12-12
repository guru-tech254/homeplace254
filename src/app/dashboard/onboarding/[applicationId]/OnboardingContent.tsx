
import KYCDocumentUpload from "@/components/kyc/KYCDocumentUpload";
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

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-teal-700">
              HOMEPLACE254
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Account Verification
            </h1>
            <p className="mt-2 text-slate-600">
              Complete your verification to unlock your{" "}
              {roleNames[role]} account features.
            </p>
          </div>
          <LogoutButton />
        </header>

        <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">
                Selected account type
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {roleNames[role]}
              </h2>
            </div>

            <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800">
              {statusLabels[submission.status] ?? submission.status}
            </span>
          </div>

          <div className="mt-6 border-t pt-5">
            <h3 className="text-lg font-semibold text-slate-900">
              Verification documents
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              Upload the documents required for your account.
              Accepted formats: PDF, JPG and PNG. Maximum
              file size: 10 MB per document.
            </p>

            {requirements.length > 0 ? (
              canUpload ? (
                <KYCDocumentUpload
                  submissionId={submission.id}
                  userId={user.id}
                  requirements={requirements}
                />
              ) : (
                <div className="mt-5 rounded-lg bg-teal-50 p-4 text-sm text-teal-800">
                  Your submission is being processed. Uploads
                  are disabled while it is awaiting review.
                </div>
              )
            ) : (
              <p className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                No active verification requirements are
                configured for this role yet.
              </p>
            )}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-slate-900">
            Your verification journey
          </h3>

          <ol className="mt-4 space-y-3 text-sm text-slate-600">
            <li>1. Prepare your verification documents.</li>
            <li>2. Upload your documents securely.</li>
            <li>3. Submit your application for review.</li>
            <li>4. Our administration team reviews your documents.</li>
            <li>5. Approved roles unlock their relevant features.</li>
          </ol>
        </section>
      </div>
    </main>
  );
}
