
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type EditPropertyState = {
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

const propertySchema = z.object({
  title: z.string().trim().min(5, "Enter at least 5 characters.").max(120),
  description: z.string().trim().max(3000).nullable(),
  property_type: z.enum(["apartment", "house", "bedsitter"]),
  county_id: z.coerce.number().int().positive("Select a county."),
  location: z.string().trim().min(2, "Enter the town or area.").max(120),
  address: z.string().trim().max(250).nullable(),
  latitude: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined
        ? undefined
        : Number(value),
    z.number().min(-90).max(90).optional()
  ),
  longitude: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined
        ? undefined
        : Number(value),
    z.number().min(-180).max(180).optional()
  ),
  bedrooms: z.coerce.number().int().min(0).max(50),
  bathrooms: z.coerce.number().int().min(0).max(50),
  amenities: z.array(z.string()).max(20),
});

export async function updatePropertyAction(
  propertyId: string,
  _previousState: EditPropertyState,
  formData: FormData
): Promise<EditPropertyState> {
  if (!z.string().uuid().safeParse(propertyId).success) {
    return { message: "Invalid property reference." };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      message: "Your session has expired. Please sign in again.",
    };
  }

  const { data: landlordRole, error: roleError } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", user.id)
    .eq("role", "landlord")
    .eq("is_verified", true)
    .maybeSingle();

  if (roleError || !landlordRole) {
    return {
      message: "A verified landlord account is required to edit properties.",
    };
  }

  // Confirm that this property belongs to the signed-in landlord.
  const { data: existingProperty, error: propertyLookupError } =
    await supabase
      .from("properties")
      .select("id")
      .eq("id", propertyId)
      .eq("owner_id", user.id)
      .maybeSingle();

  if (propertyLookupError || !existingProperty) {
    return {
      message: "Property not found or you do not have permission to edit it.",
    };
  }

  const rawData = {
    title: formData.get("title"),
    description:
      (formData.get("description") as string | null)?.trim() || null,
    property_type: formData.get("property_type"),
    county_id: formData.get("county_id"),
    location: formData.get("location"),
    address: (formData.get("address") as string | null)?.trim() || null,
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    bedrooms: formData.get("bedrooms"),
    bathrooms: formData.get("bathrooms"),
    amenities: formData
      .getAll("amenities")
      .filter((value): value is string => typeof value === "string"),
  };

  const parsed = propertySchema.safeParse(rawData);

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};

    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      fieldErrors[field] ??= [];
      fieldErrors[field].push(issue.message);
    }

    return {
      message: "Please correct the highlighted fields.",
      fieldErrors,
    };
  }

  const values = parsed.data;

  // Only property details are updated.
  // Listing records, listing statuses, ownership and property photos are untouched.
  const { data: updatedProperty, error: updateError } = await supabase
    .from("properties")
    .update({
      title: values.title,
      description: values.description,
      property_type: values.property_type,
      county_id: values.county_id,
      location: values.location,
      address: values.address,
      latitude: values.latitude ?? null,
      longitude: values.longitude ?? null,
      bedrooms: values.bedrooms,
      bathrooms: values.bathrooms,
      amenities: values.amenities,
    })
    .eq("id", propertyId)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();

  if (updateError || !updatedProperty) {
    return {
      message:
        updateError?.message ??
        "The property could not be updated. Please try again.",
    };
  }

  revalidatePath("/dashboard/landlord/properties");
  revalidatePath(`/dashboard/landlord/properties/${propertyId}`);
  revalidatePath(`/dashboard/landlord/properties/${propertyId}/edit`);

  redirect(`/dashboard/landlord/properties/${propertyId}`);
}
