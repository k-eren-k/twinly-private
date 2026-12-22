"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminAuth } from "./AdminAuthProvider";
import {
  LayoutDashboard, Ticket, Users, HelpCircle, FileText, Briefcase, MessageSquare, Mail,
  Calendar, BookOpen, LogOut, Home, Settings, ShieldCheck, CreditCard, Activity, Globe, Percent, Cpu, HeartPulse,
} from "lucide-react";

export const adminNavGroups = [
  { label: "Platform", items: [
    { href: "/admin", icon: LayoutDashboard, label: "Overview" },
    { href: "/admin/analytics", icon: Activity, label: "Analytics" },
    { href: "/admin/users", icon: Users, label: "Users" },
    { href: "/admin/tickets", icon: Ticket, label: "Tickets" },
    { href: "/admin/billing", icon: CreditCard, label: "Billing" },
    { href: "/admin/discounts", icon: Percent, label: "Discounts" },
    { href: "/admin/bulk-email", icon: Mail, label: "Bulk Email" },
  ]},
  { label: "Content", items: [
    { href: "/admin/blog", icon: FileText, label: "Blog" },
    { href: "/admin/faq", icon: HelpCircle, label: "FAQ" },
    { href: "/admin/careers", icon: Briefcase, label: "Careers" },
    { href: "/admin/forum", icon: MessageSquare, label: "Forum" },
    { href: "/admin/docs", icon: BookOpen, label: "Docs" },
    { href: "/admin/changelog", icon: Calendar, label: "Changelog" },
    { href: "/admin/translations", icon: Globe, label: "Translations" },
  ]},
  { label: "System", items: [
    { href: "/admin/control", icon: Settings, label: "Control" },
    { href: "/admin/ai-health", icon: HeartPulse, label: "AI Health" },
    { href: "/admin/agent", icon: Cpu, label: "AI Agent" },
  ]},
];

export function useAdminTitle() {
  const pathname = usePathname() || "";
  const all = adminNavGroups.flatMap((g) => g.items);
  const hit = all.filter((i) => (i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href))).sort((a, b) => b.href.length - a.href.length)[0];
  return hit?.label ?? "Admin";
}

export function AdminSidebarContent({ onItemClick }: { onItemClick?: () => void } = {}) {
  const pathname = usePathname();
  const { logout } = useAdminAuth();

  return (
    <aside className="flex h-full w-[250px] flex-col border-r border-border bg-card">
      <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
        <Link href="/admin" onClick={onItemClick} className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime text-[#0B0B0C]"><ShieldCheck className="h-4 w-4" /></span>
          <span className="font-heading text-sm font-bold text-foreground">Twinly Admin</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {adminNavGroups.map((group) => (
          <div key={group.label}>
            <h3 className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{group.label}</h3>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href} onClick={onItemClick}
                    className={`flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors duration-200 ${active ? "bg-lime/10 text-lime" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-border p-3">
        <Link href="/" className="flex h-9 items-center justify-center gap-2 rounded-[10px] border border-border bg-secondary text-xs font-medium text-foreground transition-colors hover:border-muted-foreground/40">
          <Home className="h-3.5 w-3.5" /> Site
        </Link>
        <button onClick={logout} className="flex h-9 items-center justify-center gap-2 rounded-[10px] border border-border bg-secondary text-xs font-medium text-error transition-colors hover:border-error/40">
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </div>
    </aside>
  );
}

/** Eski sayfalar kendi içinde <AdminSidebar /> çiziyordu; artık kabuk bunu yapıyor. */
export function AdminSidebar(_props: { onItemClick?: () => void } = {}) {
  return null;
}
