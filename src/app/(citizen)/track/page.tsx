"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, ArrowRight, Bell } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useNow } from "@/lib/hooks";
import { CASES, timeAgo } from "@/lib/data";
import { CaseProgress, SeverityBadge, SpeakButton, StatusPill } from "@/components/ui";

export default function TrackPage() {
  const { t, tr, lang } = useLang();
  const router = useRouter();
  const now = useNow();
  const [q, setQ] = useState("");
  const mine = CASES.filter((c) => c.mine);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-8">
      <div className="flex items-center gap-3">
        <h1 className="text-4xl font-extrabold">{t("trackCase")}</h1>
        <SpeakButton text={t("trackCase")} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) router.push(`/track/${q.trim().toUpperCase()}`);
        }}
        className="mt-6 flex items-center gap-2 rounded-3xl bg-white p-2 shadow-lg shadow-black/5 ring-1 ring-black/5"
      >
        <Search className="ms-3 h-6 w-6 text-ink/40" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("enterCase")} className="font-latin h-14 flex-1 bg-transparent text-lg outline-none" />
        <button className="h-14 rounded-2xl bg-brand-700 px-6 font-bold text-white">{t("track")}</button>
      </form>

      <div className="mt-6 flex items-center gap-3 rounded-2xl bg-saffron-50 p-4 ring-1 ring-saffron-200">
        <Bell className="h-5 w-5 text-saffron-600" />
        <p className="text-sm font-semibold text-saffron-600">
          {lang === "ur" ? "کیس AP-24655 کی مرمت ہو گئی ہے — براہ کرم تصدیق کریں!" : "Case AP-24655 has been repaired — please confirm the fix!"}
        </p>
        <Link href="/track/AP-24655" className="ms-auto rounded-full bg-saffron-500 px-4 py-2 text-sm font-bold text-white">
          {lang === "ur" ? "تصدیق کریں" : "Confirm"}
        </Link>
      </div>

      <h2 className="mb-4 mt-10 text-2xl font-extrabold">{t("myCases")}</h2>
      <div className="space-y-4">
        {mine.map((c) => (
          <Link key={c.id} href={`/track/${c.id}`} className="group block rounded-[28px] bg-white p-5 ring-1 ring-black/5 transition hover:shadow-xl hover:shadow-black/5 hover:ring-brand-300">
            <div className="flex items-start gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
                <Image src={c.photos[0]} alt="" fill quality={60} sizes="80px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-latin text-xs font-bold text-ink/40">{c.id}</span>
                  <SeverityBadge severity={c.severity} size="sm" />
                  <StatusPill status={c.status} citizen />
                </div>
                <h3 className="mt-1 text-lg font-bold">{tr(c.title)}</h3>
                <p className="text-sm text-ink/50">{c.area} · {timeAgo(c.reportedAt, now, lang)}</p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-ink/30 transition group-hover:translate-x-1 group-hover:text-brand-600 rtl:-scale-x-100" />
            </div>
            <div className="mt-5">
              <CaseProgress status={c.status} compact />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
