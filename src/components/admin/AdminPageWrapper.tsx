"use client";

import { ReactNode, useState } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { Menu, X } from "lucide-react";

export function AdminPageWrapper({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-zinc-100">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between h-12 px-4 border-b border-zinc-800 bg-zinc-950">
        <h1 className="text-white font-semibold text-sm">Twinly Admin</h1>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 hover:bg-zinc-900 rounded-lg transition-colors"
        >
          {sidebarOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30 mt-12"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex">
        {/* Sidebar */}
        <div
          className={`fixed md:relative w-64 h-screen md:h-auto overflow-hidden transition-transform duration-300 z-40 md:z-auto ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
        >
          <AdminSidebar onItemClick={() => setSidebarOpen(false)} />
        </div>

        {/* Main Content */}
        <main className="flex-1 min-h-screen overflow-auto">
          <div className="p-3 sm:p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
