
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  ShieldCheck,
  AlertCircle,
  Pencil,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import EditPropertyForm from "./EditPropertyForm";

type PageProps = {
  params: Promise<{ id: string }>;
};

type County = {
  id: number;
  name: string;
};

type Property = {
  id: string;
  title: string;
  description: string | null;
  property_type: string;
  county_id: number | null;
  location: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  amenities: string[] | null;
};

function EditPropertyLoading() {
  return (
    <main className="min-h-screen bg-[#F7F9FB] text-[#102D4C]">
      <header className="w-full bg-[#102D4C] shadow-md">
        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
          <p className="font-bold tracking-wider text-[#D9A12E]">
            HOMEPLACE254
          </p>
          <h1 className="mt-2 text-xl font-bold text-white">
            Loading property editor...
          </h1>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-[#087F8C] via-[#D9A12E] to-[#299D55]" />
      </header>

      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-64 rounded bg-slate-200" />
          <div className="h-4 w-96 max-w-full rounded bg-slate-200" />
          <div className="h-48 rounded-2xl bg-slate-200" />
          <div className="h-48 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </main>
  );
}

async function EditPropertyContent({ params }: PageProps) {
  await connection();

  const { id: propertyId } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      propertyId
    )
  ) {
    notFound();
  }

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
    .select(
      "id, title, description, property_type, county_id, location, address, latitude, longitude, bedrooms, bathrooms, amenities"
    )
    .eq("id", propertyId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (propertyError) {
    return (
      <main className="min-h-screen bg-[#F7F9FB] p-6 sm:p-10">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mb-3 text-red-600" size={30} />
          <h1 className="text-xl font-bold text-[#102D4C]">
            Unable to load property
          </h1>
          <p className="mt-2 text-slate-600">{propertyError.message}</p>
          <Link
            href="/dashboard/landlord/properties"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-[#087F8C]"
          >
            <ArrowLeft size={17} />
            Back to My Properties
          </Link>
        </div>
      </main>
    );
  }

  if (!property) {
    notFound();
  }

  // COUNTY INFORMATION
  const { data: counties, error: countiesError } = await supabase
    .from("counties")
    .select("id, name")
    .order("name", { ascending: true });

  const countyRecords = (counties ?? []) as County[];
  const propertyRecord = property as Property;

  return (
    <main className="min-h-screen bg-[#F7F9FB] text-[#102D4C]">
      {/* HOMEPLACE254 HEADER */}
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

      {/* PAGE CONTENT */}
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
        <Link
          href={`/dashboard/landlord/properties/${propertyId}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#087F8C] transition hover:text-[#D9A12E]"
        >
          <ArrowLeft size={17} />
          Back to Property
        </Link>

        <section className="mt-7">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-[#087F8C]/10">
              <Pencil size={25} className="text-[#087F8C]" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087F8C]">
                Landlord Workspace
              </p>

              <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#102D4C] sm:text-4xl">
                Edit Property
              </h1>
            </div>
          </div>

          <p className="mt-4 max-w-2xl leading-7 text-slate-600">
            Update the information for{" "}
            <span className="font-semibold text-[#102D4C]">
              {propertyRecord.title}
            </span>
            . Your existing listing records and uploaded property photos
            will remain unchanged.
          </p>
        </section>

        {/* EDIT FORM */}
        {countiesError ? (
          <div className="mt-7 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <AlertCircle className="shrink-0" size={21} />
            <div>
              <p className="font-bold">Unable to load counties</p>
              <p className="mt-1">{countiesError.message}</p>
            </div>
          </div>
        ) : countyRecords.length === 0 ? (
          <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
            No counties are currently available. Please contact the
            administrator before editing this property.
          </div>
        ) : (
          <div className="mt-8">
            <EditPropertyForm
              property={propertyRecord}
              counties={countyRecords}
            />
          </div>
        )}

        <div className="mt-7 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <Building2 size={20} className="shrink-0 text-[#087F8C]" />
          Only the verified owner of this property can make these changes.
        </div>
      </div>

      {/* HOMEPLACE254 FOOTER */}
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

export default function EditPropertyPage({ params }: PageProps) {
  return (
    <Suspense fallback={<EditPropertyLoading />}>
      <EditPropertyContent params={params} />
    </Suspense>
  );
}
