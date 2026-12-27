"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { L } from "./data";

export type Lang = "en" | "ur";

/** UI dictionary. Missing Urdu keys fall back to English. */
const DICT = {
  appName: { en: "Apna Punjab", ur: "اپنا پنجاب" },
  tagline: { en: "Speak it. We fix it. You confirm it.", ur: "بولیں۔ ہم ٹھیک کریں گے۔ آپ تصدیق کریں۔" },
  home: { en: "Home", ur: "ہوم" },
  report: { en: "Report", ur: "شکایت" },
  reportProblem: { en: "Report a problem", ur: "مسئلہ رپورٹ کریں" },
  track: { en: "Track", ur: "ٹریک" },
  trackCase: { en: "Track my case", ur: "اپنی شکایت دیکھیں" },
  map: { en: "Map", ur: "نقشہ" },
  profile: { en: "Profile", ur: "پروفائل" },
  staffPortal: { en: "Department portal", ur: "محکمہ پورٹل" },
  emergency: { en: "Emergency", ur: "ایمرجنسی" },
  call1122: { en: "Call 1122", ur: "1122 پر کال کریں" },
  listen: { en: "Listen", ur: "سنیں" },
  next: { en: "Next", ur: "آگے" },
  back: { en: "Back", ur: "پیچھے" },
  skip: { en: "Skip", ur: "چھوڑیں" },
  submit: { en: "Send report", ur: "شکایت بھیجیں" },
  caseNumber: { en: "Case number", ur: "کیس نمبر" },
  supporters: { en: "people reported", ur: "لوگوں نے رپورٹ کیا" },
  meToo: { en: "Me too", ur: "میرا بھی یہی مسئلہ" },
  // hero
  heroTitle1: { en: "See a danger on your street?", ur: "گلی میں کوئی خطرہ دیکھا؟" },
  heroTitle2: { en: "Just speak. We'll handle the rest.", ur: "بس بولیں۔ باقی ہم سنبھالیں گے۔" },
  heroSub: {
    en: "Take a photo, record your voice, drop a pin. Dangerous problems go first — and a case closes only when it is really fixed.",
    ur: "تصویر لیں، آواز ریکارڈ کریں، جگہ بتائیں۔ خطرناک مسائل پہلے حل ہوں گے — اور کیس تب ہی بند ہو گا جب واقعی ٹھیک ہو۔",
  },
  tapToSpeak: { en: "Tap & speak", ur: "دبائیں اور بولیں" },
  enterCase: { en: "Enter case number e.g. AP-24817", ur: "کیس نمبر لکھیں مثلاً AP-24817" },
  // steps
  step1: { en: "Take a photo", ur: "تصویر لیں" },
  step1d: { en: "Or a short video of the problem", ur: "یا مسئلے کی مختصر ویڈیو" },
  step2: { en: "Speak in your language", ur: "اپنی زبان میں بولیں" },
  step2d: { en: "Urdu, Punjabi, Saraiki or English", ur: "اردو، پنجابی، سرائیکی یا انگریزی" },
  step3: { en: "Show the place", ur: "جگہ بتائیں" },
  step3d: { en: "Your phone finds it — just confirm the pin", ur: "فون خود جگہ ڈھونڈ لے گا — بس تصدیق کریں" },
  howItWorks: { en: "3 simple steps — under 60 seconds", ur: "3 آسان قدم — ایک منٹ سے کم" },
  whatReport: { en: "What can you report?", ur: "آپ کیا رپورٹ کر سکتے ہیں؟" },
  dangerFirst: { en: "Danger goes first", ur: "خطرہ سب سے پہلے" },
  dangerFirstSub: {
    en: "Every report gets a danger level from AI. An open manhole near a school jumps ahead of a faded road line.",
    ur: "ہر شکایت کو AI خطرے کا درجہ دیتا ہے۔ اسکول کے پاس کھلا گٹر عام مسئلے سے پہلے حل ہو گا۔",
  },
  trackLikeParcel: { en: "Follow your case step by step", ur: "اپنی شکایت قدم بہ قدم دیکھیں" },
  proofTitle: { en: "Closed only when really fixed", ur: "تب ہی بند جب واقعی ٹھیک ہو" },
  proofSub: {
    en: "The field team must send a live photo from the site. AI compares before and after. Then you say Yes or No.",
    ur: "فیلڈ ٹیم کو موقع سے تازہ تصویر بھیجنی ہو گی۔ AI پہلے اور بعد کا موازنہ کرے گا۔ پھر آپ ہاں یا نہیں بتائیں گے۔",
  },
  before: { en: "Before", ur: "پہلے" },
  after: { en: "After", ur: "بعد میں" },
  isFixed: { en: "Is it fixed?", ur: "کیا یہ ٹھیک ہو گیا؟" },
  yes: { en: "Yes", ur: "ہاں" },
  no: { en: "No", ur: "نہیں" },
  partly: { en: "Partly", ur: "کچھ حد تک" },
  liveNumbers: { en: "Honest numbers, not just closed tickets", ur: "سچے اعداد، صرف بند شکایات نہیں" },
  nearbyAlerts: { en: "Danger alerts near you", ur: "آپ کے قریب خطرے کی اطلاعات" },
  fromDept: { en: "Work in a department?", ur: "کسی محکمے میں کام کرتے ہیں؟" },
  fromDeptSub: { en: "Open the department portal to see your cases, field tasks and performance.", ur: "اپنے کیسز، فیلڈ کام اور کارکردگی دیکھنے کے لیے محکمہ پورٹل کھولیں۔" },
  // assistant
  assistantName: { en: "Madadgar", ur: "مددگار" },
  assistantHello: {
    en: "Assalam-o-Alaikum! I'm Madadgar. Tell me your problem by voice or text — I can help you report it, track it, or tell you who to call.",
    ur: "السلام علیکم! میں مددگار ہوں۔ اپنا مسئلہ بول کر یا لکھ کر بتائیں — میں شکایت درج کرنے، ٹریک کرنے یا صحیح نمبر بتانے میں مدد کروں گا۔",
  },
  typeOrSpeak: { en: "Type or tap the mic…", ur: "لکھیں یا مائیک دبائیں…" },
  listening: { en: "Listening…", ur: "سن رہا ہوں…" },
  // report wizard
  whatWrong: { en: "What is the problem?", ur: "کیا مسئلہ ہے؟" },
  notSure: { en: "Not sure? Just speak", ur: "معلوم نہیں؟ بس بولیں" },
  showUs: { en: "Show us the problem", ur: "ہمیں مسئلہ دکھائیں" },
  tellUs: { en: "Tell us in your voice", ur: "اپنی آواز میں بتائیں" },
  whereIsIt: { en: "Where is it exactly?", ur: "یہ بالکل کہاں ہے؟" },
  sameProblem: { en: "Is this the same problem?", ur: "کیا یہ وہی مسئلہ ہے؟" },
  checkSend: { en: "Check and send", ur: "دیکھیں اور بھیجیں" },
  takePhoto: { en: "Take photo", ur: "تصویر لیں" },
  recordVideo: { en: "Record video", ur: "ویڈیو بنائیں" },
  fromGallery: { en: "From gallery", ur: "گیلری سے" },
  noPhoto: { en: "Can't take a photo (night / unsafe)", ur: "تصویر نہیں لے سکتے (رات / خطرہ)" },
  holdToRecord: { en: "Tap to record", ur: "ریکارڈ کرنے کے لیے دبائیں" },
  tapToStop: { en: "Tap to stop", ur: "روکنے کے لیے دبائیں" },
  orType: { en: "Or type a few words", ur: "یا چند الفاظ لکھیں" },
  useMyLocation: { en: "Use my location", ur: "میری لوکیشن لیں" },
  dragPin: { en: "Drag the pin to the exact spot", ur: "پن کو بالکل صحیح جگہ پر رکھیں" },
  landmark: { en: "Nearby landmark (optional)", ur: "قریبی نشانی (اختیاری)" },
  stayAnonymous: { en: "Hide my name from the department", ur: "محکمے سے میرا نام چھپائیں" },
  reportSent: { en: "Report sent!", ur: "شکایت بھیج دی گئی!" },
  myCases: { en: "My reports", ur: "میری شکایات" },
  avgTime: { en: "Average time to fix", ur: "مرمت کا اوسط وقت" },
  trustTitle: { en: "How happy are you with the fix?", ur: "آپ مرمت سے کتنے مطمئن ہیں؟" },
} satisfies Record<string, L>;

export type DictKey = keyof typeof DICT;

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: DictKey) => string;
  tr: (l: L) => string;
  dir: "ltr" | "rtl";
}

const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("ap-lang");
    // restore after hydration so server and client first render match
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "ur" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("ap-lang", l);
  }, []);

  const t = useCallback((k: DictKey) => (DICT[k] as L)[lang] || (DICT[k] as L).en, [lang]);
  const tr = useCallback((l: L) => l[lang] || l.en, [lang]);

  return (
    <LangContext.Provider value={{ lang, setLang, t, tr, dir: lang === "ur" ? "rtl" : "ltr" }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const c = useContext(LangContext);
  if (!c) throw new Error("useLang must be used inside LangProvider");
  return c;
}
