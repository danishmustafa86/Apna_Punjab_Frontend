/**
 * Mock data for the Apna Punjab frontend prototype.
 * Everything here will later come from the backend API.
 * Pilot area: Faisalabad (see proposal, "Pilot plan").
 */

export type L = { en: string; ur: string };

export type Severity = "P0" | "P1" | "P2" | "P3";
export type CategoryId = "roads" | "sewer" | "water" | "electric" | "streetlight" | "safety";
export type DeptId = "mcf" | "wasa" | "fda" | "cw" | "fesco" | "society";
export type Status =
  | "received"
  | "triaged"
  | "merged"
  | "ownership_review"
  | "assigned"
  | "made_safe"
  | "fix_submitted"
  | "under_review"
  | "awaiting_confirmation"
  | "reopened"
  | "closed";

/** Fixed demo clock so server and client render the same times. */
export const DEMO_NOW = new Date("2026-12-27T15:00:00+05:00").getTime();
const H = 3600_000;
export const hoursAgo = (h: number) => DEMO_NOW - h * H;

export const FAISALABAD: [number, number] = [31.4187, 73.0791];

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export interface Category {
  id: CategoryId;
  name: L;
  examples: L;
  photo: string;
  color: string; // tailwind bg class
  ring: string;
  text: string;
  subtypes: { id: string; name: L; defaultSeverity: Severity }[];
}

export const CATEGORIES: Category[] = [
  {
    id: "sewer",
    name: { en: "Manhole & Drain", ur: "گٹر اور نالی" },
    examples: { en: "Open manhole, overflowing sewer, blocked drain", ur: "کھلا گٹر، ابلتا سیوریج، بند نالی" },
    photo: "/images/manhole.jpg",
    color: "bg-khatra-600",
    ring: "ring-khatra-500",
    text: "text-khatra-600",
    subtypes: [
      { id: "open_manhole", name: { en: "Open manhole", ur: "کھلا گٹر" }, defaultSeverity: "P0" },
      { id: "sewer_overflow", name: { en: "Sewer overflow", ur: "ابلتا گٹر" }, defaultSeverity: "P2" },
      { id: "blocked_drain", name: { en: "Blocked drain", ur: "بند نالی" }, defaultSeverity: "P2" },
      { id: "waterlogging", name: { en: "Waterlogging", ur: "پانی کھڑا ہے" }, defaultSeverity: "P2" },
    ],
  },
  {
    id: "electric",
    name: { en: "Electric Wires", ur: "بجلی کی تاریں" },
    examples: { en: "Fallen wire, sparking pole, wire in water", ur: "گری ہوئی تار، چنگاری، پانی میں تار" },
    photo: "/images/tangled-wires.jpg",
    color: "bg-saffron-500",
    ring: "ring-saffron-400",
    text: "text-saffron-600",
    subtypes: [
      { id: "fallen_wire", name: { en: "Fallen / hanging wire", ur: "گری یا لٹکتی تار" }, defaultSeverity: "P0" },
      { id: "wire_in_water", name: { en: "Wire in water", ur: "پانی میں تار" }, defaultSeverity: "P0" },
      { id: "sparking_pole", name: { en: "Sparking pole", ur: "کھمبے سے چنگاری" }, defaultSeverity: "P0" },
      { id: "open_transformer", name: { en: "Open transformer box", ur: "کھلا ٹرانسفارمر" }, defaultSeverity: "P1" },
    ],
  },
  {
    id: "roads",
    name: { en: "Road Damage", ur: "ٹوٹی سڑک" },
    examples: { en: "Pothole, sinkhole, broken road edge", ur: "گڑھا، دھنسی سڑک، ٹوٹا کنارہ" },
    photo: "/images/pothole-water.jpg",
    color: "bg-stone-600",
    ring: "ring-stone-400",
    text: "text-stone-700",
    subtypes: [
      { id: "sinkhole", name: { en: "Sinkhole", ur: "سڑک دھنس گئی" }, defaultSeverity: "P0" },
      { id: "deep_pothole", name: { en: "Deep pothole", ur: "گہرا گڑھا" }, defaultSeverity: "P1" },
      { id: "small_pothole", name: { en: "Small pothole", ur: "چھوٹا گڑھا" }, defaultSeverity: "P2" },
      { id: "speed_breaker", name: { en: "Damaged speed breaker", ur: "ٹوٹا اسپیڈ بریکر" }, defaultSeverity: "P3" },
    ],
  },
  {
    id: "water",
    name: { en: "Water Supply", ur: "پانی کی سپلائی" },
    examples: { en: "Pipe leak, burst main, dirty water", ur: "پائپ لیک، پھٹا پائپ، گندا پانی" },
    photo: "/images/pipe-water.jpg",
    color: "bg-sky-600",
    ring: "ring-sky-400",
    text: "text-sky-700",
    subtypes: [
      { id: "burst_main", name: { en: "Burst water main", ur: "مین پائپ پھٹ گیا" }, defaultSeverity: "P1" },
      { id: "pipe_leak", name: { en: "Pipe leak", ur: "پائپ لیک" }, defaultSeverity: "P2" },
      { id: "dirty_water", name: { en: "Dirty water supply", ur: "گندا پانی آ رہا ہے" }, defaultSeverity: "P1" },
      { id: "no_supply", name: { en: "No water supply", ur: "پانی نہیں آ رہا" }, defaultSeverity: "P2" },
    ],
  },
  {
    id: "streetlight",
    name: { en: "Streetlight", ur: "اسٹریٹ لائٹ" },
    examples: { en: "Light out, broken pole, exposed wiring", ur: "لائٹ بند، ٹوٹا کھمبا، ننگی تاریں" },
    photo: "/images/streetlight-wires.jpg",
    color: "bg-amber-500",
    ring: "ring-amber-300",
    text: "text-amber-600",
    subtypes: [
      { id: "light_out_crossing", name: { en: "Light out at crossing", ur: "چوک پر لائٹ بند" }, defaultSeverity: "P1" },
      { id: "exposed_wiring", name: { en: "Exposed wiring at pole", ur: "کھمبے پر ننگی تاریں" }, defaultSeverity: "P1" },
      { id: "light_out", name: { en: "Single light out", ur: "ایک لائٹ بند" }, defaultSeverity: "P3" },
    ],
  },
  {
    id: "safety",
    name: { en: "Open Pit / Construction", ur: "کھلا گڑھا / تعمیر" },
    examples: { en: "Open excavation, unprotected pit, missing cover", ur: "کھلی کھدائی، بغیر حفاظت گڑھا" },
    photo: "/images/highway-worker.jpg",
    color: "bg-violet-600",
    ring: "ring-violet-400",
    text: "text-violet-700",
    subtypes: [
      { id: "open_excavation", name: { en: "Open excavation", ur: "کھلی کھدائی" }, defaultSeverity: "P0" },
      { id: "missing_cover", name: { en: "Missing cover on footpath", ur: "فٹ پاتھ پر ڈھکن غائب" }, defaultSeverity: "P0" },
      { id: "unprotected_pit", name: { en: "Unprotected construction pit", ur: "بغیر باڑ تعمیراتی گڑھا" }, defaultSeverity: "P1" },
    ],
  },
];

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

