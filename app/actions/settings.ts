"use server";

import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";

export interface SaveCenterSettingsInput {
  centreName: string;
  centreSubtitle: string;
  location: string;
  address: string;
  landmark: string;
  phone: string;
  whatsapp: string;
  email: string;
  mapUrl: string;
  mapEmbedUrl: string;
  hoursDisplay: string;
  years: string;
  customers: string;
  services: string;
  rating: string;
  googleReviewsUrl: string;
}

async function requireAdmin() {
  const profile = await getCurrentUserWithProfile();
  if (!profile || profile.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return profile;
}

export async function saveCenterSettingsAction(
  input: SaveCenterSettingsInput
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();

    const centreName = input.centreName.trim();
    const phone = input.phone.trim();
    const address = input.address.trim();

    if (!centreName) {
      return { ok: false, error: "Centre name is required." };
    }
    if (!phone) {
      return { ok: false, error: "Phone number is required." };
    }
    if (!address) {
      return { ok: false, error: "Address is required." };
    }

    const supabase = await createClient();
    const { error } = await supabase.from("center_settings").upsert(
      {
        id: 1,
        centre_name: centreName,
        centre_subtitle: input.centreSubtitle.trim() || input.location.trim(),
        location: input.location.trim(),
        address,
        landmark: input.landmark.trim(),
        phone,
        whatsapp: input.whatsapp.trim() || phone,
        email: input.email.trim(),
        map_url: input.mapUrl.trim(),
        map_embed_url: input.mapEmbedUrl.trim(),
        hours_display: input.hoursDisplay.trim() || "Mon–Sat, 9:00 AM – 5:00 PM",
        years_serving: input.years.trim() || "5",
        customers_helped: input.customers.trim() || "5,000",
        services_count: input.services.trim() || "100",
        google_rating: input.rating.trim() || "4.9",
        google_reviews_url:
          input.googleReviewsUrl.trim() || "https://www.google.com/maps",
      },
      { onConflict: "id" }
    );

    if (error) {
      return {
        ok: false,
        error:
          error.code === "42P01"
            ? "center_settings table does not exist yet. Run the SQL migration in Supabase SQL Editor first."
            : error.message,
      };
    }

    updateTag("settings");
    revalidateTag("settings", "max");
    revalidatePath("/", "layout");
    revalidatePath("/services");
    revalidatePath("/account");
    revalidatePath("/login");
    revalidatePath("/admin/settings");

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save settings.",
    };
  }
}
