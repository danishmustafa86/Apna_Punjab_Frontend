"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Building2,
  Clock,
  Users,
  MapPin,
  Sparkles,
  Mic,
  Share2,
  Bell,
  HardHat,
  CheckCircle2,
  AlertTriangle,
  Camera,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useNow } from "@/lib/hooks";
import {
  CASES,
  DEPARTMENTS,
  SEVERITY,
  STATUS,
  caseById,
  deptById,
  formatDuration,
  hoursAgo,
  nextDeadline,
  timeAgo,
  type Case,
} from "@/lib/data";
import { CaseProgress, CategoryBubble, FACES, SeverityBadge, SpeakButton, StatusPill, cn } from "@/components/ui";
import Map from "@/components/map";

/** Unknown AP-249xx ids are reports just sent from the wizard (prototype). */
function freshCase(id: string): Case {
  return {
    ...CASES[0],
    id,
    status: "received",
    supporters: 1,
    reportedAt: hoursAgo(0.02),
    mine: true,
    timeline: [{ status: "received", at: hoursAgo(0.02), by: { en: "You", ur: "آپ" }, note: { en: "Photo + voice note + pin", ur: "تصویر + آواز + لوکیشن" } }],
  };
}

export default function CaseTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const { t, tr, lang } = useLang();
  const now = useNow(1000);
  const found = caseById(id);
  const c = found ?? (/^AP-249\d\d$/i.test(id) ? freshCase(id.toUpperCase()) : null);

  if (!c) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <span className="text-6xl">🔍</span>
        <h1 className="mt-4 text-2xl font-extrabold">{lang === "ur" ? "کیس نہیں ملا" : "Case not found"}</h1>
        <p className="font-latin mt-2 text-ink/60">{id}</p>
        <Link href="/track" className="mt-6 rounded-2xl bg-brand-700 px-6 py-3 font-bold text-white">{t("trackCase")}</Link>
      </div>
    );
  }

  const dept = c.dept ? deptById(c.dept) : null;
  const sev = SEVERITY[c.severity];
  const deadline = nextDeadline(c);
  const remaining = deadline ? deadline.due - now : 0;
  const statusSpeech = `${tr(c.title)}. ${tr(STATUS[c.status].citizen)}. ${tr(sev.label)}.`;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-6">
      <Link href="/track" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-ink/60 hover:text-ink">
        <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" /> {t("myCases")}
      </Link>

      {/* Header card */}
      <div className="overflow-hidden rounded-[32px] bg-white ring-1 ring-black/5">
        <div className="relative h-56 md:h-72">
          <Image src={c.photos[0]} alt="" fill preload quality={75} sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute end-4 top-4 flex gap-2">
            <button className="rounded-full bg-white/90 p-2.5 shadow" aria-label="Share"><Share2 className="h-4 w-4" /></button>
            <button className="rounded-full bg-white/90 p-2.5 shadow" aria-label="Notifications"><Bell className="h-4 w-4" /></button>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-latin rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">{c.id}</span>
              <SeverityBadge severity={c.severity} />
              <StatusPill status={c.status} citizen />
            </div>
            <div className="mt-2 flex items-center gap-3">
              <h1 className="text-2xl font-extrabold md:text-4xl">{tr(c.title)}</h1>
              <SpeakButton text={statusSpeech} />
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/80">
              <MapPin className="h-4 w-4" /> {tr(c.landmark)} · {c.area}
            </p>
          </div>
        </div>
        <div className="p-5 md:p-8">
          <CaseProgress status={c.status} />
        </div>
      </div>

      {/* Confirm fix — when awaiting confirmation */}
      {c.status === "awaiting_confirmation" && <ConfirmFix c={c} />}
      {c.status === "closed" && <TrustRating c={c} />}
      {c.status === "reopened" && (
        <div className="mt-6 flex items-start gap-4 rounded-[28px] bg-khatra-50 p-5 ring-1 ring-khatra-100">
          <AlertTriangle className="h-8 w-8 shrink-0 text-khatra-600" />
          <div>
            <h3 className="text-lg font-bold text-khatra-700">{lang === "ur" ? "آپ نے بتایا کہ مسئلہ ٹھیک نہیں ہوا" : "Citizens said this was not fixed"}</h3>
            <p className="text-sm text-ink/70">{lang === "ur" ? "کیس دوبارہ کھول کر سپروائزر کو بھیج دیا گیا ہے۔ محکمے کا ری اوپن ریکارڈ بڑھ گیا ہے۔" : "The case was reopened and escalated to the supervisor. The department's reopen count went up."}</p>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Deadline + facts */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className={cn("rounded-3xl p-5 text-white", remaining < 0 ? "bg-khatra-600" : "bg-brand-800")}>
              <Timer className="h-6 w-6 opacity-80" />
              {deadline ? (
                <>
                  <div className="font-latin mt-2 text-2xl font-extrabold tabular-nums">{formatDuration(remaining, lang)}</div>
                  <div className="text-xs text-white/75">{tr(deadline.label)}</div>
                </>
              ) : (
                <>
                  <div className="mt-2 text-2xl font-extrabold">✓</div>
                  <div className="text-xs text-white/75">{c.closureLabel ? tr(c.closureLabel) : tr(STATUS.closed.citizen)}</div>
                </>
              )}
            </div>
            <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <Users className="h-6 w-6 text-purple-600" />
              <div className="font-latin mt-2 text-2xl font-extrabold">{c.supporters}</div>
              <div className="text-xs text-ink/50">{t("supporters")}</div>
            </div>
            <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <Clock className="h-6 w-6 text-saffron-500" />
              <div className="font-latin mt-2 text-2xl font-extrabold">{dept ? `${dept.stats.avgFixDays}d` : "—"}</div>
              <div className="text-xs text-ink/50">{t("avgTime")} {dept && `(${dept.short})`}</div>
            </div>
          </div>

          {/* Why this danger level */}
          <div className={cn("rounded-[28px] p-5 ring-1", sev.soft, "ring-black/5")}>
            <div className="flex items-center gap-2">
              <Sparkles className={cn("h-5 w-5", sev.text)} />
              <h3 className="font-bold">{lang === "ur" ? "یہ خطرے کا درجہ کیوں؟" : "Why this danger level?"}</h3>
              <SpeakButton text={tr(c.reason)} size="sm" className="ms-auto" />
            </div>
            <p className="mt-2 text-lg font-semibold">{tr(c.reason)}</p>
            <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              <div className="rounded-2xl bg-white/80 p-3"><b>{lang === "ur" ? "جواب" : "Acknowledge"}</b><br />{sev.ackH < 1 ? `${sev.ackH * 60} min` : `${sev.ackH} h`}</div>
              <div className="rounded-2xl bg-white/80 p-3"><b>{lang === "ur" ? "محفوظ کرنا" : "Make safe"}</b><br />{sev.safeH ? `${sev.safeH} h` : "—"}</div>
              <div className="rounded-2xl bg-white/80 p-3"><b>{lang === "ur" ? "مستقل مرمت" : "Permanent fix"}</b><br />{sev.fixH < 72 ? `${sev.fixH} h` : `${sev.fixH / 24} days`}</div>
            </div>
          </div>

          {/* Voice note */}
          {c.voiceNote && (
            <div className="flex items-center gap-4 rounded-[28px] bg-white p-5 ring-1 ring-black/5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-saffron-400 text-brand-950"><Mic className="h-6 w-6" /></span>
              <div className="flex-1">
                <div className="text-xs font-semibold text-ink/50">{lang === "ur" ? "آپ کا وائس نوٹ" : "Your voice note"}</div>
                <p className="font-semibold">{tr(c.voiceNote)}</p>
              </div>
            </div>
          )}

          {/* Before / after */}
          {(c.afterPhoto || c.timeline.some((e) => e.photo)) && (
            <div className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
              <h3 className="mb-4 font-bold">{lang === "ur" ? "موقع کی تصاویر" : "Evidence from the site"}</h3>
              <div className="grid grid-cols-2 gap-3">
                <figure>
                  <div className="relative h-48 overflow-hidden rounded-2xl">
                    <Image src={c.photos[0]} alt="" fill quality={60} sizes="300px" className="object-cover" />
                    <span className="absolute start-2 top-2 rounded-full bg-khatra-600 px-2.5 py-1 text-xs font-bold text-white">{t("before")}</span>
                  </div>
                </figure>
                <figure>
                  <div className="relative h-48 overflow-hidden rounded-2xl">
                    <Image src={c.afterPhoto ?? c.timeline.find((e) => e.photo)!.photo!} alt="" fill quality={60} sizes="300px" className="object-cover" />
                    <span className="absolute start-2 top-2 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">{t("after")}</span>
                    <span className="absolute inset-x-2 bottom-2 flex items-center gap-1 rounded-xl bg-black/60 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
                      <Camera className="h-3 w-3" /> {lang === "ur" ? "لائیو کیمرہ · موقع پر · وقت درج" : "Live camera · on site · time-stamped"}
                    </span>
                  </div>
                </figure>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="rounded-[28px] bg-white p-5 ring-1 ring-black/5 md:p-6">
            <h3 className="mb-5 font-bold">{lang === "ur" ? "مکمل تاریخ" : "Full history"}</h3>
            <ol className="relative space-y-6 border-s-2 border-dashed border-black/10 ps-6">
              {[...c.timeline].reverse().map((e, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="relative">
                  <span className={cn("absolute -start-[33px] top-0.5 h-4 w-4 rounded-full ring-4 ring-white", STATUS[e.status].color)} />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{tr(STATUS[e.status].citizen)}</span>
                    <span className="text-xs text-ink/40">{timeAgo(e.at, now, lang)}</span>
                  </div>
                  <div className="text-sm text-ink/60">{tr(e.by)}</div>
                  {e.note && <div className="mt-1 text-sm">{tr(e.note)}</div>}
                  {e.photo && (
                    <div className="relative mt-2 h-24 w-36 overflow-hidden rounded-xl">
                      <Image src={e.photo} alt="" fill quality={60} sizes="144px" className="object-cover" />
                    </div>
                  )}
                </motion.li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
            <h3 className="mb-3 text-sm font-bold text-ink/50">{lang === "ur" ? "ذمہ دار محکمہ" : "Responsible department"}</h3>
            {dept ? (
              <>
                <div className="flex items-center gap-3">
                  <span className={cn("font-latin flex h-14 min-w-14 items-center justify-center rounded-2xl px-2 text-sm font-extrabold text-white", dept.color)}>{dept.short}</span>
                  <div>
                    <div className="font-bold">{tr(dept.name)}</div>
                    <div className="text-xs text-ink/50">{tr(dept.handles)}</div>
                  </div>
                </div>
                {c.officer && (
                  <div className="mt-4 flex items-center gap-3 rounded-2xl bg-cream p-3">
                    <HardHat className="h-5 w-5 text-saffron-500" />
                    <div className="text-sm">
                      <div className="text-xs text-ink/50">{lang === "ur" ? "فیلڈ افسر" : "Field officer"}</div>
                      <div className="font-latin font-semibold">{c.officer}</div>
                    </div>
                  </div>
                )}
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-2xl bg-brand-50 p-2"><div className="font-latin text-base font-extrabold text-brand-800">{dept.stats.verifiedFix}%</div>{lang === "ur" ? "تصدیق شدہ" : "verified"}</div>
                  <div className="rounded-2xl bg-khatra-50 p-2"><div className="font-latin text-base font-extrabold text-khatra-700">{dept.stats.reopen}%</div>{lang === "ur" ? "دوبارہ کھلے" : "reopened"}</div>
                  <div className="rounded-2xl bg-saffron-50 p-2"><div className="font-latin text-base font-extrabold text-saffron-600">{dept.stats.trust}</div>{lang === "ur" ? "اعتماد" : "trust"}</div>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-3 rounded-2xl bg-fuchsia-50 p-3">
                <Building2 className="h-5 w-5 shrink-0 text-fuchsia-600" />
                <p className="text-sm">
                  {lang === "ur"
                    ? "ضلعی ٹرائج ڈیسک (ڈی سی آفس) 2 گھنٹے میں ذمہ دار محکمہ طے کرے گا۔ اس دوران قریبی محکمہ جگہ محفوظ کرے گا۔"
                    : "The District Triage Desk (DC office) will decide the owner within 2 hours. Meanwhile the nearest capable team must make the site safe."}
                </p>
              </div>
            )}
          </div>

          <div className="h-64 overflow-hidden rounded-[28px] ring-1 ring-black/5">
            <Map center={[c.lat, c.lng]} zoom={16} scrollWheel={false} markers={[{ id: c.id, lat: c.lat, lng: c.lng, color: sev.dot, pulse: c.severity === "P0" }]} />
          </div>

          <MeToo c={c} />

          <div className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
            <h3 className="mb-3 text-sm font-bold text-ink/50">{lang === "ur" ? "اسی قسم کے مسائل کا اوسط وقت" : "Average time for this kind of problem"}</h3>
            {DEPARTMENTS.filter((d) => d.categories.includes(c.category)).map((d) => (
              <div key={d.id} className="mb-3">
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-latin font-semibold">{d.short}</span>
                  <span className="font-latin text-ink/60">{d.stats.avgFixDays} d</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-black/5">
                  <div className={cn("h-full rounded-full", d.color)} style={{ width: `${Math.min(100, (d.stats.avgFixDays / 7) * 100)}%` }} />
                </div>
              </div>
            ))}
            <div className="mt-2 flex items-center gap-2 text-xs text-ink/50">
              <CategoryBubble id={c.category} className="h-6 w-6 rounded-lg" iconClass="h-3.5 w-3.5" />
              {lang === "ur" ? "پچھلے 30 دن، تصدیق شدہ مرمت" : "Last 30 days, verified fixes only"}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function MeToo({ c }: { c: Case }) {
  const { t, lang } = useLang();
  const [added, setAdded] = useState(false);
  if (c.mine) return null;
  return (
    <button
      onClick={() => setAdded(true)}
      disabled={added}
      className={cn("flex w-full items-center justify-center gap-3 rounded-[28px] p-5 text-lg font-extrabold transition", added ? "bg-brand-100 text-brand-800" : "bg-purple-600 text-white shadow-xl shadow-purple-600/30 hover:bg-purple-700")}
    >
      {added ? <CheckCircle2 className="h-6 w-6" /> : <Users className="h-6 w-6" />}
      {added ? (lang === "ur" ? "آپ شامل ہو گئے" : "You've joined this case") : `${t("meToo")} (+1)`}
    </button>
  );
}

function ConfirmFix({ c }: { c: Case }) {
  const { t, lang } = useLang();
  const [ans, setAns] = useState<"yes" | "partly" | "no" | null>(null);
  const now = useNow();
  const windowEnd = c.timeline[c.timeline.length - 1].at + 72 * 3600_000;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 overflow-hidden rounded-[32px] bg-gradient-to-br from-saffron-400 to-saffron-500 p-1">
      <div className="rounded-[28px] bg-white p-5 md:p-7">
        <div className="flex flex-wrap items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-saffron-500" />
          <h2 className="text-2xl font-extrabold">{t("isFixed")}</h2>
          <SpeakButton text={t("isFixed")} />
          <span className="ms-auto rounded-full bg-saffron-50 px-3 py-1 text-xs font-bold text-saffron-600">
            {lang === "ur" ? "باقی وقت: " : "Time left: "}{formatDuration(windowEnd - now, lang)}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="relative h-40 overflow-hidden rounded-2xl md:h-56">
            <Image src={c.photos[0]} alt="" fill quality={60} sizes="400px" className="object-cover" />
            <span className="absolute start-2 top-2 rounded-full bg-khatra-600 px-3 py-1 text-xs font-bold text-white">{t("before")}</span>
          </div>
          <div className="relative h-40 overflow-hidden rounded-2xl md:h-56">
            <Image src={c.afterPhoto!} alt="" fill quality={60} sizes="400px" className="object-cover" />
            <span className="absolute start-2 top-2 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">{t("after")}</span>
          </div>
        </div>
        {!ans ? (
          <div className="mt-5 grid grid-cols-3 gap-3">
            {([
              { k: "yes", e: "👍", l: t("yes"), c: "bg-brand-600" },
              { k: "partly", e: "🤏", l: t("partly"), c: "bg-saffron-500" },
              { k: "no", e: "👎", l: t("no"), c: "bg-khatra-600" },
            ] as const).map((o) => (
              <button key={o.k} onClick={() => setAns(o.k)} className={cn("flex flex-col items-center gap-1 rounded-3xl py-5 text-white transition hover:scale-105 active:scale-95", o.c)}>
                <span className="text-5xl">{o.e}</span>
                <span className="text-lg font-extrabold">{o.l}</span>
              </button>
            ))}
          </div>
        ) : ans === "yes" ? (
          <div className="mt-5">
            <p className="rounded-2xl bg-brand-50 p-4 font-semibold text-brand-800">
              {lang === "ur" ? "شکریہ! کیس \"ٹھیک اور تصدیق شدہ\" کے طور پر بند ہو گیا۔ 30 دن نگرانی جاری رہے گی۔" : "Thank you! The case closes as “Fixed and confirmed”. We keep watching it for 30 days."}
            </p>
            <TrustRating c={c} inline />
          </div>
        ) : (
          <div className="mt-5 rounded-2xl bg-khatra-50 p-4">
            <p className="font-semibold text-khatra-700">
              {lang === "ur" ? "کیس دوبارہ کھول دیا گیا اور اوپر افسر کو بھیج دیا گیا۔ ایک نئی تصویر لگائیں کہ کیا غلط ہے:" : "The case is reopened and escalated one level. Add a new photo showing what's still wrong:"}
            </p>
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white py-4 font-bold ring-1 ring-black/10">
              <Camera className="h-5 w-5" /> {t("takePhoto")}
              <input type="file" accept="image/*" capture="environment" className="sr-only" />
            </label>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function TrustRating({ c, inline }: { c: Case; inline?: boolean }) {
  const { t, tr, lang } = useLang();
  const [v, setV] = useState<number | null>(c.rating ?? null);
  return (
    <div className={cn(inline ? "mt-4" : "mt-6 rounded-[28px] bg-white p-5 ring-1 ring-black/5 md:p-6")}>
      {!inline && c.closureLabel && (
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-bold text-brand-800">
          <CheckCircle2 className="h-4 w-4" /> {tr(c.closureLabel)}
        </div>
      )}
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-bold">{t("trustTitle")}</h3>
        <SpeakButton text={t("trustTitle")} size="sm" />
      </div>
      <div className="mt-3 flex justify-between gap-2">
        {FACES.map((f) => (
          <button
            key={f.v}
            onClick={() => setV(f.v)}
            className={cn("flex flex-1 flex-col items-center gap-1 rounded-2xl py-3 transition", v === f.v ? "scale-110 bg-saffron-100 ring-2 ring-saffron-400" : "bg-cream hover:bg-saffron-50", v && v !== f.v && "opacity-50")}
          >
            <span className="text-3xl md:text-4xl">{f.e}</span>
            <span className="text-[11px] font-semibold">{tr(f.l)}</span>
          </button>
        ))}
      </div>
      {v && <p className="mt-3 text-sm text-ink/60">{lang === "ur" ? "شکریہ! آپ کی رائے محکمے کے اعتماد اسکور میں شامل ہو گئی۔" : "Thanks! Your rating counts toward the department's trust score."}</p>}
    </div>
  );
}
