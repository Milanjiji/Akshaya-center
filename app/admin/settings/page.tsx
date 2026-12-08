"use client";

import React, { useState } from "react";
import { CENTRE_CONFIG } from "@/config/centre";
import { AdminShell } from "@/components/ui/AdminShell";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Toast } from "@/components/ui/Feedback";

export default function AdminSettingsPage() {
  const [name, setName] = useState<string>(CENTRE_CONFIG.centreName);
  const [phone, setPhone] = useState<string>(CENTRE_CONFIG.phone);
  const [whatsapp, setWhatsapp] = useState<string>(CENTRE_CONFIG.whatsapp);
  const [address, setAddress] = useState<string>(CENTRE_CONFIG.address);
  const [hours, setHours] = useState<string>(CENTRE_CONFIG.hoursDisplay);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  return (
    <AdminShell title="Center Settings">
      <div className="max-w-2xl space-y-[var(--space-6)]">
        {saved && (
          <div className="fixed bottom-6 right-6 z-50">
            <Toast
              variant="success"
              message="Prototype settings saved (in-memory only)"
              onClose={() => setSaved(false)}
            />
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="rounded-lg border border-border bg-surface p-[var(--space-6)] space-y-[var(--space-4)]"
        >
          <Input
            label="Centre Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2">
            <Input
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              label="WhatsApp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
            />
          </div>
          <Input
            label="Opening Hours"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
          <Textarea
            label="Address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <Button type="submit" variant="primary">
            Save Settings
          </Button>
        </form>
      </div>
    </AdminShell>
  );
}
