"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutGrid,
  Building2,
  HardHat,
  Scale,
  ScanEye,
  Settings2,
  UserCircle2,
  Menu,
  X,
  ArrowLeftRight,
  Bell,
  type LucideIcon,
} from "lucide-react";
import { LangToggle } from "./CitizenChrome";
import { Logo, cn } from "./ui";

/** Navigation for the department / staff side. Each role has its own area. */
export const STAFF_NAV: { href: string; label: string; sub: string; icon: LucideIcon }[] = [
  { href: "/staff", label: "Choose role", sub: "Portal home", icon: LayoutGrid },
  { href: "/staff/dept/wasa", label: "Department supervisor", sub: "Queue · team · KPIs", icon: Building2 },
  { href: "/staff/officer", label: "Field officer", sub: "My tasks · proof of fix", icon: HardHat },
  { href: "/staff/triage", label: "District triage desk", sub: "Unclear ownership", icon: Scale },
  { href: "/staff/reviewer", label: "Reviewer", sub: "AI unsure · fraud flags", icon: ScanEye },
  { href: "/staff/admin", label: "Administrator", sub: "Departments · SLA · map", icon: Settings2 },
  { href: "/staff/profile", label: "My staff profile", sub: "Performance · activity", icon: UserCircle2 },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {STAFF_NAV.map((n) => {
        const active = n.href === "/staff" ? pathname === "/staff" : n.href.startsWith("/staff/dept") ? pathname.startsWith("/staff/dept") : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-3 py-2.5 transition",
              active ? "bg-white text-brand-900 shadow-lg shadow-black/10" : "text-brand-100 hover:bg-white/10",
            )}
          >
            <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", active ? "bg-brand-100 text-brand-800" : "bg-white/10")}>
              <n.icon className="h-[18px] w-[18px]" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">{n.label}</span>
              <span className={cn("block text-[11px]", active ? "text-brand-700/70" : "text-brand-200/60")}>{n.sub}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function StaffShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="font-latin flex min-h-screen bg-[#f3f5f2]" dir="ltr">
      {/* sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-brand-950 p-4 lg:flex">
        <Link href="/staff" className="mb-1 px-2 py-2">
          <Logo light />
        </Link>
        <div className="mb-5 px-2 text-[11px] font-semibold uppercase tracking-wider text-saffron-300">Department portal</div>
        <NavList />
        <div className="mt-auto space-y-2">
          <div className="rounded-2xl bg-white/5 p-3 text-xs text-brand-200/80">
            Prototype — no login yet. Pick any role to explore its screens.
          </div>
          <Link href="/" className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold text-brand-100 hover:bg-white/10">
            <ArrowLeftRight className="h-4 w-4" /> Switch to citizen app
          </Link>
        </div>
      </aside>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 w-72 overflow-y-auto bg-brand-950 p-4">
            <div className="mb-4 flex items-center justify-between">
              <Logo light />
              <button onClick={() => setOpen(false)} className="text-white">
                <X />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
            <Link href="/" className="mt-4 flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold text-brand-100 hover:bg-white/10">
              <ArrowLeftRight className="h-4 w-4" /> Switch to citizen app
            </Link>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-black/5 bg-white/80 px-4 backdrop-blur-lg">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Menu">
            <Menu />
          </button>
          <span className="lg:hidden">
            <Logo />
          </span>
          <div className="ms-auto flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full bg-khatra-50 px-3 py-1.5 text-xs font-bold text-khatra-700 sm:flex">
              <span className="h-2 w-2 animate-blink rounded-full bg-khatra-600" /> 3 Khatra cases open city-wide
            </span>
            <button className="relative rounded-full p-2 hover:bg-black/5" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-khatra-600" />
            </button>
            <LangToggle />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
