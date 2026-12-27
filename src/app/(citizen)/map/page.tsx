"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ShieldAlert, X, ArrowRight, Users, Layers } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useNow } from "@/lib/hooks";
import { CASES, CATEGORIES, FAISALABAD, SEVERITY, timeAgo, type CategoryId, type Severity, type Case } from "@/lib/data";
import { CategoryBubble, SeverityBadge, SpeakButton, StatusPill, cn } from "@/components/ui";
import Map from "@/components/map";

export default function MapPage() {
  const { t, tr, lang } = useLang();
  const now = useNow();
  const [sev, setSev] = useState<Severity | "all">("all");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [showClosed, setShowClosed] = useState(false);
  const [selected, setSelected] = useState<Case | null>(null);

  const list = useMemo(
    () => CASES.filter((c) => (sev === "all" || c.severity === sev) && (cat === "all" || c.category === cat) && (showClosed || c.status !== "closed")),
    [sev, cat, showClosed],
  );
  const p0 = CASES.find((c) => c.severity === "P0" && c.status !== "closed" && c.status !== "made_safe");
  const alertMsg = p0 ? (lang === "ur" ? `خطرہ: ${p0.title.ur} — ${p0.area}۔ احتیاط کریں۔` : `Danger: ${p0.title.en} — ${p0.area}. Take care.`) : "";

  return (
    <div className="relative">
      {/* P0 alert banner, as in the proposal: "warn people nearby" */}
      {p0 && (
        <div className="bg-khatra-600 text-white">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 animate-blink" />
            <p className="flex-1 text-sm font-semibold">{alertMsg}</p>
            <SpeakButton text={alertMsg} size="sm" />
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[360px_1fr]">
        {/* filters + list */}
        <div className="order-2 space-y-4 lg:order-1">
          <div className="rounded-[28px] bg-white p-4 ring-1 ring-black/5">
            <div className="mb-3 flex items-center gap-2">
              <Layers className="h-5 w-5 text-brand-600" />
              <h1 className="text-lg font-extrabold">{t("nearbyAlerts")}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["all", "P0", "P1", "P2", "P3"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSev(s)}
                  className={cn(
                    "font-latin flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 transition",
                    sev === s ? "bg-ink text-white ring-ink" : "bg-white ring-black/10",
                  )}
                >
                  {s !== "all" && <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEVERITY[s].dot }} />}
                  {s === "all" ? (lang === "ur" ? "سب" : "All") : `${s} ${tr(SEVERITY[s].short)}`}
                </button>
              ))}
            </div>
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              <button onClick={() => setCat("all")} className={cn("shrink-0 rounded-2xl px-3 py-2 text-xs font-bold ring-1", cat === "all" ? "bg-brand-700 text-white ring-brand-700" : "ring-black/10")}>
                {lang === "ur" ? "تمام اقسام" : "All types"}
              </button>
              {CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => setCat(c.id)} className={cn("shrink-0 rounded-2xl p-1 ring-2 transition", cat === c.id ? "ring-brand-500" : "ring-transparent")} title={tr(c.name)}>
                  <CategoryBubble id={c.id} className="h-9 w-9 rounded-xl" iconClass="h-4 w-4" />
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} className="h-4 w-4 accent-brand-600" />
              {lang === "ur" ? "حل شدہ بھی دکھائیں" : "Show fixed cases too"}
            </label>
          </div>

          <div className="max-h-[60vh] space-y-2 overflow-y-auto pe-1">
            {list.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelected(c)}
                className={cn("flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-start ring-1 transition", selected?.id === c.id ? "ring-2 ring-brand-500" : "ring-black/5 hover:ring-brand-300")}
              >
                <CategoryBubble id={c.category} className="h-11 w-11 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{tr(c.title)}</div>
                  <div className="text-xs text-ink/50">{c.area} · {timeAgo(c.reportedAt, now, lang)}</div>
                </div>
                <SeverityBadge severity={c.severity} size="sm" />
              </button>
            ))}
            {list.length === 0 && <p className="p-6 text-center text-sm text-ink/50">{lang === "ur" ? "کوئی مسئلہ نہیں ملا" : "Nothing found"}</p>}
          </div>
        </div>

        {/* map */}
        <div className="relative order-1 h-[55vh] overflow-hidden rounded-[28px] ring-1 ring-black/5 lg:order-2 lg:h-[calc(100vh-140px)]">
          <Map
            center={selected ? [selected.lat, selected.lng] : FAISALABAD}
            zoom={13}
            pin={undefined}
            markers={list.map((c) => ({
              id: c.id,
              lat: c.lat,
              lng: c.lng,
              color: c.status === "closed" ? "#077446" : SEVERITY[c.severity].dot,
              pulse: c.severity === "P0" && c.status !== "closed",
              onClick: () => setSelected(c),
            }))}
          />
          {/* legend */}
          <div className="absolute start-3 top-3 z-[500] rounded-2xl bg-white/95 p-3 text-xs shadow-lg backdrop-blur">
            {(["P0", "P1", "P2", "P3"] as const).map((s) => (
              <div key={s} className="flex items-center gap-2 py-0.5">
                <span className="h-3 w-3 rounded-full" style={{ background: SEVERITY[s].dot }} />
                <span className="font-semibold">{tr(SEVERITY[s].short)}</span>
              </div>
            ))}
            <div className="flex items-center gap-2 py-0.5">
              <span className="h-3 w-3 rounded-full bg-brand-700" />
              <span className="font-semibold">{lang === "ur" ? "حل شدہ" : "Fixed"}</span>
            </div>
          </div>

          {selected && (
            <div className="absolute inset-x-3 bottom-3 z-[500] mx-auto max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
              <div className="flex gap-3 p-3">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
                  <Image src={selected.photos[0]} alt="" fill quality={60} sizes="96px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={selected.severity} size="sm" />
                    <button onClick={() => setSelected(null)} className="ms-auto rounded-full p-1 hover:bg-black/5" aria-label="Close">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-1 font-bold leading-tight">{tr(selected.title)}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <StatusPill status={selected.status} citizen />
                    <span className="flex items-center gap-1 text-xs text-ink/50"><Users className="h-3.5 w-3.5" /> {selected.supporters}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 border-t border-black/5">
                <Link href={`/track/${selected.id}`} className="flex items-center justify-center gap-1 py-3 text-sm font-bold text-brand-800 hover:bg-brand-50">
                  {lang === "ur" ? "تفصیل" : "Details"} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                </Link>
                <Link href={`/track/${selected.id}`} className="flex items-center justify-center gap-1 border-s border-black/5 py-3 text-sm font-bold text-purple-700 hover:bg-purple-50">
                  <Users className="h-4 w-4" /> {t("meToo")}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
