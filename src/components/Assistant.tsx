"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mic, MicOff, Send, X, Phone, MapPin, Camera, Search, Sparkles, HelpCircle, Volume2 } from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import { speak } from "@/lib/hooks";
import { CASES, STATUS, SEVERITY, caseById, type L } from "@/lib/data";
import { cn } from "./ui";

/**
 * Madadgar — floating assistant. Rule-based for the prototype; the reply
 * function is the single place to swap in the real AI agent later.
 */

interface Action {
  label: L;
  href?: string;
  tel?: string;
  icon: "report" | "track" | "call" | "map" | "help";
}
interface Msg {
  id: number;
  from: "bot" | "user";
  text: string;
  actions?: Action[];
}

const ICONS = { report: Camera, track: Search, call: Phone, map: MapPin, help: HelpCircle };

function reply(input: string, lang: Lang, staff: boolean): Omit<Msg, "id" | "from"> {
  const q = input.toLowerCase();
  const tr = (l: L) => l[lang];

  const caseMatch = q.match(/ap-?\s?(\d{4,6})/i);
  if (caseMatch) {
    const c = caseById(`AP-${caseMatch[1]}`);
    if (c) {
      return {
        text:
          lang === "ur"
            ? `کیس ${c.id}: ${tr(c.title)}۔ موجودہ حالت: ${tr(STATUS[c.status].citizen)}۔ خطرے کا درجہ: ${tr(SEVERITY[c.severity].short)}۔ ${c.supporters} لوگوں نے رپورٹ کیا ہے۔`
            : `Case ${c.id}: ${tr(c.title)}. Current status: ${tr(STATUS[c.status].citizen)}. Danger level: ${tr(SEVERITY[c.severity].short)}. ${c.supporters} people reported it.`,
        actions: [{ label: { en: "Open full tracking", ur: "مکمل تفصیل کھولیں" }, href: `/track/${c.id}`, icon: "track" }],
      };
    }
    return { text: lang === "ur" ? "یہ کیس نمبر نہیں ملا۔ براہ کرم دوبارہ چیک کریں۔" : "I couldn't find that case number. Please check it again." };
  }

  if (/(gas|aag|fire|trapped|آگ|گیس|پھنس|بو)/.test(q)) {
    return {
      text:
        lang === "ur"
          ? "یہ ایمرجنسی ہے! فوراً ریسکیو 1122 پر کال کریں اور لوگوں کو دور رکھیں۔ گیس کی بو ہو تو 1199 پر بھی کال کریں۔"
          : "This is an emergency! Call Rescue 1122 right now and keep people away. For a gas smell, also call 1199.",
      actions: [
        { label: { en: "Call 1122", ur: "1122 کال کریں" }, tel: "1122", icon: "call" },
        { label: { en: "Call Gas 1199", ur: "گیس 1199" }, tel: "1199", icon: "call" },
      ],
    };
  }

  if (/(wire|tar|bijli|current|spark|تار|بجلی|کرنٹ)/.test(q)) {
    return {
      text:
        lang === "ur"
          ? "گری ہوئی یا پانی میں تار انتہائی خطرناک ہے۔ اسے ہاتھ نہ لگائیں، لوگوں کو دور رکھیں۔ فیسکو ہیلپ لائن 118 پر کال کریں اور یہاں تصویر کے ساتھ رپورٹ کریں — یہ خطرہ (P0) کے طور پر سب سے پہلے جائے گا۔"
          : "A fallen wire or a wire in water is very dangerous. Don't touch it and keep people away. Call FESCO on 118, and report it here with a photo — it goes first as Khatra (P0).",
      actions: [
        { label: { en: "Report wire now", ur: "ابھی رپورٹ کریں" }, href: "/report?cat=electric", icon: "report" },
        { label: { en: "Call FESCO 118", ur: "فیسکو 118" }, tel: "118", icon: "call" },
      ],
    };
  }

  if (/(gutter|manhole|sewer|nali|گٹر|نالی|سیوریج)/.test(q)) {
    return {
      text:
        lang === "ur"
          ? "کھلا گٹر جان لیوا ہو سکتا ہے۔ اگر ممکن ہو تو اس کے گرد کوئی نشانی رکھ دیں۔ ابھی رپورٹ کریں — 4 گھنٹے میں جگہ محفوظ کرنا لازمی ہے۔"
          : "An open manhole can kill. If you safely can, put something around it as a warning. Report it now — the site must be made safe within 4 hours.",
      actions: [{ label: { en: "Report manhole", ur: "گٹر رپورٹ کریں" }, href: "/report?cat=sewer", icon: "report" }],
    };
  }

  if (/(track|status|kahan|kya hua|case|ٹریک|کیس|کیا ہوا|حالت)/.test(q)) {
    const mine = CASES.filter((c) => c.mine);
    return {
      text:
        lang === "ur"
          ? `آپ کی ${mine.length} شکایات ہیں۔ کیس نمبر لکھیں (مثلاً AP-24817) یا نیچے سے کھولیں۔`
          : `You have ${mine.length} reports. Type a case number (like AP-24817) or open one below.`,
      actions: mine.slice(0, 3).map((c) => ({ label: { en: `${c.id} · ${c.title.en}`, ur: `${c.id} · ${c.title.ur}` }, href: `/track/${c.id}`, icon: "track" as const })),
    };
  }

  if (/(report|complain|shikayat|masla|problem|شکایت|مسئلہ|رپورٹ)/.test(q)) {
    return {
      text:
        lang === "ur"
          ? "بہت آسان ہے: 1) تصویر لیں 2) اپنی آواز میں بتائیں 3) نقشے پر جگہ کی تصدیق کریں۔ ایک منٹ سے کم لگے گا۔"
          : "It's easy: 1) take a photo 2) say what's wrong in your voice 3) confirm the place on the map. Takes under a minute.",
      actions: [{ label: { en: "Start report", ur: "شکایت شروع کریں" }, href: "/report", icon: "report" }],
    };
  }

  if (/(map|near|qareeb|نقشہ|قریب)/.test(q)) {
    return {
      text: lang === "ur" ? "یہ نقشہ آپ کے قریب کے مسائل اور خطرات دکھاتا ہے۔" : "This map shows problems and danger alerts near you.",
      actions: [{ label: { en: "Open map", ur: "نقشہ کھولیں" }, href: "/map", icon: "map" }],
    };
  }

  if (staff && /(khatra|p0|urgent|overdue|late)/.test(q)) {
    const p0 = CASES.filter((c) => c.severity === "P0" && c.status !== "closed");
    return {
      text: `${p0.length} open Khatra (P0) cases right now: ${p0.map((c) => c.id).join(", ")}. The oldest must be made safe first.`,
      actions: [{ label: { en: "Open triage desk", ur: "ٹرائج ڈیسک" }, href: "/staff/triage", icon: "help" }],
    };
  }

  if (/(police|crime|chori|bill|ration|پولیس|چوری|بل|راشن)/.test(q)) {
    return {
      text:
        lang === "ur"
          ? "معذرت، یہ سروس صرف سڑک، گٹر، پانی، بجلی کی تاروں، اسٹریٹ لائٹ اور کھلے گڑھوں کے لیے ہے۔ پولیس کے لیے 15 پر کال کریں۔"
          : "Sorry, this service covers roads, sewers, water supply, electric wires, streetlights and open pits only. For police, call 15.",
      actions: [{ label: { en: "Call Police 15", ur: "پولیس 15" }, tel: "15", icon: "call" }],
    };
  }

  return {
    text:
      lang === "ur"
        ? "میں آپ کی مدد کر سکتا ہوں: شکایت درج کرنا، شکایت ٹریک کرنا، یا ایمرجنسی نمبر بتانا۔ نیچے سے انتخاب کریں۔"
        : "I can help you report a problem, track a case, or find the right emergency number. Pick one below.",
    actions: [
      { label: { en: "Report a problem", ur: "مسئلہ رپورٹ کریں" }, href: "/report", icon: "report" },
      { label: { en: "Track my case", ur: "شکایت ٹریک کریں" }, href: "/track", icon: "track" },
      { label: { en: "Emergency 1122", ur: "ایمرجنسی 1122" }, tel: "1122", icon: "call" },
    ],
  };
}

