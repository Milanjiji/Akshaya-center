"use client";

import React, { useEffect, useState } from "react";
import { CENTRE_CONFIG, getCentreOpenStatus } from "@/config/centre";
import { StatusBadge } from "@/components/ui/Badge";

export interface OpenStatusBadgeProps {
  openLabel: string;
  closedLabel: string;
  todayLabel: string;
}

export function OpenStatusBadge({
  openLabel,
  closedLabel,
  todayLabel,
}: OpenStatusBadgeProps) {
  // Neutral placeholder on first render to avoid hydration mismatch
  const [status, setStatus] = useState<{
    isOpen: boolean | null;
    todayHours: string;
  }>({
    isOpen: null,
    todayHours: CENTRE_CONFIG.hoursDisplay,
  });

  useEffect(() => {
    const update = () => setStatus(getCentreOpenStatus(new Date()));
    const initTimer = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 60_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  if (status.isOpen === null) {
    return (
      <StatusBadge variant="info">
        {todayLabel}: {status.todayHours}
      </StatusBadge>
    );
  }

  return (
    <StatusBadge variant={status.isOpen ? "success" : "warning"}>
      {status.isOpen ? openLabel : closedLabel} · {todayLabel}: {status.todayHours}
    </StatusBadge>
  );
}
