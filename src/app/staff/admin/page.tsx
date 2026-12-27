"use client";

import { useState } from "react";
import { Building2, Clock, Layers, Ruler, Tags, Lock, Save } from "lucide-react";
import { CATEGORIES, DEPARTMENTS, SEVERITY, type Severity } from "@/lib/data";
import { JURISDICTION_LAYERS, MATCH_DISTANCES } from "@/lib/staffData";
import { CategoryBubble, SeverityBadge, cn } from "@/components/ui";
import { Card, PageHeader } from "@/components/staff";

const SEVS = Object.keys(SEVERITY) as Severity[];

export default function Admin() {
  const [sla, setSla] = useState(() => Object.fromEntries(SEVS.map((s) => [s, { ack: SEVERITY[s].ackH, safe: SEVERITY[s].safeH, fix: SEVERITY[s].fixH }])) as Record<Severity, { ack: number; safe: number | null; fix: number }>);
  const [layers, setLayers] = useState(JURISDICTION_LAYERS);
  const [saved, setSaved] = useState(false);

  const input = "h-9 w-20 rounded-xl bg-black/[0.03] px-2 text-center text-sm font-bold tabular-nums ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-500";

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader eyebrow="Platform team" title="Administrator" sub="Manage departments, jurisdiction maps, categories and SLA rules for the pilot area.">
        <span className="flex items-center gap-2 rounded-full bg-black/5 px-4 py-2 text-xs font-semibold text-black/60"><Lock className="h-4 w-4" /> Every change is logged · case history cannot be edited</span>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={<span className="flex items-center gap-2"><Clock className="h-5 w-5 text-brand-700" /> SLA time targets (hours)</span>} action={
          <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} className="flex items-center gap-1.5 rounded-full bg-brand-700 px-4 py-2 text-xs font-bold text-white">
            <Save className="h-3.5 w-3.5" /> {saved ? "Saved ✓" : "Save"}
          </button>
        }>
          <table className="w-full text-sm">
            <thead><tr className="text-xs uppercase tracking-wide text-black/40"><th className="pb-2 text-start">Level</th><th className="pb-2">Acknowledge</th><th className="pb-2">Make safe</th><th className="pb-2">Permanent fix</th></tr></thead>
            <tbody>
              {SEVS.map((s) => (
                <tr key={s} className="border-t border-black/5">
                  <td className="py-3"><SeverityBadge severity={s} /></td>
                  <td className="py-3 text-center"><input type="number" step="0.5" min={0} className={input} value={sla[s].ack} onChange={(e) => setSla((x) => ({ ...x, [s]: { ...x[s], ack: +e.target.value } }))} /></td>
                  <td className="py-3 text-center">
                    {sla[s].safe === null ? <span className="text-xs text-black/40">Not needed</span> : <input type="number" min={0} className={input} value={sla[s].safe ?? 0} onChange={(e) => setSla((x) => ({ ...x, [s]: { ...x[s], safe: +e.target.value } }))} />}
                  </td>
                  <td className="py-3 text-center"><input type="number" min={0} className={input} value={sla[s].fix} onChange={(e) => setSla((x) => ({ ...x, [s]: { ...x[s], fix: +e.target.value } }))} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-black/45">Proposed starting values for the pilot. Departments can tune them from real data.</p>
        </Card>

        <Card title={<span className="flex items-center gap-2"><Layers className="h-5 w-5 text-brand-700" /> Jurisdiction map layers</span>}>
          <ul className="divide-y divide-black/5">
            {layers.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-2.5">
                <span className="h-4 w-4 rounded" style={{ background: l.color }} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">{l.name}</div>
                  <div className="text-xs text-black/45">{l.owner}</div>
                </div>
                <button
                  onClick={() => setLayers((x) => x.map((y) => (y.id === l.id ? { ...y, on: !y.on } : y)))}
                  className={cn("relative h-6 w-11 rounded-full transition", l.on ? "bg-brand-600" : "bg-black/15")}
                  aria-label={`Toggle ${l.name}`}
                >
                  <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", l.on ? "left-[22px]" : "left-0.5")} />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="xl:col-span-2" title={<span className="flex items-center gap-2"><Building2 className="h-5 w-5 text-brand-700" /> Departments</span>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="text-xs uppercase tracking-wide text-black/40"><th className="pb-2 text-start">Department</th><th className="pb-2 text-start">Handles</th><th className="pb-2 text-start">Supervisor</th><th className="pb-2">Field staff</th><th className="pb-2">Open</th><th className="pb-2">Verified-fix</th><th className="pb-2">Reopen</th></tr></thead>
              <tbody>
                {DEPARTMENTS.map((d) => (
                  <tr key={d.id} className="border-t border-black/5">
                    <td className="py-3"><span className="flex items-center gap-2"><span className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-extrabold text-white", d.color)}>{d.short.slice(0, 4)}</span><span className="font-semibold">{d.name.en}</span></span></td>
                    <td className="py-3 text-black/60">{d.handles.en}</td>
                    <td className="py-3 text-black/60">{d.supervisor}</td>
                    <td className="py-3 text-center font-semibold">{d.officers.length}</td>
                    <td className="py-3 text-center font-semibold">{d.stats.open}</td>
                    <td className={cn("py-3 text-center font-bold", d.stats.verifiedFix >= 85 ? "text-brand-700" : "text-saffron-600")}>{d.stats.verifiedFix}%</td>
                    <td className={cn("py-3 text-center font-bold", d.stats.reopen < 10 ? "text-brand-700" : "text-khatra-600")}>{d.stats.reopen}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title={<span className="flex items-center gap-2"><Tags className="h-5 w-5 text-brand-700" /> Categories & default levels</span>}>
          <div className="space-y-4">
            {CATEGORIES.map((c) => (
              <div key={c.id}>
                <div className="mb-2 flex items-center gap-2"><CategoryBubble id={c.id} className="h-8 w-8" iconClass="h-4 w-4" /><span className="font-semibold">{c.name.en}</span></div>
                <div className="flex flex-wrap gap-2 ps-10">
                  {c.subtypes.map((s) => (
                    <span key={s.id} className="flex items-center gap-1.5 rounded-full bg-black/[0.03] py-1 pe-1 ps-3 text-xs font-medium ring-1 ring-black/5">
                      {s.name.en} <SeverityBadge severity={s.defaultSeverity} size="sm" />
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title={<span className="flex items-center gap-2"><Ruler className="h-5 w-5 text-brand-700" /> Duplicate matching distance</span>}>
          <table className="w-full text-sm">
            <tbody>
              {MATCH_DISTANCES.map((m) => (
                <tr key={m.cat} className="border-t border-black/5 first:border-0">
                  <td className="py-3 pe-3 font-semibold">{m.cat}</td>
                  <td className="py-3 pe-3"><span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800">{m.dist}</span></td>
                  <td className="py-3 text-xs text-black/50">{m.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-black/45">Also used as the &quot;at site&quot; radius for proof-of-fix photos. Starting values to tune with pilot data.</p>
        </Card>
      </div>
    </div>
  );
}
