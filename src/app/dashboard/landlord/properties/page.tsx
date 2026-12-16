
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  Building2,
  Plus,
  MapPin,
  BedDouble,
  Bath,
  CalendarDays,
  House,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type Property = {
  id: string;
  title: string;
  property_type: string;
  location: string;
  county_id: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  created_at: string;
};

type PropertyListing = {
  property_id: string;
  listing_type: string;
  price: number;
  currency: string;
  status: string;
  is_featured: boolean;
  published_at: string | null;
};

function formatPrice(price: number, currency: string) {
  return `${currency} ${Number(price).toLocaleString("en-KE")}`;
}

function statusStyles(status: string) {
  switch (status) {
    case "published":
      return "bg-green-50 text-green-800 border border-green-200";
    case "pending_review":
      return "bg-amber-50 text-amber-800 border border-amber-200";
    case "rejected":
      return "bg-red-50 text-red-800 border border-red-200";
    case "rented":
    case "sold":
      return "bg-blue-50 text-blue-800 border border-blue-200";
    case "archived":
      return "bg-slate-100 text-slate-700 border border-slate-200";
    default:
      return "bg-slate-50 text-slate-700 border border-slate-200";
  }
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function PropertiesLoading() {
  return (
    <main className="min-h-screen bg-[#F7F9FB]">
      <div className="bg-[#102D4C] px-5 py-4 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="font-bold tracking-wider text-[#D9A12E]">
            HOMEPLACE254
          </p>
          <h1 className="mt-2 text-xl font-bold text-white">
            Loading your properties...
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <p className="text-slate-600">
          Please wait while we retrieve your property portfolio.
        </p>
      </div>
    </main>
  );
}

async function LandlordPropertiesContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <main className="min-h-screen bg-[#F7F9FB] p-6 sm:p-10">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mb-3 text-red-600" size={30} />

          <h1 className="text-xl font-bold text-[#102D4C]">
            Authentication required
          </h1>

          <p className="mt-2 text-slate-600">
            Please sign in to access your properties.
          </p>

          <Link
            href="/login"
            className="mt-6 inline-flex rounded-lg bg-[#087F8C] px-6 py-3 font-semibold text-white transition hover:bg-[#066B76]"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  const { data: role, error: roleError } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", user.id)
    .eq("role", "landlord")
    .eq("is_verified", true)
    .maybeSingle();

  if (roleError || !role) {
    return (
      <main className="min-h-screen bg-[#F7F9FB] p-6 sm:p-10">
        <div className="mx-auto max-w-4xl rounded-2xl border border-[#D9A12E]/40 bg-white p-8 shadow-sm">
          <AlertCircle className="mb-3 text-[#D28A00]" size={30} />

          <h1 className="text-xl font-bold text-[#102D4C]">
            Landlord verification required
          </h1>

          <p className="mt-2 text-slate-600">
            Your verified landlord account is required to manage properties.
          </p>

          <Link
            href="/dashboard"
            className="mt-6 inline-flex rounded-lg bg-[#087F8C] px-6 py-3 font-semibold text-white transition hover:bg-[#066B76]"
          >
            Return to dashboard
          </Link>
        </div>
      </main>
    );
  }

  const { data: properties, error: propertiesError } = await supabase
    .from("properties")
    .select(
      "id, title, property_type, location, county_id, bedrooms, bathrooms, created_at"
    )
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (propertiesError) {
    return (
      <main className="min-h-screen bg-[#F7F9FB] p-6 sm:p-10">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mb-3 text-red-600" size={30} />

          <h1 className="text-xl font-bold text-[#102D4C]">
            Unable to load your properties
          </h1>

          <p className="mt-2 text-slate-600">
            {propertiesError.message}
          </p>
        </div>
      </main>
    );
  }

  const propertyRecords = (properties ?? []) as Property[];
  const propertyIds = propertyRecords.map((property) => property.id);

  let listingRecords: PropertyListing[] = [];
  let listingError: string | null = null;

  if (propertyIds.length > 0) {
    const { data: listings, error } = await supabase
      .from("property_listings")
      .select(
        "property_id, listing_type, price, currency, status, is_featured, published_at"
      )
      .in("property_id", propertyIds)
      .order("created_at", { ascending: false });

    if (error) {
      listingError = error.message;
    } else {
      listingRecords = (listings ?? []) as PropertyListing[];
    }
  }

  const listingsByProperty = new Map<string, PropertyListing[]>();

  for (const listing of listingRecords) {
    const existing = listingsByProperty.get(listing.property_id) ?? [];
    existing.push(listing);
    listingsByProperty.set(listing.property_id, existing);
  }

  const publishedCount = listingRecords.filter(
    (listing) => listing.status === "published"
  ).length;

  const pendingCount = listingRecords.filter(
    (listing) =>
      listing.status === "pending_review" ||
      listing.status === "draft"
  ).length;

  return (
    <main className="min-h-screen bg-[#F7F9FB] text-[#102D4C]">

      {/* Full-width compact HomePlace254 header */}
      <header className="w-full bg-[#102D4C] shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            href="/"
            aria-label="HomePlace254 homepage"
            className="inline-flex items-center rounded-lg bg-white px-2 py-1"
          >
            <Image
              src="/brand/homeplace254-original-logo.webp"
              alt="HomePlace254 - Your Link to Your Next Home"
              width={260}
              height={146}
              priority
              className="h-auto w-[160px] object-contain sm:w-[190px]"
            />
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-[#299D55]/50 bg-[#299D55]/15 px-4 py-2">
            <ShieldCheck size={18} className="text-[#55C77B]" />

            <span className="text-sm font-semibold text-white">
              Verified Landlord
            </span>
          </div>
        </div>

        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />
      </header>

      {/* Centered page content */}
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">

        {/* Page heading */}
        <section className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#087F8C]">
              Landlord Workspace
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102D4C] sm:text-4xl">
              My Properties
            </h1>

            <p className="mt-2 max-w-xl text-slate-600">
              Manage your property portfolio, create listings and keep track
              of your properties across Kenya.
            </p>
          </div>

          <Link
            href="/dashboard/landlord/properties/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#066B76] hover:shadow-md"
          >
            <Plus size={20} />
            Add Property
          </Link>
        </section>

        {/* Property statistics */}
        <section className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E9ED] border-t-4 border-t-[#087F8C] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                Total Properties
              </p>

              <Building2 size={24} className="text-[#087F8C]" />
            </div>

            <p className="mt-4 text-3xl font-extrabold text-[#102D4C]">
              {propertyRecords.length}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Properties in your portfolio
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E9ED] border-t-4 border-t-[#299D55] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                Published Listings
              </p>

              <House size={24} className="text-[#299D55]" />
            </div>

            <p className="mt-4 text-3xl font-extrabold text-[#102D4C]">
              {publishedCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Listings currently published
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E9ED] border-t-4 border-t-[#D9A12E] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                Drafts / Awaiting Review
              </p>

              <CalendarDays size={24} className="text-[#D9A12E]" />
            </div>

            <p className="mt-4 text-3xl font-extrabold text-[#102D4C]">
              {pendingCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Listings not yet published
            </p>
          </div>
        </section>

        {listingError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load listing information: {listingError}
          </div>
        )}

        {/* Property portfolio */}
        <section className="mt-11">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#102D4C]">
                Your Property Portfolio
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                All properties registered under your landlord account.
              </p>
            </div>

            <span className="rounded-full bg-[#102D4C]/5 px-4 py-2 text-sm font-semibold text-[#102D4C]">
              {propertyRecords.length} properties
            </span>
          </div>

          {propertyRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D9A12E] bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#087F8C]/10">
                <Building2 size={40} className="text-[#087F8C]" />
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#102D4C]">
                Your property portfolio starts here
              </h3>

              <p className="mx-auto mt-3 max-w-md text-slate-500">
                Add your first property to HomePlace254 and start managing
                your property portfolio from one central dashboard.
              </p>

              <Link
                href="/dashboard/landlord/properties/new"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-7 py-3.5 font-bold text-white transition hover:bg-[#066B76]"
              >
                <Plus size={19} />
                Add Your First Property
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {propertyRecords.map((property) => {
                const propertyListings =
                  listingsByProperty.get(property.id) ?? [];

                return (
                  <article
                    key={property.id}
                    className="overflow-hidden rounded-2xl border border-[#E5E9ED] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-[#102D4C] via-[#087F8C] to-[#D9A12E]">
                      <Building2
                        size={58}
                        strokeWidth={1.5}
                        className="text-white/90"
                      />

                      <span className="absolute bottom-3 left-4 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold capitalize text-white backdrop-blur-sm">
                        {property.property_type.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-bold text-[#102D4C]">
                        {property.title}
                      </h3>

                      <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                        <MapPin size={16} className="shrink-0 text-[#087F8C]" />
                        {property.location}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1.5">
                          <BedDouble size={17} className="text-[#087F8C]" />
                          {property.bedrooms ?? 0} bedrooms
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Bath size={17} className="text-[#087F8C]" />
                          {property.bathrooms ?? 0} bathrooms
                        </span>
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <p className="mb-3 text-sm font-bold text-[#102D4C]">
                          Property Listings
                        </p>

                        {propertyListings.length === 0 ? (
                          <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                            No listing created yet.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {propertyListings.map((listing, index) => (
                              <div
                                key={`${listing.property_id}-${listing.listing_type}-${index}`}
                                className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-sm font-semibold capitalize text-slate-700">
                                    For {listing.listing_type}
                                  </span>

                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles(listing.status)}`}
                                  >
                                    {formatStatus(listing.status)}
                                  </span>
                                </div>

                                <p className="mt-2 font-bold text-[#087F8C]">
                                  {formatPrice(
                                    listing.price,
                                    listing.currency
                                  )}
                                  {listing.listing_type === "rent"
                                    ? " / month"
                                    : ""}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <p className="text-xs text-slate-400">
                          Added{" "}
                          {new Date(property.created_at).toLocaleDateString(
                            "en-KE"
                          )}
                        </p>

                        <Link
                          href={`/dashboard/landlord/properties/${property.id}`}
                          className="mt-4 inline-flex items-center gap-2 font-bold text-[#087F8C] transition hover:text-[#D9A12E]"
                        >
                          Manage Property
                          <ArrowRight size={17} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Full-width compact HomePlace254 footer */}
      <footer className="mt-8 w-full bg-[#102D4C] text-center">
        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />

        <div className="mx-auto max-w-7xl px-6 py-5">
          <p className="text-base font-extrabold tracking-wide text-white">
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

export default function LandlordPropertiesPage() {
  return (
    <Suspense fallback={<PropertiesLoading />}>
      <LandlordPropertiesContent />
    </Suspense>
  );
}
