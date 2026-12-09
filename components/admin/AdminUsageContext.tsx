"use client";

import React, { createContext, useContext } from "react";

const AdminUsageContext = createContext<number>(0);

export function AdminUsageProvider({
  maxUsagePercent,
  children,
}: {
  maxUsagePercent: number;
  children: React.ReactNode;
}) {
  return (
    <AdminUsageContext.Provider value={maxUsagePercent}>
      {children}
    </AdminUsageContext.Provider>
  );
}

export function useAdminUsagePercent(): number {
  return useContext(AdminUsageContext);
}
