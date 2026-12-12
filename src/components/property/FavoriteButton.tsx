
"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "homeplace254:favorites";

export default function FavoriteButton({
  propertyId,
}: {
  propertyId: number;
}) {
  const [isSaved, setIsSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function loadFavorites() {
      try {
        const saved = JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "[]"
        );

        setIsSaved(
          Array.isArray(saved) && saved.includes(propertyId)
        );
      } catch {
        setIsSaved(false);
      }

      setLoaded(true);
    }

    loadFavorites();

    window.addEventListener("storage", loadFavorites);

    return () => {
      window.removeEventListener("storage", loadFavorites);
    };
  }, [propertyId]);

  function toggleFavorite() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      const current: number[] = Array.isArray(saved)
        ? saved.filter((id): id is number => typeof id === "number")
        : [];

      const updated = current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setIsSaved(updated.includes(propertyId));
    } catch {
      console.error("Unable to update saved properties.");
    }
  }

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      disabled={!loaded}
      aria-label={isSaved ? "Remove saved property" : "Save property"}
      aria-pressed={isSaved}
      className={`mt-4 inline-flex items-center gap-2 rounded-lg border px-5 py-3 font-semibold transition ${
        isSaved
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-slate-300 bg-white text-[#102d43] hover:border-rose-300 hover:text-rose-600"
      } disabled:cursor-wait disabled:opacity-60`}
    >
      <svg
        viewBox="0 0 24 24"
        fill={isSaved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
        />
      </svg>

      {isSaved ? "Saved Property" : "Save Property"}
    </button>
  );
}
