"use client";

import React, { useEffect, useState } from "react";
import { CENTRE_CONFIG, getCentreOpenStatus } from "@/config/centre";
import { StatusBadge } from "@/components/ui/Badge";

export interface OpenStatusBadgeProps {
  openLabel: string;
  closedLabel: string;
  todayLabel: string;
  hoursDisplay?: string;
}

export function OpenStatusBadge({
  openLabel,
  closedLabel,
  todayLabel,
  hoursDisplay,
}: OpenStatusBadgeProps) {
  const displayHours = hoursDisplay || CENTRE_CONFIG.hoursDisplay;
  // Neutral placeholder on first render to avoid hydration mismatch
  const [status, setStatus] = useState<{
    isOpen: boolean | null;
    todayHours: string;
  }>({
    isOpen: null,
    todayHours: displayHours,
  });

  useEffect(() => {
    const update = () => {
      const next = getCentreOpenStatus(new Date());
      setStatus({
        isOpen: next.isOpen,
        todayHours: hoursDisplay || next.todayHours,
      });
    };
    const initTimer = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 60_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [hoursDisplay]);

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
