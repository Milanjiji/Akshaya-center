"use client";

import React, { useEffect } from "react";
import { Download, X } from "lucide-react";
import { formatFileSize } from "@/lib/format";
import { Button } from "./Button";

type LightboxDocument = {
  file_name: string;
  document_name_snapshot: string;
  mime_type: string;
  size_bytes: number;
};

export function DocumentLightbox({
  doc,
  signedUrl,
  onClose,
}: {
  doc: LightboxDocument;
  signedUrl: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleDownload = async () => {
    try {
      const response = await fetch(signedUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = doc.file_name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={doc.file_name}
      className="fixed inset-0 z-50 flex flex-col bg-navy/95 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 border-b border-surface/10">
        <div className="min-w-0">
          <div className="ds-small font-semibold text-surface truncate">
            {doc.document_name_snapshot}
          </div>
          <div className="ds-caption text-primary-200 truncate">
            {doc.file_name} · {formatFileSize(doc.size_bytes)}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={handleDownload}>
            <Download size={15} aria-hidden="true" />
            <span>Download</span>
          </Button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-pill bg-surface/15 text-surface hover:bg-surface/25 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div
        onClick={onClose}
        className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-auto"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full flex items-center justify-center"
        >
          {doc.mime_type === "application/pdf" ? (
            <iframe
              src={signedUrl}
              title={doc.file_name}
              className="h-[80vh] w-[90vw] max-w-4xl rounded-md bg-surface"
            />
          ) : doc.mime_type.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={signedUrl}
              alt={doc.file_name}
              className="max-h-[82vh] max-w-[92vw] rounded-md object-contain shadow-[var(--shadow-md)]"
            />
          ) : (
            <div className="rounded-md bg-surface px-[var(--space-8)] py-[var(--space-10)] text-center space-y-4 max-w-md">
              <p className="ds-small font-semibold text-navy break-words">
                {doc.file_name}
              </p>
              <p className="ds-caption text-text-muted">
                Preview is not available for this file type.
              </p>
              <Button variant="primary" size="sm" onClick={handleDownload}>
                <Download size={15} aria-hidden="true" />
                <span>Download file</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