/* ------------------------------------------------------------------ */
/* Severity                                                            */
/* ------------------------------------------------------------------ */

export const SEVERITY: Record<
  Severity,
  { label: L; short: L; meaning: L; ackH: number; safeH: number | null; fixH: number; bg: string; soft: string; text: string; dot: string }
> = {
  P0: {
    label: { en: "Critical — Khatra", ur: "خطرہ — انتہائی خطرناک" },
    short: { en: "Khatra", ur: "خطرہ" },
    meaning: { en: "Can kill or seriously injure someone soon", ur: "جلد کسی کی جان جا سکتی ہے یا شدید چوٹ لگ سکتی ہے" },
    ackH: 0.5, safeH: 4, fixH: 48,
    bg: "bg-khatra-600", soft: "bg-khatra-50", text: "text-khatra-700", dot: "#dc2626",
  },
  P1: {
    label: { en: "High", ur: "زیادہ" },
    short: { en: "High", ur: "زیادہ" },
    meaning: { en: "Can injure people or damage vehicles", ur: "لوگ زخمی یا گاڑیاں خراب ہو سکتی ہیں" },
    ackH: 4, safeH: 24, fixH: 72,
    bg: "bg-saffron-500", soft: "bg-saffron-50", text: "text-saffron-600", dot: "#f98107",
  },
  P2: {
    label: { en: "Medium", ur: "درمیانہ" },
    short: { en: "Medium", ur: "درمیانہ" },
    meaning: { en: "Disrupts daily life, low injury risk", ur: "روزمرہ زندگی متاثر، چوٹ کا کم خطرہ" },
    ackH: 24, safeH: null, fixH: 168,
    bg: "bg-amber-400", soft: "bg-amber-50", text: "text-amber-700", dot: "#fbbf24",
  },
  P3: {
    label: { en: "Low", ur: "کم" },
    short: { en: "Low", ur: "کم" },
    meaning: { en: "Cosmetic or minor", ur: "معمولی مسئلہ" },
    ackH: 72, safeH: null, fixH: 360,
    bg: "bg-sky-500", soft: "bg-sky-50", text: "text-sky-700", dot: "#0ea5e9",
  },
};

