"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveCenterSettingsAction } from "@/app/actions/settings";
import { AdminShell } from "@/components/ui/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Alert, Toast } from "@/components/ui/Feedback";
import { Heading, Text } from "@/components/ui/Typography";
import { UpiPaymentCard } from "@/components/ui/UpiPaymentCard";
import type { CenterSettings } from "@/types/models";

interface AdminSettingsClientProps {
  initialSettings: CenterSettings;
}

export function AdminSettingsClient({
  initialSettings,
}: AdminSettingsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [centreName, setCentreName] = useState(initialSettings.centreName);
  const [centreSubtitle, setCentreSubtitle] = useState(
    initialSettings.centreSubtitle
  );
  const [location, setLocation] = useState(initialSettings.location);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [whatsapp, setWhatsapp] = useState(initialSettings.whatsapp);
  const [email, setEmail] = useState(initialSettings.email);
  const [hoursDisplay, setHoursDisplay] = useState(
    initialSettings.hoursDisplay
  );
  const [address, setAddress] = useState(initialSettings.address);
  const [landmark, setLandmark] = useState(initialSettings.landmark);
  const [mapUrl, setMapUrl] = useState(initialSettings.mapUrl);
  const [mapEmbedUrl, setMapEmbedUrl] = useState(initialSettings.mapEmbedUrl);

  const [years, setYears] = useState(initialSettings.stats.years);
  const [customers, setCustomers] = useState(initialSettings.stats.customers);
  const [services, setServices] = useState(initialSettings.stats.services);
  const [rating, setRating] = useState(initialSettings.stats.rating);
  const [googleReviewsUrl, setGoogleReviewsUrl] = useState(
    initialSettings.googleReviewsUrl
  );
  const [upiId, setUpiId] = useState(initialSettings.upiId);
  const [upiPayeeName, setUpiPayeeName] = useState(initialSettings.upiPayeeName);

  const [error, setError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await saveCenterSettingsAction({
        centreName,
        centreSubtitle,
        location,
        address,
        landmark,
        phone,
        whatsapp,
        email,
        mapUrl,
        mapEmbedUrl,
        hoursDisplay,
        years,
        customers,
        services,
        rating,
        googleReviewsUrl,
        upiId,
        upiPayeeName,
      });

      if (!result.ok) {
        setError(result.error ?? "Failed to save settings.");
        return;
      }

      if (result.resolvedMapUrl) {
        setMapUrl(result.resolvedMapUrl);
      }
      if (result.resolvedMapEmbedUrl) {
        setMapEmbedUrl(result.resolvedMapEmbedUrl);
      }

      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 3000);
      router.refresh();
    });
  };

  return (
    <AdminShell title="Center Settings">
      <div className="max-w-3xl space-y-[var(--space-6)]">
        {savedToast && (
          <div className="fixed bottom-6 right-6 z-50">
            <Toast
              variant="success"
              message="Center settings saved across the website"
              onClose={() => setSavedToast(false)}
            />
          </div>
        )}

        {error && <Alert variant="error" title="Could not save settings" description={error} />}

        <form onSubmit={handleSave} className="space-y-[var(--space-6)]">
          {/* Identity & Hours */}
          <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
            <Heading as="h2" variant="h4">
              Centre Identity
            </Heading>
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              <Input
                label="Centre Name"
                value={centreName}
                onChange={(e) => setCentreName(e.target.value)}
                required
              />
              <Input
                label="Subtitle / Branch"
                value={centreSubtitle}
                onChange={(e) => setCentreSubtitle(e.target.value)}
                placeholder="e.g. Nallumukk"
              />
            </div>
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              <Input
                label="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Nallumukk"
              />
              <Input
                label="Opening Hours"
                value={hoursDisplay}
                onChange={(e) => setHoursDisplay(e.target.value)}
                placeholder="Mon–Sat, 9:00 AM – 5:00 PM"
              />
            </div>
          </section>

          {/* Contact Details */}
          <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
            <Heading as="h2" variant="h4">
              Contact Details
            </Heading>
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                required
              />
              <Input
                label="WhatsApp Number"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="centre@example.com"
            />
          </section>

          {/* Location & Google Maps */}
          <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
            <Heading as="h2" variant="h4">
              Location &amp; Google Maps
            </Heading>
            <Textarea
              label="Full Address"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
            <Input
              label="Landmark"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Near Town Junction"
            />
            <div className="space-y-1.5">
              <Input
                label="Google Maps Share Link"
                type="url"
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/..."
              />
              <Text variant="caption" muted>
                Used for all &ldquo;Get Directions&rdquo; buttons. Short share
                links (maps.app.goo.gl) are automatically resolved to exact pin
                coordinates on save.
              </Text>
            </div>
            <div className="space-y-1.5">
              <Input
                label="Google Maps Embed URL or <iframe> Code (Optional)"
                type="text"
                value={mapEmbedUrl}
                onChange={(e) => setMapEmbedUrl(e.target.value)}
                placeholder="Paste embed URL or full <iframe src=...></iframe> code"
              />
              <Text variant="caption" muted>
                Supports both direct embed URLs and full Google Maps{" "}
                <code>&lt;iframe&gt;</code> embed snippets. Leave blank to
                auto-generate from your Share Link or Address.
              </Text>
            </div>
          </section>

          {/* Highlights & Reviews */}
          <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
            <Heading as="h2" variant="h4">
              Centre Stats &amp; Reviews
            </Heading>
            <div className="grid grid-cols-2 gap-[var(--space-4)] sm:grid-cols-4">
              <Input
                label="Years Serving"
                value={years}
                onChange={(e) => setYears(e.target.value)}
              />
              <Input
                label="Citizens Helped"
                value={customers}
                onChange={(e) => setCustomers(e.target.value)}
              />
              <Input
                label="Services Count"
                value={services}
                onChange={(e) => setServices(e.target.value)}
              />
              <Input
                label="Google Rating"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              />
            </div>
            <Input
              label="Google Reviews Link"
              type="url"
              value={googleReviewsUrl}
              onChange={(e) => setGoogleReviewsUrl(e.target.value)}
              placeholder="https://www.google.com/maps"
            />
          </section>

          {/* UPI Payment */}
          <section className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]">
            <Heading as="h2" variant="h4">
              UPI Payment
            </Heading>
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
              <Input
                label="UPI ID"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. akshayacentre@okaxis"
              />
              <Input
                label="UPI Payee Name"
                value={upiPayeeName}
                onChange={(e) => setUpiPayeeName(e.target.value)}
                placeholder={centreName || "Akshaya Center"}
              />
            </div>
            <Text variant="caption" muted>
              When set, applicants see an auto-generated UPI QR code with the
              exact service fee and must upload their payment screenshot.
            </Text>
            {upiId.trim() && (
              <UpiPaymentCard
                upiId={upiId}
                payeeName={upiPayeeName || centreName}
                amount={0}
                serviceName="Sample Preview"
              />
            )}
          </section>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={isPending}>
              {isPending ? "Saving…" : "Save Settings"}
            </Button>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}
