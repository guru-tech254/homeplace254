
"use client";

import { useEffect, useState } from "react";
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
  const [supabase] = useState(() => createClient());

  const [uploading, setUploading] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [uploadedDocuments, setUploadedDocuments] = useState<
    UploadedDocument[]
  >([]);

  useEffect(() => {
    let cancelled = false;

    async function loadCurrentDocuments() {
      const { data, error } = await supabase
        .from("kyc_documents")
        .select("document_type, original_filename")
        .eq("kyc_submission_id", submissionId)
        .eq("is_current", true);

      if (error) {
        console.error("Could not load current KYC documents:", error.message);
        return;
      }

      if (cancelled || !data) return;

      const currentDocuments: UploadedDocument[] = data.flatMap((document) => {
        const requirement = requirements.find(
          (item) => item.document_type === document.document_type
        );

        if (!requirement) return [];

        return [
          {
            requirementId: requirement.id,
            fileName: document.original_filename,
          },
        ];
      });

      setUploadedDocuments(currentDocuments);
    }

    void loadCurrentDocuments();

    return () => {
      cancelled = true;
    };
  }, [submissionId, requirements, supabase]);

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

    let uploadedStoragePath: string | null = null;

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

      const { data: submission, error: submissionError } = await supabase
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

      uploadedStoragePath = `${user.id}/${submission.id}/${safeName}`;

      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .upload(uploadedStoragePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (storageError) {
        throw new Error(`Storage upload failed: ${storageError.message}`);
      }

      const { data, error: replacementError } = await supabase.rpc(
        "replace_kyc_document",
        {
          p_submission_id: submission.id,
          p_document_type: requirement.document_type,
          p_original_filename: file.name,
          p_storage_path: uploadedStoragePath,
          p_mime_type: file.type,
          p_file_size_bytes: file.size,
        }
      );

      if (replacementError) {
        throw new Error(
          `Document replacement failed: ${replacementError.message}`
        );
      }

      const result = data as {
        success?: boolean;
        document_id?: string;
        replaced_count?: number;
      } | null;

      if (!result?.success || !result.document_id) {
        throw new Error(
          "The replacement could not be confirmed by the server."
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
        [requirement.id]:
          result.replaced_count && result.replaced_count > 0
            ? "Document replaced successfully. Previous versions have been preserved."
            : "Document uploaded successfully.",
      }));
    } catch (error) {
      if (uploadedStoragePath) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([uploadedStoragePath]);

        if (cleanupError) {
          console.error(
            "Storage cleanup failed:",
            cleanupError.message
          );
        }
      }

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

            {uploaded && (
              <div className="mt-3 rounded-lg bg-green-50 p-3">
                <p className="text-sm font-semibold text-green-800">
                  Current document
                </p>
                <p className="mt-1 break-all text-sm text-green-700">
                  {uploaded.fileName}
                </p>
              </div>
            )}

            <p className="mt-3 text-xs text-slate-500">
              Uploading a replacement preserves the previous document in
              your verification history.
            </p>

            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              disabled={uploading !== null}
              onChange={(event) => {
                const file = event.target.files?.[0];
                void handleUpload(requirement, file);
                event.target.value = "";
              }}
              className="mt-3 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-teal-50 file:px-4 file:py-2 file:font-semibold file:text-teal-800 hover:file:bg-teal-100 disabled:opacity-50"
            />

            {uploading === requirement.id && (
              <p className="mt-3 text-sm text-teal-700">
                Uploading and replacing document...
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