/* ------------------------------------------------------------------ */
/* Status — the case lifecycle from the proposal                        */
/* ------------------------------------------------------------------ */

export const STATUS: Record<Status, { label: L; citizen: L; color: string }> = {
  received: { label: { en: "Received", ur: "موصول" }, citizen: { en: "We got your report", ur: "آپ کی شکایت مل گئی" }, color: "bg-slate-500" },
  triaged: { label: { en: "Triaged", ur: "جانچ مکمل" }, citizen: { en: "Danger level checked", ur: "خطرے کی جانچ ہو گئی" }, color: "bg-indigo-500" },
  merged: { label: { en: "Merged", ur: "شامل" }, citizen: { en: "Joined with same problem", ur: "اسی مسئلے میں شامل" }, color: "bg-purple-500" },
  ownership_review: { label: { en: "Ownership review", ur: "ذمہ داری کا تعین" }, citizen: { en: "Finding the right department", ur: "درست محکمہ تلاش ہو رہا ہے" }, color: "bg-fuchsia-600" },
  assigned: { label: { en: "Assigned", ur: "محکمے کو بھیج دیا" }, citizen: { en: "Department team assigned", ur: "محکمے کی ٹیم مقرر" }, color: "bg-blue-600" },
  made_safe: { label: { en: "Made safe", ur: "محفوظ کر دیا" }, citizen: { en: "Site made safe", ur: "جگہ محفوظ کر دی گئی" }, color: "bg-teal-600" },
  fix_submitted: { label: { en: "Fix submitted", ur: "مرمت جمع" }, citizen: { en: "Repair photo sent", ur: "مرمت کی تصویر بھیجی گئی" }, color: "bg-cyan-600" },
  under_review: { label: { en: "Under review", ur: "جائزہ جاری" }, citizen: { en: "Checking the repair", ur: "مرمت کی جانچ جاری" }, color: "bg-amber-500" },
  awaiting_confirmation: { label: { en: "Awaiting confirmation", ur: "تصدیق کا انتظار" }, citizen: { en: "Please confirm the fix", ur: "براہ کرم مرمت کی تصدیق کریں" }, color: "bg-saffron-500" },
  reopened: { label: { en: "Reopened", ur: "دوبارہ کھولا گیا" }, citizen: { en: "Not fixed — sent back", ur: "ٹھیک نہیں ہوا — واپس بھیج دیا" }, color: "bg-khatra-600" },
  closed: { label: { en: "Closed", ur: "مکمل" }, citizen: { en: "Fixed and verified", ur: "ٹھیک ہو گیا اور تصدیق شدہ" }, color: "bg-brand-600" },
};

/** Simple 6-step path shown to citizens (icons, no reading needed). */
export const CITIZEN_STEPS: { key: string; label: L; statuses: Status[] }[] = [
  { key: "received", label: { en: "Received", ur: "موصول" }, statuses: ["received", "triaged", "merged"] },
  { key: "dept", label: { en: "Department", ur: "محکمہ" }, statuses: ["ownership_review", "assigned"] },
  { key: "safe", label: { en: "Made safe", ur: "محفوظ" }, statuses: ["made_safe"] },
  { key: "fixed", label: { en: "Fixed", ur: "مرمت" }, statuses: ["fix_submitted", "under_review"] },
  { key: "confirm", label: { en: "You confirm", ur: "آپ کی تصدیق" }, statuses: ["awaiting_confirmation", "reopened"] },
  { key: "closed", label: { en: "Closed", ur: "مکمل" }, statuses: ["closed"] },
];

export const citizenStepIndex = (s: Status) => CITIZEN_STEPS.findIndex((st) => st.statuses.includes(s));

/* ------------------------------------------------------------------ */
/* Departments                                                         */
/* ------------------------------------------------------------------ */

export interface Department {
  id: DeptId;
  short: string;
  name: L;
  handles: L;
  color: string;
  soft: string;
  categories: CategoryId[];
  supervisor: string;
  stats: { medianSafeH: number; verifiedFix: number; reopen: number; firstTimeRight: number; avgFixDays: number; trust: number; open: number; closed30: number };
  officers: { name: string; area: string; active: number; done: number }[];
}

