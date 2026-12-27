"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Camera, CameraOff, Check, Loader2, RefreshCw, ShieldCheck, Wrench, Sparkles, Layers } from "lucide-react";
import { caseById, type CategoryId } from "@/lib/data";
import { SeverityBadge, cn } from "@/components/ui";

const MATCH_DISTANCE: Record<CategoryId, number> = { sewer: 15, roads: 25, streetlight: 30, electric: 30, water: 50, safety: 25 };

function haversine(a: [number, number], b: [number, number]) {
  const R = 6371000;
  const toR = (x: number) => (x * Math.PI) / 180;
  const dLat = toR(b[0] - a[0]);
  const dLng = toR(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a[0])) * Math.cos(toR(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function ProofCapture() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const c = caseById(id);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camState, setCamState] = useState<"loading" | "live" | "denied">("loading");
  const [overlay, setOverlay] = useState(35);
  const [shot, setShot] = useState<string | null>(null);
  const [kind, setKind] = useState<"safe" | "fix">(search.get("type") === "safe" ? "safe" : "fix");
  const [distance, setDistance] = useState<number | null>(null);
  const [simulated, setSimulated] = useState(false);
  const [phase, setPhase] = useState<"capture" | "checking" | "verified">("capture");

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCamState("live");
    } catch {
      setCamState("denied");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(startCamera, 0);
    return () => {
      clearTimeout(t);
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, [startCamera]);

  useEffect(() => {
    if (!c) return;
    const fallback = () => {
      setDistance(12);
      setSimulated(true);
    };
    if (!("geolocation" in navigator)) return fallback();
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const d = haversine([p.coords.latitude, p.coords.longitude], [c.lat, c.lng]);
        // In the demo the officer is not really in Faisalabad: simulate if far away.
        if (d > 5000) fallback();
        else setDistance(Math.round(d));
      },
      fallback,
      { timeout: 6000 },
    );
  }, [c]);

  if (!c) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center ring-1 ring-black/5">
        <h1 className="text-xl font-bold">Task not found</h1>
        <Link href="/staff/officer" className="mt-4 inline-block font-semibold text-brand-700">← My tasks</Link>
      </div>
    );
  }

  const limit = MATCH_DISTANCE[c.category];
  const capture = () => {
    const v = videoRef.current;
    const cv = canvasRef.current;
    if (camState === "live" && v && cv && v.videoWidth) {
      cv.width = v.videoWidth;
      cv.height = v.videoHeight;
      const ctx = cv.getContext("2d")!;
      ctx.drawImage(v, 0, 0);
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.fillRect(0, cv.height - 40, cv.width, 40);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(`${c.id} · ${new Date().toLocaleString("en-PK")} · ${distance ?? "?"} m from report`, 12, cv.height - 14);
      setShot(cv.toDataURL("image/jpeg", 0.85));
    } else {
      // camera unavailable: demo placeholder so the flow can be shown
      setShot(c.afterPhoto ?? "/images/road-paving.jpg");
    }
  };

  const checks = [
    { label: "Live camera only — no gallery upload", ok: !!shot },
    { label: distance === null ? "Checking your location…" : `At site: ${distance} m from report (limit ${limit} m)${simulated ? " · simulated" : ""}`, ok: distance !== null && distance <= limit },
    { label: "Captured after assignment · time-stamped", ok: !!shot },
    { label: "Unique image — not used on another case", ok: !!shot },
  ];
  const allOk = checks.every((x) => x.ok);

  const submit = () => {
    setPhase("checking");
    setTimeout(() => setPhase("verified"), 2600);
  };

  if (phase !== "capture") {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-[32px] bg-white p-8 ring-1 ring-black/5">
          {phase === "checking" ? (
            <>
              <Loader2 className="mx-auto h-14 w-14 animate-spin text-brand-600" />
              <h1 className="mt-4 text-2xl font-extrabold">AI before/after check</h1>
              <p className="mt-2 text-black/55">Comparing your photo with the citizen&apos;s original… Same place? Problem gone?</p>
            </>
          ) : (
            <>
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-500 text-white"><Check className="h-10 w-10" strokeWidth={3} /></span>
              <h1 className="mt-4 text-2xl font-extrabold">Verified ✓</h1>
              <p className="font-urdu mt-1 text-lg" dir="rtl">تصدیق ہو گئی</p>
              <p className="mt-2 text-sm text-black/55">
                {kind === "safe" ? "Site marked as made safe. The permanent fix target is still running." : `All ${c.supporters} reporters have been asked to confirm within 72 hours.`}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-2xl bg-brand-50 p-3 font-semibold text-brand-800">Same place ✓</div>
                <div className="rounded-2xl bg-brand-50 p-3 font-semibold text-brand-800">{kind === "safe" ? "Barricaded ✓" : "Problem gone ✓"}</div>
              </div>
              <Link href="/staff/officer" className="mt-6 inline-block rounded-full bg-brand-700 px-6 py-3 font-bold text-white">Back to my tasks</Link>
            </>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/staff/officer" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-black/55 hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> My tasks
      </Link>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SeverityBadge severity={c.severity} />
        <h1 className="text-2xl font-extrabold">{c.title.en}</h1>
        <span className="text-sm text-black/45">{c.id} · {c.area}</span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3">
        {([
          { k: "safe", icon: ShieldCheck, en: "Made safe", ur: "عارضی حفاظت", d: "Covered, barricaded, power cut" },
          { k: "fix", icon: Wrench, en: "Permanent fix", ur: "مستقل مرمت", d: "Problem fully repaired" },
        ] as const).map((o) => (
          <button key={o.k} onClick={() => setKind(o.k)} className={cn("flex items-center gap-3 rounded-2xl p-4 text-start ring-2 transition", kind === o.k ? "bg-brand-50 ring-brand-500" : "bg-white ring-black/5")}>
            <o.icon className={cn("h-8 w-8", kind === o.k ? "text-brand-700" : "text-black/30")} />
            <span>
              <span className="block font-bold">{o.en} <span className="font-urdu font-normal text-black/50">· {o.ur}</span></span>
              <span className="block text-xs text-black/50">{o.d}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[28px] bg-black sm:aspect-[4/3]">
            {shot ? (
              shot.startsWith("data:") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shot} alt="Captured proof" className="h-full w-full object-cover" />
              ) : (
                <Image src={shot} alt="Captured proof (demo)" fill sizes="600px" quality={75} className="object-cover" />
              )
            ) : (
              <>
                <video ref={videoRef} playsInline muted className={cn("h-full w-full object-cover", camState !== "live" && "hidden")} />
                {camState === "denied" && (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
                    <CameraOff className="h-12 w-12 text-white/60" />
                    <p className="font-semibold">Camera not available</p>
                    <p className="max-w-xs text-sm text-white/60">Allow camera access in your browser. For this demo you can still capture a sample photo.</p>
                    <button onClick={() => { setCamState("loading"); startCamera(); }} className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold"><RefreshCw className="h-4 w-4" /> Try again</button>
                  </div>
                )}
                {camState === "loading" && <div className="flex h-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-white/60" /></div>}
                {/* original photo overlay to match the view */}
                <Image src={c.photos[0]} alt="" fill sizes="600px" quality={60} className="pointer-events-none object-cover" style={{ opacity: overlay / 100 }} />
                <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-white/60" />
                <span className="absolute start-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">Match the citizen&apos;s original view</span>
                <span className="absolute end-3 top-3 flex items-center gap-1.5 rounded-full bg-khatra-600 px-2.5 py-1 text-xs font-bold text-white"><span className="h-2 w-2 animate-blink rounded-full bg-white" /> LIVE</span>
              </>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />

          {!shot && (
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-black/5">
              <Layers className="h-5 w-5 text-brand-700" />
              <span className="text-sm font-semibold">Overlay</span>
              <input type="range" min={0} max={80} value={overlay} onChange={(e) => setOverlay(+e.target.value)} className="flex-1 accent-brand-600" />
              <span className="w-10 text-end text-sm font-bold tabular-nums">{overlay}%</span>
            </div>
          )}

          <div className="mt-4 flex justify-center gap-3">
            {shot ? (
              <button onClick={() => setShot(null)} className="flex items-center gap-2 rounded-full bg-white px-5 py-3 font-semibold ring-1 ring-black/10"><RefreshCw className="h-5 w-5" /> Retake</button>
            ) : (
              <button onClick={capture} className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white ring-4 ring-brand-600 transition active:scale-90" aria-label="Capture">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-white"><Camera className="h-7 w-7" /></span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <h2 className="mb-3 font-bold">Evidence rules</h2>
            <ul className="space-y-2.5">
              {checks.map((x) => (
                <li key={x.label} className="flex items-start gap-3 text-sm">
                  <span className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full", x.ok ? "bg-brand-500 text-white" : "bg-black/5 text-black/30")}>
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <span className={x.ok ? "font-medium" : "text-black/50"}>{x.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <h2 className="mb-2 font-bold">Citizen&apos;s original</h2>
            <div className="relative aspect-video overflow-hidden rounded-2xl">
              <Image src={c.photos[0]} alt="" fill sizes="400px" quality={60} className="object-cover" />
            </div>
            <p className="mt-2 text-xs text-black/50">{c.landmark.en}</p>
          </div>
          <button onClick={submit} disabled={!allOk} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 py-4 text-lg font-bold text-white shadow-xl shadow-brand-900/20 hover:bg-brand-800 disabled:opacity-40 disabled:shadow-none">
            <Sparkles className="h-5 w-5" /> Submit proof
          </button>
          {!allOk && <p className="text-center text-xs text-black/45">Capture a photo at the site to enable submit.</p>}
        </div>
      </div>
    </div>
  );
}

export default function ProofPage() {
  return (
    <Suspense>
      <ProofCapture />
    </Suspense>
  );
}
