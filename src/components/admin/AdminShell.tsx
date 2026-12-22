"use client";

import { ReactNode, useState } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebarContent as AdminSidebar, useAdminTitle } from "./AdminSidebar";
import { Menu, X } from "lucide-react";

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const title = useAdminTitle();
  const pathname = usePathname();
  if (pathname?.startsWith("/admin/pre")) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Masaüstü sidebar */}
      <div className="fixed inset-y-0 left-0 z-40 hidden md:block"><AdminSidebar /></div>

      {/* Mobil çekmece */}
      {open && <div className="fixed inset-0 z-40 bg-black/70 md:hidden" onClick={() => setOpen(false)} />}
      <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 md:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <AdminSidebar onItemClick={() => setOpen(false)} />
      </div>

      <div className="md:pl-[250px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background px-4 md:px-6">
          <button onClick={() => setOpen(!open)} aria-label="Menu" className="flex h-9 w-9 items-center justify-center rounded-[10px] text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="text-sm font-semibold text-foreground">{title}</span>
          <span className="ml-auto flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Live
          </span>
        </header>
        <main className="mx-auto w-full max-w-[1400px] p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
