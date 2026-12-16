
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  BedDouble,
  Bath,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  createPropertyAction,
  type CreatePropertyState,
} from "./actions";

type County = {
  id: number;
  name: string;
};

const amenities = [
  { value: "parking", label: "Parking" },
  { value: "security", label: "Security" },
  { value: "water_supply", label: "Reliable water supply" },
  { value: "garden", label: "Garden" },
  { value: "balcony", label: "Balcony" },
  { value: "wifi", label: "Internet / Wi-Fi" },
  { value: "swimming_pool", label: "Swimming pool" },
  { value: "gym", label: "Gym" },
  { value: "furnished", label: "Furnished" },
  { value: "backup_generator", label: "Backup generator" },
];

const initialState: CreatePropertyState = {};

function FieldError({
  errors,
  name,
}: {
  errors?: Record<string, string[]>;
  name: string;
}) {
  const messages = errors?.[name];

  if (!messages?.length) return null;

  return (
    <p className="mt-1 text-xs font-medium text-red-600">
      {messages[0]}
    </p>
  );
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#102D4C] outline-none transition placeholder:text-slate-400 focus:border-[#087F8C] focus:ring-2 focus:ring-[#087F8C]/15";

const labelClass = "text-sm font-semibold text-[#102D4C]";

export default function AddPropertyForm({
  counties,
}: {
  counties: County[];
}) {
  const [state, formAction, isPending] = useActionState(
    createPropertyAction,
    initialState
  );

  const [listingType, setListingType] = useState("rent");

  return (
    <form action={formAction} className="space-y-7">

      {state.message && (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 shrink-0" size={19} />
          <span>{state.message}</span>
        </div>
      )}

      {/* SECTION 1: BASIC INFORMATION */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#087F8C]/10">
            <Building2 className="text-[#087F8C]" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#102D4C]">
              Property Information
            </h2>
            <p className="text-sm text-slate-500">
              Tell us about the property you want to register.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <div className="sm:col-span-2">
            <label htmlFor="title" className={labelClass}>
              Property Title *
            </label>
            <input
              id="title"
              name="title"
              required
              minLength={5}
              maxLength={120}
              placeholder="e.g. Modern Three Bedroom Apartment"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="title" />
          </div>

          <div>
            <label htmlFor="property_type" className={labelClass}>
              Property Type *
            </label>
            <select
              id="property_type"
              name="property_type"
              required
              defaultValue="apartment"
              className={inputClass}
            >
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="bedsitter">Bedsitter</option>
            </select>
            <FieldError errors={state.fieldErrors} name="property_type" />
          </div>

          <div>
            <label htmlFor="listing_type" className={labelClass}>
              Listing Purpose *
            </label>
            <select
              id="listing_type"
              name="listing_type"
              required
              value={listingType}
              onChange={(event) => setListingType(event.target.value)}
              className={inputClass}
            >
              <option value="rent">For Rent</option>
              <option value="sale">For Sale</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className={labelClass}>
              Property Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              maxLength={3000}
              placeholder="Describe the property, its condition, features and anything potential occupants or buyers should know."
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="description" />
          </div>

        </div>
      </section>

      {/* SECTION 2: LOCATION */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#087F8C]/10">
            <MapPin className="text-[#087F8C]" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#102D4C]">
              Property Location
            </h2>
            <p className="text-sm text-slate-500">
              Where is this property located?
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label htmlFor="county_id" className={labelClass}>
              County *
            </label>
            <select
              id="county_id"
              name="county_id"
              required
              defaultValue=""
              className={inputClass}
            >
              <option value="" disabled>
                Select county
              </option>

              {counties.map((county) => (
                <option key={county.id} value={county.id}>
                  {county.name}
                </option>
              ))}
            </select>
            <FieldError errors={state.fieldErrors} name="county_id" />
          </div>

          <div>
            <label htmlFor="location" className={labelClass}>
              Town / Area *
            </label>
            <input
              id="location"
              name="location"
              required
              placeholder="e.g. Kilimani, Nairobi"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="location" />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="address" className={labelClass}>
              Street Address / Additional Location Details
            </label>
            <input
              id="address"
              name="address"
              maxLength={250}
              placeholder="Building name, street or nearby landmark"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="address" />
          </div>

          <div>
            <label htmlFor="latitude" className={labelClass}>
              Latitude <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              min="-90"
              max="90"
              placeholder="-1.2921"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="latitude" />
          </div>

          <div>
            <label htmlFor="longitude" className={labelClass}>
              Longitude <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              min="-180"
              max="180"
              placeholder="36.8219"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="longitude" />
          </div>

          <p className="text-xs text-slate-500 sm:col-span-2">
            Map pin selection and automatic location detection will be added
            in a later step.
          </p>
        </div>
      </section>

      {/* SECTION 3: PROPERTY FEATURES */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#087F8C]/10">
            <BedDouble className="text-[#087F8C]" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#102D4C]">
              Property Features
            </h2>
            <p className="text-sm text-slate-500">
              Specify the size and facilities available.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label htmlFor="bedrooms" className={labelClass}>
              <span className="inline-flex items-center gap-2">
                <BedDouble size={17} />
                Bedrooms
              </span>
            </label>
            <input
              id="bedrooms"
              name="bedrooms"
              type="number"
              min="0"
              max="50"
              defaultValue="0"
              required
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="bedrooms" />
          </div>

          <div>
            <label htmlFor="bathrooms" className={labelClass}>
              <span className="inline-flex items-center gap-2">
                <Bath size={17} />
                Bathrooms
              </span>
            </label>
            <input
              id="bathrooms"
              name="bathrooms"
              type="number"
              min="0"
              max="50"
              defaultValue="0"
              required
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="bathrooms" />
          </div>

        </div>

        <div className="mt-7">
          <h3 className="text-sm font-bold text-[#102D4C]">
            Available Amenities
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Select all amenities available at this property.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {amenities.map((amenity) => (
              <label
                key={amenity.value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm text-slate-700 transition hover:border-[#087F8C] hover:bg-[#087F8C]/5"
              >
                <input
                  type="checkbox"
                  name="amenities"
                  value={amenity.value}
                  className="size-4 accent-[#087F8C]"
                />
                {amenity.label}
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: LISTING PRICE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#D9A12E]/15">
            <ClipboardList className="text-[#B27A12]" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#102D4C]">
              Listing Details
            </h2>
            <p className="text-sm text-slate-500">
              Set your asking price.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label htmlFor="price" className={labelClass}>
              {listingType === "rent" ? "Monthly Rent (KSh) *" : "Sale Price (KSh) *"}
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="1"
              step="1"
              required
              placeholder={listingType === "rent" ? "e.g. 45000" : "e.g. 8500000"}
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="price" />
          </div>

          <div>
            <label className={labelClass}>Currency</label>
            <div className={`${inputClass} flex items-center bg-slate-50 font-bold`}>
              KES – Kenyan Shilling
            </div>
          </div>

        </div>

        <div className="mt-6 rounded-xl border border-[#D9A12E]/40 bg-[#D9A12E]/10 p-4">
          <div className="flex gap-3">
            <CheckCircle2 className="mt-0.5 shrink-0 text-[#B27A12]" size={20} />
            <div>
              <p className="text-sm font-bold text-[#102D4C]">
                Your listing will initially be saved as a draft.
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                You can review your property details and manage the listing
                from your landlord dashboard before submitting it for review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard/landlord/properties"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft size={18} />
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isPending || counties.length === 0}
          className="inline-flex items-center gap-3 rounded-xl bg-[#087F8C] px-7 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#066B76] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving Property..." : "Save Property Draft"}
          {!isPending && <ArrowRight size={19} />}
        </button>
      </div>

    </form>
  );
}
