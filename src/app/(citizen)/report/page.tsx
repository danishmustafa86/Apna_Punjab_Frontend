"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Camera,
  Video,
  ImagePlus,
  Mic,
  MapPin,
  Copy,
  CheckCheck,
  ArrowLeft,
  ArrowRight,
  Crosshair,
  X,
  Moon,
  Baby,
  PersonStanding,
  Zap,
  Droplets,
  Car,
  EyeOff,
  Sparkles,
  PartyPopper,
  Search,
  Siren,
  Phone,
  Loader2,
  Check,
  HelpCircle,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { CASES, CATEGORIES, FAISALABAD, SEVERITY, categoryById, type CategoryId, type Severity } from "@/lib/data";
import { CategoryBubble, SeverityBadge, SpeakButton, cn } from "@/components/ui";
import VoiceRecorder from "@/components/report/VoiceRecorder";
import Map from "@/components/map";

type Media = { url: string; type: "image" | "video" };

const RISK_CUES = [
  { id: "children", icon: Baby, l: { en: "Children nearby", ur: "بچے قریب ہیں" }, raise: true },
  { id: "fell", icon: PersonStanding, l: { en: "Someone fell / hurt", ur: "کوئی گرا / زخمی" }, raise: true },
  { id: "wire_water", icon: Zap, l: { en: "Wire touching water", ur: "تار پانی میں" }, raise: true },
  { id: "night", icon: Moon, l: { en: "Dark at night", ur: "رات کو اندھیرا" }, raise: false },
  { id: "traffic", icon: Car, l: { en: "Busy road", ur: "مصروف سڑک" }, raise: false },
  { id: "water", icon: Droplets, l: { en: "Water standing", ur: "پانی کھڑا ہے" }, raise: false },
];

const LANGS = [
  { id: "ur", l: "اردو" },
  { id: "pa", l: "پنجابی" },
  { id: "skr", l: "سرائیکی" },
  { id: "roman", l: "Roman Urdu" },
  { id: "en", l: "English" },
];

const STEPS = [
  { key: "whatWrong", icon: HelpCircle },
  { key: "showUs", icon: Camera },
  { key: "tellUs", icon: Mic },
  { key: "whereIsIt", icon: MapPin },
  { key: "sameProblem", icon: Copy },
  { key: "checkSend", icon: CheckCheck },
] as const;

export default function ReportPage() {
  return (
    <Suspense>
      <ReportWizard />
    </Suspense>
  );
}

