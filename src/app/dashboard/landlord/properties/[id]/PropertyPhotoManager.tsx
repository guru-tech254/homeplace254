
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Images,
  Loader2,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Upload,
  X,
  ShieldCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type PropertyPhoto = {
  id: string;
  media_url: string;
  media_type: string | null;
  display_order: number | null;
  created_at: string;
  signedUrl: string | null;
};

type Props = {
  propertyId: string;
  userId: string;
  initialPhotos: PropertyPhoto[];
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function PropertyPhotoManager({
  propertyId,
  userId,
  initialPhotos,
}: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState(initialPhotos);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [busyPhotoId, setBusyPhotoId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");

  useEffect(() => {
    setPhotos(initialPhotos);
  }, [initialPhotos]);

  function selectFiles(fileList: FileList | null) {
    if (!fileList) return;

    setError("");
    setMessage("");

    const incoming = Array.from(fileList);
    const validFiles: File[] = [];

    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          `${file.name}: Only JPEG, PNG and WebP images are accepted.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name}: The maximum file size is 10 MB.`);
        continue;
      }

      validFiles.push(file);
    }

    setSelectedFiles((previous) => [
      ...previous,
      ...validFiles,
    ]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  }

  async function uploadPhotos() {
    if (selectedFiles.length === 0 || uploading) return;

    setUploading(true);
    setError("");
    setMessage("");

    const supabase = createClient();
    const filesToUpload = [...selectedFiles];

    let successfulUploads = 0;
    const failures: string[] = [];

    for (let index = 0; index < filesToUpload.length; index++) {
      const file = filesToUpload[index];

      setUploadStatus(
        `Uploading photo ${index + 1} of ${filesToUpload.length}: ${file.name}`
      );

      const extension =
        file.type === "image/jpeg"
          ? "jpg"
          : file.type === "image/png"
            ? "png"
            : "webp";

      // Match the existing Storage RLS policy:
      // user_id/property_id/filename
      const storagePath =
        `${userId}/${propertyId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("homeplace254-properties")
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        failures.push(`${file.name}: ${uploadError.message}`);
        continue;
      }

      const { error: insertError } = await supabase
        .from("property_media")
        .insert({
          property_id: propertyId,
          media_url: storagePath,
          media_type: "image",
          display_order: photos.length + successfulUploads,
        });

      if (insertError) {
        await supabase.storage
          .from("homeplace254-properties")
          .remove([storagePath]);

        failures.push(`${file.name}: ${insertError.message}`);
        continue;
      }

      successfulUploads++;
    }

    setUploading(false);
    setUploadStatus("");

    if (successfulUploads > 0) {
      setSelectedFiles([]);
      setMessage(
        `${successfulUploads} photo${successfulUploads === 1 ? "" : "s"} uploaded successfully.`
      );

      router.refresh();
    }

    if (failures.length > 0) {
      setError(failures.join("\n"));
    }
  }

  async function deletePhoto(photo: PropertyPhoto) {
    if (busyPhotoId || uploading) return;

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this property photo?"
    );

    if (!confirmed) return;

    setBusyPhotoId(photo.id);
    setError("");
    setMessage("");

    const supabase = createClient();

    const { error: databaseError } = await supabase
      .from("property_media")
      .delete()
      .eq("id", photo.id)
      .eq("property_id", propertyId);

    if (databaseError) {
      setError(databaseError.message);
      setBusyPhotoId(null);
      return;
    }

    setPhotos((previous) =>
      previous.filter((item) => item.id !== photo.id)
    );

    const { error: storageError } = await supabase.storage
      .from("homeplace254-properties")
      .remove([photo.media_url]);

    if (storageError) {
      setError(
        `The photo record was removed, but its storage file could not be deleted: ${storageError.message}`
      );
    } else {
      setMessage("Photo deleted successfully.");
    }

    setBusyPhotoId(null);
    router.refresh();
  }

  async function movePhoto(index: number, direction: -1 | 1) {
    if (busyPhotoId || uploading) return;

    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= photos.length) {
      return;
    }

    const previousPhotos = [...photos];
    const reordered = [...photos];

    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    setPhotos(reordered);
    setBusyPhotoId("reordering");
    setError("");
    setMessage("");

    const supabase = createClient();

    const updates = reordered.map((photo, order) =>
      supabase
        .from("property_media")
        .update({ display_order: order })
        .eq("id", photo.id)
        .eq("property_id", propertyId)
    );

    const results = await Promise.all(updates);

    const failedUpdate = results.find((result) => result.error);

    if (failedUpdate?.error) {
      setPhotos(previousPhotos);
      setError(
        `Unable to update photo order: ${failedUpdate.error.message}`
      );
    } else {
      setMessage("Photo order updated.");
      router.refresh();
    }

    setBusyPhotoId(null);
  }

  return (
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#087F8C]/10">
            <ImagePlus size={23} className="text-[#087F8C]" />
          </div>

          <div>
            <h2 className="text-lg font-bold">Property Photos</h2>
            <p className="text-sm text-slate-500">
              Upload and organize your property photos.
            </p>
          </div>
        </div>

        <span className="rounded-full bg-[#087F8C]/10 px-3 py-1.5 text-xs font-bold text-[#087F8C]">
          {photos.length} {photos.length === 1 ? "photo" : "photos"}
        </span>
      </div>

      {/* EXISTING PHOTOS */}
      {photos.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                {photo.signedUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.signedUrl}
                    alt={`Property photo ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                    <Images size={30} />
                    <span className="text-xs">Image unavailable</span>
                  </div>
                )}

                {busyPhotoId === photo.id && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <Loader2 className="animate-spin text-white" size={30} />
                  </div>
                )}
              </div>

              <div className="p-3">
                <p className="text-sm font-semibold text-[#102D4C]">
                  Photo {index + 1}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => movePhoto(index, -1)}
                      disabled={
                        index === 0 ||
                        busyPhotoId !== null ||
                        uploading
                      }
                      aria-label="Move photo earlier"
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowLeft size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => movePhoto(index, 1)}
                      disabled={
                        index === photos.length - 1 ||
                        busyPhotoId !== null ||
                        uploading
                      }
                      aria-label="Move photo later"
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => deletePhoto(photo)}
                    disabled={busyPhotoId !== null || uploading}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-9 text-center">
          <Images className="mx-auto text-[#087F8C]" size={38} />

          <p className="mt-3 font-semibold text-[#102D4C]">
            No property photos yet
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Select photos below to start building your gallery.
          </p>
        </div>
      )}

      {/* FILE SELECTION */}
      <div className="mt-7 border-t border-slate-100 pt-6">
        <h3 className="font-bold text-[#102D4C]">
          Add New Photos
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          JPEG, PNG or WebP. Maximum 10 MB per image.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(event) => selectFiles(event.target.files)}
          className="hidden"
          disabled={uploading}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#087F8C] px-5 py-3 text-sm font-semibold text-[#087F8C] transition hover:bg-[#087F8C]/5 disabled:opacity-50"
        >
          <ImagePlus size={18} />
          Choose Photos
        </button>

        {/* SELECTED PREVIEWS */}
        {selectedFiles.length > 0 && (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="text-sm font-bold">
                Selected photos ({selectedFiles.length})
              </h4>

              <button
                type="button"
                onClick={() => setSelectedFiles([])}
                disabled={uploading}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Clear selection
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {selectedFiles.map((file, index) => (
                <SelectedPhotoPreview
                  key={`${file.name}-${index}`}
                  file={file}
                  onRemove={() => removeSelectedFile(index)}
                  disabled={uploading}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={uploadPhotos}
              disabled={uploading || selectedFiles.length === 0}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#087F8C] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#066873] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload {selectedFiles.length}{" "}
                  {selectedFiles.length === 1 ? "Photo" : "Photos"}
                </>
              )}
            </button>
          </div>
        )}

        {uploadStatus && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#087F8C]/10 p-3 text-sm font-medium text-[#087F8C]">
            <Loader2 size={17} className="animate-spin" />
            {uploadStatus}
          </div>
        )}

        {message && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700"
          >
            {message}
          </p>
        )}

        {error && (
          <pre
            role="alert"
            className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </pre>
        )}
      </div>

      {/* SECURITY NOTE */}
      <div className="mt-6 rounded-xl border border-[#087F8C]/20 bg-[#087F8C]/5 p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-[#087F8C]"
          />

          <div>
            <p className="text-sm font-semibold text-[#102D4C]">
              Secure photo storage
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              Photos are stored in the private HomePlace254 property
              storage bucket. Access is controlled by Supabase security
              policies.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function SelectedPhotoPreview({
  file,
  onRemove,
  disabled,
}: {
  file: File;
  onRemove: () => void;
  disabled: boolean;
}) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200">
      {previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt={file.name}
          className="aspect-square w-full object-cover"
        />
      )}

      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${file.name}`}
        className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow hover:bg-red-50 disabled:opacity-50"
      >
        <X size={16} />
      </button>

      <div className="truncate bg-white px-2 py-2 text-xs text-slate-600">
        {file.name}
      </div>
    </div>
  );
}
