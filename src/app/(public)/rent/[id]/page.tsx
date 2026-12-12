
import PropertyMap from "@/components/maps/PropertyMap";
import FavoriteButton from "@/components/property/FavoriteButton";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";

const properties = [
  {
    id: 1,
    title: "Modern Family Apartment",
    location: "Kilimani, Nairobi",
    county: "Nairobi",
    type: "Apartment",
    coordinates: { lat: -1.2921, lng: 36.7875 },
    bedrooms: 3,
    bathrooms: 2,
    price: 65000,
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85",
    ],
    description:
      "A modern family apartment with spacious living areas, comfortable bedrooms and a convenient location in Kilimani. Ideal for families and professionals looking for comfortable city living.",
    amenities: [
      "Spacious living room",
      "Fitted kitchen",
      "Built-in wardrobes",
      "Secure parking",
      "24-hour security",
      "Water supply",
    ],
  },
  {
    id: 2,
    title: "Beautiful Two Bedroom Home",
    location: "Ruiru, Kiambu",
    county: "Kiambu",
    coordinates: { lat: -1.1450, lng: 36.9600 },
    type: "House",
    bedrooms: 2,
    bathrooms: 1,
    price: 30000,
    images: [
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",
    ],
    description:
      "A comfortable two-bedroom home in Ruiru, suitable for anyone seeking a welcoming residential environment with convenient access to local amenities.",
    amenities: [
      "Two bedrooms",
      "Private kitchen",
      "Parking",
      "Secure compound",
      "Water supply",
    ],
  },
  {
    id: 3,
    title: "Executive One Bedroom Apartment",
    location: "Westlands, Nairobi",
    county: "Nairobi",
    coordinates: { lat: -1.2670, lng: 36.8100 },
    type: "Apartment",
    bedrooms: 1,
    bathrooms: 1,
    price: 45000,
    images: [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
    ],
    description:
      "An executive one-bedroom apartment concept in Westlands, designed for convenient urban living and easy access to business and lifestyle destinations.",
    amenities: [
      "Modern living area",
      "Fitted kitchen",
      "Built-in wardrobes",
      "Secure access",
      "Parking",
    ],
  },
  {
    id: 4,
    title: "Coastal Living Apartment",
    location: "Nyali, Mombasa",
    county: "Mombasa",
    coordinates: { lat: -4.0435, lng: 39.7060 },
    type: "Apartment",
    bedrooms: 2,
    bathrooms: 2,
    price: 55000,
    images: [
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
    ],
    description:
      "A two-bedroom coastal apartment concept in Nyali, offering comfortable spaces for relaxed residential living.",
    amenities: [
      "Two bedrooms",
      "Two bathrooms",
      "Modern kitchen",
      "Parking",
      "Secure compound",
    ],
  },
  {
    id: 5,
    title: "Affordable Studio Bedsitter",
    location: "Kasarani, Nairobi",
    county: "Nairobi",
    coordinates: { lat: -1.2210, lng: 36.8970 },
    type: "Bedsitter",
    bedrooms: 0,
    bathrooms: 1,
    price: 12000,
    images: [
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
    ],
    description:
      "A compact studio living space concept in Kasarani, suitable for someone looking for an affordable and practical home.",
    amenities: [
      "Open-plan living space",
      "Private bathroom",
      "Kitchenette",
      "Secure access",
    ],
  },
  {
    id: 6,
    title: "Spacious Family Home",
    location: "Milimani, Kisumu",
    county: "Kisumu",
    	coordinates: { lat: -0.0917, lng: 34.7680 },
    type: "House",
    bedrooms: 4,
    bathrooms: 3,
    price: 80000,
    images: [
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1000&q=85",
    ],
    description:
      "A spacious four-bedroom family home concept in Milimani, Kisumu, with generous living areas and a comfortable residential setting.",
    amenities: [
      "Four bedrooms",
      "Three bathrooms",
      "Spacious living room",
      "Private kitchen",
      "Parking",
      "Secure compound",
    ],
  },
];

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function PropertyPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-20 text-center text-slate-600">
          Loading property details...
        </div>
      }
    >
      <PropertyDetails params={params} />
    </Suspense>
  );
}