function ReportWizard() {
  const { t, tr, lang } = useLang();
  const params = useSearchParams();
  const initialCat = params.get("cat") as CategoryId | null;

  const [step, setStep] = useState(initialCat ? 1 : 0);
  const [dirn, setDirn] = useState(1);
  const [cat, setCat] = useState<CategoryId | null>(initialCat && CATEGORIES.some((c) => c.id === initialCat) ? initialCat : null);
  const [subtype, setSubtype] = useState<string | null>(null);
  const [media, setMedia] = useState<Media[]>([]);
  const [noPhoto, setNoPhoto] = useState(false);
  const [voice, setVoice] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [speechLang, setSpeechLang] = useState("ur");
  const [cues, setCues] = useState<string[]>([]);
  const [pin, setPin] = useState<[number, number]>(FAISALABAD);
  const [accuracy, setAccuracy] = useState<number | undefined>();
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [landmark, setLandmark] = useState("");
  const [dupChoice, setDupChoice] = useState<"same" | "new" | null>(null);
  const [anonymous, setAnonymous] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const go = (n: number) => {
    setDirn(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Use GPS as soon as the user reaches the location step
  const locate = () => {
    if (!navigator.geolocation) {
      setLocError(lang === "ur" ? "آپ کا فون لوکیشن سپورٹ نہیں کرتا" : "Location not supported on this device");
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPin([p.coords.latitude, p.coords.longitude]);
        setAccuracy(Math.min(p.coords.accuracy, 300));
        setLocating(false);
      },
      () => {
        setLocError(lang === "ur" ? "لوکیشن نہیں ملی — نقشے پر پن خود رکھیں" : "Couldn't get location — place the pin on the map yourself");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  const askedLoc = useRef(false);
  useEffect(() => {
    if (step === 3 && !askedLoc.current) {
      askedLoc.current = true;
      locate();
    }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // Simulated AI result (the backend will provide this)
  const predicted = useMemo(() => {
    const c = cat ? categoryById(cat) : CATEGORIES[0];
    const st = c.subtypes.find((s) => s.id === subtype) ?? c.subtypes[0];
    let sev: Severity = st.defaultSeverity;
    const raised = cues.some((id) => RISK_CUES.find((r) => r.id === id)?.raise);
    if (raised && sev !== "P0") sev = sev === "P1" ? "P0" : sev === "P2" ? "P1" : "P2";
    const reasons = [tr(st.name), ...cues.map((id) => tr(RISK_CUES.find((r) => r.id === id)!.l))];
    if (noPhoto) reasons.push(lang === "ur" ? "تصویر نہیں — موقع پر جانچ درکار" : "no photo — needs visual check");
    return { cat: c, st, sev, reasons };
  }, [cat, subtype, cues, noPhoto, tr, lang]);

  const nearbyDup = useMemo(() => CASES.find((c) => c.category === (cat ?? "sewer") && c.status !== "closed") ?? CASES[0], [cat]);

  const canNext = [
    !!cat,
    media.length > 0 || noPhoto,
    !!voice || text.trim().length > 2 || cues.length > 0,
    true,
    dupChoice !== null,
    true,
  ][step];

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const list = Array.from(files).slice(0, 4).map((f) => ({ url: URL.createObjectURL(f), type: f.type.startsWith("video") ? "video" : "image" }) as Media);
    setMedia((m) => [...m, ...list].slice(0, 4));
    setNoPhoto(false);
  };

  const submit = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setSubmitted(dupChoice === "same" ? nearbyDup.id : `AP-${24900 + Math.floor(Math.random() * 90)}`);
    }, 1600);
  };

  if (submitted) return <Success id={submitted} merged={dupChoice === "same"} supporters={nearbyDup.supporters + 1} severity={dupChoice === "same" ? nearbyDup.severity : predicted.sev} />;

  const stepTitle = t(STEPS[step].key);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-32 pt-6 md:pb-16">
      {/* Emergency check — always visible */}
      <button onClick={() => setEmergency(true)} className="mb-5 flex w-full items-center gap-3 rounded-2xl bg-khatra-50 px-4 py-3 text-start ring-1 ring-khatra-100 hover:ring-khatra-500">
        <Siren className="h-5 w-5 shrink-0 text-khatra-600" />
        <span className="flex-1 text-sm font-semibold text-khatra-700">
          {lang === "ur" ? "آگ، گیس کی بو یا کوئی پھنسا ہے؟ یہاں دبائیں" : "Fire, gas smell, someone trapped? Tap here"}
        </span>
        <span className="font-latin rounded-full bg-khatra-600 px-3 py-1 text-xs font-bold text-white">1122</span>
      </button>

      {/* Stepper — icons so it works without reading */}
      <div className="mb-6 flex items-center gap-1.5">
        {STEPS.map((s, i) => (
          <button
            key={s.key}
            disabled={i > step}
            onClick={() => i < step && go(i)}
            className={cn(
              "flex h-11 flex-1 items-center justify-center rounded-2xl transition",
              i < step && "bg-brand-500 text-white",
              i === step && "bg-brand-800 text-white shadow-lg shadow-brand-800/30",
              i > step && "bg-black/5 text-black/25",
            )}
            aria-label={t(s.key)}
          >
            {i < step ? <Check className="h-5 w-5" strokeWidth={3} /> : <s.icon className="h-5 w-5" />}
          </button>
        ))}
      </div>

      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <div className="font-latin text-sm font-bold text-brand-600">
            {step + 1} / {STEPS.length}
          </div>
          <h1 className="text-3xl font-extrabold">{stepTitle}</h1>
        </div>
        <SpeakButton text={stepTitle} size="lg" />
      </div>

      <AnimatePresence mode="wait" custom={dirn}>
        <motion.div
          key={step}
          custom={dirn}
          initial={{ opacity: 0, x: dirn * 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dirn * -40 }}
          transition={{ duration: 0.25 }}
        >
          {/* STEP 0 — category */}
          {step === 0 && (
            <div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setCat(c.id);
                      setSubtype(null);
                    }}
                    className={cn("group relative h-44 overflow-hidden rounded-3xl text-start ring-4 transition", cat === c.id ? "ring-brand-500" : "ring-transparent")}
                  >
                    <Image src={c.photo} alt="" fill quality={60} sizes="33vw" className="object-cover transition group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/10" />
                    {cat === c.id && (
                      <span className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white">
                        <Check className="h-5 w-5" strokeWidth={3} />
                      </span>
                    )}
                    <div className="absolute bottom-0 p-3 text-white">
                      <CategoryBubble id={c.id} className="h-11 w-11" iconClass="h-6 w-6" />
                      <div className="mt-2 font-bold leading-tight">{tr(c.name)}</div>
                    </div>
                  </button>
                ))}
              </div>
              {cat && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                  <p className="mb-2 text-sm font-semibold text-ink/60">{lang === "ur" ? "مزید بتائیں (اختیاری)" : "More exact (optional)"}</p>
                  <div className="flex flex-wrap gap-2">
                    {categoryById(cat).subtypes.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSubtype(s.id)}
                        className={cn(
                          "flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 transition",
                          subtype === s.id ? "bg-brand-700 text-white ring-brand-700" : "bg-white ring-black/10 hover:ring-brand-400",
                        )}
                      >
                        {s.defaultSeverity === "P0" && <span className="h-2 w-2 rounded-full bg-khatra-500" />}
                        {tr(s.name)}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
              <button
                onClick={() => {
                  setCat("sewer");
                  go(2);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-300 py-4 font-bold text-brand-700 hover:bg-brand-50"
              >
                <Mic className="h-5 w-5" /> {t("notSure")}
              </button>
            </div>
          )}

          {/* STEP 1 — photo / video */}
          {step === 1 && (
            <div>
              <div className="grid grid-cols-3 gap-3">
                <CaptureButton icon={Camera} label={t("takePhoto")} accept="image/*" capture onFiles={addFiles} primary />
                <CaptureButton icon={Video} label={t("recordVideo")} accept="video/*" capture onFiles={addFiles} />
                <CaptureButton icon={ImagePlus} label={t("fromGallery")} accept="image/*,video/*" multiple onFiles={addFiles} />
              </div>
              {media.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {media.map((m, i) => (
                    <div key={i} className="relative aspect-square overflow-hidden rounded-2xl bg-black">
                      {m.type === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <video src={m.url} className="h-full w-full object-cover" controls />
                      )}
                      <button onClick={() => setMedia((x) => x.filter((_, j) => j !== i))} className="absolute end-2 top-2 rounded-full bg-black/60 p-1.5 text-white">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 rounded-2xl bg-white p-4 text-sm ring-1 ring-black/5">
                <div className="flex items-center gap-2 font-semibold">
                  <EyeOff className="h-4 w-4 text-brand-600" />
                  {lang === "ur" ? "چہرے اور گاڑی کے نمبر خود بخود دھندلے کر دیے جائیں گے" : "Faces and number plates are blurred automatically"}
                </div>
              </div>
              <button
                onClick={() => {
                  setNoPhoto(!noPhoto);
                  setMedia([]);
                }}
                className={cn("mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold ring-1 transition", noPhoto ? "bg-ink text-white ring-ink" : "bg-white ring-black/10")}
              >
                <Moon className="h-4 w-4" /> {t("noPhoto")}
              </button>
            </div>
          )}

          {/* STEP 2 — voice */}
          {step === 2 && (
            <div>
              <div className="mb-6 flex flex-wrap justify-center gap-2">
                {LANGS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setSpeechLang(l.id)}
                    className={cn("rounded-full px-4 py-2 text-sm font-bold ring-1 transition", speechLang === l.id ? "bg-brand-700 text-white ring-brand-700" : "bg-white ring-black/10")}
                  >
                    {l.l}
                  </button>
                ))}
              </div>
              <div className="rounded-[32px] bg-white px-4 py-8 ring-1 ring-black/5">
                <VoiceRecorder value={voice} onChange={setVoice} />
                <p className="mx-auto mt-4 max-w-sm text-center text-sm text-ink/50">
                  {lang === "ur" ? "مثال: \"مسجد کے پاس گٹر کھلا ہے، بچے یہاں کھیلتے ہیں\"" : "Example: “Gutter khula hai masjid ke paas, bachay yahan khelte hain”"}
                </p>
              </div>

              <p className="mb-2 mt-6 text-sm font-semibold text-ink/60">{lang === "ur" ? "کیا ان میں سے کچھ سچ ہے؟" : "Is any of this true?"}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {RISK_CUES.map((r) => {
                  const on = cues.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      onClick={() => setCues((c) => (on ? c.filter((x) => x !== r.id) : [...c, r.id]))}
                      className={cn(
                        "flex items-center gap-2 rounded-2xl p-3 text-start text-sm font-semibold ring-1 transition",
                        on ? (r.raise ? "bg-khatra-600 text-white ring-khatra-600" : "bg-brand-700 text-white ring-brand-700") : "bg-white ring-black/10",
                      )}
                    >
                      <r.icon className="h-5 w-5 shrink-0" />
                      {tr(r.l)}
                    </button>
                  );
                })}
              </div>

              <label className="mt-6 block text-sm font-semibold text-ink/60">{t("orType")}</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={2}
                placeholder={lang === "ur" ? "مثلاً: گٹر کھلا ہے" : "e.g. gutter khula hai"}
                className="mt-2 w-full rounded-2xl bg-white p-4 outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          )}

          {/* STEP 3 — location */}
          {step === 3 && (
            <div>
              <div className="relative h-[380px] overflow-hidden rounded-[28px] ring-1 ring-black/10">
                <Map center={pin} zoom={16} pin={pin} accuracy={accuracy} onPinMove={(la, ln) => { setPin([la, ln]); setAccuracy(undefined); }} />
                <button
                  onClick={locate}
                  className="absolute bottom-4 start-1/2 z-[500] flex -translate-x-1/2 items-center gap-2 rounded-full bg-brand-700 px-5 py-3 font-bold text-white shadow-xl rtl:translate-x-1/2"
                >
                  {locating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Crosshair className="h-5 w-5" />}
                  {t("useMyLocation")}
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-ink/60">
                <MapPin className="h-4 w-4 text-brand-600" /> {t("dragPin")}
                <span className="font-latin ms-auto text-xs">{pin[0].toFixed(5)}, {pin[1].toFixed(5)}</span>
              </div>
              {accuracy && (
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
                  <Check className="h-3.5 w-3.5" /> {lang === "ur" ? `درستگی ±${Math.round(accuracy)} میٹر` : `Accurate to ±${Math.round(accuracy)} m`}
                </div>
              )}
              {locError && <p className="mt-2 rounded-2xl bg-saffron-50 px-4 py-2 text-sm text-saffron-600">{locError}</p>}
              <label className="mt-5 block text-sm font-semibold text-ink/60">{t("landmark")}</label>
              <div className="mt-2 flex items-center gap-2 rounded-2xl bg-white px-4 ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-brand-500">
                <Search className="h-4 w-4 text-ink/40" />
                <input
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder={lang === "ur" ? "مثلاً: لڑکیوں کے اسکول کے پیچھے، کینال روڈ" : "e.g. behind the girls' school on Canal Road"}
                  className="h-12 flex-1 bg-transparent outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 4 — duplicate check */}
          {step === 4 && (
            <div>
              <div className="rounded-[28px] bg-white p-5 ring-1 ring-black/5">
                <p className="text-sm font-semibold text-ink/60">
                  {lang === "ur" ? "آپ کے قریب پہلے سے یہ شکایت موجود ہے (35 میٹر دور):" : "We found an open report close to you (35 m away):"}
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-[200px_1fr]">
                  <div className="relative h-44 overflow-hidden rounded-2xl">
                    <Image src={nearbyDup.photos[0]} alt="" fill quality={60} sizes="200px" className="object-cover" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={nearbyDup.severity} size="sm" />
                      <span className="font-latin text-xs font-bold text-ink/40">{nearbyDup.id}</span>
                    </div>
                    <h3 className="mt-2 text-xl font-bold">{tr(nearbyDup.title)}</h3>
                    <p className="text-sm text-ink/60">{tr(nearbyDup.landmark)}</p>
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-purple-50 px-3 py-1 text-sm font-semibold text-purple-700">
                      👥 {nearbyDup.supporters} {t("supporters")}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setDupChoice("same")}
                  className={cn("flex flex-col items-center gap-2 rounded-3xl p-5 font-bold ring-4 transition", dupChoice === "same" ? "bg-brand-600 text-white ring-brand-300" : "bg-white ring-transparent")}
                >
                  <span className="text-4xl">👍</span>
                  {lang === "ur" ? "ہاں، یہی مسئلہ ہے" : "Yes, same problem"}
                  <span className={cn("text-xs font-medium", dupChoice === "same" ? "text-white/80" : "text-ink/50")}>{t("meToo")}</span>
                </button>
                <button
                  onClick={() => setDupChoice("new")}
                  className={cn("flex flex-col items-center gap-2 rounded-3xl p-5 font-bold ring-4 transition", dupChoice === "new" ? "bg-ink text-white ring-black/20" : "bg-white ring-transparent")}
                >
                  <span className="text-4xl">✋</span>
                  {lang === "ur" ? "نہیں، یہ الگ ہے" : "No, it's different"}
                  <span className={cn("text-xs font-medium", dupChoice === "new" ? "text-white/70" : "text-ink/50")}>{lang === "ur" ? "نئی شکایت" : "New report"}</span>
                </button>
              </div>
              <p className="mt-4 text-center text-sm text-ink/50">
                {lang === "ur" ? "\"میرا بھی\" دبانے سے مسئلے کی اہمیت بڑھتی ہے اور آپ کو بھی ہر اپڈیٹ ملے گی۔" : "Saying “me too” raises the priority — and you get every update too."}
              </p>
            </div>
          )}

          {/* STEP 5 — summary */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[28px] bg-white ring-1 ring-black/5">
                <div className="flex items-center gap-2 bg-gradient-to-r from-brand-700 to-brand-900 px-5 py-3 text-white">
                  <Sparkles className="h-5 w-5 text-saffron-300" />
                  <span className="font-bold">{lang === "ur" ? "AI نے یہ سمجھا" : "Here's what we understood"}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <p className="flex-1 text-xl font-bold leading-snug">
                      {tr(predicted.st.name)} — {landmark || (lang === "ur" ? "آپ کی بتائی جگہ" : "at your pin")}.{" "}
                      {predicted.sev === "P0" && <span className="text-khatra-600">{lang === "ur" ? "خطرناک قرار دیا گیا۔" : "Marked dangerous."}</span>}
                    </p>
                    <SpeakButton text={`${tr(predicted.st.name)}. ${landmark}. ${tr(SEVERITY[predicted.sev].label)}`} />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <SeverityBadge severity={predicted.sev} size="lg" />
                    <span className="text-sm text-ink/60">{tr(SEVERITY[predicted.sev].meaning)}</span>
                  </div>
                  <div className="mt-4 rounded-2xl bg-cream p-3 text-sm">
                    <span className="font-semibold">{lang === "ur" ? "کیوں؟ " : "Why? "}</span>
                    {predicted.reasons.join(" · ")}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-px border-t border-black/5 bg-black/5 text-center text-xs">
                  {[
                    { icon: Camera, v: noPhoto ? "—" : media.length },
                    { icon: Mic, v: voice ? "✓" : text ? "Aa" : "—" },
                    { icon: MapPin, v: "✓" },
                    { icon: Copy, v: dupChoice === "same" ? "+1" : (lang === "ur" ? "نیا" : "New") },
                  ].map((x, i) => (
                    <div key={i} className="flex flex-col items-center gap-1 bg-white py-3">
                      <x.icon className="h-5 w-5 text-brand-600" />
                      <span className="font-bold">{x.v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
                <p className="text-sm font-semibold">{lang === "ur" ? "AI کے سوال (زیادہ سے زیادہ 2):" : "Quick questions (max 2):"}</p>
                <QuickQuestion q={predicted.cat.id === "electric" ? (lang === "ur" ? "کیا تار ابھی بھی زمین پر ہے؟" : "Is the wire still on the ground?") : (lang === "ur" ? "کیا گٹر مکمل کھلا ہے؟" : "Is it fully open (no cover at all)?")} />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5">
                <span className={cn("relative h-7 w-12 rounded-full transition", anonymous ? "bg-brand-600" : "bg-black/15")}>
                  <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", anonymous ? "start-6" : "start-1")} />
                </span>
                <input type="checkbox" className="sr-only" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
                <EyeOff className="h-5 w-5 text-ink/60" />
                <span className="flex-1 text-sm font-semibold">{t("stayAnonymous")}</span>
              </label>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nav buttons */}
      <div className="fixed inset-x-0 bottom-[72px] z-30 border-t border-black/5 bg-cream/95 px-4 py-3 backdrop-blur md:static md:mt-8 md:border-0 md:bg-transparent md:p-0">
        <div className="mx-auto flex max-w-3xl gap-3">
          {step > 0 && (
            <button onClick={() => go(step - 1)} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white ring-1 ring-black/10" aria-label={t("back")}>
              <ArrowLeft className="h-6 w-6 rtl:-scale-x-100" />
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              disabled={!canNext}
              onClick={() => go(step + 1)}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-700 text-lg font-bold text-white shadow-lg shadow-brand-700/25 transition disabled:bg-black/15 disabled:shadow-none"
            >
              {t("next")} <ArrowRight className="h-5 w-5 rtl:-scale-x-100" />
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={analyzing}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-saffron-400 text-lg font-extrabold text-brand-950 shadow-lg shadow-saffron-500/30"
            >
              {analyzing ? <Loader2 className="h-6 w-6 animate-spin" /> : <CheckCheck className="h-6 w-6" />}
              {analyzing ? (lang === "ur" ? "بھیج رہے ہیں…" : "Sending…") : t("submit")}
            </button>
          )}
        </div>
      </div>

      <EmergencyModal open={emergency} onClose={() => setEmergency(false)} />
    </div>
  );
}

function CaptureButton({
  icon: Icon,
  label,
  accept,
  capture,
  multiple,
  onFiles,
  primary,
}: {
  icon: typeof Camera;
  label: string;
  accept: string;
  capture?: boolean;
  multiple?: boolean;
  onFiles: (f: FileList | null) => void;
  primary?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl p-5 text-center font-bold transition active:scale-95",
        primary ? "bg-brand-700 text-white shadow-xl shadow-brand-700/30 sm:py-10" : "bg-white ring-1 ring-black/10 hover:ring-brand-400 sm:py-10",
      )}
    >
      <Icon className={primary ? "h-10 w-10" : "h-8 w-8 text-brand-700"} />
      <span className="text-sm">{label}</span>
      <input type="file" accept={accept} capture={capture ? "environment" : undefined} multiple={multiple} className="sr-only" onChange={(e) => onFiles(e.target.files)} />
    </label>
  );
}

function QuickQuestion({ q }: { q: string }) {
  const { t } = useLang();
  const [a, setA] = useState<string | null>(null);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <span className="flex-1 text-sm text-ink/70">{q}</span>
      <SpeakButton text={q} size="sm" />
      {[t("yes"), t("no")].map((x) => (
        <button key={x} onClick={() => setA(x)} className={cn("rounded-full px-4 py-1.5 text-sm font-bold ring-1", a === x ? "bg-brand-700 text-white ring-brand-700" : "ring-black/10")}>
          {x}
        </button>
      ))}
    </div>
  );
}

function EmergencyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useLang();
  const msg = lang === "ur" ? "یہ ایمرجنسی ہے۔ شکایت درج نہ کریں — ابھی کال کریں اور لوگوں کو دور رکھیں۔" : "This is an emergency. Don't file a report — call now and keep people away.";
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={onClose}>
          <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-[32px] bg-khatra-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <Siren className="h-10 w-10 animate-blink" />
              <button onClick={onClose} className="rounded-full bg-white/15 p-2"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 flex items-start gap-3">
              <p className="flex-1 text-2xl font-extrabold">{msg}</p>
              <SpeakButton text={msg} />
            </div>
            <div className="mt-6 space-y-3">
              {[
                { n: "1122", l: lang === "ur" ? "ریسکیو — آگ، پھنسے لوگ" : "Rescue — fire, people trapped", big: true },
                { n: "1199", l: lang === "ur" ? "گیس لیک" : "Gas leak (Sui Gas)" },
                { n: "118", l: lang === "ur" ? "بجلی — فیسکو" : "Electricity — FESCO" },
              ].map((x) => (
                <a key={x.n} href={`tel:${x.n}`} className={cn("flex items-center gap-4 rounded-2xl p-4", x.big ? "bg-white text-khatra-700" : "bg-white/15")}>
                  <Phone className="h-6 w-6" />
                  <span className="flex-1 font-semibold">{x.l}</span>
                  <span className="font-latin text-2xl font-extrabold">{x.n}</span>
                </a>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Success({ id, merged, supporters, severity }: { id: string; merged: boolean; supporters: number; severity: Severity }) {
  const { t, tr, lang } = useLang();
  const s = SEVERITY[severity];
  const msg = merged
    ? lang === "ur" ? `آپ کی شکایت کیس ${id} میں شامل کر دی گئی۔ ${supporters} لوگوں نے یہ رپورٹ کیا ہے۔` : `Your report was added to case ${id}. ${supporters} people have reported this.`
    : lang === "ur" ? `آپ کی شکایت درج ہو گئی۔ کیس نمبر ${id}۔` : `Your report is registered. Case number ${id}.`;
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 pb-32 pt-12 text-center">
      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", damping: 12 }} className="flex h-32 w-32 items-center justify-center rounded-full bg-brand-500 text-white shadow-2xl shadow-brand-500/40">
        <PartyPopper className="h-16 w-16" />
      </motion.div>
      <h1 className="mt-6 text-4xl font-extrabold">{t("reportSent")}</h1>
      <div className="mt-3 flex items-center gap-2">
        <p className="text-lg text-ink/70">{msg}</p>
        <SpeakButton text={msg} />
      </div>
      <div className="mt-6 w-full rounded-[28px] bg-white p-6 ring-1 ring-black/5">
        <div className="text-sm font-semibold text-ink/50">{t("caseNumber")}</div>
        <div className="font-latin mt-1 text-4xl font-extrabold tracking-wider text-brand-800">{id}</div>
        <div className="mt-4 flex items-center justify-center gap-2">
          <SeverityBadge severity={severity} />
          <span className="text-sm text-ink/60">
            {s.safeH
              ? lang === "ur" ? `${s.safeH} گھنٹے میں جگہ محفوظ کرنا لازم` : `Must be made safe within ${s.safeH} h`
              : lang === "ur" ? `مرمت کی مہلت ${s.fixH / 24} دن` : `Fix target: ${s.fixH / 24} days`}
          </span>
        </div>
        <p className="mt-4 text-sm text-ink/50">{lang === "ur" ? "ہر قدم پر آپ کو اطلاع ملے گی۔" : "You'll get a notification at every step."} {tr(s.meaning)}.</p>
      </div>
      <div className="mt-6 flex w-full gap-3">
        <Link href={`/track/${merged ? id : "AP-24817"}`} className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-700 font-bold text-white">
          <Search className="h-5 w-5" /> {t("trackCase")}
        </Link>
        <Link href="/" className="flex h-14 flex-1 items-center justify-center rounded-2xl bg-white font-bold ring-1 ring-black/10">
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
