
import RentalResultsView from "@/components/property/RentalResultsView";
import { Suspense } from "react";
import Link from "next/link";

const properties = [
  {
    id: 1,
    title: "Modern Family Apartment",
    location: "Kilimani, Nairobi",
    county: "Nairobi",
    coordinates: { lat: -1.2921, lng: 36.7875 },
    type: "apartment",
    bedrooms: 3,
    bathrooms: 2,
    price: 65000,
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
    featured: true,
  },
  {
    id: 2,
    title: "Beautiful Two Bedroom Home",
    location: "Ruiru, Kiambu",
    county: "Kiambu",
    coordinates: { lat: -1.1450, lng: 36.9600 },
    type: "house",
    bedrooms: 2,
    bathrooms: 1,
    price: 30000,
    image:
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1000&q=85",
    featured: false,
  },
  {
    id: 3,
    title: "Executive One Bedroom Apartment",
    location: "Westlands, Nairobi",
    county: "Nairobi",
    coordinates: { lat: -1.2670, lng: 36.8100 },
    type: "apartment",
    bedrooms: 1,
    bathrooms: 1,
    price: 45000,
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
    featured: true,
  },
  {
    id: 4,
    title: "Coastal Living Apartment",
    location: "Nyali, Mombasa",
    county: "Mombasa",
    coordinates: { lat: -4.0435, lng: 39.7060 },
    type: "apartment",
    bedrooms: 2,
    bathrooms: 2,
    price: 55000,
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85",
    featured: false,
  },
  {
    id: 5,
    title: "Affordable Studio Bedsitter",
    location: "Kasarani, Nairobi",
    county: "Nairobi",
    coordinates: { lat: -1.2210, lng: 36.8970 },
    type: "bedsitter",
    bedrooms: 0,
    bathrooms: 1,
    price: 12000,
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
    featured: false,
  },
  {
    id: 6,
    title: "Spacious Family Home",
    location: "Milimani, Kisumu",
    county: "Kisumu",
    coordinates: { lat: -0.0917, lng: 34.7680 },
    type: "house",
    bedrooms: 4,
    bathrooms: 3,
    price: 80000,
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",
    featured: true,
  },
];

type RentPageProps = {
  searchParams: Promise<{
    location?: string;
    type?: string;
    min?: string;
    max?: string;
  }>;
};

export default function RentPage({
  searchParams,
}: RentPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-5 py-20 text-center">
          Loading rental properties...
        </div>
      }
    >
      <RentResults searchParams={searchParams} />
    </Suspense>
  );
}

async function RentResults({
  searchParams,
}: RentPageProps) {
  const params = await searchParams;

  const location = params.location?.trim() ?? "";
  const type = params.type ?? "";

  const minValue = params.min?.trim()
    ? Number(params.min)
    : 0;

  const maxValue = params.max?.trim()
    ? Number(params.max)
    : Infinity;

  const min = Number.isFinite(minValue) ? minValue : 0;
  const max = Number.isFinite(maxValue) ? maxValue : Infinity;

  const filteredProperties = properties.filter((property) => {
    const matchesLocation =
      !location ||
      property.location.toLowerCase().includes(location.toLowerCase()) ||
      property.county.toLowerCase().includes(location.toLowerCase());

    const matchesType = !type || property.type === type;
    const matchesMin = property.price >= min;
    const matchesMax = property.price <= max;

    return (
      matchesLocation &&
      matchesType &&
      matchesMin &&
      matchesMax
    );
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* PAGE INTRO */}
      <section className="bg-[#102d43] px-5 py-14 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-widest text-[#e7bd66]">
            HOMEPLACE254 RENTALS
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-5xl">
            Find a place to call home.
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-200">
            Explore houses, apartments and rental opportunities across
            Kenya. Your next home could be closer than you think.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-white/10 px-4 py-2">
              Apartments
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2">
              Family homes
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2">
              Bedsitters
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2">
              Across Kenya
            </span>
          </div>
        </div>
      </section>

      {/* SEARCH AND FILTERS */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <form
          action="/rent"
          method="GET"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#102d43]">
              Search rental properties
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Narrow your search to find the right property.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-semibold"
              >
                Location
              </label>

              <input
                id="location"
                name="location"
                defaultValue={location}
                placeholder="e.g. Nairobi, Ruiru"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#087f8c] focus:ring-2 focus:ring-[#087f8c]/20"
              />
            </div>

            <div>
              <label
                htmlFor="type"
                className="mb-2 block text-sm font-semibold"
              >
                Property type
              </label>

              <select
                id="type"
                name="type"
                defaultValue={type}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-[#087f8c]"
              >
                <option value="">All property types</option>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="bedsitter">Bedsitter</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="min"
                className="mb-2 block text-sm font-semibold"
              >
                Minimum rent (KSh)
              </label>

              <input
                id="min"
                name="min"
                type="number"
                min="0"
                defaultValue={params.min ?? ""}
                placeholder="No minimum"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#087f8c]"
              />
            </div>

            <div>
              <label
                htmlFor="max"
                className="mb-2 block text-sm font-semibold"
              >
                Maximum rent (KSh)
              </label>

              <input
                id="max"
                name="max"
                type="number"
                min="0"
                defaultValue={params.max ?? ""}
                placeholder="No maximum"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#087f8c]"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-lg bg-[#087f8c] px-8 py-3 font-bold text-white transition hover:bg-[#066b76]"
            >
              Search Rentals →
            </button>

            <Link
              href="/rent"
              className="rounded-lg border border-slate-300 px-8 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Clear Filters
            </Link>
          </div>
        </form>
      </section>

      {/* PROPERTY RESULTS */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">
              AVAILABLE RENTALS
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#102d43] sm:text-3xl">
              Explore rental properties
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Showing {filteredProperties.length} sample properties
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          These are demonstration listings for the initial design.
          They are not verified or currently available rental offers.
        </div>

        {/* MAP AND LIST RESULTS */}
        <RentalResultsView properties={filteredProperties} />
      </section>
    </main>
  );
}
