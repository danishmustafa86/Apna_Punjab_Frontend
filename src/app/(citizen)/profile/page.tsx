"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  BadgeCheck,
  Bell,
  EyeOff,
  Languages,
  Phone,
  ShieldCheck,
  Award,
  Users,
  ThumbsUp,
  Camera,
  MapPin,
  Settings,
  Volume2,
  ChevronRight,
  WifiOff,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useNow } from "@/lib/hooks";
import { CASES, timeAgo, hoursAgo } from "@/lib/data";
import { SeverityBadge, SpeakButton, StatusPill, cn } from "@/components/ui";

/** Citizen profile — kept separate from the staff profile (/staff/profile). */
export default function CitizenProfile() {
  const { t, tr, lang, setLang } = useLang();
  const now = useNow();
  const mine = CASES.filter((c) => c.mine);
  const [anon, setAnon] = useState(true);
  const [voiceHelp, setVoiceHelp] = useState(true);
  const [alerts, setAlerts] = useState(true);

  const notifications = [
    { at: hoursAgo(2.1), icon: ShieldCheck, color: "bg-teal-600", text: { en: "AP-24817: Site made safe — barricade placed", ur: "AP-24817: جگہ محفوظ کر دی گئی" } },
    { at: hoursAgo(5.5), icon: ThumbsUp, color: "bg-saffron-500", text: { en: "AP-24655: Please confirm the repair", ur: "AP-24655: براہ کرم مرمت کی تصدیق کریں" } },
    { at: hoursAgo(4.2), icon: Users, color: "bg-purple-600", text: { en: "AP-24817: 13 more people reported this", ur: "AP-24817: 13 مزید لوگوں نے رپورٹ کیا" } },
    { at: hoursAgo(50), icon: BadgeCheck, color: "bg-brand-600", text: { en: "AP-24533: Fixed and confirmed", ur: "AP-24533: ٹھیک اور تصدیق شدہ" } },
  ];

  const badges = [
    { e: "🛡️", l: { en: "Street Guardian", ur: "گلی کا محافظ" }, d: { en: "Reported a Khatra hazard", ur: "خطرناک مسئلہ رپورٹ کیا" }, on: true },
    { e: "✅", l: { en: "Fix Checker", ur: "مرمت کی جانچ" }, d: { en: "Confirmed 3 fixes", ur: "3 مرمتوں کی تصدیق" }, on: true },
    { e: "🤝", l: { en: "Community Voice", ur: "عوام کی آواز" }, d: { en: "10 me-too supports", ur: "10 بار میرا بھی" }, on: false },
    { e: "🌧️", l: { en: "Monsoon Hero", ur: "مون سون ہیرو" }, d: { en: "Reported during rain", ur: "بارش میں رپورٹ کیا" }, on: false },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[32px] bg-brand-900 p-6 text-white md:p-8">
        <Image src="/images/lahore-mall-road.jpg" alt="" fill quality={60} sizes="100vw" className="object-cover opacity-20" />
        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-saffron-300 text-4xl font-extrabold text-brand-950 ring-4 ring-white/20">
            {lang === "ur" ? "ع" : "A"}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-extrabold">{lang === "ur" ? "علی رضا" : "Ali Raza"}</h1>
              <BadgeCheck className="h-6 w-6 text-saffron-300" />
            </div>
            <p className="font-latin mt-1 flex items-center gap-2 text-brand-100">
              <Phone className="h-4 w-4" /> +92 3•• ••• •412 · <span className="text-xs">{lang === "ur" ? "تصدیق شدہ نمبر" : "verified number"}</span>
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-brand-100/80">
              <MapPin className="h-4 w-4" /> Peoples Colony, Faisalabad
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-center ring-1 ring-white/15 backdrop-blur">
            <div className="text-xs text-brand-100">{lang === "ur" ? "رپورٹ کی درستگی" : "Report accuracy"}</div>
            <div className="font-latin text-3xl font-extrabold text-saffron-300">96%</div>
          </div>
        </div>
        <div className="relative mt-6 grid grid-cols-4 gap-2 text-center">
          {[
            { icon: Camera, v: mine.length, l: lang === "ur" ? "شکایات" : "Reports" },
            { icon: Users, v: 7, l: t("meToo") },
            { icon: ThumbsUp, v: 3, l: lang === "ur" ? "تصدیقیں" : "Confirmed" },
            { icon: Award, v: 2, l: lang === "ur" ? "بیجز" : "Badges" },
          ].map((x, i) => (
            <div key={i} className="rounded-2xl bg-white/10 p-3">
              <x.icon className="mx-auto h-5 w-5 text-saffron-300" />
              <div className="font-latin mt-1 text-2xl font-extrabold">{x.v}</div>
              <div className="text-[11px] text-brand-100">{x.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* My reports */}
          <section className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">{t("myCases")}</h2>
              <Link href="/report" className="rounded-full bg-saffron-400 px-4 py-2 text-sm font-bold text-brand-950">+ {t("report")}</Link>
            </div>
            <div className="divide-y divide-black/5">
              {mine.map((c) => (
                <Link key={c.id} href={`/track/${c.id}`} className="flex items-center gap-3 py-3 hover:bg-cream/60">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <Image src={c.photos[0]} alt="" fill quality={60} sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">{tr(c.title)}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={c.severity} size="sm" />
                      <StatusPill status={c.status} citizen />
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-ink/30 rtl:-scale-x-100" />
                </Link>
              ))}
            </div>
          </section>

          {/* Notifications */}
          <section className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold"><Bell className="h-5 w-5" /> {lang === "ur" ? "اطلاعات" : "Notifications"}</h2>
            <div className="space-y-3">
              {notifications.map((n, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white", n.color)}><n.icon className="h-5 w-5" /></span>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{tr(n.text)}</div>
                    <div className="text-xs text-ink/40">{timeAgo(n.at, now, lang)}</div>
                  </div>
                  <SpeakButton text={tr(n.text)} size="sm" />
                </div>
              ))}
            </div>
          </section>

          {/* Badges */}
          <section className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
            <h2 className="mb-4 text-xl font-extrabold">{lang === "ur" ? "میرے بیجز" : "My badges"}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {badges.map((b, i) => (
                <div key={i} className={cn("rounded-3xl p-4 text-center", b.on ? "bg-saffron-50 ring-1 ring-saffron-200" : "bg-black/[0.03] opacity-50 grayscale")}>
                  <div className="text-4xl">{b.e}</div>
                  <div className="mt-2 text-sm font-bold">{tr(b.l)}</div>
                  <div className="text-[11px] text-ink/50">{tr(b.d)}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Settings */}
        <aside className="space-y-4">
          <section className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold"><Settings className="h-5 w-5" /> {lang === "ur" ? "ترتیبات" : "Settings"}</h2>
            <div className="mb-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Languages className="h-4 w-4" /> {lang === "ur" ? "زبان" : "Language"}</div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setLang("ur")} className={cn("rounded-2xl py-3 font-bold ring-1", lang === "ur" ? "bg-brand-700 text-white ring-brand-700" : "ring-black/10")}>اردو</button>
                <button onClick={() => setLang("en")} className={cn("font-latin rounded-2xl py-3 font-bold ring-1", lang === "en" ? "bg-brand-700 text-white ring-brand-700" : "ring-black/10")}>English</button>
              </div>
            </div>
            <Toggle icon={EyeOff} on={anon} set={setAnon} label={t("stayAnonymous")} />
            <Toggle icon={Volume2} on={voiceHelp} set={setVoiceHelp} label={lang === "ur" ? "ہر قدم پڑھ کر سنائیں" : "Read every step aloud"} />
            <Toggle icon={Bell} on={alerts} set={setAlerts} label={lang === "ur" ? "قریبی خطرے کی اطلاع" : "Danger alerts near me"} />
            <Toggle icon={WifiOff} on={true} set={() => {}} label={lang === "ur" ? "سگنل نہ ہو تو بعد میں بھیجیں" : "Queue reports when offline"} />
          </section>
          <section className="rounded-[28px] bg-brand-50 p-5 ring-1 ring-brand-100">
            <ShieldCheck className="h-6 w-6 text-brand-700" />
            <h3 className="mt-2 font-bold">{lang === "ur" ? "آپ کی پرائیویسی" : "Your privacy"}</h3>
            <p className="mt-1 text-sm text-ink/70">
              {lang === "ur"
                ? "آپ کا فون نمبر کبھی محکمے کو نہیں دکھایا جاتا۔ لوکیشن صرف شکایت کے لیے محفوظ ہوتی ہے۔"
                : "Your phone number is never shown to department staff. Location is stored only for the report, never tracked."}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Toggle({ icon: Icon, on, set, label }: { icon: typeof Bell; on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <button onClick={() => set(!on)} className="flex w-full items-center gap-3 border-t border-black/5 py-3 text-start">
      <Icon className="h-5 w-5 text-ink/60" />
      <span className="flex-1 text-sm font-semibold">{label}</span>
      <span className={cn("relative h-7 w-12 shrink-0 rounded-full transition", on ? "bg-brand-600" : "bg-black/15")}>
        <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", on ? "start-6" : "start-1")} />
      </span>
    </button>
  );
}