export const DEPARTMENTS: Department[] = [
  {
    id: "wasa",
    short: "WASA",
    name: { en: "WASA Faisalabad", ur: "واسا فیصل آباد" },
    handles: { en: "Water supply, sewerage & drainage", ur: "پانی، سیوریج اور نکاسی آب" },
    color: "bg-sky-600", soft: "bg-sky-50",
    categories: ["sewer", "water"],
    supervisor: "Engr. Farhan Javed",
    stats: { medianSafeH: 3.2, verifiedFix: 88, reopen: 7, firstTimeRight: 92, avgFixDays: 2.4, trust: 4.3, open: 46, closed30: 212 },
    officers: [
      { name: "Imran Siddique", area: "Peoples Colony", active: 4, done: 38 },
      { name: "Asif Mehmood", area: "Madina Town", active: 6, done: 41 },
      { name: "Bilal Ahmad", area: "Gulberg", active: 3, done: 29 },
    ],
  },
  {
    id: "mcf",
    short: "MCF",
    name: { en: "Municipal Corporation Faisalabad", ur: "میونسپل کارپوریشن فیصل آباد" },
    handles: { en: "Streets, streetlights, local roads", ur: "گلیاں، اسٹریٹ لائٹس، مقامی سڑکیں" },
    color: "bg-brand-700", soft: "bg-brand-50",
    categories: ["roads", "streetlight", "safety"],
    supervisor: "Ms. Sana Riaz",
    stats: { medianSafeH: 5.1, verifiedFix: 79, reopen: 11, firstTimeRight: 86, avgFixDays: 4.1, trust: 3.8, open: 63, closed30: 178 },
    officers: [
      { name: "Kashif Ali", area: "Jinnah Colony", active: 5, done: 33 },
      { name: "Usman Tariq", area: "D Ground", active: 7, done: 27 },
    ],
  },
  {
    id: "fesco",
    short: "FESCO",
    name: { en: "FESCO (Electricity)", ur: "فیسکو (بجلی)" },
    handles: { en: "Power lines, poles, transformers", ur: "بجلی کی لائنیں، کھمبے، ٹرانسفارمر" },
    color: "bg-saffron-500", soft: "bg-saffron-50",
    categories: ["electric"],
    supervisor: "Engr. Naveed Akhtar",
    stats: { medianSafeH: 1.8, verifiedFix: 91, reopen: 5, firstTimeRight: 95, avgFixDays: 1.2, trust: 4.5, open: 18, closed30: 96 },
    officers: [
      { name: "Shahid Hussain", area: "Susan Road", active: 2, done: 44 },
      { name: "Zeeshan Rafiq", area: "Canal Road", active: 3, done: 31 },
    ],
  },
  {
    id: "cw",
    short: "C&W",
    name: { en: "Communication & Works", ur: "مواصلات و تعمیرات" },
    handles: { en: "Provincial & main roads", ur: "صوبائی اور بڑی سڑکیں" },
    color: "bg-stone-700", soft: "bg-stone-100",
    categories: ["roads"],
    supervisor: "Engr. Adeel Khan",
    stats: { medianSafeH: 6.4, verifiedFix: 74, reopen: 13, firstTimeRight: 81, avgFixDays: 6.3, trust: 3.5, open: 22, closed30: 54 },
    officers: [{ name: "Rizwan Babar", area: "Jhang Road", active: 4, done: 19 }],
  },
  {
    id: "fda",
    short: "FDA",
    name: { en: "Faisalabad Development Authority", ur: "فیصل آباد ترقیاتی ادارہ" },
    handles: { en: "Development schemes & their roads", ur: "ترقیاتی اسکیمیں اور ان کی سڑکیں" },
    color: "bg-teal-700", soft: "bg-teal-50",
    categories: ["roads", "safety", "streetlight"],
    supervisor: "Mr. Hamza Qureshi",
    stats: { medianSafeH: 4.6, verifiedFix: 82, reopen: 9, firstTimeRight: 88, avgFixDays: 3.7, trust: 4.0, open: 15, closed30: 61 },
    officers: [{ name: "Waqas Anwar", area: "FDA City", active: 3, done: 22 }],
  },
  {
    id: "society",
    short: "Society",
    name: { en: "Private Housing Society", ur: "نجی ہاؤسنگ سوسائٹی" },
    handles: { en: "Roads & sewers inside private schemes", ur: "نجی اسکیموں کی سڑکیں اور سیوریج" },
    color: "bg-indigo-600", soft: "bg-indigo-50",
    categories: ["roads", "sewer", "streetlight"],
    supervisor: "Society Management Office",
    stats: { medianSafeH: 7.9, verifiedFix: 70, reopen: 15, firstTimeRight: 77, avgFixDays: 5.5, trust: 3.3, open: 9, closed30: 23 },
    officers: [{ name: "Maintenance Team A", area: "Block C", active: 2, done: 12 }],
  },
];

