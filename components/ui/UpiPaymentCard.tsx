"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, QrCode } from "lucide-react";
import { formatINR } from "@/lib/format";
import { Button } from "./Button";

export interface UpiPaymentCardProps {
  upiId: string;
  payeeName: string;
  amount: number;
  serviceName?: string;
}

export function buildUpiPayUri({
  upiId,
  payeeName,
  amount,
  serviceName,
}: UpiPaymentCardProps): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: payeeName.trim() || "Akshaya Center",
    cu: "INR",
  });
  if (amount > 0) {
    params.set("am", amount.toFixed(2));
  }
  if (serviceName?.trim()) {
    params.set("tn", serviceName.trim().slice(0, 50));
  }
  return `upi://pay?${params.toString()}`;
}

export function UpiPaymentCard({
  upiId,
  payeeName,
  amount,
  serviceName,
}: UpiPaymentCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const upiUri = buildUpiPayUri({ upiId, payeeName, amount, serviceName });

  useEffect(() => {
    let cancelled = false;
    if (!upiId.trim()) return;

    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 2,
      color: { dark: "#0b1f3a", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });

    return () => {
      cancelled = true;
    };
  }, [upiId, upiUri]);

  const effectiveQrUrl = upiId.trim() ? qrDataUrl : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(upiId.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
  };

  if (!upiId.trim()) return null;

  return (
    <div className="rounded-lg border border-primary-200 bg-primary-50/60 p-[var(--space-4)] sm:p-[var(--space-6)] flex flex-col sm:flex-row items-center gap-[var(--space-6)]">
      <div className="shrink-0 rounded-md border border-border bg-surface p-2.5 flex items-center justify-center">
        {effectiveQrUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={effectiveQrUrl}
            alt={`UPI QR Code for ${payeeName || "Akshaya Center"}`}
            className="h-40 w-40 object-contain"
          />
        ) : (
          <div className="h-40 w-40 flex items-center justify-center text-text-muted">
            <QrCode size={40} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 space-y-3 text-center sm:text-left">
        <div>
          <p className="ds-caption font-semibold uppercase tracking-wide text-primary-700">
            Scan &amp; Pay via UPI
          </p>
          <p className="ds-h3 text-navy font-bold mt-0.5">
            {amount > 0 ? formatINR(amount) : "Pay via UPI"}
          </p>
          <p className="ds-small text-text-muted mt-0.5">
            Pay to <span className="font-medium text-navy">{payeeName || "Akshaya Center"}</span>{" "}
            using GPay, PhonePe, Paytm, or any UPI app, then upload the payment screenshot below.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <code className="rounded-pill border border-border bg-surface px-3.5 py-1.5 ds-small font-medium text-navy select-all">
            {upiId.trim()}
          </code>
          <Button
            type="button"
            variant="outline-pill"
            size="sm"
            onClick={handleCopy}
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span>{copied ? "Copied" : "Copy UPI ID"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
