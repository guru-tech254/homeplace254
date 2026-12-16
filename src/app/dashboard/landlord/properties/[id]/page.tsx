
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  ShieldCheck,
  Pencil,
  ClipboardList,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import PropertyPhotoManager from "./PropertyPhotoManager";

type PageProps = {
  params: Promise<{ id: string }>;
};

type PropertyMedia = {
  id: string;
  media_url: string;
  media_type: string | null;
  display_order: number | null;
  created_at: string;
};

type PropertyPhoto = PropertyMedia & {
  signedUrl: string | null;
};

function LoadingState() {
  return (
    <main className="min-h-screen bg-[#F7F9FB]">
      <header className="h-24 animate-pulse bg-[#102D4C]" />

      <div className="mx-auto max-w-7xl space-y-5 px-5 py-10">
        <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    </main>
  );
}

async function PropertyManagementContent({ params }: PageProps) {
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  // AUTHENTICATION
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // VERIFIED LANDLORD CHECK
  const { data: landlordRole, error: roleError } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", user.id)
    .eq("role", "landlord")
    .eq("is_verified", true)
    .maybeSingle();

  if (roleError || !landlordRole) {
    redirect("/dashboard");
  }

  // PROPERTY OWNERSHIP CHECK
  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (propertyError || !property) {
    notFound();
  }

  // LISTING INFORMATION
  const { data: listings, error: listingError } = await supabase
    .from("property_listings")
    .select(
      "id, listing_type, price, currency, status, is_featured, created_at"
    )
    .eq("property_id", property.id)
    .order("created_at", { ascending: false });

  const latestListing = listings?.[0];

  const price = latestListing
    ? new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: latestListing.currency || "KES",
        maximumFractionDigits: 0,
      }).format(Number(latestListing.price))
    : "Not set";

  // PROPERTY PHOTOS
  const {
    data: mediaRecords,
    error: mediaError,
  } = await supabase
    .from("property_media")
    .select("id, media_url, media_type, display_order, created_at")
    .eq("property_id", property.id)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  const media = (mediaRecords ?? []) as PropertyMedia[];

  // Generate temporary signed URLs because the bucket is private.
  const photos: PropertyPhoto[] = await Promise.all(
    media.map(async (item) => {
      const { data, error } = await supabase.storage
        .from("homeplace254-properties")
        .createSignedUrl(item.media_url, 60 * 60);

      return {
        ...item,
        signedUrl: error ? null : data?.signedUrl ?? null,
      };
    })
  );

  return (
    <main className="min-h-screen bg-[#F7F9FB] text-[#102D4C]">
      {/* HEADER */}
      <header className="w-full bg-[#102D4C] shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            href="/"
            aria-label="HomePlace254 homepage"
            className="rounded-lg bg-white px-2 py-1"
          >
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254"
              width={260}
              height={146}
              priority
              className="h-auto w-[160px] object-contain sm:w-[190px]"
            />
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-[#299D55]/50 bg-[#299D55]/15 px-3 py-2">
            <ShieldCheck size={17} className="text-[#55C77B]" />

            <span className="text-sm font-semibold text-white">
              Verified Landlord
            </span>
          </div>
        </div>

        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />
      </header>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
        <Link
          href="/dashboard/landlord/properties"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#087F8C] transition hover:text-[#D9A12E]"
        >
          <ArrowLeft size={17} />
          Back to My Properties
        </Link>

        {/* PROPERTY HEADING */}
        <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#087F8C]">
              Property Management
            </p>

            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              {property.title}
            </h1>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={16} className="shrink-0 text-[#087F8C]" />

              <span>
                {property.location}
                {property.address ? ` · ${property.address}` : ""}
              </span>
            </p>
          </div>

          <span className="rounded-full bg-amber-100 px-4 py-2 text-xs font-bold capitalize text-amber-800">
            {latestListing?.status ?? "No listing"}
          </span>
        </div>

        {/* PROPERTY SUMMARY */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Property Overview</h2>

            <span className="rounded-lg bg-[#087F8C]/10 px-3 py-1.5 text-xs font-bold capitalize text-[#087F8C]">
              {property.property_type}
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Bedrooms
              </p>

              <p className="mt-1 flex items-center gap-2 font-bold">
                <BedDouble size={18} className="text-[#087F8C]" />
                {property.bedrooms ?? 0}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Bathrooms
              </p>

              <p className="mt-1 flex items-center gap-2 font-bold">
                <Bath size={18} className="text-[#087F8C]" />
                {property.bathrooms ?? 0}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Listing purpose
              </p>

              <p className="mt-1 font-bold capitalize">
                {latestListing?.listing_type ?? "Not set"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Asking price
              </p>

              <p className="mt-1 font-bold">{price}</p>
            </div>
          </div>

          {property.description && (
            <div className="mt-7 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-bold">Description</h3>

              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
                {property.description}
              </p>
            </div>
          )}

          {property.amenities?.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-bold">Amenities</h3>

              <div className="mt-3 flex flex-wrap gap-2">
                {property.amenities.map((amenity: string) => (
                  <span
                    key={amenity}
                    className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium capitalize text-slate-700"
                  >
                    {amenity.replaceAll("_", " ")}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* PROPERTY PHOTO MANAGER */}
        {mediaError ? (
          <section className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-700">
              Unable to load property photos.
            </p>

            <p className="mt-1 text-xs text-red-600">
              {mediaError.message}
            </p>
          </section>
        ) : (
          <div className="mt-7">
            <PropertyPhotoManager
              propertyId={property.id}
              userId={user.id}
              initialPhotos={photos}
            />
          </div>
        )}

        {/* LISTING MANAGEMENT */}
        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3">
            <ClipboardList size={22} className="text-[#087F8C]" />

            <h2 className="text-lg font-bold">Listing Management</h2>
          </div>

          {listingError ? (
            <p className="mt-4 text-sm text-red-600">
              Unable to load listing information: {listingError.message}
            </p>
          ) : listings?.length ? (
            <div className="mt-5 space-y-3">
              {listings.map((listing) => (
                <div
                  key={listing.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                >
                  <div>
                    <p className="font-semibold capitalize">
                      {listing.listing_type} listing
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {new Intl.NumberFormat("en-KE", {
                        style: "currency",
                        currency: listing.currency || "KES",
                        maximumFractionDigits: 0,
                      }).format(Number(listing.price))}
                    </p>
                  </div>

                  <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold capitalize text-amber-800">
                    {listing.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No listing has been created for this property.
            </p>
          )}
        </section>

        {/* PROPERTY EDITING */}
        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">
                Property Details
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Update your property information, location, rooms and amenities.
              </p>
            </div>

            <Link
              href={`/dashboard/landlord/properties/${property.id}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#087F8C] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#066873] focus:outline-none focus:ring-2 focus:ring-[#087F8C] focus:ring-offset-2"
            >
              <Pencil size={17} />
              Edit Property
            </Link>
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="mt-10 w-full bg-[#102D4C] text-center">
        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />

        <div className="mx-auto max-w-7xl px-6 py-5">
          <p className="text-base font-extrabold text-white">
            HomePlace254
          </p>

          <p className="mt-1 text-xs font-medium text-[#D9A12E]">
            YOUR LINK TO YOUR NEXT HOME
          </p>

          <p className="mt-2 text-xs text-slate-300">
            Every Property. Every Possibility.
          </p>

          <p className="mt-1 text-xs text-slate-400">
            © {new Date().getFullYear()} HomePlace254. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

export default function PropertyManagementPage({ params }: PageProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <PropertyManagementContent params={params} />
    </Suspense>
  );
}
