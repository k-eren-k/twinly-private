"use client";

import { ReactNode } from "react";
import { AdminSidebar } from "./AdminSidebar";

export function AdminPageWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex">
      <AdminSidebar />
      <main className="flex-1 min-h-screen overflow-hidden">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
