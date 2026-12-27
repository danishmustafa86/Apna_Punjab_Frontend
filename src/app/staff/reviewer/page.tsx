"use client";

import Image from "next/image";
import { useState } from "react";
import { ScanEye, Brain, ImageIcon, ShieldAlert, Check, X } from "lucide-react";
import { CASES, SEVERITY, type Severity } from "@/lib/data";
import { FRAUD_FLAGS } from "@/lib/staffData";
import { SeverityBadge, cn } from "@/components/ui";
import { BeforeAfter, Card, CaseMini, PageHeader } from "@/components/staff";

const TABS = [
  { id: "ai", label: "AI unsure", icon: Brain },
  { id: "ba", label: "Before/after unclear", icon: ImageIcon },
  { id: "fraud", label: "Fraud flags", icon: ShieldAlert },
] as const;

const AI_UNSURE = CASES.filter((c) => c.aiConfidence < 0.8);
const BA_UNCLEAR = CASES.filter((c) => c.flags?.includes("Unclear AI before/after"));

function Decision({ onDone, done, verifyLabel = "Verify" }: { onDone: (v: string) => void; done?: string; verifyLabel?: string }) {
  const [reject, setReject] = useState(false);
  const [reason, setReason] = useState("");
  if (done) return <div className={cn("rounded-2xl p-3 text-sm font-bold", done.startsWith("Rejected") ? "bg-khatra-50 text-khatra-700" : "bg-brand-50 text-brand-800")}>{done} · logged</div>;
  return reject ? (
    <div className="space-y-2">
      <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="Reason (sent back to the field team)…" className="w-full rounded-2xl bg-black/[0.03] p-3 text-sm ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-khatra-500" />
      <div className="flex gap-2">
        <button onClick={() => setReject(false)} className="flex-1 rounded-2xl bg-black/5 py-2.5 text-sm font-semibold">Cancel</button>
        <button disabled={reason.trim().length < 5} onClick={() => onDone(`Rejected: ${reason}`)} className="flex-1 rounded-2xl bg-khatra-600 py-2.5 text-sm font-bold text-white disabled:opacity-40">Confirm reject</button>
      </div>
    </div>
  ) : (
    <div className="flex gap-2">
      <button onClick={() => setReject(true)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white py-3 text-sm font-bold text-khatra-700 ring-1 ring-khatra-200 hover:bg-khatra-50"><X className="h-4 w-4" /> Reject</button>
      <button onClick={() => onDone(verifyLabel === "Verify" ? "Verified" : verifyLabel)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-700 py-3 text-sm font-bold text-white hover:bg-brand-800"><Check className="h-4 w-4" /> {verifyLabel}</button>
    </div>
  );
}

export default function Reviewer() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("ai");
  const [done, setDone] = useState<Record<string, string>>({});
  const [sevPick, setSevPick] = useState<Record<string, Severity>>({});
  const counts = { ai: AI_UNSURE.length, ba: BA_UNCLEAR.length, fraud: FRAUD_FLAGS.length };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Trained moderators" title="Reviewer queue" sub="Check what the AI is unsure about. Uncertain cases are treated at the higher possible level until you review them. Reviewers cannot edit evidence.">
        <span className="flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 text-sm font-bold text-indigo-800"><ScanEye className="h-4 w-4" /> Review within 1 working day</span>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn("flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 transition", tab === t.id ? "bg-brand-950 text-white ring-brand-950" : "bg-white ring-black/10 hover:ring-brand-400")}>
            <t.icon className="h-4 w-4" /> {t.label}
            <span className={cn("rounded-full px-2 text-xs", tab === t.id ? "bg-white/20" : "bg-black/5")}>{counts[t.id]}</span>
          </button>
        ))}
      </div>

      {tab === "ai" && (
        <div className="grid gap-5 md:grid-cols-2">
          {AI_UNSURE.map((c) => (
            <Card key={c.id}>
              <div className="relative mb-4 aspect-video overflow-hidden rounded-2xl">
                <Image src={c.photos[0]} alt="" fill sizes="500px" quality={75} className="object-cover" />
                <span className="absolute start-3 top-3 rounded-full bg-saffron-400 px-2.5 py-1 text-xs font-bold text-brand-950">AI confidence {Math.round(c.aiConfidence * 100)}%</span>
              </div>
              <CaseMini c={c} />
              <p className="mt-3 rounded-2xl bg-black/[0.03] p-3 text-sm">{c.reason.en}</p>
              <div className="mt-3 text-xs font-bold uppercase tracking-wide text-black/40">Confirm danger level</div>
              <div className="mb-4 mt-2 flex flex-wrap gap-2">
                {(Object.keys(SEVERITY) as Severity[]).map((s) => (
                  <button key={s} onClick={() => setSevPick((x) => ({ ...x, [c.id]: s }))} className={cn("rounded-full p-0.5 ring-2", (sevPick[c.id] ?? c.severity) === s ? "ring-brand-500" : "ring-transparent")}>
                    <SeverityBadge severity={s} />
                  </button>
                ))}
              </div>
              <Decision done={done[c.id]} onDone={(v) => setDone((x) => ({ ...x, [c.id]: v.startsWith("Rejected") ? v : `Confirmed as ${sevPick[c.id] ?? c.severity}` }))} verifyLabel="Confirm" />
            </Card>
          ))}
        </div>
      )}

      {tab === "ba" && (
        <div className="space-y-5">
          {BA_UNCLEAR.map((c) => (
            <Card key={c.id}>
              <div className="grid gap-5 md:grid-cols-2">
                <BeforeAfter before={c.photos[0]} after={c.afterPhoto ?? c.photos[0]} />
                <div className="flex flex-col">
                  <CaseMini c={c} />
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-2xl bg-brand-50 p-3"><div className="text-xs text-black/50">Same place?</div><div className="font-bold text-brand-800">Likely · 71%</div></div>
                    <div className="rounded-2xl bg-saffron-50 p-3"><div className="text-xs text-black/50">Problem gone?</div><div className="font-bold text-saffron-600">Unclear · 54%</div></div>
                  </div>
                  <p className="mt-3 text-sm text-black/60">Drag the slider to compare. Officer: {c.officer}. Captured with live camera, 9 m from the report.</p>
                  <div className="mt-auto pt-4"><Decision done={done[c.id]} onDone={(v) => setDone((x) => ({ ...x, [c.id]: v }))} /></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "fraud" && (
        <div className="space-y-4">
          <p className="rounded-2xl bg-indigo-50 p-3 text-sm text-indigo-900">Flags are signals to check, not automatic punishment.</p>
          {FRAUD_FLAGS.map((f) => (
            <Card key={f.id}>
              <div className="flex flex-wrap items-start gap-4">
                <div className="flex gap-1">
                  {f.photos.map((p, i) => (
                    <div key={i} className="relative h-20 w-24 overflow-hidden rounded-xl">
                      <Image src={p} alt="" fill sizes="96px" quality={60} className="object-cover" />
                    </div>
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", f.severity === "high" ? "bg-khatra-600 text-white" : "bg-saffron-100 text-saffron-600")}>{f.severity}</span>
                    <span className="text-xs font-bold text-black/40">{f.id}</span>
                  </div>
                  <h3 className="mt-1 font-bold">{f.kind}</h3>
                  <p className="text-sm text-black/60">{f.detail}</p>
                  <p className="mt-1 text-xs font-semibold text-black/45">{f.officer}</p>
                </div>
                <div className="w-full sm:w-64"><Decision done={done[f.id]} onDone={(v) => setDone((x) => ({ ...x, [f.id]: v.startsWith("Rejected") ? "Dismissed" : "Escalated to supervisor" }))} verifyLabel="Escalate" /></div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
