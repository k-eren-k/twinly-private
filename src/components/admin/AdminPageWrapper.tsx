"use client";

import { ReactNode } from "react";

/** Kabuk artık admin/layout.tsx içinde (AdminShell). Eski sayfalar bu sarmalayıcıyı kullanmaya devam eder. */
export function AdminPageWrapper({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
