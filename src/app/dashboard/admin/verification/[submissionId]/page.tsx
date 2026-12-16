
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";
import KYCDecisionPanel from "@/components/kyc/KYCDecisionPanel";

type PageProps = {
  params: Promise<{
    submissionId: string;
  }>;
};

type KYCDocument = {
  id: string;
  document_type: string;
  original_filename: string;
  storage_path: string;
  mime_type: string;
  file_size_bytes: number;
  status: string;
  review_notes: string | null;
  uploaded_at: string;
  is_current: boolean;
  superseded_at: string | null;
  replaced_by: string | null;
};

type KYCAuditLog = {
  id: string;
  actor_user_id: string | null;
  actor_type: string;
  event_type: string;
  kyc_status_before: string | null;
  kyc_status_after: string | null;
  application_status_before: string | null;
  application_status_after: string | null;
  document_id: string | null;
  previous_document_id: string | null;
  review_notes: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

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
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  changes_requested: "bg-orange-100 text-orange-800",
};

const eventNames: Record<string, string> = {
  document_uploaded: "Document Uploaded",
  document_replaced: "Document Replaced",
  application_submitted: "Application Submitted",
  application_resubmitted: "Application Resubmitted",
  review_started: "Review Started",
  approved: "Application Approved",
  rejected: "Application Rejected",
  changes_requested: "Corrections Requested",
};

const eventStyles: Record<string, string> = {
  document_uploaded: "bg-blue-100 text-blue-800",
  document_replaced: "bg-indigo-100 text-indigo-800",
  application_submitted: "bg-sky-100 text-sky-800",
  application_resubmitted: "bg-cyan-100 text-cyan-800",
  review_started: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  changes_requested: "bg-orange-100 text-orange-800",
};

