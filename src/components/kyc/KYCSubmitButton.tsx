
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  submissionId: string;
};

export default function KYCSubmitButton({ submissionId }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit() {
    if (submitting) return;

    setSubmitting(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in again.");
      }

      const { error } = await supabase.rpc(
        "submit_kyc_application",
        {
          p_submission_id: submissionId,
        }
      );

      if (error) {
        throw new Error(error.message);
      }

      setMessage("Your application was submitted successfully.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-6 border-t pt-5">
      <p className="mb-4 text-sm text-slate-600">
        Make sure all required documents are uploaded before submitting.
      </p>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={submitting}
        className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit for Verification"}
      </button>

      {message && (
        <p
          role="status"
          className={`mt-4 text-sm ${
            message.includes("successfully")
              ? "text-green-700"
              : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