type SpeechRec = { lang: string; interimResults: boolean; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; onerror: () => void; start: () => void; stop: () => void };

export default function Assistant() {
  const { lang, t, tr } = useLang();
  const pathname = usePathname();
  const router = useRouter();
  const staff = pathname.startsWith("/staff");
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [typing, setTyping] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Msg = { id: idRef.current++, from: "user", text };
    setMsgs((m) => [...m, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const r = reply(text, lang, staff);
      setMsgs((m) => [...m, { id: idRef.current++, from: "bot", ...r }]);
      setTyping(false);
    }, 650);
  };

  const toggleMic = () => {
    const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Ctor = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    if (!Ctor) {
      // Fallback demo when the browser has no speech recognition
      setListening(true);
      setTimeout(() => {
        setListening(false);
        send(lang === "ur" ? "مسجد کے پاس گٹر کھلا ہے" : "There is an open manhole near the mosque");
      }, 1800);
      return;
    }
    const rec = new Ctor();
    rec.lang = lang === "ur" ? "ur-PK" : "en-IN";
    rec.interimResults = false;
    rec.onresult = (e) => send(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const chips: { label: L; send: L }[] = staff
    ? [
        { label: { en: "Khatra cases", ur: "خطرہ کیسز" }, send: { en: "Show urgent P0 khatra cases", ur: "khatra p0 urgent" } },
        { label: { en: "Find case", ur: "کیس تلاش" }, send: { en: "AP-24817", ur: "AP-24817" } },
      ]
    : [
        { label: { en: "📷 Report", ur: "📷 شکایت" }, send: { en: "I want to report a problem", ur: "مجھے شکایت درج کرنی ہے" } },
        { label: { en: "🔍 Track", ur: "🔍 ٹریک" }, send: { en: "Track my case", ur: "میری شکایت کیا ہوا" } },
        { label: { en: "⚡ Fallen wire", ur: "⚡ گری تار" }, send: { en: "A wire has fallen on the road", ur: "سڑک پر بجلی کی تار گری ہے" } },
        { label: { en: "🔥 Gas / Fire", ur: "🔥 گیس / آگ" }, send: { en: "I smell gas", ur: "گیس کی بو آ رہی ہے" } },
      ];

  return (
    <>
      {/* Launcher */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-24 end-4 z-[60] flex items-center gap-2 rounded-full bg-brand-700 py-2 ps-2 pe-4 text-white shadow-2xl shadow-brand-900/30 md:bottom-6 md:end-6"
            aria-label={t("assistantName")}
          >
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-saffron-300 text-brand-900">
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-saffron-300" />
              <Sparkles className="relative h-5 w-5" />
            </span>
            <span className="text-start leading-tight">
              <span className="block text-sm font-bold">{t("assistantName")}</span>
              <span className="block text-[11px] text-brand-100">{lang === "ur" ? "مدد چاہیے؟ بولیں" : "Need help? Talk to me"}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", damping: 24, stiffness: 300 }}
            className="fixed inset-x-3 bottom-3 z-[70] flex max-h-[80vh] flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl ring-1 ring-black/10 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:w-[400px]"
          >
            {/* header */}
            <div className="relative flex items-center gap-3 bg-gradient-to-br from-brand-700 to-brand-900 px-4 py-3 text-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-saffron-300 text-brand-900">
                <Sparkles className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <div className="font-bold">{t("assistantName")}</div>
                <div className="flex items-center gap-1.5 text-xs text-brand-100">
                  <span className="h-2 w-2 rounded-full bg-brand-300" /> {lang === "ur" ? "آن لائن · اردو، پنجابی، انگریزی" : "Online · Urdu, Punjabi, English"}
                </div>
              </div>
              <a href="tel:1122" className="flex items-center gap-1 rounded-full bg-khatra-600 px-3 py-1.5 text-xs font-bold">
                <Phone className="h-3.5 w-3.5" /> 1122
              </a>
              <button onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/15" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-cream px-3 py-4">
              {[{ id: -1, from: "bot", text: t("assistantHello") } as Msg, ...msgs].map((m) => (
                <div key={m.id} className={cn("flex", m.from === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[85%] rounded-3xl px-4 py-2.5 text-sm", m.from === "user" ? "rounded-ee-md bg-brand-600 text-white" : "rounded-es-md bg-white text-ink ring-1 ring-black/5")}>
                    <p>{m.text}</p>
                    {m.from === "bot" && (
                      <button onClick={() => speak(m.text, lang)} className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                        <Volume2 className="h-3.5 w-3.5" /> {t("listen")}
                      </button>
                    )}
                    {m.actions && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {m.actions.map((a, i) => {
                          const Icon = ICONS[a.icon];
                          const cls = cn(
                            "flex items-center gap-2 rounded-2xl px-3 py-2 text-start text-sm font-semibold transition",
                            a.tel ? "bg-khatra-600 text-white hover:bg-khatra-700" : "bg-brand-50 text-brand-800 hover:bg-brand-100",
                          );
                          return a.tel ? (
                            <a key={i} href={`tel:${a.tel}`} className={cls}>
                              <Icon className="h-4 w-4 shrink-0" /> {tr(a.label)}
                            </a>
                          ) : (
                            <button
                              key={i}
                              className={cls}
                              onClick={() => {
                                router.push(a.href!);
                                setOpen(false);
                              }}
                            >
                              <Icon className="h-4 w-4 shrink-0" /> <span className="line-clamp-1">{tr(a.label)}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex gap-1 rounded-3xl bg-white px-4 py-3 ring-1 ring-black/5 w-16">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-brand-400" style={{ animationDelay: `${i * 120}ms` }} />
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* chips */}
            <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-black/5 bg-white px-3 py-2">
              {chips.map((c, i) => (
                <button key={i} onClick={() => send(tr(c.send))} className="shrink-0 rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-black/10 hover:ring-brand-400">
                  {tr(c.label)}
                </button>
              ))}
            </div>

            {/* input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 bg-white px-3 pb-3 pt-1"
            >
              <button
                type="button"
                onClick={toggleMic}
                className={cn("relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition", listening ? "bg-khatra-600" : "bg-brand-600 hover:bg-brand-700")}
                aria-label="Microphone"
              >
                {listening && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-khatra-500" />}
                {listening ? <MicOff className="relative h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={listening ? t("listening") : t("typeOrSpeak")}
                className="h-12 flex-1 rounded-full bg-cream px-4 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-brand-500"
              />
              <button type="submit" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-saffron-400 text-brand-950 hover:bg-saffron-300" aria-label="Send">
                <Send className="h-5 w-5 rtl:-scale-x-100" />
              </button>
            </form>
            {staff ? null : (
              <Link href="/report" onClick={() => setOpen(false)} className="sr-only">
                {t("reportProblem")}
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