export const deptById = (id: DeptId) => DEPARTMENTS.find((d) => d.id === id)!;

/* ------------------------------------------------------------------ */
/* Cases                                                               */
/* ------------------------------------------------------------------ */

export interface TimelineEvent {
  status: Status;
  at: number;
  by: L;
  note?: L;
  photo?: string;
}

export interface Case {
  id: string;
  title: L;
  category: CategoryId;
  severity: Severity;
  status: Status;
  dept: DeptId | null;
  officer?: string;
  area: string;
  landmark: L;
  lat: number;
  lng: number;
  reportedAt: number;
  supporters: number;
  photos: string[];
  afterPhoto?: string;
  reason: L; // why this severity — always explained
  aiConfidence: number;
  timeline: TimelineEvent[];
  mine?: boolean;
  anonymous?: boolean;
  reopenCount: number;
  closureLabel?: L;
  rating?: number;
  flags?: string[];
  voiceNote?: L;
}

const sys: L = { en: "Apna Punjab system", ur: "اپنا پنجاب سسٹم" };

export const CASES: Case[] = [
  {
    id: "AP-24817",
    title: { en: "Open manhole near Jamia Masjid", ur: "جامع مسجد کے قریب کھلا گٹر" },
    category: "sewer", severity: "P0", status: "made_safe", dept: "wasa", officer: "Imran Siddique",
    area: "Peoples Colony", landmark: { en: "Beside Jamia Masjid, 80 m from Govt. Girls School", ur: "جامع مسجد کے ساتھ، گورنمنٹ گرلز اسکول سے 80 میٹر" },
    lat: 31.4029, lng: 73.1082, reportedAt: hoursAgo(5), supporters: 14,
    photos: ["/images/manhole.jpg", "/images/manhole-sidewalk.jpg"],
    reason: { en: "Open manhole · 80 m from a school · rain expected tonight · 14 people reported", ur: "کھلا گٹر · اسکول سے 80 میٹر · آج رات بارش متوقع · 14 لوگوں نے رپورٹ کیا" },
    aiConfidence: 0.94, mine: true, reopenCount: 0,
    voiceNote: { en: "\"Gutter khula hai masjid ke paas, bachay yahan khelte hain\"", ur: "\"مسجد کے پاس گٹر کھلا ہے، بچے یہاں کھیلتے ہیں\"" },
    timeline: [
      { status: "received", at: hoursAgo(5), by: { en: "You", ur: "آپ" }, note: { en: "Photo + voice note + pin", ur: "تصویر + آواز + لوکیشن" } },
      { status: "triaged", at: hoursAgo(4.98), by: sys, note: { en: "AI marked Khatra (P0), confidence 94%", ur: "AI نے خطرہ (P0) قرار دیا، اعتماد 94%" } },
      { status: "merged", at: hoursAgo(4.2), by: sys, note: { en: "13 more people reported the same manhole", ur: "13 مزید لوگوں نے یہی گٹر رپورٹ کیا" } },
      { status: "assigned", at: hoursAgo(4.8), by: { en: "WASA · Engr. Farhan Javed", ur: "واسا · انجینئر فرحان جاوید" }, note: { en: "Field team: Imran Siddique", ur: "فیلڈ ٹیم: عمران صدیق" } },
      { status: "made_safe", at: hoursAgo(2.1), by: { en: "Imran Siddique (WASA)", ur: "عمران صدیق (واسا)" }, note: { en: "Barricade placed around manhole", ur: "گٹر کے گرد رکاوٹ لگا دی گئی" }, photo: "/images/highway-worker.jpg" },
    ],
  },
  {
    id: "AP-24790",
    title: { en: "Hanging live wire on Susan Road", ur: "سوسن روڈ پر لٹکتی بجلی کی تار" },
    category: "electric", severity: "P0", status: "assigned", dept: "fesco", officer: "Shahid Hussain",
    area: "Susan Road", landmark: { en: "Opposite bus stop, near bakery", ur: "بس اسٹاپ کے سامنے، بیکری کے قریب" },
    lat: 31.4126, lng: 73.0905, reportedAt: hoursAgo(1.2), supporters: 6,
    photos: ["/images/streetlight-wires.jpg", "/images/tangled-wires.jpg"],
    reason: { en: "Wire hanging low · busy bus stop · night time", ur: "تار نیچے لٹک رہی ہے · مصروف بس اسٹاپ · رات کا وقت" },
    aiConfidence: 0.89, reopenCount: 0,
    timeline: [
      { status: "received", at: hoursAgo(1.2), by: { en: "Citizen (anonymous)", ur: "شہری (گمنام)" } },
      { status: "triaged", at: hoursAgo(1.19), by: sys, note: { en: "Khatra (P0) — electrical hazard", ur: "خطرہ (P0) — بجلی کا خطرہ" } },
      { status: "assigned", at: hoursAgo(0.9), by: { en: "FESCO · ref FES-77812", ur: "فیسکو · حوالہ FES-77812" }, note: { en: "Passed to FESCO complaint channel", ur: "فیسکو شکایت نظام کو بھیجا گیا" } },
    ],
  },
  {
    id: "AP-24655",
    title: { en: "Deep pothole on Canal Road", ur: "کینال روڈ پر گہرا گڑھا" },
    category: "roads", severity: "P1", status: "awaiting_confirmation", dept: "cw", officer: "Rizwan Babar",
    area: "Canal Road", landmark: { en: "Near Abdullahpur flyover turn", ur: "عبداللہ پور فلائی اوور موڑ کے قریب" },
    lat: 31.4268, lng: 73.0981, reportedAt: hoursAgo(52), supporters: 21,
    photos: ["/images/pothole-water.jpg", "/images/road-crack.jpg"], afterPhoto: "/images/road-paving.jpg",
    reason: { en: "Deep pothole on main road · 21 reports · bikes falling", ur: "مین روڈ پر گہرا گڑھا · 21 رپورٹس · موٹر سائیکلیں گر رہی ہیں" },
    aiConfidence: 0.86, mine: true, reopenCount: 0,
    timeline: [
      { status: "received", at: hoursAgo(52), by: { en: "You", ur: "آپ" } },
      { status: "triaged", at: hoursAgo(51.9), by: sys, note: { en: "High (P1)", ur: "زیادہ (P1)" } },
      { status: "assigned", at: hoursAgo(49), by: { en: "C&W · Engr. Adeel Khan", ur: "سی اینڈ ڈبلیو · انجینئر عدیل خان" } },
      { status: "made_safe", at: hoursAgo(40), by: { en: "Rizwan Babar (C&W)", ur: "رضوان بابر" }, note: { en: "Cones placed", ur: "کونز لگا دیے گئے" } },
      { status: "fix_submitted", at: hoursAgo(6), by: { en: "Rizwan Babar (C&W)", ur: "رضوان بابر" }, note: { en: "Pothole filled & paved", ur: "گڑھا بھر کر پختہ کر دیا" }, photo: "/images/road-paving.jpg" },
      { status: "awaiting_confirmation", at: hoursAgo(5.5), by: sys, note: { en: "AI check: same place ✓ problem gone ✓", ur: "AI جانچ: وہی جگہ ✓ مسئلہ ختم ✓" } },
    ],
  },
  {
    id: "AP-24533",
    title: { en: "Sewer overflowing in street", ur: "گلی میں گٹر ابل رہا ہے" },
    category: "sewer", severity: "P2", status: "closed", dept: "wasa", officer: "Asif Mehmood",
    area: "Madina Town", landmark: { en: "Street 7, near general store", ur: "گلی نمبر 7، جنرل اسٹور کے قریب" },
    lat: 31.4352, lng: 73.1153, reportedAt: hoursAgo(140), supporters: 9,
    photos: ["/images/flooded-street.jpg"], afterPhoto: "/images/walled-city.jpg",
    reason: { en: "Sewer overflow in residential street", ur: "رہائشی گلی میں سیوریج ابل رہا ہے" },
    aiConfidence: 0.91, mine: true, reopenCount: 0, rating: 5,
    closureLabel: { en: "Fixed and confirmed", ur: "ٹھیک ہو گیا اور تصدیق شدہ" },
    timeline: [
      { status: "received", at: hoursAgo(140), by: { en: "You", ur: "آپ" } },
      { status: "triaged", at: hoursAgo(139.9), by: sys },
      { status: "assigned", at: hoursAgo(130), by: { en: "WASA", ur: "واسا" } },
      { status: "fix_submitted", at: hoursAgo(70), by: { en: "Asif Mehmood (WASA)", ur: "آصف محمود" } },
      { status: "awaiting_confirmation", at: hoursAgo(69), by: sys },
      { status: "closed", at: hoursAgo(50), by: { en: "Confirmed by 7 citizens", ur: "7 شہریوں کی تصدیق" } },
    ],
  },
  {
    id: "AP-24871",
    title: { en: "Road caved in after rain", ur: "بارش کے بعد سڑک دھنس گئی" },
    category: "roads", severity: "P0", status: "ownership_review", dept: null,
    area: "Jhang Road", landmark: { en: "Boundary of society gate & main road", ur: "سوسائٹی گیٹ اور مین روڈ کی حد پر" },
    lat: 31.3955, lng: 73.0612, reportedAt: hoursAgo(0.8), supporters: 3,
    photos: ["/images/road-crack.jpg"],
    reason: { en: "Sinkhole · main road · owner unclear (C&W or society)", ur: "دھنسی سڑک · مین روڈ · ذمہ دار غیر واضح" },
    aiConfidence: 0.81, reopenCount: 0,
    timeline: [
      { status: "received", at: hoursAgo(0.8), by: { en: "Citizen", ur: "شہری" } },
      { status: "triaged", at: hoursAgo(0.79), by: sys, note: { en: "Khatra (P0)", ur: "خطرہ (P0)" } },
      { status: "ownership_review", at: hoursAgo(0.75), by: sys, note: { en: "Map overlap: C&W road / private society — sent to District Triage Desk", ur: "نقشے میں دو ادارے — ضلعی ڈیسک کو بھیجا" } },
    ],
  },
  {
    id: "AP-24702",
    title: { en: "Streetlight out at busy crossing", ur: "مصروف چوک پر اسٹریٹ لائٹ بند" },
    category: "streetlight", severity: "P1", status: "reopened", dept: "mcf", officer: "Kashif Ali",
    area: "Jinnah Colony", landmark: { en: "Jinnah Colony chowk", ur: "جناح کالونی چوک" },
    lat: 31.4245, lng: 73.0712, reportedAt: hoursAgo(96), supporters: 5,
    photos: ["/images/streetlight-wires.jpg"], afterPhoto: "/images/pole-wires.jpg",
    reason: { en: "Dark crossing at night · accident risk", ur: "رات کو اندھیرا چوک · حادثے کا خطرہ" },
    aiConfidence: 0.78, reopenCount: 1, flags: ["Citizen disputed fix"],
    timeline: [
      { status: "received", at: hoursAgo(96), by: { en: "Citizen", ur: "شہری" } },
      { status: "assigned", at: hoursAgo(90), by: { en: "MCF", ur: "ایم سی ایف" } },
      { status: "fix_submitted", at: hoursAgo(30), by: { en: "Kashif Ali (MCF)", ur: "کاشف علی" } },
      { status: "awaiting_confirmation", at: hoursAgo(29), by: sys },
      { status: "reopened", at: hoursAgo(10), by: { en: "3 citizens said: Not fixed", ur: "3 شہریوں نے کہا: ٹھیک نہیں ہوا" }, note: { en: "Escalated to supervisor", ur: "سپروائزر کو بھیج دیا" } },
    ],
  },
  {
    id: "AP-24880",
    title: { en: "Burst water main flooding street", ur: "پھٹا پائپ، گلی میں پانی" },
    category: "water", severity: "P1", status: "triaged", dept: "wasa",
    area: "Gulberg", landmark: { en: "Gulberg Y-block, near park", ur: "گلبرگ وائی بلاک، پارک کے قریب" },
    lat: 31.4108, lng: 73.0688, reportedAt: hoursAgo(0.4), supporters: 2,
    photos: ["/images/pipe-water.jpg"],
    reason: { en: "Burst main · water wasting · road slippery", ur: "پھٹا پائپ · پانی ضائع · سڑک پھسلن" },
    aiConfidence: 0.72, reopenCount: 0,
    timeline: [
      { status: "received", at: hoursAgo(0.4), by: { en: "Citizen", ur: "شہری" } },
      { status: "triaged", at: hoursAgo(0.39), by: sys, note: { en: "High (P1) — AI unsure, sent to reviewer", ur: "زیادہ (P1) — AI غیر یقینی" } },
    ],
  },
  {
    id: "AP-24610",
    title: { en: "Waterlogging at underpass", ur: "انڈر پاس میں پانی کھڑا" },
    category: "sewer", severity: "P2", status: "fix_submitted", dept: "wasa", officer: "Bilal Ahmad",
    area: "D Ground", landmark: { en: "D Ground underpass", ur: "ڈی گراؤنڈ انڈر پاس" },
    lat: 31.4199, lng: 73.0838, reportedAt: hoursAgo(30), supporters: 38,
    photos: ["/images/flooded-street.jpg", "/images/pothole-water.jpg"], afterPhoto: "/images/lahore-mall-road.jpg",
    reason: { en: "Waterlogging · 38 reports in 1 day", ur: "پانی کھڑا · ایک دن میں 38 رپورٹس" },
    aiConfidence: 0.88, reopenCount: 0, flags: ["Unclear AI before/after"],
    timeline: [
      { status: "received", at: hoursAgo(30), by: { en: "Citizen", ur: "شہری" } },
      { status: "merged", at: hoursAgo(28), by: sys, note: { en: "37 reports merged", ur: "37 رپورٹس شامل" } },
      { status: "assigned", at: hoursAgo(27), by: { en: "WASA", ur: "واسا" } },
      { status: "fix_submitted", at: hoursAgo(2), by: { en: "Bilal Ahmad (WASA)", ur: "بلال احمد" }, photo: "/images/lahore-mall-road.jpg" },
    ],
  },
  {
    id: "AP-24402",
    title: { en: "Single light out on quiet street", ur: "خاموش گلی میں ایک لائٹ بند" },
    category: "streetlight", severity: "P3", status: "assigned", dept: "mcf", officer: "Usman Tariq",
    area: "Batala Colony", landmark: { en: "Street 12", ur: "گلی نمبر 12" },
    lat: 31.4405, lng: 73.0921, reportedAt: hoursAgo(60), supporters: 1,
    photos: ["/images/pole-wires.jpg"],
    reason: { en: "One light out · quiet residential street", ur: "ایک لائٹ بند · پرسکون گلی" },
    aiConfidence: 0.93, reopenCount: 0,
    timeline: [
      { status: "received", at: hoursAgo(60), by: { en: "Citizen", ur: "شہری" } },
      { status: "assigned", at: hoursAgo(40), by: { en: "MCF", ur: "ایم سی ایف" } },
    ],
  },
  {
    id: "AP-24851",
    title: { en: "Unprotected construction pit", ur: "بغیر حفاظت تعمیراتی گڑھا" },
    category: "safety", severity: "P1", status: "assigned", dept: "fda", officer: "Waqas Anwar",
    area: "Samanabad", landmark: { en: "Next to new plaza site", ur: "نئے پلازہ کی سائٹ کے ساتھ" },
    lat: 31.4001, lng: 73.0835, reportedAt: hoursAgo(8), supporters: 4,
    photos: ["/images/highway-worker.jpg"],
    reason: { en: "Open pit beside footpath · no barrier", ur: "فٹ پاتھ کے ساتھ کھلا گڑھا · کوئی رکاوٹ نہیں" },
    aiConfidence: 0.84, reopenCount: 0,
    timeline: [
      { status: "received", at: hoursAgo(8), by: { en: "Citizen", ur: "شہری" } },
      { status: "assigned", at: hoursAgo(7), by: { en: "FDA · contractor accountable", ur: "ایف ڈی اے · ٹھیکیدار ذمہ دار" } },
    ],
  },
];