async function PropertyDetails({ params }: PageProps) {
  const { id } = await params;
  const property = properties.find((item) => item.id === Number(id));

  if (!property) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <Link
          href="/rent"
          className="font-semibold text-[#087f8c] hover:underline"
        >
          ← Back to rental properties
        </Link>

        <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">
              RENTAL PROPERTY
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#102d43] sm:text-4xl">
              {property.title}
            </h1>
            <p className="mt-3 text-slate-600">
              <span aria-hidden="true">📍</span> {property.location},{" "}
              {property.county}
            </p>
          </div>

          <div>
  <p className="text-sm text-slate-500">Monthly rent</p>
  <p className="text-3xl font-extrabold text-[#087f8c]">
    KSh {property.price.toLocaleString("en-KE")}
  </p>

  <FavoriteButton propertyId={property.id} />
</div>
        </div>

        {/* PROPERTY PHOTOS */}
        <div className="mt-8 grid gap-3 overflow-hidden rounded-2xl md:grid-cols-2">
          <div
            className="h-72 bg-cover bg-center md:h-[440px]"
            style={{ backgroundImage: `url('${property.images[0]}')` }}
            role="img"
            aria-label={`${property.title} main property photograph`}
          />

          <div className="grid grid-cols-2 gap-3">
            {property.images.slice(1, 3).map((image, index) => (
              <div
                key={image}
                className="min-h-40 bg-cover bg-center md:min-h-0"
                style={{ backgroundImage: `url('${image}')` }}
                role="img"
                aria-label={`${property.title} photograph ${index + 2}`}
              />
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          {/* PROPERTY INFORMATION */}
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-[#102d43]">
                Property overview
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-slate-500">Property type</p>
                  <p className="mt-1 font-semibold">{property.type}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Bedrooms</p>
                  <p className="mt-1 font-semibold">
                    {property.bedrooms === 0
                      ? "Studio"
                      : property.bedrooms}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Bathrooms</p>
                  <p className="mt-1 font-semibold">
                    {property.bathrooms}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-[#102d43]">
                About this property
              </h2>
              <p className="mt-4 leading-8 text-slate-600">
                {property.description}
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-[#102d43]">
                Property amenities
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-3">
                    <span className="text-[#087f8c]">✓</span>
                    <span className="text-slate-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </section>
            
<section className="rounded-2xl border border-slate-200 bg-white p-6">
  <h2 className="text-xl font-bold text-[#102d43]">
    Property location
  </h2>

  <p className="mb-5 mt-2 text-sm text-slate-600">
    Explore the approximate location of this property.
  </p>

  {property.coordinates ? (
    <PropertyMap
      lat={property.coordinates.lat}
      lng={property.coordinates.lng}
      locationLabel={`${property.location}, ${property.county}`}
    />
  ) : (
    <div className="flex min-h-48 items-center justify-center rounded-xl bg-slate-100 p-6 text-center">
      <div>
        <p className="font-semibold text-slate-700">
          Location coordinates not yet available
        </p>
        <p className="mt-2 text-sm text-slate-500">
          The map will appear when approximate GPS coordinates
          have been provided.
        </p>
      </div>
    </div>
  )}
</section>

          </div>

          {/* CONTACT AND VIEWING */}
          <aside>
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">
                MONTHLY RENT
              </p>

              <p className="mt-2 text-3xl font-extrabold text-[#087f8c]">
                KSh {property.price.toLocaleString("en-KE")}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {property.location}
              </p>

              <div className="my-6 border-t border-slate-200" />

              <h2 className="text-lg font-bold text-[#102d43]">
                Interested in this property?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Sign in or create an account to proceed with a viewing
                request.
              </p>

              <Link
                href={`/register?intent=viewing&property=${property.id}`}
                className="mt-6 block rounded-lg bg-[#087f8c] px-5 py-4 text-center font-bold text-white transition hover:bg-[#066b76]"
              >
                Request a Viewing
              </Link>

              <Link
                href="/login"
                className="mt-3 block rounded-lg border border-[#102d43] px-5 py-4 text-center font-semibold text-[#102d43] transition hover:bg-slate-50"
              >
                Sign In
              </Link>

              <p className="mt-5 text-center text-xs leading-5 text-slate-400">
                Demonstration property. Availability and landlord details
                have not yet been verified.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
