"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Mic, Sparkles, ArrowDownCircle, Ban, UserCheck, EyeOff, Phone, Check, Users, Clock } from "lucide-react";
import Map from "@/components/map";
import { DEPARTMENTS, SEVERITY, STATUS, caseById, formatDuration, type DeptId, type Severity } from "@/lib/data";
import { useNow } from "@/lib/hooks";
import { CategoryBubble, SeverityBadge, StatusPill, cn } from "@/components/ui";
import { BeforeAfter, Card, Modal, SlaCountdown } from "@/components/staff";

const REJECT_REASONS = ["Not our area", "Not our asset type", "Private property"];
const H = 3600_000;

export default function StaffCaseDetail() {
  const { dept, id } = useParams<{ dept: string; id: string }>();
  const c = caseById(id);
  const d = DEPARTMENTS.find((x) => x.id === dept) ?? DEPARTMENTS[0];
  const now = useNow(1000);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [lowerOpen, setLowerOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [newSev, setNewSev] = useState<Severity>("P1");
  const [lowerReason, setLowerReason] = useState("");
  const [rejectReason, setRejectReason] = useState(REJECT_REASONS[0]);
  const [suggested, setSuggested] = useState<DeptId>("mcf");
  const [officer, setOfficer] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);
  const [photo, setPhoto] = useState(0);

  if (!c) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center ring-1 ring-black/5">
        <h1 className="text-xl font-bold">Case not found</h1>
        <Link href={`/staff/dept/${dept}`} className="mt-4 inline-block font-semibold text-brand-700">← Back to queue</Link>
      </div>
    );
  }

  const sev = severity ?? c.severity;
  const s = SEVERITY[sev];
  const assignedOfficer = officer || c.officer || "";
  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2800);
  };
  const lowerOptions = (Object.keys(SEVERITY) as Severity[]).filter((x) => x > sev);
  const reasonRequired = sev === "P0";

  const sla = [
    { label: "Acknowledge", hours: s.ackH, done: c.timeline.some((e) => e.status === "assigned" || e.status === "ownership_review") },
    { label: "Make safe", hours: s.safeH, done: c.timeline.some((e) => e.status === "made_safe") },
    { label: "Permanent fix", hours: s.fixH, done: c.timeline.some((e) => e.status === "fix_submitted") },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <Link href={`/staff/dept/${d.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-black/55 hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> {d.name.en} queue
      </Link>

      <div className="mb-6 flex flex-wrap items-start gap-4">
        <CategoryBubble id={c.category} className="h-14 w-14" iconClass="h-7 w-7" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-black/40">
            {c.id} <SeverityBadge severity={sev} /> <StatusPill status={c.status} />
            {severity && severity !== c.severity && <span className="rounded-full bg-saffron-100 px-2 py-0.5 text-xs text-saffron-600">changed from {c.severity}</span>}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">{c.title.en}</h1>
          <p className="text-sm text-black/55">{c.landmark.en} · {c.area}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setLowerOpen(true)} disabled={lowerOptions.length === 0} className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold ring-1 ring-black/10 hover:ring-brand-400 disabled:opacity-40">
            <ArrowDownCircle className="h-4 w-4" /> Lower severity
          </button>
          <button onClick={() => setRejectOpen(true)} className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-khatra-700 ring-1 ring-khatra-200 hover:bg-khatra-50">
            <Ban className="h-4 w-4" /> Reject case
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* gallery */}
          <Card title={<span className="flex items-center gap-2"><Users className="h-5 w-5 text-brand-700" /> Photos from {c.supporters} reporters</span>}>
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-black/5">
              <Image src={c.photos[photo]} alt="" fill sizes="(max-width:1024px) 100vw, 800px" quality={75} preload className="object-cover" />
              <span className="absolute bottom-3 start-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">Faces & number plates auto-blurred</span>
            </div>
            <div className="mt-3 flex gap-2">
              {c.photos.map((p, i) => (
                <button key={p + i} onClick={() => setPhoto(i)} className={cn("relative h-16 w-20 overflow-hidden rounded-xl ring-2", i === photo ? "ring-brand-500" : "ring-transparent")}>
                  <Image src={p} alt="" fill sizes="80px" quality={60} className="object-cover" />
                </button>
              ))}
            </div>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card title={<span className="flex items-center gap-2"><Mic className="h-5 w-5 text-brand-700" /> Voice note</span>}>
              <div className="flex items-center gap-3 rounded-2xl bg-brand-50 p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white">▶</span>
                <div className="flex h-8 flex-1 items-center gap-0.5">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <span key={i} className="w-1 rounded-full bg-brand-400" style={{ height: `${20 + ((i * 37) % 70)}%` }} />
                  ))}
                </div>
                <span className="text-xs font-semibold text-brand-800">0:14</span>
              </div>
              <p className="mt-3 text-sm italic text-black/70">{c.voiceNote?.en ?? "\"Yahan masla hai, jaldi theek karein\" — transcribed from Urdu/Punjabi"}</p>
              <p className="mt-1 text-xs text-black/40">Auto-transcribed · language detected: Urdu / Punjabi mix</p>
            </Card>
            <Card title={<span className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-brand-700" /> Why this level</span>}>
              <p className="text-sm font-medium">{c.reason.en}</p>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs font-semibold"><span>AI confidence</span><span>{Math.round(c.aiConfidence * 100)}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-black/5">
                  <div className={cn("h-full rounded-full", c.aiConfidence > 0.85 ? "bg-brand-500" : "bg-saffron-400")} style={{ width: `${c.aiConfidence * 100}%` }} />
                </div>
              </div>
              <p className="mt-3 rounded-xl bg-saffron-50 p-2.5 text-xs text-saffron-600">AI can raise severity. Only a named person can lower a Critical, with a written reason.</p>
            </Card>
          </div>

          {c.afterPhoto && (
            <Card title="Before / after evidence">
              <BeforeAfter before={c.photos[0]} after={c.afterPhoto} />
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                {["Live camera ✓", "At site (12 m) ✓", "After assignment ✓", "Unique image ✓"].map((x) => (
                  <span key={x} className="rounded-full bg-brand-50 px-2.5 py-1 text-brand-800">{x}</span>
                ))}
              </div>
            </Card>
          )}

          <Card title="Full timeline">
            <ol className="relative ms-3 border-s-2 border-black/10">
              {c.timeline.map((e, i) => (
                <li key={i} className="mb-5 ms-6 last:mb-0">
                  <span className={cn("absolute -start-[9px] mt-1 h-4 w-4 rounded-full ring-4 ring-white", STATUS[e.status].color)} />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{STATUS[e.status].label.en}</span>
                    <span className="text-xs text-black/40">{new Date(e.at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</span>
                  </div>
                  <div className="text-sm text-black/60">{e.by.en}{e.note ? ` — ${e.note.en}` : ""}</div>
                  {e.photo && (
                    <div className="relative mt-2 h-24 w-36 overflow-hidden rounded-xl">
                      <Image src={e.photo} alt="" fill sizes="144px" quality={60} className="object-cover" />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Time targets">
            <div className="mb-3"><SlaCountdown c={c} big /></div>
            <ul className="space-y-2">
              {sla.map((x) => {
                if (x.hours === null) return <li key={x.label} className="flex justify-between rounded-2xl bg-black/[0.03] p-3 text-sm"><span>{x.label}</span><span className="text-black/40">Not needed</span></li>;
                const left = c.reportedAt + x.hours * H - now;
                return (
                  <li key={x.label} className={cn("flex items-center justify-between rounded-2xl p-3 text-sm", x.done ? "bg-brand-50" : left < 0 ? "bg-khatra-50" : "bg-black/[0.03]")}>
                    <span className="flex items-center gap-2 font-semibold">{x.done ? <Check className="h-4 w-4 text-brand-600" /> : <Clock className="h-4 w-4 text-black/40" />} {x.label}</span>
                    <span className={cn("text-xs font-bold", x.done ? "text-brand-700" : left < 0 ? "text-khatra-700" : "text-black/60")}>
                      {x.done ? "Done" : formatDuration(left, "en")} <span className="font-medium text-black/40">/ {x.hours} h</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card title={<span className="flex items-center gap-2"><UserCheck className="h-5 w-5 text-brand-700" /> Assign field officer</span>}>
            <select value={assignedOfficer} onChange={(e) => setOfficer(e.target.value)} className="h-11 w-full rounded-2xl bg-black/[0.03] px-3 text-sm font-semibold ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-500">
              <option value="">— Select officer —</option>
              {d.officers.map((o) => (
                <option key={o.name} value={o.name}>{o.name} · {o.area} · {o.active} active</option>
              ))}
            </select>
            <button onClick={() => assignedOfficer && flash(`Assigned to ${assignedOfficer}. They've been notified.`)} disabled={!assignedOfficer} className="mt-3 w-full rounded-2xl bg-brand-700 py-3 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-40">
              Assign & notify
            </button>
          </Card>

          <Card title="Reporter">
            <div className="flex items-center gap-3 rounded-2xl bg-black/[0.03] p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/10"><EyeOff className="h-5 w-5 text-black/50" /></span>
              <div>
                <div className="text-sm font-semibold">{c.anonymous || !c.mine ? "Anonymous to department" : "Verified citizen"}</div>
                <div className="flex items-center gap-1 text-xs text-black/45"><Phone className="h-3 w-3" /> +92 3•• ••••••• (hidden)</div>
              </div>
            </div>
            <p className="mt-2 text-xs text-black/45">Phone numbers are never shown to staff. Updates go through the platform.</p>
          </Card>

          <Card title="Location" className="!p-0 overflow-hidden">
            <div className="h-56"><Map center={[c.lat, c.lng]} zoom={16} scrollWheel={false} markers={[{ id: c.id, lat: c.lat, lng: c.lng, color: s.dot, pulse: sev === "P0" }]} /></div>
            <div className="p-4 text-xs text-black/50">{c.lat.toFixed(5)}, {c.lng.toFixed(5)}</div>
          </Card>
        </div>
      </div>

      {/* Lower severity modal */}
      <Modal open={lowerOpen} onClose={() => setLowerOpen(false)} title="Lower severity">
        <p className="mb-4 text-sm text-black/60">A false alarm costs a short visit. A missed hazard can cost a life. This change is logged against your name.</p>
        <div className="mb-4 flex gap-2">
          {lowerOptions.map((x) => (
            <button key={x} onClick={() => setNewSev(x)} className={cn("rounded-2xl p-1 ring-2", newSev === x ? "ring-brand-500" : "ring-transparent")}>
              <SeverityBadge severity={x} size="lg" />
            </button>
          ))}
        </div>
        <label className="text-sm font-semibold">Written reason {reasonRequired && <span className="text-khatra-600">* required for Critical</span>}</label>
        <textarea value={lowerReason} onChange={(e) => setLowerReason(e.target.value)} rows={3} placeholder="e.g. Site visit confirmed manhole is partly covered with a steel plate…" className="mt-1.5 w-full rounded-2xl bg-black/[0.03] p-3 text-sm ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-500" />
        <button
          disabled={reasonRequired && lowerReason.trim().length < 10}
          onClick={() => {
            setSeverity(lowerOptions.includes(newSev) ? newSev : lowerOptions[0]);
            setLowerOpen(false);
            setLowerReason("");
            flash(`Severity lowered — logged against ${d.supervisor}.`);
          }}
          className="mt-4 w-full rounded-2xl bg-brand-700 py-3 font-bold text-white disabled:opacity-40"
        >
          Confirm change
        </button>
      </Modal>

      {/* Reject modal */}
      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject this case">
        <div className="space-y-2">
          {REJECT_REASONS.map((r) => (
            <label key={r} className={cn("flex cursor-pointer items-center gap-3 rounded-2xl p-3 ring-1", rejectReason === r ? "bg-khatra-50 ring-khatra-300" : "ring-black/10")}>
              <input type="radio" checked={rejectReason === r} onChange={() => setRejectReason(r)} className="accent-khatra-600" />
              <span className="text-sm font-semibold">{r}</span>
            </label>
          ))}
        </div>
        <label className="mt-4 block text-sm font-semibold">Suggest the right owner</label>
        <select value={suggested} onChange={(e) => setSuggested(e.target.value as DeptId)} className="mt-1.5 h-11 w-full rounded-2xl bg-black/[0.03] px-3 text-sm ring-1 ring-black/10">
          {DEPARTMENTS.filter((x) => x.id !== d.id).map((x) => (
            <option key={x.id} value={x.id}>{x.name.en}</option>
          ))}
        </select>
        <p className="mt-3 rounded-2xl bg-saffron-50 p-3 text-xs text-saffron-600">
          A case can be rejected only once. A second rejection sends it to the District Triage Desk, whose decision is final.
          {sev === "P0" && " For P0, your team must still make the site safe while ownership is decided."}
        </p>
        <button
          onClick={() => {
            setRejectOpen(false);
            flash(`Rejected (${rejectReason}). Moved to ${DEPARTMENTS.find((x) => x.id === suggested)?.short}.`);
          }}
          className="mt-4 w-full rounded-2xl bg-khatra-600 py-3 font-bold text-white hover:bg-khatra-700"
        >
          Reject & forward
        </button>
      </Modal>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-brand-950 px-5 py-3 text-sm font-semibold text-white shadow-2xl">{toast}</div>
      )}
    </div>
  );
}
