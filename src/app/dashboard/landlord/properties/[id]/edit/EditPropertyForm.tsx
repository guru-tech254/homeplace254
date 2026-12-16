
"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  BedDouble,
  Bath,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  updatePropertyAction,
  type EditPropertyState,
} from "./actions";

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

const initialState: EditPropertyState = {};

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

export default function EditPropertyForm({
  property,
  counties,
}: {
  property: Property;
  counties: County[];
}) {
  const updateAction = updatePropertyAction.bind(null, property.id);

  const [state, formAction, isPending] = useActionState(
    updateAction,
    initialState
  );

  const selectedAmenities = property.amenities ?? [];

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
              Update the basic information about your property.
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
              defaultValue={property.title}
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
              defaultValue={property.property_type}
              className={inputClass}
            >
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="bedsitter">Bedsitter</option>
            </select>
            <FieldError errors={state.fieldErrors} name="property_type" />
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
              defaultValue={property.description ?? ""}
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
              Update the property's location details.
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
              defaultValue={property.county_id?.toString() ?? ""}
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
              defaultValue={property.location}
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
              defaultValue={property.address ?? ""}
              placeholder="Building name, street or nearby landmark"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="address" />
          </div>

          <div>
            <label htmlFor="latitude" className={labelClass}>
              Latitude{" "}
              <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              min="-90"
              max="90"
              defaultValue={property.latitude ?? ""}
              placeholder="-1.2921"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="latitude" />
          </div>

          <div>
            <label htmlFor="longitude" className={labelClass}>
              Longitude{" "}
              <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              min="-180"
              max="180"
              defaultValue={property.longitude ?? ""}
              placeholder="36.8219"
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors} name="longitude" />
          </div>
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
              Update the size and facilities available.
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
              defaultValue={property.bedrooms ?? 0}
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
              defaultValue={property.bathrooms ?? 0}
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
                  defaultChecked={selectedAmenities.includes(amenity.value)}
                  className="size-4 accent-[#087F8C]"
                />
                {amenity.label}
              </label>
            ))}
          </div>
          <FieldError errors={state.fieldErrors} name="amenities" />
        </div>
      </section>

      {/* PRESERVED DATA NOTICE */}
      <div className="rounded-xl border border-[#D9A12E]/40 bg-[#D9A12E]/10 p-4">
        <div className="flex gap-3">
          <CheckCircle2
            className="mt-0.5 shrink-0 text-[#B27A12]"
            size={20}
          />
          <div>
            <p className="text-sm font-bold text-[#102D4C]">
              Your listing and property photos are protected.
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Saving these changes will update your property information
              without creating a new listing, changing existing listing
              statuses or deleting your uploaded photos.
            </p>
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={`/dashboard/landlord/properties/${property.id}`}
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
          {isPending ? "Saving Changes..." : "Save Property Changes"}
          {!isPending && <ArrowRight size={19} />}
        </button>
      </div>
    </form>
  );
}
