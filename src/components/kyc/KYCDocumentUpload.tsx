
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type KYCDocumentUploadProps = {
  submissionId: string;
  userId: string;
  requirements: {
    id: string;
    document_type: string;
    label: string;
    is_required: boolean;
    allowed_mime_types: string[];
    max_file_size_bytes: number;
  }[];
};

type UploadedDocument = {
  requirementId: string;
  fileName: string;
};

const BUCKET = "homeplace254-kyc";

export default function KYCDocumentUpload({
  submissionId,
  userId,
  requirements,
}: KYCDocumentUploadProps) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [uploadedDocuments, setUploadedDocuments] = useState<
    UploadedDocument[]
  >([]);

  const supabase = createClient();

  async function handleUpload(
    requirement: KYCDocumentUploadProps["requirements"][number],
    file?: File
  ) {
    if (!file) return;

    setMessages((previous) => ({
      ...previous,
      [requirement.id]: "",
    }));

    if (!requirement.allowed_mime_types.includes(file.type)) {
      setMessages((previous) => ({
        ...previous,
        [requirement.id]: "Please select an allowed PDF, JPG or PNG file.",
      }));
      return;
    }

    if (file.size > requirement.max_file_size_bytes) {
      setMessages((previous) => ({
        ...previous,
        [requirement.id]: "This file exceeds the permitted file size.",
      }));
      return;
    }

    setUploading(requirement.id);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user || user.id !== userId) {
        throw new Error(
          "Your session could not be verified. Please log in again."
        );
      }

      const { data: submission, error: submissionError } =
        await supabase
          .from("kyc_submissions")
          .select("id, status")
          .eq("id", submissionId)
          .eq("user_id", user.id)
          .maybeSingle();

      if (submissionError || !submission) {
        throw new Error(
          "Your verification submission could not be found."
        );
      }

      if (
        submission.status !== "draft" &&
        submission.status !== "changes_requested"
      ) {
        throw new Error(
          "This submission is no longer accepting uploads."
        );
      }

      const extension = file.name.split(".").pop()?.toLowerCase();

      if (!extension || !["pdf", "jpg", "jpeg", "png"].includes(extension)) {
        throw new Error("Unsupported file extension.");
      }

      const safeName = `${crypto.randomUUID()}.${extension}`;
      const storagePath = `${user.id}/${submission.id}/${safeName}`;

      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (storageError) {
        throw new Error(`Storage upload failed: ${storageError.message}`);
      }

      const { error: metadataError } = await supabase
        .from("kyc_documents")
        .insert({
          kyc_submission_id: submission.id,
          document_type: requirement.document_type,
          original_filename: file.name,
          storage_path: storagePath,
          mime_type: file.type,
          file_size_bytes: file.size,
          status: "pending",
        });

      if (metadataError) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([storagePath]);

        if (cleanupError) {
          console.error("Storage cleanup failed:", cleanupError.message);
        }

        throw new Error(
          `Document record could not be saved: ${metadataError.message}`
        );
      }

      setUploadedDocuments((previous) => [
        ...previous.filter(
          (document) => document.requirementId !== requirement.id
        ),
        {
          requirementId: requirement.id,
          fileName: file.name,
        },
      ]);

      setMessages((previous) => ({
        ...previous,
        [requirement.id]: "Document uploaded successfully.",
      }));
    } catch (error) {
      setMessages((previous) => ({
        ...previous,
        [requirement.id]:
          error instanceof Error
            ? error.message
            : "An unexpected upload error occurred.",
      }));
    } finally {
      setUploading(null);
    }
  }

  return (
    <div className="mt-6 space-y-5">
      {requirements.map((requirement) => {
        const uploaded = uploadedDocuments.find(
          (document) => document.requirementId === requirement.id
        );

        return (
          <div
            key={requirement.id}
            className="rounded-xl border border-slate-200 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-slate-900">
                {requirement.label}
              </h4>

              <span className="text-xs text-slate-500">
                {requirement.is_required ? "Required" : "Optional"}
              </span>
            </div>

            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              disabled={uploading !== null}
              onChange={(event) => {
                const file = event.target.files?.[0];
                void handleUpload(requirement, file);
                event.target.value = "";
              }}
              className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-teal-50 file:px-4 file:py-2 file:font-semibold file:text-teal-800 hover:file:bg-teal-100 disabled:opacity-50"
            />

            {uploading === requirement.id && (
              <p className="mt-3 text-sm text-teal-700">
                Uploading document...
              </p>
            )}

            {uploaded && (
              <p className="mt-3 text-sm text-green-700">
                <span className="font-semibold">Uploaded:</span>{" "}
                {uploaded.fileName}
              </p>
            )}

            {messages[requirement.id] && (
              <p
                role="status"
                aria-live="polite"
                className={`mt-3 text-sm ${
                  messages[requirement.id].includes("successfully")
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {messages[requirement.id]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
