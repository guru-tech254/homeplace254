
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type RentalProperty = {
  id: number;
  title: string;
  location: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  price: number;
  image: string;
  featured: boolean;
};

export default function RentalPropertyCard({
  property,
}: {
  property: RentalProperty;
}) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("homeplace254:favorites") || "[]"
    ) as number[];

    setIsSaved(saved.includes(property.id));
  }, [property.id]);

  function toggleFavorite() {
    const saved = JSON.parse(
      localStorage.getItem("homeplace254:favorites") || "[]"
    ) as number[];

    let updated: number[];

    if (saved.includes(property.id)) {
      updated = saved.filter((id) => id !== property.id);
    } else {
      updated = [...saved, property.id];
    }

    localStorage.setItem(
      "homeplace254:favorites",
      JSON.stringify(updated)
    );

    setIsSaved(updated.includes(property.id));
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-60 overflow-hidden">
        <Link
          href={`/rent/${property.id}`}
          aria-label={`View ${property.title}`}
          className="absolute inset-0 z-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
            style={{
              backgroundImage: `url('${property.image}')`,
            }}
          />
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {property.featured && (
          <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#e7bd66] px-3 py-1 text-xs font-bold text-[#102d43]">
            FEATURED
          </span>
        )}

        <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-[#102d43]">
          {property.type}
        </span>

        <button
          type="button"
          onClick={toggleFavorite}
          aria-label={
            isSaved ? "Remove from saved properties" : "Save property"
          }
          aria-pressed={isSaved}
          className={`absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full shadow-md transition hover:scale-110 ${
            isSaved
              ? "bg-rose-600 text-white"
              : "bg-white text-slate-700 hover:text-rose-600"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill={isSaved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
            />
          </svg>
        </button>
      </div>

      <div className="p-5">
        <Link href={`/rent/${property.id}`} className="block">
          <p className="text-sm text-slate-500">
            {property.location}
          </p>

          <h3 className="mt-2 text-xl font-bold text-[#102d43] hover:text-[#087f8c]">
            {property.title}
          </h3>
        </Link>

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
          <span>
            {property.bedrooms === 0
              ? "Studio"
              : `${property.bedrooms} Bedrooms`}
          </span>
          <span>{property.bathrooms} Bathrooms</span>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-500">Monthly rent</p>
            <p className="text-xl font-extrabold text-[#087f8c]">
              KSh {property.price.toLocaleString("en-KE")}
            </p>
          </div>

          <span className="text-sm font-semibold text-slate-400">
            Demo
          </span>
        </div>
      </div>
    </article>
  );
}
