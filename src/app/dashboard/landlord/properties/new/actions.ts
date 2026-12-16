
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CreatePropertyState = {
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
    (value) => value === "" || value === null ? undefined : Number(value),
    z.number().min(-90).max(90).optional()
  ),
  longitude: z.preprocess(
    (value) => value === "" || value === null ? undefined : Number(value),
    z.number().min(-180).max(180).optional()
  ),
  bedrooms: z.coerce.number().int().min(0).max(50),
  bathrooms: z.coerce.number().int().min(0).max(50),
  amenities: z.array(z.string()).max(20),
  listing_type: z.enum(["rent", "sale"]),
  price: z.coerce.number().positive("Enter a price greater than zero."),
});

export async function createPropertyAction(
  _previousState: CreatePropertyState,
  formData: FormData
): Promise<CreatePropertyState> {
  const supabase = await createClient();

  // Establish the authenticated user on the server.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      message: "Your session has expired. Please sign in again.",
    };
  }

  // Independently verify the landlord role.
  const { data: landlordRole, error: roleError } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", user.id)
    .eq("role", "landlord")
    .eq("is_verified", true)
    .maybeSingle();

  if (roleError || !landlordRole) {
    return {
      message: "A verified landlord account is required to register properties.",
    };
  }

  const rawData = {
    title: formData.get("title"),
    description:
      (formData.get("description") as string | null)?.trim() || null,
    property_type: formData.get("property_type"),
    county_id: formData.get("county_id"),
    location: formData.get("location"),
    address:
      (formData.get("address") as string | null)?.trim() || null,
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    bedrooms: formData.get("bedrooms"),
    bathrooms: formData.get("bathrooms"),
    amenities: formData
      .getAll("amenities")
      .filter((value): value is string => typeof value === "string"),
    listing_type: formData.get("listing_type"),
    price: formData.get("price"),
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

  // Create the property using the authenticated user's ID.
  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .insert({
      owner_id: user.id,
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
    .select("id")
    .single();

  if (propertyError || !property) {
    return {
      message: propertyError?.message ?? "Unable to create the property.",
    };
  }

  // Every new property starts with a draft listing.
  const { error: listingError } = await supabase
    .from("property_listings")
    .insert({
      property_id: property.id,
      listing_type: values.listing_type,
      price: values.price,
      currency: "KES",
      status: "draft",
    });

  if (listingError) {
    // Remove the property if its initial listing could not be created.
    const { error: cleanupError } = await supabase
      .from("properties")
      .delete()
      .eq("id", property.id);

    if (cleanupError) {
      return {
        message:
          "The property was created, but its draft listing failed. Please contact support before retrying.",
      };
    }

    return {
      message: `The property listing could not be created: ${listingError.message}`,
    };
  }

  // Refresh the properties list and the newly created management page.
  revalidatePath("/dashboard/landlord/properties");
  revalidatePath(`/dashboard/landlord/properties/${property.id}`);

  // Continue directly to the property's management page.
  redirect(`/dashboard/landlord/properties/${property.id}`);
}
