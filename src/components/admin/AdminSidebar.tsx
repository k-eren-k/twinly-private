"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminAuth } from "./AdminAuthProvider";
import {
  LayoutDashboard,
  Ticket,
  Users,
  HelpCircle,
  FileText,
  Briefcase,
  MessageSquare,
  Calendar,
  BookOpen,
  LogOut,
  Home,
  Settings,
  ShieldCheck,
  CreditCard,
  Activity,
  Globe,
  Percent,
  Cpu
} from "lucide-react";

// Kategorilendirme modern arayüzlerde taramayı kolaylaştırır
const navGroups = [
  {
    label: "Platform",
    items: [
      { href: "/admin", icon: LayoutDashboard, label: "Overview" },
      { href: "/admin/analytics", icon: Activity, label: "Analytics" },
      { href: "/admin/tickets", icon: Ticket, label: "Tickets" },
      { href: "/admin/users", icon: Users, label: "Users" },
      { href: "/admin/bulk-email", icon: MessageSquare, label: "Bulk Email" },
      { href: "/admin/billing", icon: CreditCard, label: "Billing" },
      { href: "/admin/discounts", icon: Percent, label: "Discounts" },
    ]
  },
  {
    label: "Content",
    items: [
      { href: "/admin/blog", icon: FileText, label: "Blog" },
      { href: "/admin/faq", icon: HelpCircle, label: "FAQ" },
      { href: "/admin/careers", icon: Briefcase, label: "Careers" },
      { href: "/admin/forum", icon: MessageSquare, label: "Forum" },
      { href: "/admin/translations", icon: Globe, label: "Translations" },
    ]
  },
  {
    label: "System",
    items: [
      { href: "/admin/changelog", icon: Calendar, label: "Changelog" },
      { href: "/admin/docs", icon: BookOpen, label: "Docs" },
      { href: "/admin/control", icon: Settings, label: "Control" },
      { href: "/admin/ai-health", icon: Activity, label: "AI Health" },
      { href: "/admin/agent", icon: Cpu, label: "AI Agent" },
    ]
  }
];

interface AdminSidebarProps {
  onItemClick?: () => void;
}

export function AdminSidebar({ onItemClick }: AdminSidebarProps = {}) {
  const pathname = usePathname();
  const { logout } = useAdminAuth();

  return (
  <aside className="w-72 md:w-64 h-screen bg-background border-r border-zinc-800/60 flex flex-col top-0 z-50 md:sticky">

      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-zinc-800/60 bg-zinc-950/50 backdrop-blur-md">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-900/20 group-hover:shadow-blue-900/40 transition-all duration-300">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm tracking-tight">Twinly Admin</h1>
            <p className="text-[10px] text-zinc-500 font-medium">MANAGEMENT PANEL</p>
          </div>
        </Link>
      </div>

      {/* Navigation Scroll Area */}
      <nav className="flex-1 py-6 px-3 overflow-y-auto custom-scrollbar space-y-8">
        {navGroups.map((group, groupIndex) => (
          <div key={groupIndex}>
            <h3 className="px-3 mb-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider select-none">
              {group.label}
            </h3>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname?.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onItemClick}
                    className={`
                      relative flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 group w-full
                      ${isActive
                        ? "text-white bg-zinc-800/50"
                        : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
                      }
                    `}
                  >
                    {/* Active Indicator Line */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full shadow-[0_0_12px_rgba(59,130,246,0.5)]" />
                    )}

                    <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-blue-400" : "text-zinc-500 group-hover:text-zinc-300"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / User Profile */}
      <div className="p-3 border-t border-zinc-800/60 bg-zinc-900/20">
        <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-zinc-700 border border-zinc-600 flex items-center justify-center text-xs font-medium text-zinc-300">
              AD
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">Administrator</p>
              <p className="text-xs text-zinc-500 truncate">admin@twinly.me</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 px-2 py-1.5 rounded-lg bg-black/40 hover:bg-black/60 border border-zinc-800 hover:border-zinc-700 text-xs text-zinc-400 hover:text-white transition-all"
            >
              <Home className="w-3.5 h-3.5" />
              Site
            </Link>
            <button
              onClick={logout}
              className="flex items-center justify-center gap-2 px-2 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/10 hover:border-red-500/20 text-xs text-red-400 hover:text-red-300 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
