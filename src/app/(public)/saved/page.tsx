
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const properties = [
  {
    id: 1,
    title: "Modern Family Apartment",
    location: "Kilimani, Nairobi",
    type: "apartment",
    bedrooms: 3,
    bathrooms: 2,
    price: 65000,
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: 2,
    title: "Beautiful Two Bedroom Home",
    location: "Ruiru, Kiambu",
    type: "house",
    bedrooms: 2,
    bathrooms: 1,
    price: 30000,
    image:
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: 3,
    title: "Executive One Bedroom Apartment",
    location: "Westlands, Nairobi",
    type: "apartment",
    bedrooms: 1,
    bathrooms: 1,
    price: 45000,
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: 4,
    title: "Coastal Living Apartment",
    location: "Nyali, Mombasa",
    type: "apartment",
    bedrooms: 2,
    bathrooms: 2,
    price: 55000,
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: 5,
    title: "Affordable Studio Bedsitter",
    location: "Kasarani, Nairobi",
    type: "bedsitter",
    bedrooms: 0,
    bathrooms: 1,
    price: 12000,
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: 6,
    title: "Spacious Family Home",
    location: "Milimani, Kisumu",
    type: "house",
    bedrooms: 4,
    bathrooms: 3,
    price: 80000,
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",
  },
];

export default function SavedPropertiesPage() {
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("homeplace254:favorites") || "[]"
      );

      if (Array.isArray(saved)) {
        setSavedIds(
          saved.filter(
            (id): id is number =>
              typeof id === "number" &&
              properties.some((property) => property.id === id)
          )
        );
      }
    } catch {
      setSavedIds([]);
    }

    setLoaded(true);
  }, []);

  function removeFavorite(id: number) {
    const updated = savedIds.filter((savedId) => savedId !== id);

    localStorage.setItem(
      "homeplace254:favorites",
      JSON.stringify(updated)
    );

    setSavedIds(updated);
  }

  const savedProperties = properties.filter((property) =>
    savedIds.includes(property.id)
  );

  if (!loaded) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-20 text-center">
        Loading your saved properties...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">
            HOMEPLACE254
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-[#102d43] sm:text-4xl">
            Your Saved Properties
          </h1>

          <p className="mt-3 text-slate-600">
            Keep track of the homes you love and revisit them whenever
            you're ready.
          </p>

          <p className="mt-4 font-semibold text-[#087f8c]">
            {savedProperties.length} saved{" "}
            {savedProperties.length === 1 ? "property" : "properties"}
          </p>
        </div>

        {savedProperties.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedProperties.map((property) => (
              <article
                key={property.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <Link
                  href={`/rent/${property.id}`}
                  className="relative block h-60"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                      backgroundImage: `url('${property.image}')`,
                    }}
                  />
                </Link>

                <div className="p-5">
                  <p className="text-sm text-slate-500">
                    {property.location}
                  </p>

                  <Link href={`/rent/${property.id}`}>
                    <h2 className="mt-2 text-xl font-bold text-[#102d43] hover:text-[#087f8c]">
                      {property.title}
                    </h2>
                  </Link>

                  <div className="mt-4 flex gap-4 text-sm text-slate-600">
                    <span>
                      {property.bedrooms === 0
                        ? "Studio"
                        : `${property.bedrooms} Bedrooms`}
                    </span>
                    <span>{property.bathrooms} Bathrooms</span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        Monthly rent
                      </p>
                      <p className="text-lg font-extrabold text-[#087f8c]">
                        KSh {property.price.toLocaleString("en-KE")}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFavorite(property.id)}
                      className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="text-5xl text-slate-300">♡</div>

            <h2 className="mt-5 text-2xl font-bold text-[#102d43]">
              No saved properties yet
            </h2>

            <p className="mt-3 text-slate-500">
              Browse rentals and tap the heart on properties you like.
            </p>

            <Link
              href="/rent"
              className="mt-7 inline-block rounded-lg bg-[#087f8c] px-7 py-3 font-bold text-white transition hover:bg-[#066b76]"
            >
              Explore Rentals
            </Link>
          </div>
        )}

        <div className="mt-10">
          <Link
            href="/rent"
            className="font-semibold text-[#087f8c] hover:underline"
          >
            ← Back to rental properties
          </Link>
        </div>
      </div>
    </main>
  );
}