async function ApplicantReviewContent({ params }: PageProps) {
  await connection();

  const { submissionId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc("is_admin");

  if (adminError || isAdmin !== true) {
    redirect("/dashboard");
  }

  // Fetch KYC submission.
  const { data: submission, error: submissionError } =
    await supabase
      .from("kyc_submissions")
      .select(
        "id, user_id, role_application_id, status, submitted_at, reviewed_at, review_notes, created_at"
      )
      .eq("id", submissionId)
      .maybeSingle();

  if (submissionError) {
    throw new Error(
      `Unable to load applicant submission: ${submissionError.message}`
    );
  }

  if (!submission) {
    notFound();
  }

  // Fetch linked role application.
  const { data: application, error: applicationError } =
    await supabase
      .from("role_applications")
      .select("id, requested_role, status, submitted_at")
      .eq("id", submission.role_application_id)
      .maybeSingle();

  if (applicationError) {
    throw new Error(
      `Unable to load role application: ${applicationError.message}`
    );
  }

  if (!application) {
    throw new Error(
      "The applicant's role application could not be found."
    );
  }

  // Fetch active requirements.
  const { data: requirements, error: requirementsError } =
    await supabase
      .from("role_verification_requirements")
      .select(
        "document_type, label, description, is_required, allowed_mime_types, max_file_size_bytes"
      )
      .eq("role", application.requested_role)
      .eq("is_active", true)
      .order("created_at", { ascending: true });

  if (requirementsError) {
    throw new Error(
      `Unable to load verification requirements: ${requirementsError.message}`
    );
  }

  // Fetch all documents, including historical versions.
  const { data: documents, error: documentsError } =
    await supabase
      .from("kyc_documents")
      .select(
        "id, document_type, original_filename, storage_path, mime_type, file_size_bytes, status, review_notes, uploaded_at, is_current, superseded_at, replaced_by"
      )
      .eq("kyc_submission_id", submission.id)
      .order("uploaded_at", { ascending: false });

  if (documentsError) {
    throw new Error(
      `Unable to load applicant documents: ${documentsError.message}`
    );
  }

  // Fetch audit history for this submission.
  const { data: auditLogs, error: auditError } =
    await supabase
      .from("kyc_audit_logs")
      .select(
        "id, actor_user_id, actor_type, event_type, kyc_status_before, kyc_status_after, application_status_before, application_status_after, document_id, previous_document_id, review_notes, metadata, created_at"
      )
      .eq("kyc_submission_id", submission.id)
      .order("created_at", { ascending: false });

  if (auditError) {
    throw new Error(
      `Unable to load KYC audit history: ${auditError.message}`
    );
  }

  // Generate short-lived secure links.
  const documentsWithLinks = await Promise.all(
    ((documents ?? []) as KYCDocument[]).map(async (document) => {
      const { data, error } = await supabase.storage
        .from("homeplace254-kyc")
        .createSignedUrl(document.storage_path, 300);

      return {
        ...document,
        signedUrl: error ? null : data.signedUrl,
      };
    })
  );

  // Only current documents are used for the active verification checklist.
  const currentDocuments = documentsWithLinks.filter(
    (document) => document.is_current
  );

  const historicalDocuments = documentsWithLinks.filter(
    (document) => !document.is_current
  );

  const documentMap = new Map(
    currentDocuments.map((document) => [
      document.document_type,
      document,
    ])
  );

  const requiredCount = (requirements ?? []).filter(
    (requirement) => requirement.is_required
  ).length;

  const uploadedRequiredCount = (requirements ?? []).filter(
    (requirement) =>
      requirement.is_required &&
      documentMap.has(requirement.document_type)
  ).length;

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (value: string) =>
    new Date(value).toLocaleString("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const auditHistory = (auditLogs ?? []) as KYCAuditLog[];

  return (
    <main className="min-h-screen bg-[#FAFAF5]">
      {/* Header */}
      <header className="bg-[#102D4B]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-[#FAFAF5] p-2">
              <Image
                src="/brand/homeplace254-original-logo.webp"
                alt="HomePlace254"
                width={150}
                height={90}
                priority
                className="h-auto w-32 object-contain"
              />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#D9A12E]">
                Administration
              </p>

              <h1 className="mt-1 text-xl font-bold text-white">
                Applicant Review
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/admin/verification"
              className="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
            >
              Back to Verification
            </Link>

            <LogoutButton />
          </div>
        </div>

        <div className="h-1.5 bg-gradient-to-r from-[#1686A2] via-[#D9A12E] to-[#239B55]" />
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
        {/* Application Overview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1686A2]">
                APPLICATION OVERVIEW
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#102D4B]">
                {roleNames[application.requested_role] ??
                  application.requested_role}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Applicant ID: {submission.user_id}
              </p>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                statusStyles[submission.status] ??
                "bg-slate-100 text-slate-700"
              }`}
            >
              {submission.status.replaceAll("_", " ")}
            </span>
          </div>

          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Submission ID
              </p>

              <p className="mt-1 break-all text-sm font-medium text-slate-700">
                {submission.id}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Submitted on
              </p>

              <p className="mt-1 text-sm text-slate-700">
                {submission.submitted_at
                  ? formatDate(submission.submitted_at)
                  : "Not recorded"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Role application status
              </p>

              <p className="mt-1 text-sm font-medium text-slate-700">
                {application.status.replaceAll("_", " ")}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Current documents
              </p>

              <p className="mt-1 text-sm font-medium text-slate-700">
                {currentDocuments.length} current ·{" "}
                {historicalDocuments.length} historical
              </p>
            </div>
          </div>
        </section>

        {/* Current Verification Documents */}
        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#102D4B]">
                Current Verification Documents
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Only the latest active document for each requirement is shown here.
              </p>
            </div>

            <span className="rounded-lg bg-[#1686A2]/10 px-4 py-2 text-sm font-bold text-[#1686A2]">
              {uploadedRequiredCount} / {requiredCount} required uploaded
            </span>
          </div>

          <div className="mt-6 space-y-4">
            {(requirements ?? []).map((requirement) => {
              const document = documentMap.get(
                requirement.document_type
              );

              return (
                <div
                  key={requirement.document_type}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#102D4B]">
                        {requirement.label}
                      </h3>

                      {requirement.description && (
                        <p className="mt-1 text-sm text-slate-500">
                          {requirement.description}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-400">
                        {requirement.is_required
                          ? "Required document"
                          : "Optional document"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        document
                          ? "bg-[#239B55]/10 text-[#239B55]"
                          : requirement.is_required
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {document ? "Current document uploaded" : "Not uploaded"}
                    </span>
                  </div>

                  {document && (
                    <div className="mt-4 rounded-lg bg-[#FAFAF5] p-4">
                      <p className="break-all text-sm font-semibold text-slate-800">
                        {document.original_filename}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {document.mime_type} ·{" "}
                        {formatFileSize(document.file_size_bytes)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Uploaded: {formatDate(document.uploaded_at)}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {document.signedUrl ? (
                          <a
                            href={document.signedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex rounded-lg bg-[#102D4B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1686A2]"
                          >
                            View current document
                          </a>
                        ) : (
                          <span className="text-sm font-medium text-red-700">
                            Unable to generate secure document link.
                          </span>
                        )}

                        <span className="text-xs text-slate-500">
                          Review status:{" "}
                          {document.status.replaceAll("_", " ")}
                        </span>
                      </div>

                      {document.review_notes && (
                        <p className="mt-3 text-sm text-slate-600">
                          Review notes: {document.review_notes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {requirements?.length === 0 && (
              <p className="rounded-lg bg-amber-50 p-5 text-sm text-amber-800">
                No active verification requirements are configured for this account type.
              </p>
            )}
          </div>
        </section>

        {/* Historical Documents */}
        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#102D4B]">
                Document Version History
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Previous uploads are preserved for administrative audit and reference.
                They are not used as current verification evidence.
              </p>
            </div>

            <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600">
              {historicalDocuments.length} previous version(s)
            </span>
          </div>

          {historicalDocuments.length > 0 ? (
            <div className="mt-5 space-y-3">
              {historicalDocuments.map((document) => (
                <div
                  key={document.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {document.document_type.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 break-all text-sm text-slate-600">
                        {document.original_filename}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Uploaded: {formatDate(document.uploaded_at)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Document status:{" "}
                        {document.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Superseded:{" "}
                        {document.superseded_at
                          ? formatDate(document.superseded_at)
                          : "Previously replaced"}
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                      Historical version
                    </span>
                  </div>

                  {document.signedUrl && (
                    <a
                      href={document.signedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex rounded-lg border border-[#102D4B] px-4 py-2 text-sm font-semibold text-[#102D4B] hover:bg-[#102D4B] hover:text-white"
                    >
                      View historical document
                    </a>
                  )}

                  {document.review_notes && (
                    <p className="mt-3 text-sm text-slate-600">
                      Previous review notes: {document.review_notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
              No historical document versions are available.
            </p>
          )}
        </section>

        {/* KYC Audit History */}
        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#1686A2]">
                SECURITY AND ACCOUNTABILITY
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#102D4B]">
                KYC Audit History
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Recorded actions and status changes for this verification submission.
              </p>
            </div>

            <span className="rounded-lg bg-[#1686A2]/10 px-4 py-2 text-sm font-bold text-[#1686A2]">
              {auditHistory.length} event(s)
            </span>
          </div>

          {auditHistory.length > 0 ? (
            <div className="mt-6 space-y-4">
              {auditHistory.map((event) => {
                const metadata = event.metadata ?? {};
                const documentType =
                  typeof metadata.document_type === "string"
                    ? metadata.document_type
                    : null;

                return (
                  <article
                    key={event.id}
                    className="rounded-xl border border-slate-200 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            eventStyles[event.event_type] ??
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {eventNames[event.event_type] ??
                            event.event_type.replaceAll("_", " ")}
                        </span>

                        <p className="mt-3 text-sm font-semibold text-[#102D4B]">
                          Actor:{" "}
                          <span className="capitalize">
                            {event.actor_type}
                          </span>
                        </p>

                        {event.actor_user_id && (
                          <p className="mt-1 break-all text-xs text-slate-500">
                            User ID: {event.actor_user_id}
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-slate-500">
                        {formatDate(event.created_at)}
                      </p>
                    </div>

                    {(event.kyc_status_before ||
                      event.kyc_status_after ||
                      event.application_status_before ||
                      event.application_status_after) && (
                      <div className="mt-4 grid gap-4 rounded-lg bg-[#FAFAF5] p-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-bold uppercase text-slate-400">
                            KYC status change
                          </p>

                          <p className="mt-2 text-sm text-slate-700">
                            {event.kyc_status_before
                              ? event.kyc_status_before.replaceAll("_", " ")
                              : "Not recorded"}
                            {" → "}
                            {event.kyc_status_after
                              ? event.kyc_status_after.replaceAll("_", " ")
                              : "Not recorded"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-bold uppercase text-slate-400">
                            Role application status
                          </p>

                          <p className="mt-2 text-sm text-slate-700">
                            {event.application_status_before
                              ? event.application_status_before.replaceAll("_", " ")
                              : "Not recorded"}
                            {" → "}
                            {event.application_status_after
                              ? event.application_status_after.replaceAll("_", " ")
                              : "Not recorded"}
                          </p>
                        </div>
                      </div>
                    )}

                    {documentType && (
                      <p className="mt-4 text-sm text-slate-700">
                        <span className="font-semibold">
                          Document type:
                        </span>{" "}
                        {documentType.replaceAll("_", " ")}
                      </p>
                    )}

                    {event.document_id && (
                      <p className="mt-2 break-all text-xs text-slate-500">
                        Document ID: {event.document_id}
                      </p>
                    )}

                    {event.previous_document_id && (
                      <p className="mt-2 break-all text-xs text-slate-500">
                        Previous document ID: {event.previous_document_id}
                      </p>
                    )}

                    {event.review_notes && (
                      <div className="mt-4 rounded-lg border border-[#D9A12E]/30 bg-[#D9A12E]/5 p-4">
                        <p className="text-xs font-bold uppercase text-[#102D4B]">
                          Administrator review notes
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {event.review_notes}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-slate-50 p-6 text-center">
              <p className="font-semibold text-slate-700">
                No audit events recorded yet.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                New applicant and administrator actions will appear here automatically.
                Historical actions from before audit logging was enabled are not included.
              </p>
            </div>
          )}
        </section>

        {/* Administrator Decision Panel */}
        <KYCDecisionPanel
          submissionId={submission.id}
          status={submission.status}
        />

        {/* Previous Administrator Notes */}
        {submission.review_notes && (
          <section className="mt-7 rounded-2xl border border-[#D9A12E]/30 bg-[#D9A12E]/5 p-6">
            <h2 className="font-bold text-[#102D4B]">
              Previous administrator notes
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-700">
              {submission.review_notes}
            </p>
          </section>
        )}
      </div>

      {/* Footer */}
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

export default function ApplicantReviewPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAF5] p-8 text-[#102D4B]">
          Loading applicant verification details...
        </div>
      }
    >
      <ApplicantReviewContent params={params} />
    </Suspense>
  );
}
