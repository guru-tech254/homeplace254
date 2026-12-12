
"use client";

import dynamic from "next/dynamic";

type PropertyMapProps = {
  lat: number;
  lng: number;
  locationLabel: string;
};

const PropertyMapContent = dynamic(
  () => import("@/components/maps/PropertyMapContent"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[350px] items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500">
        Loading property map...
      </div>
    ),
  }
);

export default function PropertyMap({
  lat,
  lng,
  locationLabel,
}: PropertyMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY;

  if (!apiKey) {
    return (
      <div className="flex h-[350px] items-center justify-center rounded-xl bg-slate-100 p-6 text-center text-sm text-slate-600">
        Geoapify API key is not configured. Check your .env.local file.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <PropertyMapContent
        lat={lat}
        lng={lng}
        locationLabel={locationLabel}
        apiKey={apiKey}
      />
    </div>
  );
}
