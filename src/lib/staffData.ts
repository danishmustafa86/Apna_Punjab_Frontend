import { CASES, hoursAgo, type Case } from "./data";

/** Extra mock cases for the District Triage Desk (bounced between owners). */
export const BOUNCED: (Case & { bounces: { from: string; reason: string }[] })[] = [
  {
    ...CASES.find((c) => c.id === "AP-24702")!,
    id: "AP-24866",
    title: { en: "Broken drain cover on boundary street", ur: "حدود والی گلی پر ٹوٹا ڈھکن" },
    category: "sewer",
    severity: "P1",
    status: "ownership_review",
    dept: null,
    area: "Madina Town / FDA City",
    landmark: { en: "Street dividing Madina Town and FDA scheme", ur: "مدینہ ٹاؤن اور ایف ڈی اے اسکیم کی درمیانی گلی" },
    lat: 31.4312,
    lng: 73.1196,
    reportedAt: hoursAgo(9),
    photos: ["/images/manhole-sidewalk.jpg"],
    supporters: 4,
    bounces: [
      { from: "WASA", reason: "Not our area — inside FDA scheme" },
      { from: "FDA", reason: "Not our asset type — sewer belongs to WASA" },
    ],
  },
  {
    ...CASES.find((c) => c.id === "AP-24851")!,
    id: "AP-24859",
    title: { en: "Open excavation left by contractor", ur: "ٹھیکیدار کی چھوڑی ہوئی کھدائی" },
    status: "ownership_review",
    severity: "P0",
    dept: null,
    area: "Samanabad",
    lat: 31.3978,
    lng: 73.0871,
    reportedAt: hoursAgo(1.4),
    supporters: 7,
    bounces: [{ from: "MCF", reason: "Private property — construction site" }],
  },
];

export const FRAUD_FLAGS = [
  { id: "F-118", kind: "Same image reused", detail: "Fix photo on AP-24402 is a near copy of the one on AP-24330 (98% match).", officer: "Usman Tariq · MCF", severity: "high", photos: ["/images/pole-wires.jpg", "/images/pole-wires.jpg"] },
  { id: "F-121", kind: "Impossible travel", detail: "3 fixes captured within 9 minutes at sites 6.2 km apart.", officer: "Kashif Ali · MCF", severity: "high", photos: ["/images/streetlight-wires.jpg", "/images/road-paving.jpg"] },
  { id: "F-124", kind: "High reopen rate", detail: "Society team: 15% of fixes disputed by citizens in 30 days (city avg 8%).", officer: "Maintenance Team A · Society", severity: "medium", photos: ["/images/manhole-sidewalk.jpg", "/images/manhole.jpg"] },
  { id: "F-127", kind: "'Made safe' without fix", detail: "C&W: 11 cases made safe > 7 days ago with no permanent fix submitted.", officer: "C&W Faisalabad", severity: "medium", photos: ["/images/highway-worker.jpg", "/images/road-crack.jpg"] },
];

export const JURISDICTION_LAYERS = [
  { id: "municipal", name: "Municipal areas", owner: "Municipal Corporation Faisalabad", color: "#077446", on: true },
  { id: "wasa", name: "Water & sewer service areas", owner: "WASA Faisalabad", color: "#0284c7", on: true },
  { id: "provincial", name: "Provincial & main roads", owner: "C&W", color: "#57534e", on: true },
  { id: "fda", name: "Development authority schemes", owner: "FDA", color: "#0f766e", on: true },
  { id: "cantt", name: "Cantonment areas", owner: "Cantonment board", color: "#7c3aed", on: false },
  { id: "society", name: "Private housing societies", owner: "Society management", color: "#4f46e5", on: true },
  { id: "disco", name: "Electricity network", owner: "FESCO", color: "#f98107", on: true },
  { id: "construction", name: "Active construction sites", owner: "Contractor + commissioning dept", color: "#dc2626", on: false },
];

export const MATCH_DISTANCES = [
  { cat: "Manhole, drain cover", dist: "15 m", why: "Point objects; two open manholes 30 m apart are two hazards" },
  { cat: "Pothole, road damage", dist: "25 m", why: "Damage often spreads along a short stretch" },
  { cat: "Streetlight, electric pole", dist: "30 m", why: "One pole, reported from both sides of the road" },
  { cat: "Water leak, burst pipe", dist: "50 m", why: "Water spreads away from the source" },
  { cat: "Waterlogging, flooding", dist: "150 m", why: "One flooded area reported from many points" },
  { cat: "Power line down", dist: "Same street segment", why: "One line spans a whole stretch" },
];

/** square-ish polygon around a point, offset in degrees */
export function box(lat: number, lng: number, dLat: number, dLng: number, offLat = 0, offLng = 0): [number, number][] {
  const a = lat + offLat;
  const b = lng + offLng;
  return [
    [a - dLat, b - dLng],
    [a - dLat, b + dLng],
    [a + dLat, b + dLng],
    [a + dLat, b - dLng],
  ];
}
