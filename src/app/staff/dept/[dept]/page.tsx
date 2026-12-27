"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertOctagon, ShieldCheck, RotateCcw, Route, Timer, Users, Inbox, ChevronDown } from "lucide-react";
import Map from "@/components/map";
import { CASES, DEPARTMENTS, FAISALABAD, SEVERITY, STATUS, nextDeadline, type DeptId, type Severity, type Status } from "@/lib/data";
import { SeverityBadge, StatusPill, CategoryBubble, cn } from "@/components/ui";
import { Bar, Card, Chip, PageHeader, SEV_ORDER, SlaCountdown } from "@/components/staff";

export default function DeptDashboard() {
  const { dept } = useParams<{ dept: string }>();
  const router = useRouter();
  const d = DEPARTMENTS.find((x) => x.id === dept);
  const [sev, setSev] = useState<Severity | "all">("all");
  const [st, setSt] = useState<Status | "all">("all");

  const cases = useMemo(
    () =>
      CASES.filter((c) => c.dept === dept).sort(
        (a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity] || (nextDeadline(a)?.due ?? Infinity) - (nextDeadline(b)?.due ?? Infinity),
      ),
    [dept],
  );

  if (!d) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center ring-1 ring-black/5">
        <h1 className="text-xl font-bold">Department not found</h1>
        <Link href="/staff" className="mt-4 inline-block font-semibold text-brand-700">← Choose a department</Link>
      </div>
    );
  }

  const khatra = cases.filter((c) => c.severity === "P0" && c.status !== "closed");
  const disputed = cases.filter((c) => c.status === "reopened" || c.flags?.length);
  const filtered = cases.filter((c) => (sev === "all" || c.severity === sev) && (st === "all" || c.status === st));
  const statuses = Array.from(new Set(cases.map((c) => c.status)));

  const kpis = [
    { icon: Timer, label: "Median time to make safe (P0)", value: `${d.stats.medianSafeH} h`, target: "Target < 4 h", ok: d.stats.medianSafeH < 4 },
    { icon: ShieldCheck, label: "Verified-fix rate", value: `${d.stats.verifiedFix}%`, target: "Target ≥ 85%", ok: d.stats.verifiedFix >= 85 },
    { icon: RotateCcw, label: "Reopen rate", value: `${d.stats.reopen}%`, target: "Target < 10%", ok: d.stats.reopen < 10 },
    { icon: Route, label: "First-time-right routing", value: `${d.stats.firstTimeRight}%`, target: "Target ≥ 90%", ok: d.stats.firstTimeRight >= 90 },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader eyebrow="Department supervisor" title={d.name.en} sub={`${d.handles.en} · Supervisor: ${d.supervisor}`}>
        <div className="relative">
          <select
            value={d.id}
            onChange={(e) => router.push(`/staff/dept/${e.target.value as DeptId}`)}
            className="h-10 appearance-none rounded-full bg-white pe-9 ps-4 text-sm font-semibold ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-500"
          >
            {DEPARTMENTS.map((x) => (
              <option key={x.id} value={x.id}>{x.name.en}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute end-3 top-3 h-4 w-4 text-black/40" />
        </div>
        <span className={cn("rounded-full px-3 py-2 text-xs font-bold text-white", d.color)}>{d.short}</span>
      </PageHeader>

      {/* KPI row */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <k.icon className="h-5 w-5" />
              </span>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", k.ok ? "bg-brand-100 text-brand-800" : "bg-khatra-100 text-khatra-700")}>{k.target}</span>
            </div>
            <div className="mt-3 text-3xl font-extrabold tracking-tight">{k.value}</div>
            <div className="text-sm font-medium text-black/60">{k.label}</div>
          </div>
        ))}
      </div>
      <p className="-mt-3 mb-6 text-xs text-black/45">
        Tickets closed (30 days): <b>{d.stats.closed30}</b> · shown only next to verified numbers, never alone · Open now: <b>{d.stats.open}</b> · Citizen trust ★ {d.stats.trust}
      </p>

      {/* Khatra lane */}
      <section className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-khatra-700 to-khatra-600 p-5 text-white">
        <div className="mb-4 flex items-center gap-3">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
            <span className="absolute inset-0 animate-pulse-ring rounded-2xl bg-white/30" />
            <AlertOctagon className="relative h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold">Khatra lane — P0 critical</h2>
            <p className="text-xs text-white/75">Acknowledge in 30 min · make safe in 4 h · permanent fix in 48 h. Only a named supervisor can lower a P0.</p>
          </div>
          <span className="ms-auto rounded-full bg-white px-3 py-1 text-sm font-extrabold text-khatra-700">{khatra.length}</span>
        </div>
        {khatra.length === 0 ? (
          <p className="rounded-2xl bg-white/10 p-4 text-sm">No critical cases right now. 🎉</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {khatra.map((c) => (
              <Link key={c.id} href={`/staff/dept/${d.id}/case/${c.id}`} className="flex gap-3 rounded-2xl bg-white p-3 text-ink transition hover:-translate-y-0.5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                  <Image src={c.photos[0]} alt="" fill sizes="80px" quality={60} className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-black/40">{c.id} · {c.supporters} reports</div>
                  <div className="truncate font-bold">{c.title.en}</div>
                  <div className="line-clamp-1 text-xs text-black/55">{c.reason.en}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <StatusPill status={c.status} className="!py-0.5" />
                    <SlaCountdown c={c} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Queue */}
        <Card className="xl:col-span-2" title={<span className="flex items-center gap-2"><Inbox className="h-5 w-5 text-brand-700" /> Case queue <span className="text-sm font-medium text-black/40">sorted by danger, then deadline</span></span>}>
          <div className="mb-4 flex flex-wrap gap-2">
            <Chip active={sev === "all"} onClick={() => setSev("all")}>All levels</Chip>
            {(Object.keys(SEVERITY) as Severity[]).map((s) => (
              <Chip key={s} active={sev === s} onClick={() => setSev(s)}>{s} {SEVERITY[s].short.en}</Chip>
            ))}
            <span className="mx-1 w-px bg-black/10" />
            <Chip active={st === "all"} onClick={() => setSt("all")}>All statuses</Chip>
            {statuses.map((s) => (
              <Chip key={s} active={st === s} onClick={() => setSt(s)}>{STATUS[s].label.en}</Chip>
            ))}
          </div>
          {cases.length === 0 ? (
            <div className="rounded-2xl bg-brand-50 p-8 text-center">
              <div className="text-4xl">🌿</div>
              <p className="mt-2 font-semibold text-brand-900">No cases assigned to {d.short} yet.</p>
              <p className="text-sm text-brand-800/70">New reports in your jurisdiction will appear here automatically.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="text-start text-xs uppercase tracking-wide text-black/40">
                    <th className="pb-2 text-start font-semibold">Case</th>
                    <th className="pb-2 text-start font-semibold">Level</th>
                    <th className="pb-2 text-start font-semibold">Status</th>
                    <th className="pb-2 text-start font-semibold">Officer</th>
                    <th className="pb-2 text-start font-semibold">Reports</th>
                    <th className="pb-2 text-start font-semibold">Next target</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} onClick={() => router.push(`/staff/dept/${d.id}/case/${c.id}`)} className="cursor-pointer border-t border-black/5 hover:bg-black/[0.02]">
                      <td className="py-3 pe-3">
                        <div className="flex items-center gap-3">
                          <CategoryBubble id={c.category} className="h-9 w-9" iconClass="h-4 w-4" />
                          <div className="min-w-0">
                            <div className="truncate font-semibold">{c.title.en}</div>
                            <div className="text-xs text-black/45">{c.id} · {c.area}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pe-3"><SeverityBadge severity={c.severity} size="sm" /></td>
                      <td className="py-3 pe-3"><StatusPill status={c.status} /></td>
                      <td className="py-3 pe-3 text-black/70">{c.officer ?? <span className="font-semibold text-saffron-600">Unassigned</span>}</td>
                      <td className="py-3 pe-3 font-semibold">{c.supporters}</td>
                      <td className="py-3"><SlaCountdown c={c} /></td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} className="py-6 text-center text-black/45">No cases match these filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Cases on the map" className="!p-0 overflow-hidden">
            <div className="h-64">
              <Map
                center={cases[0] ? [cases[0].lat, cases[0].lng] : FAISALABAD}
                zoom={12}
                scrollWheel={false}
                markers={cases.map((c) => ({
                  id: c.id,
                  lat: c.lat,
                  lng: c.lng,
                  color: SEVERITY[c.severity].dot,
                  pulse: c.severity === "P0",
                  popup: <Link href={`/staff/dept/${d.id}/case/${c.id}`}><b>{c.id}</b><br />{c.title.en}</Link>,
                }))}
              />
            </div>
          </Card>

          <Card title={<span className="flex items-center gap-2"><Users className="h-5 w-5 text-brand-700" /> Field team</span>}>
            <ul className="space-y-4">
              {d.officers.map((o) => (
                <li key={o.name}>
                  <div className="mb-1.5 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                      {o.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{o.name}</div>
                      <div className="text-xs text-black/45">{o.area} · {o.done} fixed this month</div>
                    </div>
                    <span className="text-sm font-bold">{o.active}<span className="text-xs font-medium text-black/40"> active</span></span>
                  </div>
                  <Bar value={o.active} max={8} color={o.active >= 6 ? "bg-khatra-500" : o.active >= 4 ? "bg-saffron-400" : "bg-brand-500"} />
                </li>
              ))}
            </ul>
          </Card>

          <Card title={<span className="flex items-center gap-2"><RotateCcw className="h-5 w-5 text-khatra-600" /> Disputed & flagged</span>}>
            {disputed.length === 0 ? (
              <p className="text-sm text-black/50">No disputed fixes. Keep it up!</p>
            ) : (
              <ul className="space-y-2">
                {disputed.map((c) => (
                  <li key={c.id}>
                    <Link href={`/staff/dept/${d.id}/case/${c.id}`} className="block rounded-2xl bg-khatra-50 p-3 hover:bg-khatra-100">
                      <div className="text-sm font-semibold">{c.title.en}</div>
                      <div className="text-xs text-khatra-700">{c.flags?.join(" · ") || "Reopened by citizens"} · reopened {c.reopenCount}×</div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