export const caseById = (id: string) => CASES.find((c) => c.id.toLowerCase() === id.toLowerCase());

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function timeAgo(ts: number, now: number, lang: "en" | "ur") {
  const m = Math.max(0, Math.round((now - ts) / 60000));
  if (m < 60) return lang === "ur" ? `${m} منٹ پہلے` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 48) return lang === "ur" ? `${h} گھنٹے پہلے` : `${h} h ago`;
  const d = Math.round(h / 24);
  return lang === "ur" ? `${d} دن پہلے` : `${d} days ago`;
}

export function formatDuration(ms: number, lang: "en" | "ur") {
  const neg = ms < 0;
  const abs = Math.abs(ms);
  const h = Math.floor(abs / H);
  const m = Math.floor((abs % H) / 60000);
  const s = h > 0 ? (lang === "ur" ? `${h} گھنٹے ${m} منٹ` : `${h}h ${m}m`) : lang === "ur" ? `${m} منٹ` : `${m}m`;
  return neg ? (lang === "ur" ? `${s} تاخیر` : `${s} late`) : s;
}

/** Deadline for the next target of a case. */
export function nextDeadline(c: Case): { label: L; due: number } | null {
  const s = SEVERITY[c.severity];
  if (c.status === "closed") return null;
  if (["received", "triaged", "ownership_review", "merged"].includes(c.status))
    return { label: { en: "Acknowledge within", ur: "جواب کی مہلت" }, due: c.reportedAt + s.ackH * H };
  if (c.status === "assigned" && s.safeH)
    return { label: { en: "Make safe within", ur: "محفوظ کرنے کی مہلت" }, due: c.reportedAt + s.safeH * H };
  return { label: { en: "Permanent fix within", ur: "مستقل مرمت کی مہلت" }, due: c.reportedAt + s.fixH * H };
}

export const CITY_STATS = {
  reportsWeek: 1284,
  verifiedFix: 84,
  medianSafeP0H: 3.4,
  reopen: 8,
  citizens: 23410,
  avgTrust: 4.1,
};

export const EMERGENCY = { rescue: "1122", fesco: "118", gas: "1199" };
