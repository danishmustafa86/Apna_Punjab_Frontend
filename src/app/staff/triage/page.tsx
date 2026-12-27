"use client";

import Image from "next/image";
import { useState } from "react";
import { Scale, AlertTriangle, Gavel, Clock, Check, CornerUpRight } from "lucide-react";
import Map from "@/components/map";
import { CASES, DEPARTMENTS, SEVERITY, formatDuration, type Case, type DeptId } from "@/lib/data";
import { BOUNCED, box } from "@/lib/staffData";
import { useNow } from "@/lib/hooks";
import { SeverityBadge, cn } from "@/components/ui";
import { Card, PageHeader } from "@/components/staff";

type TriageCase = Case & { bounces?: { from: string; reason: string }[] };
const QUEUE: TriageCase[] = [...CASES.filter((c) => c.status === "ownership_review"), ...BOUNCED];

/** P0: 2 hours. Others: 1 working day (8 h for the demo). */
const limitH = (c: Case) => (c.severity === "P0" ? 2 : 8);

export default function TriageDesk() {
  const now = useNow(1000);
  const [selected, setSelected] = useState(QUEUE[0]?.id);
  const [decided, setDecided] = useState<Record<string, DeptId>>({});
  const c = QUEUE.find((x) => x.id === selected) ?? QUEUE[0];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader eyebrow="Deputy Commissioner's office" title="District triage desk" sub="Cases whose owner is unclear, disputed or bounced. Assign an owner within the time limit — your decision is final for that case.">
        <span className="flex items-center gap-2 rounded-full bg-fuchsia-100 px-4 py-2 text-sm font-bold text-fuchsia-800"><Scale className="h-4 w-4" /> {QUEUE.length - Object.keys(decided).length} waiting</span>
      </PageHeader>

      <div className="mb-6 flex items-start gap-3 rounded-3xl bg-khatra-50 p-4 text-sm text-khatra-700 ring-1 ring-khatra-100">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <p><b>Safety rule wins:</b> for P0 cases, the nearest capable body must make the site safe now, even while ownership is being decided. Covering an open manhole cannot wait for a boundary argument.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-2">
          {QUEUE.map((q) => {
            const left = q.reportedAt + limitH(q) * 3600_000 - now;
            const done = decided[q.id];
            return (
              <button key={q.id} onClick={() => setSelected(q.id)} className={cn("flex w-full gap-3 rounded-3xl bg-white p-3 text-start ring-2 transition", q.id === c?.id ? "ring-fuchsia-500" : "ring-transparent hover:ring-black/10", done && "opacity-60")}>
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
                  <Image src={q.photos[0]} alt="" fill sizes="80px" quality={60} className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-black/40">{q.id} <SeverityBadge severity={q.severity} size="sm" /></div>
                  <div className="truncate font-semibold">{q.title.en}</div>
                  <div className="truncate text-xs text-black/50">{q.area}</div>
                  {done ? (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-brand-700"><Check className="h-3.5 w-3.5" /> Assigned to {DEPARTMENTS.find((d) => d.id === done)?.short}</span>
                  ) : (
                    <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums", left < 0 ? "bg-khatra-600 text-white" : left < 1800_000 ? "bg-saffron-100 text-saffron-600" : "bg-fuchsia-50 text-fuchsia-800")}>
                      <Clock className="h-3 w-3" /> {formatDuration(left, "en")} <span className="font-medium opacity-70">/ {limitH(q)} h limit</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {c && (
          <div className="space-y-6 lg:col-span-3">
            <Card className="!p-0 overflow-hidden">
              <div className="h-72">
                <Map
                  center={[c.lat, c.lng]}
                  zoom={16}
                  scrollWheel={false}
                  polygons={[
                    { points: box(c.lat, c.lng, 0.0022, 0.0028, 0.0012, -0.0015), color: "#57534e", label: c.bounces?.[0]?.from ?? "C&W — provincial road corridor" },
                    { points: box(c.lat, c.lng, 0.0018, 0.0024, -0.001, 0.0012), color: "#4f46e5", label: c.bounces?.[1]?.from ?? "Private housing society", dashed: true },
                  ]}
                  markers={[{ id: c.id, lat: c.lat, lng: c.lng, color: SEVERITY[c.severity].dot, pulse: true }]}
                />
              </div>
              <div className="flex flex-wrap gap-4 p-4 text-xs font-semibold">
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-stone-600" /> Jurisdiction A</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded border-2 border-dashed border-indigo-600" /> Jurisdiction B</span>
                <span className="text-black/45">The case sits in the overlap — owner unclear.</span>
              </div>
            </Card>

            <Card title={c.title.en}>
              <p className="text-sm text-black/60">{c.landmark.en} · {c.reason.en}</p>
              {c.bounces && (
                <div className="mt-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wide text-black/40">Hand-over history</div>
                  {c.bounces.map((b, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-2xl bg-black/[0.03] p-3 text-sm">
                      <CornerUpRight className="h-4 w-4 text-khatra-600" />
                      <span className="font-bold">{b.from}</span> rejected — <span className="text-black/60">{b.reason}</span>
                    </div>
                  ))}
                  {c.bounces.length >= 2 && <p className="text-xs font-semibold text-khatra-700">Bounce limit reached — this case can no longer be rejected.</p>}
                </div>
              )}

              <div className="mt-5 text-xs font-bold uppercase tracking-wide text-black/40">Assign owner</div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {DEPARTMENTS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDecided((x) => ({ ...x, [c.id]: d.id }))}
                    className={cn("flex items-center gap-2 rounded-2xl p-3 text-start text-sm font-semibold ring-1 transition", decided[c.id] === d.id ? "bg-brand-700 text-white ring-brand-700" : "bg-white ring-black/10 hover:ring-brand-400")}
                  >
                    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[10px] font-extrabold text-white", d.color)}>{d.short.slice(0, 4)}</span>
                    <span className="truncate">{d.name.en}</span>
                  </button>
                ))}
              </div>
              {decided[c.id] && (
                <div className="mt-4 flex items-start gap-3 rounded-2xl bg-brand-50 p-4 text-sm text-brand-900">
                  <Gavel className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>Decision recorded: <b>{DEPARTMENTS.find((d) => d.id === decided[c.id])?.name.en}</b> owns this case. This decision is final, logged against your name, and the location→owner correction is fed back into the jurisdiction map.</p>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
