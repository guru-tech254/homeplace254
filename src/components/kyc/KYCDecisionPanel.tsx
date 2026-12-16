
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Decision = "start_review" | "approve" | "reject" | "request_changes";

type Props = {
  submissionId: string;
  status: string;
};

export default function KYCDecisionPanel({
  submissionId,
  status,
}: Props) {
  const router = useRouter();

  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState<Decision | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const canReview = ["pending", "under_review"].includes(status);

  async function handleDecision(decision: Decision) {
    setMessage("");
    setError("");

    if (!canReview) {
      setError("This application is no longer awaiting a decision.");
      return;
    }

    if (
      (decision === "reject" || decision === "request_changes") &&
      !notes.trim()
    ) {
      setError("Please enter administrator notes before continuing.");
      return;
    }

    const confirmations: Record<Decision, string> = {
      start_review: "Start reviewing this application?",
      approve: "Approve this application and verify the applicant's role?",
      reject: "Reject this application?",
      request_changes: "Return this application for corrections?",
    };

    if (!window.confirm(confirmations[decision])) {
      return;
    }

    setLoading(decision);

    try {
      const supabase = createClient();

      const { data, error: rpcError } = await supabase.rpc(
        "admin_decide_kyc",
        {
          p_submission_id: submissionId,
          p_decision: decision,
          p_review_notes: notes.trim() || null,
        }
      );

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      if (!data || data.success !== true) {
        throw new Error("The administrator decision could not be confirmed.");
      }

      const successMessages: Record<Decision, string> = {
        start_review: "Application successfully moved to under review.",
        approve: "Application approved. The applicant's role is now verified.",
        reject: "Application rejected successfully.",
        request_changes: "Application returned for corrections successfully.",
      };

      setMessage(successMessages[decision]);
      setNotes("");

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(null);
    }
  }

  const buttonClass =
    "rounded-lg px-5 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50";

  if (!canReview) {
    return (
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-[#102D4B]">
          Administrator Decision
        </h2>

        <p className="mt-3 text-sm text-slate-600">
          This application has already been processed. Its current KYC status
          is{" "}
          <strong className="capitalize">
            {status.replaceAll("_", " ")}
          </strong>.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <p className="text-sm font-semibold text-[#1686A2]">
          ADMINISTRATOR CONTROLS
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#102D4B]">
          Verification Decision
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Review the applicant's documents before making a decision.
          Rejection and correction requests require an explanation.
        </p>
      </div>

      <div className="mt-5">
        <label
          htmlFor="administrator-notes"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Administrator notes
        </label>

        <textarea
          id="administrator-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={4}
          maxLength={3000}
          placeholder="Enter review observations, rejection reasons or required corrections..."
          className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-800 outline-none transition focus:border-[#1686A2] focus:ring-2 focus:ring-[#1686A2]/20"
          disabled={loading !== null}
        />

        <p className="mt-1 text-right text-xs text-slate-400">
          {notes.length}/3000 characters
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {message}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {status === "pending" && (
          <button
            type="button"
            onClick={() => handleDecision("start_review")}
            disabled={loading !== null}
            className={`${buttonClass} bg-[#1686A2] hover:bg-[#126d83]`}
          >
            {loading === "start_review" ? "Processing..." : "Start Review"}
          </button>
        )}

        <button
          type="button"
          onClick={() => handleDecision("approve")}
          disabled={loading !== null}
          className={`${buttonClass} bg-[#239B55] hover:bg-[#187a40]`}
        >
          {loading === "approve" ? "Approving..." : "Approve Application"}
        </button>

        <button
          type="button"
          onClick={() => handleDecision("request_changes")}
          disabled={loading !== null}
          className={`${buttonClass} bg-[#D9A12E] hover:bg-[#b88720]`}
        >
          {loading === "request_changes"
            ? "Processing..."
            : "Request Corrections"}
        </button>

        <button
          type="button"
          onClick={() => handleDecision("reject")}
          disabled={loading !== null}
          className={`${buttonClass} bg-red-600 hover:bg-red-700`}
        >
          {loading === "reject" ? "Rejecting..." : "Reject Application"}
        </button>
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-500">
        All decisions are checked against administrator permissions by the
        database. Approval grants verification only for this particular role.
      </p>
    </section>
  );
}
