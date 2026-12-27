"use client";

import Image from "next/image";
import Link from "next/link";
import { Navigation, ShieldCheck, Camera, MapPin, HardHat, Sun } from "lucide-react";
import { CASES, SEVERITY, type Case } from "@/lib/data";
import { SeverityBadge, StatusPill, cn } from "@/components/ui";
import { SEV_ORDER, SlaCountdown } from "@/components/staff";

/** Demo: officer sees every open case that has a field officer. */
const TASKS = CASES.filter((c) => c.officer && !["closed", "awaiting_confirmation"].includes(c.status)).sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]);
const DIST = ["0.4 km", "1.2 km", "2.1 km", "2.8 km", "3.5 km", "4.0 km", "5.2 km"];

function BigButton({ href, icon: Icon, en, ur, className }: { href: string; icon: typeof Camera; en: string; ur: string; className: string }) {
  return (
    <Link href={href} className={cn("flex flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-3 text-center transition active:scale-95", className)}>
      <Icon className="h-6 w-6" />
      <span className="text-xs font-bold leading-tight">{en}</span>
      <span className="font-urdu text-[11px] leading-tight opacity-80" dir="rtl">{ur}</span>
    </Link>
  );
}

function TaskCard({ c, i }: { c: Case; i: number }) {
  const needsSafe = SEVERITY[c.severity].safeH !== null && !c.timeline.some((e) => e.status === "made_safe");
  return (
    <div className={cn("overflow-hidden rounded-3xl bg-white ring-1", c.severity === "P0" ? "ring-2 ring-khatra-500" : "ring-black/5")}>
      <div className="relative h-36">
        <Image src={c.photos[0]} alt="" fill sizes="(max-width:768px) 100vw, 400px" quality={60} className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute start-3 top-3 flex gap-2">
          <SeverityBadge severity={c.severity} />
        </div>
        <span className="absolute end-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold">
          <MapPin className="h-3.5 w-3.5 text-brand-700" /> {DIST[i % DIST.length]}
        </span>
        <div className="absolute bottom-3 start-3 end-3 text-white">
          <div className="text-xs font-semibold opacity-80">{c.id} · {c.area}</div>
          <div className="text-lg font-bold leading-tight">{c.title.en}</div>
          <div className="font-urdu text-sm" dir="rtl">{c.title.ur}</div>
        </div>
      </div>
      <div className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <StatusPill status={c.status} />
          <SlaCountdown c={c} />
        </div>
        <p className="mb-3 text-xs text-black/55">{c.landmark.en}</p>
        <div className="flex gap-2">
          <BigButton href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`} icon={Navigation} en="Navigate" ur="راستہ" className="bg-sky-50 text-sky-800" />
          {needsSafe && <BigButton href={`/staff/officer/proof/${c.id}?type=safe`} icon={ShieldCheck} en="Made safe" ur="محفوظ کیا" className="bg-saffron-100 text-saffron-600" />}
          <BigButton href={`/staff/officer/proof/${c.id}?type=fix`} icon={Camera} en="Upload fix" ur="مرمت کی تصویر" className="bg-brand-700 text-white" />
        </div>
      </div>
    </div>
  );
}

export default function OfficerHome() {
  const p0 = TASKS.filter((c) => c.severity === "P0").length;
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-[28px] bg-gradient-to-br from-brand-800 to-brand-950 p-6 text-white">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-saffron-400 text-brand-950">
          <HardHat className="h-8 w-8" />
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm text-brand-100"><Sun className="h-4 w-4" /> Good afternoon · <span className="font-urdu" dir="rtl">السلام علیکم</span></div>
          <h1 className="text-2xl font-extrabold">Imran Siddique</h1>
          <div className="text-sm text-brand-100/80">Field officer · WASA Faisalabad · Peoples Colony</div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { v: TASKS.length, en: "Tasks", ur: "کام" },
            { v: p0, en: "Khatra", ur: "خطرہ" },
            { v: 38, en: "Fixed", ur: "مکمل" },
          ].map((s) => (
            <div key={s.en} className={cn("rounded-2xl px-4 py-2", s.en === "Khatra" ? "bg-khatra-600" : "bg-white/10")}>
              <div className="text-2xl font-extrabold">{s.v}</div>
              <div className="text-[11px] font-semibold">{s.en} · <span className="font-urdu">{s.ur}</span></div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4 rounded-2xl bg-saffron-50 p-4 text-sm text-saffron-600">
        <b>Proof rules:</b> photos must be taken in the live camera at the site, after assignment. Gallery uploads are not accepted.
        <span className="font-urdu mt-1 block" dir="rtl">تصویر صرف موقع پر لائیو کیمرے سے لیں۔ گیلری کی تصویر قبول نہیں۔</span>
      </div>

      <h2 className="mb-3 text-lg font-bold">Today&apos;s tasks <span className="font-urdu text-base font-normal text-black/50">· آج کے کام</span></h2>
      <div className="grid gap-5 md:grid-cols-2">
        {TASKS.map((c, i) => (
          <TaskCard key={c.id} c={c} i={i} />
        ))}
      </div>
    </div>
  );
}
