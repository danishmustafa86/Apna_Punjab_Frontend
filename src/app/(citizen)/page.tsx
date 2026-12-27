"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import {
  Camera,
  Mic,
  MapPin,
  Search,
  ArrowRight,
  ShieldAlert,
  Building2,
  Clock,
  CheckCircle2,
  Users,
  Repeat,
  Siren,
  Phone,
  ChevronsLeftRight,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { CATEGORIES, CASES, CITY_STATS, DEPARTMENTS, FAISALABAD, SEVERITY, type Severity } from "@/lib/data";
import { CaseProgress, CategoryBubble, SeverityBadge, SpeakButton, cn } from "@/components/ui";
import Map from "@/components/map";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5 },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <EmergencyStrip />
      <HowItWorks />
      <Categories />
      <DangerFirst />
      <TrackSection />
      <ProofOfFix />
      <Numbers />
      <NearbyMap />
      <StaffCTA />
    </>
  );
}

/* ------------------------------------------------------------------ */

function Hero() {
  const { t, lang } = useLang();
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <Image src="/images/faisalabad-clock.jpg" alt="" fill preload quality={75} className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-950/80 via-brand-950/70 to-brand-950/95" />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-24 pt-12 md:grid-cols-[1.15fr_0.85fr] md:pb-32 md:pt-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-saffron-200 ring-1 ring-white/20">
            <span className="h-2 w-2 animate-blink rounded-full bg-saffron-300" />
            {lang === "ur" ? "فیصل آباد پائلٹ — اب فعال" : "Faisalabad pilot — now live"}
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight text-white md:text-6xl md:leading-[1.08]">
            {t("heroTitle1")}
            <br />
            <span className="text-saffron-300">{t("heroTitle2")}</span>
          </h1>
          <div className="mt-5 flex items-start gap-3">
            <p className="max-w-xl text-lg text-brand-100/90">{t("heroSub")}</p>
            <SpeakButton text={`${t("heroTitle1")} ${t("heroTitle2")} ${t("heroSub")}`} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) router.push(`/track/${q.trim().toUpperCase()}`);
            }}
            className="mt-8 flex max-w-lg items-center gap-2 rounded-full bg-white p-1.5 shadow-2xl"
          >
            <Search className="ms-3 h-5 w-5 text-ink/40" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("enterCase")}
              className="h-11 flex-1 bg-transparent text-sm outline-none"
            />
            <button className="h-11 rounded-full bg-brand-700 px-5 text-sm font-bold text-white hover:bg-brand-800">{t("track")}</button>
          </form>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-brand-100/80">
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-saffron-300" /> <b className="font-latin text-white">{CITY_STATS.citizens.toLocaleString()}</b> {lang === "ur" ? "شہری" : "citizens"}</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-saffron-300" /> <b className="font-latin text-white">{CITY_STATS.verifiedFix}%</b> {lang === "ur" ? "تصدیق شدہ مرمت" : "verified fixes"}</span>
          </div>
        </motion.div>

        {/* The big "tap and speak" button — the heart of the app */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="flex flex-col items-center">
          <Link href="/report" className="group relative flex h-64 w-64 items-center justify-center md:h-80 md:w-80">
            <span className="absolute inset-6 animate-pulse-ring rounded-full bg-saffron-400/40" />
            <span className="absolute inset-6 animate-pulse-ring rounded-full bg-saffron-400/30 [animation-delay:1s]" />
            <span className="relative flex h-48 w-48 flex-col items-center justify-center rounded-full bg-gradient-to-br from-saffron-300 to-saffron-500 text-brand-950 shadow-[0_20px_60px_-10px_rgba(249,129,7,0.7)] ring-8 ring-white/15 transition group-hover:scale-105 group-active:scale-95 md:h-60 md:w-60">
              <span className="flex items-center gap-2">
                <Camera className="h-9 w-9" />
                <Mic className="h-12 w-12 md:h-14 md:w-14" />
                <MapPin className="h-9 w-9" />
              </span>
              <span className="mt-3 text-lg font-extrabold md:text-xl">{t("reportProblem")}</span>
              <span className="text-sm font-semibold opacity-75">{t("tapToSpeak")}</span>
            </span>
          </Link>
          <div className="mt-2 flex gap-2">
            <Link href="/track" className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/20">
              <Search className="h-4 w-4" /> {t("trackCase")}
            </Link>
            <Link href="/map" className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/20">
              <MapPin className="h-4 w-4" /> {t("map")}
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function EmergencyStrip() {
  const { lang } = useLang();
  const msg =
    lang === "ur"
      ? "آگ، گیس کی بو، یا کوئی پھنسا ہوا ہے؟ شکایت نہیں — فوراً 1122 پر کال کریں۔"
      : "Fire, gas smell or someone trapped? Don't file a report — call Rescue 1122 now.";
  return (
    <div className="relative z-10 mx-auto -mt-10 max-w-5xl px-4">
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-khatra-600 p-4 text-white shadow-2xl shadow-khatra-700/30 sm:flex-row">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <Siren className="h-6 w-6 animate-blink" />
        </span>
        <p className="flex-1 text-center font-semibold sm:text-start">{msg}</p>
        <SpeakButton text={msg} />
        <a href="tel:1122" className="flex items-center gap-2 rounded-full bg-white px-5 py-3 font-extrabold text-khatra-700 hover:bg-khatra-50">
          <Phone className="h-5 w-5" /> <span className="font-latin">1122</span>
        </a>
      </div>
    </div>
  );
}

function SectionTitle({ title, sub, center }: { title: string; sub?: string; center?: boolean }) {
  return (
    <div className={cn("mb-10 flex flex-col gap-3", center && "items-center text-center")}>
      <div className="flex items-center gap-3">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
        <SpeakButton text={`${title}. ${sub ?? ""}`} />
      </div>
      {sub && <p className="max-w-2xl text-lg text-ink/60">{sub}</p>}
    </div>
  );
}

function HowItWorks() {
  const { t } = useLang();
  const steps = [
    { icon: Camera, title: t("step1"), d: t("step1d"), img: "/images/manhole.jpg", color: "bg-brand-600" },
    { icon: Mic, title: t("step2"), d: t("step2d"), img: "/images/man-phone.jpg", color: "bg-saffron-500" },
    { icon: MapPin, title: t("step3"), d: t("step3d"), img: "/images/walled-city.jpg", color: "bg-sky-600" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20">
      <SectionTitle title={t("howItWorks")} center />
      <div className="grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <motion.div key={i} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.1 }} className="group relative overflow-hidden rounded-[32px] bg-white ring-1 ring-black/5">
            <div className="relative h-52 overflow-hidden">
              <Image src={s.img} alt="" fill quality={60} sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <span className="font-latin absolute start-4 top-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl font-extrabold text-ink shadow-lg">{i + 1}</span>
            </div>
            <div className="relative -mt-8 px-6 pb-6">
              <span className={cn("flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-xl ring-4 ring-white", s.color)}>
                <s.icon className="h-8 w-8" />
              </span>
              <div className="mt-4 flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold">{s.title}</h3>
                <SpeakButton text={`${s.title}. ${s.d}`} size="sm" />
              </div>
              <p className="mt-1 text-ink/60">{s.d}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Link href="/report" className="group flex items-center gap-2 rounded-full bg-brand-700 px-7 py-4 text-lg font-bold text-white shadow-xl shadow-brand-700/30 hover:bg-brand-800">
          <Camera className="h-5 w-5" /> {t("reportProblem")} <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1 rtl:-scale-x-100" />
        </Link>
      </div>
    </section>
  );
}

function Categories() {
  const { t, tr } = useLang();
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24">
      <SectionTitle title={t("whatReport")} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {CATEGORIES.map((c, i) => (
          <motion.div key={c.id} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.05 }}>
            <Link href={`/report?cat=${c.id}`} className="group relative block h-56 overflow-hidden rounded-[28px] md:h-64">
              <Image src={c.photo} alt="" fill quality={60} sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute end-3 top-3">
                <SpeakButton text={`${tr(c.name)}. ${tr(c.examples)}`} size="sm" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <CategoryBubble id={c.id} className="h-12 w-12 shadow-lg" iconClass="h-6 w-6" />
                <h3 className="mt-3 text-lg font-bold md:text-xl">{tr(c.name)}</h3>
                <p className="line-clamp-2 text-xs text-white/75 md:text-sm">{tr(c.examples)}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function DangerFirst() {
  const { t, tr, lang } = useLang();
  const levels: Severity[] = ["P0", "P1", "P2", "P3"];
  const fmt = (h: number) => (h < 1 ? (lang === "ur" ? `${h * 60} منٹ` : `${h * 60} min`) : h < 24 ? (lang === "ur" ? `${h} گھنٹے` : `${h} hours`) : lang === "ur" ? `${h / 24} دن` : `${h / 24} days`);
  return (
    <section className="mt-24 bg-ink py-20 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:grid-cols-2">
        <motion.div {...fadeUp}>
          <span className="inline-flex items-center gap-2 rounded-full bg-khatra-600/20 px-3 py-1 text-sm font-bold text-khatra-500">
            <ShieldAlert className="h-4 w-4" /> {lang === "ur" ? "خطرہ لین" : "Khatra lane"}
          </span>
          <div className="mt-4 flex items-center gap-3">
            <h2 className="text-4xl font-extrabold">{t("dangerFirst")}</h2>
            <SpeakButton text={`${t("dangerFirst")}. ${t("dangerFirstSub")}`} />
          </div>
          <p className="mt-4 text-lg text-white/70">{t("dangerFirstSub")}</p>
          <div className="relative mt-8 h-64 overflow-hidden rounded-[28px]">
            <Image src="/images/lineman-pole.jpg" alt="" fill quality={60} sizes="50vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute bottom-4 start-4 end-4 rounded-2xl bg-white/10 p-3 text-sm backdrop-blur-md ring-1 ring-white/20">
              <div className="flex items-center gap-2">
                <SeverityBadge severity="P0" size="sm" />
                <span className="font-semibold">{lang === "ur" ? "کھلا گٹر، اسکول سے 80 میٹر، آج رات بارش" : "Open manhole · 80 m from school · rain tonight"}</span>
              </div>
              <p className="mt-1 text-xs text-white/70">{lang === "ur" ? "ہر درجے کی وجہ بتائی جاتی ہے" : "Every danger level comes with a reason you can read"}</p>
            </div>
          </div>
        </motion.div>
        <div className="space-y-3">
          {levels.map((l, i) => {
            const s = SEVERITY[l];
            return (
              <motion.div key={l} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.08 }} className="flex items-center gap-4 rounded-3xl bg-white/5 p-4 ring-1 ring-white/10">
                <span className={cn("font-latin flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold", s.bg)}>{l}</span>
                <div className="flex-1">
                  <div className="font-bold">{tr(s.label)}</div>
                  <div className="text-sm text-white/60">{tr(s.meaning)}</div>
                </div>
                <div className="text-end text-sm">
                  {s.safeH ? (
                    <>
                      <div className="flex items-center justify-end gap-1 font-bold text-saffron-300"><Clock className="h-3.5 w-3.5" /> {fmt(s.safeH)}</div>
                      <div className="text-[11px] text-white/50">{lang === "ur" ? "محفوظ کرنا" : "make safe"}</div>
                    </>
                  ) : (
                    <>
                      <div className="font-bold text-white/80">{fmt(s.fixH)}</div>
                      <div className="text-[11px] text-white/50">{lang === "ur" ? "مرمت" : "fix"}</div>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
          <p className="px-2 pt-2 text-sm text-white/50">
            {lang === "ur" ? "AI خطرہ بڑھا سکتا ہے، لیکن خطرہ کم صرف ذمہ دار افسر تحریری وجہ کے ساتھ کر سکتا ہے۔" : "AI can raise the danger level. Only a named officer, with a written reason, can lower a Khatra case."}
          </p>
        </div>
      </div>
    </section>
  );
}

function TrackSection() {
  const { t, tr, lang } = useLang();
  const c = CASES[0];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24">
      <div className="grid items-center gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <motion.div {...fadeUp}>
          <SectionTitle
            title={t("trackLikeParcel")}
            sub={lang === "ur" ? "ہر قدم پر اطلاع: موصول، محکمے کو بھیجا، محفوظ کیا، مرمت ہوئی، آپ کی تصدیق۔ آپ دیکھ سکتے ہیں کس کے پاس ہے اور کتنا وقت باقی ہے۔" : "A notification at every step: received, sent to department, made safe, fixed, your confirmation. See who has it and how much time is left."}
          />
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Building2, v: "WASA", l: lang === "ur" ? "ذمہ دار محکمہ" : "Owner" },
              { icon: Clock, v: lang === "ur" ? "1 گھنٹہ 54 منٹ" : "1h 54m", l: lang === "ur" ? "محفوظ ہونے میں لگا" : "to make safe" },
              { icon: Repeat, v: "14", l: t("supporters") },
            ].map((x, i) => (
              <div key={i} className="rounded-3xl bg-white p-4 ring-1 ring-black/5">
                <x.icon className="h-5 w-5 text-brand-600" />
                <div className="mt-2 font-latin text-lg font-extrabold">{x.v}</div>
                <div className="text-xs text-ink/50">{x.l}</div>
              </div>
            ))}
          </div>
        </motion.div>
        <motion.div {...fadeUp} className="rounded-[32px] bg-white p-6 shadow-xl shadow-black/5 ring-1 ring-black/5">
          <div className="flex items-start gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
              <Image src={c.photos[0]} alt="" fill quality={60} sizes="80px" className="object-cover" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-latin text-xs font-bold text-ink/40">{c.id}</span>
                <SeverityBadge severity={c.severity} size="sm" />
              </div>
              <h3 className="mt-1 text-lg font-bold">{tr(c.title)}</h3>
              <p className="text-sm text-ink/50">{c.area}</p>
            </div>
          </div>
          <div className="mt-8">
            <CaseProgress status={c.status} />
          </div>
          <Link href={`/track/${c.id}`} className="mt-8 flex items-center justify-center gap-2 rounded-2xl bg-brand-50 py-3 font-bold text-brand-800 hover:bg-brand-100">
            {lang === "ur" ? "مکمل تفصیل دیکھیں" : "See full tracking"} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function BeforeAfter({ before, after }: { before: string; after: string }) {
  const { t } = useLang();
  const [pos, setPos] = useState(50);
  return (
    <div className="relative h-80 select-none overflow-hidden rounded-[28px] md:h-96" dir="ltr">
      <Image src={after} alt="after" fill quality={75} sizes="50vw" className="object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt="before" fill quality={75} sizes="50vw" className="object-cover" />
      </div>
      <span className="absolute start-3 top-3 rounded-full bg-khatra-600 px-3 py-1 text-xs font-bold text-white">{t("before")}</span>
      <span className="absolute end-3 top-3 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">{t("after")}</span>
      <div className="absolute inset-y-0 w-1 bg-white shadow" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-xl">
          <ChevronsLeftRight className="h-5 w-5" />
        </span>
      </div>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" aria-label="Compare before and after" />
    </div>
  );
}

function ProofOfFix() {
  const { t, lang } = useLang();
  const [answer, setAnswer] = useState<string | null>(null);
  const opts = [
    { k: "yes", e: "👍", l: t("yes"), c: "bg-brand-600" },
    { k: "partly", e: "🤏", l: t("partly"), c: "bg-saffron-500" },
    { k: "no", e: "👎", l: t("no"), c: "bg-khatra-600" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <motion.div {...fadeUp}>
          <BeforeAfter before="/images/pothole-water.jpg" after="/images/road-paving.jpg" />
        </motion.div>
        <motion.div {...fadeUp}>
          <SectionTitle title={t("proofTitle")} sub={t("proofSub")} />
          <ul className="mb-8 space-y-3">
            {(lang === "ur"
              ? ["موقع سے لائیو کیمرہ تصویر — گیلری نہیں", "جگہ اور وقت کی خودکار جانچ", "AI پہلے/بعد کا موازنہ", "72 گھنٹے آپ کی تصدیق کا وقت"]
              : ["Live camera photo from the site — no gallery", "Location and time checked automatically", "AI compares before and after", "72 hours for you to confirm or dispute"]
            ).map((x) => (
              <li key={x} className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-brand-600" />
                <span className="font-medium">{x}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-center justify-between">
              <span className="font-bold">{t("isFixed")}</span>
              <SpeakButton text={t("isFixed")} size="sm" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {opts.map((o) => (
                <button
                  key={o.k}
                  onClick={() => setAnswer(o.k)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-2xl py-3 text-white transition",
                    o.c,
                    answer && answer !== o.k && "opacity-40",
                    answer === o.k && "ring-4 ring-black/10 scale-105",
                  )}
                >
                  <span className="text-3xl">{o.e}</span>
                  <span className="text-sm font-bold">{o.l}</span>
                </button>
              ))}
            </div>
            {answer && (
              <p className="mt-3 text-sm text-ink/60">
                {answer === "yes"
                  ? lang === "ur" ? "شکریہ! کیس \"ٹھیک اور تصدیق شدہ\" کے طور پر بند ہو گا۔" : "Thank you! The case closes as “Fixed and confirmed”."
                  : lang === "ur" ? "کیس خود بخود دوبارہ کھل جائے گا اور اوپر افسر کو جائے گا۔" : "The case reopens automatically and goes one level up."}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Numbers() {
  const { t, lang } = useLang();
  const items = [
    { v: `${CITY_STATS.medianSafeP0H}h`, l: lang === "ur" ? "خطرہ جگہ محفوظ کرنے کا اوسط وقت" : "Median time to make a Khatra site safe", c: "from-khatra-600 to-khatra-700" },
    { v: `${CITY_STATS.verifiedFix}%`, l: lang === "ur" ? "تصدیق شدہ مرمت" : "Verified-fix rate", c: "from-brand-600 to-brand-800" },
    { v: `${CITY_STATS.reopen}%`, l: lang === "ur" ? "دوبارہ کھلنے کی شرح" : "Reopen rate (lower is better)", c: "from-saffron-400 to-saffron-600" },
    { v: `${CITY_STATS.avgTrust}/5`, l: lang === "ur" ? "شہریوں کا اعتماد" : "Citizen trust after fix", c: "from-sky-500 to-sky-700" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24">
      <SectionTitle title={t("liveNumbers")} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((x, i) => (
          <motion.div key={i} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.08 }} className={cn("rounded-[28px] bg-gradient-to-br p-6 text-white", x.c)}>
            <div className="font-latin text-4xl font-extrabold md:text-5xl">{x.v}</div>
            <div className="mt-2 text-sm font-medium text-white/85">{x.l}</div>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 no-scrollbar flex gap-3 overflow-x-auto pb-2">
        {DEPARTMENTS.map((d) => (
          <div key={d.id} className="flex shrink-0 items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-black/5">
            <span className={cn("font-latin flex h-10 min-w-10 items-center justify-center rounded-xl px-2 text-xs font-extrabold text-white", d.color)}>{d.short}</span>
            <div className="text-sm">
              <div className="font-bold">{d.stats.verifiedFix}% <span className="font-normal text-ink/50">{lang === "ur" ? "تصدیق شدہ" : "verified"}</span></div>
              <div className="text-xs text-ink/50">{lang === "ur" ? "اعتماد" : "Trust"} {d.stats.trust}/5 · {lang === "ur" ? "اوسط" : "avg"} {d.stats.avgFixDays}d</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function NearbyMap() {
  const { t, tr, lang } = useLang();
  const open = CASES.filter((c) => c.status !== "closed");
  const p0 = open.filter((c) => c.severity === "P0");
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24">
      <SectionTitle title={t("nearbyAlerts")} />
      <div className="grid gap-4 md:grid-cols-[1fr_360px]">
        <div className="h-[420px] overflow-hidden rounded-[28px] ring-1 ring-black/5">
          <Map
            center={FAISALABAD}
            zoom={13}
            scrollWheel={false}
            markers={open.map((c) => ({
              id: c.id,
              lat: c.lat,
              lng: c.lng,
              color: SEVERITY[c.severity].dot,
              pulse: c.severity === "P0",
              popup: (
                <Link href={`/track/${c.id}`} className="font-semibold">
                  {c.title.en} →
                </Link>
              ),
            }))}
          />
        </div>
        <div className="space-y-3">
          {p0.map((c) => (
            <Link key={c.id} href={`/track/${c.id}`} className="flex gap-3 rounded-3xl bg-khatra-50 p-4 ring-1 ring-khatra-100 transition hover:ring-khatra-500">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-khatra-600 text-white">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <div>
                <div className="font-bold text-khatra-700">{tr(c.title)}</div>
                <div className="text-xs text-ink/60">{tr(c.landmark)}</div>
              </div>
            </Link>
          ))}
          <Link href="/map" className="flex items-center justify-center gap-2 rounded-3xl bg-white p-4 font-bold text-brand-800 ring-1 ring-black/5 hover:ring-brand-400">
            <MapPin className="h-4 w-4" /> {lang === "ur" ? "پورا نقشہ کھولیں" : "Open full map"}
          </Link>
        </div>
      </div>
    </section>
  );
}

function StaffCTA() {
  const { t } = useLang();
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24">
      <div className="relative overflow-hidden rounded-[36px] bg-brand-900 p-8 text-white md:p-12">
        <Image src="/images/road-paving.jpg" alt="" fill quality={60} sizes="100vw" className="object-cover opacity-25" />
        <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-saffron-300 text-brand-950">
            <Building2 className="h-8 w-8" />
          </span>
          <div className="flex-1">
            <h3 className="text-2xl font-extrabold md:text-3xl">{t("fromDept")}</h3>
            <p className="mt-1 max-w-xl text-brand-100/80">{t("fromDeptSub")}</p>
          </div>
          <Link href="/staff" className="flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-bold text-brand-900 hover:bg-saffron-100">
            {t("staffPortal")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
