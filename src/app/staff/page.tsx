"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, HardHat, Scale, ScanEye, Settings2, Lock } from "lucide-react";
import { DEPARTMENTS } from "@/lib/data";
import { cn } from "@/components/ui";

const ROLES = [
  { href: "/staff/officer", title: "Field officer", desc: "See today's tasks, navigate to the site, upload live proof that it's safe or fixed.", photo: "/images/lineman-pole.jpg", icon: HardHat, color: "bg-saffron-400 text-brand-950" },
  { href: "/staff/triage", title: "District triage desk", desc: "Decide the owner of unclear or bounced cases within the time limit. Your decision is final.", photo: "/images/faisalabad-clock.jpg", icon: Scale, color: "bg-fuchsia-600 text-white" },
  { href: "/staff/reviewer", title: "Reviewer", desc: "Check reports the AI is unsure about, unclear before/after photos and fraud flags.", photo: "/images/road-crack.jpg", icon: ScanEye, color: "bg-indigo-600 text-white" },
  { href: "/staff/admin", title: "Administrator", desc: "Manage departments, jurisdiction maps, categories and SLA time targets.", photo: "/images/pole-wires.jpg", icon: Settings2, color: "bg-stone-700 text-white" },
];

export default function StaffHome() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="relative mb-8 overflow-hidden rounded-[32px] bg-brand-950 p-8 text-white md:p-10">
        <Image src="/images/road-paving.jpg" alt="" fill sizes="100vw" quality={60} preload className="object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/80 to-transparent" />
        <div className="relative max-w-xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-saffron-200">
            <Lock className="h-3.5 w-3.5" /> Login & role permissions come in the next phase
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Who are you today?</h1>
          <p className="mt-3 text-brand-100/80">
            Each role sees only what it needs, and every action is logged against a named person. Pick a role to open its workspace.
          </p>
        </div>
      </div>

      <section className="mb-8 rounded-[32px] bg-white p-6 ring-1 ring-black/5">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-700 text-white">
            <Building2 className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-xl font-bold">Department supervisor</h2>
            <p className="text-sm text-black/55">Assign cases to field teams, reject wrong assignments with a reason, review disputed fixes.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((d) => (
            <Link key={d.id} href={`/staff/dept/${d.id}`} className="group flex items-center gap-3 rounded-2xl p-3 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand-300">
              <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white", d.color)}>{d.short.slice(0, 4)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{d.name.en}</span>
                <span className="block truncate text-xs text-black/50">{d.handles.en}</span>
              </span>
              <span className="flex flex-col items-end text-xs">
                <span className="font-bold text-ink">{d.stats.open}</span>
                <span className="text-black/40">open</span>
              </span>
              <ArrowRight className="h-4 w-4 text-black/30 transition group-hover:translate-x-1 group-hover:text-brand-700" />
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {ROLES.map((r) => (
          <Link key={r.href} href={r.href} className="group overflow-hidden rounded-[28px] bg-white ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl">
            <div className="relative h-40">
              <Image src={r.photo} alt="" fill sizes="(max-width:768px) 100vw, 50vw" quality={60} className="object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <span className={cn("absolute bottom-4 start-4 flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg", r.color)}>
                <r.icon className="h-6 w-6" />
              </span>
            </div>
            <div className="flex items-start gap-3 p-5">
              <div className="flex-1">
                <h3 className="text-lg font-bold">{r.title}</h3>
                <p className="mt-1 text-sm text-black/55">{r.desc}</p>
              </div>
              <ArrowRight className="mt-1 h-5 w-5 text-black/30 transition group-hover:translate-x-1 group-hover:text-brand-700" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
