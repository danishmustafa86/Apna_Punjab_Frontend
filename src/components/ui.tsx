"use client";

import clsx from "clsx";
import {
  Check,
  Construction,
  Droplets,
  Lightbulb,
  Waves,
  Zap,
  TrafficCone,
  Volume2,
  Inbox,
  Building2,
  ShieldCheck,
  Wrench,
  ThumbsUp,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { speak } from "@/lib/hooks";
import {
  CITIZEN_STEPS,
  SEVERITY,
  STATUS,
  citizenStepIndex,
  type CategoryId,
  type Severity,
  type Status,
} from "@/lib/data";

export const CATEGORY_ICON: Record<CategoryId, LucideIcon> = {
  sewer: Waves,
  electric: Zap,
  roads: TrafficCone,
  water: Droplets,
  streetlight: Lightbulb,
  safety: Construction,
};

export const STEP_ICON: LucideIcon[] = [Inbox, Building2, ShieldCheck, Wrench, ThumbsUp, BadgeCheck];

export function cn(...a: Parameters<typeof clsx>) {
  return clsx(...a);
}

/** Brand mark: a location pin holding a wheat-sun — "our Punjab". */
export function Logo({ className, light }: { className?: string; light?: boolean }) {
  const { t } = useLang();
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
        <path d="M20 2C11.7 2 5 8.6 5 16.8 5 27.6 20 38 20 38s15-10.4 15-21.2C35 8.6 28.3 2 20 2Z" fill="#077446" />
        <circle cx="20" cy="16.5" r="8.5" fill="#ffbd4a" />
        <path d="M20 10.5v12M16.5 13.5l3.5 3 3.5-3M16.5 17.5l3.5 3 3.5-3" stroke="#0b4b31" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>
      <span className={cn("text-xl font-extrabold tracking-tight", light ? "text-white" : "text-brand-900")}>{t("appName")}</span>
    </span>
  );
}

/** Speaker button — reads any text aloud. Core to the low-literacy design. */
export function SpeakButton({ text, className, size = "md", label }: { text: string; className?: string; size?: "sm" | "md" | "lg"; label?: boolean }) {
  const { lang, t } = useLang();
  const s = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-12 w-12" : "h-9 w-9";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        speak(text, lang);
      }}
      aria-label={t("listen")}
      title={t("listen")}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-white/90 text-brand-700 shadow-sm ring-1 ring-brand-200 transition hover:bg-brand-50 hover:ring-brand-400 active:scale-95",
        label ? "h-9 px-3 text-sm font-semibold" : s,
        className,
      )}
    >
      <Volume2 className={size === "lg" ? "h-6 w-6" : "h-4 w-4"} />
      {label && <span>{t("listen")}</span>}
    </button>
  );
}

export function SeverityBadge({ severity, size = "md", className }: { severity: Severity; size?: "sm" | "md" | "lg"; className?: string }) {
  const { tr } = useLang();
  const s = SEVERITY[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-bold text-white",
        s.bg,
        size === "sm" && "px-2 py-0.5 text-[11px]",
        size === "md" && "px-2.5 py-1 text-xs",
        size === "lg" && "px-4 py-1.5 text-sm",
        className,
      )}
    >
      {severity === "P0" && <span className="h-2 w-2 animate-blink rounded-full bg-white" />}
      <span className="font-latin">{severity}</span>
      <span>{tr(s.short)}</span>
    </span>
  );
}

export function StatusPill({ status, citizen, className }: { status: Status; citizen?: boolean; className?: string }) {
  const { tr } = useLang();
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-black/10", className)}>
      <span className={cn("h-2 w-2 rounded-full", s.color)} />
      {tr(citizen ? s.citizen : s.label)}
    </span>
  );
}

export function CategoryBubble({ id, className, iconClass }: { id: CategoryId; className?: string; iconClass?: string }) {
  const Icon = CATEGORY_ICON[id];
  const colors: Record<CategoryId, string> = {
    sewer: "bg-khatra-600",
    electric: "bg-saffron-500",
    roads: "bg-stone-600",
    water: "bg-sky-600",
    streetlight: "bg-amber-500",
    safety: "bg-violet-600",
  };
  return (
    <span className={cn("inline-flex items-center justify-center rounded-2xl text-white", colors[id], className ?? "h-10 w-10")}>
      <Icon className={iconClass ?? "h-5 w-5"} />
    </span>
  );
}

/** Icon-based progress tracker: understandable without reading. */
export function CaseProgress({ status, compact }: { status: Status; compact?: boolean }) {
  const { tr } = useLang();
  const idx = citizenStepIndex(status);
  const reopened = status === "reopened";
  return (
    <div className="w-full">
      <div className="relative flex items-start justify-between">
        <div className="absolute inset-x-5 top-5 h-1.5 rounded-full bg-black/10" />
        <div
          className={cn("absolute top-5 h-1.5 rounded-full transition-all duration-700 start-5", reopened ? "bg-khatra-500" : "bg-brand-500")}
          style={{ width: `calc((100% - 2.5rem) * ${idx / (CITIZEN_STEPS.length - 1)})` }}
        />
        {CITIZEN_STEPS.map((st, i) => {
          const Icon = STEP_ICON[i];
          const done = i < idx || status === "closed";
          const current = i === idx && status !== "closed";
          return (
            <div key={st.key} className="relative z-10 flex w-10 flex-col items-center">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border-2 transition",
                  done && "border-brand-500 bg-brand-500 text-white",
                  current && !reopened && "border-brand-500 bg-white text-brand-600 shadow-[0_0_0_6px_rgba(15,180,102,0.18)]",
                  current && reopened && "border-khatra-500 bg-white text-khatra-600 shadow-[0_0_0_6px_rgba(239,68,68,0.18)]",
                  !done && !current && "border-black/10 bg-white text-black/30",
                )}
              >
                {done ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-5 w-5" />}
              </span>
              {!compact && (
                <span className={cn("mt-2 w-20 text-center text-[11px] font-semibold leading-tight", current ? "text-ink" : "text-black/50")}>
                  {tr(st.label)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Stat({ value, label, hint, className }: { value: string; label: string; hint?: string; className?: string }) {
  return (
    <div className={cn("rounded-3xl bg-white p-5 ring-1 ring-black/5", className)}>
      <div className="font-latin text-3xl font-extrabold tracking-tight text-brand-800">{value}</div>
      <div className="mt-1 text-sm font-semibold text-ink">{label}</div>
      {hint && <div className="mt-0.5 text-xs text-black/50">{hint}</div>}
    </div>
  );
}

/** Emoji faces for rating — works without literacy. */
export const FACES = [
  { v: 1, e: "😠", l: { en: "Very bad", ur: "بہت برا" } },
  { v: 2, e: "🙁", l: { en: "Bad", ur: "برا" } },
  { v: 3, e: "😐", l: { en: "Okay", ur: "ٹھیک" } },
  { v: 4, e: "🙂", l: { en: "Good", ur: "اچھا" } },
  { v: 5, e: "😍", l: { en: "Excellent", ur: "بہترین" } },
];
