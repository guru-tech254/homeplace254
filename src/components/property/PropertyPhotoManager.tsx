
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  Upload,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type PropertyPhoto = {
  id: string;
  media_url: string;
  signedUrl: string;
  display_order: number;
};

type Preview = {
  name: string;
  url: string;
};

const BUCKET = "homeplace254-properties";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PHOTOS = 20;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function PropertyPhotoManager({
  propertyId,
  initialPhotos,
}: {
  propertyId: string;
  initialPhotos: PropertyPhoto[];
}) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const nextPreviews = selectedFiles.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setPreviews(nextPreviews);

    return () => {
      nextPreviews.forEach((preview) =>
        URL.revokeObjectURL(preview.url)
      );
    };
  }, [selectedFiles]);

  function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    setError("");
    setMessage("");

    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    if (photos.length + files.length > MAX_PHOTOS) {
      setError(
        `You can have a maximum of ${MAX_PHOTOS} photos per property.`
      );
      event.target.value = "";
      return;
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          `${file.name} is not supported. Use JPEG, PNG or WebP images.`
        );
        event.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(
          `${file.name} exceeds the 10 MB file-size limit.`
        );
        event.target.value = "";
        return;
      }
    }

    setSelectedFiles(files);
    event.target.value = "";
  }

  async function uploadPhotos() {
    if (!selectedFiles.length || busy) return;

    setBusy(true);
    setError("");
    setMessage("");

    const supabase = createClient();
    const uploadedPhotos: PropertyPhoto[] = [];

    try {
      for (let index = 0; index < selectedFiles.length; index++) {
        const file = selectedFiles[index];

        setProgress(
          `Uploading photo ${index + 1} of ${selectedFiles.length}...`
        );

        const safeName = file.name
          .replace(/[^a-zA-Z0-9._-]/g, "_")
          .slice(-100);

        const storagePath =
          `${(await supabase.auth.getUser()).data.user?.id}/${propertyId}/${crypto.randomUUID()}-${safeName}`;

        if (storagePath.startsWith("undefined/")) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(storagePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: signedImage, error: signedError } =
          await supabase.storage
            .from(BUCKET)
            .createSignedUrl(storagePath, 3600);

        if (signedError || !signedImage?.signedUrl) {
          await supabase.storage.from(BUCKET).remove([storagePath]);
          throw new Error(
            signedError?.message ?? "Unable to prepare the uploaded image."
          );
        }

        const displayOrder = photos.length + uploadedPhotos.length;

        const { data: mediaRecord, error: databaseError } =
          await supabase
            .from("property_media")
            .insert({
              property_id: propertyId,
              media_url: storagePath,
              media_type: "image",
              display_order: displayOrder,
            })
            .select("id, media_url, display_order")
            .single();

        if (databaseError || !mediaRecord) {
          await supabase.storage.from(BUCKET).remove([storagePath]);

          throw new Error(
            databaseError?.message ?? "Unable to save the photo record."
          );
        }

        uploadedPhotos.push({
          ...mediaRecord,
          signedUrl: signedImage.signedUrl,
        });
      }

      setPhotos((current) => [...current, ...uploadedPhotos]);
      setSelectedFiles([]);
      setMessage(
        `${uploadedPhotos.length} photo(s) uploaded successfully.`
      );
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "An unexpected error occurred during upload."
      );

      if (uploadedPhotos.length) {
        setPhotos((current) => [...current, ...uploadedPhotos]);
        setSelectedFiles([]);
        setMessage(
          `${uploadedPhotos.length} photo(s) uploaded before the error occurred.`
        );
      }
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  async function removePhoto(photo: PropertyPhoto) {
    if (busy) return;

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this property photo?"
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { error: databaseError } = await supabase
        .from("property_media")
        .delete()
        .eq("id", photo.id)
        .eq("property_id", propertyId);

      if (databaseError) {
        throw new Error(databaseError.message);
      }

      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([photo.media_url]);

      setPhotos((current) =>
        current.filter((item) => item.id !== photo.id)
      );

      if (storageError) {
        setError(
          "The photo record was removed, but its storage file could not be deleted. Please contact support."
        );
      } else {
        setMessage("Photo deleted successfully.");
      }
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : "Unable to delete this photo."
      );
    } finally {
      setBusy(false);
    }
  }

  async function movePhoto(index: number, direction: -1 | 1) {
    if (busy) return;

    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= photos.length) return;

    const reordered = [...photos];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const results = await Promise.all(
        reordered.map((photo, order) =>
          supabase
            .from("property_media")
            .update({ display_order: order })
            .eq("id", photo.id)
            .eq("property_id", propertyId)
        )
      );

      const failedUpdate = results.find((result) => result.error);

      if (failedUpdate?.error) {
        throw new Error(failedUpdate.error.message);
      }

      setPhotos(
        reordered.map((photo, order) => ({
          ...photo,
          display_order: order,
        }))
      );

      setMessage("Photo order updated.");
    } catch (orderError) {
      setError(
        orderError instanceof Error
          ? orderError.message
          : "Unable to update photo order."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">
          {photos.length} of {MAX_PHOTOS} photos uploaded
        </p>

        <span className="text-xs text-slate-500">
          JPEG, PNG or WebP · Maximum 10 MB each
        </span>
      </div>

      {photos.length > 0 ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                <Image
                  src={photo.signedUrl}
                  alt={`Property photo ${index + 1}`}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />

                {index === 0 && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#D9A12E] px-3 py-1 text-xs font-bold text-[#102D4C]">
                    Main photo
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 p-3">
                <span className="text-xs font-semibold text-slate-600">
                  Photo {index + 1}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => movePhoto(index, -1)}
                    disabled={busy || index === 0}
                    aria-label="Move photo left"
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowLeft size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => movePhoto(index, 1)}
                    disabled={busy || index === photos.length - 1}
                    aria-label="Move photo right"
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowRight size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => removePhoto(photo)}
                    disabled={busy}
                    aria-label="Delete photo"
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
          <ImagePlus
            className="mx-auto text-[#087F8C]"
            size={36}
          />
          <p className="mt-3 font-semibold">
            No property photos uploaded yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Add clear photos to help customers discover this property.
          </p>
        </div>
      )}

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label className="block text-sm font-bold text-[#102D4C]">
          Select property photos
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={busy || photos.length >= MAX_PHOTOS}
          onChange={handleFileSelection}
          className="mt-3 block w-full cursor-pointer text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-[#087F8C] file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-[#066B76] disabled:opacity-50"
        />

        {previews.length > 0 && (
          <div className="mt-5">
            <p className="mb-3 text-sm font-bold text-[#102D4C]">
              Selected photos preview
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {previews.map((preview, index) => (
                <div
                  key={`${preview.name}-${index}`}
                  className="overflow-hidden rounded-lg border border-slate-200 bg-white"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <Image
                      src={preview.url}
                      alt={preview.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <p className="truncate p-2 text-xs text-slate-600">
                    {preview.name}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={uploadPhotos}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-5 py-3 text-sm font-bold text-white hover:bg-[#066B76] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Upload size={17} />
                )}
                {busy ? "Uploading..." : "Upload Selected Photos"}
              </button>

              <button
                type="button"
                onClick={() => setSelectedFiles([])}
                disabled={busy}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}

        {busy && progress && (
          <p className="mt-3 text-sm font-semibold text-[#087F8C]">
            {progress}
          </p>
        )}
      </div>
    </div>
  );
}
