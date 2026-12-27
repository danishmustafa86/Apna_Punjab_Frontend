"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, X, ChevronsLeftRight } from "lucide-react";
import { formatDuration, nextDeadline, type Case } from "@/lib/data";
import { useNow } from "@/lib/hooks";
import { CategoryBubble, SeverityBadge, StatusPill, cn } from "./ui";

export function PageHeader({ title, sub, children, eyebrow }: { title: string; sub?: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="mb-1 text-xs font-bold uppercase tracking-wider text-brand-700">{eyebrow}</div>}
        <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-sm text-black/55">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ children, className, title, action }: { children: React.ReactNode; className?: string; title?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className={cn("rounded-3xl bg-white p-5 ring-1 ring-black/5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-bold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Live countdown to the next SLA target; turns red when late. */
export function SlaCountdown({ c, className, big }: { c: Case; className?: string; big?: boolean }) {
  const now = useNow(1000);
  const d = nextDeadline(c);
  if (!d) return <span className={cn("text-xs font-semibold text-brand-700", className)}>Done</span>;
  const left = d.due - now;
  const late = left < 0;
  const warn = !late && left < 3600_000;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-bold tabular-nums",
        big ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs",
        late ? "bg-khatra-600 text-white" : warn ? "bg-saffron-100 text-saffron-600" : "bg-brand-50 text-brand-800",
        className,
      )}
      title={d.label.en}
    >
      <Clock className={big ? "h-4 w-4" : "h-3.5 w-3.5"} />
      {formatDuration(left, "en")}
    </span>
  );
}

export function CaseLine({ c, href }: { c: Case; href: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-black/[0.03]">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
        <Image src={c.photos[0]} alt="" fill sizes="56px" quality={60} className="object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-black/40">{c.id}</span>
          <SeverityBadge severity={c.severity} size="sm" />
        </div>
        <div className="truncate text-sm font-semibold">{c.title.en}</div>
        <div className="truncate text-xs text-black/50">{c.area}</div>
      </div>
      <SlaCountdown c={c} />
    </Link>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <motion.div
            initial={{ y: 30, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 30, scale: 0.97 }}
            className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">{title}</h3>
              <button onClick={onClose} className="rounded-full p-1.5 hover:bg-black/5" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Draggable before/after comparison. */
export function BeforeAfter({ before, after, className }: { before: string; after: string; className?: string }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const move = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      ref={ref}
      className={cn("relative aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-2xl", className)}
      onPointerDown={(e) => {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        move(e.clientX);
      }}
      onPointerMove={(e) => e.buttons === 1 && move(e.clientX)}
    >
      <Image src={after} alt="After" fill sizes="(max-width:768px) 100vw, 600px" quality={75} className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt="Before" fill sizes="(max-width:768px) 100vw, 600px" quality={75} className="object-cover" />
      </div>
      <span className="absolute start-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white">Before</span>
      <span className="absolute end-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">After</span>
      <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-800 shadow-lg">
          <ChevronsLeftRight className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export function CaseMini({ c }: { c: Case }) {
  return (
    <div className="flex items-center gap-3">
      <CategoryBubble id={c.category} />
      <div className="min-w-0">
        <div className="truncate font-semibold">{c.title.en}</div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-black/50">
          <span className="font-bold">{c.id}</span> · {c.area} · <StatusPill status={c.status} className="!py-0.5" />
        </div>
      </div>
    </div>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition",
        active ? "bg-brand-800 text-white ring-brand-800" : "bg-white text-ink/70 ring-black/10 hover:ring-brand-400",
      )}
    >
      {children}
    </button>
  );
}

export const SEV_ORDER = { P0: 0, P1: 1, P2: 2, P3: 3 } as const;

export function Bar({ value, max = 100, color = "bg-brand-500" }: { value: number; max?: number; color?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}
