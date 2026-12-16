
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Home,
  MapPin,
  Plus,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

type Property = {
  id: string;
  title: string;
  property_type: string;
  location: string;
};

type PropertyListing = {
  id: string;
  property_id: string;
  listing_type: string;
  price: number | string;
  currency: string;
  status: string;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
};

const statuses = [
  "all",
  "draft",
  "pending_review",
  "published",
  "rejected",
  "rented",
  "sold",
  "archived",
] as const;

type ListingStatus = (typeof statuses)[number];

function formatPrice(price: number | string, currency: string) {
  return `${currency} ${Number(price).toLocaleString("en-KE")}`;
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function statusStyles(status: string) {
  switch (status) {
    case "published":
      return "border border-green-200 bg-green-50 text-green-800";
    case "pending_review":
      return "border border-amber-200 bg-amber-50 text-amber-800";
    case "rejected":
      return "border border-red-200 bg-red-50 text-red-800";
    case "rented":
    case "sold":
      return "border border-blue-200 bg-blue-50 text-blue-800";
    case "archived":
      return "border border-slate-200 bg-slate-100 text-slate-700";
    default:
      return "border border-slate-200 bg-slate-50 text-slate-700";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "published":
      return CheckCircle2;
    case "pending_review":
      return Clock3;
    case "rejected":
      return XCircle;
    default:
      return FileText;
  }
}

function ListingsLoading() {
  return (
    <main className="min-h-screen bg-[#F7F9FB]">
      <header className="w-full bg-[#102D4C] px-5 py-4 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="font-bold tracking-wider text-[#D9A12E]">
            HOMEPLACE254
          </p>
          <h1 className="mt-2 text-xl font-bold text-white">
            Loading your listings...
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <p className="text-slate-600">
          Please wait while we retrieve your property listings.
        </p>
      </div>
    </main>
  );
}

async function LandlordListingsContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await connection();

  const params = await searchParams;
  const requestedStatus = params.status;

  const activeStatus: ListingStatus = statuses.includes(
    requestedStatus as ListingStatus
  )
    ? (requestedStatus as ListingStatus)
    : "all";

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
            Please sign in to access your listings.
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
            Your verified landlord account is required to manage listings.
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
    .select("id, title, property_type, location")
    .eq("owner_id", user.id);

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
        "id, property_id, listing_type, price, currency, status, is_featured, published_at, created_at"
      )
      .in("property_id", propertyIds)
      .order("created_at", { ascending: false });

    if (error) {
      listingError = error.message;
    } else {
      listingRecords = (listings ?? []) as PropertyListing[];
    }
  }

  const propertiesById = new Map(
    propertyRecords.map((property) => [property.id, property])
  );

  const counts: Record<ListingStatus, number> = {
    all: listingRecords.length,
    draft: 0,
    pending_review: 0,
    published: 0,
    rejected: 0,
    rented: 0,
    sold: 0,
    archived: 0,
  };

  for (const listing of listingRecords) {
    if (listing.status in counts && listing.status !== "all") {
      counts[listing.status as Exclude<ListingStatus, "all">]++;
    }
  }

  const visibleListings =
    activeStatus === "all"
      ? listingRecords
      : listingRecords.filter(
          (listing) => listing.status === activeStatus
        );

  const filterLabels: Record<ListingStatus, string> = {
    all: "All Listings",
    draft: "Drafts",
    pending_review: "Pending Review",
    published: "Published",
    rejected: "Rejected",
    rented: "Rented",
    sold: "Sold",
    archived: "Archived",
  };

  return (
    <main className="min-h-screen bg-[#F7F9FB] text-[#102D4C]">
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

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <Link
          href="/dashboard/landlord"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#087F8C] transition hover:text-[#D9A12E]"
        >
          <ArrowLeft size={17} />
          Back to Landlord Dashboard
        </Link>

        <section className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#087F8C]">
              Landlord Workspace
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102D4C] sm:text-4xl">
              Property Listings
            </h1>

            <p className="mt-2 max-w-2xl text-slate-600">
              Manage the rental and sale advertisements associated with your
              registered properties.
            </p>
          </div>

          <Link
            href="/dashboard/landlord/properties"
            className="inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#066B76] hover:shadow-md"
          >
            <Plus size={20} />
            View My Properties
          </Link>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E5E9ED] border-t-4 border-t-[#087F8C] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                All Listings
              </p>
              <FileText size={23} className="text-[#087F8C]" />
            </div>
            <p className="mt-4 text-3xl font-extrabold">
              {counts.all}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Total listing records
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E9ED] border-t-4 border-t-[#299D55] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                Published
              </p>
              <CheckCircle2 size={23} className="text-[#299D55]" />
            </div>
            <p className="mt-4 text-3xl font-extrabold">
              {counts.published}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Currently visible listings
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E9ED] border-t-4 border-t-[#D9A12E] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                Awaiting Review
              </p>
              <Clock3 size={23} className="text-[#D9A12E]" />
            </div>
            <p className="mt-4 text-3xl font-extrabold">
              {counts.pending_review}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Submitted for approval
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E9ED] border-t-4 border-t-slate-400 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                Drafts
              </p>
              <CalendarDays size={23} className="text-slate-500" />
            </div>
            <p className="mt-4 text-3xl font-extrabold">
              {counts.draft}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Not yet submitted
            </p>
          </div>
        </section>

        {listingError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load listing information: {listingError}
          </div>
        )}

        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-[#102D4C]">
              Manage Your Listings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a status to filter your property listings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => (
              <Link
                key={status}
                href={
                  status === "all"
                    ? "/dashboard/landlord/listings"
                    : `/dashboard/landlord/listings?status=${status}`
                }
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold capitalize transition ${
                  activeStatus === status
                    ? "border-[#102D4C] bg-[#102D4C] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-[#087F8C] hover:text-[#087F8C]"
                }`}
              >
                {filterLabels[status]}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeStatus === status
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {counts[status]}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-7">
          {listingError ? null : visibleListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D9A12E] bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#087F8C]/10">
                <Building2 size={40} className="text-[#087F8C]" />
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#102D4C]">
                {activeStatus === "all"
                  ? "No listings created yet"
                  : `No ${filterLabels[activeStatus].toLowerCase()} listings`}
              </h3>

              <p className="mx-auto mt-3 max-w-lg text-slate-500">
                {activeStatus === "all"
                  ? "Your property listings will appear here once they have been created."
                  : "There are currently no listings in this status. Try another filter to view your other listings."}
              </p>

              <Link
                href="/dashboard/landlord/properties"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-7 py-3.5 font-bold text-white transition hover:bg-[#066B76]"
              >
                <Home size={19} />
                View My Properties
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {visibleListings.map((listing) => {
                const property = propertiesById.get(listing.property_id);
                const StatusIcon = getStatusIcon(listing.status);

                if (!property) {
                  return null;
                }

                return (
                  <article
                    key={listing.id}
                    className="overflow-hidden rounded-2xl border border-[#E5E9ED] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-[#102D4C] via-[#087F8C] to-[#D9A12E]">
                      <Building2
                        size={55}
                        strokeWidth={1.5}
                        className="text-white/90"
                      />

                      {listing.is_featured && (
                        <span className="absolute right-4 top-4 rounded-full bg-[#D9A12E] px-3 py-1 text-xs font-bold text-[#102D4C]">
                          Featured
                        </span>
                      )}

                      <span className="absolute bottom-3 left-4 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold capitalize text-white backdrop-blur-sm">
                        {property.property_type.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-[#087F8C]/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#087F8C]">
                          For {listing.listing_type}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles(listing.status)}`}
                        >
                          <StatusIcon size={13} />
                          {formatStatus(listing.status)}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-[#102D4C]">
                        {property.title}
                      </h3>

                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                        <MapPin
                          size={16}
                          className="shrink-0 text-[#087F8C]"
                        />
                        {property.location}
                      </p>

                      <div className="mt-5 rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Listing Price
                        </p>

                        <p className="mt-1 text-xl font-extrabold text-[#087F8C]">
                          {formatPrice(listing.price, listing.currency)}
                          {listing.listing_type === "rent" && (
                            <span className="ml-1 text-xs font-medium text-slate-500">
                              / month
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-400">
                        <span>
                          Created{" "}
                          {new Date(listing.created_at).toLocaleDateString(
                            "en-KE"
                          )}
                        </span>

                        {listing.published_at && (
                          <span>
                            Published{" "}
                            {new Date(
                              listing.published_at
                            ).toLocaleDateString("en-KE")}
                          </span>
                        )}
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <Link
                          href={`/dashboard/landlord/properties/${property.id}`}
                          className="inline-flex items-center gap-2 font-bold text-[#087F8C] transition hover:text-[#D9A12E]"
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

        <section className="mt-10 rounded-2xl border border-[#087F8C]/20 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#087F8C]/10">
              <Plus size={25} className="text-[#087F8C]" />
            </div>

            <div>
              <h3 className="font-bold text-[#102D4C]">
                Need another listing?
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                A registered property can have separate rental and sale
                listings. Listing creation and individual listing controls
                will be added in the next implementation step.
              </p>

              <Link
                href="/dashboard/landlord/properties"
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#087F8C] hover:text-[#D9A12E]"
              >
                Browse your properties
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </div>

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

export default function LandlordListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<ListingsLoading />}>
      <LandlordListingsContent searchParams={searchParams} />
    </Suspense>
  );
}
