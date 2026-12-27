"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Briefcase, Mail, MapPin, Phone, IdCard, Award, Zap, ShieldCheck, History } from "lucide-react";
import { deptById, CASES, STATUS } from "@/lib/data";
import { Card } from "@/components/staff";
import { cn } from "@/components/ui";

const dept = deptById("wasa");

const LOG = [
  { t: "Today 14:52", a: "Assigned", c: "AP-24880", d: "Burst water main → Bilal Ahmad" },
  { t: "Today 12:55", a: "Reviewed made-safe proof", c: "AP-24817", d: "Barricade photo accepted" },
  { t: "Today 10:12", a: "Assigned", c: "AP-24817", d: "Open manhole → Imran Siddique" },
  { t: "Yesterday 17:40", a: "Rejected assignment", c: "AP-24866", d: "Not our area — inside FDA scheme" },
  { t: "Yesterday 09:05", a: "Reviewed disputed fix", c: "AP-24533", d: "Sent back to field team with note" },
  { t: "24 Dec 16:20", a: "Lowered severity P1 → P2", c: "AP-24318", d: "Reason: leak is on private side of meter" },
];

const BADGES = [
  { icon: Zap, label: "Fast responder", sub: "P0 made safe < 3 h", color: "bg-saffron-400 text-brand-950" },
  { icon: ShieldCheck, label: "Verified fixer", sub: "88% verified-fix", color: "bg-brand-600 text-white" },
  { icon: Award, label: "Zero bounce", sub: "No wrong rejections in 30 days", color: "bg-indigo-600 text-white" },
];

export default function StaffProfile() {
  const myCases = CASES.filter((c) => c.dept === "wasa");
  return (
    <div className="mx-auto max-w-6xl">
      <div className="relative mb-6 overflow-hidden rounded-[32px] bg-brand-950 text-white">
        <Image src="/images/pipe-water.jpg" alt="" fill sizes="100vw" quality={60} className="object-cover opacity-25" />
        <div className="relative flex flex-wrap items-end gap-5 p-6 md:p-8">
          <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-saffron-300 text-3xl font-extrabold text-brand-950 ring-4 ring-white/20">FJ</span>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-sm text-brand-100"><BadgeCheck className="h-4 w-4 text-saffron-300" /> Verified department staff</div>
            <h1 className="text-3xl font-extrabold">Engr. Farhan Javed</h1>
            <div className="text-brand-100/80">Department supervisor · {dept.name.en}</div>
          </div>
          <span className={cn("rounded-full px-4 py-2 text-sm font-bold", dept.color)}>{dept.short}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card title="Work details">
            <ul className="space-y-3 text-sm">
              {[
                { icon: IdCard, l: "Employee ID", v: "WASA-FSD-0412" },
                { icon: Briefcase, l: "Section", v: "Sewerage & drainage, Zone 2" },
                { icon: MapPin, l: "Sub-area", v: "Peoples Colony · Madina Town · Gulberg" },
                { icon: Phone, l: "Work phone", v: "+92 41 •••• 112" },
                { icon: Mail, l: "Work email", v: "f.javed@wasa-fsd.example" },
              ].map((r) => (
                <li key={r.l} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><r.icon className="h-4 w-4" /></span>
                  <span><span className="block text-xs text-black/45">{r.l}</span><span className="font-semibold">{r.v}</span></span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Badges">
            <div className="space-y-2">
              {BADGES.map((b) => (
                <div key={b.label} className="flex items-center gap-3 rounded-2xl bg-black/[0.03] p-3">
                  <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", b.color)}><b.icon className="h-5 w-5" /></span>
                  <span><span className="block text-sm font-bold">{b.label}</span><span className="block text-xs text-black/50">{b.sub}</span></span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              { v: `${dept.stats.medianSafeH} h`, l: "Median make-safe (P0)" },
              { v: `${dept.stats.verifiedFix}%`, l: "Verified-fix rate" },
              { v: `${dept.stats.reopen}%`, l: "Reopen rate" },
              { v: `★ ${dept.stats.trust}`, l: "Citizen trust" },
            ].map((s) => (
              <div key={s.l} className="rounded-3xl bg-white p-4 ring-1 ring-black/5">
                <div className="text-2xl font-extrabold text-brand-800">{s.v}</div>
                <div className="text-xs font-semibold text-black/55">{s.l}</div>
              </div>
            ))}
          </div>

          <Card title={<span className="flex items-center gap-2"><History className="h-5 w-5 text-brand-700" /> Activity log</span>} action={<span className="text-xs text-black/40">Every action is logged against your name</span>}>
            <ol className="relative ms-2 border-s-2 border-black/10">
              {LOG.map((e, i) => (
                <li key={i} className="mb-4 ms-5 last:mb-0">
                  <span className="absolute -start-[7px] mt-1.5 h-3 w-3 rounded-full bg-brand-500 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold">{e.a}</span>
                    <Link href={`/staff/dept/wasa/case/${e.c}`} className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-800 hover:bg-brand-100">{e.c}</Link>
                    <span className="text-xs text-black/40">{e.t}</span>
                  </div>
                  <div className="text-sm text-black/55">{e.d}</div>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="Cases in my section">
            <div className="grid gap-2 sm:grid-cols-2">
              {myCases.map((c) => (
                <Link key={c.id} href={`/staff/dept/wasa/case/${c.id}`} className="flex items-center justify-between rounded-2xl bg-black/[0.03] p-3 text-sm hover:bg-black/[0.06]">
                  <span className="min-w-0"><span className="block truncate font-semibold">{c.title.en}</span><span className="text-xs text-black/45">{c.id}</span></span>
                  <span className="shrink-0 text-xs font-semibold text-black/55">{STATUS[c.status].label.en}</span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
