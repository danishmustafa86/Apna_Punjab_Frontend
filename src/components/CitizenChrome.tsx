"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Camera, Search, Map as MapIcon, User, Phone, Building2, Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Logo, cn } from "./ui";

const NAV = [
  { href: "/", key: "home", icon: Home },
  { href: "/report", key: "report", icon: Camera },
  { href: "/track", key: "track", icon: Search },
  { href: "/map", key: "map", icon: MapIcon },
  { href: "/profile", key: "profile", icon: User },
] as const;

export function LangToggle({ dark }: { dark?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <button
      onClick={() => setLang(lang === "en" ? "ur" : "en")}
      className={cn(
        "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold ring-1 transition",
        dark ? "bg-white/10 text-white ring-white/20 hover:bg-white/20" : "bg-white text-brand-800 ring-brand-200 hover:ring-brand-400",
      )}
      aria-label="Change language"
    >
      <Languages className="h-4 w-4" />
      <span className={lang === "en" ? "font-urdu" : "font-latin"}>{lang === "en" ? "اردو" : "English"}</span>
    </button>
  );
}

export function SiteHeader() {
  const { t } = useLang();
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-cream/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href="/">
          <Logo />
        </Link>
        <nav className="ms-6 hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
                  active ? "bg-brand-700 text-white" : "text-ink/70 hover:bg-black/5 hover:text-ink",
                )}
              >
                <n.icon className="h-4 w-4" />
                {t(n.key)}
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <LangToggle />
          <Link href="/staff" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink/70 hover:bg-black/5 lg:flex">
            <Building2 className="h-4 w-4" /> {t("staffPortal")}
          </Link>
          <a href="tel:1122" className="flex items-center gap-1.5 rounded-full bg-khatra-600 px-3 py-2 text-sm font-bold text-white shadow-lg shadow-khatra-600/30 hover:bg-khatra-700">
            <Phone className="h-4 w-4" />
            <span className="font-latin">1122</span>
          </a>
        </div>
      </div>
    </header>
  );
}

/** App-style bottom bar on phones — big icons for easy tapping. */
export function BottomNav() {
  const { t } = useLang();
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-black/5 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        {NAV.map((n) => {
          const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
          const isReport = n.href === "/report";
          return (
            <Link key={n.href} href={n.href} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold">
              {isReport ? (
                <span className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-saffron-400 text-brand-950 shadow-xl shadow-saffron-500/40 ring-4 ring-white">
                  <n.icon className="h-6 w-6" />
                </span>
              ) : (
                <span className={cn("flex h-9 w-12 items-center justify-center rounded-full transition", active ? "bg-brand-100 text-brand-800" : "text-ink/50")}>
                  <n.icon className="h-5 w-5" />
                </span>
              )}
              <span className={active ? "text-brand-800" : "text-ink/60"}>{t(n.key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function SiteFooter() {
  const { t, lang } = useLang();
  return (
    <footer className="mt-20 bg-brand-950 pb-28 pt-14 text-brand-100 md:pb-12">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-3 max-w-md text-sm text-brand-200/80">{t("tagline")}</p>
          <p className="mt-4 text-xs text-brand-200/60">
            {lang === "ur" ? "پائلٹ: فیصل آباد · فائنل ایئر پروجیکٹ پروٹوٹائپ" : "Pilot: Faisalabad · Final Year Project prototype"}
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">{lang === "ur" ? "شہری" : "Citizens"}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/report" className="hover:text-white">{t("reportProblem")}</Link></li>
            <li><Link href="/track" className="hover:text-white">{t("trackCase")}</Link></li>
            <li><Link href="/map" className="hover:text-white">{t("nearbyAlerts")}</Link></li>
            <li><Link href="/profile" className="hover:text-white">{t("profile")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">{t("emergency")}</h4>
          <ul className="font-latin space-y-2 text-sm">
            <li><a href="tel:1122" className="hover:text-white">Rescue · 1122</a></li>
            <li><a href="tel:118" className="hover:text-white">FESCO · 118</a></li>
            <li><a href="tel:1199" className="hover:text-white">Gas · 1199</a></li>
            <li><Link href="/staff" className="hover:text-white">{t("staffPortal")} →</Link></li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl px-4 text-[11px] text-brand-200/40">Photos: Unsplash (free licence). Map data © OpenStreetMap contributors.</p>
    </footer>
  );
}
