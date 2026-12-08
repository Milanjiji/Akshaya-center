"use server";

import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserWithProfile } from "@/lib/auth/session.server";
import {
  extractCoordsFromGoogleMapsUrl,
  extractMapEmbedSrc,
  isGoogleMapsShortLink,
} from "@/lib/maps";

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
  upiId: string;
  upiPayeeName: string;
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
): Promise<{
  ok: boolean;
  error?: string;
  resolvedMapUrl?: string;
  resolvedMapEmbedUrl?: string;
}> {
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

    let mapUrl = input.mapUrl.trim();
    let mapEmbedUrl = extractMapEmbedSrc(input.mapEmbedUrl);

    if (mapUrl && isGoogleMapsShortLink(mapUrl)) {
      try {
        const res = await fetch(mapUrl, {
          method: "GET",
          redirect: "follow",
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          },
          signal: AbortSignal.timeout(5000),
        });
        if (
          res.url.startsWith("https://www.google.com/maps") ||
          res.url.startsWith("https://maps.google.com")
        ) {
          mapUrl = res.url;
        }
        if (!mapEmbedUrl) {
          const coords = extractCoordsFromGoogleMapsUrl(res.url);
          if (coords) {
            mapEmbedUrl = `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`;
          }
        }
      } catch {
        // Ignore network/timeout errors; keep original mapUrl and fall back to address for embed
      }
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
        map_url: mapUrl,
        map_embed_url: mapEmbedUrl,
        hours_display: input.hoursDisplay.trim() || "Mon–Sat, 9:00 AM – 5:00 PM",
        years_serving: input.years.trim() || "5",
        customers_helped: input.customers.trim() || "5,000",
        services_count: input.services.trim() || "100",
        google_rating: input.rating.trim() || "4.9",
        google_reviews_url:
          input.googleReviewsUrl.trim() || "https://www.google.com/maps",
        upi_id: input.upiId.trim(),
        upi_payee_name: input.upiPayeeName.trim() || centreName,
      },
      { onConflict: "id" }
    );

    if (error) {
      return {
        ok: false,
        error:
          error.code === "42P01"
            ? "center_settings table does not exist yet. Run the SQL migration in Supabase SQL Editor first."
            : error.code === "42703"
            ? "UPI columns are missing in center_settings. Run the 20261208230600_center_settings_upi.sql migration in Supabase SQL Editor."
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

    return {
      ok: true,
      resolvedMapUrl: mapUrl,
      resolvedMapEmbedUrl: mapEmbedUrl,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save settings.",
    };
  }
}
