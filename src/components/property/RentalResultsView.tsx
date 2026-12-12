
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import "leaflet/dist/leaflet.css";

import RentalPropertyCard from "@/components/property/RentalPropertyCard";

type RentalProperty = {
  id: number;
  title: string;
  location: string;
  county: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  price: number;
  image: string;
  featured: boolean;
  coordinates: {
    lat: number;
    lng: number;
  };
};

type Props = {
  properties: RentalProperty[];
};

const RentalMapContent = dynamic(
  () => import("@/components/property/RentalMapContent"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[500px] items-center justify-center bg-slate-100 text-sm text-slate-500">
        Loading rental map...
      </div>
    ),
  }
);

export default function RentalResultsView({ properties }: Props) {
  const [view, setView] = useState<"list" | "map">("list");

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {properties.length} properties found
        </p>

        <div className="flex rounded-lg border border-slate-300 bg-white p-1">
          <button
            type="button"
            onClick={() => setView("list")}
            className={`rounded-md px-5 py-2 text-sm font-semibold ${
              view === "list"
                ? "bg-[#102d43] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            List View
          </button>

          <button
            type="button"
            onClick={() => setView("map")}
            className={`rounded-md px-5 py-2 text-sm font-semibold ${
              view === "map"
                ? "bg-[#102d43] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Map View
          </button>
        </div>
      </div>

      {properties.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <h3 className="text-xl font-bold text-[#102d43]">
            No matching properties found
          </h3>

          <p className="mt-3 text-slate-500">
            Try changing your location, property type or budget.
          </p>

          <Link
            href="/rent"
            className="mt-6 inline-block rounded-lg bg-[#087f8c] px-6 py-3 font-semibold text-white"
          >
            Clear search
          </Link>
        </div>
      ) : view === "list" ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <RentalPropertyCard
              key={property.id}
              property={property}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <RentalMapContent properties={properties} />

          <p className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            Map markers indicate approximate neighbourhood locations for
            demonstration listings, not exact property addresses.
          </p>
        </div>
      )}
    </div>
  );
}
